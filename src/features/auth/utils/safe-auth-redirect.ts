import { ROUTES } from "@/constants/routes";

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const page = /^[1-9]\d{0,6}$/;
const state = /^(all|active|inactive|completed|revoked|pending|confirmed|cancelled|published|finished|draft|archived|partial|complete|failed|issues|review|sent|processing|attended|absent|paid|unpaid|issued)$/;

function safeDestination(value: string | null | undefined, prefixes: string[], fallback: string) {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f]/.test(value)) return fallback;
  const { pathname, searchParams } = new URL(value, "https://local.invalid");
  if (!prefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"))
    || /%2f|%5c/i.test(pathname) || pathname === ROUTES.adminLogin) return fallback;

  // Do not forward free text, credentials, nested redirects or tracking parameters.
  const allowed: Record<string, RegExp> = {};
  if (/^\/campus\/cursos\/[^/]+$/.test(pathname)) {
    allowed.clase = uuid;
    allowed.quiz = uuid;
    allowed.panel = /^recursos$/;
  } else if (pathname.startsWith("/admin/")) {
    allowed.pagina = page;
    allowed.estado = state;
    if (/^\/admin\/(inscripciones|actividades|participantes|certificados)(\/|$)/.test(pathname)) {
      allowed.pag_actividad = page;
      allowed.estado_actividad = state;
      allowed.emision = /^(ready|issued|revoked|all)$/;
      allowed.estado_certificado = /^(pending|complete|all)$/;
      allowed.asistencia = /^(pending|attended|absent)$/;
      allowed.certificado = /^(all|not_requested|payment_pending|payment_verified|ready_to_issue)$/;
      allowed.actividad = uuid;
      allowed.categoria = uuid;
      allowed.tipo = /^(event|training|member|general|student)$/;
      allowed.tipo_actividad = /^(event|training)$/;
      allowed.perfil = /^(student|professional|member|all)$/;
      allowed.modalidad = /^(hybrid|virtual|in_person)$/;
    }
    if (pathname === ROUTES.adminNotifications) allowed.evento = /^(activity|speaker|course)_[a-z_]{3,60}$/;
  }
  const clean = new URLSearchParams();
  for (const [key, pattern] of Object.entries(allowed)) {
    const item = searchParams.get(key);
    if (item && pattern.test(item)) clean.set(key, item);
  }
  return clean.size ? pathname + "?" + clean : pathname;
}

export function safeAuthRedirect(value: string | null | undefined, fallback: string = ROUTES.campus): string {
  return safeDestination(value, [ROUTES.campus, ROUTES.courses], fallback);
}

export function safeAdminRedirect(value: string | null | undefined): string {
  return safeDestination(value, [ROUTES.admin], ROUTES.admin);
}
