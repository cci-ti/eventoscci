import "server-only";

import { z } from "zod";
import type { CourseStudent, PersonCourseOption } from "@/features/courses/types/course.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { escapePostgrestSearch } from "@/utils/postgrest-search";

export async function getCourseStudents(courseId: string, params: Record<string, string | string[] | undefined>) {
  const page = z.coerce.number().int().min(1).max(1000000).safeParse(params.pagina).data ?? 1;
  const status = z.enum(["active", "completed", "revoked"]).safeParse(params.estado).data;
  const term = typeof params.alumno === "string" ? params.alumno.trim().slice(0, 100) : "";
  const size = 25;
  const from = (page - 1) * size;
  const client = await createServerSupabaseClient();
  const query = client.from("course_enrollments")
    .select("id, status, registration_type, price_snapshot, progress_percent, access_granted_at, revocation_reason, person:people!inner(id, document_number, first_names, last_names, email)", { count: "exact" })
    .eq("course_id", courseId).is("deleted_at", null);
  if (status) query.eq("status", status);
  if (term) query.ilike("person.admin_search_text", "%" + escapePostgrestSearch(term) + "%");
  const { data, count, error } = await query.order("access_granted_at", { ascending: false })
    .order("id").range(from, from + size - 1);
  if (error && error.code !== "PGRST103") throw new Error("No fue posible cargar los alumnos del curso.", { cause: error });
  const items: CourseStudent[] = (data ?? []).map((item) => ({
    accessGrantedAt: item.access_granted_at,
    enrollmentId: item.id,
    person: item.person,
    priceSnapshot: item.price_snapshot,
    progressPercent: item.progress_percent,
    registrationType: item.registration_type,
    revocationReason: item.revocation_reason,
    status: item.status,
  }));
  return { items, page, status, term, total: count ?? 0, pages: Math.max(1, Math.ceil((count ?? 0) / size)) };
}

export async function searchPeopleForCourse(query: string): Promise<PersonCourseOption[]> {
  if (query.trim().length < 2) return [];
  const client = await createServerSupabaseClient();
  const pattern = `%${escapePostgrestSearch(query.trim())}%`;
  const { data, error } = await client.from("people")
    .select("id, document_number, first_names, last_names, email, accounts:user_accounts(user_id, deleted_at, is_active)")
    .is("deleted_at", null)
    .ilike("admin_search_text", pattern)
    .order("last_names").limit(20);
  if (error) throw new Error("No fue posible buscar personas.", { cause: error });
  return (data ?? []).map(({ accounts, ...person }) => ({
    ...person,
    has_account: accounts.some((account) => account.is_active && !account.deleted_at),
  }));
}
