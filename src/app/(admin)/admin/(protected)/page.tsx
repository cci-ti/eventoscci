import { Suspense } from "react";
import { OperationalDashboard } from "@/features/participation/components/OperationalDashboard";
import Link from "next/link";

import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ROUTES } from "@/constants/routes";
import { requireAdmin } from "@/features/auth/services/admin-session";
import { getInternalActivityContacts } from "@/features/auth/services/activity-scope";

export default async function AdminPage() {
  const account = await requireAdmin();
  const isAdministrator = account.role === "administrator";
  const contacts = isAdministrator ? [] : await getInternalActivityContacts();
  return (
    <div className="space-y-8">
      <header className="rounded-[2rem] bg-cci-950 px-6 py-9 text-white sm:px-9">
        <div className="[&_h1]:text-white [&_p]:text-white/65"><SectionHeading description="Crea, publica y administra toda la experiencia de eventos y formación desde un mismo lugar." eyebrow="Panel interno" title="Gestión CCI" /></div>
      </header>
      {!isAdministrator && !contacts.length ? <p className="rounded-2xl border border-cci-200 bg-white p-5 text-sm">Tu cuenta aún no tiene un contacto de atención activo. Pide a un administrador completo que lo vincule para poder gestionar actividades.</p> : null}
      <Suspense fallback={<p role="status">Consultando pendientes…</p>}>
        <OperationalDashboard administrator={isAdministrator} />
      </Suspense>
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Link className="rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-200 hover:shadow-lg" href={ROUTES.adminEvents}>
          <Heading level={3}>Eventos</Heading>
          <Text className="mt-2">Administra encuentros, congresos y actividades institucionales.</Text>
        </Link>
        <Link className="rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-200 hover:shadow-lg" href={ROUTES.adminTrainings}>
          <Heading level={3}>Capacitaciones</Heading>
          <Text className="mt-2">Administra talleres y programas de formación empresarial.</Text>
        </Link>
        <Link className="rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-200 hover:shadow-lg" href={ROUTES.adminRegistrations}>
          <Heading level={3}>Participación</Heading>
          <Text className="mt-2">Gestiona inscripciones y asistencia dentro del contexto de cada actividad.</Text>
        </Link>
        {isAdministrator ? <Link className="rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-200 hover:shadow-lg" href={ROUTES.adminParticipants}>
          <Heading level={3}>Directorio</Heading>
          <Text className="mt-2">Consulta la ficha y el historial institucional de cada persona.</Text>
        </Link> : null}
        <Link className="rounded-3xl border border-cci-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cci-200 hover:shadow-lg" href={ROUTES.adminCertificates}>
          <Heading level={3}>Certificados</Heading>
          <Text className="mt-2">Emite documentos a asistentes y administra su vigencia.</Text>
        </Link>
      </div>
    </div>
  );
}
