import test from "node:test"; import assert from "node:assert/strict";
globalThis.Hooks ??= { once() { }, on() { } };
const { convertir, registrarMudanza } = await import("../module/mudanza.mjs");
test("la mudanza de id pasa rutas, enlaces y datos propios, y respeta lo demás", () => {
  globalThis.game = { settings: { register() { } } }; globalThis._del = { borrar: true };
  registrarMudanza({ viejo: "helveczia", nuevo: "helveczia-es" });
  const r = convertir({ img: "systems/helveczia/a.svg", t: "@UUID[Compendium.helveczia.p.Item.x]{helveczia.UI.A}", flags: { "helveczia": { a: 1, img: "systems/helveczia/b" }, core: { sheetClass: "helveczia.Hoja" } }, lista: [{ flags: { "helveczia": { b: 2 } } }] });
  assert.equal(r.img, "systems/helveczia-es/a.svg"); assert.equal(r.t, "@UUID[Compendium.helveczia-es.p.Item.x]{helveczia.UI.A}");
  assert.deepEqual(r.flags, { "helveczia-es": { a: 1, img: "systems/helveczia-es/b" }, core: { sheetClass: "helveczia-es.Hoja" }, "helveczia": _del });
  assert.deepEqual(r.lista, [{ flags: { "helveczia-es": { b: 2 } } }]);
  const igual = { img: "icons/a.svg" }; assert.equal(convertir(igual), igual);
});
