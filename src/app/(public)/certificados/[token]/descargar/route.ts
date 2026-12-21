import { CERTIFICATE_BUCKET } from "@/features/certificates/constants/certificate.constants";
import { recordCertificatePublicAccess } from "@/features/certificates/services/record-certificate-public-access";
import type { CertificateDownloadRouteContext } from "@/features/certificates/types/certificate-route.types";
import { getCertificateAccessSource } from "@/features/certificates/utils/certificate-access-source";
import { getCertificateRequestMetadata } from "@/features/certificates/utils/certificate-request-metadata";
import { logger } from "@/lib/observability/logger";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";

export async function GET(request: Request, context: CertificateDownloadRouteContext): Promise<Response> {
  const { token } = await context.params;
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow, noarchive" };
  let client;
  let location: string;
  let stage = "lookup";
  try {
    client = createServiceRoleSupabaseClient();
    const file = await client.rpc("get_public_certificate_file", { p_access_token: token });
    if (file.error) throw new Error();
    if (file.data === null) return new Response("Certificado no disponible", { status: 404, headers });
    stage = "file_response";
    if (typeof file.data !== "string" || !file.data.trim()) throw new Error();
    stage = "signature";
    const signed = await client.storage.from(CERTIFICATE_BUCKET).createSignedUrl(file.data, 60);
    if (signed.error || !signed.data?.signedUrl) throw new Error();
    const url = new URL(signed.data.signedUrl);
    if (!["https:", "http:"].includes(url.protocol)) throw new Error();
    location = url.href;
  } catch {
    logger.error("public_certificate_download_failed", { stage });
    return new Response("No pudimos preparar la descarga. Vuelve a intentarlo en unos instantes.", {
      status: 503, headers: { ...headers, "Retry-After": "30" },
    });
  }
  const requestUrl = new URL(request.url);
  try {
    await recordCertificatePublicAccess(client, {
      action: "certificate.public_download",
      ...getCertificateRequestMetadata(request.headers),
      source: getCertificateAccessSource(requestUrl.search, request.headers.get("referer") ?? "", requestUrl.origin),
      token,
    });
  } catch {
    logger.warn("public_certificate_download_tracking_failed");
  }
  return new Response(null, { headers: { ...headers, Location: location }, status: 302 });
}
