"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { createHash } from "node:crypto";

import { getRegistrationPricing } from "@/features/activities/services/get-registration-pricing";
import { memberCompanyLookupSchema, memberGroupInputSchema, memberGroupSubmissionSchema, memberPassAvailabilitySchema } from "@/features/member-groups/schemas/member-group.schema";
import type { MemberGroupInput, MemberGroupMutationResult, MemberPassAvailability } from "@/features/member-groups/types/member-group.types";
import { scheduleNotificationDelivery } from "@/features/notifications/services/process-notifications";
import { privacyInputSchema } from "@/features/privacy/schemas/privacy.schema";
import { getPrivacyError } from "@/features/privacy/utils/privacy-error";
import { REGISTRATION_ERROR_MESSAGES } from "@/features/registrations/constants/registration.constants";
import { PUBLIC_CACHE_TAGS } from "@/features/seo/constants/public-cache.constants";
import type { Json } from "@/lib/supabase/database.types";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function lookupMemberCompany(ruc: string, activityId: string): Promise<{ availability?: MemberPassAvailability; legalName?: string; message?: string }> {
  if (!/^\d{11}$/.test(ruc)) return { message: "El RUC debe tener 11 dígitos." };
  const requestHeaders = await headers();
  const clientIp = requestHeaders.get("x-real-ip")
    ?? requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const bucket = createHash("sha256").update(clientIp).digest("hex");
  const client = createServiceRoleSupabaseClient();
  const { data, error } = await client.rpc("lookup_active_member_company_limited", {
    p_bucket_hash: bucket,
    p_ruc: ruc,
  });
  if (error) return { message: error.message.includes("LOOKUP_RATE_LIMITED")
    ? "Demasiadas consultas. Espera un minuto antes de intentarlo nuevamente."
    : "No se pudo verificar el RUC. Inténtalo nuevamente." };
  const company = memberCompanyLookupSchema.safeParse(data);
  if (!company.success) return { message: "Este RUC no figura como asociado activo. Comunícate con la CCI si necesitas ayuda." };
  const { data: availability, error: availabilityError } = await client.rpc("get_member_pass_availability", {
    p_activity_id: activityId, p_ruc: ruc,
  });
  if (availabilityError) return { message: "No se pudieron consultar los pases disponibles. Inténtalo nuevamente." };
  const parsed = memberPassAvailabilitySchema.safeParse(availability);
  return parsed.success ? { legalName: company.data.legal_name, availability: parsed.data }
    : { message: "No se pudieron consultar los pases disponibles. Inténtalo nuevamente." };
}

export async function registerMemberGroup(
  activityId: string,
  input: MemberGroupInput,
  idempotencyKey: string,
): Promise<MemberGroupMutationResult> {
  const privacy = privacyInputSchema.safeParse(input);
  if (!privacy.success) return { fieldErrors: Object.fromEntries(privacy.error.issues.map((issue) => [issue.path.join("."), issue.message])), message: privacy.error.issues[0].message, success: false };
  const parsed = memberGroupInputSchema.safeParse(input);
  if (!parsed.success || !/^[0-9a-f-]{36}$/i.test(idempotencyKey)) {
    return { message: "Revisa los datos de la empresa, asistentes y comprobante antes de enviar.", success: false };
  }

  const client = await createServerSupabaseClient();
  const { data, error } = await client.rpc("register_member_group", {
    p_activity_id: activityId,
    p_idempotency_key: idempotencyKey,
    p_request: parsed.data as Json,
  });
  if (error) {
    const message = error.message;
    const privacyMessage = getPrivacyError(message);
    if (privacyMessage) return { fieldErrors: { privacy_accepted: privacyMessage }, message: privacyMessage, success: false };
    if (message.includes("PRICE_CHANGED")) return { code: "PRICE_CHANGED", pricing: await getRegistrationPricing(activityId) ?? undefined, message: REGISTRATION_ERROR_MESSAGES.PRICE_CHANGED, success: false };
    return { code: message.includes("BENEFIT_AVAILABILITY_CHANGED") ? "BENEFIT_AVAILABILITY_CHANGED" : undefined, message: message.includes("MEMBER_RUC_INACTIVE") ? "El RUC ya no figura como asociado activo. Verifícalo nuevamente."
      : message.includes("GROUP_RATE_LIMITED") ? "Se alcanzó el límite temporal de solicitudes para este RUC. Contacta a la CCI para continuar."
      : message.includes("BENEFIT_AVAILABILITY_CHANGED") ? "La cantidad de pases gratuitos cambió mientras completabas el formulario. Revisa el nuevo total y confirma nuevamente."
      : message.includes("NO_AVAILABLE_CAPACITY") ? "No quedan cupos para todo el grupo. Reduce asistentes y vuelve a intentar."
        : message.includes("DUPLICATE_REGISTRATION") ? "Una persona ya está inscrita en este evento. Revisa los documentos."
          : message.includes("REGISTRATION_CLOSED") ? "Las inscripciones para este evento están cerradas."
            : "No se pudo registrar el grupo. Conservamos tus datos en pantalla para que puedas intentarlo de nuevo.", success: false };
  }

  const result = memberGroupSubmissionSchema.safeParse(data);
  if (!result.success) return { message: "Se registró la solicitud, pero no pudimos mostrar el resultado. Contacta a la CCI.", success: false };

  scheduleNotificationDelivery();
  updateTag(PUBLIC_CACHE_TAGS.availability);
  return { data: { access_token: result.data.access_token, group: result.data, replayed: result.data.replayed }, success: true };
}
