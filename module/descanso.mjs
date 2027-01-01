/** Descanso, sacramentos, nueva aventura y subida de nivel. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { recuperarExtras } from "./magia.mjs";
import { itemEstado } from "./objetos.mjs";
import { ACCIONES } from "./tirada.mjs";
import { aprender } from "./aprender.mjs";
import { aviso, campo, casilla, opciones, pregunta, tira } from "./tarjetas.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

/** Dormir recupera 1 PG por nivel y día, y 1 punto de característica al día (17, 30). */
const formaDescanso = extra => `
    ${campo(tr("helveczia.UI.DiasDeDescanso"), `<input type="number" name="dias" min="0" value="1">`)}<p class="hz-secundario">${tr("helveczia.UI.Con0DiasSonUnasHoras")}</p>
    ${casilla("placer", tr("helveczia.UI.ComidaCopiosaBanoCalienteUOtro"))}${casilla("semana", tr("helveczia.UI.PasaUnaSemanaIntentaRecuperarLos"))}${extra}`;
/** Descansa toda la compañía con un solo diálogo. */
export async function descansarTodos(l) {
  if (!l.length) return void ui.notifications.warn(tr("helveczia.UI.NoHayPersonajesDeJugadores"));
  const v = await pregunta({ titulo: tr("helveczia.UI.DescansaLaCompania"), ok: "Descansar", icono: "fa-solid fa-bed", contenido: formaDescanso(l.some(a => a.system.niveles.clerigo) ? casilla("misa", tr("helveczia.UI.MisaDelDomingoSeRenuevaEl")) : "") });
  if (!v) return null;
  for (const a of l) await descansar(a, v);
  return true;
}
export async function descansar(actor, datos) {
  const s = actor.system, noble = s.niveles.clerigo > 0;
  const v = datos ?? await pregunta({ titulo: tr("helveczia.UI.DescansarName", { name: actor.name }), ok: "Descansar", icono: "fa-solid fa-bed", contenido: formaDescanso(`${noble ? casilla("misa", tr("helveczia.UI.MisaDelDomingoSeRenuevaEl")) : ""}${s.pueblo === "cosaco" ? casilla("licor", tr("helveczia.UI.SeBebeUnaBotellaDeLicor")) + casilla("vodka", tr("helveczia.UI.ChampanOVodka3ABravura")) : ""}`) });
  if (!v) return null;
  const dias = Math.max(0, Number(v.dias) || 0), lineas = [], cambios = {};
  const placer = v.placer ? (await tira("1d3")).total : 0, leve = s.pg.noLetal, cura = leve + dias * s.nivel + placer;
  for (const [k, c] of Object.entries(s.caracteristicas)) if (c.perdida && dias) { cambios[`system.caracteristicas.${k}.perdida`] = Math.max(0, c.perdida - dias); lineas.push(`${C.CARACTERISTICAS[k]}: recupera ${Math.min(dias, c.perdida)}.`); }
  if (v.misa && noble) { for (const n of [1, 2, 3]) cambios[`system.sanar.${n}`] = 0; lineas.push(tr("helveczia.UI.SeRenuevaSuPoderDeSanar")); }
  if (Object.keys(cambios).length) await actor.update(cambios);
  if (cura) { const r = await actor.cambiarPG(cura); lineas.unshift(tr("helveczia.UI.RecuperaAntesPgAhoraDeMax", { antes: r.ahora - r.antes, ahora: r.ahora, max: actor.system.pg.max, p: leve ? tr("helveczia.UI.AntesEranDeDanoNoLetal", { antes: Math.min(leve, r.ahora - r.antes) }) : "" })); }
  if (v.vodka || v.licor) await actor.createEmbeddedDocuments("Item", [itemEstado(v.vodka ? "vodka" : "licor")]);
  await aviso(actor, dias ? tr("helveczia.UI.DescansaDiasP", { dias, p: dias === 1 ? tr("helveczia.UI.Dia") : tr("helveczia.UI.Dias") }) : tr("helveczia.UI.UnasHorasDeDescanso"), "", { lineas, pag: 30 });
  if (v.semana) await recuperarExtras(actor);
  return true;
}

const SACRAMENTOS = {
  confesion: ["Confesión y comunión", "1d3+1", true, false], exhaustiva: ["Confesión exhaustiva", "1d3+2", true, true], indulgencia: ["Indulgencia (unos 2d6+3 tá)", "1d3+2", false, false], extremauncion: ["Arrepentimiento y extremaunción", "6", false, true],
  sabbat: ["Sabbat", "1d3+1", true, false], semanal: ["Confesión semanal calvinista", "1d3", true, false], eucaristia: ["Eucaristía calvinista", "1d3+2", true, false]
};
/** Obras, pecados y sacramentos (39-42). */
export async function virtud(actor, que) {
  const s = actor.system;
  if (que === "sacramento") {
    const ops = s.fe === "judio" ? ["sabbat"] : s.fe === "calvinista" ? ["semanal", "eucaristia", "extremauncion"] : ["confesion", "exhaustiva", "indulgencia", "extremauncion"];
    const v = await pregunta({ titulo: tr("helveczia.UI.SacramentosName", { name: actor.name }), ok: "Recibirlo", icono: "fa-solid fa-church", contenido: campo(tr("helveczia.UI.Cual"), `<select name="k">${opciones(Object.fromEntries(ops.map(k => [k, `${SACRAMENTOS[k][0]}: +${SACRAMENTOS[k][1]}`])), ops[0])}</select>`) });
    if (!v) return null;
    const [t, f, confesion, exhaustiva] = SACRAMENTOS[v.k], r = await tira(f), italiano = confesion && s.pueblo === "italiano" ? 1 : 0;
    const x = await actor.cambiarVirtud({ puntos: r.total + italiano, confesion, exhaustiva }, t);
    return aviso(actor, t, tr("helveczia.UI.VirtudVirtudCambio", { virtud: x.virtud, cambio: R.signo(x.cambio) }), { lineas: [`${f} = ${r.total}${italiano ? tr("helveczia.UI.Y1MasPorItaliano") : ""}`, x.nota].filter(Boolean), pag: 41 });
  }
  const signo = que === "virtud" ? 1 : -1, lista = C.ACTOS[que];
  const v = await pregunta({ titulo: que === "virtud" ? tr("helveczia.UI.ObraVirtuosa") : tr("helveczia.UI.Pecado"), ok: "Anotar", icono: que === "virtud" ? "fa-solid fa-dove" : "fa-solid fa-fire", contenido: `
    ${campo(tr("helveczia.UI.EjemplosDelManual"), `<select name="e"><option value="">${tr("helveczia.UI.Otro")}</option>${Object.entries(lista).map(([n, l]) => `<optgroup label="${n} ${n === "1" ? "punto" : "puntos"}">${l.map(t => `<option value="${n}|${t}">${t}</option>`).join("")}</optgroup>`).join("")}</select>`)}
    ${campo(tr("helveczia.UI.OEscribelo"), `<input type="text" name="t">`)}${campo(tr("helveczia.UI.PuntosSiEsOtro"), `<select name="n">${opciones({ 1: "1", 2: "2", 3: "3", 6: "6" }, 1)}</select>`)}
    ${que === "pecado" && s.niveles.clerigo ? casilla("voto", tr("helveczia.UI.RompeSusVotosDeClerigo1")) : ""}` });
  if (!v) return null;
  const [n, t] = v.e ? v.e.split("|") : [v.n, v.t || (que === "virtud" ? tr("helveczia.UI.ObraVirtuosa") : "Pecado")];
  const x = await actor.cambiarVirtud({ puntos: signo * Number(n), voto: !!v.voto }, v.t || t);
  return aviso(actor, v.t || t, tr("helveczia.UI.VirtudVirtudCambioP", { virtud: x.virtud, cambio: R.signo(x.cambio), p: R.TRAMOS[R.tramoVirtud(x.virtud)].toLowerCase() }), { lineas: [x.nota].filter(Boolean), pag: 40 });
}

export const nuevaAventura = actor => actor.update({ "system.aventura": { suerteMax: null, suerte: 0, david: 0, biblia: 0, exorcismo: 0, aciaga: "" } });

/** Subir de nivel (20-21, 37). */
export async function subirNivel(actor) {
  const s = actor.system;
  if (s.nivel >= 6) return void ui.notifications.warn(tr("helveczia.UI.NadiePasaDelNivel6"));
  const nuevo = s.nivel + 1, faltan = (s.pxSiguiente ?? 0) - s.px;
  const clases = Object.entries(C.CLASES).filter(([k]) => !(k === "clerigo" && s.niveles.estudiante || k === "estudiante" && s.niveles.clerigo));
  const v = await pregunta({ titulo: tr("helveczia.UI.SubirANivelNuevoName", { nuevo, name: actor.name }), ok: "Subir", icono: "fa-solid fa-stairs", contenido: `
    ${faltan > 0 ? `<p class="hz-aviso">${tr("helveczia.UI.LeFaltanFaltanPxParaEl", { faltan, nuevo })}</p>` : ""}
    ${campo(tr("helveczia.UI.NivelEn"), `<select name="clase">${opciones(Object.fromEntries(clases.map(([k, c]) => [k, c.label])), s.clase)}</select>`)}
    ${[4, 6].includes(nuevo) ? campo(tr("helveczia.UI.N1AUnaCaracteristicaMaximo18"), `<select name="car">${opciones(Object.fromEntries(Object.entries(s.caracteristicas).filter(([, c]) => c.value < 18).map(([k, c]) => [k, `${C.CARACTERISTICAS[k]} (${c.value})`])), "")}</select>`) : ""}` });
  if (!v) return null;
  const guerrero = v.clase === "guerrero", dg = guerrero && s.especialidad === "campeon" ? 12 : C.CLASES[v.clase].dg, r = await tira(`1d${dg}`), n = s.niveles[v.clase] + 1;
  const antes = s.pg.max, cambios = { [`system.niveles.${v.clase}`]: n, "system.pg.dados": s.pg.dados + r.total };
  if (v.car) cambios[`system.caracteristicas.${v.car}.value`] = s.caracteristicas[v.car].value + 1;
  await actor.update(cambios);
  await actor.update({ "system.pg.value": actor.system.pg.value + Math.max(0, actor.system.pg.max - antes) });
  const elegir = (que, texto) => botones.push({ accion: "aprender", icono: "fa-solid fa-graduation-cap", texto, para: "dueno", una: true, uuid: actor.uuid, que });
  const botones = [], lineas = [tr("helveczia.UI.DadoDePg1dDgTotal", { dg, total: r.total, max: actor.system.pg.max })];
  if (n === 1) lineas.push(guerrero ? tr("helveczia.UI.EligeUnaEspecializacionDeGuerrero") : v.clase === "vagabundo" ? tr("helveczia.UI.EligeDosEspecializacionesDeVagabundo") : v.clase === "estudiante" ? tr("helveczia.UI.GanaDosCienciasAlAzarY") : tr("helveczia.UI.YaPuedeAprenderConjurosEnLugares"));
  if (n === 1 && guerrero && !s.especialidad) elegir("especialidad", tr("helveczia.UI.ElegirEspecializacion"));
  if (n === 1 && v.clase === "vagabundo") { elegir("aptitudes", tr("helveczia.UI.ElegirDosEspecializaciones")); }
  if (guerrero && [3, 5].includes(n)) { lineas.push(tr("helveczia.UI.AprendeUnaHabilidadMas")); elegir("habilidad", tr("helveczia.UI.AprenderUnaHabilidad")); }
  if (guerrero && s.especialidad === "maestro" && [3, 5].includes(n)) { lineas.push(tr("helveczia.UI.EligeOtroTipoDeArmaPredilecta")); elegir("maestria", tr("helveczia.UI.ElegirArmaPredilecta")); }
  if (v.clase === "vagabundo" && n === 5) { lineas.push(tr("helveczia.UI.EligeUnaTerceraEspecializacionDeVagabund")); elegir("aptitud", tr("helveczia.UI.ElegirEspecializacion")); }
  if (["clerigo", "estudiante"].includes(v.clase)) lineas.push(tr("helveczia.UI.MemorizaPConjuros", { p: C.CONJUROS_NIVEL[n].filter(Boolean).join("/") }));
  const doctor = s.pueblo === "checo" ? 4 : 6;
  if (["clerigo", "estudiante"].includes(v.clase) && n === doctor) lineas.push(tr("helveczia.UI.PuedeObtenerUnDoctorado6Puntos"));
  if (s.pueblo === "aleman" && nuevo === 4) lineas.push(tr("helveczia.UI.SeConvierteEnMaestroDeSu"));
  return aviso(actor, tr("helveczia.UI.NivelNuevo", { nuevo }), `${C.CLASES[v.clase].label} ${n}.`, { lineas, botones, pag: 37, rolls: [r] });
}

ACCIONES.aprender = async d => { const a = await fromUuid(d.uuid); if (d.que !== "aptitudes") return aprender(a, d.que); return await aprender(a, "aptitud") && await aprender(a, "aptitud") || undefined; };

registraDatos({ SACRAMENTOS });
