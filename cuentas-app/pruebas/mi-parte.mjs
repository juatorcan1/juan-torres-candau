// Pruebas de «Mi parte»: de un ticket sólo es tuya una parte (la mitad, un tercio…). Comprueba que se puede
// poner al apuntarlo y también al cambiar un movimiento ya guardado, y que no se aplica dos veces.
// Uso: node cuentas-app/pruebas/mi-parte.mjs   (no necesita navegador ni red)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const lee = f => readFileSync(fileURLToPath(new URL("../src/" + f, import.meta.url)), "utf8");
const ctx = vm.createContext({ console, document: { documentElement: {} }, window: {}, navigator: {}, localStorage: null });
vm.runInContext(lee("01-core.js") + "\n" + lee("04-apuntar.js") + "\n" + lee("03-vistas.js") + "\n" + lee("05-extracto.js"), ctx);
const api = vm.runInContext("({ cleanMov, draftToMov, editorHTML, DRAFTS, cambios, markDups, EXT, MOVS })", ctx);

let fallos = 0;
const ok = (c, t, extra = "") => { console.log(`${c ? "✓" : "✗"} ${t}${extra ? ": " + extra : ""}`); if (!c) fallos++; };
const copia = v => JSON.parse(JSON.stringify(v));

// un ticket de 10,49 € ya guardado entero
const guardado = api.cleanMov({
  id: "m1", fecha: "2026-12-14", tipo: "gasto", total: 10.49, cuenta: "efectivo", comercio: "Dia", nota: "Comida", origen: "ticket",
  lineas: [{ concepto: "Pan", cat: "", importe: 0.79 }, { concepto: "Fruta", cat: "", importe: 9.7 }]
});

// al abrirlo para cambiarlo, el editor ofrece «Mi parte»
api.DRAFTS.edit = { ...copia(guardado), parteModo: "pct" };
ok(/Mi parte/.test(api.editorHTML("edit")) && /La mitad/.test(api.editorHTML("edit")), "al cambiar un movimiento guardado se puede poner «Mi parte»");

// la mitad: el gasto pasa a ser 5,25 €, las líneas en proporción y se recuerda el total del papel
const r = api.draftToMov({ ...copia(guardado), parteModo: "pct", partePct: 50 }).mov;
ok(r.total === 5.25 && r.ticketTotal === 10.49, "la mitad de 10,49 € son 5,25 € y se guarda el total del ticket", `${r.total} de ${r.ticketTotal}`);
ok(Math.abs(r.lineas.reduce((a, l) => a + l.importe, 0) - 5.25) < 0.005, "las líneas suman tu parte", JSON.stringify(r.lineas.map(l => l.importe)));
ok(r.id === "m1" && r.comercio === "Dia" && /^Comida · Mi parte \(50 %\)/.test(r.nota), "sigue siendo el mismo movimiento, con la nota", r.nota);
const c = api.cambios(guardado, r);
ok(c.total === 5.25 && c.ticketTotal === 10.49 && Array.isArray(c.lineas), "al guardar se mandan juntos el total, las líneas y el total del ticket", Object.keys(c).join(","));

// en euros, y quitando el reparto del pago si lo había
const e = api.draftToMov({ ...copia(guardado), pagado: [{ cuenta: "efectivo", importe: 5 }, { cuenta: "bbva", importe: 5.49 }], parteModo: "eur", parte: "4" }).mov;
ok(e.total === 4 && e.ticketTotal === 10.49 && e.pagado === null, "con «Mi parte» en euros el pago deja de estar partido", JSON.stringify(e.pagado));

// un movimiento que ya es la parte de un ticket no se vuelve a partir
api.DRAFTS.edit = { ...copia(r), parteModo: "pct" };
ok(!/id="edit-parte"/.test(api.editorHTML("edit")) && /Es tu parte de un ticket/.test(api.editorHTML("edit")), "si ya es tu parte, no se ofrece otra vez");
const otra = api.draftToMov({ ...copia(r), parteModo: "pct", partePct: 50 }).mov;
ok(otra.total === 5.25 && otra.ticketTotal === 10.49 && otra.nota === r.nota, "y no se aplica dos veces", `${otra.total}`);

// sin «Mi parte», cambiar un movimiento lo deja como estaba
const igual = api.draftToMov(copia(guardado)).mov;
ok(igual.total === 10.49 && !igual.ticketTotal && igual.nota === "Comida", "sin «Mi parte» el movimiento no cambia");

// el extracto del banco no vuelve a meter entero lo que se dejó en «Mi parte»
const delBanco = api.cleanMov({ id: "x1", fecha: "2026-12-10", tipo: "gasto", total: 84, cuenta: "bbva", nota: "COMPRA TARJ. RESTAURANTE", origen: "extracto", lineas: [{ concepto: "Cena", cat: "", importe: 84 }] });
const mitad = api.draftToMov({ ...copia(delBanco), parteModo: "pct", partePct: 50 }).mov;
const conTicket = api.draftToMov({ ...copia(guardado), id: "m2", cuenta: "bbva", parteModo: "pct", partePct: 50 }).mov;
api.MOVS.push(mitad, conTicket);
api.EXT.cuenta = "bbva";
api.EXT.rows = [{ fecha: "2026-12-10", concepto: "COMPRA TARJ. RESTAURANTE", imp: -84, sel: true }, { fecha: "2026-12-15", concepto: "DIA RAMON Y CAJAL", imp: -10.49, sel: true }];
api.markDups();
ok(api.EXT.rows[0].sel === false && /importado/.test(api.EXT.rows[0].dup || ""), "lo importado del banco y dejado a la mitad no se importa otra vez", api.EXT.rows[0].dup);
ok(api.EXT.rows[1].sel === false && api.EXT.rows[1].match === "m2", "un ticket dejado a la mitad casa con el cargo entero del banco", api.EXT.rows[1].dup);

console.log(fallos ? `\n${fallos} fallo(s)` : "\ntodo bien");
process.exit(fallos ? 1 : 0);
