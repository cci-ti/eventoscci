import assert from "node:assert/strict";
import test from "node:test";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const base = process.env.SEO_TEST_BASE_URL ?? "http://127.0.0.1:3101";
const id = "12345678-0000-4000-8000-000000000001";
async function visit(path: string, cookie = "") {
  return fetch(new URL(path, base), { redirect: "manual", headers: { cookie } });
}

test("el acceso conserva la selección de clase y los filtros sin exponer búsquedas", async () => {
  for (const [path, login] of [
    [`/campus/cursos/${id}?clase=${id}&panel=recursos`, "/login"],
    [`/campus/cursos/${id}?quiz=${id}`, "/login"],
    ["/admin/inscripciones?pagina=2&estado=pending", "/admin/login"],
  ]) {
    const response = await visit(path + "&q=privado&token=privado");
    assert.equal(response.status, 307);
    const location = new URL(response.headers.get("location")!, base);
    assert.equal(location.pathname, login);
    assert.equal(location.searchParams.get("next"), path);
  }
});

test("sesiones de alumno, operador y administrador en la base efímera", {
  skip: process.env.CCI_TEST_ROLES !== "local",
}, async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  assert.match(url, /^http:\/\/(127\.0\.0\.1|localhost):54321\/?$/);
  assert.equal(base, "http://127.0.0.1:3101");
  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const run = crypto.randomUUID().slice(0, 8);
  const firstDocument = crypto.getRandomValues(new Uint32Array(1))[0] % 9000000 + 50000000;
  const activities = [crypto.randomUUID(), crypto.randomUUID()];
  const sessions = new Map<string, string>();
  let operatorId = "";
  let operatorPersonId = "";
  for (const [index, role] of ["student", "operator", "administrator"].entries()) {
    const email = `cci-${role}-${run}@example.test`;
    const password = crypto.randomUUID() + "aA1!";
    const user = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    assert.ifError(user.error);
    const personId = crypto.randomUUID();
    const person = await admin.from("people").insert({
      id: personId, email, first_names: "Prueba", last_names: "Local", job_title: "Prueba",
      phone: "95551000" + index, document_number: String(firstDocument + index),
    });
    assert.ifError(person.error);
    const account = await admin.from("user_accounts").insert({ role, person_id: personId, user_id: user.data.user!.id });
    assert.ifError(account.error);
    if (role === "operator") {
      operatorId = user.data.user!.id;
      operatorPersonId = personId;
    }
    const cookies = new Map<string, string>();
    const ssr = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      cookies: { getAll: () => [], setAll: (values) => { for (const { name, value } of values) cookies.set(name, value); } },
    });
    const login = await ssr.auth.signInWithPassword({ email, password });
    assert.ifError(login.error);
    sessions.set(role, Array.from(cookies, ([name, value]) => name + "=" + value).join("; "));
    if (role === "administrator") {
      // Use the same authorized operation as the internal account screen.
      const owner = await ssr.rpc("create_contact_for_internal_account", {
        p_user_id: operatorId,
        p_contact: { label: "Pruebas " + run, contact_name: "Responsable", whatsapp_phone: "955510001" },
      });
      assert.ifError(owner.error);
      assert.ok(owner.data);
      // Activity creation also reads the contact through the catalog trigger.
      const events = await ssr.from("activities").insert(activities.map((id, i) => ({
        id, type: "event", title: "Actividad " + id, slug: "prueba-" + id, description: "Prueba de alcance",
        modality: "virtual", is_free: false, general_price: 45, member_price: 45, status: "draft", contact_id: i ? null : owner.data,
      })));
      assert.ifError(events.error);
      const payments = await admin.from("registrations").insert(activities.map((activity_id, i) => ({
        activity_id, person_id: operatorPersonId, status: "pending", price_snapshot: 45,
        registration_code: "CCI-" + run + "-" + i, job_title_snapshot: "Prueba",
      })));
      assert.ifError(payments.error);
    }
  }
  assert.equal(sessions.size, 3);
  for (const [role, cookie] of sessions) {
    const inventory = await visit("/admin/catalogos/imagenes", cookie);
    if (role === "administrator") {
      assert.equal(inventory.status, 200);
      assert.ok((await inventory.text()).includes("Archivos sin referencias"));
    } else {
      assert.equal(inventory.status, 307);
      assert.equal(new URL(inventory.headers.get("location")!, base).pathname, role === "student" ? "/campus" : "/admin");
    }
    if (role !== "student") {
      const dashboard = await visit("/admin", cookie);
      assert.equal(dashboard.status, 200);
      const html = await dashboard.text();
      assert.ok(html.includes("Actividad " + activities[0]), "Debe verse el pago de la actividad asignada");
      assert.equal(html.includes("Actividad " + activities[1]), role === "administrator");
      assert.equal(html.includes("Envíos con problemas"), role === "administrator");
      const payments = await visit("/admin/inscripciones/" + activities[0] + "/pagos?estado=pending&estado_certificado=pending", cookie);
      assert.equal(payments.status, 200);
      assert.ok((await payments.text()).includes("CCI-" + run + "-0"), "Debe verse la solicitud del panel");
    }
    const response = await visit("/admin/notificaciones", cookie);
    if (role === "administrator") {
      assert.equal(response.status, 200);
      assert.match(await response.text(), /eventos transaccionales/);
    } else {
      assert.equal(response.status, 307);
      assert.equal(new URL(response.headers.get("location")!, base).pathname, role === "student" ? "/campus" : "/admin");
    }
  }
});
