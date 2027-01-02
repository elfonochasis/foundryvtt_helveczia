/** Asistente de creación (16-37): tira lo que se tira, deja elegir lo que se elige y escribe la hoja. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { nombre } from "./nombres.mjs";
import { ARMAS, EQUIPO, itemAptitud, itemHabilidad } from "./objetos.mjs";
import { aviso, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const da = async f => (await tira(f)).total;
const CAR = Object.keys(C.CARACTERISTICAS);
const objeto = n => { const d = structuredClone([...ARMAS, ...EQUIPO].find(x => x.name === n)); return d; };
/** 1d6 (columna) y 1d12 (fila) en las listas de la página 28. */
export async function alAzar(lista) { return lista[Math.floor(((await da("1d6")) - 1) / 2)][(await da("1d12")) - 1]; }
const oficio = t => itemHabilidad(C.habilidad(tr("helveczia.UI.Artesania")), { foco: t.replace("*", ""), car: t.endsWith("*") ? "int" : "des" });
const ciencia = t => itemHabilidad(C.habilidad("Ciencia"), { foco: t });

export class Creacion extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(actor, o = {}) { super({ ...o, id: `hz-creacion-${actor.id}` }); this.actor = actor; }
  static DEFAULT_OPTIONS = { classes: ["helveczia", "hz-hoja", "hz-creacion"], tag: "form", window: { title: "helveczia.UI.NuevoPersonaje", icon: "fa-solid fa-hat-wizard", resizable: true }, position: { width: 780, height: 840 }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: { todo: Creacion.#todo, conjunto: Creacion.#conjunto, tercero: Creacion.#tercero, clase: Creacion.#clase, pueblo: Creacion.#pueblo, bautizar: Creacion.#bautizar, repetir: Creacion.#repetir, terminar: Creacion.#terminar } };
  static PARTS = { hoja: { template: `${C.RUTA}/templates/creacion.hbs`, scrollable: [""] } };
  e = null;

  async #serie() { const l = []; for (let i = 0; i < 6; i++) l.push(await da("4d6dl1")); return l; }
  async tirarTodo() {
    this.e = { series: [await this.#serie(), await this.#serie()], elegida: 0, clase: "guerrero", pueblo: "aleman", especialidad: "soldado", maestria: "espadas", aptitudes: ["iniciativa", "furtivo"], fe: "catolico", predestinado: "alta", nivel: 2, habs: [], focoArtesania: "Herrero", focoCiencia: "Historia", armas: [], deber: false, mujer: false, n2: 0, n3: 0, nombre: this.e?.nombre ?? this.actor.name };
    const s = this.e.series.map(l => l.reduce((a, b) => a + b, 0)); this.e.elegida = s[1] > s[0] ? 1 : 0;
    for (const q of ["azar", "virtud", "dinero", "pg"]) await this.tirar(q);
    return this.e;
  }
  async tirar(que) {
    const e = this.e;
    if (que === "azar") { e.oficio = await alAzar(C.ARTESANIAS); e.ciencias = []; while (e.ciencias.length < 3) { const c = await alAzar(C.CIENCIAS); if (!e.ciencias.includes(c)) e.ciencias.push(c); } e.nivelesLibro = await da("1d3+2"); e.libros = await da("1d3"); e.componentes = await da("1d3+1"); e.cebollas = await da("1d3+1"); }
    if (que === "virtud") e.virtud = await da("3d6");
    if (que === "pg") e.pgTirada = await da("1d120"); // se reparte después según el dado de la clase
    if (que === "dinero") {
      const a = await da("2d6"); e.dinero = a; e.cuna = "";
      if (a === 12) { const b = await da("2d6"); if (b === 12) { e.cuna = tr("helveczia.UI.AltaNoblezaDeIncognitoConPosesiones", { p: await da("2d6") * 1000 }); e.dinero += await da("2d6*5"); } else e.cuna = tr("helveczia.UI.NobleCunaTierrasYUnPequeno", { p: b * 100 }); }
      e.extraItaliano = await da("1d6"); e.prestamo = await da("2d6");
    }
  }
  get cars() { return Object.fromEntries(CAR.map((k, i) => [k, this.e.series[this.e.elegida][i]])); }
  /** Habilidades que puede elegir (26). */
  get cupo() { const e = this.e, base = Math.max(0, 3 + R.mod(this.cars.int)), vaga = e.clase === "vagabundo" && e.aptitudes.includes("habilidades") ? 4 : 0; return { base, total: base + vaga }; }
  get dg() { return this.e.clase === "guerrero" && this.e.especialidad === "campeon" ? 12 : C.CLASES[this.e.clase].dg; }
  get dadosPG() { return this.dg + (this.e.nivel > 1 ? (this.e.pgTirada - 1) % this.dg + 1 : 0); }
  get monedas() { const e = this.e; return e.dinero + (e.pueblo === "italiano" ? e.extraItaliano : 0) + (e.deber ? e.prestamo : 0); }
  get cienciasGratis() { const e = this.e; return (e.clase === "estudiante" ? 2 : 0) + (e.pueblo === "checo" && ["clerigo", "estudiante"].includes(e.clase) ? 1 : 0); }
  disponibles() { return C.HABILIDADES.filter(h => h.clases === null || h.clases.includes(this.e.clase)); }

  #ajustar() { const e = this.e, ok = new Set(this.disponibles().map(h => h.nombre)); e.habs = e.habs.filter(h => ok.has(h)).slice(0, this.cupo.total); const libres = e.nivelesLibro; e.n3 = Math.min(e.n3, Math.floor(libres / 3)); e.n2 = Math.min(e.n2, Math.floor((libres - e.n3 * 3) / 2)); }

  async _prepareContext() {
    if (!this.e) await this.tirarTodo();
    const e = this.e, c = C.CLASES[e.clase], p = C.PUEBLOS[e.pueblo], cars = this.cars, m = Object.fromEntries(CAR.map(k => [k, R.mod(cars[k])])), cupo = this.cupo, n = { guerrero: 0, vagabundo: 0, clerigo: 0, estudiante: 0, [e.clase]: e.nivel }, sb = R.salvacionesBase(n, e.especialidad);
    return {
      e, c, p, series: e.series.map((l, i) => ({ i, puesta: i === e.elegida, valores: l.map((v, j) => ({ k: C.ABREV[CAR[j]], v, m: R.signo(R.mod(v)) })) })), tercero: e.series.length < 3,
      clases: Object.entries(C.CLASES).map(([k, x]) => ({ k, label: x.label, img: `${C.RUTA}/assets/lamina-${k}.webp`, puesta: k === e.clase, pista: { guerrero: tr("helveczia.UI.FuerzaYConstitucion"), vagabundo: tr("helveczia.UI.Destreza"), clerigo: tr("helveczia.UI.Sabiduria"), estudiante: tr("helveczia.UI.Inteligencia") }[k] })), pueblos: Object.entries(C.PUEBLOS).map(([k, x]) => ({ k, label: x.label, img: C.icono(`pueblo-${k}`), puesta: k === e.pueblo })),
      guerrero: e.clase === "guerrero", vagabundo: e.clase === "vagabundo", estudiante: e.clase === "estudiante", clerigo: e.clase === "clerigo", armado: ["guerrero", "vagabundo"].includes(e.clase),
      especialidades: Object.fromEntries(Object.entries(C.ESPECIALIDADES).map(([k, x]) => [k, x.label])), espTexto: C.ESPECIALIDADES[e.especialidad].texto, maestro: e.especialidad === "maestro", grupos: C.GRUPOS,
      aptitudes: Object.entries(C.APTITUDES_VAGABUNDO).map(([k, x]) => ({ k, label: x.label, texto: x.texto, puesta: e.aptitudes.includes(k) })), fes: C.FES, calvinista: e.fe === "calvinista", predestinos: { alta: tr("helveczia.UI.HaciaLaAltaVirtud"), baja: tr("helveczia.UI.HaciaLaBajaVirtud") }, niveles: { 2: tr("helveczia.UI.Nivel2LoHabitual"), 1: tr("helveczia.UI.Nivel1") },
      cupo, elegidas: e.habs.length, faltan: cupo.total - e.habs.length, habs: this.disponibles().map(h => ({ ...h, puesta: e.habs.includes(h.nombre), abrev: C.ABREV[h.car], valor: R.signo(e.nivel + m[h.car]) })), conArtesania: e.habs.includes("Artesanía"), conCiencia: e.habs.includes("Ciencia"), artesanias: Object.fromEntries(C.ARTESANIAS.flat().sort().map(x => [x, x.replace("*", "")])), cienciasLista: Object.fromEntries(C.CIENCIAS.flat().sort((a, b) => a.localeCompare(b, "es")).map(x => [x, x])),
      regalo: [e.pueblo === "aleman" ? tr("helveczia.UI.ArtesaniaAlAzarPCon2", { p: e.oficio.replace("*", "") }) : "", this.cienciasGratis ? tr("helveczia.UI.CienciasAlAzarP", { p: e.ciencias.slice(0, this.cienciasGratis).join(", ") }) : "", e.pueblo === "holandes" ? `${e.cebollas} cebollas` : ""].filter(Boolean),
      pg: Math.max(1, this.dadosPG + e.nivel * (m.con + (p.mods.pgNivel ?? 0))), ataque: { cc: R.signo(R.ataqueBase(n, e.clase === "guerrero" ? e.especialidad : "") + m.fue + (p.mods.cc ?? 0)), dist: R.signo(R.ataqueBase(n, e.clase === "guerrero" ? e.especialidad : "") + m.des) },
      salvaciones: Object.entries(C.SALVACIONES).map(([k, s]) => ({ label: s.label, v: R.signo(sb[k] - (e.clase !== "guerrero" && e.especialidad === "campeon" ? 0 : 0) + m[s.car] + (p.mods[k] ?? 0)) })),
      dinero: this.monedas, deuda: e.deber ? e.prestamo * 2 : 0, armas: ARMAS.filter(a => ![tr("helveczia.UI.Bomba"), tr("helveczia.UI.Canon"), tr("helveczia.UI.BarrilDePolvora"), tr("helveczia.UI.Puno"), tr("helveczia.UI.LuchaLibreSinRestricciones")].includes(a.name)).map(a => ({ n: a.name, dano: a.system.dano, puesta: e.armas.includes(a.name) })),
      libro: { base: 2 - (e.nivel === 1 ? 1 : 0), libres: e.nivelesLibro, unos: e.nivelesLibro - e.n2 * 2 - e.n3 * 3 }, puedeBautizar: !!p.nombres
    };
  }
  async _onFirstRender(c, o) { await super._onFirstRender?.(c, o); this.element.addEventListener("change", ev => this.cambia(ev.target)); }
  cambia({ name, value, checked, type }) {
    const e = this.e;
    if (name === "hab") { e.habs = checked ? [...e.habs, value] : e.habs.filter(h => h !== value); if (e.habs.length > this.cupo.total) { e.habs.pop(); ui.notifications.warn(tr("helveczia.UI.SoloPuedeElegirTotal", { total: this.cupo.total })); } }
    else if (name === "apt") { e.aptitudes = checked ? [...e.aptitudes, value].slice(-2) : e.aptitudes.filter(a => a !== value); }
    else if (name === "arma") e.armas = checked ? [...e.armas, value] : e.armas.filter(a => a !== value);
    else if (["n2", "n3", "nivel"].includes(name)) e[name] = Number(value) || 0;
    else if (type === "checkbox") e[name] = checked;
    else if (name in e) e[name] = value;
    this.#ajustar(); return this.render();
  }
  static async #todo() { await this.tirarTodo(); return this.render(); }
  static #conjunto(ev, el) { this.e.elegida = Number(el.dataset.i); this.#ajustar(); return this.render(); }
  static async #tercero() { this.e.series.push(await this.#serie()); return this.render(); }
  static #clase(ev, el) { this.e.clase = el.dataset.k; this.#ajustar(); return this.render(); }
  static #pueblo(ev, el) { this.e.pueblo = el.dataset.k; if (el.dataset.k === "judio") this.e.fe = "judio"; else if (this.e.fe === "judio") this.e.fe = "catolico"; return this.render(); }
  static #bautizar() { this.e.nombre = nombre(C.PUEBLOS[this.e.pueblo].nombres, this.e.mujer); return this.render(); }
  static async #repetir(ev, el) { await this.tirar(el.dataset.que); return this.render(); }

  /** Datos del actor y objetos, sin tocar nada: así se prueba. `conjuros`: documentos del compendio. */
  async montar(conjuros = []) {
    const e = this.e, items = [], p = C.PUEBLOS[e.pueblo];
    for (const h of e.habs) items.push(h === "Artesanía" ? oficio(e.focoArtesania) : h === "Ciencia" ? ciencia(e.focoCiencia) : itemHabilidad(C.habilidad(h)));
    if (e.pueblo === "aleman") { const o = oficio(e.oficio), ya = items.find(i => i.name === o.name); if (ya) ya.system.bono = 2; else items.push({ ...o, system: { ...o.system, bono: 2 } }); }
    for (const c of e.ciencias.slice(0, this.cienciasGratis)) if (!items.some(i => i.name === `Ciencia (${c})`)) items.push(ciencia(c));
    if (e.clase === "vagabundo") for (const a of e.aptitudes) { items.push(itemAptitud(a, C.APTITUDES_VAGABUNDO[a])); if (a === "leyendas") items.push(itemHabilidad(C.habilidad("Leyendas"))); }
    items.push(objeto(tr("helveczia.UI.RopaDePlebeyo")));
    if (["guerrero", "vagabundo"].includes(e.clase)) for (const a of e.armas) { const d = objeto(a); items.push(d); const m = { bala: tr("helveczia.UI.PolvoraYBalas"), flecha: tr("helveczia.UI.Flechas"), virote: tr("helveczia.UI.Virotes") }[d.system.municion]; if (m && !items.some(i => i.name === m)) items.push(objeto(m)); }
    if (e.clase === "clerigo") items.push(objeto("Rosario"), objeto("Biblia"));
    if (e.pueblo === "holandes") items.push({ name: tr("helveczia.UI.Cebolla"), type: "equipo", img: C.icono("eq-cebolla"), system: { cantidad: e.cebollas, porEspacio: 4, grupo: "Pertrechos", pagina: 18 } });
    const saca = async (nivel, clase, ya) => { const l = conjuros.filter(c => c.system.nivel === nivel && [clase, "ambos"].includes(c.system.clase) && !ya.has(c.name) && !c.name.startsWith("Aguacero")); if (!l.length) return null; const d = structuredClone(l[(await da(`1d${l.length}`)) - 1]); ya.add(d.name); delete d._id; delete d._key; delete d.folder; return d; };
    const ya = new Set(), dia = C.CONJUROS_NIVEL[e.nivel][0];
    if (e.clase === "clerigo") for (let i = 0; i < dia; i++) { const d = await saca(1, "clerigo", ya); if (d) { d.system.memorizado = R.tramoVirtud(e.virtud) === "baja" ? 0 : 1; items.push(d); } }
    if (e.clase === "estudiante") {
      const libro = objeto(tr("helveczia.UI.LibroNormal")); items.push({ ...libro, name: tr("helveczia.UI.LibroDeConjuros") }, { ...structuredClone(libro), name: tr("helveczia.UI.LibroCientifico"), system: { ...libro.system, cantidad: e.libros } });
      let quedan = e.componentes; const pide = [...Array(dia).fill(1), ...Array(e.nivelesLibro - e.n2 * 2 - e.n3 * 3).fill(1), ...Array(e.n2).fill(2), ...Array(e.n3).fill(3)];
      for (const [i, n] of pide.entries()) { const d = await saca(n, "estudiante", ya); if (!d) continue; const alta = R.tramoVirtud(e.virtud) === "alta" && e.fe !== "judio"; if (i < dia) { d.system.memorizado = alta ? 0 : 1; d.system.usos = 1; } else if (quedan >= n) { d.system.usos = 1; quedan -= n; } items.push(d); }
    }
    const cars = this.cars, dados = this.dadosPG, max = Math.max(1, dados + e.nivel * (R.mod(cars.con) + (p.mods.pgNivel ?? 0)));
    return { items, system: {
      caracteristicas: Object.fromEntries(CAR.map(k => [k, { value: cars[k], perdida: 0 }])), niveles: { guerrero: 0, vagabundo: 0, clerigo: 0, estudiante: 0, [e.clase]: e.nivel }, especialidad: e.clase === "guerrero" ? e.especialidad : "", "maestria": { a: e.clase === "guerrero" && e.especialidad === "maestro" ? e.maestria : "", b: "", c: "", eleccion: "dano" },
      pueblo: e.pueblo, fe: e.fe, predestinado: e.fe === "calvinista" ? e.predestinado : "", pg: { value: max, dados, otro: 0 }, virtud: e.virtud, px: C.PX[e.nivel - 1], monedas: { ta: this.monedas, pfg: 0, gr: 0 }, deuda: e.deber ? e.prestamo * 2 : 0, creacion: false
    } };
  }
  static async #terminar() {
    const e = this.e, actor = this.actor;
    if (e.clase === "vagabundo" && e.aptitudes.length < 2) return void ui.notifications.warn(tr("helveczia.UI.UnVagabundoEligeDosEspecializaciones"));
    if (e.habs.filter(h => [tr("helveczia.UI.Artesania"), tr("helveczia.UI.Ciencia")].includes(h)).length > this.cupo.base) return void ui.notifications.warn(tr("helveczia.UI.LasHabilidadesDeVagabundoNoPueden"));
    const pack = game.packs.get(`${C.ID}.conjuros`), conjuros = ["clerigo", "estudiante"].includes(e.clase) && pack ? (await pack.getDocuments()).map(d => d.toObject()) : [];
    const r = await this.montar(conjuros), viejos = actor.items.map(i => i.id);
    if (viejos.length) await actor.deleteEmbeddedDocuments("Item", viejos);
    await actor.createEmbeddedDocuments("Item", r.items);
    const img = `${C.RUTA}/assets/lamina-${e.clase}.webp`, deIcono = actor.img.startsWith(C.RUTA) || actor.img.includes("mystery-man");
    await actor.update({ ...(e.nombre ? { name: e.nombre, "prototypeToken.name": e.nombre } : {}), ...(deIcono ? { img, "prototypeToken.texture.src": `${C.RUTA}/assets/ficha-${e.clase}.webp` } : {}), system: r.system });
    const lineas = [e.cuna, r.system.deuda ? tr("helveczia.UI.DebeDeudaTaEnUnPlazo", { deuda: r.system.deuda }) : "", e.clase === "vagabundo" || e.clase === "guerrero" ? "" : tr("helveczia.UI.LosConjurosInicialesHanSalidoAl")].filter(Boolean);
    await aviso(actor, tr("helveczia.UI.NameSeEchaALosCaminos", { name: actor.name }), tr("helveczia.UI.LabelPDeNivelNivel", { label: C.CLASES[e.clase].label, p: C.PUEBLOS[e.pueblo].label.toLowerCase(), nivel: e.nivel }), { pag: 37, lineas });
    return this.close();
  }
}
