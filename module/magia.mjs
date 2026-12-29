/** Conjuros, memorización, componentes, curación y exorcismo (52-57). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { itemEstado } from "./objetos.mjs";
import { ACCIONES, atacar, curar, tirar } from "./tirada.mjs";
import { aviso, campo, casilla, enMano, nota, objetivos, opciones, pregunta, tira } from "./tarjetas.mjs";

const estudiante = (a, i) => i.system.clase === "estudiante" || i.system.clase === "ambos" && a.system.niveles.clerigo === 0;
/** Espacios de memoria: los que hay, los usados por conjuros y los gastados en curar. */
export function memoria(actor) {
  const s = actor.system, cs = actor.items.filter(i => i.type === "conjuro");
  return [1, 2, 3].map(n => {
    const max = s.magia.huecos[n - 1], usados = cs.filter(i => i.system.nivel === n && !i.system.extra).reduce((t, i) => t + i.system.memorizado, 0), sanados = s.sanar[n];
    const extraMax = Math.max(s.magia.extraClerigo[n - 1], s.magia.extraEstudiante[n - 1]), extras = cs.filter(i => i.system.nivel === n && i.system.extra).length;
    return { n, max, usados, sanados, libres: Math.max(0, max - usados - sanados), extraMax, extras };
  });
}
/** ¿Le deja su Virtud aprender? (24, 40, 42) */
export function vedado(actor, clase) {
  const s = actor.system;
  if (clase === "estudiante" && s.tramo === "alta" && s.fe !== "judio") return "Con alta Virtud no se pueden aprender conjuros de estudiante.";
  if (clase === "clerigo" && s.tramo === "baja") return "Con baja Virtud no se pueden aprender conjuros de clérigo.";
  return "";
}

/** Ficha del conjuro en el chat, con tiradas y salvaciones. */
async function tarjeta(actor, item, { lineas = [], mas = [], nivel = actor.nivelLanzador } = {}) {
  const c = item.system, botones = [];
  const f = c.salvacion.match(/Bravura|Agilidad|Tentación/g) ?? [], cd = /Difícil/.test(c.salvacion) ? 18 : 12;
  for (const n of [...new Set(f)]) botones.push({ accion: "salvar", icono: "fa-solid fa-shield-halved", texto: `Salvar: ${n}${cd === 18 ? " Difícil" : ""}`, clave: Object.keys(C.SALVACIONES).find(k => C.SALVACIONES[k].label === n), cd, conjuro: item.name, condicion: c.condicion, mitad: /½/.test(c.salvacion) });
  if (c.dano && c.ataque !== "toque") botones.push({ accion: "danoConjuro", icono: "fa-solid fa-burst", texto: `Daño ${formula(c.dano, nivel, actor)}`, formula: formula(c.dano, nivel, actor), conjuro: item.name, mitad: /½/.test(c.salvacion) });
  if (c.cura) botones.push({ accion: "curar", icono: "fa-solid fa-hand-holding-medical", texto: `Curar ${formula(c.cura, nivel, actor)}`, formula: formula(c.cura, nivel, actor), motivo: item.name, nivel });
  if (c.estado) botones.push({ accion: "estado", icono: "fa-solid fa-wand-sparkles", texto: "Aplicar efecto", clave: c.estado, nivel });
  if (c.tirada) botones.push({ accion: "tiradaConjuro", icono: "fa-solid fa-dice-d20", texto: "Tirar", bono: evaluar(c.tirada, nivel, actor), conjuro: item.name });
  await nota(actor, "conjuro", { titulo: item.name, img: item.img, nivel: c.nivel, clase: { clerigo: "Clérigo", estudiante: "Estudiante", ambos: "Clérigo y estudiante" }[c.clase], alcance: c.alcance, duracion: c.duracion, area: c.area, salvacion: c.salvacion, efecto: c.efecto, pag: c.pagina, lineas, botones: [...botones, ...mas] }, { conjuro: item.uuid });
  if (c.ataque === "toque" && c.dano) await atacarConjuro(actor, item, nivel);
}
/** Sustituye @nivel, floor() y ceil() para que la fórmula se lea en el botón. */
export function formula(t, nivel, actor) {
  const v = t.replace(/@fue/g, actor?.system.mods?.fue ?? 0).replace(/@nivel/g, nivel).replace(/(floor|ceil)\(([\d/ +*]+)\)/g, (_, f, e) => { const [a, b] = e.split("/").map(Number); return Math[f](a / b); });
  return v.replace(/\((\d+)\+(\d+)\)d/g, (_, a, b) => `${Number(a) + Number(b)}d`).replace(/(\d+)\*(\d+)(?!d)/g, (_, a, b) => a * b).replace(/\+-/g, "-").replace(/\+0(?!\d)/g, "").replace(/\+/g, " + ");
}
const evaluar = (t, nivel, actor) => formula(t, nivel, actor).split("+").reduce((s, x) => s + Number(x), 0);
/** Los conjuros de proyectil se tiran como ataque de toque a distancia (45). */
function atacarConjuro(actor, item, nivel) {
  const s = actor.system;
  const x = actor.esPJ ? { name: item.name, update: async () => {}, system: { dano: formula(item.system.dano, nivel, actor).replaceAll(" ", ""), critico: 20, mult: 2, manos: "1", grupo: "", distancia: true, alcance: 0, recarga: 0, magia: 0, perforante: false, municion: "" } } : { nombre: item.name, bono: s.nivel.base + s.nivel.bono, dano: formula(item.system.dano, nivel, actor).replaceAll(" ", ""), veces: 1, critico: 20, mult: 2, recarga: 0 };
  return atacar(actor, x, { toque: true, titulo: item.name });
}

export async function lanzar(actor, item, { rapido = false } = {}) {
  const c = item.system, s = actor.system;
  if (!actor.esPJ) return tarjeta(actor, item);
  if (c.extra ? c.gastado : c.memorizado < 1) return void ui.notifications.warn(`${item.name} no está en la memoria.`);
  const es = estudiante(actor, item), lego = es ? s.niveles.estudiante === 0 : s.niveles.clerigo === 0;
  let v = {};
  if (!rapido) {
    v = await pregunta({ titulo: `Lanzar ${item.name}`, ok: "Lanzar", icono: "fa-solid fa-hand-sparkles", contenido: `
      ${es ? `<p>Componentes: ${c.componentes || "el manual no los indica"} <strong>(${c.usos} ${c.usos === 1 ? "uso" : "usos"})</strong></p>${casilla("sin", "Extra sin componentes, si son corrientes: pide Tentación", c.extra && c.usos < 1)}` : ""}
      ${casilla("riesgo", "Lo han herido o interrumpido, o lanza en plena acción: pide Tentación")}${es ? casilla("sagrado", "En suelo sagrado: pide Tentación") : ""}${lego ? casilla("lego", "Lo lanza como lego: pide Tentación", es) : ""}` });
    if (!v) return null;
  }
  if (es && c.componentes && !v.sin && c.usos < 1) return void ui.notifications.warn(`Faltan componentes para ${item.name}.`);
  if (es && v.sin && !c.extra) return void ui.notifications.warn("Solo los conjuros extra pueden prescindir de los componentes.");
  const motivos = [v.riesgo && "interrumpido", v.sagrado && "suelo sagrado", v.lego && "lego", v.sin && "sin componentes"].filter(Boolean);
  const gasta = { ...(c.extra ? { "system.gastado": true } : { "system.memorizado": c.memorizado - 1 }), ...(es && c.componentes && !v.sin ? { "system.usos": c.usos - 1 } : {}) };
  if (motivos.length) {
    const r = await tirar(actor, "salvacion", "tentacion", { titulo: `Lanzar ${item.name}`, tras: x => ({ lineas: [`Por: ${motivos.join(", ")}.`, x.exito ? "El conjuro sale." : "El conjuro se pierde sin efecto."] }) });
    if (!r) return null;
    await item.update(gasta);
    if (!r.exito) return null;
  } else await item.update(gasta);
  const lineas = es && c.componentes ? [v.sin ? "Sin componentes." : `Componentes: quedan ${c.usos - 1 < 0 ? 0 : item.system.usos}.`] : [];
  return tarjeta(actor, item, { lineas, mas: es ? [{ accion: "pecado", icono: "fa-solid fa-fire", texto: "Anotar el pecado: -2 de Virtud", para: "dj", una: true, uuid: actor.uuid }] : [] });
}
/** Usar conjuros de estudiante es un pecado de 2 puntos (40). */
ACCIONES.pecado = async d => { const a = await fromUuid(d.uuid), r = await a.cambiarVirtud({ puntos: -2 }, "Usar conjuros de estudiante"); return aviso(a, "Usar conjuros de estudiante", `Virtud ${r.virtud} (${R.signo(r.cambio)}).`, { pag: 40 }); };
ACCIONES.salvar = async d => {
  const l = enMano(); if (!l.length) return void ui.notifications.warn("Selecciona las fichas que salvan.");
  for (const a of l) await tirar(a, "salvacion", d.clave, { cd: d.cd, rapido: l.length > 1, titulo: `${C.SALVACIONES[d.clave].label} contra ${d.conjuro}`, tras: async r => {
    if (!r.exito && d.condicion) await a.toggleStatusEffect(d.condicion, { active: true });
    return { lineas: [r.exito ? (d.mitad ? "Sufre la mitad del daño." : "") : d.condicion ? `Queda ${C.ESTADOS[d.condicion].label.toLowerCase()}.` : ""].filter(Boolean) };
  } });
};
ACCIONES.danoConjuro = async (d, m) => {
  const r = await tira(d.formula);
  return nota(m.flags?.[C.ID]?.actor ? await fromUuid(m.flags[C.ID].actor) : null, "nota", { titulo: `${d.conjuro}: daño`, texto: `${r.total} PG`, lineas: [d.formula], botones: [{ accion: "dano", icono: "fa-solid fa-droplet", texto: `Aplicar ${r.total}`, n: r.total }, d.mitad && { accion: "dano", icono: "fa-solid fa-droplet-slash", texto: `Aplicar la mitad (${Math.floor(r.total / 2)})`, n: Math.floor(r.total / 2) }] }, {}, { rolls: [r] });
};
ACCIONES.tiradaConjuro = async (d, m) => {
  const r = await tira("1d20"), t = r.total + d.bono, p = R.prueba(r.total, t, 12);
  return nota(m.flags?.[C.ID]?.actor ? await fromUuid(m.flags[C.ID].actor) : null, "tirada", { titulo: d.conjuro, dado: r.total, total: t, desglose: `Nivel y Destreza 18 ${R.signo(d.bono)}`, resultado: r.total === 1 ? ["pifia", "La falange se rompe en la cerradura"] : p.grado ? ["exito", `Llega a ${p.grado}`] : ["fallo", "No llega a Normal"] }, {}, { rolls: [r] });
};
ACCIONES.estado = async d => {
  const l = objetivos().map(t => t.actor).filter(a => a.isOwner), a = l.length ? l : enMano();
  if (!a.length) return void ui.notifications.warn("Marca o selecciona a quien recibe el efecto.");
  for (const x of a) {
    const e = itemEstado(d.clave);
    e.system.rondas = { peonza: 3, deusVult: 2 + (d.nivel ?? 1) }[d.clave] ?? null;
    if (d.clave === "deusVult") { const n = x.system.virtud >= 21 ? 3 : x.system.tramo === "alta" ? 2 : 1; e.system.mods = { ataque: n, dano: n, ca: n }; }
    if (d.clave === "cimiento" && x.system.tramo !== "alta") { await x.toggleStatusEffect("derribado", { active: true }); await aviso(x, "Derribado", `Pierde ${(await tira("1d3")).total} rondas.`, { pag: 69 }); continue; }
    await x.createEmbeddedDocuments("Item", [e]);
  }
  return true;
};

/** Elegir qué se memoriza, dentro de los límites de nivel y Virtud. */
export async function memorizar(actor) {
  const s = actor.system, m = memoria(actor), cs = actor.items.filter(i => i.type === "conjuro").sort((a, b) => a.system.nivel - b.system.nivel || a.name.localeCompare(b.name, "es"));
  if (!cs.length) return void ui.notifications.warn("Arrastra antes conjuros a la hoja desde el compendio.");
  const antes = actor.getFlag(C.ID, "preparacion") ?? {}, vez = i => antes[i.id]?.n ?? i.system.memorizado, extra = i => antes[i.id]?.x ?? i.system.extra;
  const v = await pregunta({ titulo: `Aprender conjuros, ${actor.name}`, ok: "Memorizar", icono: "fa-solid fa-book-open", ancho: 520, contenido: `
    <p>Espacios: ${m.filter(x => x.max).map(x => `nivel ${x.n}, ${x.max}${x.sanados ? ` (${x.sanados} gastados en curar)` : ""}`).join("; ") || "ninguno por nivel"}. Extra: ${m.filter(x => x.extraMax).map(x => `uno de nivel ${x.n}`).join(", ") || "ninguno"}.${s.niveles.estudiante ? ` Un estudiante memoriza al día tantos niveles de conjuro como su nivel (${s.niveles.estudiante}).` : ""}</p>
    <table class="hz-tabla"><thead><tr><th>Conjuro</th><th>Nivel</th><th>Veces</th><th>Extra</th></tr></thead><tbody>${cs.map(i => `<tr><td>${i.name}</td><td>${i.system.nivel}</td><td><input type="number" min="0" max="3" name="n.${i.id}" value="${extra(i) ? 0 : vez(i)}" aria-label="Veces"></td><td><input type="checkbox" name="x.${i.id}" ${extra(i) ? "checked" : ""} aria-label="Extra semanal"></td></tr>`).join("")}</tbody></table>${Object.keys(antes).length ? `<p class="hz-secundario">Sale marcada la última preparación.</p>` : ""}` });
  if (!v) return null;
  const pide = cs.map(i => ({ i, n: Number(v[`n.${i.id}`]) || 0, x: !!v[`x.${i.id}`] }));
  for (const h of m) {
    const suyos = pide.filter(p => p.i.system.nivel === h.n), n = suyos.filter(p => !p.x).reduce((t, p) => t + p.n, 0), x = suyos.filter(p => p.x).length;
    if (n > h.max - h.sanados) return void ui.notifications.warn(`Nivel ${h.n}: caben ${h.max - h.sanados} y has puesto ${n}.`);
    if (x > h.extraMax) return void ui.notifications.warn(`Nivel ${h.n}: solo puede tener ${h.extraMax} extra.`);
  }
  for (const { i, n, x } of pide) if (n > i.system.memorizado || x && !i.system.extra) { const no = vedado(actor, estudiante(actor, i) ? "estudiante" : "clerigo"); if (no) return void ui.notifications.warn(no); }
  let aprendidos = 0;
  for (const { i, n, x } of pide) { if (n > i.system.memorizado) aprendidos += (n - i.system.memorizado) * i.system.nivel; await i.update({ "system.memorizado": x ? 0 : n, "system.extra": x, "system.gastado": x && i.system.extra ? i.system.gastado : false }); }
  await actor.setFlag(C.ID, "preparacion", Object.fromEntries(pide.map(({ i, n, x }) => [i.id, { n, x }])));
  const dias = s.niveles.estudiante && aprendidos ? Math.ceil(aprendidos / s.niveles.estudiante) : 0;
  return aviso(actor, "Conjuros aprendidos", actor.items.filter(i => i.type === "conjuro" && (i.system.memorizado || i.system.extra)).map(i => `${i.name}${i.system.memorizado > 1 ? ` ×${i.system.memorizado}` : ""}${i.system.extra ? " (extra)" : ""}`).join(", ") || "Ninguno.", { lineas: dias ? [`${aprendidos} niveles de conjuro: ${dias} ${dias === 1 ? "día" : "días"} de estudio.`] : [], pag: s.niveles.clerigo ? 53 : 55 });
}

/** Los extra se recuperan cada semana con Tentación (24). */
export async function recuperarExtras(actor) {
  const l = actor.items.filter(i => i.type === "conjuro" && i.system.extra && i.system.gastado);
  for (const i of l) await tirar(actor, "salvacion", "tentacion", { rapido: true, titulo: `Recuperar ${i.name}`, tras: async r => { if (r.exito) await i.update({ "system.gastado": false }); return { lineas: [r.exito ? "Vuelve a la memoria." : "No puede usarlo hasta dentro de una semana."] }; } });
  return l.length;
}

/** Fabricar componentes: nivel ÷ 3 + 1d3 usos (55). */
export async function fabricar(actor, item) {
  const n = item.system.nivel, coste = C.COMPONENTES[n];
  const v = await pregunta({ titulo: `Componentes de ${item.name}`, ok: "Conseguirlos", icono: "fa-solid fa-flask", contenido: `<p>${item.system.componentes || "El manual no indica cuáles."}</p>${campo("Cómo", `<select name="como">${opciones({ materias: `Fabricarlos con materias primas (${coste[0]})`, comprado: `Comprar el componente ya hecho (${coste[1]})`, gratis: "Los ha encontrado" }, "materias")}</select>`)}${casilla("pagar", "Descontar el dinero", true)}<p class="hz-secundario">Algunos conjuros marcan su propio precio o número de usos: ajústalo después en el conjuro.</p>` });
  if (!v) return null;
  if (v.pagar && v.como !== "gratis") {
    const gr = { "5 pfg": 50, "15 pfg": 150, "5 tá": 500, "15 tá": 1500 }[coste[v.como === "materias" ? 0 : 1]], bolsa = R.pagar(actor.system.monedas, gr);
    if (!bolsa) return void ui.notifications.warn("No tiene bastante dinero.");
    await actor.update({ "system.monedas": bolsa });
  }
  const r = await tira(`1d3 + ${Math.floor(Math.max(1, actor.system.nivel) / 3)}`);
  await item.update({ "system.usos": item.system.usos + r.total });
  return aviso(actor, `Componentes: ${item.name}`, `Consigue ${r.total} ${r.total === 1 ? "uso" : "usos"}. Tiene ${item.system.usos}.`, { pag: 55, rolls: [r] });
}

/** Sanar con un espacio vacío (24). */
export async function sanar(actor) {
  if (!actor.system.niveles.clerigo) return void ui.notifications.warn("Solo los clérigos sanan así.");
  const m = memoria(actor).filter(x => x.libres > 0);
  if (!m.length) return void ui.notifications.warn("No le quedan espacios vacíos. Se renuevan tras la misa del domingo.");
  const v = await pregunta({ titulo: `Sanar, ${actor.name}`, ok: "Sanar", icono: "fa-solid fa-hand-holding-medical", contenido: `${campo("Espacio", `<select name="n">${m.map(x => `<option value="${x.n}">Nivel ${x.n}: ${x.n}d6 PG (quedan ${x.libres})</option>`).join("")}</select>`)}<p class="hz-secundario">Cura al marcado o, si no hay nadie, al propio clérigo.</p>` });
  if (!v) return null;
  const n = Number(v.n), t = objetivos()[0]?.actor ?? actor;
  await actor.update({ [`system.sanar.${n}`]: actor.system.sanar[n] + 1 });
  if (t.isOwner) return curar(t, `${n}d6`, `Sanado por ${actor.name}`);
  return aviso(actor, "Sanar", `Cura ${n}d6 PG a ${t.name}.`, { botones: [{ accion: "curar", icono: "fa-solid fa-hand-holding-medical", texto: "Recibir la curación", para: "dueno", una: true, uuid: t.uuid, formula: `${n}d6`, motivo: `Sanado por ${actor.name}` }] });
}
/** Exorcismo: una vez por aventura, dos desde nivel 5 (24). */
export async function exorcizar(actor) {
  const s = actor.system, max = s.niveles.clerigo >= 5 ? 2 : 1;
  if (!s.niveles.clerigo) return void ui.notifications.warn("Solo los clérigos exorcizan.");
  if (s.aventura.exorcismo >= max) return void ui.notifications.warn("Ya no puede exorcizar más en esta aventura.");
  await actor.update({ "system.aventura.exorcismo": s.aventura.exorcismo + 1 });
  return aviso(actor, "Exorcismo", "En el nombre de Dios, ordena a la criatura infernal que cese y huya. Salva Tentación o escapa aterrada.", { pag: 24, botones: [{ accion: "salvar", icono: "fa-solid fa-cross", texto: "Salvar: Tentación", clave: "tentacion", cd: 12, conjuro: "exorcismo", condicion: "asustado" }] });
}
/** Copiar un conjuro a un libro: una semana y Criptografía (56). */
export const copiar = (actor, item) => tirar(actor, "habilidad", "Criptografía", { titulo: `Copiar ${item.name}`, tras: r => ({ lineas: ["Le lleva al menos una semana."], ...(r.exito ? {} : { botones: [{ accion: "erratas", icono: "fa-solid fa-eye-slash", texto: "Tirar en secreto si la errata es peligrosa (1/6)", para: "dj", una: true, conjuro: item.name }] }) }) });
ACCIONES.erratas = async d => { const r = await tira("1d6"); return aviso(null, `Errata en ${d.conjuro}`, r.total === 1 ? "Introduce una complicación o un peligro al lanzarlo." : "Es un error menor sin peligro.", { modo: "gm", pag: 56 }); };
