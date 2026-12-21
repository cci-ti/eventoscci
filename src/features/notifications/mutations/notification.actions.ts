"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { ROUTES } from "@/constants/routes";
import { requireAdministrator } from "@/features/auth/services/admin-session";
import { deliverNotificationImmediatelyById } from "@/features/notifications/services/process-notifications";
import { needsDeliveryReview } from "@/features/notifications/utils/delivery-review";
import { logger } from "@/lib/observability/logger";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";

export async function reviewNotificationAction(id: string, version: string, form: FormData): Promise<void> {
  const actor = await requireAdministrator();
  const decision = z.enum(["sent", "not_sent"]).safeParse(form.get("decision"));
  if (!decision.success || !z.uuid().safeParse(id).success || form.get("verified") !== "yes") return;
  const client = createServiceRoleSupabaseClient();
  const current = await client.from("notification_outbox")
    .select("event_type, status, next_attempt_at, updated_at, attempts")
    .eq("id", id).is("deleted_at", null).maybeSingle();
  if (current.error) throw new Error("No se pudo consultar el envío.");
  const item = current.data;
  if (!item || item.updated_at !== version || !needsDeliveryReview(item)) {
    revalidatePath(ROUTES.adminNotifications);
    return;
  }

  // Verification never sends mail. A verified failure can be retried separately.
  const sent = decision.data === "sent";
  const result = await client.from("notification_outbox")
    .update({
      status: sent ? "sent" : "failed",
      last_error: sent ? null : "Se verificó en n8n que el envío no se realizó.",
      next_attempt_at: null,
      sent_at: sent ? new Date().toISOString() : null,
    })
    .eq("id", id).eq("status", item.status).eq("updated_at", item.updated_at)
    .eq("attempts", item.attempts).is("deleted_at", null).select("id").maybeSingle();
  if (result.error) throw new Error("No se pudo guardar la verificación del envío.");
  if (result.data) logger.info("notification_reviewed", {
    actorId: actor.userId, notificationId: id, outcome: decision.data, attempts: item.attempts,
  });
  revalidatePath(ROUTES.adminNotifications);
}

export async function retryNotificationAction(notificationId: string): Promise<void> {
  await requireAdministrator();
  await deliverNotificationImmediatelyById(notificationId);
  revalidatePath(ROUTES.adminNotifications);
}
