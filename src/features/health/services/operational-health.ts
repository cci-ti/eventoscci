import "server-only";

import { z } from "zod";

import { logger } from "@/lib/observability/logger";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";

const signals = z.object({ queue: z.boolean(), worker: z.boolean(), pdf: z.boolean() });

export async function getOperationalAlerts() {
  try {
    const { error, data } = await createServiceRoleSupabaseClient().rpc("get_operation_health");
    if (error) throw error;
    const { worker, queue, pdf } = signals.parse(data);
    const alerts = [];
    if (worker) alerts.push("No se ha completado el proceso de notificaciones en los últimos 15 minutos.");
    if (queue) alerts.push("Hay correos con al menos 15 minutos de retraso.");
    if (pdf) alerts.push("Falló la generación o el almacenamiento de un PDF durante la última hora.");
    if (alerts.length) logger.warn("operational_alert", { worker, queue, pdf });
    return alerts;
  } catch {
    logger.warn("operational_check_failed");
    return ["No se pudo consultar el estado de los procesos."];
  }
}

export async function recordOperationalSignal(signal: "processed" | "pdf_error") {
  if (signal === "pdf_error") logger.warn("certificate_pdf_error");
  try {
    const { error } = await createServiceRoleSupabaseClient().rpc("record_operational_signal", { p_signal: signal });
    if (error) throw error;
  } catch {
    logger.warn("operational_record_failed", { signal });
  }
}
