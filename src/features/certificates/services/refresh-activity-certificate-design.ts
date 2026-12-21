import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { CERTIFICATE_DESIGN_REFRESH_BATCH_SIZE, INSTITUTIONAL_ACTIVITY_PDF_PREFIX } from "@/features/certificates/constants/certificate.constants";
import { getCertificateGenerationDataWithClient } from "@/features/certificates/queries/get-certificate-generation-data";
import { getPendingActivityCertificateDesign } from "@/features/certificates/queries/get-pending-activity-certificate-design";
import { loadCertificateDocumentAssets } from "@/features/certificates/services/certificate-assets";
import { removeCertificateFile } from "@/features/certificates/services/remove-certificate-file";
import { storeCertificatePdf } from "@/features/certificates/services/store-certificate-pdf";
import type { CertificateDesignRefreshResult } from "@/features/certificates/types/certificate-design-refresh.types";
import type { CertificateDocumentAssets } from "@/features/certificates/types/certificate.types";
import { getSiteUrl } from "@/lib/env/server-env";
import type { Database } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/supabase-error";

async function refreshCertificate(client: SupabaseClient<Database>, activityId: string, id: string,
  assetsByTemplate: Map<string, CertificateDocumentAssets>): Promise<"updated" | "cleanup_warning" | "already_updated"> {
  const certificate = await getCertificateGenerationDataWithClient(client, id);
  if (!certificate || certificate.certificate_type !== "activity" || certificate.recipient_type !== "participant"
    || certificate.status !== "issued" || certificate.template.background_path || !certificate.file_path?.startsWith(`issued/${id}/`)) {
    throw new Error("El certificado dejó de ser elegible.");
  }
  const oldPath = certificate.file_path;
  if (oldPath.startsWith(`issued/${id}/${INSTITUTIONAL_ACTIVITY_PDF_PREFIX}`)) return "already_updated";
  const assetKey = JSON.stringify(certificate.template.signers);
  const assets = assetsByTemplate.get(assetKey) ?? await loadCertificateDocumentAssets(client, certificate);
  assetsByTemplate.set(assetKey, assets);
  const requestedPath = `issued/${id}/${certificate.certificate_code}-${crypto.randomUUID()}.pdf`;
  const newPath = await storeCertificatePdf(client, certificate, getSiteUrl(), requestedPath, assets, "design-refresh");
  const { data, error } = await client.rpc("replace_activity_certificate_design", {
    p_activity_id: activityId,
    p_certificate_id: id,
    p_expected_file_path: oldPath,
    p_new_file_path: newPath,
  });
  if (error || data !== true) {
    // A lost response can happen after the replacement committed. Check before removing the upload.
    const current = await client.from("certificates").select("file_path").eq("id", id).maybeSingle();
    if (current.data?.file_path !== newPath) {
      if (!current.error) await removeCertificateFile(client, newPath);
      if (current.data?.file_path?.startsWith(`issued/${id}/${INSTITUTIONAL_ACTIVITY_PDF_PREFIX}`)) return "already_updated";
      throw new Error("No se pudo confirmar el archivo nuevo.", { cause: error ?? current.error });
    }
  }
  return await removeCertificateFile(client, oldPath) ? "updated" : "cleanup_warning";
}

export async function refreshActivityCertificateDesign(activityId: string, cursor?: string): Promise<CertificateDesignRefreshResult> {
  const client = await createServerSupabaseClient();
  try {
    const pending = await getPendingActivityCertificateDesign(client, activityId, CERTIFICATE_DESIGN_REFRESH_BATCH_SIZE, cursor);
    if (!pending) return { ok: false, message: "La base de datos todavía no admite la actualización de diseño." };
    const assets = new Map<string, CertificateDocumentAssets>();
    const failedCodes: string[] = [];
    let regeneratedCount = 0;
    let cleanupWarnings = 0;
    let noLongerPending = 0;
    for (const { id, certificate_code } of pending.batch) {
      try {
        const outcome = await refreshCertificate(client, activityId, id, assets);
        if (outcome === "cleanup_warning") cleanupWarnings += 1;
        if (outcome !== "already_updated") regeneratedCount += 1;
        noLongerPending += 1;
      } catch (error) {
        failedCodes.push(certificate_code);
        logSupabaseError("certificate_design_refresh_failed", error instanceof Error ? error : { message: "Unknown error" }, { activityId, id });
      }
    }
    const remaining = pending.batch.length ? await getPendingActivityCertificateDesign(client, activityId).catch((error) => {
      logSupabaseError("certificate_design_remaining_count_failed", error instanceof Error ? error : { message: "Unknown error" }, { activityId });
      return null;
    }) : pending;
    return { ok: true, batch: {
      regeneratedCount, cleanupWarnings, failedCodes,
      pendingCount: remaining?.pending_count ?? Math.max(0, pending.pending_count - noLongerPending),
      nextCursor: pending.batch.length === CERTIFICATE_DESIGN_REFRESH_BATCH_SIZE ? pending.batch.at(-1)?.id ?? null : null,
    } };
  } catch (error) {
    logSupabaseError("certificate_design_batch_query_failed", error instanceof Error ? error : { message: "Unknown error" }, { activityId });
    return { ok: false, message: "No fue posible consultar los certificados pendientes. Actualiza la página y reintenta." };
  }
}
