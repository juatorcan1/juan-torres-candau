// Pruebas del pago mixto: un mismo ticket pagado en parte con una cuenta y en parte con otra (40 € con la
// tarjeta del banco y 44 € en efectivo). Comprueba que las partes se limpian y suman el total, que cada cuenta
// sólo se lleva lo suyo en el saldo, y que al guardar sólo «tu parte» el reparto se quita.
// Uso: node cuentas-app/pruebas/pago-mixto.mjs   (no necesita navegador ni red)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const core = readFileSync(fileURLToPath(new URL("../src/01-core.js", import.meta.url)), "utf8");
const ctx = vm.createContext({ console, document: { documentElement: {} }, window: {}, navigator: {}, localStorage: null });
vm.runInContext(core + "\n;({ cleanMov, eff, saldo, pagoEn, cuentasDe, tocaCuenta, rebuild, cfg, limpiaPagado });", ctx);
const api = vm.runInContext("({ cleanMov, eff, saldo, pagoEn, cuentasDe, tocaCuenta, limpiaPagado })", ctx);

let fallos = 0;
const ok = (c, t, extra = "") => { console.log(`${c ? "✓" : "✗"} ${t}${extra ? ": " + extra : ""}`); if (!c) fallos++; };

// el ticket de El Corte Inglés: 84 €, 40 con el banco y 44 en efectivo
const m = api.cleanMov({
  fecha: "2026-12-02", tipo: "gasto", total: 84, comercio: "El Corte Inglés Outlet",
  lineas: [{ concepto: "Chaleco", cat: "caza.ropa", importe: 60 }, { concepto: "Ropa interior", cat: "compras.ropa", importe: 24 }],
  pagado: [{ cuenta: "bbva", importe: 40 }, { cuenta: "efectivo", importe: 44 }]
});
ok(m.pagado && m.pagado.length === 2, "el reparto se guarda", JSON.stringify(m.pagado));
ok(m.cuenta === "efectivo", "la cuenta que se enseña es la del pago mayor", m.cuenta);
ok(api.pagoEn(m, "bbva") === 40 && api.pagoEn(m, "efectivo") === 44, "cada cuenta se lleva lo suyo");
ok(api.eff(m, "bbva") === -40 && api.eff(m, "efectivo") === -44, "en el saldo, cada una baja lo suyo");
ok(api.eff(m, "santander") === 0, "una cuenta que no pagó no se mueve");
ok(api.cuentasDe(m).join("+") === "bbva+efectivo", "las dos cuentas salen en el movimiento");
ok(api.tocaCuenta(m, "bbva") && api.tocaCuenta(m, "efectivo") && !api.tocaCuenta(m, "santander"), "el filtro por cuenta encuentra las dos");

// un gasto de siempre, sin partir, sigue igual
const s = api.cleanMov({ fecha: "2026-12-02", tipo: "gasto", total: 30, cuenta: "bbva", lineas: [{ concepto: "x", cat: "", importe: 30 }] });
ok(s.pagado === null && s.cuenta === "bbva", "un pago de una sola cuenta se queda como estaba");
ok(api.eff(s, "bbva") === -30 && api.eff(s, "efectivo") === 0, "y su saldo no cambia");

// un ingreso partido entra en las dos
const i = api.cleanMov({ fecha: "2026-12-02", tipo: "ingreso", total: 100, lineas: [], pagado: [{ cuenta: "bbva", importe: 70 }, { cuenta: "efectivo", importe: 30 }] });
ok(api.eff(i, "bbva") === 70 && api.eff(i, "efectivo") === 30, "un ingreso partido sube las dos cuentas");

// un traspaso nunca se parte
const t = api.cleanMov({ fecha: "2026-12-02", tipo: "traspaso", total: 50, cuenta: "bbva", destino: "efectivo", pagado: [{ cuenta: "bbva", importe: 20 }, { cuenta: "efectivo", importe: 30 }] });
ok(t.pagado === null && api.eff(t, "bbva") === -50 && api.eff(t, "efectivo") === 50, "un paso entre cuentas no se parte");

// las partes siempre suman el total: la última se ajusta
const a = api.cleanMov({ fecha: "2026-12-02", tipo: "gasto", total: 84, lineas: [], pagado: [{ cuenta: "bbva", importe: 40 }, { cuenta: "efectivo", importe: 40 }] });
ok(a.pagado[1].importe === 44, "si no cuadran, la última se ajusta al total", JSON.stringify(a.pagado));

// la misma cuenta dos veces se junta en una
const j = api.limpiaPagado([{ cuenta: "bbva", importe: 10 }, { cuenta: "bbva", importe: 30 }, { cuenta: "efectivo", importe: 44 }], "gasto", 84);
ok(j.length === 2 && j[0].importe === 40, "dos pagos con la misma cuenta se juntan", JSON.stringify(j));

// con una sola cuenta no hay reparto
ok(api.limpiaPagado([{ cuenta: "bbva", importe: 84 }], "gasto", 84) === null, "con una sola cuenta no se guarda reparto");
ok(api.limpiaPagado([{ cuenta: "", importe: 40 }, { cuenta: "efectivo", importe: 44 }], "gasto", 84) === null, "un pago sin cuenta no vale de reparto");

console.log(fallos ? `\n${fallos} fallo(s)` : "\ntodo bien");
process.exit(fallos ? 1 : 0);
