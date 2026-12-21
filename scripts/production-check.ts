import { validateProductionSite } from "../src/lib/env/site-links";

import type { ProductionVariable } from "./types/production-check.types";

// Only use variables supplied by the deployment, never a developer's .env.
if (process.argv.includes("--vercel") && process.env.VERCEL_ENV === "preview") process.exit(0);

const VARIABLES: ProductionVariable[] = [
  { kind: "public", name: "NEXT_PUBLIC_SUPABASE_URL", url: true },
  { kind: "public", name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" },
  { kind: "public", name: "NEXT_PUBLIC_SITE_URL", url: true },
  { kind: "secret", name: "SUPABASE_SERVICE_ROLE_KEY" },
  { kind: "secret", name: "N8N_WEBHOOK_URL", url: true },
  { kind: "secret", name: "N8N_WEBHOOK_SECRET" },
  { kind: "secret", name: "NOTIFICATION_CRON_SECRET" },
];

function isPlaceholder(value: string): boolean {
  return /localhost|127\.0\.0\.1|example|replace-with|your-/i.test(value);
}

function validateVariable(variable: ProductionVariable): string | null {
  const value = process.env[variable.name]?.trim();
  if (!value) return `${variable.name}: ausente`;
  if (isPlaceholder(value)) return `${variable.name}: valor local o de ejemplo`;
  if (variable.url) {
    try {
      const url = new URL(value);
      if (variable.name === "NEXT_PUBLIC_SITE_URL" && !validateProductionSite(value)) {
        return "NEXT_PUBLIC_SITE_URL requiere el dominio HTTPS público sin ruta, consulta ni credenciales";
      }
      if (url.protocol !== "https:") return `${variable.name}: debe usar HTTPS`;
    } catch {
      return `${variable.name}: URL inválida`;
    }
  } else if (value.length < 20) {
    return `${variable.name}: valor demasiado corto`;
  }
  return null;
}

function sameValue(first?: string, second?: string): boolean {
  return Boolean(first?.trim()) && first?.trim() === second?.trim();
}

const errors = VARIABLES.map(validateVariable).filter((error): error is string => Boolean(error));
if (sameValue(process.env.SUPABASE_SERVICE_ROLE_KEY, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)) {
  errors.push("Las claves pública y service_role no pueden ser iguales");
}
if (sameValue(process.env.NOTIFICATION_CRON_SECRET, process.env.N8N_WEBHOOK_SECRET)) {
  errors.push("NOTIFICATION_CRON_SECRET y N8N_WEBHOOK_SECRET deben ser diferentes");
}

if (errors.length) {
  console.error("Configuración de producción incompleta:\n- " + errors.join("\n- "));
  process.exitCode = 1;
} else {
  console.log(`Configuración validada: ${VARIABLES.filter((item) => item.kind === "public").length} variables públicas y ${VARIABLES.filter((item) => item.kind === "secret").length} secretos.`);
}
