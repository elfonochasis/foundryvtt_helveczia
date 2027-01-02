/** Hojas de personaje, PNJ y objeto. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { atacar, avisoVeneno, curar, maniobra, recargar, tirar } from "./tirada.mjs";
import { exorcizar, fabricar, copiar, lanzar, memoria, memorizar, recuperarExtras, sanar } from "./magia.mjs";
import { abrirBiblia, descartar, pedirAyuda, saldar, trampas } from "./diablo.mjs";
import { descansar, nuevaAventura, subirNivel, virtud } from "./descanso.mjs";
import { aprender } from "./aprender.mjs";
import { Creacion } from "./creacion.mjs";
import { textoDelManual } from "./manual.mjs";
import { aviso, campo, esc, miPersonaje, pregunta } from "./tarjetas.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

import { delFormulario, listaViva } from "./guardado.mjs";
const { ID, RUTA } = C;
const { DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;
const enriquecer = (doc, v) => TextEditor.enrichHTML(v ?? "", { relativeTo: doc, secrets: doc.isOwner });
const S = R.signo;
/** ¿Empieza por letra? Solo entonces lleva inicial grabada. */
const letra = t => /^[A-ZÁÉÍÓÚÑ]/.test(t ?? "");

async function elegirImagen() {
  if (!this.isEditable) return;
  const FP = foundry.applications.apps.FilePicker.implementation;
  return new FP({ type: "image", current: this.document.img, callback: img => this.document.update({ img }) }).browse();
}
/** «-5» resta, «+5» suma y «5» fija. */
export function relativo(texto, actual) {
  const t = String(texto).trim().replace("−", "-"), n = Number(t);
  if (t === "" || Number.isNaN(n)) return null;
  return Math.trunc(/^[+-]/.test(t) ? actual + n : n);
}

/** Los nombres y campos largos bajan de línea; Intro los da por terminados en vez de partirlos. */
const sinSaltos = html => html.querySelectorAll("textarea:is(.hz-titulo, .hz-linea)").forEach(t => t.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); t.blur(); } }));

class HojaBase extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = {
    classes: ["helveczia", "hz-hoja"], window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      elegirImagen, editar() { this._edicion = !this._edicion; return this.render(); },
      abrir(ev, el) { return this.item(el)?.sheet.render({ force: true }); },
      async borrar(ev, el) {
        const i = this.item(el); if (!i) return;
        if (ev.shiftKey || i.type === "estado" || await DialogV2.confirm({ window: { title: tr("helveczia.UI.EliminarName", { name: i.name }) }, classes: ["helveczia", "hz-dialogo"], rejectClose: false, content: `<p>${tr("helveczia.UI.EliminarNameDeName2", { name: esc(i.name), name2: esc(this.actor.name) })}</p>` })) return i.delete();
      },
      activar(ev, el) { const i = this.item(el); return i.update({ "system.activo": !i.system.activo }); },
      quitarEstado(ev, el) { return this.actor.toggleStatusEffect(el.dataset.estado, { active: false }); },
      ponerEstado(ev, el) { return this.actor.toggleStatusEffect(el.dataset.estado); },
      salvacion(ev, el) { return tirar(this.actor, "salvacion", el.dataset.k, { rapido: ev.shiftKey }); },
      iniciativa(ev) { const c = game.combat?.combatants.find(x => x.actorId === this.actor.id); return c ? game.combat.rollInitiative([c.id]) : tirar(this.actor, "iniciativa", "iniciativa", { cd: 0, rapido: ev.shiftKey }); },
      maniobra(ev) { return maniobra(this.actor, { rapido: ev.shiftKey }); },
      habilidad(ev, el) { return tirar(this.actor, "habilidad", el.dataset.k, { car: el.dataset.car || undefined, rapido: ev.shiftKey }); }
    }
  };
  _edicion = false;
  get actor() { return this.document; }
  item(el) { return this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId); }
  condiciones() { return Object.entries(C.ESTADOS).filter(([k]) => this.actor.statuses.has(k)).map(([k, e]) => ({ k, label: e.label, nota: e.nota ?? "", img: C.icono(`token-${k}`) })); }
  estadosItem() { return this.actor.items.filter(i => i.type === "estado").map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system, mods: Object.entries(i.system.mods).filter(([, v]) => v).map(([k, v]) => `${C.MODS[k]} ${S(v)}`).join(", ") })); }

  async _onRender(ctx, o) {
    await super._onRender(ctx, o);
    const html = this.element; sinSaltos(html);
    html.querySelectorAll("[data-campo]").forEach(el => el.addEventListener("change", ev => { ev.stopPropagation(); this.item(el)?.update({ [el.dataset.campo]: el.type === "checkbox" ? el.checked : el.type === "number" ? Number(el.value) || 0 : el.value }); }));
    html.querySelectorAll("[data-relativo]").forEach(el => el.addEventListener("change", async ev => {
      ev.stopPropagation();
      const ruta = el.dataset.relativo, actual = foundry.utils.getProperty(this.actor, ruta), n = relativo(el.value, actual);
      if (n === null) return this.render();
      if (ruta === "system.pg.value") { await this.actor.cambiarPG(n - actual); return this.render(); }
      await this.actor.update({ [ruta]: Math.max(0, n) }); return this.render();
    }));
    html.querySelectorAll("[data-item-id][draggable='true']").forEach(el => el.addEventListener("dragstart", ev => { const i = this.item(el); if (i) { ev.stopPropagation(); ev.dataTransfer.setData("text/plain", JSON.stringify(i.toDragData())); } }));
  }
}

/** Compra desde el compendio: descuenta el precio y guarda el objeto; los servicios solo se pagan. */
async function comprar() {
  const a = miPersonaje(), i = this.item;
  if (!a) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeQuienCompra"));
  const v = await pregunta({ titulo: tr("helveczia.UI.ComprarName", { name: i.name }), ok: "Pagar", icono: "fa-solid fa-coins", contenido: `<p>${tr("helveczia.UI.NameTienePCuestaPrecio", { name: esc(a.name), p: R.precio(R.enGr(a.system.monedas)), precio: R.precio(i.system.precio) })}</p>${campo(tr("helveczia.UI.Cuantos"), `<input type="number" name="n" min="1" value="1">`)}` });
  if (!v) return;
  const n = Math.max(1, Math.trunc(Number(v.n)) || 1), bolsa = R.pagar(a.system.monedas, i.system.precio * n);
  if (!bolsa) return void ui.notifications.warn(tr("helveczia.UI.NoLeLlegaSonN", { n: R.precio(i.system.precio * n) }));
  await a.update({ "system.monedas": bolsa });
  if (![tr("helveczia.UI.Servicios"), tr("helveczia.UI.Edificios")].includes(i.system.grupo)) {
    const d = i.toObject(), cuantos = (d.system.cantidad || 1) * n, igual = i.type === "equipo" && a.items.find(x => x.type === "equipo" && x.name === i.name); delete d._id;
    if (igual) await igual.update({ "system.cantidad": igual.system.cantidad + cuantos }); else await a.createEmbeddedDocuments("Item", [{ ...d, system: { ...d.system, cantidad: cuantos } }]);
  }
  return aviso(a, "Compra", tr("helveczia.UI.NamePagaNPorName2P", { name: a.name, n: R.precio(i.system.precio * n), name2: i.name, p: n > 1 ? ` ×${n}` : "" }), { pag: i.system.pagina });
}

const NUEVO = { habilidad: "Habilidad nueva", arma: "Arma nueva", armadura: "Protección nueva", equipo: "Objeto nuevo", conjuro: "Conjuro nuevo", aptitud: "Aptitud nueva", estado: "Estado nuevo" };

export class HojaPersonaje extends HojaBase {
  static DEFAULT_OPTIONS = {
    classes: ["hz-personaje"], position: { width: 940, height: 880 },
    actions: {
      crear() { return new Creacion(this.actor).render({ force: true }); },
      caracteristica(ev, el) { return tirar(this.actor, "caracteristica", el.dataset.k, { rapido: ev.shiftKey }); },
      atacar(ev, el) { const i = this.item(el); return atacar(this.actor, i, { rapido: ev.shiftKey }); },
      recargar(ev, el) { return recargar(this.actor, this.item(el)); },
      poner(ev, el) { const i = this.item(el); return i.update({ "system.puesta": !i.system.puesta, "system.lugar": "equipado" }); },
      lugar(ev, el) { const i = this.item(el), l = Object.keys(C.LUGARES_EQUIPO); return i.update({ "system.lugar": l[(l.indexOf(i.system.lugar) + 1) % l.length] }); },
      async usar(ev, el) { const i = this.item(el); if (i.system.cantidad < 1) return void ui.notifications.warn(tr("helveczia.UI.NoLeQuedaName", { name: i.name })); await i.update({ "system.cantidad": i.system.cantidad - 1 }); return i.system.cura ? curar(this.actor, i.system.cura, i.name) : aviso(this.actor, i.name, i.system.descripcion.replace(/<[^>]+>/g, " "), { pag: i.system.pagina }); },
      lanzar(ev, el) { return lanzar(this.actor, this.item(el), { rapido: ev.shiftKey }); },
      memorizar() { return memorizar(this.actor); }, sanar() { return sanar(this.actor); }, exorcizar() { return exorcizar(this.actor); }, extras() { return recuperarExtras(this.actor); },
      componentes(ev, el) { return fabricar(this.actor, this.item(el)); }, copiar(ev, el) { return copiar(this.actor, this.item(el)); },
      biblia() { return abrirBiblia(this.actor); }, diablo() { return pedirAyuda(this.actor); }, trampas() { return trampas(this.actor); }, saldar() { return saldar(this.actor); }, descartar(ev, el) { return game.user.isGM ? descartar(this.actor, Number(el.dataset.i)) : null; },
      descansar() { return descansar(this.actor); }, subir() { return subirNivel(this.actor); }, virtud(ev, el) { return virtud(this.actor, el.dataset.que); }, async aventura() { await nuevaAventura(this.actor); return aviso(this.actor, tr("helveczia.UI.EmpiezaUnaAventura"), tr("helveczia.UI.SeReponenLosUsosPorAventura")); },
      async borrarPecado(ev, el) { const l = this.actor.toObject().system.pecados; l.splice(Number(el.dataset.i), 1); return this.actor.update({ "system.pecados": l }); },
      guardia(ev, el) { const s = this.actor.system, n = Math.min(s.ataque.base, Math.max(0, s.guardia + Number(el.dataset.d))); return this.actor.update({ "system.guardia": n }); },
      nuevo: HojaPersonaje.#nuevo, aprender(ev, el) { return aprender(this.actor, el.dataset.que); }, compendio(ev, el) { return game.packs.get(`${ID}.${el.dataset.pack}`)?.render({ force: true }); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/personaje.hbs`, templates: [`${RUTA}/templates/parte-estados.hbs`], scrollable: [""] } };

  /** Foundry repinta la hoja entera: la compañía parte de donde estaba y cabalga hasta su nuevo sitio. */
  async _onRender(ctx, o) {
    await super._onRender(ctx, o);
    const antes = this._virtud, el = this.element.querySelector(".hz-camino"); this._virtud = ctx.s.virtud;
    if (!el || antes === undefined || antes === ctx.s.virtud) return;
    el.style.setProperty("--v", antes); el.querySelector(".hz-compania").getBoundingClientRect(); el.style.setProperty("--v", ctx.s.virtud);
  }

  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), a = this.actor, s = a.system, ed = this.isEditable && this._edicion;
    const de = t => a.items.filter(i => i.type === t).sort((x, y) => (x.sort ?? 0) - (y.sort ?? 0) || x.name.localeCompare(y.name, "es"));
    const esp = C.ESPECIALIDADES[s.especialidad], clases = Object.entries(s.niveles).filter(([, n]) => n);
    const cosa = i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system, tipo: i.type, e: R.espacios(i.system), lugar: C.LUGARES_EQUIPO[i.system.lugar], precio: R.precio(i.system.precio), equipable: i.type !== "equipo" });
    const armas = de("arma").map(i => { const w = i.system, fz = w.distancia ? 0 : R.fuerzaDano(s.mods.fue, w.manos !== "1"), dist = w.distancia; return { ...cosa(i), ataque: S((dist ? s.ataque.dist : s.ataque.cc) + s.ataque.virtud + w.magia), dano: `${w.dano || "-"}${fz + w.magia ? ` ${S(fz + w.magia)}` : ""}`, critico: `${w.critico < 20 ? `${w.critico}-20` : "20"} ×${w.mult}`, detalle: [dist ? (w.alcanceFue ? `${s.caracteristicas.fue.total} m` : w.alcance ? `${w.alcance} m` : "") : "", w.recarga ? R.rondas(w.recarga) : "", w.noLetal ? tr("helveczia.UI.NoLetal2") : "", w.perforante ? "perforante" : "", w.pc ? "+2 PC" : "", w.formacion ? tr("helveczia.UI.Formacion") : "", w.manos === "2" ? "dos manos" : ""].filter(Boolean).join(", "), descargada: w.recarga && !w.cargada, enMano: w.puesta && w.lugar === "equipado" }; }).sort((x, y) => y.enMano - x.enMano);
    const mem = memoria(a), conj = de("conjuro").sort((x, y) => x.system.nivel - y.system.nivel || x.name.localeCompare(y.name, "es"));
    const entrenadas = de("habilidad").map(i => { const h = a.habilidad(i.name); return { id: i.id, nombre: i.name, img: i.img, valor: S(h.valor), base: S(s.nivel), bonif: S(h.valor - s.nivel), car: C.ABREV[h.car], partes: h.partes.map(([t, v]) => `${t} ${S(v)}`).join(", ") }; }).sort((x, y) => x.nombre.localeCompare(y.nombre, "es"));
    const claves = new Set(de("habilidad").filter(i => !i.system.foco).map(i => i.system.clave || i.name));
    const libres = C.HABILIDADES.filter(h => !claves.has(h.nombre) && ![tr("helveczia.UI.Artesania"), tr("helveczia.UI.Ciencia"), tr("helveczia.UI.Leyendas")].includes(h.nombre) && a.puedeSinEntrenar(h)).map(h => { const x = a.habilidad(h.nombre); return { nombre: h.nombre, valor: S(x.valor), car: C.ABREV[h.car], texto: h.texto }; });
    const cartas = s.diablo.map((c, i) => { const x = R.carta(c.id), ve = c.vista || game.user.isGM; return { i, img: `${RUTA}/assets/naipes/${ve ? c.id : "reverso"}.svg`, nombre: ve ? `${x.nombre}, ${x.puntos} puntos${x.especial ? tr("helveczia.UI.VuelveALaBarajaP2", { p: x.especial[1] }) : ""}` : tr("helveczia.UI.CartaTapada"), gm: game.user.isGM }; });
    const pueblo = C.PUEBLOS[s.pueblo], baseSalva = k => s.salvaciones[k].partes.find(([t]) => t === "Clase")?.[1] ?? 0, delSistema = /assets\/iconos\/(clase|act)-/.test(a.img) || a.img.includes("mystery-man");
    return Object.assign(ctx, {
      actor: a, s, fuente: a._source.system, edicion: ed, editable: this.isEditable, gm: game.user.isGM, sinCrear: s.creacion && this.isEditable, muerto: a.statuses.has("dead"), inconsciente: a.statuses.has("inconsciente"),
      palo: C.CLASES[s.clase]?.palo ?? "corazon", titulo: clases.map(([k, n]) => `${k === "guerrero" && esp ? esp.label : C.CLASES[k].label} ${n}`).join(" / ") || tr("helveczia.UI.SinClase"), pueblo: pueblo?.label.toLowerCase(), nivelRomano: ["0", "I", "II", "III", "IV", "V", "VI"][s.nivel] ?? s.nivel,
      caracteristicas: Object.entries(C.CARACTERISTICAS).map(([k, label]) => ({ k, label, ...s.caracteristicas[k], mod: S(s.mods[k]), base: a._source.system.caracteristicas[k] })),
      salvaciones: Object.entries(C.SALVACIONES).map(([k, x]) => ({ k, label: x.label, total: S(s.salvaciones[k].total), base: S(baseSalva(k)), bonif: S(s.salvaciones[k].total - baseSalva(k)), partes: s.salvaciones[k].partes.map(([t, v]) => `${t} ${S(v)}`).join(", ") })),
      pg: { ...s.pg, pct: Math.max(0, Math.min(100, Math.round(s.pg.value / s.pg.max * 100))) }, caPartes: [`10`, s.ca.armadura && `armadura ${S(s.ca.armadura)}`, s.ca.complementos && `complementos ${S(s.ca.complementos)}`, s.ca.des && `DES ${S(s.ca.des)}`, s.ca.otros && `otros ${S(s.ca.otros)}`, s.ca.guardia && `guardia ${S(s.ca.guardia)}`].filter(Boolean).join(", "), iniciativa: S(s.iniciativa), retrato: delSistema && s.clase ? `${RUTA}/assets/lamina-${s.clase}.webp` : a.img, ataques: [[tr("helveczia.UI.CuerpoACuerpo"), s.ataque.cc], ["A distancia", s.ataque.dist]].map(([label, v]) => ({ label, total: S(v + s.ataque.virtud), base: S(s.ataque.base), bonif: S(v + s.ataque.virtud - s.ataque.base) })), segundo: s.ataque.base >= 6 ? S(s.ataque.base - 5) : "",
      hitos: Array.from({ length: 21 }, (_, i) => ({ n: i + 1, puesto: i + 1 === s.virtud })), tramo: R.TRAMOS[s.tramo], efecto: { baja: tr("helveczia.UI.N1AlAtaqueYSuerteEn"), media: tr("helveczia.UI.NiVentajasNiAtaduras"), alta: tr("helveczia.UI.N1ALasSalvacionesNoAprende") }[s.tramo], pecados: a.toObject().system.pecados.map((p, i) => ({ ...p, i, p: S(p.puntos), malo: p.puntos < 0 })).reverse(),
      armas, armaduras: de("armadura").map(i => ({ ...cosa(i), ca: S(i.system.ca + i.system.magia) })), duelista: s.especialidad === "duelista" && s.niveles.guerrero > 0,
      columnas: Object.entries(C.LUGARES_EQUIPO).map(([k, label]) => ({ k, label, usados: s.carga[k], cosas: a.items.filter(i => ["arma", "armadura", "equipo"].includes(i.type) && i.system.lugar === k && !i.system.natural).sort((x, y) => x.name.localeCompare(y.name, "es")).map(cosa) })),
      entrenadas, libres, aptitudes: [...(esp && s.niveles.guerrero ? [{ nombre: esp.label, texto: esp.texto, img: C.icono(`esp-${s.especialidad}`) }] : []), ...de("aptitud").map(i => ({ id: i.id, nombre: i.name, texto: i.system.texto, img: i.img })), ...(pueblo ? pueblo.rasgos.map(texto => ({ nombre: "", texto, img: C.icono(`pueblo-${s.pueblo}`) })) : [])],
      suerte: s.aptitudes.has("suerte") ? { usos: s.aventura.suerte, max: s.aventura.suerteMax ?? "1d3" } : null, aciaga: s.aventura.aciaga ? C.SALVACIONES[s.aventura.aciaga].label : "",
      conMagia: conj.length > 0 || !!s.magia.clase, clerigo: s.niveles.clerigo > 0, memoria: mem.filter(m => m.max || m.extraMax).map(m => ({ ...m, casillas: Array.from({ length: Math.min(200, m.max) }, (_, i) => (i < m.usados ? "llena" : i < m.usados + m.sanados ? "gastada" : "")) })),
      conjuros: conj.map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system, listo: i.system.extra ? !i.system.gastado : i.system.memorizado > 0, estado: i.system.extra ? (i.system.gastado ? "Extra, gastado" : "Extra") : i.system.memorizado ? `Memorizado${i.system.memorizado > 1 ? ` ×${i.system.memorizado}` : ""}` : "", conUsos: i.system.clase !== "clerigo" && !!i.system.componentes })),
      biblia: tr("helveczia.UI.BibliaDeVirtud", { biblia: s.aventura.biblia, virtud: R.usosBiblia(s.virtud) }), cartas, estados: this.estadosItem(), condiciones: this.condiciones(), rapidos: ["montado", "cargando", "formacion", "cobertura", "sorprendido"].map(k => ({ k, label: C.ESTADOS[k].label, nota: C.ESTADOS[k].nota, img: C.icono(`token-${k}`), puesto: a.statuses.has(k) })),
      px: { ...{ v: s.px, sig: s.pxSiguiente }, puede: s.pxSiguiente !== null && s.px >= s.pxSiguiente && s.nivel < 6, pct: s.pxSiguiente ? Math.min(100, Math.round((s.px - C.PX[s.nivel - 1]) / (s.pxSiguiente - C.PX[s.nivel - 1]) * 100)) || 0 : 100 },
      op: { clases: C.CLASES, esp: Object.fromEntries([["", tr("helveczia.UI.Ninguna")], ...Object.entries(C.ESPECIALIDADES).map(([k, x]) => [k, x.label])]), pueblos: Object.fromEntries([["", tr("helveczia.UI.SinIndicar")], ...Object.entries(C.PUEBLOS).map(([k, x]) => [k, x.label])]), fes: C.FES, pred: { "": tr("helveczia.UI.SinIndicar"), alta: tr("helveczia.UI.HaciaLaAltaVirtud"), baja: tr("helveczia.UI.HaciaLaBajaVirtud") }, grupos: { "": "Ninguna", ...C.GRUPOS }, eleccion: { dano: tr("helveczia.UI.N3AlDano"), golpe: "+1 a golpear" } },
      niveles: Object.entries(C.CLASES).map(([k, x]) => ({ k, label: x.label, n: s.niveles[k] })), maestro: s.especialidad === "maestro", calvinista: s.fe === "calvinista", notasHTML: await enriquecer(a, s.notas)
    });
  }
  async _onDropItem(ev, item) {
    if (!this.isEditable || !item) return null;
    if (item.parent !== this.actor && item.type === "equipo") { const igual = this.actor.items.find(i => i.type === "equipo" && i.name === item.name); if (igual) return igual.update({ "system.cantidad": igual.system.cantidad + item.system.cantidad }); }
    return super._onDropItem(ev, item);
  }
  static async #nuevo(ev, el) { const t = el.dataset.tipo, [i] = await this.actor.createEmbeddedDocuments("Item", [{ name: NUEVO[t], type: t }]); return i.sheet.render({ force: true }); }
}

export class HojaPnj extends HojaBase {
  static DEFAULT_OPTIONS = {
    classes: ["hz-pnj"], position: { width: 560, height: 700 },
    actions: {
      veneno() { return avisoVeneno(this.actor, R.venenoDe(this.actor.system.especial)); },
      ataque(ev, el) { return atacar(this.actor, this.actor.system.ataques[Number(el.dataset.i)], { rapido: ev.shiftKey }); },
      caracteristica(ev) { return tirar(this.actor, "caracteristica", "fue", { titulo: tr("helveczia.UI.PruebaDeCaracteristica"), rapido: ev.shiftKey }); },
      tirarPG() { return this.actor.tirarPnj(); }, reponer() { return this.actor.cambiarPG(this.actor.system.pg.max); },
      fila(ev, el) { const k = el.dataset.que; return this.actor.update({ [`system.${k}`]: [...listaViva(this, `system.${k}`), k === "ataques" ? { nombre: tr("helveczia.UI.Ataque"), dano: "1d6" } : { nombre: tr("helveczia.UI.Sigilo"), valor: 1 }] }); },
      quitarFila(ev, el) { const k = el.dataset.que; return this.actor.update({ [`system.${k}`]: listaViva(this, `system.${k}`).filter((_, i) => i !== Number(el.dataset.i)) }); },
      lanzar(ev, el) { return lanzar(this.actor, this.item(el)); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/pnj.hbs`, templates: [`${RUTA}/templates/parte-estados.hbs`], scrollable: [""] } };
  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), a = this.actor, s = a.system;
    return Object.assign(ctx, {
      actor: a, s, fuente: a._source.system, editable: this.isEditable, edicion: this.isEditable && this._edicion, muerto: a.statuses.has("dead"), pct: Math.max(0, Math.round(s.pg.value / Math.max(1, s.pg.max) * 100)), tramo: R.TRAMOS[s.tramo], ca: s.caTotal ?? "-",
      salvaciones: Object.entries(C.SALVACIONES).map(([k, x]) => ({ k, label: x.label, total: S(s.salvaciones[k]), v: a._source.system.salvaciones[k] })), iniciativa: S(s.iniciativa),
      veneno: !!R.venenoDe(s.especial), capitular: letra(s.especial), ataques: s.ataques.map((x, i) => ({ ...x, i, b: S(x.bono), crit: x.critico < 20 || x.mult !== 2 ? `${x.critico < 20 ? `${x.critico}-20` : "20"} ×${x.mult}` : "", detalle: [x.veces > 1 ? tr("helveczia.UI.VecesPorRonda", { veces: x.veces }) : "", x.noLetal ? tr("helveczia.UI.NoLetal2") : "", x.perforante ? "perforante" : "", x.recarga ? R.rondas(x.recarga) : "", x.nota].filter(Boolean).join(", ") })),
      habilidades: s.habilidades.map((h, i) => ({ ...h, i, v: S(h.valor) })), conjuros: a.items.filter(i => i.type === "conjuro").map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system })), manual: textoDelManual(s.clave), estados: this.estadosItem(), condiciones: this.condiciones(), rapidos: [], tamanos: { 1: tr("helveczia.UI.Individuo"), 5: "5 hombres", 10: "10 hombres", 100: "100 hombres" }, notasHTML: await enriquecer(a, s.notas)
    });
  }
  /** Las listas llegan del formulario como objetos {0: …}. */
  _processFormData(ev, form, datos) { const d = super._processFormData(ev, form, datos); for (const k of ["ataques", "habilidades"]) if (d.system?.[k] && !Array.isArray(d.system[k])) d.system[k] = Object.values(d.system[k]).map((x, i) => ({ ...this.actor.toObject().system[k][i], ...x })); return d; }
  async _onDropItem(ev, item) {
    if (!this.isEditable || !item) return null;
    if (item.type !== "arma") return super._onDropItem(ev, item);
    const w = item.system, s = this.actor.system;
    return this.actor.update({ "system.ataques": [...this.actor.toObject().system.ataques, { nombre: item.name, bono: s.nivel.base + s.nivel.bono, dano: `${w.dano}${!w.distancia && s.nivel.bono ? S(s.nivel.bono) : ""}`, veces: 1, critico: w.critico, mult: w.mult, recarga: w.recarga, noLetal: w.noLetal, perforante: w.perforante, nota: "" }] });
  }
}

export class HojaObjeto extends HandlebarsApplicationMixin(ItemSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = { classes: ["helveczia", "hz-hoja", "hz-objeto"], position: { width: 520, height: 580 }, window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false }, actions: { elegirImagen, comprar } };
  static PARTS = { hoja: { template: `${RUTA}/templates/objeto.hbs`, scrollable: [""] } };
  async _onRender(ctx, o) {
    await super._onRender(ctx, o); sinSaltos(this.element);
    // Foundry desactiva todos los botones en las fichas de un compendio bloqueado; comprar no las cambia.
    this.element.querySelector("[data-action=comprar]")?.removeAttribute("disabled");
  }
  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), i = this.item, s = i.system;
    return Object.assign(ctx, {
      item: i, s, fuente: i._source.system, editable: this.isEditable, tipo: C.TIPOS_ITEM[i.type], es: { [i.type]: true }, capitular: letra(s.efecto || s.texto), comprable: s.precio > 0 && !i.parent && !!miPersonaje(), fisico: ["arma", "armadura", "equipo"].includes(i.type), precio: R.precio(s.precio), cars: C.CARACTERISTICAS, grupos: C.GRUPOS, lugares: C.LUGARES_EQUIPO, manos: { 1: tr("helveczia.UI.Una"), 12: tr("helveczia.UI.UnaODos"), 2: tr("helveczia.UI.Dos") }, clases: { clerigo: tr("helveczia.UI.Clerigo"), estudiante: tr("helveczia.UI.Estudiante"), ambos: tr("helveczia.UI.Ambos") }, municiones: { "": tr("helveczia.UI.Ninguna"), bala: tr("helveczia.UI.PolvoraYBalas"), flecha: tr("helveczia.UI.Flechas"), virote: tr("helveczia.UI.Virotes") },
      marcas: i.type === "arma" ? [["noLetal", tr("helveczia.UI.NoLetal")], ["puedeNoLetal", tr("helveczia.UI.PuedeSerNoLetal")], ["perforante", tr("helveczia.UI.IgnoraLaArmadura")], ["contraCarga", tr("helveczia.UI.DobleContraQuienCarga")], ["formacion", tr("helveczia.UI.N2CaEnFormacion")], ["arrojadiza", "Arrojadiza"], ["sobrecarga", "Sobrecarga"], ["distancia", "A distancia"], ["falla", tr("helveczia.UI.FallaConUn1")], ["area", tr("helveczia.UI.DanaAVarios")], ["consumible", tr("helveczia.UI.SeGastaAlUsarla")]].map(([k, label]) => ({ k, label, v: s[k] })) : [],
      mods: i.type === "estado" ? Object.entries(C.MODS).map(([k, label]) => ({ k, label, v: s.mods[k] })) : null, manual: textoDelManual(s.clave), descripcionHTML: await enriquecer(i, s.descripcion)
    });
  }
}

registraDatos({ NUEVO });
