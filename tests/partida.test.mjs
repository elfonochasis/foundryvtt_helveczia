// Una partida sobre el Foundry simulado, con permisos de jugador y de director.
import test from "node:test";
import assert from "node:assert/strict";
import { cargar, director, jugador, pintar, pulsar, sim, ver } from "./simulador.mjs";
import { PACKS, documentos } from "../tools/contenido.mjs";

const B = await cargar();
const todo = PACKS.flatMap(p => documentos(p).filter(d => !d._key.startsWith("!folders")));
const de = (n, tipo) => { const { _id, ...d } = structuredClone(todo.find(x => x.name === n && (!tipo || x.type === tipo)) ?? assert.fail(`falta ${n}`)); return d; };
const con = u => { game.user = u; };
const cars = o => Object.fromEntries(Object.entries({ fue: 12, des: 12, con: 12, int: 12, sab: 12, car: 12, ...o }).map(([k, value]) => [k, { value }]));
const pj = (clase = "guerrero", nivel = 2, items = [], system = {}) => { const a = new B.HZActor({ name: "Ilse", type: "personaje", items, system: { caracteristicas: cars(), niveles: { [clase]: nivel }, pg: { value: 12, dados: 10 }, virtud: 10, creacion: false, ...system } }); a.dueno = jugador; jugador.character = a; return a; };
const apunta = a => { for (const u of [director, jugador]) { u.targets.clear(); if (a) u.targets.add({ actor: a, name: a.name }); } };
const ultimo = () => game.messages.contents.at(-1), todos = n => game.messages.contents.slice(-n);
const texto = m => m._source.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const R0 = { rapido: true };
test.beforeEach(() => { con(jugador); apunta(null); sim.dados = []; sim.respuestas = []; sim.avisos = []; sim.dialogos = []; canvas.tokens.controlled = []; });

test("salvación: suma clase, característica y alta Virtud; la suerte la salva después", async () => {
  const a = pj("vagabundo", 2, [B.itemAptitud("suerte", B.APTITUDES_VAGABUNDO.suerte)], { virtud: 16 });
  assert.equal(a.system.salvaciones.agilidad.total, 1 + 2 + 1 + 1);
  sim.dados.push(5); const r = await B.tirar(a, "salvacion", "agilidad", R0);
  assert.equal(r.exito, false); assert.equal(r.total, 10);
  const m = ultimo(); sim.dados.push(2); await pulsar(B, m, "suerte");
  assert.deepEqual([a.system.aventura.suerte, a.system.aventura.suerteMax], [1, 2]);
});
test("ataque: crítico confirmado multiplica y el director aplica el daño a un PNJ solo", async () => {
  const a = pj("guerrero", 2, [de("Hacha de verdugo")]), k = new B.HZActor(de("Krampus")); apunta(k);
  const antes = k.system.pg.value;
  sim.dados.push(20, 15, 2); const r = await B.atacar(a, a.items.contents[0], R0);
  assert.equal(r.critico, true); assert.equal(r.dano.n, (2 + 1) * 3);
  assert.equal(k.system.pg.value, antes - 9);
});
test("muerte instantánea: 20, 20 y una tercera que acierta", async () => {
  const a = pj("guerrero", 2, [de("Sable (karabela, chafarote, yatagán)")]), k = new B.HZActor(de("Krampus")); apunta(k);
  sim.dados.push(20, 20, 18, 1); const r = await B.atacar(a, a.items.contents[0], R0);
  assert.equal(r.muerte, true); assert.ok(k.statuses.has("dead"));
});
test("un jugador no aplica daño a otro personaje: queda el botón", async () => {
  const a = pj("guerrero", 1, [de("Daga")]), otro = new B.HZActor({ name: "Franz", type: "personaje", system: { pg: { value: 9, dados: 9 } } }); apunta(otro);
  sim.dados.push(19, 10, 3); await B.atacar(a, a.items.contents[0], R0);
  assert.equal(otro.system.pg.value, 9);
  assert.equal(ver(B, ultimo()).querySelector("[data-hz=dano]"), null, "el atacante no lo ve");
  con(director); await pulsar(B, ultimo(), "dano"); assert.ok(otro.system.pg.value < 9);
});
test("arma de fuego: gasta munición, queda descargada y el máximo explota", async () => {
  const a = pj("guerrero", 1, [de("Pistola"), de("Pólvora y balas")]);
  sim.dados.push(12, 10, 4); const r = await B.atacar(a, a.items.contents[0], R0);
  assert.equal(r.dano.n, 14); assert.equal(a.items.contents[1].system.cantidad, 9);
  await B.atacar(a, a.items.contents[0], R0); assert.match(sim.avisos.at(-1), /recargar/);
});
test("personaje: inconsciente a 0, muere a -5 y curarlo lo levanta", async () => {
  const a = pj(); await a.cambiarPG(-a.system.pg.value); assert.ok(a.statuses.has("inconsciente")); assert.ok(!a.statuses.has("dead"));
  await a.cambiarPG(-5); assert.ok(a.statuses.has("dead"));
  await a.cambiarPG(9); assert.ok(!a.statuses.has("dead") && !a.statuses.has("inconsciente"));
});
test("armadura, escudo, montura y sobrecarga", async () => {
  const a = pj("guerrero", 1, [de("Coraza"), de("Rodela")]);
  assert.equal(a.system.ca.total, 10 + 5 + 2 + 1); await a.toggleStatusEffect("montado", { active: true }); a.preparar(); assert.equal(a.system.ca.total, 20);
  const b = pj("guerrero", 1, [de("Arnés de placa (completo)")]); assert.equal(b.system.carga.sobrecargado, true);
});
test("conjuro memorizado se gasta; sin memorizar no sale; el daño se reparte", async () => {
  const c = todo.find(d => d.type === "conjuro" && d.system.clase === "estudiante" && d.system.dano && d.system.componentes && d.system.nivel <= 2), a = pj("estudiante", 2, [de(c.name)]);
  const i = a.items.contents[0]; await B.lanzar(a, i, R0); assert.match(sim.avisos.at(-1), /no está en la memoria/);
  await i.update({ "system.memorizado": 1, "system.usos": 1 }); await B.lanzar(a, i, R0);
  assert.equal(i.system.memorizado, 0); assert.equal(i.system.usos, 0);
});
test("memorizar respeta los espacios y la Virtud", async () => {
  const c = todo.filter(d => d.type === "conjuro" && d.system.clase === "clerigo" && d.system.nivel === 1).slice(0, 3).map(d => de(d.name)), a = pj("clerigo", 2, c, { caracteristicas: cars({ sab: 10 }) });
  const [x, y, z] = a.items.contents, todas = Object.fromEntries([x, y, z].map(i => [`n.${i.id}`, "1"]));
  sim.respuestas.push(todas); await B.memorizar(a); assert.match(sim.avisos.at(-1), /caben 2/);
  sim.respuestas.push({ [`n.${x.id}`]: "1", [`n.${y.id}`]: "1" }); await B.memorizar(a); assert.equal(x.system.memorizado, 1);
  await a.update({ "system.virtud": 5 }); await x.update({ "system.memorizado": 0 });
  sim.respuestas.push({ [`n.${x.id}`]: "1" }); await B.memorizar(a); assert.match(sim.avisos.at(-1), /baja Virtud/);
});
test("la Biblia del Diablo: 21 invita la casa; por debajo se paga con Virtud", async () => {
  const a = pj("vagabundo", 1, [de("Baraja de cartas")]);
  sim.respuestas.push({ n: "2" }); await B.pedirAyuda(a); assert.equal(a.system.diablo.length, 2);
  assert.match(texto(todos(2)[0]), /esconde 2 cartas/);
  await a.update({ "system.diablo": [{ id: "corazon-10", vista: false }, { id: "hoja-as", vista: false }] }); await B.saldar(a);
  assert.match(texto(ultimo()), /invita la casa/); assert.equal(a.system.diablo.length, 0);
  await a.update({ "system.diablo": [{ id: "corazon-unter", vista: false }] });
  sim.respuestas.push({ con: "virtud", n: "1" }); await B.saldar(a); assert.equal(a.system.diablo.length, 0); assert.equal(a.system.virtud, 9);
});
test("Virtud: pecado, confesión y apunte", async () => {
  const a = pj("vagabundo", 1, [], { pueblo: "italiano" });
  sim.respuestas.push({ e: "1|Robar", n: "1" }); await B.virtud(a, "pecado"); assert.equal(a.system.virtud, 9); assert.equal(a.system.pecados.length, 1);
  sim.respuestas.push({ k: "confesion" }); sim.dados.push(2); await B.virtud(a, "sacramento"); assert.equal(a.system.virtud, 13);
});
test("descansar cura un PG por nivel y día; subir de nivel suma el dado", async () => {
  const a = pj("guerrero", 1, [], { pg: { value: 3, dados: 10 }, px: 2000 });
  sim.respuestas.push({ dias: "2" }); await B.descansar(a); assert.equal(a.system.pg.value, 5);
  sim.respuestas.push({ clase: "guerrero" }); sim.dados.push(7); await B.subirNivel(a);
  assert.equal(a.system.nivel, 2); assert.equal(a.system.pg.max, 17 + 2);
});
test("húngaro: el destino aciago se tira una vez", async () => {
  const a = pj("guerrero", 1, [], { pueblo: "hungaro" });
  sim.dados.push(1, 10); await B.tirar(a, "salvacion", "bravura", R0); assert.equal(a.system.aventura.aciaga, "bravura");
  assert.ok(a.system.salvaciones.bravura.partes.some(([t, v]) => t === "Destino aciago" && v === -2));
});
test("prueba de combate enfrentada desde el chat", async () => {
  const a = pj("guerrero", 3), k = new B.HZActor(de("Krampus"));
  sim.respuestas.push({ mod: "0", texto: "Derribar" }); sim.dados.push(18); await B.maniobra(a); const m = ultimo();
  con(director); director.character = null; canvas.tokens.controlled = [{ actor: k }]; sim.respuestas.push({ mod: "0" }); sim.dados.push(2); await pulsar(B, m, "responder");
  assert.match(texto(ultimo()), /Gana Ilse/);
});
test("creación: las cuatro clases terminan con una hoja válida", async () => {
  const conjuros = todo.filter(d => d.type === "conjuro");
  for (const clase of Object.keys(B.CLASES)) for (const pueblo of Object.keys(B.PUEBLOS)) {
    const a = new B.HZActor({ name: "Nuevo", type: "personaje" }), c = new B.Creacion(a); await c.tirarTodo();
    Object.assign(c.e, { clase, pueblo, armas: ["Pistola", "Estoque"], habs: ["Notar"].filter(h => B.HABILIDADES.some(x => x.nombre === h)), virtud: 10 });
    assert.match(pintar("templates/creacion.hbs", await c._prepareContext()), /Crear personaje/);
    const r = await c.montar(conjuros), b = new B.HZActor({ name: "X", type: "personaje", items: r.items, system: r.system });
    assert.equal(b.system.nivel, 2); assert.equal(b.system.pg.value, b.system.pg.max);
    if (clase === "clerigo") assert.equal(b.items.filter(i => i.type === "conjuro").length, 2);
    if (clase === "estudiante") assert.ok(b.items.filter(i => i.type === "conjuro").length >= 3);
    if (clase === "guerrero") assert.ok(b.items.some(i => i.name === "Pólvora y balas"));
  }
});
test("todas las hojas del compendio se pintan", async () => {
  con(director);
  for (const d of todo) {
    const { _id, ...x } = structuredClone(d);
    if (d._key.startsWith("!actors")) for (const ed of [false, true]) { const h = new B.HojaPnj(new B.HZActor(x)); h._edicion = ed; assert.ok(pintar("templates/pnj.hbs", await h._prepareContext({})).includes("hz-pagina")); }
    if (d._key.startsWith("!items")) assert.ok(pintar("templates/objeto.hbs", await new B.HojaObjeto(new B.HZItem(x))._prepareContext({})).includes("hz-pagina"));
  }
  const a = pj("estudiante", 3, todo.filter(d => d._key.startsWith("!items")).map(({ _id, ...x }) => structuredClone(x)));
  for (const ed of [false, true]) { const h = new B.HojaPersonaje(a); h._edicion = ed; assert.ok(pintar("templates/personaje.hbs", await h._prepareContext({})).length > 1000); }
});
test("cada conjuro del compendio se lanza sin fallar", async () => {
  con(director); const a = pj("estudiante", 6); apunta(new B.HZActor(de("León")));
  for (const d of todo.filter(x => x.type === "conjuro")) { const [i] = await a.createEmbeddedDocuments("Item", [{ ...de(d.name), system: { ...d.system, memorizado: 1, usos: 1 } }]); await B.lanzar(a, i, R0); for (const b of ver(B, game.messages.contents.findLast(m => m._source.content.includes("hz-tarjeta-conjuro"))).querySelectorAll("[data-hz]")) if (["danoConjuro", "tiradaConjuro", "curar", "estado"].includes(b.dataset.hz)) await B.ACCIONES[b.dataset.hz](JSON.parse(b.dataset.datos), ultimo(), b); await i.delete(); }
});
test("almanaque: encuentros y tesoros de todos los tipos", async () => {
  con(director);
  for (const l of Object.keys(B.LUGARES)) for (let i = 0; i < 20; i++) { const e = await B.encuentro(l); assert.ok(e.quien && e.cuantos >= 1); }
  for (const t of Object.keys(B.TESOROS)) for (let i = 0; i < 10; i++) await B.tesoro(t);
  assert.match(pintar("templates/almanaque.hbs", await new B.Almanaque()._prepareContext()), /La compañía/);
});
