import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const root = mkdtempSync(join(tmpdir(), "cci-check-"));
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", SKIP_REMOTE_BUILD_DATA: "true",
  NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3101", SEO_TEST_BASE_URL: "http://127.0.0.1:3101",
  NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: "", N8N_WEBHOOK_URL: "", N8N_WEBHOOK_SECRET: "", NOTIFICATION_CRON_SECRET: "" };
const yarn = (script) => execFileSync("yarn", [script], { stdio: "inherit", env });
const local = (...args) => execFileSync("supabase", args, { stdio: "inherit", cwd: root });
let server;
let started = false;
try {
  for (const entry of ["config.toml", "migrations", "tests", "templates", "seed.sql"]) {
    cpSync(join("supabase", entry), join(root, "supabase", entry), { recursive: true });
  }
  const config = join(root, "supabase/config.toml");
  writeFileSync(config, readFileSync(config, "utf8").replace(/^project_id = .*$/m, 'project_id = "cci-' + crypto.randomUUID() + '"'));
  // A new project starts from migrations and seed. Never reset an existing local or linked database.
  try {
    execFileSync("docker", ["info"], { stdio: "ignore" });
  } catch {
    throw new Error("Se necesita Docker en ejecución para crear Supabase de prueba. No se usó la base enlazada.");
  }
  started = true;
  execFileSync("supabase", ["start"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
  const status = JSON.parse(execFileSync("supabase", ["status", "-o", "json"], { cwd: root, encoding: "utf8" }));
  if (!/^http:\/\/(127\.0\.0\.1|localhost):54321\/?$/.test(status.API_URL) || !status.ANON_KEY || !status.SERVICE_ROLE_KEY) {
    throw new Error("Se requiere una instancia efímera local de Supabase.");
  }
  env.NEXT_PUBLIC_SUPABASE_URL = status.API_URL;
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = status.ANON_KEY;
  env.SUPABASE_SERVICE_ROLE_KEY = status.SERVICE_ROLE_KEY;
  env.CCI_TEST_ROLES = "local";
  for (const task of ["lint", "typecheck", "test:unit", "test:public-cache"]) yarn(task);
  local("test", "db", "--local");
  yarn("build");
  env.SKIP_REMOTE_BUILD_DATA = "false";
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3101"], { env, stdio: "inherit" });
  for (let i = 0; ; i++) {
    if (server.exitCode !== null || i > 80) throw new Error("No arrancó Next.js.");
    await sleep(250);
    if (await fetch(env.SEO_TEST_BASE_URL + "/robots.txt").then((r) => r.ok, () => false)) break;
  }
  if (server.exitCode !== null) throw new Error("Puerto de pruebas ocupado.");
  yarn("test:web");
  yarn("smoke:production");
} finally {
  server?.kill();
  try {
    if (started) local("stop", "--no-backup");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
