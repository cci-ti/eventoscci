import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import { getEventCatalogArguments } from "@/features/activities/utils/event-catalog-arguments";
import { filterAndSortActivities } from "@/features/activities/utils/filter-activities";
import type { ActivityListItem } from "@/features/activities/types/activity.types";
import { safeAdminRedirect, safeAuthRedirect } from "@/features/auth/utils/safe-auth-redirect";
import { lessonFormSchema, materialMetadataSchema } from "@/features/courses/schemas/course-content.schema";
import { videoPreview } from "@/features/courses/utils/video";
import { createOutboxWorker, processOutboxBatch } from "@/features/notifications/utils/outbox-workers";
import { clearSnapshot, persistSnapshot, readPendingProgress } from "@/features/progress/utils/pending-progress";
import { certificateLink, recoveryLink, validateProductionSite } from "@/lib/env/site-links";

test("el procesador agrupa llamadas concurrentes y limita las entregas en vuelo", async () => {
  let runs = 0;
  let active = 0;
  let peak = 0;
  const delivered: number[] = [];
  const worker = createOutboxWorker(async () => {
    runs++;
    const batch = runs === 1 ? Array.from({ length: 20 }, (_, index) => index) : [20];
    await processOutboxBatch(batch, async (index) => {
      peak = Math.max(peak, ++active);
      await sleep(1);
      active--;
      delivered.push(index);
    });
  });
  await Promise.all([worker(), worker(), worker()]);
  assert.equal(runs, 2);
  assert.equal(peak, 5);
  assert.equal(delivered.length, 21);
  assert.equal(new Set(delivered).size, 21);
});

test("las capacitaciones filtran desde medianoche de Lima y dejan las terminadas al final", () => {
  const now = new Date("2027-03-10T00:00:00Z");
  const items = ["2027-03-09T22:00:00Z", "2027-03-11T05:00:00Z", "2027-03-11T02:00:00Z"]
    .map((starts_at, id) => ({ id: String(id), dates: [{ starts_at }] } as ActivityListItem));
  assert.deepEqual(filterAndSortActivities(items, { page: 1 }, now).map((a) => a.id), ["2", "1", "0"]);
  assert.deepEqual(filterAndSortActivities(items, { page: 1, date: "2027-03-11" }, now).map((a) => a.id), ["1"]);
  assert.equal(getEventCatalogArguments("upcoming", { page: 1, date: "2027-02-30" }), null);
  assert.equal(getEventCatalogArguments("upcoming", { page: 1, category: "invalid" }), null);
});

test("los destinos de acceso solo admiten parámetros pertinentes y rutas locales", () => {
  const id = crypto.randomUUID();
  const lesson = `/campus/cursos/${id}?clase=${id}&panel=recursos`;
  assert.equal(safeAuthRedirect(lesson + "&token=abc#secret"), lesson);
  assert.equal(safeAuthRedirect(`/campus/cursos/${id}?quiz=${id}`), `/campus/cursos/${id}?quiz=${id}`);
  assert.equal(safeAdminRedirect("/admin/inscripciones?estado=confirmed&q=DNI"), "/admin/inscripciones?estado=confirmed");
  assert.equal(safeAdminRedirect("/admin/notificaciones?estado=review&next=external"), "/admin/notificaciones?estado=review");
  for (const target of ["//otro.test", "/campus/../../admin", "https://otro.test", "/campus/..//otro.test", "/admin/login"]) {
    assert.equal(safeAuthRedirect(target), "/campus");
    assert.equal(safeAdminRedirect(target), "/admin");
  }
});

test("una respuesta tardía no elimina el avance posterior pendiente de confirmación", () => {
  const values = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  } });
  try {
    const snapshot = { watchedSeconds: 29, lastPositionSeconds: 35, version: "new" };
    const confirmed = { watchedSeconds: 12, lastPositionSeconds: 12, isCompleted: false, courseProgressPercent: 0, progressPercent: 10 };
    persistSnapshot("class", snapshot);
    clearSnapshot("class", "old");
    assert.deepEqual(readPendingProgress("class", 100, confirmed), snapshot);
    assert.equal(readPendingProgress("class", 100, { ...confirmed, watchedSeconds: 30 }), null);
    clearSnapshot("class", "new");
    assert.equal(readPendingProgress("class", 100, confirmed), null);
  } finally {
    if (previous) Object.defineProperty(globalThis, "sessionStorage", previous);
    else Reflect.deleteProperty(globalThis, "sessionStorage");
  }
});

test("el editor rechaza enlaces incompletos y proveedores cruzados en el campo de video", () => {
  const lesson = { courseId: crypto.randomUUID(), moduleId: crypto.randomUUID(), id: "", description: "",
    title: "Clase", durationSeconds: 60, isPublished: true, isRequired: true, videoStoragePath: "", sortOrder: 1 };
  for (const [videoProvider, videoAssetId] of [["youtube", "https://vimeo.com/123456"], ["vimeo", "abc"],
    ["external", "https://"], ["youtube", "https://notyoutube.com/watch?v=dQw4w9WgXcQ"], ["youtube", "short"]]) {
    const result = lessonFormSchema.safeParse({ ...lesson, videoProvider, videoAssetId });
    assert.deepEqual(result.error?.issues[0].path, ["videoAssetId"]);
  }
  assert.ok(videoPreview("youtube", "https://youtu.be/dQw4w9WgXcQ?t=5"));
  assert.ok(videoPreview("vimeo", "76979871"));
  assert.ok(videoPreview("external", "https://videos.test/a.mp4"));
  const material = { ...lesson, materialId: "", storagePath: "", materialType: "external_link", fileSizeBytes: null, mimeType: "" };
  assert.deepEqual(materialMetadataSchema.safeParse({ ...material, externalUrl: "https://" }).error?.issues[0].path, ["externalUrl"]);
  assert.ok(materialMetadataSchema.safeParse({ ...material, externalUrl: "https://sitio.test/material" }).success);
});

test("el QR y la recuperación usan el mismo origen HTTPS de destino", () => {
  const site = "https://eventos.cci.test";
  assert.ok(validateProductionSite(site));
  assert.equal(certificateLink(site, "abc"), site + "/certificados/abc");
  assert.equal(new URL(recoveryLink(site)).searchParams.get("next"), "/restablecer-contrasena");
  for (const invalid of ["http://eventos.cci.test", "https://127.0.0.1", site + "/ruta", site + "?token=abc", "https://user@cci.test"]) {
    assert.equal(validateProductionSite(invalid), false);
  }
});
