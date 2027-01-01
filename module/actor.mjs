/** Actores y objetos: valores para tirar, daño, curación, Virtud y retratos por defecto. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { aviso, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";

export class HZActor extends Actor {
  static getDefaultArtwork(d) { const img = C.icono(d.type === "pnj" ? "act-pnj" : "act-personaje"); return { img, texture: { src: img } }; }
  get esPJ() { return this.type === "personaje"; }
  estado(k) { return this.items.find(i => i.type === "estado" && i.system.activo && i.system.clave === k); }

  async _preCreate(datos, opciones, usuario) {
    if (await super._preCreate(datos, opciones, usuario) === false) return false;
    const pj = this.esPJ;
    if (!datos.prototypeToken) this.updateSource({ prototypeToken: { actorLink: pj, disposition: pj ? 1 : -1, sight: { enabled: pj }, bar1: { attribute: "pg" }, displayBars: pj ? 20 : 40, displayName: pj ? 30 : 20, texture: { src: this.img } } });
  }
  getRollData() {
    const s = this.system, d = { ...super.getRollData(), nivel: this.nivelLanzador };
    if (this.esPJ) Object.assign(d, s.mods);
    return d;
  }
  // Foundry pide getRollData() al aplicar efectos, antes de prepareDerivedData().
  get nivelLanzador() { return this.esPJ ? Math.max(1, this.system.magia?.nivel || this.system.nivel || 1) : Math.max(1, this.system.nivel.base); }

  /** Valor de una habilidad con su desglose. Sin entrenar solo cuenta la característica (26). */
  habilidad(nombre, car) {
    const item = this.items.find(i => i.type === "habilidad" && (i.name === nombre || i.system.clave === nombre && !i.system.foco));
    if (!this.esPJ) { const h = this.system.habilidades.find(x => x.nombre === nombre); return { item: null, entrenada: !!h, valor: h?.valor ?? this.system.nivel.bono, partes: [[h ? "Habilidad" : tr("helveczia.UI.BonificadorDeNivel"), h?.valor ?? this.system.nivel.bono]] }; }
    const s = this.system, clave = item?.system.clave || nombre, k = car ?? item?.system.car ?? C.habilidad(clave)?.car ?? "int";
    const partes = [["Nivel", item ? s.nivel : 0], [C.ABREV[k], s.mods[k]], [C.PUEBLOS[s.pueblo]?.label, C.PUEBLOS[s.pueblo]?.mods.habilidades?.[clave] ?? 0], ["Bonificador", item?.system.bono ?? 0], ["Estados", s.estadoMods.habilidades]].filter(([, v]) => v);
    return { item, entrenada: !!item, car: k, valor: partes.reduce((t, [, v]) => t + v, 0), partes, clave };
  }
  /** ¿Puede usarla sin entrenar? Solo las de su clase (26). */
  puedeSinEntrenar(h) { return h.clases === null || h.clases.some(k => this.system.niveles[k] > 0); }

  /** Umbral de muerte: 0 PG para PNJ, -5 para personajes (30). */
  async cambiarPG(delta, { noLetal = false } = {}) {
    const pg = this.system.pg, antes = pg.value;
    let v = Math.min(pg.max, antes + delta);
    if (noLetal && delta < 0) v = Math.min(antes, Math.max(0, v));
    // El daño no letal se cura del todo con unas horas de descanso (46): se apunta aparte.
    const leve = Math.max(0, Math.min(pg.max - v, noLetal && delta < 0 ? pg.noLetal + antes - v : delta > 0 ? pg.noLetal - (v - antes) : pg.noLetal));
    await this.update({ "system.pg.value": v, "system.pg.noLetal": leve });
    const muerto = !noLetal && (this.esPJ ? v <= -5 : v <= 0), fuera = v <= 0 && !muerto;
    if (muerto !== this.statuses.has("dead")) await this.toggleStatusEffect("dead", { active: muerto, overlay: true });
    if (fuera !== this.statuses.has("inconsciente")) await this.toggleStatusEffect("inconsciente", { active: fuera });
    if (delta < 0 && v < antes && this.estado("invisible")) await this.estado("invisible").delete();
    return { antes, ahora: v, muerto, fuera, sobra: muerto && !this.esPJ ? Math.max(0, -delta - Math.max(0, antes)) : 0 };
  }
  async cambiarVirtud(acto, texto = "") {
    const s = this.system, r = R.cambiaVirtud(s.virtud, { fe: s.fe, predestinado: s.predestinado, ...acto });
    const cambios = { "system.virtud": r.virtud };
    if (this.esPJ && texto) cambios["system.pecados"] = [...this.toObject().system.pecados, { texto, puntos: r.cambio }];
    await this.update(cambios);
    return r;
  }
  /** La suerte aciaga del húngaro se tira la primera vez que hace falta (19). */
  async destinoAciago() {
    if (!this.esPJ || this.system.pueblo !== "hungaro" || this.system.aventura.aciaga) return;
    const k = Object.keys(C.SALVACIONES)[(await tira("1d3")).total - 1];
    await this.update({ "system.aventura.aciaga": k });
    await aviso(this, tr("helveczia.UI.DestinoAciago"), tr("helveczia.UI.EnEstaAventuraTiene2A", { label: C.SALVACIONES[k].label }), { pag: 19 });
  }
  /** PNJ recién puestos en la escena: tira PG y Virtud. */
  async tirarPnj() {
    const s = this.system, u = s.unidad.hombres, soldado = s.dg;
    const pg = Math.max(1, (await tira(`${Math.max(1, s.nivel.base)}d${soldado}`)).total + s.nivel.base * s.nivel.bono) * u;
    const v = s.virtudFormula ? Math.min(21, Math.max(1, (await tira(s.virtudFormula)).total)) : s.virtud;
    return this.update({ "system.pg.max": pg, "system.pg.value": pg, "system.virtud": v });
  }
}

export class HZItem extends Item {
  static getDefaultArtwork(d) { return { img: C.icono(`tipo-${d.type}`) }; }
}
