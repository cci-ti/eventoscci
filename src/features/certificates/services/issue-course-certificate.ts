import "server-only";

import { z } from "zod";

import { getCertificateGenerationDataWithClient } from "@/features/certificates/queries/get-certificate-generation-data";
import { storeCertificatePdf } from "@/features/certificates/services/store-certificate-pdf";
import { scheduleNotificationDelivery } from "@/features/notifications/services/process-notifications";
import { getSiteUrl } from "@/lib/env/server-env";
import { logger } from "@/lib/observability/logger";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";

const reservation = z.object({ path: z.string().min(1), bound: z.boolean(), uploaded: z.boolean() });
const finalization = z.object({ changed: z.boolean(), certificate_id: z.uuid() });

export async function issueCourseCertificate(certificateId: string): Promise<void> {
  const client = createServiceRoleSupabaseClient();
  const certificate = await getCertificateGenerationDataWithClient(client, certificateId);
  if (!certificate || certificate.certificate_type !== "course" || certificate.status !== "issued") {
    throw new Error("CERTIFICATE_NOT_AVAILABLE");
  }
  if (certificate.file_path) return;

  async function reserve() {
    const result = await client.rpc("reserve_course_pdf", { p_certificate_id: certificateId });
    if (result.error) throw new Error("CERTIFICATE_RESERVATION_FAILED");
    return reservation.parse(result.data);
  }

  const siteUrl = getSiteUrl();
  const target = await reserve();
  if (target.bound) return;
  if (!target.uploaded) {
    try {
      // Storage rejects an overwrite. Both requests compete for the same object.
      await storeCertificatePdf(client, certificate, siteUrl, target.path);
    } catch (error) {
      const current = await reserve();
      if (current.bound) return;
      if (!current.uploaded || current.path !== target.path) throw error;
    }
  }

  let changed = false;
  try {
    const finalized = await client.rpc("finalize_course_certificate", {
      p_certificate_id: certificateId, p_file_path: target.path, p_public_base_url: siteUrl,
    });
    const result = finalization.safeParse(finalized.data);
    changed = !finalized.error && result.success && result.data.changed && result.data.certificate_id === certificateId;
  } catch {
    // The server may have committed even though the response was lost.
  }
  if (!changed) {
    const current = await reserve();
    if (!current.bound) throw new Error("CERTIFICATE_FINALIZE_FAILED");
    if (current.path !== target.path) {
      // Preserve the authoritative attachment, including any pre-migration upload.
      logger.warn("course_pdf_reservation_conflict", { certificateId });
    }
  }
  scheduleNotificationDelivery();
}
