import type { NotificationItem } from "@/features/notifications/types/notification.types";

export const REVIEW_MESSAGE = "Entrega sin confirmar. Verifica el identificador en n8n antes de reintentar.";
export const REMINDER_EVENT = "activity_virtual_session_reminder";
export const STALE_AFTER_MS = 15 * 60_000;

type Delivery = Pick<NotificationItem, "status" | "next_attempt_at" | "updated_at" | "event_type">;

export function needsDeliveryReview(item: Delivery, now = Date.now()): boolean {
  if (item.event_type === REMINDER_EVENT) return false;
  if (item.status === "processing") return Date.parse(item.updated_at) <= now - STALE_AFTER_MS;
  return item.status === "failed" && item.next_attempt_at === "infinity";
}

export function canClaimDelivery(item: Delivery): boolean {
  return item.status === "pending" || (item.status === "failed" && !needsDeliveryReview(item));
}

// Keep uncertain deliveries out of the legacy automatic batch as well.
export const reviewUpdate = {
  status: "failed", last_error: REVIEW_MESSAGE, next_attempt_at: "infinity", sent_at: null,
} as const;
