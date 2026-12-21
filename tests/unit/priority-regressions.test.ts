import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import config from "../../next.config";
import { analyticsPageFields, publicAnalyticsPage } from "@/features/analytics/utils/public-analytics-page";
import { lessonFormSchema } from "@/features/courses/schemas/course-content.schema";
import { getLessonVideoSource } from "@/features/courses/utils/video";
import type { Lesson } from "@/features/courses/types/course.types";
import { MemberGroupResult } from "@/features/member-groups/components/MemberGroupResult/MemberGroupResult";
import { canClaimDelivery, needsDeliveryReview, REMINDER_EVENT, reviewUpdate, STALE_AFTER_MS } from "@/features/notifications/utils/delivery-review";
import { parseNotificationFilters } from "@/features/notifications/utils/notification-filters";
import { completeExport, readExportRows } from "@/utils/export-pages";

test("una solicitud grupal cancelada no ofrece pago ni confirma plazas", () => {
  const markup = renderToStaticMarkup(createElement(MemberGroupResult, { result: {
    activity_slug: "prueba", activity_title: "Prueba", activity_type: "event",
    attendees: [{ first_names: "Ana", last_names: "Prueba", status: "cancelled", price: 50, is_complimentary: false, registration_code: "DEMO" }],
    company_name: "Empresa", company_ruc: "20123456789", confirmed_amount: 0, confirmed_count: 0,
    contact_whatsapp_phone: "999999999", is_free: false, complimentary_count: 0, pending_amount: 0,
    pending_count: 0, request_code: "DEMO", request_id: "demo", total: 0,
  } }));
  assert.match(markup, /Solicitud cancelada/);
  assert.doesNotMatch(markup, /Plazas confirmadas|Coordinar el pago|wa\.me/);
});

test("la política de marcos permite los proveedores del campus y conserva mapas y restricciones", async () => {
  const headers = (await config.headers!())[0].headers;
  const policy = headers.find(({ key }) => key === "Content-Security-Policy")!.value;
  const frames = policy.match(/frame-src ([^;]+)/)![1].split(" ");
  for (const provider of ["youtube", "vimeo"]) {
    const source = getLessonVideoSource({ video_provider: provider, video_asset_id: "123456" } as Lesson);
    assert.ok(source && frames.includes(new URL(source.url).origin));
  }
  assert.deepEqual(frames.filter((origin) => !origin.includes("youtube") && !origin.includes("vimeo")),
    ["'self'", "https://www.google.com", "https://maps.google.com"]);
  assert.match(policy, /frame-ancestors 'none'/);
});

test("solo la clase obligatoria publicada exige duración y expone el error en su campo", () => {
  const lesson = { courseId: crypto.randomUUID(), moduleId: crypto.randomUUID(), description: "", id: "", sortOrder: 0,
    title: "Clase de prueba", videoAssetId: "123456", videoProvider: "vimeo", videoStoragePath: "",
    isPublished: true, isRequired: true, durationSeconds: null };
  const result = lessonFormSchema.safeParse(lesson);
  assert.equal(result.success, false);
  assert.deepEqual(result.error.issues[0].path, ["durationSeconds"]);
  for (const change of [{ isPublished: false }, { isRequired: false }, { durationSeconds: 120 }]) {
    assert.ok(lessonFormSchema.safeParse({ ...lesson, ...change }).success);
  }
  assert.equal(lessonFormSchema.safeParse({ ...lesson, durationSeconds: 0 }).success, false);
});

test("la analítica excluye resultados, documentos y páginas privadas", () => {
  for (const path of ["/certificados/token", "/admin", "/campus/perfil", "/auth/confirm", "/login", "/registro",
    "/eventos/prueba/inscripcion/resultado", "/capacitaciones/prueba/inscripcion/resultado",
    "/eventos/prueba?solicitud=privada", "/eventos/prueba%2Facceso"]) {
    assert.equal(publicAnalyticsPage(path), null);
  }
  assert.equal(publicAnalyticsPage("/eventos/realizados")?.contentType, null);
  assert.equal(publicAnalyticsPage("/eventos/feria")?.contentType, "event");
  const url = new URL("https://cci.test/eventos/feria/inscripcion?q=privado#token");
  const page = publicAnalyticsPage(url.pathname)!;
  assert.equal(page.contentType, null);
  const fields = analyticsPageFields(url.origin, page.path);
  assert.equal(fields.page_location, "https://cci.test/eventos/feria/inscripcion");
  assert.equal(fields.page_referrer, "");
  assert.doesNotMatch(JSON.stringify(fields), /privado|token/);
});

test("los reportes paginan incluso si la API devuelve menos filas de las solicitadas", async () => {
  for (const count of [0, 999, 1000, 1001, 1100, 5000]) {
    const expected = Array.from({ length: count }, (_, id) => ({ id: String(id) }));
    const rows = await readExportRows(async (from, to) => ({
      count, data: expected.slice(from, Math.min(from + 97, to + 1)), error: null,
    }));
    assert.deepEqual(rows, expected);
  }
});

test("los reportes rechazan resultados parciales, duplicados, totales variables y excesos", async () => {
  for (const [status, second] of [
    [409, { data: [], count: 2 }], [409, { data: [{ id: "1" }], count: 2 }],
    [409, { data: [{ id: "2" }], count: 3 }], [413, { data: [], count: 5001 }],
    [503, { data: [], count: null }],
  ] as const) {
    const response = await completeExport(async () => {
      await readExportRows(async (offset) => offset
        ? { ...second, data: [...second.data], error: null }
        : { data: [{ id: "1" }], count: 2, error: null });
      return new Response("OK");
    });
    assert.equal(response.status, status);
    assert.match(response.headers.get("Cache-Control") ?? "", /no-store/);
  }
});

test("un envío incierto no se reintenta hasta verificarlo y los recordatorios conservan su flujo", () => {
  const item = { updated_at: new Date(0).toISOString(), event_type: "activity_certificate_issued",
    next_attempt_at: null, status: "processing" } as const;
  assert.equal(needsDeliveryReview(item, STALE_AFTER_MS - 1), false);
  assert.equal(needsDeliveryReview(item, STALE_AFTER_MS), true);
  assert.equal(needsDeliveryReview({ ...item, event_type: REMINDER_EVENT }), false);
  assert.equal(parseNotificationFilters({ estado: "review" }).status, "review");
  assert.equal(canClaimDelivery({ ...item, ...reviewUpdate }), false);
  assert.equal(canClaimDelivery({ ...item, status: "failed" }), true);
  assert.equal(canClaimDelivery({ ...item, status: "pending" }), true);
  assert.equal(canClaimDelivery({ ...item, status: "sent" }), false);
  assert.equal(canClaimDelivery({ ...item, status: "cancelled" }), false);
});
