/** La Biblia del Diablo y la Santa Biblia (58-59). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { tirar } from "./tirada.mjs";
import { aviso, campo, esc, opciones, pregunta, tira } from "./tarjetas.mjs";

const mano = a => a.toObject().system.diablo;
const naipe = c => `<img class="hz-mini-naipe" src="${C.RUTA}/assets/naipes/${c ? c.id : "reverso"}.svg" alt="${c ? esc(c.nombre) : "Carta tapada"}">`;
const tieneBaraja = a => a.items.some(i => i.type === "equipo" && /baraja/i.test(i.name));
async function robar(actor, n) {
  const libres = R.BARAJA.filter(id => !actor.system.diablo.some(c => c.id === id)), r = [];
  for (let i = 0; i < n && libres.length; i++) r.push(libres.splice((await tira(`1d${libres.length}`)).total - 1, 1)[0]);
  return r;
}
/** Saca de una a tres cartas sin mirarlas. Solo el director las ve. */
export async function pedirAyuda(actor) {
  if (!tieneBaraja(actor)) return void ui.notifications.warn("Necesita una baraja de cartas en su equipo.");
  const v = await pregunta({ titulo: "La Biblia del Diablo", ok: "Poner las cartas sobre el corazón", icono: "fa-solid fa-fire", contenido: `<div class="hz-radios">${Object.entries(C.AYUDA_DIABLO).map(([n, [t, x]]) => `<label class="hz-radio"><input type="radio" name="n" value="${n}" ${n === "1" ? "checked" : ""}><span><strong>${n} ${n === "1" ? "carta" : "cartas"}: ${t}.</strong> ${x}</span></label>`).join("")}</div><p class="hz-secundario">Al acabar la aventura habrá que saldar la deuda en la encrucijada.</p>` });
  if (!v) return null;
  const n = Number(v.n), ids = await robar(actor, n);
  await actor.update({ "system.diablo": [...mano(actor), ...ids.map(id => ({ id, vista: false }))] });
  return aviso(actor, "La Biblia del Diablo", `${actor.name} esconde ${n} ${n === 1 ? "carta" : "cartas"} sobre el corazón. ${C.AYUDA_DIABLO[n].join(": ")}`, { pag: 58, flags: { mano: n } });
}
/** Las cartas se las dice al director su propio cliente: quien escribe un susurro siempre lo ve. */
export async function alPedirAyuda(m) {
  const n = m.getFlag(C.ID, "mano"), actor = n && game.user === game.users.activeGM && await fromUuid(m.getFlag(C.ID, "actor"));
  if (!actor) return;
  const ids = mano(actor).slice(-n).map(c => c.id);
  return aviso(actor, "La mano del Diablo", ids.map(id => { const c = R.carta(id); return `${c.nombre}, ${c.puntos} puntos${c.especial ? ` (vuelve a la baraja ${c.especial[1]})` : ""}`; }).join("; "), { modo: "gm", lineas: ["Si alguna carta encaja con la situación en que se pidió ayuda, descártala desde la hoja sin coste."] });
}
export async function descartar(actor, i) {
  const l = mano(actor), [c] = l.splice(i, 1);
  await actor.update({ "system.diablo": l });
  return aviso(actor, "La Biblia del Diablo", `${R.carta(c.id).nombre}: encaja con la situación y vuelve a la baraja sin coste.`, { pag: 59 });
}
/** Trampas: Juego Difícil para mirar una carta y cambiarla por otra sin ver (59). */
export async function trampas(actor) {
  if (!actor.system.diablo.length) return void ui.notifications.warn("No le debe ninguna carta al Diablo.");
  const r = await tirar(actor, "habilidad", "Juego", { cd: 18, titulo: "Hacer trampas al Diablo" });
  if (!r?.exito) return r;
  const l = mano(actor);
  const v = await pregunta({ titulo: "Mirar una carta", ok: "Mirar", contenido: campo("Carta", `<select name="i">${l.map((c, i) => `<option value="${i}">${i + 1}.ª carta${c.vista ? `: ${R.carta(c.id).nombre}` : ""}</option>`).join("")}</select>`) });
  if (!v) return r;
  const i = Number(v.i); l[i].vista = true; await actor.update({ "system.diablo": l });
  const c = R.carta(l[i].id), si = await pregunta({ titulo: c.nombre, ok: "Cambiarla", contenido: `<div class="hz-naipes">${naipe(c)}</div><p>Vale ${c.puntos} puntos. Ciérralo para quedártela, o cámbiala por otra sin verla.</p>` });
  if (!si) return r;
  const [n] = await robar(actor, 1), m = mano(actor); m[i] = { id: n, vista: false };
  await actor.update({ "system.diablo": m });
  return r;
}
/** Saldar la deuda (59): 21 exactos, invita la casa; más de 21, la condena; menos, se paga carta a carta. */
export async function saldar(actor) {
  const l = mano(actor), t = R.sumaCartas(l.map(c => c.id));
  if (!l.length) return void ui.notifications.warn("No le debe ninguna carta al Diablo.");
  const nombres = l.map(c => R.carta(c.id).nombre).join(", ");
  if (t >= 21) {
    await actor.update({ "system.diablo": [] });
    return aviso(actor, t === 21 ? "Veintiuno: invita la casa" : `${t} puntos: el Diablo cobra`, t === 21 ? "Recupera las cartas sin pagar ni sufrir consecuencias." : "Debe hacerle un gran servicio, vender su alma por contrato o irse derecho al Infierno.", { lineas: [nombres], pag: 59 });
  }
  const lineas = [], quedan = [];
  for (const [i, x] of l.entries()) {
    const c = R.carta(x.id), v = await pregunta({ titulo: `Saldar la deuda: carta ${i + 1} de ${l.length}`, ok: "Ofrecer", icono: "fa-solid fa-coins", contenido: `<div class="hz-naipes">${naipe(x.vista ? c : null)}</div><p>Ofrece sin verla. Las cartas valen 1 o 3; si igualas o superas el valor, el Diablo acepta y se queda la oferta entera.</p>${campo("Paga con", `<select name="con">${opciones({ virtud: "Pecados: puntos de Virtud", x1: "Táleros", x5: "Táleros, cinco veces", x10: "Táleros, diez veces", plata: "Plata" }, "virtud")}</select>`)}${campo("Oferta", `<input type="number" name="n" min="0" value="1">`)}` });
    if (!v) { quedan.push(x); continue; }
    const n = Math.max(0, Number(v.n) || 0), vale = n >= c.coste;
    if (v.con === "virtud") await actor.cambiarVirtud({ puntos: -n }, `Deuda con el Diablo: ${c.nombre}`);
    else { const b = R.pagar(actor.system.monedas, n * { x1: 100, x5: 500, x10: 1000, plata: 10 }[v.con]); if (!b) { ui.notifications.warn("No tiene tanto dinero."); quedan.push(x); continue; } await actor.update({ "system.monedas": b }); }
    lineas.push(`${c.nombre} (${c.coste}): ofrece ${n}. ${vale ? "Saldada." : "No basta: el director decide qué pide el Diablo."}`);
    if (!vale) quedan.push({ ...x, vista: true });
  }
  await actor.update({ "system.diablo": quedan });
  return aviso(actor, "En la encrucijada", quedan.length ? `Aún debe ${quedan.length} ${quedan.length === 1 ? "carta" : "cartas"}.` : "Deuda saldada.", { lineas, pag: 59 });
}
/** La Santa Biblia: el pasaje sale del libro que tengáis en la mesa (58). */
export async function abrirBiblia(actor) {
  const s = actor.system, max = R.usosBiblia(s.virtud);
  if (!actor.items.some(i => /biblia/i.test(i.name))) return void ui.notifications.warn("Necesita una Biblia en su equipo.");
  if (s.aventura.biblia >= max) return void ui.notifications.warn(`Con ${R.TRAMOS[s.tramo].toLowerCase()} solo puede abrirla ${max === 1 ? "una vez" : `${max} veces`} por aventura.`);
  await actor.update({ "system.aventura.biblia": s.aventura.biblia + 1 });
  return aviso(actor, "La Santa Biblia", `Abre el libro por donde se separe y lee el primer versículo en que se posen los ojos. Si el director lo ve aplicable, ${s.fe === "judio" ? "y es del Viejo Testamento, " : ""}salva a la compañía del peligro o lo mitiga. Lleva una ronda completa.`, { pag: 58, lineas: [`Usos esta aventura: ${s.aventura.biblia + 1} de ${max}.`] });
}
