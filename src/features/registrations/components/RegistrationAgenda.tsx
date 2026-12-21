import { formatActivityDate } from "@/features/activities/utils/activity-formatters";
import { sessionCalendar } from "@/features/registrations/utils/session-calendar";
import type { RegistrationActivitySession } from "@/features/registrations/types/registration.types";
import type { ActivityModality } from "@/features/activities/types/activity.types";

interface AgendaProps {
  slug: string;
  title: string;
  modality: ActivityModality | null;
  venue?: string | null;
  address?: string | null;
  reference?: string | null;
  sessions: RegistrationActivitySession[];
  accessShown?: boolean;
}

export function RegistrationAgenda({ slug, title, modality, venue, address, reference, sessions, accessShown }: AgendaProps) {
  const location = modality === "virtual" ? "Virtual" : [venue, address].filter(Boolean).join(" · ");
  if (!modality && !sessions.length) return null;
  return (
    <section className="mt-5 space-y-3 rounded-2xl border border-cci-200 p-5" aria-label="Agenda de la actividad">
      {!accessShown ? <>
        <h2 className="font-bold text-cci-950">Fecha y lugar</h2>
        {sessions.length ? <ul className="space-y-2 text-sm">
          {sessions.map((session) => <li key={session.starts_at}>
            {session.label ? <strong>{session.label} · </strong> : null}
            <time dateTime={session.starts_at}>{formatActivityDate(session.starts_at)}</time> (hora de Lima)
          </li>)}
        </ul> : <p className="text-sm">No hay próximas sesiones anunciadas.</p>}
        {location ? <p className="text-sm">{location}</p> : null}
        {modality !== "virtual" && reference ? <p className="text-sm">{reference}</p> : null}
        {modality && modality !== "in_person" && sessions.length > 0 ? <p className="text-sm">Para conectarte, revisa el correo de confirmación de tu plaza.</p> : null}
      </> : null}
      {sessions.length > 0 ? <>
        <a className="inline-flex min-h-11 items-center rounded-xl bg-cci-950 px-4 font-semibold text-white"
          download="agenda-cci.ics" href={sessionCalendar(slug, title, location, sessions)}>Añadir al calendario</a>
        <p className="text-sm text-slate-600">El archivo de calendario no contiene el enlace de acceso privado.</p>
      </> : null}
    </section>
  );
}
