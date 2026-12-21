import { Input } from "@/components/atoms/Input";
import { Select } from "@/components/atoms/Select";
import Link from "next/link";

import { Pagination } from "@/components/molecules/Pagination";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import type { RegistrationSuggestionsTemplateProps } from "@/components/templates/RegistrationSuggestionsTemplate/types/registration-suggestions-template.types";
import { ROUTES } from "@/constants/routes";
import { FilterResults } from "@/features/admin-filters/components/FilterWorkspace";
import { FilterExportLink } from "@/features/admin-filters/components/FilterWorkspace";
import { RegistrationSuggestionFilters } from "@/features/registrations/components/RegistrationSuggestionFilters";
import { RegistrationSuggestionsTable } from "@/features/registrations/components/RegistrationSuggestionsTable";

export function RegistrationSuggestionsTemplate({ activities, data, filters }: RegistrationSuggestionsTemplateProps) {
  const query = new URLSearchParams();
  if (filters.activityId) query.set("actividad", filters.activityId);
  if (filters.activityType) query.set("tipo", filters.activityType);
  if (filters.audience !== "all") query.set("perfil", filters.audience);
  if (filters.query) query.set("q", filters.query);
  const searchParams = { actividad: filters.activityId, perfil: filters.audience === "all" ? undefined : filters.audience, q: filters.query, tipo: filters.activityType };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-3"><Link className="text-sm font-semibold text-slate-700 hover:underline" href={ROUTES.adminRegistrations}>← Volver a Participación</Link><SectionHeading description={`${data.total} respuestas abiertas para orientar la programación de nuevas actividades.`} eyebrow="Escucha a tus participantes" title="Sugerencias" /></div>
        <FilterExportLink className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold hover:bg-cci-50" href={`${ROUTES.adminRegistrationSuggestions}/exportar?${query.toString()}`}>Exportar Excel</FilterExportLink>
      </div>
      <section className="space-y-2" aria-label="Opciones de actividad">
        <form className="flex flex-wrap items-center gap-2" method="get">
          {Object.entries(searchParams).map(([key, value]) => value ? <input key={key} type="hidden" name={key} value={value} /> : null)}
          <Input className="max-w-xs" type="search" aria-label="Título de actividad" name="buscar_actividad" placeholder="Buscar actividad por título" defaultValue={activities.term} />
          <Select className="max-w-xs" name="estado_actividad" defaultValue={activities.status ?? ""} aria-label="Estado de la actividad">
            <option value="">Todos los estados</option><option value="published">Publicadas</option>
            <option value="draft">Borradores</option><option value="finished">Finalizadas</option><option value="cancelled">Canceladas</option>
          </Select>
          <button type="submit" className="min-h-11 rounded-xl bg-cci-900 px-4 text-white">Buscar actividades</button>
        </form>
        <p className="text-sm text-slate-600">{activities.total} coincidencias. Elige una actividad en el filtro de sugerencias.</p>
        <nav aria-label="Páginas de actividades" className="flex gap-3 text-sm">
          {[activities.page - 1, activities.page + 1].map((page) => {
            if (page < 1 || (page > activities.pages && page > activities.page)) return null;
            const params = new URLSearchParams(query);
            params.set("pag_actividad", String(page));
            if (activities.term) params.set("buscar_actividad", activities.term);
            if (activities.status) params.set("estado_actividad", activities.status);
            return <Link className="font-semibold underline" key={page} href={"?" + params}>{page < activities.page ? "Actividades anteriores" : "Más actividades"}</Link>;
          })}
        </nav>
      </section>
      <RegistrationSuggestionFilters activities={activities.items} filters={filters} total={data.total} />
      <FilterResults><RegistrationSuggestionsTable items={data.items} /></FilterResults>
      <Pagination page={data.page} pageCount={data.pageCount} pathname={ROUTES.adminRegistrationSuggestions} searchParams={searchParams} />
    </div>
  );
}
