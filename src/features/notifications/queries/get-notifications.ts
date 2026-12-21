import "server-only";

import { NOTIFICATION_SELECT } from "@/features/notifications/constants/notification.constants";
import type { NotificationFilters, NotificationPage } from "@/features/notifications/types/notification.types";
import { REMINDER_EVENT, STALE_AFTER_MS } from "@/features/notifications/utils/delivery-review";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { escapePostgrestSearch } from "@/utils/postgrest-search";

const PAGE_SIZE = 30;

function issueFilter() {
  const cutoff = new Date(Date.now() - STALE_AFTER_MS).toISOString();
  return `status.eq.failed,and(status.eq.processing,event_type.neq.${REMINDER_EVENT},updated_at.lte.${cutoff})`;
}

export async function countNotificationIssues() {
  const client = await createServerSupabaseClient();
  const { error, count } = await client.from("notification_outbox").select("id", { count: "exact", head: true })
    .is("deleted_at", null).or(issueFilter());
  return error ? null : count;
}

export async function getNotifications(filters: NotificationFilters | number): Promise<NotificationPage> {
  const values = typeof filters === "number" ? { page: filters } : filters;
  const page = values.page;
  const client = await createServerSupabaseClient();
  const from = (page - 1) * PAGE_SIZE;
  let query = client.from("notification_outbox")
    .select(NOTIFICATION_SELECT, { count: "exact" })
    .is("deleted_at", null).order("created_at", { ascending: false });
  if (values.status === "issues") {
    query = query.or(issueFilter());
  } else if (values.status === "review") {
    const cutoff = new Date(Date.now() - STALE_AFTER_MS).toISOString();
    query = query.neq("event_type", REMINDER_EVENT)
      .or(`and(status.eq.failed,next_attempt_at.eq.infinity),and(status.eq.processing,updated_at.lte.${cutoff})`);
  } else if (values.status) query = query.eq("status", values.status);
  if (values.eventType) query = query.eq("event_type", values.eventType);
  if (values.query) query = query.ilike("recipient_email", `%${escapePostgrestSearch(values.query)}%`);
  const { count, data, error } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error("No fue posible consultar las notificaciones.", { cause: error });
  const total = count ?? 0;
  return { notifications: data ?? [], page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)), total };
}
