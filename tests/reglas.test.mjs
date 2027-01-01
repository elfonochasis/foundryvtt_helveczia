import "./i18n-simulado.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../module/reglas.mjs";
import * as C from "../module/config.mjs";
import { DIARIOS, TABLAS, datosTabla, entradasDe, filasDe, objetosDe, unir } from "../module/manual.mjs";

test("modificadores, Virtud y fuerza en el daño", () => {
  assert.deepEqual([3, 8, 9, 11, 12, 15, 18].map(R.mod), [-2, -1, 0, 0, 1, 2, 3]);
  assert.deepEqual([1, 7, 8, 14, 15, 21].map(R.tramoVirtud), ["baja", "baja", "media", "media", "alta", "alta"]);
  assert.equal(R.fuerzaDano(3, true), 4);
});
test("prueba: 20 y 1 naturales, y enfrentadas por 5", () => {
  assert.equal(R.prueba(20, 10, 18).exito, true); assert.equal(R.prueba(1, 30, 12).exito, false);
  assert.equal(R.prueba(10, 18, 18).exito, true); assert.equal(R.prueba(10, 17, 18).exito, false);
  assert.deepEqual([R.enfrentada(15, 10), R.enfrentada(14, 10), R.enfrentada(5, 10)], [1, 0, -1]);
});
test("multiclase 3/1: salvaciones +3/+3/+1 (21)", () => assert.deepEqual(Object.values(R.salvacionesBase({ guerrero: 3, vagabundo: 1, clerigo: 0, estudiante: 0 })), [3, 3, 1]));
test("dados explosivos solo con «+» final", () => { assert.equal(R.explosivo("1d10+"), "1d10x"); assert.equal(R.explosivo("1d6+2"), "1d6+2"); });
test("dinero: 1 tá = 10 pfg = 100 gr, y no se paga lo que no hay", () => { assert.deepEqual(R.pagar({ ta: 1, pfg: 0, gr: 0 }, 15), { ta: 0, pfg: 8, gr: 5 }); assert.equal(R.pagar({ ta: 0, pfg: 1, gr: 0 }, 11), null); });
test("PX por reto: un krampus 3+2* cuenta como nivel 4 y da 250 (147)", () => assert.equal(R.pxReto(4), 250));
test("cada encuentro tiene 24 filas y los topes llegan a 12", () => {
  for (const [t, l] of Object.entries(C.ENCUENTROS)) assert.equal(l.length, t === "Aventureros" ? 12 : 24, t);
  for (const l of Object.values(C.LUGARES)) assert.deepEqual([l.a.at(-1), l.b.at(-1)], [12, 12]);
});
test("la baraja tiene 32 cartas distintas", () => assert.equal(new Set(R.BARAJA).size, 32));

// Trozos como los de pdf.js: {str, width, transform: [, , , , x, y]}. Textos inventados.
const t = (str, x, y, width = 30) => ({ str, width, transform: [1, 0, 0, 1, x, y] });
test("importador: une guiones, casa filas y separa entradas por columna", () => {
  assert.equal(unir(["una pala-", "bra y otra"]), "una palabra y otra");
  const filas = filasDe([t("1.", 93, 700), t("Primera", 133, 700), t("2.", 93, 680), t("Segunda parte", 133, 686), t("y final", 133, 674)], [1, 80, 130, 560, 750, 60]);
  assert.deepEqual(filas, [{ n: "1.", t: "Primera" }, { n: "2.", t: "Segunda parte y final" }]);
  const e = entradasDe([[t("Conjuro uno", 60, 700), t("Nivel: 1", 60, 680), t("Texto largo del primero de todos.", 60, 660), t("Conjuro dos", 320, 700), t("Nivel: 2", 320, 680), t("Texto largo del segundo de todos.", 320, 660)]], new Set(["conjuro-uno", "conjuro-dos"]));
  assert.match(e["conjuro-uno"], /primero de todos\.$/); assert.match(e["conjuro-dos"], /segundo de todos\.$/);
  assert.equal(objetosDe([[t("7. Cosa rara (6 tá): Hace algo.", 60, 700)]])["cosa-rara"], "Hace algo.");
  assert.equal(datosTabla(TABLAS[0], () => [{ n: "1", t: "a" }]).results.length, 3);
  assert.ok(DIARIOS.every(([, a, b]) => a <= b && b <= 208));
});
