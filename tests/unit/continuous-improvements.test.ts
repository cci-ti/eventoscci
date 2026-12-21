import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";

import { FormField } from "@/components/molecules/FormField";
import { publicAnalyticsPage } from "@/features/analytics/utils/public-analytics-page";
import { createRegistrationTracker } from "@/features/analytics/utils/registration-tracker";
import { CatalogImpact } from "@/features/catalogs/components/CatalogImpact";
import { parseNotificationFilters } from "@/features/notifications/utils/notification-filters";
import { RegistrationAgenda } from "@/features/registrations/components/RegistrationAgenda";
import { RegistrationIdentityFields } from "@/features/registrations/components/RegistrationIdentityFields";
import { sessionCalendar } from "@/features/registrations/utils/session-calendar";
import { collectSitemapRows } from "@/features/seo/utils/sitemap-pages";

test("identidad enlaza el error, la ayuda y la descripción previa sin repetir identificadores", () => {
  const fields = render(h(RegistrationIdentityFields, { errors: { document_number: ["Corrige el número"] } }));
  assert.match(fields, /aria-describedby="document_number-error"/);
  assert.match(fields, /id="document_number-error" role="alert">Corrige el número/);
  const form = render(h(FormField, {
    label: "Campo", name: "dato", hint: "Ejemplo", error: "Revisa",
    children: h("input", { id: "dato", "aria-describedby": "externo dato-hint" }),
  }));
  assert.match(form, /aria-describedby="externo dato-hint dato-error"/);
  assert.match(form, /aria-invalid="true"/);
  assert.match(form, /id="dato-hint"/);
});

for (const flow of ["group", "individual"] as const) {
  test("un inicio, tres intentos y un éxito en " + flow, () => {
    const events: string[] = [];
    const tracker = createRegistrationTracker({ type: "event", isFree: true }, flow, (name, params) => {
      events.push(name + "/" + params.registration_flow);
    });
    tracker.start();
    tracker.start();
    tracker.attempt();
    tracker.reject("validation");
    tracker.attempt();
    tracker.reject("server");
    tracker.attempt();
    tracker.complete("member");
    tracker.complete("member");
    tracker.attempt();
    assert.deepEqual(events, ["started", "attempted", "rejected", "attempted", "rejected", "attempted", "completed"]
      .map((name) => "registration_" + name + "/" + flow));
  });
}

test("los errores de analítica no interrumpen el flujo y el historial no cuenta como ficha", () => {
  const tracker = createRegistrationTracker({ type: "event", isFree: true }, "group", () => { throw Error(); });
  tracker.attempt();
  tracker.complete("member");
  assert.equal(publicAnalyticsPage("/eventos/realizados")?.contentType, null);
  assert.equal(publicAnalyticsPage("/eventos/uno/inscripcion/resultado"), null);
});

test("el sitemap avanza por filas reales aunque el servidor limite cada página", async () => {
  const entries = Array.from({ length: 1001 }, (_, i) => ({ id: String(i), slug: "item-" + i }));
  const result = await collectSitemapRows(async (from, to) => ({
    count: entries.length, data: entries.slice(from, Math.min(to + 1, from + 200)), error: null,
  }), (item) => item.slug);
  assert.deepEqual(result, entries);
});

test("el sitemap no publica páginas incompletas ni rutas repetidas", async () => {
  const row = { id: "1", slug: "uno" };
  for (const data of [[], [row, { ...row, id: "2" }], [row, { ...row, slug: "dos" }]]) {
    await assert.rejects(collectSitemapRows(async () => ({ count: 2, data, error: null }), (item) => item.slug));
  }
});

const sessions = [{ starts_at: "2030-06-02T15:00:00-05:00", ends_at: "2030-06-02T16:30:00-05:00", label: "Privado" }];
test("calendario local en UTC, sin etiquetas privadas, enlaces ni inyección de campos", () => {
  const uri = sessionCalendar("uno", "Sesión," + "ó".repeat(90) + "\nURL:https://example.test/secret", "Sala; 2", sessions);
  const calendar = decodeURIComponent(uri.split(",")[1]);
  assert.match(calendar, /DTSTART:20300602T200000Z\r\n/);
  assert.match(calendar, /DTEND:20300602T213000Z\r\n/);
  assert.match(calendar, /LOCATION:Sala\\; 2/);
  assert.doesNotMatch(calendar, /Privado|https|secret|\r\nURL:/);
  assert.ok(calendar.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
});

test("agenda presencial, híbrida y virtual solo muestra la sede cuando corresponde", () => {
  for (const modality of ["in_person", "hybrid", "virtual"] as const) {
    const markup = render(h(RegistrationAgenda, { slug: "uno", title: "Curso", modality, venue: "Sede Ica", sessions }));
    assert.equal(markup.includes("Sede Ica"), modality !== "virtual");
    assert.match(markup, /download="agenda-cci.ics"/);
    assert.match(markup, /hora de Lima/);
  }
});

test("el impacto de un ponente incluye sus cursos, eventos y certificados previos", () => {
  const markup = render(h(CatalogImpact, { usage: { certificates: 2, items: [
    { kind: "event", id: "uno", title: "Congreso", status: "published" },
    { kind: "course", id: "dos", title: "Curso", status: "draft" },
  ] } }));
  assert.match(markup, /admin\/actividades\/eventos\/uno\/editar/);
  assert.match(markup, /admin\/cursos\/dos/);
  assert.match(markup, /2 certificados/);
  assert.match(render(h(CatalogImpact, { usage: null })), /No se pudieron comprobar/);
});

test("el filtro de problemas conserva el estado de conciliación anterior", () => {
  for (const estado of ["issues", "review", "failed"]) assert.equal(parseNotificationFilters({ estado }).status, estado);
});
