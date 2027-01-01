/** Pruebas, ataques, pruebas de combate y botones de las tarjetas. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { modoActual, opcionesDeModo } from "./modos.mjs";
import { aviso, enMano, miPersonaje, nota, objetivo, objetivos, pintar, pregunta, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";

const { ID } = C;
const suma = l => l.reduce((t, [, v]) => t + v, 0);
const desglose = l => l.filter(([, v]) => v).map(([t, v]) => `${t} ${R.signo(v)}`).join(", ");
const fuente = (label, v, puesta = true, clave = "") => ({ label, v, puesta, clave });

/** Botones de las tarjetas: cada módulo añade los suyos. Reciben (datos, mensaje, botón). */
export const ACCIONES = {};

/* ---------------- Pruebas (8, 26, 30) ---------------- */

/** Partes fijas y circunstancias que se pueden marcar en el diálogo. */
export function partesDe(actor, tipo, clave, car) {
  const s = actor.system, pj = actor.esPJ;
  let partes = [], extras = [], titulo = clave;
  if (tipo === "salvacion") {
    titulo = C.SALVACIONES[clave].label;
    partes = pj ? s.salvaciones[clave].partes : [[tr("helveczia.UI.Salvacion"), s.salvaciones[clave]], [tr("helveczia.UI.AltaVirtud"), s.tramo === "alta" ? 1 : 0], ["Estados", s.estadoMods.salvaciones], ["Moral", clave === "bravura" ? s.unidad.moral : 0]];
    if (pj && actor.estado("amargo") && clave === "bravura") extras.push(fuente(tr("helveczia.UI.AlimentoAmargoSiEsVeneno"), 2, false));
    if (pj && actor.estado("peonza") && clave === "agilidad") extras.push(fuente(tr("helveczia.UI.PeonzaEnVezDeLaCa"), 2, false));
  } else if (tipo === "caracteristica") {
    titulo = C.CARACTERISTICAS[clave];
    partes = pj ? [[C.ABREV[clave], s.mods[clave]], ["Estados", s.estadoMods.habilidades]] : [[tr("helveczia.UI.BonificadorDeNivel"), s.nivel.bono]];
  } else if (tipo === "iniciativa") { titulo = "Iniciativa"; partes = [["Iniciativa", s.iniciativa]]; }
  else { const h = actor.habilidad(clave, car); partes = h.partes; if (!h.entrenada && pj) titulo = tr("helveczia.UI.ClaveSinEntrenar", { clave }); car = h.car; }
  if (pj && (tipo === "habilidad" && car === "des" || tipo === "caracteristica" && clave === "des")) {
    if (s.carga.sobrecargado) extras.push(fuente(tr("helveczia.UI.SobrecargadoRapidezOPrecision"), -2));
    if (actor.estado("resaca")) extras.push(fuente(tr("helveczia.UI.BrebajeCosaco"), -2));
  }
  if (["salvacion", "iniciativa"].includes(tipo) && suerteLibre(actor)) extras.push(fuente(tr("helveczia.UI.SuerteDelViajero"), 2, false, "suerte"));
  return { partes: partes.filter(([, v]) => v), extras, titulo };
}
export const suerteLibre = a => a.esPJ && a.system.aptitudes.has("suerte") && (a.system.aventura.suerteMax === null || a.system.aventura.suerte < a.system.aventura.suerteMax);
/** El 1d3 que mide la generosidad de Fortuna se tira tras el primer uso (22). */
export async function gastarSuerte(actor) {
  const v = actor.system.aventura, cambios = { "system.aventura.suerte": v.suerte + 1 };
  if (v.suerteMax === null) cambios["system.aventura.suerteMax"] = (await tira("1d3")).total;
  await actor.update(cambios);
  return cambios["system.aventura.suerteMax"] ?? v.suerteMax;
}

/**
 * Prueba de 1d20. o: {cd, rapido, car, titulo, enfrentada, contra, tras(resultado) → {lineas, botones}, extras, modo}
 * Devuelve {dado, total, exito, grado, ...} o null si se cancela.
 */
export async function tirar(actor, tipo, clave, o = {}) {
  if (!actor?.isOwner) return void ui.notifications.warn(tr("helveczia.UI.NoControlasAEstePersonaje"));
  if (tipo === "salvacion") await actor.destinoAciago();
  const p = partesDe(actor, tipo, clave, o.car), extras = [...p.extras, ...(o.extras ?? [])], titulo = o.titulo ?? p.titulo, s = actor.system;
  let v = { cd: String(o.cd ?? 12), mod: 0, modo: o.modo ?? modoActual(), puestas: extras.map((e, i) => (e.puesta ? i : -1)).filter(i => i >= 0), doble: "" };
  if (!o.rapido) {
    const judio = actor.esPJ && s.pueblo === "judio";
    const r = await pregunta({
      titulo: `${titulo}, ${actor.name}`, ok: "Tirar", icono: "fa-solid fa-dice-d20",
      contenido: await pintar("dialogo-prueba", { base: R.signo(suma(p.partes)), desglose: desglose(p.partes), extras: extras.map((e, i) => ({ ...e, i, v: R.signo(e.v) })), cds: o.contra ? null : { ...Object.fromEntries(Object.entries(C.CD).map(([k, t]) => [k, `${t} (${k})`])), enfrentada: "Enfrentada", 0: tr("helveczia.UI.SinDificultad") }, cd: o.enfrentada ? "enfrentada" : v.cd, modos: opcionesDeModo(), modo: v.modo,
        dobles: judio && s.tramo === "alta" && s.aventura.david < 2 ? { "": tr("helveczia.UI.UnaVez2"), mejor: tr("helveczia.UI.DosVecesLaMejorSuerteDe", { david: 2 - s.aventura.david }) } : judio && s.tramo === "baja" ? { "": tr("helveczia.UI.UnaVez2"), peor: tr("helveczia.UI.DosVecesLaPeorInfortunioDe") } : null })
    });
    if (!r) return null;
    v = { cd: r.cd ?? v.cd, mod: Number(r.mod) || 0, modo: r.modo ?? v.modo, puestas: [].concat(r.extra ?? []).map(Number), doble: r.doble ?? "" };
  }
  const usadas = v.puestas.map(i => extras[i]).filter(Boolean);
  const partes = [...p.partes, ...usadas.map(e => [e.label, e.v]), ["Otros", v.mod]].filter(([, x]) => x);
  if (usadas.some(e => e.clave === "suerte")) await gastarSuerte(actor);
  if (v.doble === "mejor") await actor.update({ "system.aventura.david": s.aventura.david + 1 });
  const roll = await tira(v.doble ? "2d20" : "1d20"), dados = roll.dice[0].results.map(x => x.result);
  const dado = v.doble === "peor" ? Math.min(...dados) : Math.max(...dados), total = dado + suma(partes);
  const enfrentada = v.cd === "enfrentada" || o.enfrentada, cd = enfrentada || o.contra ? 0 : Number(v.cd);
  const res = { ...R.prueba(dado, total, cd), dado, total, cd };
  let resultado;
  if (o.contra) {
    const g = R.enfrentada(total, o.contra.total); res.gana = g; res.exito = g > 0;
    resultado = g > 0 ? ["exito", tr("helveczia.UI.GanaNameTotalContraTotal2", { name: actor.name, total, total2: o.contra.total })] : g < 0 ? ["fallo", tr("helveczia.UI.GanaNombreTotalContraTotal2", { nombre: o.contra.nombre, total: o.contra.total, total2: total })] : ["empate", tr("helveczia.UI.EmpateTotalContraTotal2HacenFalta", { total, total2: o.contra.total })];
  } else if (res.rotundo) resultado = ["critico", tr("helveczia.UI.ExitoRotundo")]; else if (res.grave) resultado = ["pifia", tr("helveczia.UI.FalloGrave")];
  else if (!cd) resultado = ["neutro", enfrentada ? tr("helveczia.UI.PruebaEnfrentada") : res.grado ? tr("helveczia.UI.LlegaAGrado", { grado: res.grado }) : tr("helveczia.UI.NoLlegaANormal")];
  else resultado = res.exito ? ["exito", res.grado !== C.CD[cd] && cd !== 24 ? tr("helveczia.UI.ExitoLlegaAGrado", { grado: res.grado }) : tr("helveczia.UI.Exito")] : ["fallo", "Fallo"];
  const mas = await o.tras?.(res) ?? {};
  const botones = [...(mas.botones ?? [])];
  if (enfrentada && !o.contra) botones.push({ accion: "responder", icono: "fa-solid fa-people-arrows", texto: tr("helveczia.UI.Responder"), total, tipo, clave, nombre: actor.name });
  if (["salvacion", "iniciativa"].includes(tipo) && cd && res.exito === false && !res.grave && total + 2 >= cd && !usadas.some(e => e.clave === "suerte") && suerteLibre(actor)) botones.push({ accion: "suerte", icono: "fa-solid fa-clover", texto: tr("helveczia.UI.SuerteDelViajero2YPasa"), para: "dueno", una: true, uuid: actor.uuid, total, cd });
  if (tipo === "habilidad" && clave === "Medicina" && res.exito !== false && R.medicina(res.grado)) botones.push({ accion: "curar", icono: "fa-solid fa-hand-holding-medical", texto: tr("helveczia.UI.CurarGradoPg", { grado: R.medicina(res.grado) }), una: true, formula: R.medicina(res.grado), motivo: tr("helveczia.UI.Medicina") });
  await nota(actor, "tirada", { titulo, dado, descartado: dados.length > 1 ? dados[dados.indexOf(dado) === 0 ? 1 : 0] : null, total, desglose: desglose(partes), cd: cd ? `${C.CD[cd] ?? "CD"} ${cd}` : "", resultado, lineas: mas.lineas, botones, texto: mas.texto }, { prueba: { tipo, clave, total, dado } }, { rolls: [roll], modo: v.modo });
  return res;
}
ACCIONES.suerte = async d => { const a = await fromUuid(d.uuid); const max = await gastarSuerte(a); return aviso(a, tr("helveczia.UI.SuerteDelViajero"), tr("helveczia.UI.Total2PSuperaLaDificultad", { total: d.total, p: d.total + 2, cd: d.cd }), { pag: 22, lineas: [tr("helveczia.UI.UsosEstaAventuraSuerteDeMax", { suerte: a.system.aventura.suerte, max })] }); };
ACCIONES.responder = async d => {
  const actor = enMano()[0];
  if (!actor) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeQuienResponde"));
  const contra = { total: d.total, nombre: d.nombre };
  if (d.tipo === "ataque") return maniobra(actor, { contra });
  let clave = d.clave;
  if (d.tipo === "habilidad") {
    const n = actor.esPJ ? [...new Set([...actor.items.filter(i => i.type === "habilidad").map(i => i.name), ...C.HABILIDADES.filter(h => actor.puedeSinEntrenar(h)).map(h => h.nombre)])] : [...new Set([...actor.system.habilidades.map(h => h.nombre), ...C.HABILIDADES.map(h => h.nombre)])];
    const r = await pregunta({ titulo: tr("helveczia.UI.ResponderName", { name: actor.name }), ok: "Seguir", contenido: `<label class="hz-campo"><span>${tr("helveczia.UI.Habilidad")}</span><select name="h">${n.map(x => `<option ${x === d.clave ? "selected" : ""}>${x}</option>`).join("")}</select></label>` });
    if (!r) return; clave = r.h;
  }
  return tirar(actor, d.tipo, clave, { contra });
};

/* ---------------- Curación y daño ---------------- */

/** Quién recibe una cura o un efecto: el que diga el botón, los marcados o, sin nadie marcado, uno mismo. */
export async function receptores(d) { const l = objetivos().map(t => t.actor); return d.uuid ? [await fromUuid(d.uuid)].filter(Boolean) : l.length ? l : enMano(); }
ACCIONES.curar = async d => {
  const a = await receptores(d);
  if (!a.length) return void ui.notifications.warn(tr("helveczia.UI.MarcaOSeleccionaAQuienQuieres"));
  let hecho;
  for (const x of a) hecho = await curar(x, d.formula, d.motivo, d.nivel) ?? hecho;
  return hecho;
};
export async function curar(actor, formula, motivo, nivel) {
  if (!actor.isOwner) return aviso(null, motivo ?? tr("helveczia.UI.Curacion"), tr("helveczia.UI.ParaNameFormulaPg", { name: actor.name, formula }), { botones: [{ accion: "curar", icono: "fa-solid fa-hand-holding-medical", texto: tr("helveczia.UI.RecibirLaCuracion"), para: "dueno", una: true, uuid: actor.uuid, formula, motivo, nivel }] });
  const r = await tira(formula, { nivel: nivel ?? actor.nivelLanzador });
  const v = await actor.cambiarPG(r.total);
  return aviso(actor, motivo ?? tr("helveczia.UI.Curacion"), tr("helveczia.UI.RecuperaAntesPgAhoraDeMax2", { antes: v.ahora - v.antes, ahora: v.ahora, max: actor.system.pg.max }), { lineas: [`${r.formula} = ${r.total}`], rolls: [r] });
}
/** Aplica daño y avisa. Devuelve el resultado con el sobrante para el soldado (21). */
export async function encajar(actor, n, { noLetal = false, muerte = false, quien = "", barrer = false, critico = false } = {}) {
  let r;
  if (muerte) r = await actor.cambiarPG(-(Math.max(0, actor.system.pg.value) + 5));
  else { r = await actor.cambiarPG(-n, { noLetal }); if (noLetal && critico && !r.fuera) { await actor.toggleStatusEffect("inconsciente", { active: true }); r.fuera = true; } }
  const estado = r.muerto ? (actor.esPJ ? tr("helveczia.UI.HaMuerto") : "Cae.") : r.fuera ? tr("helveczia.UI.QuedaInconsciente") : "";
  const botones = [{ accion: "deshacer", icono: "fa-solid fa-rotate-left", texto: tr("helveczia.UI.Deshacer"), para: "dueno", una: true, uuid: actor.uuid, pg: r.antes }];
  if (r.muerto && actor.esPJ) botones.unshift({ accion: "ultimas", icono: "fa-solid fa-hourglass-half", texto: tr("helveczia.UI.LeQuedaAlgoDeVida"), para: "dueno", una: true, uuid: actor.uuid });
  if (barrer && r.sobra > 0) botones.unshift({ accion: "sobrante", icono: "fa-solid fa-angles-right", texto: tr("helveczia.UI.PasarSobraAlSiguiente", { sobra: r.sobra }), una: true, n: r.sobra, quien });
  await aviso(actor, muerte ? tr("helveczia.UI.MuerteInstantanea") : noLetal ? tr("helveczia.UI.DanoNoLetal") : tr("helveczia.UI.Dano"), muerte ? tr("helveczia.UI.NameMuereEnElActo", { name: actor.name }) : `${actor.name} pierde ${Math.max(0, r.antes - r.ahora)} PG. ${estado}`, { botones, flags: { oculto: true } });
  return r;
}
ACCIONES.dano = async d => {
  const l = d.uuid ? [await fromUuid(d.uuid)] : objetivos().length ? objetivos().map(t => t.actor) : (canvas.tokens?.controlled ?? []).map(t => t.actor);
  if (!l.filter(Boolean).length) return void ui.notifications.warn(tr("helveczia.UI.MarcaOSeleccionaAQuienRecibe2"));
  for (const a of l) if (a) await golpe({ ...d, uuid: a.uuid }, d.quien);
  return true;
};
ACCIONES.deshacer = async d => { const a = await fromUuid(d.uuid); await a.update({ "system.pg.value": d.pg }); for (const e of ["dead", "inconsciente"]) await a.toggleStatusEffect(e, { active: false }); return a.cambiarPG(0); };
ACCIONES.sobrante = async d => { const t = objetivo(); if (!t) return void ui.notifications.warn(tr("helveczia.UI.MarcaAlSiguienteEnemigo")); return golpe({ uuid: t.uuid, n: d.n, barrer: true, quien: d.quien }, d.quien); };
/** Regla opcional de las heridas mortales (30). */
ACCIONES.ultimas = async d => {
  const a = await fromUuid(d.uuid), seis = await tira("1d6");
  if (seis.total === 1) { const h = await tira("1d6"); return aviso(a, tr("helveczia.UI.AunRespira"), tr("helveczia.UI.LeQuedanTotalHorasDeVida", { total: h.total }), { pag: 30, lineas: [tr("helveczia.UI.N16HaSalidoUn1")] }); }
  const r = await tirar(a, "salvacion", "bravura", { cd: 18, titulo: tr("helveczia.UI.AferrarseALaVida"), tras: async x => (x.exito ? { lineas: [tr("helveczia.UI.ViviraTotalDiasTiempoParaLa", { total: (await tira("1d6")).total })] } : { lineas: [tr("helveczia.UI.UnaPruebaDificilDeMedicinaO")] }) });
  return r;
};
/** Daño a otro: si es un PNJ, lo aplica el director; si es un personaje, lo decide su jugador. */
async function golpe(g, quien) {
  const a = await fromUuid(g.uuid);
  if (a.isOwner) return encajar(a, g.n, { ...g, quien });
  return aviso(null, tr("helveczia.UI.Dano"), tr("helveczia.UI.NameRecibeNDeDano", { name: a.name, n: g.n }), { flags: { golpe: { ...g, quien } }, botones: [{ accion: "dano", icono: "fa-solid fa-droplet", texto: tr("helveczia.UI.Aplicar"), para: "dueno", una: true, ...g }] });
}

/* ---------------- Ataques (45) ---------------- */

const medir = (a, b) => (a?.center && b?.center && canvas.grid?.measurePath ? Math.round(canvas.grid.measurePath([a.center, b.center]).distance * 10) / 10 : null);
/** CA que cuenta contra este golpe. null si no se sabe. */
export function caDe(actor, { toque, perforante, cc }) {
  const s = actor.system;
  if (!actor.esPJ) return s.caTotal;
  return (toque ? s.ca.toque : s.ca.total - (perforante ? s.ca.armadura : 0)) + (cc ? s.ca.pueblo : 0);
}
/** Arma del personaje o ataque de PNJ en una forma común. */
function describir(actor, x) {
  if (!actor.esPJ) return { ...x, nombre: x.nombre, distancia: /arco|ballesta|pistola|mosquete|carabina|trabuco|granada|escupitajo|salva/i.test(x.nombre), grupo: "", manos: "1", magia: 0, partes: [["Ataque", x.bono], ["Estados", actor.system.estadoMods.ataque], ["Moral", actor.system.unidad.moral]] };
  const w = x.system;
  return { ...w, nombre: x.name, item: x, alcance: w.alcanceFue ? actor.system.caracteristicas.fue.total : w.alcance };
}

/** o: {rapido, toque, titulo, formula}. */
export async function atacar(actor, x, o = {}) {
  if (!actor?.isOwner) return void ui.notifications.warn(tr("helveczia.UI.NoControlasAEstePersonaje"));
  const w = describir(actor, x), s = actor.system, pj = actor.esPJ, blanco = objetivo();
  if (w.item && w.recarga && !w.cargada) return void ui.notifications.warn(tr("helveczia.UI.NombreHayQueRecargar", { nombre: w.nombre }));
  const mun = pj && w.municion ? actor.items.find(i => i.type === "equipo" && i.system.municion === w.municion && i.system.cantidad > 0) : null;
  if (pj && w.municion && !mun) return void ui.notifications.warn(tr("helveczia.UI.NoQuedaMunicionParaNombre", { nombre: w.nombre }));
  const ficha = actor.getActiveTokens?.()[0], dist = blanco ? medir(ficha, blanco.token) : null;
  const est = k => blanco?.actor.statuses.has(k), yo = k => actor.statuses.has(k);
  const poder = /fuego/.test(w.grupo) || ["virote"].includes(w.municion);
  const maestra = pj && s.especialidad === "maestro" && s.niveles.guerrero ? R.maestria([s.maestria.a, s.niveles.guerrero >= 3 && s.maestria.b, s.niveles.guerrero >= 5 && s.maestria.c].filter(g => g === w.grupo).length, s.maestria.eleccion) : { dano: 0, ataque: 0 };
  const base2 = pj ? s.ataque.base + w.magia : 0;
  const golpes = pj ? { 1: tr("helveczia.UI.AtaqueNormal"), ...(base2 >= 6 ? { 2: tr("helveczia.UI.SegundoAtaquePDeBase", { p: R.signo(base2 - 5) }) } : {}), ...(s.especialidad === "husar" && yo("montado") ? { h: tr("helveczia.UI.AtaqueExtraDeHusar1De") } : {}) } : null;
  const extras = [
    fuente(tr("helveczia.UI.BajaVirtud"), 1, s.tramo === "baja"), fuente(tr("helveczia.UI.ALaCarga"), 2, yo("cargando")), fuente(tr("helveczia.UI.OcultoPorSorpresa"), 2, false), fuente(tr("helveczia.UI.MuyOcultoPorSorpresa"), 4, false),
    ...(w.distancia ? [fuente(tr("helveczia.UI.FueraDeAlcance"), -2, dist !== null && !!w.alcance && dist > w.alcance), fuente(tr("helveczia.UI.DisparoRapidoSinRecargaCompleta"), -2, false)] : []),
    ...(pj && s.especialidad === "francotirador" && s.niveles.guerrero && w.distancia ? [fuente(tr("helveczia.UI.FrancotiradorEnVezDeRecargarAntes"), 2, true, tr("helveczia.UI.Punteria"))] : []),
    fuente(tr("helveczia.UI.ArmaDeteriorada"), -1, false)
  ].filter(e => e.label !== "Baja Virtud" || e.puesta);
  const furt = pj && s.aptitudes.has("furtivo") ? R.furtivo(s.niveles.vagabundo) : 0;
  let v = { mod: 0, modDano: 0, golpe: "1", modo: modoActual(), puestas: extras.map((e, i) => (e.puesta ? i : -1)).filter(i => i >= 0), dos: w.manos !== "1", noLetal: w.noLetal, furtivo: furt > 0 && !!est("sorprendido"), arrojar: !!w.arrojadiza && dist !== null && dist > 2, preparada: false, ca: "" };
  if (!o.rapido) {
    const r = await pregunta({ titulo: `${o.titulo ?? w.nombre}, ${actor.name}`, ok: "Atacar", icono: "fa-solid fa-hand-fist", ancho: 460, contenido: await pintar("dialogo-ataque", {
      w, bono: R.signo(pj ? (w.distancia ? s.ataque.dist : s.ataque.cc) + w.magia + s.estadoMods.ataque + s.ajustes.ataque + maestra.ataque : suma(w.partes)), blanco: blanco?.nombre, dist, extras: extras.map((e, i) => ({ ...e, i, v: R.signo(e.v) })), golpes: golpes && Object.keys(golpes).length > 1 ? golpes : null, modos: opcionesDeModo(), modo: v.modo, furt, furtivo: v.furtivo, manos12: w.manos === "12", arrojar: v.arrojar, noLetal: v.noLetal, preparada: w.contraCarga, gm: game.user.isGM, ca: blanco ? caDe(blanco.actor, { toque: o.toque, perforante: w.perforante, cc: !w.distancia }) : null,
      dano: w.dano || tr("helveczia.UI.SinDanoPropio"), municion: mun ? `${mun.name}: ${mun.system.cantidad}` : "" }) });
    if (!r) return null;
    v = { mod: Number(r.mod) || 0, modDano: Number(r.modDano) || 0, golpe: r.golpe ?? "1", modo: r.modo ?? v.modo, puestas: [].concat(r.extra ?? []).map(Number), dos: w.manos === "2" || !!r.dos, noLetal: !!r.noLetal, furtivo: !!r.furtivo, arrojar: !!r.arrojar, preparada: !!r.preparada, ca: r.ca ?? "" };
  }
  const lejos = w.distancia || v.arrojar, usadas = v.puestas.map(i => extras[i]).filter(Boolean), mods = pj ? s.mods : {};
  const duel = pj && s.especialidad === "duelista" && s.niveles.guerrero;
  const partes = (pj ? [
    ["Base", v.golpe === "h" ? 1 : v.golpe === "2" ? base2 - 5 : base2], lejos || duel && mods.des > mods.fue ? ["DES", mods.des] : ["FUE", mods.fue], [C.PUEBLOS[s.pueblo]?.label, !lejos ? C.PUEBLOS[s.pueblo]?.mods.cc ?? 0 : 0],
    [tr("helveczia.UI.PasadoACa"), duel ? -s.guardia : 0], [tr("helveczia.UI.Maestria"), maestra.ataque], ["Estados", s.estadoMods.ataque], ["Ajuste", s.ajustes.ataque], [tr("helveczia.UI.NoLetalConArmaInadecuada"), v.noLetal && !w.noLetal && !w.puedeNoLetal ? -2 : 0]
  ] : w.partes).concat(usadas.map(e => [e.label, e.v]), [["Otros", v.mod]]).filter(([, n]) => n);
  const bono = suma(partes);
  const ca = v.ca !== "" ? Number(v.ca) : blanco ? caDe(blanco.actor, { toque: o.toque, perforante: w.perforante, cc: !lejos }) : null;
  const roll = await tira("1d20"), rolls = [roll], dado = roll.total, total = dado + bono;
  const da = R.acierta(dado, total, ca), lineas = [];
  let mult = 1, muerte = false, clase, texto, critico = false;
  if (dado >= w.critico && da !== false) {
    const c = await tira("1d20"); rolls.push(c);
    const ok = R.acierta(c.total, c.total + bono, ca);
    if (ok || ok === null) { mult = w.mult; critico = true; }
    lineas.push(tr("helveczia.UI.ConfirmarCriticoTotalBonoBono2P", { total: c.total, bono: R.signo(bono), bono2: c.total + bono, p: ok === null ? tr("helveczia.UI.ComparaloConLaCa") : ok ? "" : tr("helveczia.UI.NoLlega") }));
    if (ok !== false && c.total === 20) { const m = await tira("1d20"); rolls.push(m); const k = R.acierta(m.total, m.total + bono, ca); lineas.push(tr("helveczia.UI.MuerteInstantaneaTotalBonoBono2P", { total: m.total, bono: R.signo(bono), bono2: m.total + bono, p: k ? "" : k === null ? tr("helveczia.UI.ComparaloConLaCa") : tr("helveczia.UI.SeSalva") })); muerte = k === true; }
  }
  if (dado === 1) { clase = "pifia"; texto = "Pifia"; lineas.push(w.falla ? tr("helveczia.UI.ElArmaPOLaBala", { p: (await tira("1d2")).total === 1 ? tr("helveczia.UI.SeEncasquillaHayQueLimpiarla") : tr("helveczia.UI.Explota1d6DeDanoAQuien") }) : tr("helveczia.UI.QuedaExpuestoPierdePieUOtra")); }
  else if (muerte) { clase = "critico"; texto = tr("helveczia.UI.MuerteInstantanea"); } else if (critico) { clase = "critico"; texto = tr("helveczia.UI.CriticoMult", { mult }); }
  else { clase = da === null ? "neutro" : da ? "exito" : "fallo"; texto = da === null ? tr("helveczia.UI.DaACaTotal", { total }) : da ? "Impacto" : "Falla"; }

  const botones = [], flags = {};
  let dano = null;
  if (da !== false && w.dano) {
    const fz = pj && !w.distancia ? R.fuerzaDano(mods.fue, v.dos && !v.arrojar) : 0;
    const planos = [["FUE", fz], [tr("helveczia.UI.ArmaMagica"), w.magia], [tr("helveczia.UI.Maestria"), maestra.dano], ["Checo", pj && s.pueblo === "checo" && poder && (s.niveles.guerrero || s.niveles.vagabundo) ? 2 : 0], ["Estados", s.estadoMods.dano], ["Otros", v.modDano]].filter(([, n]) => n);
    const formula = [R.explosivo(w.dano), ...(v.furtivo && furt ? [`${furt}d6`] : [])].join(" + ") + planos.map(([, n]) => ` ${n < 0 ? "-" : "+"} ${Math.abs(n)}`).join("");
    const r = await tira(formula); rolls.push(r);
    const veces = mult * (v.preparada ? 2 : 1) * (pj ? 1 : s.unidad.hombres);
    dano = { n: Math.max(0, r.total) * veces, formula, detalle: [desglose(planos), v.furtivo ? "ataque furtivo" : "", veces > 1 ? `${r.total} × ${veces}` : ""].filter(Boolean).join(", "), noLetal: v.noLetal };
    if (w.perforante) lineas.push(tr("helveczia.UI.PerforanteIgnoraLaArmadura"));
    if (w.nota) lineas.push(tr("helveczia.UI.AdemasNota", { nota: w.nota }));
    if (w.area) lineas.push(tr("helveczia.UI.PuedeDanarAVariosObjetivosCercanos"));
    const barrer = pj && s.especialidad === "soldado" && s.niveles.guerrero > 0;
    const g = { n: dano.n, noLetal: v.noLetal, muerte, barrer, critico, quien: actor.name };
    if (blanco && da) { flags.golpe = { ...g, uuid: blanco.uuid }; botones.push({ accion: "dano", icono: "fa-solid fa-droplet", texto: tr("helveczia.UI.AplicarANombre", { nombre: blanco.nombre }), para: "dueno", una: true, uuid: blanco.uuid, ...g }); }
    else botones.push({ accion: "dano", icono: "fa-solid fa-droplet", texto: tr("helveczia.UI.AplicarALosMarcados"), ...g });
  } else if (da && w.nota) lineas.push(tr("helveczia.UI.EfectoNota", { nota: w.nota }));
  const veneno = !pj && da !== false && /veneno/.test(w.nota) && R.venenoDe(s.especial);
  if (veneno) botones.push(botonVeneno(veneno, da ? blanco?.uuid : undefined));
  if (blanco && w.distancia && est("evitafuego") && da) botones.push({ accion: "esquivar", icono: "fa-solid fa-person-running", texto: tr("helveczia.UI.EvitarElFuegoAgilidad"), para: "dueno", uuid: blanco.uuid });
  if (w.item) {
    if (w.recarga) await w.item.update({ "system.cargada": false });
    if (w.consumible) await w.item.update({ "system.cantidad": Math.max(0, w.item.system.cantidad - 1), "system.cargada": true });
    if (mun) await mun.update({ "system.cantidad": mun.system.cantidad - 1 });
    if (w.recarga && !w.consumible) { const rapido = s.especialidad === "francotirador" && !usadas.some(e => e.clave === "puntería"); lineas.push(tr("helveczia.UI.RecargarP", { p: R.rondas(R.recarga(w.recarga, rapido)) })); }
  } else if (w.recarga) lineas.push(tr("helveczia.UI.RecargarRecarga", { recarga: R.rondas(w.recarga) }));
  const enseñaCA = ca !== null && (game.user.isGM || blanco?.actor.isOwner);
  await nota(actor, "tirada", { titulo: o.titulo ?? w.nombre, sub: blanco ? `contra ${blanco.nombre}` : "", dado, total, desglose: desglose(partes), cd: enseñaCA ? `CA ${ca}` : "", resultado: [clase, texto], dano, lineas, botones, ataque: true }, flags, { rolls, modo: v.modo });
  return { dado, total, da, dano, muerte, critico };
}
ACCIONES.esquivar = async d => { const a = await fromUuid(d.uuid), n = a.getFlag(ID, "esquivas") ?? 0; return tirar(a, "salvacion", "agilidad", { cd: n ? 18 : 12, titulo: tr("helveczia.UI.EvitarElFuego"), tras: async r => { await a.setFlag(ID, "esquivas", n + 1); return { lineas: [r.exito ? tr("helveczia.UI.ElDisparoNoLeDaLos") : tr("helveczia.UI.ElDisparoLeDa")] }; } }); };

const botonVeneno = (v, uuid) => ({ accion: "veneno", icono: "fa-solid fa-skull-crossbones", texto: tr("helveczia.UI.VenenoBravuraCd", { cd: C.CD[v.cd] }), para: "dueno", uuid, ...v });
/** Salvación contra veneno: el efecto primario ahora y el secundario, poco después, con otra salvación (111, 147). */
ACCIONES.veneno = async d => {
  const l = d.uuid ? [await fromUuid(d.uuid)] : enMano();
  if (!l.length) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaAQuienHaSidoEnvenenado"));
  for (const a of l) await tirar(a, "salvacion", "bravura", { cd: d.cd, titulo: d.luego ? tr("helveczia.UI.ContraElVeneno") : tr("helveczia.UI.EfectoSecundarioDelVeneno"), tras: async r => {
    const lineas = [], botones = d.luego ? [{ ...botonVeneno({ cd: d.cd, ahora: d.luego }, a.uuid), texto: tr("helveczia.UI.EfectoSecundarioPocoDespues") }] : [];
    if (r.exito) return { lineas: [tr("helveczia.UI.EvitaElEfecto")], botones };
    const [, dados, que] = d.ahora.match(/^(\d+d\d+) (\S+)/) ?? [], car = Object.keys(C.CARACTERISTICAS).find(k => C.CARACTERISTICAS[k] === que);
    if (!dados) lineas.push(tr("helveczia.UI.SufreAhora", { ahora: d.ahora }));
    else {
      const n = (await tira(dados)).total;
      if (que === "PG") botones.unshift({ accion: "dano", icono: "fa-solid fa-droplet", texto: tr("helveczia.UI.AplicarNDeDano", { n }), para: "dueno", una: true, uuid: a.uuid, n });
      else if (car && a.esPJ) await a.update({ [`system.caracteristicas.${car}.perdida`]: a.system.caracteristicas[car].perdida + n });
      lineas.push(que === "PG" ? tr("helveczia.UI.ElVenenoCausaDadosN", { dados, n }) : tr("helveczia.UI.PierdeNDeQue", { n, que }));
    }
    return { lineas, botones };
  } });
};
export const avisoVeneno = (actor, v) => aviso(actor, tr("helveczia.UI.VenenoName", { name: actor.name }), tr("helveczia.UI.EfectoPrimarioAhoraSecundarioLuego", { ahora: v.ahora, luego: v.luego }), { pag: 111, botones: [botonVeneno(v)] });

/** Prueba de combate (46): ataques enfrentados, gana quien saca 5 más. */
export async function maniobra(actor, { contra, rapido } = {}) {
  const s = actor.system, pj = actor.esPJ;
  const arma = pj ? actor.items.filter(i => i.type === "arma" && i.system.puesta && i.system.lugar === "equipado" && !i.system.distancia).sort((a, b) => b.system.pc - a.system.pc)[0] : null;
  const mejor = pj ? 0 : Math.max(s.nivel.base + s.nivel.bono, ...s.ataques.map(a => a.bono));
  const partes = (pj ? [["Ataque", s.ataque.cc], [tr("helveczia.UI.BajaVirtud"), s.ataque.virtud], ["Duelista", s.especialidad === "duelista" && s.niveles.guerrero ? 2 : 0], [arma?.name, arma?.system.pc ?? 0], ["Estados", s.estadoMods.ataque]] : [["Ataque", mejor], [tr("helveczia.UI.BajaVirtud"), s.tramo === "baja" ? 1 : 0], ["Estados", s.estadoMods.ataque]]).filter(([, v]) => v);
  let v = { mod: 0, texto: "" };
  if (!rapido) {
    const r = await pregunta({ titulo: tr("helveczia.UI.PruebaDeCombateName", { name: actor.name }), ok: "Tirar", icono: "fa-solid fa-hand-fist", contenido: `<p>${tr("helveczia.UI.N1d20PP2HayQueSuperar", { p: R.signo(suma(partes)), p2: desglose(partes) || tr("helveczia.UI.SinModificadores2") })}</p>${contra ? "" : `<label class="hz-campo"><span>${tr("helveczia.UI.QueIntenta")}</span><input type="text" name="texto" placeholder="${tr("helveczia.UI.DesarmarDerribarAgarrar")}"></label>`}<label class="hz-campo"><span>${tr("helveczia.UI.OtrosModificadores")}</span><input type="number" name="mod" value="0"></label>` });
    if (!r) return null; v = { mod: Number(r.mod) || 0, texto: r.texto ?? "" };
  }
  if (v.mod) partes.push(["Otros", v.mod]);
  const roll = await tira("1d20"), total = roll.total + suma(partes);
  const g = contra ? R.enfrentada(total, contra.total) : null;
  const resultado = !contra ? ["neutro", tr("helveczia.UI.QueRespondaElRival")] : g > 0 ? ["exito", tr("helveczia.UI.GanaNameTotalContraTotal2", { name: actor.name, total, total2: contra.total })] : g < 0 ? ["fallo", tr("helveczia.UI.GanaNombreTotalContraTotal2", { nombre: contra.nombre, total: contra.total, total2: total })] : ["empate", tr("helveczia.UI.EmpateTotalContraTotal2", { total, total2: contra.total })];
  await nota(actor, "tirada", { titulo: tr("helveczia.UI.PruebaDeCombate"), sub: v.texto, dado: roll.total, total, desglose: desglose(partes), resultado, botones: contra ? [] : [{ accion: "responder", icono: "fa-solid fa-hand-fist", texto: tr("helveczia.UI.Responder"), total, tipo: "ataque", clave: "", nombre: actor.name }] }, {}, { rolls: [roll] });
  return { total, gana: g };
}

export async function recargar(actor, item) {
  await item.update({ "system.cargada": true });
  const rapido = actor.system.especialidad === "francotirador" && actor.system.niveles.guerrero > 0;
  return aviso(actor, tr("helveczia.UI.RecargaName", { name: item.name }), rapido ? tr("helveczia.UI.TardaRecargaOPSiRenuncia", { recarga: R.rondas(item.system.recarga), p: R.rondas(R.recarga(item.system.recarga, true)) }) : tr("helveczia.UI.TardaRecarga", { recarga: R.rondas(item.system.recarga) }), { pag: 47 });
}

/* ---------------- Mensajes ---------------- */

/** El director aplica solo el daño a los PNJ si el ajuste está activo. */
export async function alCrearMensaje(m) {
  if (game.user !== game.users.activeGM) return;
  const g = m.getFlag(ID, "golpe");
  if (!g || !game.settings.get(ID, "danoAutomatico")) return;
  const a = await fromUuid(g.uuid);
  if (a?.type !== "pnj") return;
  await encajar(a, Math.max(0, Number(g.n) || 0), g);
  return m.setFlag(ID, "usados", { ...(m.getFlag(ID, "usados") ?? {}), dano: true });
}
const marcarUsado = (m, accion) => m.setFlag(ID, "usados", { ...(m.getFlag(ID, "usados") ?? {}), [accion]: true });
/** Un jugador no puede tocar el mensaje de otro: el cliente del director apunta que el botón ya se usó. */
export function alRecibir({ mensaje, accion } = {}) { const m = game.messages.get(mensaje); if (m && game.user === game.users.activeGM && Object.hasOwn(ACCIONES, accion)) return marcarUsado(m, accion); }
export function prepararMensaje(m, html) {
  if (!m.flags?.[ID]) return;
  html.classList.add("hz-chat");
  const usados = m.getFlag(ID, "usados") ?? {};
  for (const b of html.querySelectorAll("[data-hz]")) {
    const accion = b.dataset.hz, d = JSON.parse(b.dataset.datos || "{}"), dueno = d.uuid ? fromUuidSync(d.uuid)?.isOwner : m.isOwner;
    if (b.dataset.para === "dj" && !game.user.isGM || b.dataset.para === "dueno" && !dueno) { b.remove(); continue; }
    if (usados[accion]) b.disabled = true;
    b.addEventListener("click", async ev => {
      ev.preventDefault(); if (b.disabled) return; b.disabled = true;
      let r;
      try { r = await ACCIONES[accion]?.(d, m, b); if (b.dataset.una && r) { if (m.isOwner) await marcarUsado(m, accion); else game.socket.emit(`system.${ID}`, { mensaje: m.id, accion }); } }
      catch (err) { console.error("Helvéczia |", err); ui.notifications.error(err.message); }
      finally { if (!b.dataset.una || !r) b.disabled = false; }
    });
  }
}
export { miPersonaje };
