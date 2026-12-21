import "server-only";

import { getResultDetails } from "@/features/registrations/queries/get-result-details";

import { publicRegistrationResultSchema } from "@/features/registrations/schemas/registration.schema";
import type { PublicRegistrationResult } from "@/features/registrations/types/registration.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getRegistrationResult(
  registrationCode: string,
  requestToken?: string,
): Promise<PublicRegistrationResult | null> {
  const client = await createServerSupabaseClient();
  const { data, error } = requestToken
    ? await client.rpc("get_public_registration_result_secure", {
      p_registration_code: registrationCode,
      p_request_token: requestToken,
    })
    : await client.rpc("get_public_registration_result", {
      p_registration_code: registrationCode,
    });

  if (error) {
    throw new Error("No fue posible consultar el resultado de la inscripción.", {
      cause: error,
    });
  }

  const result = publicRegistrationResultSchema.safeParse(data);
  if (!result.success) return null;
  const value = result.data;
  if (value.status === "cancelled") return value;
  return { ...value, details: await getResultDetails(value.activity_type, value.activity_slug) };
}
