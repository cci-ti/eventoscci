import type { ResultDetails } from "@/features/registrations/queries/get-result-details";
import type { ActivityCertificateMode } from "@/features/activities/types/activity-certificate.types";
import type { ActivityPricingConfig } from "@/features/activities/types/activity-pricing.types";
import type {
  ActivityModality,
  ActivityType,
} from "@/features/activities/types/activity.types";
import type { BillingInput } from "@/features/billing/types/billing.types";
import type { NotificationEventType } from "@/features/notifications/types/notification.types";
import type { PrivacyInput } from "@/features/privacy/types/privacy.types";
import type { Enums, Tables } from "@/lib/supabase/database.types";

export type RegistrationType = Enums<"registration_type">;
export type ParticipantProfile = Enums<"participant_profile">;
export type RegistrationStatus = Enums<"registration_status">;
export type RegistrationRow = Tables<"registrations">;
export type CertificateRequestFilter =
  | "all"
  | "not_requested"
  | "payment_pending"
  | "payment_verified"
  | "ready_to_issue";

export interface RegistrationInput extends PrivacyInput {
  expected_unit_price?: number;
  billing?: BillingInput | null;
  academic_institution: string;
  address: string;
  career: string;
  company: string;
  document_number: string;
  document_type: Enums<"document_type">;
  email: string;
  first_names: string;
  future_topics_suggestion: string;
  job_title: string;
  last_names: string;
  phone: string;
  participant_profile: ParticipantProfile;
  registration_type: RegistrationType;
  request_certificate: boolean;
  ruc: string;
}

export interface RegistrationRpcResult {
  activity_id: string;
  activity_slug: string;
  activity_title: string;
  activity_type: ActivityType;
  attendance_id: string;
  certificate_mode: ActivityCertificateMode;
  certificate_price: number | null;
  certificate_request_token: string;
  certificate_request_notification_id: string | null;
  certificate_requested_at: string | null;
  notification_event: NotificationEventType;
  price_snapshot: number;
  registration_code: string;
  registration_id: string;
  status: RegistrationStatus;
}

export interface PublicRegistrationResult {
  details?: ResultDetails;
  activity_modality: ActivityModality | null;
  activity_sessions: RegistrationActivitySession[];
  activity_slug: string;
  activity_title: string;
  activity_type: ActivityType;
  certificate_mode: ActivityCertificateMode;
  certificate_price: number | null;
  certificate_request_token: string | null;
  certificate_requested_at: string | null;
  contact_email: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  is_free: boolean;
  price_snapshot: number;
  registration_code: string;
  registration_type: RegistrationType;
  status: RegistrationStatus;
  venue_address: string | null;
  venue_name: string | null;
  venue_reference: string | null;
  virtual_access_url: string | null;
}

export interface RegistrationActivitySession {
  ends_at?: string | null;
  label?: string | null;
  starts_at: string;
}

export type RegistrationAvailabilityReason =
  | "available"
  | "cancelled"
  | "closed"
  | "finished"
  | "full"
  | "not_open";

export interface RegistrationAvailability {
  is_open: boolean;
  reason: RegistrationAvailabilityReason;
  remaining_capacity: number | null;
}

export interface RegistrationMutationError {
  code: RegistrationErrorCode;
  fieldErrors?: Record<string, string[]>;
  pricing?: ActivityPricingConfig;
  message: string;
  success: false;
}

export interface RegistrationMutationSuccess {
  data: RegistrationRpcResult;
  success: true;
}

export type RegistrationMutationResult =
  | RegistrationMutationError
  | RegistrationMutationSuccess;

export type RegistrationErrorCode =
  | "ACTIVITY_NOT_FOUND"
  | "DATABASE_ERROR"
  | "DUPLICATE_REGISTRATION"
  | "INVALID_MEMBER_DATA"
  | "NO_AVAILABLE_CAPACITY"
  | "REGISTRATION_CLOSED"
  | "PRICE_CHANGED"
  | "STUDENT_REGISTRATION_NOT_ALLOWED"
  | "VALIDATION_ERROR";

export interface ActivityRegistrationContext extends ActivityPricingConfig {
  allowsStudentRegistration: boolean;
  certificateGeneralPrice: number;
  certificateMemberPrice: number;
  certificateMode: ActivityCertificateMode;
  id: string;
  memberFreePassesPerCompany: number;
  membersOnly: boolean;
  paymentNote: string | null;
  slug: string;
  title: string;
  type: ActivityType;
}

export interface RegistrationAdminItem
  extends Pick<
    RegistrationRow,
    | "company_snapshot"
    | "academic_institution_snapshot"
    | "confirmed_at"
    | "confirmed_by"
    | "cancelled_at"
    | "cancellation_reason"
    | "certificate_mode_snapshot"
    | "certificate_payment_verified_at"
    | "certificate_payment_verified_by"
    | "certificate_price_snapshot"
    | "certificate_requested_at"
    | "certificate_requested_by"
    | "created_at"
    | "id"
    | "member_group_request_id"
    | "is_complimentary"
    | "career_snapshot"
    | "future_topics_suggestion"
    | "job_title_snapshot"
    | "participant_profile"
    | "province_snapshot"
    | "price_snapshot"
    | "registration_code"
    | "registration_type"
    | "ruc_snapshot"
    | "status"
  > {
  activity: Pick<Tables<"activities">, "certificate_mode" | "id" | "slug" | "status" | "title" | "type">;
  attendance: Array<Pick<Tables<"attendance">, "id" | "status">>;
  certificate: Array<Pick<Tables<"certificates">, "id" | "status">>;
  certificatePaymentVerifiedByName: string | null;
  certificateRequestedByName: string | null;
  person: Pick<
    Tables<"people">,
    | "id"
    | "document_number"
    | "document_type"
    | "email"
    | "first_names"
    | "job_title"
    | "last_names"
    | "phone"
  >;
}

export interface ActivityRegistrationFiltersProps { filters: RegistrationAdminFilters; total?: number }

export interface RegistrationAdminFilters {
  profile?: ParticipantProfile;
  activityId?: string;
  activityType?: ActivityType;
  attendanceStatus?: Enums<"attendance_status">;
  certificateRequest?: CertificateRequestFilter;
  page: number;
  query?: string;
  registrationType?: RegistrationType;
  status?: RegistrationStatus;
  statusScope?: "active" | "all";
}

export interface RegistrationAdminPage {
  page: number;
  pageCount: number;
  registrations: RegistrationAdminItem[];
  total: number;
}

export interface RegistrationRoutePageProps {
  params: Promise<{ slug: string }>;
}

export interface RegistrationResultPageProps extends RegistrationRoutePageProps {
  searchParams: Promise<{
    acceso?: string | string[];
    codigo?: string | string[];
    grupo?: string | string[];
    solicitud?: string | string[];
  }>;
}

export interface AdminRegistrationsPageProps {
  searchParams: Promise<{
    actividad?: string | string[];
    asistencia?: string | string[];
    certificado?: string | string[];
    estado?: string | string[];
    pagina?: string | string[];
    perfil?: string | string[];
    q?: string | string[];
    resultado?: string | string[];
    tipo?: string | string[];
    tipo_actividad?: string | string[];
  }>;
}

export interface RegistrationActivityOption {
  id: string;
  title: string;
  type: ActivityType;
}

export interface ActivityRegistrationsPageProps {
  params: Promise<{ activityId: string }>;
  searchParams: Promise<{
    certificado?: string | string[];
    estado?: string | string[];
    pagina?: string | string[];
    perfil?: string | string[];
    q?: string | string[];
    resultado?: string | string[];
    tipo?: string | string[];
  }>;
}

export interface RegistrationFieldGroupProps {
  errors: Record<string, string[]>;
}

export interface RegistrationTypeSelectorProps {
  membersOnly: boolean;
  onChange: (type: RegistrationType) => void;
  value: RegistrationType;
}

export interface RegistrationFormProps {
  activity: ActivityRegistrationContext;
}

export interface RegistrationPageTemplateProps {
  initialNow: number;
  activity: ActivityRegistrationContext;
  availability: RegistrationAvailability;
}

export interface RegistrationPageData {
  initialNow: number;
  activity: ActivityRegistrationContext;
  availability: RegistrationAvailability;
}

export interface RegistrationResultProps {
  result: PublicRegistrationResult;
}

export interface RegistrationCtaProps {
  activityId: string;
  activitySlug: string;
  activityType: ActivityType;
  availability: RegistrationAvailability;
}

export interface RegistrationsTableProps {
  canOpenDirectory?: boolean;
  registrations: RegistrationAdminItem[];
  returnTo: string;
  showActivity?: boolean;
}

export interface RegistrationStatusBadgeProps {
  status: RegistrationStatus;
}
