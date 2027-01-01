/** La Biblia del Diablo y la Santa Biblia (58-59). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { tirar } from "./tirada.mjs";
import { aviso, campo, esc, opciones, pregunta, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";

const mano = a => a.toObject().system.diablo;
const naipe = c => `<img class="hz-mini-naipe" src="${C.RUTA}/assets/naipes/${c ? c.id : "reverso"}.svg" alt="${c ? esc(c.nombre) : tr("helveczia.UI.CartaTapada")}">`;
const tieneBaraja = a => a.items.some(i => i.type === "equipo" && /baraja/i.test(i.name));
async function robar(actor, n) {
  const libres = R.BARAJA.filter(id => !actor.system.diablo.some(c => c.id === id)), r = [];
  for (let i = 0; i < n && libres.length; i++) r.push(libres.splice((await tira(`1d${libres.length}`)).total - 1, 1)[0]);
  return r;
}
/** Saca de una a tres cartas sin mirarlas. Solo el director las ve. */
export async function pedirAyuda(actor) {
  if (!tieneBaraja(actor)) return void ui.notifications.warn(tr("helveczia.UI.NecesitaUnaBarajaDeCartasEn"));
  const v = await pregunta({ titulo: tr("helveczia.UI.LaBibliaDelDiablo"), ok: tr("helveczia.UI.PonerLasCartasSobreElCorazon"), icono: "fa-solid fa-fire", contenido: `<div class="hz-radios">${Object.entries(C.AYUDA_DIABLO).map(([n, [t, x]]) => `<label class="hz-radio"><input type="radio" name="n" value="${n}" ${n === "1" ? "checked" : ""}><span><strong>${n} ${n === "1" ? "carta" : "cartas"}: ${t}.</strong> ${x}</span></label>`).join("")}</div><p class="hz-secundario">${tr("helveczia.UI.AlAcabarLaAventuraHabraQue")}</p>` });
  if (!v) return null;
  const n = Number(v.n), ids = await robar(actor, n);
  await actor.update({ "system.diablo": [...mano(actor), ...ids.map(id => ({ id, vista: false }))] });
  return aviso(actor, tr("helveczia.UI.LaBibliaDelDiablo"), tr("helveczia.UI.NameEscondeNPSobreEl", { name: actor.name, n, p: n === 1 ? tr("helveczia.UI.Carta") : tr("helveczia.UI.Cartas"), p2: C.AYUDA_DIABLO[n].join(": ") }), { pag: 58, flags: { mano: n } });
}
/** Las cartas se las dice al director su propio cliente: quien escribe un susurro siempre lo ve. */
export async function alPedirAyuda(m) {
  const n = m.getFlag(C.ID, "mano"), actor = n && game.user === game.users.activeGM && await fromUuid(m.getFlag(C.ID, "actor"));
  if (!actor) return;
  const ids = mano(actor).slice(-n).map(c => c.id);
  return aviso(actor, tr("helveczia.UI.LaManoDelDiablo"), ids.map(id => { const c = R.carta(id); return `${c.nombre}, ${c.puntos} puntos${c.especial ? tr("helveczia.UI.VuelveALaBarajaP", { p: c.especial[1] }) : ""}`; }).join("; "), { modo: "gm", lineas: [tr("helveczia.UI.SiAlgunaCartaEncajaConLa")] });
}
export async function descartar(actor, i) {
  const l = mano(actor), [c] = l.splice(i, 1);
  await actor.update({ "system.diablo": l });
  return aviso(actor, tr("helveczia.UI.LaBibliaDelDiablo"), tr("helveczia.UI.NombreEncajaConLaSituacionY", { nombre: R.carta(c.id).nombre }), { pag: 59 });
}
/** Trampas: Juego Difícil para mirar una carta y cambiarla por otra sin ver (59). */
export async function trampas(actor) {
  if (!actor.system.diablo.length) return void ui.notifications.warn(tr("helveczia.UI.NoLeDebeNingunaCartaAl"));
  const r = await tirar(actor, "habilidad", "Juego", { cd: 18, titulo: tr("helveczia.UI.HacerTrampasAlDiablo") });
  if (!r?.exito) return r;
  const l = mano(actor);
  const v = await pregunta({ titulo: tr("helveczia.UI.MirarUnaCarta"), ok: "Mirar", contenido: campo("Carta", `<select name="i">${l.map((c, i) => `<option value="${i}">${tr("helveczia.UI.PCartaP2", { p: i + 1, p2: c.vista ? `: ${R.carta(c.id).nombre}` : "" })}</option>`).join("")}</select>`) });
  if (!v) return r;
  const i = Number(v.i); l[i].vista = true; await actor.update({ "system.diablo": l });
  const c = R.carta(l[i].id), si = await pregunta({ titulo: c.nombre, ok: "Cambiarla", contenido: `<div class="hz-naipes">${naipe(c)}</div><p>${tr("helveczia.UI.ValePuntosPuntosCierraloParaQuedartela", { puntos: c.puntos })}</p>` });
  if (!si) return r;
  const [n] = await robar(actor, 1), m = mano(actor); m[i] = { id: n, vista: false };
  await actor.update({ "system.diablo": m });
  return r;
}
/** Saldar la deuda (59): 21 exactos, invita la casa; más de 21, la condena; menos, se paga carta a carta. */
export async function saldar(actor) {
  const l = mano(actor), t = R.sumaCartas(l.map(c => c.id));
  if (!l.length) return void ui.notifications.warn(tr("helveczia.UI.NoLeDebeNingunaCartaAl"));
  const nombres = l.map(c => R.carta(c.id).nombre).join(", ");
  if (t >= 21) {
    await actor.update({ "system.diablo": [] });
    return aviso(actor, t === 21 ? tr("helveczia.UI.VeintiunoInvitaLaCasa") : tr("helveczia.UI.TPuntosElDiabloCobra", { t }), t === 21 ? tr("helveczia.UI.RecuperaLasCartasSinPagarNi") : tr("helveczia.UI.DebeHacerleUnGranServicioVender"), { lineas: [nombres], pag: 59 });
  }
  const lineas = [], quedan = [];
  for (const [i, x] of l.entries()) {
    const c = R.carta(x.id), v = await pregunta({ titulo: tr("helveczia.UI.SaldarLaDeudaCartaPDe", { p: i + 1, length: l.length }), ok: "Ofrecer", icono: "fa-solid fa-coins", contenido: `<div class="hz-naipes">${naipe(x.vista ? c : null)}</div><p>${tr("helveczia.UI.OfreceSinVerlaLasCartasValen")}</p>${campo(tr("helveczia.UI.PagaCon"), `<select name="con">${opciones({ virtud: tr("helveczia.UI.PecadosPuntosDeVirtud"), x1: tr("helveczia.UI.Taleros"), x5: tr("helveczia.UI.TalerosCincoVeces"), x10: tr("helveczia.UI.TalerosDiezVeces"), plata: tr("helveczia.UI.Plata") }, "virtud")}</select>`)}${campo("Oferta", `<input type="number" name="n" min="0" value="1">`)}` });
    if (!v) { quedan.push(x); continue; }
    const n = Math.max(0, Number(v.n) || 0), vale = n >= c.coste;
    if (v.con === "virtud") await actor.cambiarVirtud({ puntos: -n }, tr("helveczia.UI.DeudaConElDiabloNombre", { nombre: c.nombre }));
    else { const b = R.pagar(actor.system.monedas, n * { x1: 100, x5: 500, x10: 1000, plata: 10 }[v.con]); if (!b) { ui.notifications.warn(tr("helveczia.UI.NoTieneTantoDinero")); quedan.push(x); continue; } await actor.update({ "system.monedas": b }); }
    lineas.push(`${c.nombre} (${c.coste}): ofrece ${n}. ${vale ? "Saldada." : tr("helveczia.UI.NoBastaElDirectorDecideQue")}`);
    if (!vale) quedan.push({ ...x, vista: true });
  }
  await actor.update({ "system.diablo": quedan });
  return aviso(actor, tr("helveczia.UI.EnLaEncrucijada"), quedan.length ? tr("helveczia.UI.AunDebeLengthP", { length: quedan.length, p: quedan.length === 1 ? tr("helveczia.UI.Carta") : tr("helveczia.UI.Cartas") }) : tr("helveczia.UI.DeudaSaldada"), { lineas, pag: 59 });
}
/** La Santa Biblia: el pasaje sale del libro que tengáis en la mesa (58). */
export async function abrirBiblia(actor) {
  const s = actor.system, max = R.usosBiblia(s.virtud);
  if (!actor.items.some(i => /biblia/i.test(i.name))) return void ui.notifications.warn(tr("helveczia.UI.NecesitaUnaBibliaEnSuEquipo"));
  if (s.aventura.biblia >= max) return void ui.notifications.warn(tr("helveczia.UI.ConPSoloPuedeAbrirlaP2", { p: R.TRAMOS[s.tramo].toLowerCase(), p2: max === 1 ? tr("helveczia.UI.UnaVez") : `${max} veces` }));
  await actor.update({ "system.aventura.biblia": s.aventura.biblia + 1 });
  return aviso(actor, tr("helveczia.UI.LaSantaBiblia"), tr("helveczia.UI.AbreElLibroPorDondeSe", { p: s.fe === "judio" ? tr("helveczia.UI.YEsDelViejoTestamento") : "" }), { pag: 58, lineas: [tr("helveczia.UI.UsosEstaAventuraPDeMax", { p: s.aventura.biblia + 1, max })] });
}
