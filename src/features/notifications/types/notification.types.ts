import type { Enums, Json } from "@/lib/supabase/database.types";

export type NotificationStatus = Enums<"notification_status">;

export type NotificationEventType =
  | "activity_certificate_issued"
  | "activity_certificate_offer"
  | "activity_certificate_request_created"
  | "activity_free_registration_confirmed"
  | "activity_group_request_received"
  | "activity_paid_preregistration_created"
  | "activity_paid_registration_confirmed"
  | "activity_registration_cancelled"
  | "activity_virtual_session_reminder"
  | "course_certificate_issued"
  | "speaker_certificate_issued";

export type NotificationEntityType =
  | "activity_virtual_reminder"
  | "certificate"
  | "member_group_request"
  | "registration";

export interface NotificationReference {
  eventType: NotificationEventType;
  relatedEntityId: string;
  relatedEntityType: NotificationEntityType;
}

export interface NotificationItem {
  attempts: number;
  created_at: string;
  updated_at: string;
  event_type: string;
  id: string;
  last_error: string | null;
  next_attempt_at: string | null;
  payload: Json;
  recipient_email: string;
  sent_at: string | null;
  status: NotificationStatus;
}

export interface NotificationPage {
  notifications: NotificationItem[];
  page: number;
  pageCount: number;
  total: number;
}

export interface NotificationFiltersProps { filters: NotificationFilters; total: number }
export interface NotificationFilters { page: number; query?: string; status?: NotificationStatus | "review" | "issues"; eventType?: string }

export interface NotificationsAdminPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface ScheduledNotificationBatchResult {
  cancelled: number;
  review: number;
  claimed: number;
  failed: number;
  sent: number;
}
