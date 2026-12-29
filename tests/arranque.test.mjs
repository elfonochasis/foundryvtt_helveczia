// El arranque real (helveczia.mjs) con los estados de v13, en lista, y de v14, por clave.
import test from "node:test";
import assert from "node:assert/strict";
import { cargar, director } from "./simulador.mjs";
await cargar();
const ganchos = {}, hojas = [], ajustes = {}, menus = {};
Hooks.once = Hooks.on = (h, f) => { (ganchos[h] ??= []).push(f); };
Object.assign(game.settings, { register: (id, k, o) => { ajustes[k] = o; }, registerMenu: (id, k, o) => { menus[k] = o; } });
foundry.applications.apps.DocumentSheetConfig = { registerSheet: (d, id, c, o) => hojas.push(...o.types) };
foundry.applications.handlebars.loadTemplates = async () => {};
Object.assign(CONFIG, { Combat: {}, Combatant: {}, time: {}, specialStatusEffects: {} });
await import("../helveczia.mjs");

for (const [v, estados] of [["v13", [{ id: "dead" }, { id: "blind" }]], ["v14", { dead: { id: "dead" }, blind: { id: "blind" } }]]) test(`init en ${v}`, async () => {
  CONFIG.statusEffects = estados; hojas.length = 0;
  for (const f of ganchos.init) await f();
  const l = Object.values(CONFIG.statusEffects).map(e => e.id);
  assert.ok(l.includes("dead") && l.includes("montado") && !l.includes("blind"));
  assert.deepEqual(hojas.slice(0, 2), ["personaje", "pnj"]); assert.equal(hojas.length, 9);
  assert.ok(ajustes.danoAutomatico && ajustes.textos && menus.importarManual);
});
test("controles de escena y ficha recién colocada", () => {
  const c = { tokens: { tools: {} } }; game.user = director;
  for (const f of ganchos.getSceneControlButtons) f(c);
  assert.ok(c.tokens.tools.helvecziaAlmanaque.visible);
  let tirado = 0; const get = game.settings.get; game.settings.get = () => true;
  for (const f of ganchos.createToken) f({ actorLink: false, actor: { type: "pnj", tirarPnj: () => tirado++ } }, {}, director.id);
  game.settings.get = get; assert.equal(tirado, 1);
});
