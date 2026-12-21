import type { NextRequest } from "next/server";

import { ROUTES } from "@/constants/routes";
import { safeAdminRedirect, safeAuthRedirect } from "@/features/auth/utils/safe-auth-redirect";
import { isAdministratorRoute } from "@/features/auth/utils/admin-route-scope";
import { redirectWithSupabaseCookies } from "@/features/auth/utils/proxy-redirect";
import { getEventHistoryProxyResponse } from "@/features/seo/services/event-history-proxy";
import { refreshSupabaseSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === ROUTES.eventHistory) return getEventHistoryProxyResponse(request);
  const { accountAccess, authenticated, response } = await refreshSupabaseSession(request);
  const pathname = request.nextUrl.pathname;
  const isAdminLogin = pathname === ROUTES.adminLogin;
  const isAdminRoute = pathname === ROUTES.admin || pathname.startsWith(`${ROUTES.admin}/`);

  if (isAdminLogin) {
    if (!authenticated || !accountAccess?.isActive) return response;
    const destination = accountAccess.role === "student" ? ROUTES.campus : safeAdminRedirect(request.nextUrl.searchParams.get("next"));
    return redirectWithSupabaseCookies(request, response, destination);
  }

  if (!authenticated) {
    const loginRoute = isAdminRoute ? ROUTES.adminLogin : ROUTES.login;
    const next = (isAdminRoute ? safeAdminRedirect : safeAuthRedirect)(pathname + request.nextUrl.search);
    return redirectWithSupabaseCookies(request, response, `${loginRoute}?next=${encodeURIComponent(next)}`);
  }
  if (!accountAccess) {
    const destination = isAdminRoute ? `${ROUTES.adminLogin}?error=unauthorized` : `${ROUTES.login}?error=not-linked`;
    return redirectWithSupabaseCookies(request, response, destination);
  }
  if (!accountAccess.isActive) {
    const destination = isAdminRoute ? `${ROUTES.adminLogin}?error=unauthorized` : `${ROUTES.login}?error=inactive`;
    return redirectWithSupabaseCookies(request, response, destination);
  }
  if (isAdminRoute && accountAccess.role === "student") {
    return redirectWithSupabaseCookies(request, response, ROUTES.campus);
  }
  if (accountAccess.role === "operator" && isAdministratorRoute(pathname)) {
    return redirectWithSupabaseCookies(request, response, ROUTES.admin);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/campus/:path*", "/eventos/realizados"],
};
