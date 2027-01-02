/** El almanaque del director: compañía, camino, encuentros, tesoros, venenos y nombres. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { nombre } from "./nombres.mjs";
import { ACCIONES, caDe, tirar } from "./tirada.mjs";
import { descansarTodos, nuevaAventura } from "./descanso.mjs";
import { aviso, azar, campo, casilla, miPersonaje, objetivo, opciones, pregunta, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const da = async f => (await tira(f)).total;
const uno = async l => l[(await da(`1d${l.length}`)) - 1];
const secreto = { modo: "gm" };
export const compania = () => game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);

/** Encuentro: 1d6 y 1d12 para el tipo, 1d24 para quién y cuántos (172-174). */
export async function encuentro(lugar) {
  const d6 = await da("1d6"), d12 = await da("1d12"), tipo = R.tipoEncuentro(lugar, d6, d12), t = C.ENCUENTROS[tipo], [quien, n] = await uno(t), cuantos = await da(n), lineas = [];
  if (tipo === "Aventureros") {
    const m = await da("1d6+1"), l = [];
    for (let i = 0; i < m; i++) l.push(`${(await uno(t))[0]} ${(await da("1d6")) <= 4 ? await da("1d3") : await da("1d3+3")}`);
    lineas.push(tr("helveczia.UI.CompaniaDeMP", { m, p: l.join(", ") }));
    if (await azar(2)) lineas.push(tr("helveczia.UI.LosAcompananPSeguidores", { p: await da("1d6") }));
  }
  return { tipo, quien, cuantos, lineas };
}
/** Tesoro por tipo (183). */
export async function tesoro(tipo) {
  const [forma, medida, t] = C.TESOROS[tipo], r = { tipo, forma, medida, monedas: {}, lineas: [] };
  const cae = async p => await azar(Math.round(p * 12), 12);
  const NOM = { gr: "groschen", pfg: "pfennings", ta: tr("helveczia.UI.Taleros2"), credito: tr("helveczia.UI.TalerosEnCartasDeCredito") };
  for (const [k, [f, p]] of Object.entries(t)) {
    if (!await cae(p)) continue;
    const n = await da(f);
    if (k in NOM) { r.monedas[k] = n; r.lineas.push(`${n} ${NOM[k]}`); }
    else if (k === "joyas") for (let i = 0; i < n; i++) r.lineas.push(await joya());
    else if (k === "equipo") r.lineas.push(tr("helveczia.UI.EquipoOCuriosidadesNP", { n, p: n === 1 ? tr("helveczia.UI.Tipo2") : tr("helveczia.UI.Tipos") }));
    else for (let i = 0; i < n; i++) r.lineas.push(tr("helveczia.UI.MagicoP", { p: await magico() }));
  }
  return r;
}
async function joya(doble = 1) {
  const [t, f] = await uno(C.JOYAS);
  if (f === "x2") return tr("helveczia.UI.PConMecanismo", { p: await joya(doble * 2) });
  return tr("helveczia.UI.TDeDobleTa", { t, doble: await da(f) * doble });
}
async function magico() {
  const d = await da("1d24"), [, t, f] = C.MAGICOS.find(([m]) => d <= m), n = await da(f);
  let que = "";
  const pack = game.packs?.get(`${C.ID}.${t.startsWith("Componente") || /Pergamino|Libro|Talism|Reliquia/.test(t) ? "conjuros" : "botiquin"}`);
  const grupo = { "Botiquín medicinal": tr("helveczia.UI.BotiquinMedicinal"), "Miscelánea mágica": tr("helveczia.UI.MiscelaneaMagica") }[t];
  if (pack) { const idx = [...(await pack.getIndex({ fields: ["system.grupo", "system.nivel"] }))].filter(e => !grupo || e.system?.grupo === grupo); if (grupo || /Componente|Pergamino/.test(t)) { const l = []; for (let i = 0; i < Math.min(n, 6); i++) l.push((await uno(idx)).name); que = `: ${l.join(", ")}`; } }
  return `${t}${n > 1 ? ` ×${n}` : ""}${que}`;
}
ACCIONES.repartirTesoro = async d => { const a = miPersonaje(); if (!a) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeQuienSe")); const m = a.system.monedas; await a.update({ "system.monedas": { ta: m.ta + (d.ta ?? 0) + (d.credito ?? 0), pfg: m.pfg + (d.pfg ?? 0), gr: m.gr + (d.gr ?? 0) } }); return aviso(a, tr("helveczia.UI.Botin"), tr("helveczia.UI.NameGuardaLasMonedasYLas", { name: a.name })); };
ACCIONES.pedida = async d => { const a = miPersonaje(); if (!a) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeTuPersonaje")); return tirar(a, d.tipo, d.clave, { cd: d.cd }); };

export class Almanaque extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = { id: "hz-almanaque", classes: ["helveczia", "hz-hoja", "hz-almanaque"], tag: "form", window: { title: "helveczia.UI.AlmanaqueDelDirector", icon: "fa-solid fa-book-atlas", resizable: true }, position: { width: 580, height: 820 }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: { abrir(ev, el) { return game.actors.get(el.dataset.id)?.sheet.render({ force: true }); }, pedir: Almanaque.#pedir, px: Almanaque.#px, aventura: Almanaque.#aventura, clima: Almanaque.#clima, prueba: Almanaque.#prueba, encuentro: Almanaque.#encuentro, acampar: Almanaque.#acampar, hex: Almanaque.#hex, ramas: Almanaque.#ramas, tesoro: Almanaque.#tesoro, veneno: Almanaque.#veneno, nombres: Almanaque.#nombres, caida: Almanaque.#caida, trampa: Almanaque.#trampa, descansar() { return descansarTodos(compania()); }, persecucion: Almanaque.#persecucion } };
  static PARTS = { hoja: { template: `${C.RUTA}/templates/almanaque.hbs`, scrollable: [""] } };
  e = { lugar: "caminos", tesoro: "I", pueblo: "aleman", estacion: 0, trampa: "aguja" };
  async _prepareContext() {
    return { e: this.e, pjs: compania().map(a => ({ id: a.id, nombre: a.name, img: a.img, s: a.system, clase: Object.entries(a.system.niveles).filter(([, n]) => n).map(([k, n]) => `${C.CLASES[k].label} ${n}`).join(" / ") || tr("helveczia.UI.SinClase"), tramo: R.TRAMOS[a.system.tramo], pct: Math.max(0, Math.round(a.system.pg.value / a.system.pg.max * 100)), deuda: a.system.diablo.length })),
      trampas: Object.fromEntries(Object.entries(C.TRAMPAS).map(([k, t]) => [k, t.label])), lugares: Object.fromEntries(Object.entries(C.LUGARES).map(([k, l]) => [k, l.label])), estaciones: { 0: tr("helveczia.UI.PrimaveraAvanzadaOVerano"), 1: tr("helveczia.UI.OtonoOPrimaveraTemprana"), 2: tr("helveczia.UI.Invierno") }, tesoros: Object.fromEntries(Object.entries(C.TESOROS).map(([k, [f, m]]) => [k, `${k}: ${f} (${m.toLowerCase()})`])), pueblos: { aleman: tr("helveczia.UI.Alemanes"), italiano: tr("helveczia.UI.Italianos"), frances: tr("helveczia.UI.Franceses") }, viaje: C.VIAJE.map(([t, d, a, b, c]) => ({ t, d, a, b, c: c ?? "-" })), veneno: C.VENENO.map(([k, n, t]) => ({ k, n, t })) };
  }
  async _onFirstRender(c, o) { await super._onFirstRender?.(c, o); this.element.addEventListener("change", ev => { if (ev.target.name in this.e) this.e[ev.target.name] = ev.target.value; }); }

  static async #pedir() {
    const v = await pregunta({ titulo: tr("helveczia.UI.PedirUnaTirada"), ok: "Pedir", contenido: `${campo(tr("helveczia.UI.Que"), `<select name="q"><optgroup label="${tr("helveczia.UI.Salvacion")}">${Object.entries(C.SALVACIONES).map(([k, s]) => `<option value="salvacion|${k}">${s.label}</option>`).join("")}</optgroup><optgroup label="${tr("helveczia.UI.Caracteristica")}">${Object.entries(C.CARACTERISTICAS).map(([k, s]) => `<option value="caracteristica|${k}">${s}</option>`).join("")}</optgroup><optgroup label="${tr("helveczia.UI.Habilidad")}">${C.HABILIDADES.map(h => `<option value="habilidad|${h.nombre}">${h.nombre}</option>`).join("")}</optgroup></select>`)}${campo("Dificultad", `<select name="cd">${opciones(Object.fromEntries(Object.entries(C.CD).map(([k, t]) => [k, `${t} (${k})`])), 12)}</select>`)}` });
    if (!v) return;
    const [tipo, clave] = v.q.split("|"), t = tipo === "salvacion" ? C.SALVACIONES[clave].label : tipo === "caracteristica" ? C.CARACTERISTICAS[clave] : clave;
    return aviso(null, tr("helveczia.UI.ElDirectorPideUnaTirada"), `${t}, ${C.CD[v.cd].toLowerCase()}.`, { botones: [{ accion: "pedida", icono: "fa-solid fa-dice-d20", texto: tr("helveczia.UI.TirarT", { t }), tipo, clave, cd: Number(v.cd) }] });
  }
  /** Experiencia (109-110): lo colectivo se divide; lo personal, no. */
  static async #px() {
    const l = compania(); if (!l.length) return void ui.notifications.warn(tr("helveczia.UI.NoHayPersonajesDeJugadores"));
    const v = await pregunta({ titulo: tr("helveczia.UI.RepartirExperiencia"), ok: "Repartir", icono: "fa-solid fa-star", ancho: 480, contenido: `<p>${C.PX_RETO.map((p, i) => `<strong>${i + 1}</strong>: ${p}`).join("; ")}</p>${campo(tr("helveczia.UI.NivelesDeRetosYOponentesColectivos"), `<input type="text" name="n" placeholder="4, 4, 5">`)}${campo(tr("helveczia.UI.PxSueltosParaTodos"), `<input type="number" name="x" value="0">`)}<div class="hz-campos">${l.map(a => campo(`${a.name}, personales`, `<input type="number" name="p.${a.id}" value="0">`) + casilla(`a.${a.id}`, "Participa", true)).join("")}</div><p class="hz-secundario">${tr("helveczia.UI.PorHedonismo5PxPorPfenning")}</p>` });
    if (!v) return;
    const van = l.filter(a => v[`a.${a.id}`]), comun = String(v.n).split(/[ ,;]+/).filter(Boolean).reduce((s, n) => s + R.pxReto(Number(n) || 1), 0) + (Number(v.x) || 0), parte = Math.floor(comun / Math.max(1, van.length)), lineas = [];
    for (const a of van) { const g = parte + (Number(v[`p.${a.id}`]) || 0), px = a.system.px + g; await a.update({ "system.px": px }); lineas.push(`${a.name}: +${g} (${px}).${a.system.pxSiguiente && px >= a.system.pxSiguiente ? tr("helveczia.UI.PuedeSubirDeNivel") : ""}`); }
    await aviso(null, "Experiencia", `${comun} PX entre ${van.length}.`, { lineas, pag: 109 }); return this.render();
  }
  static async #aventura() { for (const a of compania()) await nuevaAventura(a); await aviso(null, tr("helveczia.UI.EmpiezaUnaAventura"), tr("helveczia.UI.SeReponenLaSuerteDelViajero"), { lineas: compania().filter(a => a.system.diablo.length).map(a => tr("helveczia.UI.NameAunDebeLengthPAl", { name: a.name, length: a.system.diablo.length, p: a.system.diablo.length === 1 ? tr("helveczia.UI.Carta") : tr("helveczia.UI.Cartas") })) }); return this.render(); }
  static async #clima() { const d = await da("1d6"), t = d + Number(this.e.estacion); return aviso(null, tr("helveczia.UI.ElTiempoDeHoy"), `${C.CLIMA[Math.min(8, t) - 1]}.`, { pag: 126 }); }
  static async #prueba(ev, el) { const n = Number(el.dataset.n), si = await azar(n); if (!si) return aviso(null, tr("helveczia.UI.PruebaDeEncuentro"), tr("helveczia.UI.NadaOcurre"), { ...secreto, pag: 126 }); return Almanaque.#encuentro.call(this); }
  static async #encuentro() { const x = await encuentro(this.e.lugar); return aviso(null, "Encuentro", `${x.cuantos} × ${x.quien}`, { ...secreto, lineas: [`${C.LUGARES[this.e.lugar].label}: ${x.tipo.toLowerCase()}.`, ...x.lineas], pag: 172 }); }
  /** Supervivencia decide cuántas pruebas de encuentro hay por noche (126). */
  static async #acampar() {
    const a = miPersonaje() ?? (canvas.tokens?.controlled[0]?.actor); if (!a) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeQuienBusca"));
    return tirar(a, "habilidad", "Supervivencia", { cd: 0, titulo: tr("helveczia.UI.BuscarDondeAcampar"), tras: async r => { const n = { "": 3, Normal: 2, "Difícil": 1, Heroica: 0 }[r.grado], pasa = []; for (let i = 0; i < n; i++) pasa.push(await azar(1)); const guardias = ["primera", "segunda", "tercera"].sort(() => Math.random() - .5).slice(0, n); const hay = guardias.filter((_, i) => pasa[i]); await aviso(null, tr("helveczia.UI.LaNoche"), hay.length ? tr("helveczia.UI.EncuentroEnLaPGuardia", { p: hay.join(" y la ") }) : tr("helveczia.UI.LaNochePasaSinNadaResenable"), { ...secreto, lineas: [tr("helveczia.UI.NPruebasDeEncuentro", { n })], pag: 126 }); return { lineas: [n ? tr("helveczia.UI.NPDeEncuentroEstaNoche", { n, p: n === 1 ? tr("helveczia.UI.Prueba") : tr("helveczia.UI.Pruebas") }) : tr("helveczia.UI.LaCompaniaEstaCompletamenteASalvo")] }; } });
  }
  /** Poblar un hexágono (125). */
  static async #hex() {
    const tira1 = async () => { const r = [], ruina = await azar(1), guarida = await azar(1); if (ruina) r.push(tr("helveczia.UI.RuinaUnLugarFisicoDeInteres")); if (guarida) { if (await azar(2)) r.push(tr("helveczia.UI.GuaridaUnaGranjaFamiliar")); else { const t = await uno([tr("helveczia.UI.BestiasSalvajes"), tr("helveczia.UI.LosMuertos"), tr("helveczia.UI.AmigosDelDiablo"), tr("helveczia.UI.Curiosums"), tr("helveczia.UI.CosasMaravillosas")]); r.push(tr("helveczia.UI.GuaridaP", { p: (await uno(C.ENCUENTROS[t]))[0] })); } } return r; };
    const l = await tira1(); if (l.length) l.push(...(await tira1()).map(t => tr("helveczia.UI.SecundariaT", { t })));
    return aviso(null, tr("helveczia.UI.Hexagono"), l.length ? "" : tr("helveczia.UI.NadaFijoEnEsteHexagono"), { ...secreto, lineas: l, pag: 125 });
  }
  static async #ramas() { const v = await pregunta({ titulo: tr("helveczia.UI.ATravesDeRamasYArbustos"), ok: "Tirar", contenido: `${campo("Nivel", `<input type="number" name="n" value="2" min="1" max="6">`)}${campo("Camino", `<select name="c">${opciones({ 0: tr("helveczia.UI.CampoATraves"), 1: tr("helveczia.UI.EsUnCamino"), 2: tr("helveczia.UI.EsUnCaminoPrincipal") }, 0)}</select>`)}${casilla("v", tr("helveczia.UI.VirtudAltaOBaja"))}${casilla("g", tr("helveczia.UI.TiraTodaLaCompaniaJunta"))}` }); if (!v) return; const t = await da("1d12") + Math.floor(Number(v.n) / 3) + Number(v.c) + (v.v ? 1 : 0); return aviso(null, tr("helveczia.UI.ATravesDeRamasYArbustos"), v.g && t <= 3 ? tr("helveczia.UI.LaCompaniaSePierdeEnLos") : C.RAMAS.find(([m]) => t <= m)[1], { lineas: [tr("helveczia.UI.ResultadoT", { t })], pag: 62 }); }
  static async #tesoro() { const t = await tesoro(this.e.tesoro); return aviso(null, tr("helveczia.UI.TesoroTipoP", { tipo: t.tipo, p: t.forma.toLowerCase() }), t.lineas.length ? "" : tr("helveczia.UI.NoHayNadaDeValor"), { ...secreto, lineas: t.lineas, pag: 183, botones: Object.keys(t.monedas).length ? [{ accion: "repartirTesoro", icono: "fa-solid fa-sack-dollar", texto: tr("helveczia.UI.QuedarseLasMonedas"), una: true, ...t.monedas }] : [] }); }
  /** Venenos por puntos (111-112). */
  static async #veneno() {
    const v = await pregunta({ titulo: tr("helveczia.UI.ElaborarUnVeneno"), ok: "Calcular", icono: "fa-solid fa-flask", contenido: `${campo(tr("helveczia.UI.DadosDeDanoSumandoLosDos"), `<input type="number" name="d6" min="0" value="2">`)}${campo(tr("helveczia.UI.EfectosEspeciales"), `<input type="number" name="especial" min="0" value="0">`)}${casilla("administracion", tr("helveczia.UI.InhaladoODeContacto1"))}${casilla("insipido", tr("helveczia.UI.InsipidoOInodoro1"))}${campo(tr("helveczia.UI.EfectosFunestosParalisisCeguera2Cada"), `<input type="number" name="funesto" min="0" value="0">`)}${casilla("potente", tr("helveczia.UI.PotenteConSalvacionDificil2"))}` });
    if (!v) return; const p = Number(v.d6) + Number(v.especial) + (v.administracion ? 1 : 0) + (v.insipido ? 1 : 0) + 2 * Number(v.funesto) + (v.potente ? 2 : 0), x = R.veneno(p);
    return aviso(null, tr("helveczia.UI.VenenoDePPuntos", { p }), tr("helveczia.UI.ElaborarVenenoPMateriasPrimasMaterias", { p: C.CD[x.cd].toLowerCase(), materias: R.precio(x.materias), final: R.precio(x.final) }), { pag: 112, botones: [{ accion: "elaborar", icono: "fa-solid fa-flask", texto: tr("helveczia.UI.Elaborarlo"), cd: x.cd }] });
  }
  static async #nombres() { const l = []; for (let i = 0; i < 4; i++) l.push(`${nombre(this.e.pueblo)} / ${nombre(this.e.pueblo, true)}`); for (let i = 0; i < 2; i++) l.push(tr("helveczia.UI.HelvecziosValorValor2", { valor: nombre(this.e.pueblo, false, true), valor2: nombre(this.e.pueblo, true, true) })); return aviso(null, "Nombres", "", { ...secreto, lineas: l, pag: 193 }); }
  static async #caida() { const v = await pregunta({ titulo: tr("helveczia.UI.Caida"), ok: "Tirar", contenido: `${campo(tr("helveczia.UI.AlturaEnPies10Son3"), `<input type="number" name="p" value="10" min="0" step="10">`)}${campo(tr("helveczia.UI.DadosQueEvitaSaltar1Normal"), `<input type="number" name="q" value="0" min="0">`)}` }); if (!v) return; const n = Math.max(0, Math.floor(Number(v.p) / 10) - Number(v.q)); if (!n) return aviso(null, tr("helveczia.UI.Caida"), tr("helveczia.UI.CaeSinHacerseDano"), { pag: 111 }); const r = await tira(`${n}d6`); return aviso(null, tr("helveczia.UI.Caida"), tr("helveczia.UI.TotalDeDano", { total: r.total }), { lineas: [`${n}d6`], rolls: [r], pag: 111, botones: [{ accion: "dano", icono: "fa-solid fa-droplet", texto: tr("helveczia.UI.AplicarTotal", { total: r.total }), n: r.total }] }); }
  /** Trampas (112): ataca al marcado, o pide la salvación. */
  static async #trampa() {
    const t = C.TRAMPAS[this.e.trampa], b = objetivo(), ca = b ? caDe(b.actor, {}) : null, lineas = [], botones = [], rolls = [];
    let total = 0, da = false;
    if (t.ataque) for (let i = 0, n = t.veces ? await tira(t.veces).then(x => x.total) : 1; i < n; i++) {
      const r = await tira("1d20"), d = await tira(t.dano), si = R.acierta(r.total, r.total + t.ataque, ca); rolls.push(r, d);
      if (si !== false) { total += d.total; da = true; }
      lineas.push(tr("helveczia.UI.AtaqueAtaquePTotalDeDano", { ataque: r.total + t.ataque, p: ca === null ? "" : si ? ", acierta" : ", falla", total: d.total }));
    } else if (t.dano) { const d = await tira(t.dano); rolls.push(d); total = d.total; lineas.push(tr("helveczia.UI.TotalDeDanoP", { total, p: t.mitad ? tr("helveczia.UI.OLaMitadSiSalva") : tr("helveczia.UI.SiNoSalva") })); }
    if (t.nota) lineas.push(t.nota);
    if (t.salva) botones.push({ accion: "salvar", icono: "fa-solid fa-shield-halved", texto: tr("helveczia.UI.SalvarLabel", { label: C.SALVACIONES[t.salva].label }), clave: t.salva, cd: 12, conjuro: t.label.toLowerCase(), mitad: t.mitad });
    if (total) botones.push({ accion: "dano", icono: "fa-solid fa-droplet", texto: tr("helveczia.UI.AplicarTotal", { total }), uuid: b?.uuid, n: total }, t.mitad && { accion: "dano", icono: "fa-solid fa-droplet-slash", texto: tr("helveczia.UI.AplicarLaMitadP", { p: Math.floor(total / 2) }), uuid: b?.uuid, n: Math.floor(total / 2) });
    if (t.veneno && da) botones.push({ accion: "veneno", icono: "fa-solid fa-skull-crossbones", texto: tr("helveczia.UI.VenenoBravuraNormal"), uuid: b?.uuid, ...t.veneno });
    return aviso(null, t.label, b ? tr("helveczia.UI.ContraNombre", { nombre: b.nombre }) : "", { lineas, botones, rolls, pag: 112 });
  }
  /** Huida y persecución: iniciativa enfrentada sin modificar (47). */
  static async #persecucion() { const a = await da("1d20"), b = await da("1d20"), g = R.enfrentada(a, b); return aviso(null, tr("helveczia.UI.Persecucion"), g > 0 ? tr("helveczia.UI.LosFugitivosSeZafanDeSus") : g < 0 ? tr("helveczia.UI.LosPerseguidoresLosAlcanzan") : tr("helveczia.UI.NadieSacaVentajaTrasTresRondas"), { lineas: [tr("helveczia.UI.FugitivosAPerseguidoresB", { a, b })], pag: 47 }); }
}
ACCIONES.elaborar = async d => { const a = miPersonaje(); if (!a) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeQuienLo")); return tirar(a, "habilidad", tr("helveczia.UI.ElaborarVeneno"), { cd: d.cd, tras: async r => ({ lineas: [r.exito ? tr("helveczia.UI.ConsiguePDosis", { p: await da(R.dosisVeneno(d.cd, r.total)) }) : tr("helveczia.UI.SePierdenLosMaterialesNoSirve")] }) }); };
let panel = null;
export const abrirAlmanaque = () => (panel ??= new Almanaque()).render({ force: true });
export const refrescarAlmanaque = foundry.utils.debounce(() => { if (panel?.rendered) panel.render(); }, 100);
