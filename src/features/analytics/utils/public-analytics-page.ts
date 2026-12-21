// Only paths that can be shared publicly. Never derive labels from query strings,
// document.title or the previous URL, which may contain search terms or tokens.
const publicPages = new Set(["/", "/eventos", "/eventos/realizados", "/capacitaciones", "/cursos", "/buscar", "/privacidad", "/certificados"]);

export function publicAnalyticsPage(path: string) {
  if (publicPages.has(path)) return { path, contentType: null };
  const detail = /^\/(eventos|capacitaciones|cursos)\/[a-z0-9-]+(\/inscripcion)?$/.exec(path);
  if (!detail || (detail[1] === "cursos" && detail[2])) return null;
  const contentType = detail[1] === "eventos" ? "event" : detail[1] === "capacitaciones" ? "training" : "course";
  return { path, contentType: detail[2] ? null : contentType };
}

export function analyticsPageFields(origin: string, path: string) {
  return { page_location: origin + path, page_path: path, page_referrer: "", page_title: path };
}
