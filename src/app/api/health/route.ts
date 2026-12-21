import { checkDatabaseHealth } from "@/features/health/services/check-database-health";
import { getOperationalAlerts } from "@/features/health/services/operational-health";
import type { HealthResponse } from "@/features/health/types/health.types";
import { logger } from "@/lib/observability/logger";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  const [database, alerts] = await Promise.all([
    checkDatabaseHealth().catch(() => false),
    getOperationalAlerts(),
  ]);
  if (!database) logger.warn("health_check_database_failed");
  const healthy = database && !alerts.length;
  const body: HealthResponse = {
    status: healthy ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
  };
  return Response.json(body, {
    headers: { "Cache-Control": "no-store" },
    status: healthy ? 200 : 503,
  });
}
