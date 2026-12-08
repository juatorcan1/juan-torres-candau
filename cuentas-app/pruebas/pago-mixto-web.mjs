// Prueba en el navegador del pago mixto: se apunta un gasto de 84 € pagado 40 € con el banco y 44 € en
// efectivo, y se comprueba que se guarda el reparto y que cada cuenta se lleva lo suyo. Abre la web
// (cuentas-app/web/index.html, de ./build-web.sh) en Chromium con un Supabase de mentira en memoria.
// Uso: cuentas-app/build-web.sh && node cuentas-app/pruebas/pago-mixto-web.mjs   (necesita playwright)
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const pw = (() => { for (const b of [process.cwd(), execSync("npm root -g").toString().trim()]) { try { return require(require.resolve("playwright", { paths: [b] })); } catch {} } throw new Error("Falta playwright (npm i --no-save playwright)"); })();
const { chromium } = pw;
const APP = pathToFileURL(fileURLToPath(new URL("../web/index.html", import.meta.url))).href;
const UID = "11111111-1111-1111-1111-111111111111";
const mes = new Date().toISOString().slice(0, 7);

function fakeSupabase(UID, seed){
  const rows = window.__rows = seed.map(r => ({ owner: UID, ...r }));
  const clone = o => JSON.parse(JSON.stringify(o));
  class Q {
    constructor(t){ this.t = t; this.f = []; this.op = null; }
    select(){ this.op ||= "select"; return this; }
    eq(k, v){ this.f.push([k, v]); return this; }
    maybeSingle(){ this.one = true; return this; }
    insert(v){ this.op = "insert"; this.v = v; return this; }
    upsert(v){ this.op = "upsert"; this.v = v; return this; }
    update(v){ this.op = "update"; this.v = v; return this; }
    delete(){ this.op = "delete"; return this; }
    then(ok, ko){ return Promise.resolve().then(() => this.run()).then(ok, ko); }
    run(){
      if (this.t === "cuentas_usuarios") return { data: { nombre: "Juan" }, error: null };
      const hit = r => this.f.every(([k, v]) => r[k] === v);
      if (this.op === "select") { const d = rows.filter(hit).map(clone); return { data: this.one ? d[0] || null : d, error: null }; }
      if (this.op === "delete") { for (let i = rows.length - 1; i >= 0; i--) if (hit(rows[i])) rows.splice(i, 1); return { data: null, error: null }; }
      const vs = Array.isArray(this.v) ? this.v : [this.v];
      for (const v of vs) {
        const ex = rows.find(r => r.owner === (v.owner || UID) && r.collection === v.collection && r.id === v.id);
        if (ex) { if (this.op === "insert") return { data: null, error: { code: "23505" } }; ex.data = clone(v.data); ex.updated_at = new Date().toISOString(); }
        else rows.push({ owner: v.owner || UID, collection: v.collection, id: v.id, data: clone(v.data), updated_at: new Date().toISOString() });
      }
      return { data: null, error: null };
    }
  }
  const session = { user: { id: UID, email: "juan@ejemplo.es" }, access_token: "x" };
  window.supabase = { createClient: () => ({
    from: t => new Q(t),
    rpc: () => Promise.resolve({ data: 0, error: null }),
    channel: () => ({ on(){ return this; }, subscribe(){ return this; } }),
    auth: { getSession: async () => ({ data: { session } }), onAuthStateChange(){}, signOut: async () => {}, updateUser: async () => ({}) },
    storage: { from: () => ({ upload: async () => ({ error: { message: "sin red" } }), createSignedUrl: async () => ({ data: null }), remove: async () => ({}) }) }
  }) };
}

const seed = [
  { collection: "config", id: "cuentas", data: { items: [
    { id: "banco", nombre: "BBVA", tipo: "banco", ancla: { fecha: "2026-01-01", saldo: 1000, ts: 1 } },
    { id: "efectivo", nombre: "Efectivo", tipo: "efectivo", ancla: { fecha: "2026-01-01", saldo: 500, ts: 1 } }
  ] }, updated_at: "2026-10-05T10:44:13.956331+00:00" }
];

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let fallos = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fallos++; };
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errs = []; page.on("pageerror", e => errs.push(e.message));
await page.route("**/*", r => {
  const u = r.request().url();
  if (u.startsWith("file:")) return r.continue();
  if (/supabase-js@[^/]+\/dist\/umd\/supabase\.js$/.test(u)) return r.fulfill({ contentType: "application/javascript", body: `(${fakeSupabase})(${JSON.stringify(UID)}, ${JSON.stringify(seed)});` });
  return r.abort();
});
await page.goto(APP); await page.waitForTimeout(600);

// apuntar a mano un gasto de 84 €, partido entre las dos cuentas
await page.click('.bnav [data-tab="apuntar"], .fab');
await page.click('[data-way="mano"]');
await page.fill('[data-k="total"]', "84");
await page.fill('[data-k="comercio"]', "El Corte Inglés Outlet");
ok(await page.isVisible("[data-pgsplit]"), "el botón de partir el pago está en el editor");
await page.click("[data-pgsplit]");
await page.waitForTimeout(100);
const filas = await page.$$(".pg-row");
ok(filas.length === 2, "al partirlo salen dos formas de pago: " + filas.length);
await page.selectOption('.pg-row:nth-of-type(1) [data-pk="cuenta"]', "banco");
await page.fill('.pg-row:nth-of-type(1) [data-pk="importe"]', "40");
await page.selectOption('.pg-row:nth-of-type(2) [data-pk="cuenta"]', "efectivo");
await page.fill('.pg-row:nth-of-type(2) [data-pk="importe"]', "44");
await page.waitForTimeout(100);
ok(await page.isVisible("#" + (await page.evaluate(() => document.querySelector("[id$='-pgsum']").id))), "sale el cuadre de los pagos");
ok(/Cuadra/.test(await page.textContent("[id$='-pgsum']")), "dice que cuadran: " + (await page.textContent("[id$='-pgsum']")).trim());
await page.click("[data-edsave]");
await page.waitForTimeout(500);

const guardado = await page.evaluate(m => {
  const r = window.__rows.find(r => r.collection === "movs" && r.id === m);
  return r ? Object.values(r.data.items)[0] : null;
}, mes);
ok(!!guardado, "se guarda el movimiento");
ok(guardado && guardado.total === 84, "con su total: " + (guardado || {}).total);
ok(guardado && Array.isArray(guardado.pagado) && guardado.pagado.length === 2, "con el reparto del pago: " + JSON.stringify((guardado || {}).pagado));
ok(guardado && guardado.pagado.find(p => p.cuenta === "banco").importe === 40 && guardado.pagado.find(p => p.cuenta === "efectivo").importe === 44, "40 € del banco y 44 € en efectivo");

// los saldos: cada cuenta baja lo suyo
await page.click('.bnav [data-tab="dinero"]');
await page.waitForTimeout(400);
const txt = (await page.textContent("#v-dinero")).replace(/\s+/g, " ");
ok(/960/.test(txt), "el banco baja 40 (1.000 → 960): " + /.{0,40}960.{0,10}/.exec(txt));
ok(/456/.test(txt), "el efectivo baja 44 (500 → 456)");

// no se puede guardar si los pagos no suman el total
await page.click('.bnav [data-tab="apuntar"], .fab');
await page.click('[data-way="mano"]');
await page.fill('[data-k="total"]', "50");
await page.click("[data-pgsplit]");
await page.selectOption('.pg-row:nth-of-type(1) [data-pk="cuenta"]', "banco");
await page.fill('.pg-row:nth-of-type(1) [data-pk="importe"]', "10");
await page.selectOption('.pg-row:nth-of-type(2) [data-pk="cuenta"]', "efectivo");
await page.fill('.pg-row:nth-of-type(2) [data-pk="importe"]', "10");
await page.click("[data-edsave]");
await page.waitForTimeout(300);
ok(/suman/.test((await page.textContent(".ed .err")) || ""), "avisa si los pagos no suman el total: " + (await page.textContent(".ed .err")));
// y el botón de arreglarlo lo cuadra
await page.click("[data-pgfix]");
await page.waitForTimeout(100);
ok(/Cuadra/.test(await page.textContent("[id$='-pgsum']")), "el botón de poner lo que falta lo cuadra");

ok(!errs.length, "sin errores de JavaScript " + errs.join(" | "));
await page.close(); await browser.close();
console.log(fallos ? `\n${fallos} fallo(s)` : "\ntodo bien");
process.exit(fallos ? 1 : 0);
