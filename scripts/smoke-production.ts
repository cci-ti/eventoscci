import { loadEnvConfig } from "@next/env";

import type { SmokeExpectation } from "./types/production-check.types";

loadEnvConfig(process.cwd());

const baseUrlValue = process.argv[2] ?? process.env.NEXT_PUBLIC_SITE_URL;
if (!baseUrlValue) throw new Error("Indica la URL: yarn smoke:production https://dominio");
const baseUrl = new URL(baseUrlValue);

const PAGES: SmokeExpectation[] = [
  { contains: "Eventos, capacitaciones y cursos en Ica, Perú", path: "/", status: 200 },
  { contains: "¿Qué deseas encontrar?", path: "/buscar", status: 200 },
  { path: "/eventos", status: 200 },
  { path: "/capacitaciones", status: 200 },
  { path: "/cursos", status: 200 },
  { contains: "Ingresa a tu Campus CCI", path: "/login", status: 200 },
  { path: "/registro", status: 200 },
  { path: "/ruta-inexistente-hito-12", status: 404 },
];

async function assertPage(expectation: SmokeExpectation): Promise<void> {
  const response = await fetch(new URL(expectation.path, baseUrl), { redirect: "manual" });
  if (response.status !== expectation.status) {
    throw new Error(`${expectation.path}: esperado ${expectation.status}, recibido ${response.status}`);
  }
  if (expectation.contains) {
    const body = await response.text();
    if (!body.includes(expectation.contains)) {
      throw new Error(`${expectation.path}: falta el contenido esperado`);
    }
  }
  console.log(`OK ${expectation.status} ${expectation.path}`);
}

async function assertProtectedRedirect(path: string, destination: string): Promise<void> {
  const response = await fetch(new URL(path, baseUrl), { redirect: "manual" });
  const location = new URL(response.headers.get("location") ?? "", baseUrl);
  if (![302, 303, 307, 308].includes(response.status) || location.origin !== baseUrl.origin || location.pathname !== destination) {
    throw new Error(`${path}: no redirigió de forma segura a ${destination}`);
  }
  console.log(`OK ${response.status} ${path} → ${destination}`);
}

async function assertTrainingDetail(): Promise<void> {
  // Only visit a public route from the target site. The development seed is not deployed.
  const response = await fetch(new URL("/sitemap.xml", baseUrl), { redirect: "manual" });
  if (!response.ok) throw new Error("No se pudo consultar el mapa del sitio");
  const xml = await response.text();
  const paths = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, location]) => new URL(location).pathname);
  if (new Set(paths).size !== paths.length) throw new Error("Hay rutas duplicadas en el mapa del sitio");
  if (!paths.includes("/capacitaciones")) throw new Error("El mapa del sitio no contiene el catálogo");
  const path = paths.find((entry) => /^\/capacitaciones\/[a-z0-9-]+$/.test(entry));
  if (!path) {
    if (process.env.CCI_TEST_ROLES === "local") throw new Error("Falta la capacitación de prueba del entorno local");
    console.warn("Sin capacitaciones publicadas en el mapa del sitio. Queda pendiente comprobar una ficha.");
    return;
  }
  const detail = await fetch(new URL(path, baseUrl), { redirect: "manual" });
  const html = await detail.text();
  if (detail.status !== 200 || !/<article\b[^>]*>[\s\S]*?<h1\b[^>]*>\s*[^<\s]/.test(html)) {
    throw new Error("No se pudo abrir una ficha publicada de capacitación");
  }
  console.log("OK ficha pública de capacitación");
}

async function run(): Promise<void> {
  await Promise.all(PAGES.map(assertPage));
  await assertTrainingDetail();
  await assertProtectedRedirect("/admin", "/admin/login");
  await assertProtectedRedirect("/campus", "/login");

  const health = await fetch(new URL("/api/health", baseUrl), { cache: "no-store" });
  const body = await health.json() as { status?: string };
  if (!health.ok || body.status !== "ok") throw new Error("El health check no está saludable");
  if (Object.keys(body).sort().join(",") !== "status,timestamp" || !health.headers.get("cache-control")?.includes("no-store")) {
    throw new Error("El estado público debe ser agregado y no almacenarse en caché");
  }

  const root = await fetch(baseUrl);
  for (const header of ["content-security-policy", "x-content-type-options", "x-frame-options"]) {
    if (!root.headers.has(header)) throw new Error(`Falta cabecera de seguridad ${header}`);
  }
  console.log("OK health check y cabeceras de seguridad");
}

void run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Smoke test fallido");
  process.exitCode = 1;
});
