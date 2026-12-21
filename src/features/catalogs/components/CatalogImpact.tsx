import Link from "next/link";

import { getAdminActivityRoute } from "@/features/activities/utils/activity-routes";
import type { CatalogUsage } from "@/features/catalogs/queries/get-catalog-usage";
import { getAdminCourseRoute } from "@/features/courses/utils/course-routes";

const labels = { course: "Curso", training: "Capacitación", event: "Evento" };
const states: Record<string, string> = {
  archived: "Archivado", published: "Publicado", draft: "Borrador", finished: "Finalizado", cancelled: "Cancelado",
};

export function CatalogImpact({ usage }: { usage: CatalogUsage | null }) {
  if (!usage) return <p className="rounded-xl bg-amber-50 p-4" role="status">No se pudieron comprobar las fichas vinculadas. Revisa el uso de este registro antes de guardar.</p>;
  return (
    <section className="space-y-2 rounded-2xl border border-cci-200 bg-white p-5 text-sm">
      <h2 className="font-bold text-cci-950">Fichas vinculadas · {usage.items.length}</h2>
      {usage.items.length ? <ul className="max-h-60 divide-y divide-cci-100 overflow-auto">
        {usage.items.map(({ kind, id, status, title }) => <li key={kind + id} className="py-3">
          {labels[kind]} · {states[status] ?? status} · {" "}
          {status === "archived" ? title : <Link className="font-semibold underline" prefetch={false}
            href={kind === "course" ? getAdminCourseRoute(id) : getAdminActivityRoute(kind, id)}>{title}</Link>}
        </li>)}
      </ul> : null}
      {usage.certificates ? <p>Se conservan los datos impresos en {usage.certificates} certificados anteriores.</p> : null}
    </section>
  );
}
