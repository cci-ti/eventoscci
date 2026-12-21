import "server-only";

import { after } from "next/server";
import { createOutboxWorker, processOutboxBatch } from "@/features/notifications/utils/outbox-workers";

import {
  NOTIFICATION_ERROR_MAX_LENGTH,
  NOTIFICATION_SCHEDULED_BATCH_SIZE,
  NOTIFICATION_SELECT,
  NOTIFICATION_WEBHOOK_TIMEOUT_MS,
} from "@/features/notifications/constants/notification.constants";
import type {
  NotificationItem,
  ScheduledNotificationBatchResult,
} from "@/features/notifications/types/notification.types";
import { canClaimDelivery, REMINDER_EVENT, reviewUpdate, STALE_AFTER_MS } from "@/features/notifications/utils/delivery-review";
import { getNotificationServerEnv } from "@/lib/env/server-env";
import { logger } from "@/lib/observability/logger";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";

class WebhookRejected extends Error {}

async function deliverNotification(notification: NotificationItem): Promise<void> {
  let env;
  try {
    env = getNotificationServerEnv();
  } catch {
    throw new WebhookRejected("La configuración de entrega está incompleta.");
  }
  const { n8nWebhookSecret, n8nWebhookUrl } = env;
  const response = await fetch(n8nWebhookUrl, {
    body: JSON.stringify({
      event_type: notification.event_type,
      notification_id: notification.id,
      payload: notification.payload,
      recipient_email: notification.recipient_email,
    }),
    headers: {
      "Content-Type": "application/json",
      ...(n8nWebhookSecret ? { "X-Webhook-Secret": n8nWebhookSecret } : {}),
    },
    method: "POST",
    signal: AbortSignal.timeout(NOTIFICATION_WEBHOOK_TIMEOUT_MS),
  });
  if (!response.ok) {
    const message = `n8n respondió con estado ${response.status}.`;
    if (response.status >= 500 || response.status === 408) throw new Error(message);
    throw new WebhookRejected(message);
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message.slice(0, NOTIFICATION_ERROR_MAX_LENGTH);
  return "Error no especificado";
}

async function claimNotification(
  client: ReturnType<typeof createServiceRoleSupabaseClient>,
  notification: NotificationItem,
): Promise<NotificationItem | null> {
  if (!canClaimDelivery(notification)) return null;

  const { data, error } = await client
    .from("notification_outbox")
    .update({
      attempts: notification.attempts + 1,
      last_error: null,
      next_attempt_at: null,
      status: "processing",
    })
    .eq("id", notification.id)
    .eq("attempts", notification.attempts)
    .eq("status", notification.status)
    .eq("updated_at", notification.updated_at)
    .is("deleted_at", null)
    .select(NOTIFICATION_SELECT)
    .maybeSingle();

  if (error) throw new Error("No fue posible reclamar la notificación.", { cause: error });
  return data;
}

async function finishImmediateDelivery(
  client: ReturnType<typeof createServiceRoleSupabaseClient>,
  notification: NotificationItem,
  result: "sent" | "failed" | "review",
  message?: string,
): Promise<void> {
  // A late response must never overwrite cancellation or a newer attempt.
  const { data, error } = await client.from("notification_outbox")
    .update(result === "review" ? reviewUpdate : {
      status: result,
      last_error: message ?? null,
      next_attempt_at: null,
      sent_at: result === "sent" ? new Date().toISOString() : null,
    })
    .eq("id", notification.id).eq("status", "processing")
    .eq("attempts", notification.attempts).eq("updated_at", notification.updated_at)
    .is("deleted_at", null).select("id").maybeSingle();
  if (error || !data) throw new Error("No fue posible registrar la entrega.", { cause: error });
}

async function recoverStaleDeliveries(client: ReturnType<typeof createServiceRoleSupabaseClient>) {
  const cutoff = new Date(Date.now() - STALE_AFTER_MS).toISOString();
  const { count, error } = await client.from("notification_outbox")
    .update(reviewUpdate, { count: "exact" })
    .eq("status", "processing").neq("event_type", REMINDER_EVENT)
    .lte("updated_at", cutoff).is("deleted_at", null);
  if (error) throw new Error("No se pudieron revisar los envíos interrumpidos.", { cause: error });
  if (count) logger.warn("notifications_need_review", { count });
  return count ?? 0;
}

async function deliverClaimedNotification(
  client: ReturnType<typeof createServiceRoleSupabaseClient>,
  notification: NotificationItem,
): Promise<boolean> {
  try {
    await deliverNotification(notification);
  } catch (deliveryError) {
    const message = getErrorMessage(deliveryError);
    // A timeout or broken connection cannot prove that n8n did not send it.
    const result = deliveryError instanceof WebhookRejected || notification.event_type === REMINDER_EVENT
      ? "failed" : "review";
    await finishImmediateDelivery(client, notification, result, message);
    logger.warn("notification_immediate_delivery_failed", {
      eventType: notification.event_type,
      notificationId: notification.id,
      result,
    });
    return false;
  }

  try {
    await finishImmediateDelivery(client, notification, "sent");
  } catch (persistenceError) {
    logger.error("notification_delivery_status_failed", {
      error: getErrorMessage(persistenceError),
      eventType: notification.event_type,
      notificationId: notification.id,
    });
    return true;
  }

  logger.info("notification_delivered_immediately", {
    eventType: notification.event_type,
    notificationId: notification.id,
  });
  return true;
}

async function deliverCandidate(
  client: ReturnType<typeof createServiceRoleSupabaseClient>,
  notification: NotificationItem | null,
): Promise<boolean> {
  if (!notification) return false;

  const claimed = await claimNotification(client, notification);
  if (!claimed) return false;
  return deliverClaimedNotification(client, claimed);
}

export async function deliverNotificationImmediatelyById(notificationId: string): Promise<boolean> {
  try {
    const client = createServiceRoleSupabaseClient();
    const { data, error } = await client
      .from("notification_outbox")
      .select(NOTIFICATION_SELECT)
      .eq("id", notificationId)
      .is("deleted_at", null)
      .maybeSingle();
    if (error) throw new Error("No fue posible consultar la notificación.", { cause: error });
    return deliverCandidate(client, data);
  } catch (error) {
    logger.error("notification_immediate_delivery_unavailable", {
      error: getErrorMessage(error),
      notificationId,
    });
    return false;
  }
}

export const processPendingNotifications = createOutboxWorker(async () => {
  const client = createServiceRoleSupabaseClient();
  const now = new Date().toISOString();
  const { data, error } = await client.from("notification_outbox").select(NOTIFICATION_SELECT)
    .eq("dispatch_after_commit", true).eq("status", "pending").neq("event_type", REMINDER_EVENT)
    .is("deleted_at", null).or(`next_attempt_at.is.null,next_attempt_at.lte.${now}`)
    .order("created_at").order("id").limit(NOTIFICATION_SCHEDULED_BATCH_SIZE);
  if (error) throw new Error("No se pudo leer la bandeja de salida.");
  await processOutboxBatch(data ?? [], async (item) => {
    try {
      await deliverCandidate(client, item);
    } catch {
      logger.error("notification_worker_failed", { notificationId: item.id });
    }
  });
});

export function scheduleNotificationDelivery() {
  after(async () => {
    try {
      await processPendingNotifications();
    } catch {
      // A later cron invocation will find unclaimed rows in the durable outbox.
      logger.error("notification_outbox_unavailable");
    }
  });
}

async function completeScheduledDelivery(
  client: ReturnType<typeof createServiceRoleSupabaseClient>,
  notificationId: string,
  success: boolean,
  errorMessage?: string,
): Promise<void> {
  const { error } = await client.rpc("complete_notification_delivery", {
    p_error: errorMessage,
    p_notification_id: notificationId,
    p_success: success,
  });
  if (error) {
    throw new Error("No fue posible guardar el resultado del recordatorio.", {
      cause: error,
    });
  }
}

async function processScheduledNotification(
  client: ReturnType<typeof createServiceRoleSupabaseClient>,
  notification: NotificationItem,
): Promise<boolean> {
  try {
    await deliverNotification(notification);
    await completeScheduledDelivery(client, notification.id, true);
    return true;
  } catch (error) {
    const message = getErrorMessage(error);
    try {
      await completeScheduledDelivery(client, notification.id, false, message);
    } catch (persistenceError) {
      logger.error("scheduled_notification_status_failed", {
        error: getErrorMessage(persistenceError),
        notificationId: notification.id,
      });
    }
    logger.warn("scheduled_notification_delivery_failed", {
      error: message,
      notificationId: notification.id,
    });
    return false;
  }
}

export async function processDueVirtualReminders(): Promise<ScheduledNotificationBatchResult> {
  const client = createServiceRoleSupabaseClient();
  const review = await recoverStaleDeliveries(client).catch(() => {
    // Keep time-sensitive reminders running if the independent sweep fails.
    logger.error("notification_review_sweep_failed");
    return 0;
  });
  const { data: cancelled, error: cancellationError } = await client.rpc(
    "cancel_expired_virtual_reminders",
  );
  if (cancellationError) {
    throw new Error("No fue posible cerrar los recordatorios vencidos.", {
      cause: cancellationError,
    });
  }
  const { data, error } = await client.rpc("claim_due_virtual_reminders", {
    p_limit: NOTIFICATION_SCHEDULED_BATCH_SIZE,
  });
  if (error) {
    throw new Error("No fue posible reclamar los recordatorios pendientes.", {
      cause: error,
    });
  }

  const notifications: NotificationItem[] = data ?? [];
  const results = await Promise.all(
    notifications.map((notification) => processScheduledNotification(client, notification)),
  );
  const sent = results.filter(Boolean).length;

  logger.info("scheduled_notifications_processed", {
    cancelled,
    claimed: notifications.length,
    failed: notifications.length - sent,
    sent,
  });
  return {
    cancelled: cancelled ?? 0,
    review,
    claimed: notifications.length,
    failed: notifications.length - sent,
    sent,
  };
}
