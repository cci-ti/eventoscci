import Link from "next/link";
import { z } from "zod";

import { ROUTES } from "@/constants/routes";
import { getOperationalAlerts } from "@/features/health/services/operational-health";
import { countNotificationIssues } from "@/features/notifications/queries/get-notifications";
import { getActivityAttendanceRoute, getActivityPaymentsRoute } from "@/features/participation/utils/participation-routes";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const queue = z.array(z.object({
  id: z.uuid(), title: z.string(), contact: z.string(),
  payments: z.number(), attendance: z.number(), ready: z.number(),
}));

const metrics = [
  { key: "payments", label: "Pagos por revisar", href: (id: string) => getActivityPaymentsRoute(id) + "?estado=pending&estado_certificado=pending" },
  { key: "attendance", label: "Asistencia pendiente", href: (id: string) => getActivityAttendanceRoute(id) + "?asistencia=pending&estado=confirmed" },
  { key: "ready", label: "Certificados listos", href: (id: string) => ROUTES.adminCertificatesActivities + "/" + id + "?emision=ready" },
] as const;

async function getQueue() {
  const client = await createServerSupabaseClient();
  const { data, error } = await client.rpc("get_work_queue");
  return error ? null : queue.parse(data);
}

export async function OperationalDashboard({ administrator }: { administrator: boolean }) {
  const [tasks, issues, alerts] = await Promise.all([
    getQueue().catch(() => null),
    administrator ? countNotificationIssues().catch(() => null) : null,
    administrator ? getOperationalAlerts() : [],
  ]);
  return (
    <section className="space-y-4" aria-label="Pendientes por responsable">
      <h2 className="text-xl font-bold">Pendientes por responsable</h2>
      {alerts.length ? <div className="rounded-2xl bg-amber-50 p-4 text-amber-950">
        <h3 className="font-bold">Alertas de operación</h3>
        <ul className="list-disc pl-5">{alerts.map((alert) => <li key={alert}>{alert}</li>)}</ul>
      </div> : null}
      <div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tasks ? metrics.map(({ key, label, href }) => {
          const rows = tasks.filter((item) => item[key] > 0);
          const total = rows.reduce((sum, row) => sum + row[key], 0);
          return <details key={key} className="min-w-0 rounded-2xl border border-cci-200 bg-white">
            <summary className="cursor-pointer rounded-2xl p-4 font-semibold">{label} · {total}</summary>
            {total ? <ul className="max-h-72 divide-y divide-cci-100 overflow-auto px-4">
              {rows.map((row) => <li key={row.id}>
                <Link prefetch={false} href={href(row.id)} className="block break-words py-3 text-sm text-cci-900">
                  <span className="block font-semibold">{row.contact} · {row[key]}</span>
                  <span className="underline">{row.title}</span>
                </Link>
              </li>)}
            </ul> : <p className="px-4 pb-4 text-sm">Sin pendientes.</p>}
          </details>;
        }) : <p className="p-4">No se pudieron consultar las tareas de las actividades.</p>}
        {administrator ? <Link className="rounded-2xl border border-cci-200 bg-white p-4 font-semibold underline"
          href={ROUTES.adminNotifications + "?estado=issues"}>Envíos con problemas · {issues ?? "Sin datos"}</Link> : null}
      </div>
    </section>
  );
}
