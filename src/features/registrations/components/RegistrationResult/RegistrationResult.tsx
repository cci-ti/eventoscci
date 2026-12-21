import Link from "next/link";
import { RegistrationAgenda } from "@/features/registrations/components/RegistrationAgenda";
import { PaymentInstructions } from "@/features/registrations/components/PaymentInstructions";

import { Badge } from "@/components/atoms/Badge";
import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { getPublicActivityRoute } from "@/features/activities/utils/activity-routes";
import { CertificateRequestCard } from "@/features/registrations/components/CertificateRequestCard";
import { VirtualActivityAccess } from "@/features/registrations/components/VirtualActivityAccess";
import type { RegistrationResultProps } from "@/features/registrations/types/registration.types";
import { formatRegistrationPrice } from "@/features/registrations/utils/registration-formatters";

export function RegistrationResult({ result }: RegistrationResultProps) {
  const cancelled = result.status === "cancelled";
  const confirmed = result.status === "confirmed";
  const details = result.details;
  const showPayment = result.status === "pending" && result.price_snapshot > 0 && !details?.inactive;
  return (
    <article className="mx-auto max-w-2xl py-14 sm:py-20">
      <div className="rounded-3xl border border-cci-100 bg-white p-7 shadow-sm sm:p-10">
        <Badge variant={confirmed ? "success" : "warning"}>
          {cancelled ? "Inscripción cancelada" : confirmed ? "Inscripción confirmada" : "Preinscripción registrada"}
        </Badge>
        <Heading className="mt-5" level={1}>
          {cancelled ? "Tu inscripción fue cancelada" : confirmed ? "Tu inscripción ha sido confirmada" : "Recibimos tu preinscripción"}
        </Heading>
        <Text className="mt-4" size="lg">{result.activity_title}</Text>
        <div className="mt-7 rounded-2xl bg-slate-100 p-5">
          <Text size="sm">Código de inscripción</Text>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wide text-cci-950">
            {result.registration_code}
          </p>
        </div>
        {!cancelled ? <Text className="mt-3" size="sm">El correo se procesa por separado. Conserva tu código de inscripción.</Text> : null}
        {!confirmed ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <Text>
              {cancelled
                ? "Esta inscripción ya no reserva una plaza. Si necesitas ayuda, comunícate con la Cámara de Comercio de Ica e indica tu código."
                : details?.inactive ? "La actividad ya no está activa. Consulta el estado de tu solicitud con la Cámara."
                : "Tu participación todavía no está confirmada. Comunícate con la Cámara de Comercio de Ica para coordinar la validación correspondiente."}
            </Text>
            {showPayment ? (
              <div className="mt-4 space-y-3">
                <p className="text-lg font-bold text-cci-950">Importe de la inscripción · {formatRegistrationPrice(result.price_snapshot)}</p>
                {details?.paymentNote ? <PaymentInstructions note={details.paymentNote} /> : null}
                <p className="text-sm">Indica tu código de inscripción al responsable. Si ya pagaste, solicita la validación antes de realizar otro pago.</p>
              </div>
            ) : null}
            {result.contact_name ? <Text className="mt-3" size="sm"><strong>Contacto:</strong> {result.contact_name}</Text> : null}
            {result.contact_phone ? <Text size="sm">{result.contact_phone}</Text> : null}
            {result.contact_email ? <Text size="sm">{result.contact_email}</Text> : null}
          </div>
        ) : null}
        {confirmed && result.activity_modality && result.virtual_access_url ? (
          <VirtualActivityAccess
            modality={result.activity_modality}
            sessions={result.activity_sessions}
            venueAddress={result.venue_address}
            venueName={result.venue_name}
            venueReference={result.venue_reference}
            virtualAccessUrl={result.virtual_access_url}
          />
        ) : null}
        {confirmed && !details?.inactive ? (
          <RegistrationAgenda slug={result.activity_slug} title={result.activity_title}
            modality={result.activity_modality ?? details?.modality ?? null}
            sessions={result.activity_modality ? result.activity_sessions : details?.sessions ?? []}
            address={result.venue_address ?? details?.address} venue={result.venue_name ?? details?.venue}
            reference={result.venue_reference ?? details?.reference} accessShown={Boolean(result.virtual_access_url)} />
        ) : null}
        {!cancelled && result.certificate_mode === "included" ? (
          <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <Badge variant="success">Certificado incluido</Badge>
            <Text className="mt-3">
              Esta actividad incluye certificado sin pago adicional. Se emitirá a quienes cumplan las condiciones de participación y asistencia.
            </Text>
          </section>
        ) : null}
        {result.certificate_mode === "optional_paid" && result.status === "pending" && !details?.inactive ? (
          <section className="mt-6 rounded-2xl border border-cci-200 bg-cci-50 p-5">
            <Badge variant={result.certificate_requested_at ? "success" : "neutral"}>
              {result.certificate_requested_at ? "Solicitud de certificado registrada" : "Certificado digital opcional"}
            </Badge>
            <p className="mt-3 text-lg font-bold text-cci-950">
              Precio aplicable: {formatRegistrationPrice(result.certificate_price ?? 0)}
            </p>
            <Text className="mt-2" size="sm">
              {result.certificate_requested_at
                ? "Conservaremos tu solicitud mientras se confirma tu participación. El responsable podrá contactarte para continuar la coordinación."
                : "Podrás solicitarlo cuando tu participación quede confirmada."}
            </Text>
          </section>
        ) : null}
        {result.certificate_mode === "optional_paid"
        && confirmed
        && result.certificate_price
        && result.certificate_request_token ? (
          <CertificateRequestCard
            alreadyRequested={Boolean(result.certificate_requested_at)}
            certificatePrice={result.certificate_price}
            registrationCode={result.registration_code}
            requestToken={result.certificate_request_token}
          />
          ) : null}
        <Link
          className="mt-7 inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-cci-50"
          href={getPublicActivityRoute(result.activity_type, result.activity_slug)}
        >
          Volver a la actividad
        </Link>
      </div>
    </article>
  );
}
