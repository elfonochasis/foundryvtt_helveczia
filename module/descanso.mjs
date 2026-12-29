/** Descanso, sacramentos, nueva aventura y subida de nivel. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { recuperarExtras } from "./magia.mjs";
import { itemEstado } from "./objetos.mjs";
import { aviso, campo, casilla, opciones, pregunta, tira } from "./tarjetas.mjs";

/** Dormir recupera 1 PG por nivel y día, y 1 punto de característica al día (17, 30). */
export async function descansar(actor) {
  const s = actor.system, noble = s.niveles.clerigo > 0;
  const v = await pregunta({ titulo: `Descansar, ${actor.name}`, ok: "Descansar", icono: "fa-solid fa-bed", contenido: `
    ${campo("Días de descanso", `<input type="number" name="dias" min="0" value="1">`)}
    ${casilla("placer", "Comida copiosa, baño caliente u otro placer: 1d3 PG")}${casilla("semana", "Pasa una semana: intenta recuperar los conjuros extra")}${noble ? casilla("misa", "Misa del domingo: se renueva el poder de sanar") : ""}${s.pueblo === "cosaco" ? casilla("licor", "Se bebe una botella de licor: +2 a Bravura") + casilla("vodka", "Champán o vodka: +3 a Bravura") : ""}` });
  if (!v) return null;
  const dias = Math.max(0, Number(v.dias) || 0), lineas = [], cambios = {};
  const placer = v.placer ? (await tira("1d3")).total : 0, cura = dias * s.nivel + placer;
  for (const [k, c] of Object.entries(s.caracteristicas)) if (c.perdida && dias) { cambios[`system.caracteristicas.${k}.perdida`] = Math.max(0, c.perdida - dias); lineas.push(`${C.CARACTERISTICAS[k]}: recupera ${Math.min(dias, c.perdida)}.`); }
  if (v.misa) { for (const n of [1, 2, 3]) cambios[`system.sanar.${n}`] = 0; lineas.push("Se renueva su poder de sanar."); }
  if (Object.keys(cambios).length) await actor.update(cambios);
  if (cura) { const r = await actor.cambiarPG(cura); lineas.unshift(`Recupera ${r.ahora - r.antes} PG (${r.ahora} de ${actor.system.pg.max}).`); }
  if (v.vodka || v.licor) await actor.createEmbeddedDocuments("Item", [itemEstado(v.vodka ? "vodka" : "licor")]);
  await aviso(actor, dias ? `Descansa ${dias} ${dias === 1 ? "día" : "días"}` : "Un respiro", "", { lineas, pag: 30 });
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
    const v = await pregunta({ titulo: `Sacramentos, ${actor.name}`, ok: "Recibirlo", icono: "fa-solid fa-church", contenido: campo("Cuál", `<select name="k">${opciones(Object.fromEntries(ops.map(k => [k, `${SACRAMENTOS[k][0]}: +${SACRAMENTOS[k][1]}`])), ops[0])}</select>`) });
    if (!v) return null;
    const [t, f, confesion, exhaustiva] = SACRAMENTOS[v.k], r = await tira(f), italiano = confesion && s.pueblo === "italiano" ? 1 : 0;
    const x = await actor.cambiarVirtud({ puntos: r.total + italiano, confesion, exhaustiva }, t);
    return aviso(actor, t, `Virtud ${x.virtud} (${R.signo(x.cambio)}).`, { lineas: [`${f} = ${r.total}${italiano ? ", y 1 más por italiano" : ""}`, x.nota].filter(Boolean), pag: 41 });
  }
  const signo = que === "virtud" ? 1 : -1, lista = C.ACTOS[que];
  const v = await pregunta({ titulo: que === "virtud" ? "Obra virtuosa" : "Pecado", ok: "Anotar", icono: que === "virtud" ? "fa-solid fa-dove" : "fa-solid fa-fire", contenido: `
    ${campo("Ejemplos del manual", `<select name="e"><option value="">Otro</option>${Object.entries(lista).map(([n, l]) => `<optgroup label="${n} ${n === "1" ? "punto" : "puntos"}">${l.map(t => `<option value="${n}|${t}">${t}</option>`).join("")}</optgroup>`).join("")}</select>`)}
    ${campo("O escríbelo", `<input type="text" name="t">`)}${campo("Puntos, si es otro", `<select name="n">${opciones({ 1: "1", 2: "2", 3: "3", 6: "6" }, 1)}</select>`)}
    ${que === "pecado" && s.niveles.clerigo ? casilla("voto", "Rompe sus votos de clérigo: 1 punto más") : ""}` });
  if (!v) return null;
  const [n, t] = v.e ? v.e.split("|") : [v.n, v.t || (que === "virtud" ? "Obra virtuosa" : "Pecado")];
  const x = await actor.cambiarVirtud({ puntos: signo * Number(n), voto: !!v.voto }, v.t || t);
  return aviso(actor, v.t || t, `Virtud ${x.virtud} (${R.signo(x.cambio)}): ${R.TRAMOS[R.tramoVirtud(x.virtud)].toLowerCase()}.`, { lineas: [x.nota].filter(Boolean), pag: 40 });
}

export const nuevaAventura = actor => actor.update({ "system.aventura": { suerteMax: null, suerte: 0, david: 0, biblia: 0, exorcismo: 0, aciaga: "" } });

/** Subir de nivel (20-21, 37). */
export async function subirNivel(actor) {
  const s = actor.system;
  if (s.nivel >= 6) return ui.notifications.warn("Nadie pasa del nivel 6.");
  const nuevo = s.nivel + 1, faltan = (s.pxSiguiente ?? 0) - s.px;
  const clases = Object.entries(C.CLASES).filter(([k]) => !(k === "clerigo" && s.niveles.estudiante || k === "estudiante" && s.niveles.clerigo));
  const v = await pregunta({ titulo: `Subir a nivel ${nuevo}, ${actor.name}`, ok: "Subir", icono: "fa-solid fa-stairs", contenido: `
    ${faltan > 0 ? `<p class="hz-aviso">Le faltan ${faltan} PX para el nivel ${nuevo}.</p>` : ""}
    ${campo("Nivel en", `<select name="clase">${opciones(Object.fromEntries(clases.map(([k, c]) => [k, c.label])), s.clase)}</select>`)}
    ${[4, 6].includes(nuevo) ? campo("+1 a una característica (máximo 18)", `<select name="car">${opciones(Object.fromEntries(Object.entries(s.caracteristicas).filter(([, c]) => c.value < 18).map(([k, c]) => [k, `${C.CARACTERISTICAS[k]} (${c.value})`])), "")}</select>`) : ""}` });
  if (!v) return null;
  const guerrero = v.clase === "guerrero", dg = guerrero && s.especialidad === "campeon" ? 12 : C.CLASES[v.clase].dg, r = await tira(`1d${dg}`), n = s.niveles[v.clase] + 1;
  const antes = s.pg.max, cambios = { [`system.niveles.${v.clase}`]: n, "system.pg.dados": s.pg.dados + r.total };
  if (v.car) cambios[`system.caracteristicas.${v.car}.value`] = s.caracteristicas[v.car].value + 1;
  await actor.update(cambios);
  await actor.update({ "system.pg.value": actor.system.pg.value + Math.max(0, actor.system.pg.max - antes) });
  const lineas = [`Dado de PG: 1d${dg} = ${r.total}. PG máximos: ${actor.system.pg.max}.`];
  if (n === 1) lineas.push(guerrero ? "Elige una especialización de guerrero." : v.clase === "vagabundo" ? "Elige dos especializaciones de vagabundo." : v.clase === "estudiante" ? "Gana dos Ciencias al azar y un libro de conjuros." : "Ya puede aprender conjuros en lugares sagrados.");
  if (guerrero && [3, 5].includes(n)) lineas.push("Aprende una habilidad más.");
  if (guerrero && s.especialidad === "maestro" && [3, 5].includes(n)) lineas.push("Elige otro tipo de arma predilecta.");
  if (v.clase === "vagabundo" && n === 5) lineas.push("Elige una tercera especialización de vagabundo.");
  if (["clerigo", "estudiante"].includes(v.clase)) lineas.push(`Memoriza ${C.CONJUROS_NIVEL[n].filter(Boolean).join("/")} conjuros.`);
  const doctor = s.pueblo === "checo" ? 4 : 6;
  if (["clerigo", "estudiante"].includes(v.clase) && n === doctor) lineas.push("Puede obtener un doctorado: 6 puntos a repartir entre Ciencias (3 como mucho en cada una) o una nueva.");
  if (s.pueblo === "aleman" && nuevo === 4) lineas.push("Se convierte en maestro de su oficio.");
  return aviso(actor, `Nivel ${nuevo}`, `${C.CLASES[v.clase].label} ${n}.`, { lineas, pag: 37, rolls: [r] });
}
