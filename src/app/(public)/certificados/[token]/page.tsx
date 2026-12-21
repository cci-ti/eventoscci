import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CertificatePublicTemplate } from "@/components/templates/CertificatePublicTemplate";
import { ROUTES } from "@/constants/routes";
import { getCurrentAccount } from "@/features/auth/queries/get-current-account";
import { getCertificateRecommendationsSafely } from "@/features/certificates/queries/get-certificate-recommendations";
import { getPublicCertificate } from "@/features/certificates/queries/get-public-certificate";
import type { CertificateRouteProps } from "@/features/certificates/types/certificate.types";
import { buildNoIndexMetadata } from "@/features/seo/services/build-page-metadata";

export const metadata: Metadata = buildNoIndexMetadata("Certificado CCI");

export default async function PublicCertificatePage({ params }: CertificateRouteProps) {
  const { token } = await params;
  const [account, result] = await Promise.all([getCurrentAccount().catch(() => null), getPublicCertificate(token)]);
  if (result.status === "absent") notFound();
  if (result.status !== "found") return (
    <section className="mx-auto max-w-xl space-y-4 px-5 py-20" role="alert">
      <h1 className="text-2xl font-bold">No pudimos consultar el certificado</h1>
      <p>El servicio no está disponible en este momento. Vuelve a intentarlo en unos instantes.</p>
      <a className="font-semibold text-cci-800 underline" href={`/certificados/${encodeURIComponent(token)}`}>Volver a consultar</a>
    </section>
  );
  const { certificate } = result;
  const context = certificate.source_activity_id && certificate.source_activity_type ? {
    source_activity_id: certificate.source_activity_id,
    source_activity_type: certificate.source_activity_type,
    source_category_id: certificate.source_category_id,
  } : null;
  const recommendations = await getCertificateRecommendationsSafely(context);
  const hasActiveAccount = Boolean(account?.isActive);
  const accountHref = hasActiveAccount ? ROUTES.campusCertificates : `${ROUTES.register}?next=${encodeURIComponent(ROUTES.campusCertificates)}`;
  return <CertificatePublicTemplate accountHref={accountHref} accountLabel={hasActiveAccount ? "Ver en Mi Campus" : "Crear cuenta en el Campus"} certificate={certificate} recommendations={recommendations} token={token} />;
}
