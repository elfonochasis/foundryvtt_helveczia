/** El almanaque del director: compañía, camino, encuentros, tesoros, venenos y nombres. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { nombre } from "./nombres.mjs";
import { ACCIONES, caDe, tirar } from "./tirada.mjs";
import { descansarTodos, nuevaAventura } from "./descanso.mjs";
import { aviso, azar, campo, casilla, miPersonaje, objetivo, opciones, pregunta, tira } from "./tarjetas.mjs";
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
    lineas.push(`Compañía de ${m}: ${l.join(", ")}.`);
    if (await azar(2)) lineas.push(`Los acompañan ${await da("1d6")} seguidores.`);
  }
  return { tipo, quien, cuantos, lineas };
}
/** Tesoro por tipo (183). */
export async function tesoro(tipo) {
  const [forma, medida, t] = C.TESOROS[tipo], r = { tipo, forma, medida, monedas: {}, lineas: [] };
  const cae = async p => await azar(Math.round(p * 12), 12);
  const NOM = { gr: "groschen", pfg: "pfennings", ta: "táleros", credito: "táleros en cartas de crédito" };
  for (const [k, [f, p]] of Object.entries(t)) {
    if (!await cae(p)) continue;
    const n = await da(f);
    if (k in NOM) { r.monedas[k] = n; r.lineas.push(`${n} ${NOM[k]}`); }
    else if (k === "joyas") for (let i = 0; i < n; i++) r.lineas.push(await joya());
    else if (k === "equipo") r.lineas.push(`Equipo o curiosidades: ${n} ${n === 1 ? "tipo" : "tipos"}`);
    else for (let i = 0; i < n; i++) r.lineas.push(`Mágico: ${await magico()}`);
  }
  return r;
}
async function joya(doble = 1) {
  const [t, f] = await uno(C.JOYAS);
  if (f === "x2") return `${await joya(doble * 2)}, con mecanismo`;
  return `${t} de ${await da(f) * doble} tá`;
}
async function magico() {
  const d = await da("1d24"), [, t, f] = C.MAGICOS.find(([m]) => d <= m), n = await da(f);
  let que = "";
  const pack = game.packs?.get(`${C.ID}.${t.startsWith("Componente") || /Pergamino|Libro|Talism|Reliquia/.test(t) ? "conjuros" : "botiquin"}`);
  const grupo = { "Botiquín medicinal": "Botiquín medicinal", "Miscelánea mágica": "Miscelánea mágica" }[t];
  if (pack) { const idx = [...(await pack.getIndex({ fields: ["system.grupo", "system.nivel"] }))].filter(e => !grupo || e.system?.grupo === grupo); if (grupo || /Componente|Pergamino/.test(t)) { const l = []; for (let i = 0; i < Math.min(n, 6); i++) l.push((await uno(idx)).name); que = `: ${l.join(", ")}`; } }
  return `${t}${n > 1 ? ` ×${n}` : ""}${que}`;
}
ACCIONES.repartirTesoro = async d => { const a = miPersonaje(); if (!a) return void ui.notifications.warn("Selecciona la ficha de quien se lo queda."); const m = a.system.monedas; await a.update({ "system.monedas": { ta: m.ta + (d.ta ?? 0) + (d.credito ?? 0), pfg: m.pfg + (d.pfg ?? 0), gr: m.gr + (d.gr ?? 0) } }); return aviso(a, "Botín", `${a.name} guarda las monedas y las cartas de crédito.`); };
ACCIONES.pedida = async d => { const a = miPersonaje(); if (!a) return void ui.notifications.warn("Selecciona la ficha de tu personaje."); return tirar(a, d.tipo, d.clave, { cd: d.cd }); };

export class Almanaque extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = { id: "hz-almanaque", classes: [C.ID, "hz-hoja", "hz-almanaque"], tag: "form", window: { title: "Almanaque del director", icon: "fa-solid fa-book-atlas", resizable: true }, position: { width: 580, height: 820 }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: { abrir(ev, el) { return game.actors.get(el.dataset.id)?.sheet.render({ force: true }); }, pedir: Almanaque.#pedir, px: Almanaque.#px, aventura: Almanaque.#aventura, clima: Almanaque.#clima, prueba: Almanaque.#prueba, encuentro: Almanaque.#encuentro, acampar: Almanaque.#acampar, hex: Almanaque.#hex, ramas: Almanaque.#ramas, tesoro: Almanaque.#tesoro, veneno: Almanaque.#veneno, nombres: Almanaque.#nombres, caida: Almanaque.#caida, trampa: Almanaque.#trampa, descansar() { return descansarTodos(compania()); }, persecucion: Almanaque.#persecucion } };
  static PARTS = { hoja: { template: `${C.RUTA}/templates/almanaque.hbs`, scrollable: [""] } };
  e = { lugar: "caminos", tesoro: "I", pueblo: "aleman", estacion: 0, trampa: "aguja" };
  async _prepareContext() {
    return { e: this.e, pjs: compania().map(a => ({ id: a.id, nombre: a.name, img: a.img, s: a.system, clase: Object.entries(a.system.niveles).filter(([, n]) => n).map(([k, n]) => `${C.CLASES[k].label} ${n}`).join(" / ") || "Sin clase", tramo: R.TRAMOS[a.system.tramo], pct: Math.max(0, Math.round(a.system.pg.value / a.system.pg.max * 100)), deuda: a.system.diablo.length })),
      trampas: Object.fromEntries(Object.entries(C.TRAMPAS).map(([k, t]) => [k, t.label])), lugares: Object.fromEntries(Object.entries(C.LUGARES).map(([k, l]) => [k, l.label])), estaciones: { 0: "Primavera avanzada o verano", 1: "Otoño o primavera temprana", 2: "Invierno" }, tesoros: Object.fromEntries(Object.entries(C.TESOROS).map(([k, [f, m]]) => [k, `${k}: ${f} (${m.toLowerCase()})`])), pueblos: { aleman: "Alemanes", italiano: "Italianos", frances: "Franceses" }, viaje: C.VIAJE.map(([t, d, a, b, c]) => ({ t, d, a, b, c: c ?? "-" })), veneno: C.VENENO.map(([k, n, t]) => ({ k, n, t })) };
  }
  async _onFirstRender(c, o) { await super._onFirstRender?.(c, o); this.element.addEventListener("change", ev => { if (ev.target.name in this.e) this.e[ev.target.name] = ev.target.value; }); }

  static async #pedir() {
    const v = await pregunta({ titulo: "Pedir una tirada", ok: "Pedir", contenido: `${campo("Qué", `<select name="q"><optgroup label="Salvación">${Object.entries(C.SALVACIONES).map(([k, s]) => `<option value="salvacion|${k}">${s.label}</option>`).join("")}</optgroup><optgroup label="Característica">${Object.entries(C.CARACTERISTICAS).map(([k, s]) => `<option value="caracteristica|${k}">${s}</option>`).join("")}</optgroup><optgroup label="Habilidad">${C.HABILIDADES.map(h => `<option value="habilidad|${h.nombre}">${h.nombre}</option>`).join("")}</optgroup></select>`)}${campo("Dificultad", `<select name="cd">${opciones(Object.fromEntries(Object.entries(C.CD).map(([k, t]) => [k, `${t} (${k})`])), 12)}</select>`)}` });
    if (!v) return;
    const [tipo, clave] = v.q.split("|"), t = tipo === "salvacion" ? C.SALVACIONES[clave].label : tipo === "caracteristica" ? C.CARACTERISTICAS[clave] : clave;
    return aviso(null, "El director pide una tirada", `${t}, ${C.CD[v.cd].toLowerCase()}.`, { botones: [{ accion: "pedida", icono: "fa-solid fa-dice-d20", texto: `Tirar ${t}`, tipo, clave, cd: Number(v.cd) }] });
  }
  /** Experiencia (109-110): lo colectivo se divide; lo personal, no. */
  static async #px() {
    const l = compania(); if (!l.length) return void ui.notifications.warn("No hay personajes de jugadores.");
    const v = await pregunta({ titulo: "Repartir experiencia", ok: "Repartir", icono: "fa-solid fa-star", ancho: 480, contenido: `<p>${C.PX_RETO.map((p, i) => `<strong>${i + 1}</strong>: ${p}`).join("; ")}</p>${campo("Niveles de retos y oponentes colectivos", `<input type="text" name="n" placeholder="4, 4, 5">`)}${campo("PX sueltos para todos", `<input type="number" name="x" value="0">`)}<div class="hz-campos">${l.map(a => campo(`${a.name}, personales`, `<input type="number" name="p.${a.id}" value="0">`) + casilla(`a.${a.id}`, "Participa", true)).join("")}</div><p class="hz-secundario">Por hedonismo, 5 PX por pfenning malgastado.</p>` });
    if (!v) return;
    const van = l.filter(a => v[`a.${a.id}`]), comun = String(v.n).split(/[ ,;]+/).filter(Boolean).reduce((s, n) => s + R.pxReto(Number(n) || 1), 0) + (Number(v.x) || 0), parte = Math.floor(comun / Math.max(1, van.length)), lineas = [];
    for (const a of van) { const g = parte + (Number(v[`p.${a.id}`]) || 0), px = a.system.px + g; await a.update({ "system.px": px }); lineas.push(`${a.name}: +${g} (${px}).${a.system.pxSiguiente && px >= a.system.pxSiguiente ? " Puede subir de nivel." : ""}`); }
    await aviso(null, "Experiencia", `${comun} PX entre ${van.length}.`, { lineas, pag: 109 }); return this.render();
  }
  static async #aventura() { for (const a of compania()) await nuevaAventura(a); await aviso(null, "Empieza una aventura", "Se reponen la Suerte del viajero, la suerte de David, la Santa Biblia y los exorcismos, y el destino aciago de los húngaros se tirará de nuevo.", { lineas: compania().filter(a => a.system.diablo.length).map(a => `${a.name} aún debe ${a.system.diablo.length} ${a.system.diablo.length === 1 ? "carta" : "cartas"} al Diablo.`) }); return this.render(); }
  static async #clima() { const d = await da("1d6"), t = d + Number(this.e.estacion); return aviso(null, "El tiempo de hoy", `${C.CLIMA[Math.min(8, t) - 1]}.`, { pag: 126 }); }
  static async #prueba(ev, el) { const n = Number(el.dataset.n), si = await azar(n); if (!si) return aviso(null, "Prueba de encuentro", "Nada ocurre.", { ...secreto, pag: 126 }); return Almanaque.#encuentro.call(this); }
  static async #encuentro() { const x = await encuentro(this.e.lugar); return aviso(null, "Encuentro", `${x.cuantos} × ${x.quien}`, { ...secreto, lineas: [`${C.LUGARES[this.e.lugar].label}: ${x.tipo.toLowerCase()}.`, ...x.lineas], pag: 172 }); }
  /** Supervivencia decide cuántas pruebas de encuentro hay por noche (126). */
  static async #acampar() {
    const a = miPersonaje() ?? (canvas.tokens?.controlled[0]?.actor); if (!a) return void ui.notifications.warn("Selecciona la ficha de quien busca dónde acampar.");
    return tirar(a, "habilidad", "Supervivencia", { cd: 0, titulo: "Buscar dónde acampar", tras: async r => { const n = { "": 3, Normal: 2, "Difícil": 1, Heroica: 0 }[r.grado], pasa = []; for (let i = 0; i < n; i++) pasa.push(await azar(1)); const guardias = ["primera", "segunda", "tercera"].sort(() => Math.random() - .5).slice(0, n); const hay = guardias.filter((_, i) => pasa[i]); await aviso(null, "La noche", hay.length ? `Encuentro en la ${hay.join(" y la ")} guardia.` : "La noche pasa sin nada reseñable.", { ...secreto, lineas: [`${n} pruebas de encuentro.`], pag: 126 }); return { lineas: [n ? `${n} ${n === 1 ? "prueba" : "pruebas"} de encuentro esta noche.` : "La compañía está completamente a salvo."] }; } });
  }
  /** Poblar un hexágono (125). */
  static async #hex() {
    const tira1 = async () => { const r = [], ruina = await azar(1), guarida = await azar(1); if (ruina) r.push("Ruina: un lugar físico de interés."); if (guarida) { if (await azar(2)) r.push("Guarida: una granja familiar."); else { const t = await uno(["Bestias salvajes", "Los muertos", "Amigos del Diablo", "Curiosums", "Cosas maravillosas"]); r.push(`Guarida: ${(await uno(C.ENCUENTROS[t]))[0]}.`); } } return r; };
    const l = await tira1(); if (l.length) l.push(...(await tira1()).map(t => `Secundaria. ${t}`));
    return aviso(null, "Hexágono", l.length ? "" : "Nada fijo en este hexágono.", { ...secreto, lineas: l, pag: 125 });
  }
  static async #ramas() { const v = await pregunta({ titulo: "A través de ramas y arbustos", ok: "Tirar", contenido: `${campo("Nivel", `<input type="number" name="n" value="2" min="1" max="6">`)}${campo("Camino", `<select name="c">${opciones({ 0: "Campo a través", 1: "Es un camino", 2: "Es un camino principal" }, 0)}</select>`)}${casilla("v", "Virtud alta o baja")}${casilla("g", "Tira toda la compañía junta")}` }); if (!v) return; const t = await da("1d12") + Math.floor(Number(v.n) / 3) + Number(v.c) + (v.v ? 1 : 0); return aviso(null, "A través de ramas y arbustos", v.g && t <= 3 ? "La compañía se pierde en los bosques infinitos y sigue sus aventuras en un lugar desconocido." : C.RAMAS.find(([m]) => t <= m)[1], { lineas: [`Resultado: ${t}.`], pag: 62 }); }
  static async #tesoro() { const t = await tesoro(this.e.tesoro); return aviso(null, `Tesoro ${t.tipo}: ${t.forma.toLowerCase()}`, t.lineas.length ? "" : "No hay nada de valor.", { ...secreto, lineas: t.lineas, pag: 183, botones: Object.keys(t.monedas).length ? [{ accion: "repartirTesoro", icono: "fa-solid fa-sack-dollar", texto: "Quedarse las monedas", una: true, ...t.monedas }] : [] }); }
  /** Venenos por puntos (111-112). */
  static async #veneno() {
    const v = await pregunta({ titulo: "Elaborar un veneno", ok: "Calcular", icono: "fa-solid fa-flask", contenido: `${campo("Dados de daño, sumando los dos efectos", `<input type="number" name="d6" min="0" value="2">`)}${campo("Efectos especiales", `<input type="number" name="especial" min="0" value="0">`)}${casilla("administracion", "Inhalado o de contacto: 1")}${casilla("insipido", "Insípido o inodoro: 1")}${campo("Efectos funestos (parálisis, ceguera...): 2 cada uno", `<input type="number" name="funesto" min="0" value="0">`)}${casilla("potente", "Potente, con salvación Difícil: 2")}` });
    if (!v) return; const p = Number(v.d6) + Number(v.especial) + (v.administracion ? 1 : 0) + (v.insipido ? 1 : 0) + 2 * Number(v.funesto) + (v.potente ? 2 : 0), x = R.veneno(p);
    return aviso(null, `Veneno de ${p} puntos`, `Elaborar veneno, ${C.CD[x.cd].toLowerCase()}. Materias primas: ${R.precio(x.materias)}. Preparado: ${R.precio(x.final)}.`, { pag: 112, botones: [{ accion: "elaborar", icono: "fa-solid fa-flask", texto: "Elaborarlo", cd: x.cd }] });
  }
  static async #nombres() { const l = []; for (let i = 0; i < 4; i++) l.push(`${nombre(this.e.pueblo)} / ${nombre(this.e.pueblo, true)}`); for (let i = 0; i < 2; i++) l.push(`Helvéczios: ${nombre(this.e.pueblo, false, true)} / ${nombre(this.e.pueblo, true, true)}`); return aviso(null, "Nombres", "", { ...secreto, lineas: l, pag: 193 }); }
  static async #caida() { const v = await pregunta({ titulo: "Caída", ok: "Tirar", contenido: `${campo("Altura en pies (10' son 3 m)", `<input type="number" name="p" value="10" min="0" step="10">`)}${campo("Dados que evita (Saltar: 1 Normal, 2 Difícil, 3 Heroica)", `<input type="number" name="q" value="0" min="0">`)}` }); if (!v) return; const n = Math.max(0, Math.floor(Number(v.p) / 10) - Number(v.q)); if (!n) return aviso(null, "Caída", "Cae sin hacerse daño.", { pag: 111 }); const r = await tira(`${n}d6`); return aviso(null, "Caída", `${r.total} de daño.`, { lineas: [`${n}d6`], rolls: [r], pag: 111, botones: [{ accion: "dano", icono: "fa-solid fa-droplet", texto: `Aplicar ${r.total}`, n: r.total }] }); }
  /** Trampas (112): ataca al marcado, o pide la salvación. */
  static async #trampa() {
    const t = C.TRAMPAS[this.e.trampa], b = objetivo(), ca = b ? caDe(b.actor, {}) : null, lineas = [], botones = [], rolls = [];
    let total = 0, da = false;
    if (t.ataque) for (let i = 0, n = t.veces ? await tira(t.veces).then(x => x.total) : 1; i < n; i++) {
      const r = await tira("1d20"), d = await tira(t.dano), si = R.acierta(r.total, r.total + t.ataque, ca); rolls.push(r, d);
      if (si !== false) { total += d.total; da = true; }
      lineas.push(`Ataque ${r.total + t.ataque}${ca === null ? "" : si ? ", acierta" : ", falla"}: ${d.total} de daño.`);
    } else if (t.dano) { const d = await tira(t.dano); rolls.push(d); total = d.total; lineas.push(`${total} de daño${t.mitad ? ", o la mitad si salva" : " si no salva"}.`); }
    if (t.nota) lineas.push(t.nota);
    if (t.salva) botones.push({ accion: "salvar", icono: "fa-solid fa-shield-halved", texto: `Salvar: ${C.SALVACIONES[t.salva].label}`, clave: t.salva, cd: 12, conjuro: t.label.toLowerCase(), mitad: t.mitad });
    if (total) botones.push({ accion: "dano", icono: "fa-solid fa-droplet", texto: `Aplicar ${total}`, uuid: b?.uuid, n: total }, t.mitad && { accion: "dano", icono: "fa-solid fa-droplet-slash", texto: `Aplicar la mitad (${Math.floor(total / 2)})`, uuid: b?.uuid, n: Math.floor(total / 2) });
    if (t.veneno && da) botones.push({ accion: "veneno", icono: "fa-solid fa-skull-crossbones", texto: "Veneno: Bravura Normal", uuid: b?.uuid, ...t.veneno });
    return aviso(null, t.label, b ? `Contra ${b.nombre}.` : "", { lineas, botones, rolls, pag: 112 });
  }
  /** Huida y persecución: iniciativa enfrentada sin modificar (47). */
  static async #persecucion() { const a = await da("1d20"), b = await da("1d20"), g = R.enfrentada(a, b); return aviso(null, "Persecución", g > 0 ? "Los fugitivos se zafan de sus perseguidores." : g < 0 ? "Los perseguidores los alcanzan." : "Nadie saca ventaja. Tras tres rondas sin alcanzarlos, quedan atrás.", { lineas: [`Fugitivos ${a}, perseguidores ${b}.`], pag: 47 }); }
}
ACCIONES.elaborar = async d => { const a = miPersonaje(); if (!a) return void ui.notifications.warn("Selecciona la ficha de quien lo elabora."); return tirar(a, "habilidad", "Elaborar veneno", { cd: d.cd, tras: async r => ({ lineas: [r.exito ? `Consigue ${await da(R.dosisVeneno(d.cd, r.total))} dosis.` : "Se pierden los materiales, no sirve o lo prueba quien lo hizo."] }) }); };
let panel = null;
export const abrirAlmanaque = () => (panel ??= new Almanaque()).render({ force: true });
export const refrescarAlmanaque = foundry.utils.debounce(() => { if (panel?.rendered) panel.render(); }, 100);
