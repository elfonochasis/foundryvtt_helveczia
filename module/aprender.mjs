/** Elegir habilidades, especializaciones y armas predilectas. */
import * as C from "./config.mjs";
import { itemAptitud, itemHabilidad } from "./objetos.mjs";
import { campo, opciones, pregunta } from "./tarjetas.mjs";

export async function aprender(actor, que) {
  if (que === "aptitud") {
    const v = await pregunta({ titulo: "Especialización de vagabundo", ok: "Elegir", contenido: campo("Cuál", `<select name="k">${opciones(Object.fromEntries(Object.entries(C.APTITUDES_VAGABUNDO).filter(([k]) => !actor.system.aptitudes.has(k)).map(([k, x]) => [k, x.label])), "")}</select>`) });
    return v?.k && actor.createEmbeddedDocuments("Item", [itemAptitud(v.k, C.APTITUDES_VAGABUNDO[v.k]), ...(v.k === "leyendas" ? [itemHabilidad(C.habilidad("Leyendas"))] : [])]);
  }
  if (que === "especialidad") {
    const v = await pregunta({ titulo: "Especialización de guerrero", ok: "Elegir", contenido: `<div class="hz-radios">${Object.entries(C.ESPECIALIDADES).map(([k, x], i) => `<label class="hz-radio"><input type="radio" name="k" value="${k}" ${i ? "" : "checked"}><span><strong>${x.label}.</strong> ${x.texto}</span></label>`).join("")}</div>` });
    return v?.k && actor.update({ "system.especialidad": v.k });
  }
  if (que === "maestria") {
    const m = actor.system.maestria, hueco = ["a", "b", "c"].find(k => !m[k]);
    if (!hueco) return void ui.notifications.warn("Ya ha elegido todas sus armas predilectas.");
    const v = await pregunta({ titulo: "Arma predilecta", ok: "Elegir", contenido: `${campo("Tipo de arma", `<select name="g">${opciones(C.GRUPOS, m.a)}</select>`)}${campo("Si repite tipo", `<select name="e">${opciones({ dano: "+3 al daño", golpe: "+1 a golpear" }, m.eleccion)}</select>`)}` });
    return v && actor.update({ [`system.maestria.${hueco}`]: v.g, "system.maestria.eleccion": v.e });
  }
  const l = C.HABILIDADES.filter(h => h.nombre !== "Leyendas" && actor.puedeSinEntrenar(h) && (["Artesanía", "Ciencia"].includes(h.nombre) || !actor.items.some(i => i.type === "habilidad" && i.name === h.nombre)));
  const v = await pregunta({ titulo: "Aprender una habilidad", ok: "Aprender", contenido: `${campo("Habilidad", `<select name="n">${l.map(h => `<option>${h.nombre}</option>`).join("")}</select>`)}${campo("Oficio o disciplina, si es Artesanía o Ciencia", `<input type="text" name="foco" list="hz-focos"><datalist id="hz-focos">${[...C.ARTESANIAS.flat(), ...C.CIENCIAS.flat()].map(x => `<option value="${x.replace("*", "")}">`).join("")}</datalist>`)}` });
  if (!v) return;
  const h = C.habilidad(v.n), foco = ["Artesanía", "Ciencia"].includes(v.n) ? v.foco : "", int = v.n === "Artesanía" && C.ARTESANIAS.flat().includes(`${foco}*`);
  return actor.createEmbeddedDocuments("Item", [itemHabilidad(h, foco ? { foco, car: int ? "int" : h.car } : {})]);
}
