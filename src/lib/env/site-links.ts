import { ROUTES } from "@/constants/routes";

export function certificateLink(site: string, token: string) {
  return `${site}/certificados/${encodeURIComponent(token)}`;
}

export function recoveryLink(site: string) {
  return `${site}${ROUTES.authCallback}?next=${encodeURIComponent(ROUTES.resetPassword)}`;
}

export function validateProductionSite(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname === "localhost" || url.hostname.endsWith(".localhost")
      || url.hostname.startsWith("127.") || url.hostname === "[::1]" || url.hostname === "0.0.0.0"
      || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return false;
    const qr = new URL(certificateLink(url.origin, "check"));
    const recovery = new URL(recoveryLink(url.origin));
    return qr.origin === url.origin && qr.pathname === "/certificados/check"
      && recovery.origin === url.origin && recovery.pathname === ROUTES.authCallback
      && recovery.searchParams.get("next") === ROUTES.resetPassword;
  } catch {
    return false;
  }
}
