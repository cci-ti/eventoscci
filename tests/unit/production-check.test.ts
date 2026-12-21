import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

// Never inherit deployment keys or read local .env files in these fixtures.
const config = {
  NEXT_PUBLIC_SITE_URL: "https://eventos.test",
  NEXT_PUBLIC_SUPABASE_URL: "https://api.test",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "p".repeat(32),
  SUPABASE_SERVICE_ROLE_KEY: "s".repeat(32),
  N8N_WEBHOOK_URL: "https://correo.test/recepcion",
  N8N_WEBHOOK_SECRET: "w".repeat(32),
  NOTIFICATION_CRON_SECRET: "c".repeat(32),
};

function check(env: Record<string, string>) {
  const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/production-check.ts", "--vercel"], {
    env: { ...env, NODE_ENV: "production", VERCEL_ENV: "production" }, encoding: "utf8",
  });
  assert.ifError(result.error);
  return result;
}

test("producción requiere las siete variables inyectadas y un origen público sin ruta", () => {
  assert.equal(check(config).status, 0);
  const missing = check({});
  assert.equal(missing.status, 1);
  assert.equal(missing.stderr.match(/ausente/g)?.length, 7);
  assert.doesNotMatch(missing.stderr, /iguales|diferentes/);
  const invalidSite = check({ ...config, NEXT_PUBLIC_SITE_URL: "https://eventos.test/campus" });
  assert.equal(invalidSite.status, 1);
  assert.match(invalidSite.stderr, /NEXT_PUBLIC_SITE_URL/);
});

test("producción rechaza secretos repetidos incluso con espacios y no los imprime", () => {
  const result = check({
    ...config,
    NOTIFICATION_CRON_SECRET: " " + config.N8N_WEBHOOK_SECRET,
    SUPABASE_SERVICE_ROLE_KEY: config.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY + " ",
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /iguales/);
  assert.match(result.stderr, /diferentes/);
  assert.ok(!result.stderr.includes(config.N8N_WEBHOOK_SECRET));
  assert.ok(!result.stderr.includes(config.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY));
});
