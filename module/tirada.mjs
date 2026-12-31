/** Pruebas, ataques, pruebas de combate y botones de las tarjetas. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { modoActual, opcionesDeModo } from "./modos.mjs";
import { aviso, enMano, miPersonaje, nota, objetivo, objetivos, pintar, pregunta, tira } from "./tarjetas.mjs";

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
    partes = pj ? s.salvaciones[clave].partes : [["Salvación", s.salvaciones[clave]], ["Alta Virtud", s.tramo === "alta" ? 1 : 0], ["Estados", s.estadoMods.salvaciones], ["Moral", clave === "bravura" ? s.unidad.moral : 0]];
    if (pj && actor.estado("amargo") && clave === "bravura") extras.push(fuente("Alimento amargo, si es veneno", 2, false));
    if (pj && actor.estado("peonza") && clave === "agilidad") extras.push(fuente("Peonza, en vez de la CA", 2, false));
  } else if (tipo === "caracteristica") {
    titulo = C.CARACTERISTICAS[clave];
    partes = pj ? [[C.ABREV[clave], s.mods[clave]], ["Estados", s.estadoMods.habilidades]] : [["Bonificador de nivel", s.nivel.bono]];
  } else if (tipo === "iniciativa") { titulo = "Iniciativa"; partes = [["Iniciativa", s.iniciativa]]; }
  else { const h = actor.habilidad(clave, car); partes = h.partes; if (!h.entrenada && pj) titulo = `${clave}, sin entrenar`; car = h.car; }
  if (pj && (tipo === "habilidad" && car === "des" || tipo === "caracteristica" && clave === "des")) {
    if (s.carga.sobrecargado) extras.push(fuente("Sobrecargado: rapidez o precisión", -2));
    if (actor.estado("resaca")) extras.push(fuente("Brebaje cosaco", -2));
  }
  if (["salvacion", "iniciativa"].includes(tipo) && suerteLibre(actor)) extras.push(fuente("Suerte del viajero", 2, false, "suerte"));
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
  if (!actor?.isOwner) return void ui.notifications.warn("No controlas a este personaje.");
  if (tipo === "salvacion") await actor.destinoAciago();
  const p = partesDe(actor, tipo, clave, o.car), extras = [...p.extras, ...(o.extras ?? [])], titulo = o.titulo ?? p.titulo, s = actor.system;
  let v = { cd: String(o.cd ?? 12), mod: 0, modo: o.modo ?? modoActual(), puestas: extras.map((e, i) => (e.puesta ? i : -1)).filter(i => i >= 0), doble: "" };
  if (!o.rapido) {
    const judio = actor.esPJ && s.pueblo === "judio";
    const r = await pregunta({
      titulo: `${titulo}, ${actor.name}`, ok: "Tirar", icono: "fa-solid fa-dice-d20",
      contenido: await pintar("dialogo-prueba", { base: R.signo(suma(p.partes)), desglose: desglose(p.partes), extras: extras.map((e, i) => ({ ...e, i, v: R.signo(e.v) })), cds: o.contra ? null : { ...Object.fromEntries(Object.entries(C.CD).map(([k, t]) => [k, `${t} (${k})`])), enfrentada: "Enfrentada", 0: "Sin dificultad" }, cd: o.enfrentada ? "enfrentada" : v.cd, modos: opcionesDeModo(), modo: v.modo,
        dobles: judio && s.tramo === "alta" && s.aventura.david < 2 ? { "": "Una vez", mejor: `Dos veces, la mejor (suerte de David, ${2 - s.aventura.david})` } : judio && s.tramo === "baja" ? { "": "Una vez", peor: "Dos veces, la peor (infortunio de Lot)" } : null })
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
    resultado = g > 0 ? ["exito", `Gana ${actor.name} (${total} contra ${o.contra.total})`] : g < 0 ? ["fallo", `Gana ${o.contra.nombre} (${o.contra.total} contra ${total})`] : ["empate", `Empate (${total} contra ${o.contra.total}): hacen falta 5 puntos`];
  } else if (res.rotundo) resultado = ["critico", "Éxito rotundo"]; else if (res.grave) resultado = ["pifia", "Fallo grave"];
  else if (!cd) resultado = ["neutro", enfrentada ? "Prueba enfrentada" : res.grado ? `Llega a ${res.grado}` : "No llega a Normal"];
  else resultado = res.exito ? ["exito", res.grado !== C.CD[cd] && cd !== 24 ? `Éxito, llega a ${res.grado}` : "Éxito"] : ["fallo", "Fallo"];
  const mas = await o.tras?.(res) ?? {};
  const botones = [...(mas.botones ?? [])];
  if (enfrentada && !o.contra) botones.push({ accion: "responder", icono: "fa-solid fa-people-arrows", texto: "Responder", total, tipo, clave, nombre: actor.name });
  if (["salvacion", "iniciativa"].includes(tipo) && cd && res.exito === false && !res.grave && total + 2 >= cd && !usadas.some(e => e.clave === "suerte") && suerteLibre(actor)) botones.push({ accion: "suerte", icono: "fa-solid fa-clover", texto: "Suerte del viajero: +2 y pasa", para: "dueno", una: true, uuid: actor.uuid, total, cd });
  if (tipo === "habilidad" && clave === "Medicina" && res.exito !== false && R.medicina(res.grado)) botones.push({ accion: "curar", icono: "fa-solid fa-hand-holding-medical", texto: `Curar ${R.medicina(res.grado)} PG`, una: true, formula: R.medicina(res.grado), motivo: "Medicina" });
  await nota(actor, "tirada", { titulo, dado, descartado: dados.length > 1 ? dados[dados.indexOf(dado) === 0 ? 1 : 0] : null, total, desglose: desglose(partes), cd: cd ? `${C.CD[cd] ?? "CD"} ${cd}` : "", resultado, lineas: mas.lineas, botones, texto: mas.texto }, { prueba: { tipo, clave, total, dado } }, { rolls: [roll], modo: v.modo });
  return res;
}
ACCIONES.suerte = async d => { const a = await fromUuid(d.uuid); const max = await gastarSuerte(a); return aviso(a, "Suerte del viajero", `${d.total} + 2 = ${d.total + 2}: supera la dificultad ${d.cd}.`, { pag: 22, lineas: [`Usos esta aventura: ${a.system.aventura.suerte} de ${max}.`] }); };
ACCIONES.responder = async d => {
  const actor = enMano()[0];
  if (!actor) return void ui.notifications.warn("Selecciona la ficha de quien responde.");
  const contra = { total: d.total, nombre: d.nombre };
  if (d.tipo === "ataque") return maniobra(actor, { contra });
  let clave = d.clave;
  if (d.tipo === "habilidad") {
    const n = actor.esPJ ? [...new Set([...actor.items.filter(i => i.type === "habilidad").map(i => i.name), ...C.HABILIDADES.filter(h => actor.puedeSinEntrenar(h)).map(h => h.nombre)])] : [...new Set([...actor.system.habilidades.map(h => h.nombre), ...C.HABILIDADES.map(h => h.nombre)])];
    const r = await pregunta({ titulo: `Responder, ${actor.name}`, ok: "Seguir", contenido: `<label class="hz-campo"><span>Habilidad</span><select name="h">${n.map(x => `<option ${x === d.clave ? "selected" : ""}>${x}</option>`).join("")}</select></label>` });
    if (!r) return; clave = r.h;
  }
  return tirar(actor, d.tipo, clave, { contra });
};

/* ---------------- Curación y daño ---------------- */

/** Quién recibe una cura o un efecto: el que diga el botón, los marcados o, sin nadie marcado, uno mismo. */
export async function receptores(d) { const l = objetivos().map(t => t.actor); return d.uuid ? [await fromUuid(d.uuid)].filter(Boolean) : l.length ? l : enMano(); }
ACCIONES.curar = async d => {
  const a = await receptores(d);
  if (!a.length) return void ui.notifications.warn("Marca o selecciona a quien quieres curar.");
  let hecho;
  for (const x of a) hecho = await curar(x, d.formula, d.motivo, d.nivel) ?? hecho;
  return hecho;
};
export async function curar(actor, formula, motivo, nivel) {
  if (!actor.isOwner) return aviso(null, motivo ?? "Curación", `Para ${actor.name}: ${formula} PG.`, { botones: [{ accion: "curar", icono: "fa-solid fa-hand-holding-medical", texto: "Recibir la curación", para: "dueno", una: true, uuid: actor.uuid, formula, motivo, nivel }] });
  const r = await tira(formula, { nivel: nivel ?? actor.nivelLanzador });
  const v = await actor.cambiarPG(r.total);
  return aviso(actor, motivo ?? "Curación", `Recupera ${v.ahora - v.antes} PG (${v.ahora} de ${actor.system.pg.max}).`, { lineas: [`${r.formula} = ${r.total}`], rolls: [r] });
}
/** Aplica daño y avisa. Devuelve el resultado con el sobrante para el soldado (21). */
export async function encajar(actor, n, { noLetal = false, muerte = false, quien = "", barrer = false, critico = false } = {}) {
  let r;
  if (muerte) r = await actor.cambiarPG(-(Math.max(0, actor.system.pg.value) + 5));
  else { r = await actor.cambiarPG(-n, { noLetal }); if (noLetal && critico && !r.fuera) { await actor.toggleStatusEffect("inconsciente", { active: true }); r.fuera = true; } }
  const estado = r.muerto ? (actor.esPJ ? "Ha muerto." : "Cae.") : r.fuera ? "Queda inconsciente." : "";
  const botones = [{ accion: "deshacer", icono: "fa-solid fa-rotate-left", texto: "Deshacer", para: "dueno", una: true, uuid: actor.uuid, pg: r.antes }];
  if (r.muerto && actor.esPJ) botones.unshift({ accion: "ultimas", icono: "fa-solid fa-hourglass-half", texto: "¿Le queda algo de vida?", para: "dueno", una: true, uuid: actor.uuid });
  if (barrer && r.sobra > 0) botones.unshift({ accion: "sobrante", icono: "fa-solid fa-angles-right", texto: `Pasar ${r.sobra} al siguiente`, una: true, n: r.sobra, quien });
  await aviso(actor, muerte ? "Muerte instantánea" : noLetal ? "Daño no letal" : "Daño", muerte ? `${actor.name} muere en el acto.` : `${actor.name} pierde ${Math.max(0, r.antes - r.ahora)} PG. ${estado}`, { botones, flags: { oculto: true } });
  return r;
}
ACCIONES.dano = async d => {
  const l = d.uuid ? [await fromUuid(d.uuid)] : objetivos().length ? objetivos().map(t => t.actor) : (canvas.tokens?.controlled ?? []).map(t => t.actor);
  if (!l.filter(Boolean).length) return void ui.notifications.warn("Marca o selecciona a quien recibe el daño.");
  for (const a of l) if (a) await golpe({ ...d, uuid: a.uuid }, d.quien);
  return true;
};
ACCIONES.deshacer = async d => { const a = await fromUuid(d.uuid); await a.update({ "system.pg.value": d.pg }); for (const e of ["dead", "inconsciente"]) await a.toggleStatusEffect(e, { active: false }); return a.cambiarPG(0); };
ACCIONES.sobrante = async d => { const t = objetivo(); if (!t) return void ui.notifications.warn("Marca al siguiente enemigo."); return golpe({ uuid: t.uuid, n: d.n, barrer: true, quien: d.quien }, d.quien); };
/** Regla opcional de las heridas mortales (30). */
ACCIONES.ultimas = async d => {
  const a = await fromUuid(d.uuid), seis = await tira("1d6");
  if (seis.total === 1) { const h = await tira("1d6"); return aviso(a, "Aún respira", `Le quedan ${h.total} horas de vida.`, { pag: 30, lineas: ["1/6: ha salido un 1."] }); }
  const r = await tirar(a, "salvacion", "bravura", { cd: 18, titulo: "Aferrarse a la vida", tras: async x => (x.exito ? { lineas: [`Vivirá ${(await tira("1d6")).total} días: tiempo para la extremaunción y el testamento.`] } : { lineas: ["Una prueba Difícil de Medicina o de Tentación también le daría 1d6 días."] }) });
  return r;
};
/** Daño a otro: si es un PNJ, lo aplica el director; si es un personaje, lo decide su jugador. */
async function golpe(g, quien) {
  const a = await fromUuid(g.uuid);
  if (a.isOwner) return encajar(a, g.n, { ...g, quien });
  return aviso(null, "Daño", `${a.name} recibe ${g.n} de daño.`, { flags: { golpe: { ...g, quien } }, botones: [{ accion: "dano", icono: "fa-solid fa-droplet", texto: "Aplicar", para: "dueno", una: true, ...g }] });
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
  if (!actor?.isOwner) return void ui.notifications.warn("No controlas a este personaje.");
  const w = describir(actor, x), s = actor.system, pj = actor.esPJ, blanco = objetivo();
  if (w.item && w.recarga && !w.cargada) return void ui.notifications.warn(`${w.nombre}: hay que recargar.`);
  const mun = pj && w.municion ? actor.items.find(i => i.type === "equipo" && i.system.municion === w.municion && i.system.cantidad > 0) : null;
  if (pj && w.municion && !mun) return void ui.notifications.warn(`No queda munición para ${w.nombre}.`);
  const ficha = actor.getActiveTokens?.()[0], dist = blanco ? medir(ficha, blanco.token) : null;
  const est = k => blanco?.actor.statuses.has(k), yo = k => actor.statuses.has(k);
  const poder = /fuego/.test(w.grupo) || ["virote"].includes(w.municion);
  const maestra = pj && s.especialidad === "maestro" && s.niveles.guerrero ? R.maestria([s.maestria.a, s.niveles.guerrero >= 3 && s.maestria.b, s.niveles.guerrero >= 5 && s.maestria.c].filter(g => g === w.grupo).length, s.maestria.eleccion) : { dano: 0, ataque: 0 };
  const base2 = pj ? s.ataque.base + w.magia : 0;
  const golpes = pj ? { 1: "Ataque normal", ...(base2 >= 6 ? { 2: `Segundo ataque (${R.signo(base2 - 5)} de base)` } : {}), ...(s.especialidad === "husar" && yo("montado") ? { h: "Ataque extra de húsar (+1 de base)" } : {}) } : null;
  const extras = [
    fuente("Baja Virtud", 1, s.tramo === "baja"), fuente("A la carga", 2, yo("cargando")), fuente("Oculto, por sorpresa", 2, false), fuente("Muy oculto, por sorpresa", 4, false),
    ...(w.distancia ? [fuente("Fuera de alcance", -2, dist !== null && !!w.alcance && dist > w.alcance), fuente("Disparo rápido, sin recarga completa", -2, false)] : []),
    ...(pj && s.especialidad === "francotirador" && s.niveles.guerrero && w.distancia ? [fuente("Francotirador (en vez de recargar antes)", 2, true, "puntería")] : []),
    fuente("Arma deteriorada", -1, false)
  ].filter(e => e.label !== "Baja Virtud" || e.puesta);
  const furt = pj && s.aptitudes.has("furtivo") ? R.furtivo(s.niveles.vagabundo) : 0;
  let v = { mod: 0, modDano: 0, golpe: "1", modo: modoActual(), puestas: extras.map((e, i) => (e.puesta ? i : -1)).filter(i => i >= 0), dos: w.manos !== "1", noLetal: w.noLetal, furtivo: furt > 0 && !!est("sorprendido"), arrojar: !!w.arrojadiza && dist !== null && dist > 2, preparada: false, ca: "" };
  if (!o.rapido) {
    const r = await pregunta({ titulo: `${o.titulo ?? w.nombre}, ${actor.name}`, ok: "Atacar", icono: "fa-solid fa-hand-fist", ancho: 460, contenido: await pintar("dialogo-ataque", {
      w, bono: R.signo(pj ? (w.distancia ? s.ataque.dist : s.ataque.cc) + w.magia + s.estadoMods.ataque + s.ajustes.ataque + maestra.ataque : suma(w.partes)), blanco: blanco?.nombre, dist, extras: extras.map((e, i) => ({ ...e, i, v: R.signo(e.v) })), golpes: golpes && Object.keys(golpes).length > 1 ? golpes : null, modos: opcionesDeModo(), modo: v.modo, furt, furtivo: v.furtivo, manos12: w.manos === "12", arrojar: v.arrojar, noLetal: v.noLetal, preparada: w.contraCarga, gm: game.user.isGM, ca: blanco ? caDe(blanco.actor, { toque: o.toque, perforante: w.perforante, cc: !w.distancia }) : null,
      dano: w.dano || "sin daño propio", municion: mun ? `${mun.name}: ${mun.system.cantidad}` : "" }) });
    if (!r) return null;
    v = { mod: Number(r.mod) || 0, modDano: Number(r.modDano) || 0, golpe: r.golpe ?? "1", modo: r.modo ?? v.modo, puestas: [].concat(r.extra ?? []).map(Number), dos: w.manos === "2" || !!r.dos, noLetal: !!r.noLetal, furtivo: !!r.furtivo, arrojar: !!r.arrojar, preparada: !!r.preparada, ca: r.ca ?? "" };
  }
  const lejos = w.distancia || v.arrojar, usadas = v.puestas.map(i => extras[i]).filter(Boolean), mods = pj ? s.mods : {};
  const duel = pj && s.especialidad === "duelista" && s.niveles.guerrero;
  const partes = (pj ? [
    ["Base", v.golpe === "h" ? 1 : v.golpe === "2" ? base2 - 5 : base2], lejos || duel && mods.des > mods.fue ? ["DES", mods.des] : ["FUE", mods.fue], [C.PUEBLOS[s.pueblo]?.label, !lejos ? C.PUEBLOS[s.pueblo]?.mods.cc ?? 0 : 0],
    ["Pasado a CA", duel ? -s.guardia : 0], ["Maestría", maestra.ataque], ["Estados", s.estadoMods.ataque], ["Ajuste", s.ajustes.ataque], ["No letal con arma inadecuada", v.noLetal && !w.noLetal && !w.puedeNoLetal ? -2 : 0]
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
    lineas.push(`Confirmar crítico: ${c.total} ${R.signo(bono)} = ${c.total + bono}${ok === null ? " (compáralo con la CA)" : ok ? "" : ", no llega"}.`);
    if (ok !== false && c.total === 20) { const m = await tira("1d20"); rolls.push(m); const k = R.acierta(m.total, m.total + bono, ca); lineas.push(`Muerte instantánea: ${m.total} ${R.signo(bono)} = ${m.total + bono}${k ? "" : k === null ? " (compáralo con la CA)" : ", se salva"}.`); muerte = k === true; }
  }
  if (dado === 1) { clase = "pifia"; texto = "Pifia"; lineas.push(w.falla ? `El arma ${(await tira("1d2")).total === 1 ? "se encasquilla: hay que limpiarla" : "explota: 1d6+ de daño a quien la usa"}, o la bala da a un compañero. El director decide.` : "Queda expuesto, pierde pie u otra desventaja, a juicio del director."); }
  else if (muerte) { clase = "critico"; texto = "Muerte instantánea"; } else if (critico) { clase = "critico"; texto = `Crítico ×${mult}`; }
  else { clase = da === null ? "neutro" : da ? "exito" : "fallo"; texto = da === null ? `Da a CA ${total}` : da ? "Impacto" : "Falla"; }

  const botones = [], flags = {};
  let dano = null;
  if (da !== false && w.dano) {
    const fz = pj && !w.distancia ? R.fuerzaDano(mods.fue, v.dos && !v.arrojar) : 0;
    const planos = [["FUE", fz], ["Arma mágica", w.magia], ["Maestría", maestra.dano], ["Checo", pj && s.pueblo === "checo" && poder && (s.niveles.guerrero || s.niveles.vagabundo) ? 2 : 0], ["Estados", s.estadoMods.dano], ["Otros", v.modDano]].filter(([, n]) => n);
    const formula = [R.explosivo(w.dano), ...(v.furtivo && furt ? [`${furt}d6`] : [])].join(" + ") + planos.map(([, n]) => ` ${n < 0 ? "-" : "+"} ${Math.abs(n)}`).join("");
    const r = await tira(formula); rolls.push(r);
    const veces = mult * (v.preparada ? 2 : 1) * (pj ? 1 : s.unidad.hombres);
    dano = { n: Math.max(0, r.total) * veces, formula, detalle: [desglose(planos), v.furtivo ? "ataque furtivo" : "", veces > 1 ? `${r.total} × ${veces}` : ""].filter(Boolean).join(", "), noLetal: v.noLetal };
    if (w.perforante) lineas.push("Perforante: ignora la armadura.");
    if (w.nota) lineas.push(`Además: ${w.nota}.`);
    if (w.area) lineas.push("Puede dañar a varios objetivos cercanos.");
    const barrer = pj && s.especialidad === "soldado" && s.niveles.guerrero > 0;
    const g = { n: dano.n, noLetal: v.noLetal, muerte, barrer, critico, quien: actor.name };
    if (blanco && da) { flags.golpe = { ...g, uuid: blanco.uuid }; botones.push({ accion: "dano", icono: "fa-solid fa-droplet", texto: `Aplicar a ${blanco.nombre}`, para: "dueno", una: true, uuid: blanco.uuid, ...g }); }
    else botones.push({ accion: "dano", icono: "fa-solid fa-droplet", texto: "Aplicar a los marcados", ...g });
  } else if (da && w.nota) lineas.push(`Efecto: ${w.nota}.`);
  const veneno = !pj && da !== false && /veneno/.test(w.nota) && R.venenoDe(s.especial);
  if (veneno) botones.push(botonVeneno(veneno, da ? blanco?.uuid : undefined));
  if (blanco && w.distancia && est("evitafuego") && da) botones.push({ accion: "esquivar", icono: "fa-solid fa-person-running", texto: "Evitar el fuego (Agilidad)", para: "dueno", uuid: blanco.uuid });
  if (w.item) {
    if (w.recarga) await w.item.update({ "system.cargada": false });
    if (w.consumible) await w.item.update({ "system.cantidad": Math.max(0, w.item.system.cantidad - 1), "system.cargada": true });
    if (mun) await mun.update({ "system.cantidad": mun.system.cantidad - 1 });
    if (w.recarga && !w.consumible) { const rapido = s.especialidad === "francotirador" && !usadas.some(e => e.clave === "puntería"); lineas.push(`Recargar: ${R.rondas(R.recarga(w.recarga, rapido))}.`); }
  } else if (w.recarga) lineas.push(`Recargar: ${R.rondas(w.recarga)}.`);
  const enseñaCA = ca !== null && (game.user.isGM || blanco?.actor.isOwner);
  await nota(actor, "tirada", { titulo: o.titulo ?? w.nombre, sub: blanco ? `contra ${blanco.nombre}` : "", dado, total, desglose: desglose(partes), cd: enseñaCA ? `CA ${ca}` : "", resultado: [clase, texto], dano, lineas, botones, ataque: true }, flags, { rolls, modo: v.modo });
  return { dado, total, da, dano, muerte, critico };
}
ACCIONES.esquivar = async d => { const a = await fromUuid(d.uuid), n = a.getFlag(ID, "esquivas") ?? 0; return tirar(a, "salvacion", "agilidad", { cd: n ? 18 : 12, titulo: "Evitar el fuego", tras: async r => { await a.setFlag(ID, "esquivas", n + 1); return { lineas: [r.exito ? "El disparo no le da. Los siguientes en esta ronda son Difíciles." : "El disparo le da."] }; } }); };

const botonVeneno = (v, uuid) => ({ accion: "veneno", icono: "fa-solid fa-skull-crossbones", texto: `Veneno: Bravura ${C.CD[v.cd]}`, para: "dueno", uuid, ...v });
/** Salvación contra veneno: el efecto primario ahora y el secundario, poco después, con otra salvación (111, 147). */
ACCIONES.veneno = async d => {
  const l = d.uuid ? [await fromUuid(d.uuid)] : enMano();
  if (!l.length) return void ui.notifications.warn("Selecciona a quien ha sido envenenado.");
  for (const a of l) await tirar(a, "salvacion", "bravura", { cd: d.cd, titulo: d.luego ? "Contra el veneno" : "Efecto secundario del veneno", tras: async r => {
    const lineas = [], botones = d.luego ? [{ ...botonVeneno({ cd: d.cd, ahora: d.luego }, a.uuid), texto: "Efecto secundario, poco después" }] : [];
    if (r.exito) return { lineas: ["Evita el efecto."], botones };
    const [, dados, que] = d.ahora.match(/^(\d+d\d+) (\S+)/) ?? [], car = Object.keys(C.CARACTERISTICAS).find(k => C.CARACTERISTICAS[k] === que);
    if (!dados) lineas.push(`Sufre: ${d.ahora}.`);
    else {
      const n = (await tira(dados)).total;
      if (que === "PG") botones.unshift({ accion: "dano", icono: "fa-solid fa-droplet", texto: `Aplicar ${n} de daño`, para: "dueno", una: true, uuid: a.uuid, n });
      else if (car && a.esPJ) await a.update({ [`system.caracteristicas.${car}.perdida`]: a.system.caracteristicas[car].perdida + n });
      lineas.push(que === "PG" ? `El veneno causa ${dados} = ${n}.` : `Pierde ${n} de ${que}.`);
    }
    return { lineas, botones };
  } });
};
export const avisoVeneno = (actor, v) => aviso(actor, `Veneno: ${actor.name}`, `Efecto primario: ${v.ahora}. Secundario: ${v.luego}.`, { pag: 111, botones: [botonVeneno(v)] });

/** Prueba de combate (46): ataques enfrentados, gana quien saca 5 más. */
export async function maniobra(actor, { contra, rapido } = {}) {
  const s = actor.system, pj = actor.esPJ;
  const arma = pj ? actor.items.filter(i => i.type === "arma" && i.system.puesta && i.system.lugar === "equipado" && !i.system.distancia).sort((a, b) => b.system.pc - a.system.pc)[0] : null;
  const mejor = pj ? 0 : Math.max(s.nivel.base + s.nivel.bono, ...s.ataques.map(a => a.bono));
  const partes = (pj ? [["Ataque", s.ataque.cc], ["Baja Virtud", s.ataque.virtud], ["Duelista", s.especialidad === "duelista" && s.niveles.guerrero ? 2 : 0], [arma?.name, arma?.system.pc ?? 0], ["Estados", s.estadoMods.ataque]] : [["Ataque", mejor], ["Baja Virtud", s.tramo === "baja" ? 1 : 0], ["Estados", s.estadoMods.ataque]]).filter(([, v]) => v);
  let v = { mod: 0, texto: "" };
  if (!rapido) {
    const r = await pregunta({ titulo: `Prueba de combate, ${actor.name}`, ok: "Tirar", icono: "fa-solid fa-hand-fist", contenido: `<p>1d20 ${R.signo(suma(partes))} (${desglose(partes) || "sin modificadores"}). Hay que superar al rival por 5 o más.</p>${contra ? "" : `<label class="hz-campo"><span>Qué intenta</span><input type="text" name="texto" placeholder="Desarmar, derribar, agarrar..."></label>`}<label class="hz-campo"><span>Otros modificadores</span><input type="number" name="mod" value="0"></label>` });
    if (!r) return null; v = { mod: Number(r.mod) || 0, texto: r.texto ?? "" };
  }
  if (v.mod) partes.push(["Otros", v.mod]);
  const roll = await tira("1d20"), total = roll.total + suma(partes);
  const g = contra ? R.enfrentada(total, contra.total) : null;
  const resultado = !contra ? ["neutro", "Que responda el rival"] : g > 0 ? ["exito", `Gana ${actor.name} (${total} contra ${contra.total})`] : g < 0 ? ["fallo", `Gana ${contra.nombre} (${contra.total} contra ${total})`] : ["empate", `Empate (${total} contra ${contra.total})`];
  await nota(actor, "tirada", { titulo: "Prueba de combate", sub: v.texto, dado: roll.total, total, desglose: desglose(partes), resultado, botones: contra ? [] : [{ accion: "responder", icono: "fa-solid fa-hand-fist", texto: "Responder", total, tipo: "ataque", clave: "", nombre: actor.name }] }, {}, { rolls: [roll] });
  return { total, gana: g };
}

export async function recargar(actor, item) {
  await item.update({ "system.cargada": true });
  const rapido = actor.system.especialidad === "francotirador" && actor.system.niveles.guerrero > 0;
  return aviso(actor, `Recarga: ${item.name}`, rapido ? `Tarda ${R.rondas(item.system.recarga)}, o ${R.rondas(R.recarga(item.system.recarga, true))} si renuncia al +2 de puntería.` : `Tarda ${R.rondas(item.system.recarga)}.`, { pag: 47 });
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
