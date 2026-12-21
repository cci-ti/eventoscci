import { z } from "zod";

import { getAdminSession } from "@/features/auth/services/admin-session";
import { getActivityAccess } from "@/features/auth/services/activity-scope";
import { getMemberGroupAdminList } from "@/features/member-groups/queries/get-member-group-admin-list";
import { memberGroupsToTable, type MemberGroupExportSeat } from "@/features/member-groups/utils/member-group-export";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { completeExport, ExportError, readExportRows } from "@/utils/export-pages";
import { createXlsxResponse } from "@/utils/xlsx-export";

export function GET(request: Request): Promise<Response> {
  return completeExport(() => exportReport(request));
}

async function exportReport(request: Request): Promise<Response> {
  const account = await getAdminSession();
  if (!account) return new Response("No autorizado", { status: 401 });
  const params = new URL(request.url).searchParams;
  const query = params.get("q")?.trim().slice(0, 100);
  const activityValue = params.get("actividad") ?? "";
  const activityId = z.uuid().safeParse(activityValue).success ? activityValue : undefined;
  if ((account.role === "operator" && !activityId) || (activityId && !await getActivityAccess(activityId))) {
    return new Response("Actividad no disponible", { status: 404 });
  }
  const rawStatus = params.get("estado");
  const status = rawStatus === "pending" || rawStatus === "partial" || rawStatus === "complete" ? rawStatus : undefined;
  const groups = await readExportRows(async (from) => {
    const result = await getMemberGroupAdminList({ activityId, query, status, page: 1 + from / 100, pageSize: 100 });
    if (result.items.length < 100 && from + result.items.length < result.total) throw new ExportError();
    return { data: result.items, count: result.total, error: null };
  }, 5000, 100);
  const client = await createServerSupabaseClient();
  const seats: MemberGroupExportSeat[] = [];
  for (let offset = 0; offset < groups.length; offset += 100) {
    const ids = groups.slice(offset, offset + 100).map((group) => group.id);
    const data = await readExportRows((from, to) => client.from("registrations")
      .select("id, member_group_request_id, registration_code, first_names_snapshot, last_names_snapshot, status, price_snapshot, is_complimentary, person:people!inner(document_type, document_number, email)", { count: "exact" })
      .in("member_group_request_id", ids).is("deleted_at", null)
      .order("created_at").order("id").range(from, to), 100 * 500);
    const counts = new Map<string, { pending: number; confirmed: number; cancelled: number }>();
    for (const row of data) {
      const groupId = row.member_group_request_id;
      if (!groupId || !ids.includes(groupId)) throw new ExportError();
      const count = counts.get(groupId) ?? { pending: 0, confirmed: 0, cancelled: 0 };
      count[row.status] += 1;
      counts.set(groupId, count);
    }
    for (const group of groups.slice(offset, offset + 100)) {
      const count = counts.get(group.id);
      if (!count || count.pending !== group.pending_count || count.confirmed !== group.confirmed_count
        || count.pending + count.confirmed !== group.seat_count) throw new ExportError();
    }
    seats.push(...data.map((item) => ({
      requestId: item.member_group_request_id ?? "", code: item.registration_code,
      firstNames: item.first_names_snapshot ?? "", lastNames: item.last_names_snapshot ?? "",
      document: `${item.person.document_type.toUpperCase()} ${item.person.document_number}`,
      email: item.person.email, status: item.status, price: item.price_snapshot,
      isComplimentary: item.is_complimentary,
    })));
  }
  return createXlsxResponse(memberGroupsToTable(groups, seats), `solicitudes-asociados-${new Date().toISOString().slice(0, 10)}`, "Solicitudes");
}
