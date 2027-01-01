/** Modelos de datos de actores y objetos. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { t as tr } from "./i18n.mjs";
const f = foundry.data.fields;
const num = (initial = 0, o = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...o });
const nulo = () => new f.NumberField({ required: true, nullable: true, integer: true, initial: null });
const txt = (initial = "", o = {}) => new f.StringField({ required: true, blank: true, initial, ...o });
const html = () => new f.HTMLField({ required: true, blank: true, initial: "" });
const si = (initial = false) => new f.BooleanField({ required: true, initial });
const grupo = o => new f.SchemaField(o);
const lista = c => new f.ArrayField(c);
const de = (claves, campo) => grupo(Object.fromEntries(Object.keys(claves).map(k => [k, campo()])));
const op = (o, initial = "") => txt(initial, { choices: () => ["", ...Object.keys(o)] });
const Base = foundry.abstract.TypeDataModel;

export class PersonajeData extends Base {
  static defineSchema() {
    return {
      caracteristicas: de(C.CARACTERISTICAS, () => grupo({ value: num(10, { min: 0, max: 18 }), perdida: num(0, { min: 0 }) })),
      niveles: grupo({ guerrero: num(0, { min: 0, max: 6 }), vagabundo: num(0, { min: 0, max: 6 }), clerigo: num(0, { min: 0, max: 6 }), estudiante: num(0, { min: 0, max: 6 }) }),
      especialidad: op(C.ESPECIALIDADES), pueblo: op(C.PUEBLOS), fe: op(C.FES, "catolico"), predestinado: txt("", { choices: () => ["", "alta", "baja"] }),
      maestria: grupo({ a: op(C.GRUPOS), b: op(C.GRUPOS), c: op(C.GRUPOS), eleccion: txt("dano", { choices: () => ["dano", "golpe"] }) }),
      pg: grupo({ value: num(10), dados: num(10, { min: 0 }), otro: num(0), noLetal: num(0, { min: 0 }) }),
      virtud: num(10, { min: 1, max: 21 }), px: num(0, { min: 0 }),
      ajustes: grupo({ ca: num(0), iniciativa: num(0), bravura: num(0), agilidad: num(0), tentacion: num(0), ataque: num(0) }),
      monedas: grupo({ ta: num(0, { min: 0 }), pfg: num(0, { min: 0 }), gr: num(0, { min: 0 }) }), deuda: num(0, { min: 0 }),
      guardia: num(0, { min: 0 }),
      /** Contadores de la aventura en curso. */
      aventura: grupo({ suerteMax: nulo(), suerte: num(0, { min: 0 }), david: num(0, { min: 0 }), biblia: num(0, { min: 0 }), exorcismo: num(0, { min: 0 }), aciaga: txt("", { choices: () => ["", ...Object.keys(C.SALVACIONES)] }) }),
      sanar: grupo({ 1: num(0, { min: 0 }), 2: num(0, { min: 0 }), 3: num(0, { min: 0 }) }),
      diablo: lista(grupo({ id: txt(), vista: si() })),
      pecados: lista(grupo({ texto: txt(), puntos: num(0) })),
      aspecto: txt(), oficio: txt(), notas: html(), creacion: si(true)
    };
  }
  prepareDerivedData() {
    const a = this.parent, items = [...(a?.items ?? [])], est = a?.statuses ?? new Set();
    const estados = items.filter(i => i.type === "estado" && i.system.activo).map(i => i.system);
    const de = k => estados.reduce((s, e) => s + (e.mods[k] ?? 0), 0);
    for (const [k, c] of Object.entries(this.caracteristicas)) {
      const fija = Math.max(0, ...estados.map(e => e.fija[k] ?? 0));
      c.total = Math.max(0, (fija || c.value) - c.perdida); c.mod = R.mod(c.total); c.fija = !!fija;
    }
    const m = Object.fromEntries(Object.entries(this.caracteristicas).map(([k, c]) => [k, c.mod]));
    const n = this.niveles, p = C.PUEBLOS[this.pueblo]?.mods ?? {}, esp = this.especialidad;
    this.nivel = R.nivelTotal(n); this.mods = m; this.tramo = R.tramoVirtud(this.virtud);
    this.clase = Object.entries(n).sort((x, y) => y[1] - x[1])[0]; this.clase = this.clase[1] ? this.clase[0] : "";
    this.pg.max = Math.max(1, this.pg.dados + this.nivel * (m.con + (p.pgNivel ?? 0)) + this.pg.otro);
    this.aptitudes = new Set(items.filter(i => i.type === "aptitud").map(i => i.system.clave));

    // Carga (32): la armadura pesada y algunas armas sobrecargan siempre.
    const cosas = items.filter(i => ["arma", "armadura", "equipo"].includes(i.type));
    const ocupa = l => cosas.filter(i => i.system.lugar === l && !i.system.pesada && !i.system.natural).reduce((s, i) => s + R.espacios(i.system), 0);
    const e = { equipado: ocupa("equipado"), guardado: ocupa("guardado"), montura: ocupa("montura"), max: R.capacidad(this.caracteristicas.fue.total) };
    e.total = e.equipado + e.guardado;
    const puesta = i => i.system.lugar === "equipado" && i.system.puesta;
    e.sobrecargado = e.total > e.max || e.equipado > 8 || e.guardado > 8 || cosas.some(i => i.system.lugar === "equipado" && (i.system.pesada && i.system.puesta || i.system.sobrecarga && i.system.puesta));
    this.carga = e;

    // Clase de Armadura (30, 34).
    const armaduras = cosas.filter(i => i.type === "armadura" && puesta(i)).map(i => i.system);
    const cuerpo = armaduras.filter(x => !x.complemento).sort((x, y) => y.ca + y.magia - x.ca - x.magia)[0];
    const virtud = estados.some(x => x.clave === "armaduraVirtud") ? Math.max(0, this.virtud - 14) + (this.virtud === 21 ? 1 : 0) : 0;
    const comp = armaduras.filter(x => x.complemento).reduce((s, x) => s + x.ca + x.magia, 0) + cosas.filter(i => i.type === "arma" && puesta(i)).reduce((s, i) => s + i.system.ca, 0);
    const des = cuerpo?.pesada ? Math.min(1, m.des) : m.des;
    const form = est.has("formacion") && cosas.some(i => i.type === "arma" && puesta(i) && i.system.formacion) ? 2 : 0;
    const cob = Object.entries(C.ESTADOS).reduce((s, [k, x]) => s + (est.has(k) ? x.ca ?? 0 : 0), 0);
    const armadura = Math.max(virtud, cuerpo ? cuerpo.ca + cuerpo.magia : 0);
    const otros = (p.ca ?? 0) + this.ajustes.ca + de("ca") + (est.has("montado") ? 2 : 0) + form + cob;
    const guardia = esp === "duelista" ? this.guardia : 0;
    const expuesto = est.has("sorprendido") || est.has("cargando");
    const total = 10 + armadura + (expuesto ? 0 : comp + Math.max(0, des)) + Math.min(0, des) + otros + guardia;
    this.ca = { total, cc: total + (p.caCC ?? 0), toque: 10 + (expuesto ? 0 : des) + otros + guardia, desprevenido: 10 + armadura + Math.min(0, des) + otros, armadura, complementos: comp, des, otros, guardia, pueblo: p.caCC ?? 0, pesada: !!cuerpo?.pesada };

    // Ataque base, iniciativa y salvaciones.
    const base = R.ataqueBase(n, esp);
    this.ataque = { base, cc: base + (esp === "duelista" ? Math.max(m.fue, m.des) : m.fue) + (p.cc ?? 0) - guardia, dist: base + m.des - guardia, virtud: this.tramo === "baja" ? 1 : 0 };
    this.iniciativa = m.des + (this.aptitudes.has("iniciativa") ? 4 : 0) + this.ajustes.iniciativa + de("iniciativa") + de("todo") - (e.sobrecargado ? 2 : 0);
    const sb = R.salvacionesBase(n, esp), mag = Math.max(0, ...armaduras.map(x => x.magia));
    const gloria = virtud || estados.some(x => x.clave === "armaduraVirtud") ? (this.virtud >= 21 ? 3 : this.virtud >= 17 ? 2 : this.virtud >= 14 ? 1 : 0) : 0;
    this.salvaciones = Object.fromEntries(Object.entries(C.SALVACIONES).map(([k, s]) => {
      const partes = [["Clase", sb[k]], [C.ABREV[s.car], m[s.car]], [C.PUEBLOS[this.pueblo]?.label, p[k] ?? 0], [tr("helveczia.UI.AltaVirtud"), this.tramo === "alta" ? 1 : 0], [tr("helveczia.UI.ArmaduraMagica"), k === "bravura" ? mag : 0], ["Sobrecarga", k === "agilidad" && e.sobrecargado ? -2 : 0], [tr("helveczia.UI.DestinoAciago"), this.aventura.aciaga === k ? -2 : 0], [tr("helveczia.UI.ArmaduraDeLaVirtud"), gloria], ["Estados", de("salvaciones") + de("todo") + estados.reduce((t, x) => t + (x.salva[k] ?? 0), 0)], ["Ajuste", this.ajustes[k]]].filter(([, v]) => v);
      return [k, { total: partes.reduce((t, [, v]) => t + v, 0), partes }];
    }));
    this.estadoMods = { ataque: de("ataque") + de("todo"), dano: de("dano"), habilidades: de("habilidades") + de("todo") };

    // Magia.
    const cl = n.clerigo > 0, es = n.estudiante > 0;
    this.magia = { clase: cl ? "clerigo" : es ? "estudiante" : "", nivel: Math.max(n.clerigo, n.estudiante), huecos: R.conjurosPorNivel(n), extraClerigo: R.conjurosExtra(this.caracteristicas.sab.total), extraEstudiante: R.conjurosExtra(this.caracteristicas.int.total) };
    this.pxSiguiente = C.PX[this.nivel] ?? null;
  }
}

export class PnjData extends Base {
  static defineSchema() {
    return {
      nivel: grupo({ base: num(1, { min: 0 }), bono: num(0), asteriscos: num(0, { min: 0, max: 3 }) }), ca: nulo(), pg: grupo({ value: num(5), max: num(5, { min: 1 }), noLetal: num(0, { min: 0 }) }), dg: num(8),
      ataques: lista(grupo({ nombre: txt("Ataque"), bono: num(0), dano: txt(), veces: num(1, { min: 1 }), critico: num(20), mult: num(2), recarga: num(0), noLetal: si(), perforante: si(), nota: txt() })),
      habilidades: lista(grupo({ nombre: txt(), valor: num(0) })), salvaciones: grupo({ bravura: num(0), agilidad: num(0), tentacion: num(0) }),
      virtud: num(10, { min: 1, max: 21 }), virtudFormula: txt("3d6"), numero: txt("1"), grupo: txt(), tesoro: txt(), especial: txt(), pagina: num(0), clave: txt(),
      unidad: grupo({ hombres: num(1, { min: 1 }), moral: num(0, { min: -2, max: 2 }) }), notas: html()
    };
  }
  prepareDerivedData() {
    const est = this.parent?.statuses ?? new Set();
    const estados = [...(this.parent?.items ?? [])].filter(i => i.type === "estado" && i.system.activo).map(i => i.system), de = k => estados.reduce((s, e) => s + (e.mods[k] ?? 0), 0);
    const cob = Object.entries(C.ESTADOS).reduce((s, [k, x]) => s + (est.has(k) ? x.ca ?? 0 : 0), 0);
    this.tramo = R.tramoVirtud(this.virtud); this.nivelTexto = `${this.nivel.base}${this.nivel.bono ? R.signo(this.nivel.bono) : ""}${"*".repeat(this.nivel.asteriscos)}`;
    this.caTotal = this.ca === null ? null : this.ca + cob + de("ca") + (est.has("formacion") ? 2 : 0);
    this.px = R.pxReto(this.nivel.base + this.nivel.asteriscos);
    this.estadoMods = { ataque: de("ataque") + de("todo"), dano: de("dano"), habilidades: de("habilidades") + de("todo"), salvaciones: de("salvaciones") + de("todo") };
    this.iniciativa = (this.habilidades.find(h => h.nombre === "Iniciativa")?.valor ?? this.nivel.bono) + de("iniciativa") + de("todo");
  }
}

const comun = { texto: () => txt(), pagina: () => num(0), descripcion: () => html(), clave: () => txt() };
const base = (...k) => Object.fromEntries(k.map(x => [x, comun[x]()]));
const fisico = () => ({ ...base("pagina", "descripcion", "clave"), precio: num(0, { min: 0 }), cantidad: num(1, { min: 0 }), porEspacio: num(1, { min: 1 }), espacios: num(1, { min: 0 }), lugar: txt("equipado", { choices: () => Object.keys(C.LUGARES_EQUIPO) }), puesta: si(true) });
const modelo = esquema => class extends Base { static defineSchema() { return esquema(); } };

export const ITEMS = {
  habilidad: modelo(() => ({ ...base("texto", "pagina", "descripcion"), clave: txt(), foco: txt(), car: txt("int", { choices: () => Object.keys(C.CARACTERISTICAS) }), bono: num(0) })),
  aptitud: modelo(() => base("texto", "pagina", "descripcion", "clave")),
  conjuro: modelo(() => ({ ...base("pagina", "descripcion", "clave"), clase: txt("estudiante", { choices: () => ["clerigo", "estudiante", "ambos"] }), nivel: num(1, { min: 1, max: 3 }), alcance: txt("-"), duracion: txt("-"), area: txt("-"), salvacion: txt("-"), efecto: txt(), componentes: txt(), preparacion: si(), dano: txt(), cura: txt(), estado: txt(), condicion: txt(), ataque: txt(), tirada: txt(), usos: num(0, { min: 0 }), memorizado: num(0, { min: 0 }), extra: si(), gastado: si() })),
  arma: modelo(() => ({ ...fisico(), dano: txt("1d6"), critico: num(20, { min: 2, max: 20 }), mult: num(2, { min: 1 }), manos: txt("1", { choices: () => ["1", "12", "2"] }), grupo: txt("otras", { choices: () => Object.keys(C.GRUPOS) }), distancia: si(), alcance: num(0, { min: 0 }), alcanceFue: si(), recarga: num(0, { min: 0 }), cargada: si(true), municion: txt(), falla: si(), area: si(), consumible: si(), magia: num(0), pc: num(0), ca: num(0), noLetal: si(), puedeNoLetal: si(), perforante: si(), contraCarga: si(), formacion: si(), arrojadiza: si(), sobrecarga: si(), natural: si() })),
  armadura: modelo(() => ({ ...fisico(), ca: num(1), magia: num(0), pesada: si(), complemento: si(), escudo: si() })),
  equipo: modelo(() => ({ ...fisico(), lugar: txt("guardado", { choices: () => Object.keys(C.LUGARES_EQUIPO) }), grupo: txt("Pertrechos"), cura: txt(), municion: txt(), lote: num(1, { min: 1 }) })),
  estado: modelo(() => ({ ...base("texto", "pagina", "descripcion", "clave"), activo: si(true), duracion: txt(), rondas: nulo(), mods: de(C.MODS, () => num(0)), fija: new f.ObjectField({ initial: () => ({}) }), salva: new f.ObjectField({ initial: () => ({}) }) }))
};
