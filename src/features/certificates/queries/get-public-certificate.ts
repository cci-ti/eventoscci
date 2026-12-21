import "server-only";

import { certificatePublicSchema } from "@/features/certificates/schemas/certificate.schema";
import type { CertificatePublicData } from "@/features/certificates/types/certificate.types";
import { logger } from "@/lib/observability/logger";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Lookup = { status: "found"; certificate: CertificatePublicData } |
  { status: "absent" | "unavailable" | "invalid" };

export async function getPublicCertificate(token: string): Promise<Lookup> {
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.rpc("get_public_certificate", { p_access_token: token });
    if (error) throw new Error();
    if (data === null) return { status: "absent" };
    const parsed = certificatePublicSchema.safeParse(data);
    if (parsed.success) return { status: "found", certificate: parsed.data };
    logger.error("public_certificate_invalid_response");
    return { status: "invalid" };
  } catch {
    logger.error("public_certificate_lookup_failed");
    return { status: "unavailable" };
  }
}
