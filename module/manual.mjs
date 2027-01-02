/**
 * Textos, tablas y páginas del manual. El sistema no los distribuye: el director elige su PDF y todo se
 * lee en su navegador y se guarda en una carpeta de datos que comparten sus mundos.
 */
import { ID, slug } from "./config.mjs";
import { campo, casilla, pregunta } from "./tarjetas.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

const CARPETA = "helveczia-manual", PAGINAS = 208, MEDIO = 298;
/** Diarios: [título, primera y última página del PDF, solo director]. */
export const DIARIOS = [["Manual: reglas de los jugadores", 7, 63, false], ["Manual: conjuros", 65, 88, false], ["Manual: noticia de Helvéczia", 89, 105, false], ["Manual: almanaque del director", 106, 139, true], ["Aventura: Los siete bribones", 141, 147, true], ["Manual: monstruos y tesoros", 148, 184, true]];
/**
 * Tablas: título, página impresa, y dónde está cada columna: [página del PDF, x del número, x del texto, x final, y máxima, y mínima].
 * Con `partes`, cada parte es una lista de columnas y se tira en todas.
 */
export const TABLAS = [
  { t: "El precio de la ociosidad", pag: 191, partes: [["", [[192, 80, 130, 560, 425, 60], [193, 80, 130, 560, 755, 470], [193, 80, 130, 560, 385, 60]]]] },
  { t: "Catálogo de posesiones preciadas", pag: 185, partes: [["", [[186, 80, 113, 325, 728, 400], [186, 325, 358, 560, 728, 400]]]] },
  { t: "Catálogo de libros", pag: 185, partes: [["", [[186, 80, 130, 560, 335, 60], [187, 80, 130, 560, 765, 565], [187, 80, 130, 560, 525, 60], [188, 80, 130, 560, 748, 60]]]] },
  { t: "Ayuda para aventuras en las espesuras", pag: 188, partes: [["", [[189, 68, 90, 180, 495, 60], [189, 182, 203, 296, 495, 60], [189, 297, 317, 409, 495, 60], [189, 410, 433, 560, 495, 60]]]] },
  { t: "Esta aldea es famosa por", pag: 189, partes: [["", [[190, 68, 90, 226, 750, 360], [190, 68, 227, 362, 750, 360], [190, 68, 363, 560, 750, 360]]]] },
  { t: "Extrañas costumbres", pag: 189, partes: [["", [[190, 80, 113, 325, 322, 60], [190, 325, 358, 560, 338, 60]]]] },
  { t: "En la diligencia: quién", pag: 190, partes: [["", [[191, 68, 90, 226, 750, 360]]]] }, { t: "En la diligencia: cómo es", pag: 190, partes: [["", [[191, 68, 227, 362, 750, 360]]]] }, { t: "En la diligencia: qué hace", pag: 190, partes: [["", [[191, 68, 363, 560, 750, 360]]]] },
  { t: "Las cartas del tarot", pag: 181, partes: [["de espadas", [[182, 62, 103, 310, 730, 530]]], ["de copas", [[182, 310, 349, 560, 730, 530]]], ["de oros", [[182, 62, 103, 310, 505, 300]]], ["de bastos", [[182, 310, 349, 560, 505, 300]]], ["", [[182, 62, 103, 310, 284, 60], [182, 310, 349, 560, 284, 60]]]], cartas: true }
];

/** Junta los trozos de una página en líneas {x, y, t}, separadas por columna si `corte`. */
export function lineasDe(items, { x0 = 0, x1 = 600, y0 = 40, y1 = 900 } = {}) {
  const l = [];
  for (const i of items) {
    const x = i.transform[4], y = i.transform[5];
    if (!i.str.trim() || x < x0 || x >= x1 || y < y0 || y > y1) continue;
    let r = l.find(q => Math.abs(q.y - y) < 3);
    if (!r) l.push(r = { y, p: [] });
    if (!r.p.some(q => Math.abs(q.x - x) < 1.5 && q.s === i.str)) r.p.push({ x, w: i.width, s: i.str }); // las negritas vienen dibujadas dos veces
  }
  return l.sort((a, b) => b.y - a.y).map(r => { let t = "", fin = null; for (const q of r.p.sort((a, b) => a.x - b.x)) { if (fin !== null && (q.x - fin > 1 || /[a-záéíóú]$/.test(t) && /^[A-ZÁÉÍÓÚ]/.test(q.s)) && !t.endsWith(" ") && !q.s.startsWith(" ")) t += " "; t += q.s; fin = q.x + q.w; } return { x: r.p[0].x, y: r.y, t: t.replace(/\s+/g, " ").trim().replace(/^(.{8,}?)\1/, "$1") }; }).filter(r => r.t);
}
/** Une líneas deshaciendo los guiones de final de renglón. */
export const unir = l => l.reduce((s, t) => (/[a-záéíóúñü]-$/i.test(s) && /^[a-záéíóúñ]/.test(t) ? s.slice(0, -1) + t : s ? `${s} ${t}` : t), "");
/** Filas numeradas: cada renglón de texto va al número más cercano en altura. */
export function filasDe(items, [, xn, xt, xf, y1, y0]) {
  const num = lineasDe(items, { x0: xn, x1: Math.min(xt, xn + 20), y0, y1 }).filter(r => /^(\d{1,3}\.?|As|Sota|Caballo|Reina|Rey|[IVX]+\.?|El Loco)$/.test(r.t));
  const filas = num.map(n => ({ n: n.t, y: n.y, l: [] }));
  for (const r of lineasDe(items, { x0: xt, x1: xf, y0, y1 })) { const f = filas.reduce((m, q) => (Math.abs(q.y - r.y) < Math.abs(m.y - r.y) ? q : m), filas[0]); if (f && Math.abs(f.y - r.y) < 20) f.l.push(r.t); }
  return filas.filter(f => f.l.length).map(f => ({ n: f.n, t: unir(f.l) }));
}
/** Variantes que el manual describe dentro de otra entrada. */
const VARIANTES = { "caballo-de-guerra-ligero": "caballo", "caballo-de-guerra-pesado": "caballo", "cadaver-ambulante-sin-cabeza": "cadaver-ambulante", "puerco-salva": "erizo-gigante", "lobo-con-piel-de-oveja": "lobo", "polilla-lunar": "mariposa-gigante", "perro-san-bernardo": "perro", "perro-komondor": "perro", "sapo-gigante": "rana-gigante", "topo-de-hierro": "el-topo-de-hierro", "jugador-de-ajedrez": "el-jugador-de-ajedrez" };
export const conVariantes = t => { for (const [k, de] of Object.entries(VARIANTES)) if (!t[k] && t[de]) t[k] = t[de]; return t; };
const clave = t => slug(t.replace(/\(\*\)|\(\d*d?\d+(\+\d+)?\)|\*/g, ""));
const sinArticulo = k => k.replace(/^(el|la|los|las)-/, "");
/** Busca entradas con «Nombre» seguido de «Nivel:» en las páginas dadas. nombres: Set de claves. */
export function entradasDe(paginas, nombres) {
  const l = paginas.flatMap(items => [[0, MEDIO], [MEDIO, 600]].flatMap(([x0, x1]) => lineasDe(items, { x0, x1 }).map(r => r.t)));
  const r = {}, real = new Map([...nombres].map(k => [sinArticulo(k), k])), de = n => real.get(sinArticulo(clave(unir(n)))); let actual = null;
  for (let i = 0; i < l.length; i++) {
    const hallada = [1, 2, 3].find(n => de(l.slice(i, i + n)));
    if (hallada && l.slice(i + hallada, i + hallada + 3).some(t => /^Nivel:/.test(t)) || hallada && l[i].length < 45 && !actual) { actual = de(l.slice(i, i + hallada)); r[actual] ??= []; i += hallada - 1; continue; }
    if (actual) r[actual].push(l[i]);
  }
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, unir(v)]).filter(([, v]) => v.length > 20));
}
/** Objetos numerados: «7. Huevo de basilisco (6 tá): …». */
export function objetosDe(paginas) {
  const l = paginas.flatMap(items => [[0, MEDIO], [MEDIO, 600]].flatMap(([x0, x1]) => lineasDe(items, { x0, x1 }).map(r => r.t))), t = unir(l), r = {};
  const corte = [...t.matchAll(/(?:^|\s)\d{1,2}\. ((?:Dr\.|[^.:]){3,60}?) \(\d+ (?:tá|pfg|gr)[^)]*\)[.:]/g)];
  corte.forEach((m, i) => { r[slug(m[1])] = t.slice(m.index + m[0].length, corte[i + 1]?.index ?? m.index + 900).trim(); });
  for (const k of ["granada-curativa", "granada-purpura-de-salamanca"]) if (r.granada) r[k] = r.granada;
  return r;
}

let textos = {};
/** Texto íntegro de una entrada, si se ha importado. */
export const textoDelManual = k => (k && textos[k]) || "";
export async function cargarTextos() {
  if (!game.settings.get(ID, "textos")) return;
  textos = await fetch(`${CARPETA}/textos.json?v=${game.settings.get(ID, "textos")}`).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
}

const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
const webp = (c, nombre) => new Promise((r, no) => c.toBlob(b => (b ? r(new File([b], nombre, { type: "image/webp" })) : no(new Error(tr("helveczia.UI.NoSePudoCrearNombre", { nombre })))), "image/webp", 0.82));

export function datosTabla(t, filasDePagina) {
  let results = [];
  for (const [sufijo, cols] of t.partes) for (const c of cols) for (const f of filasDePagina(c)) results.push(t.cartas ? (sufijo ? `${{ "02": tr("helveczia.UI.Dos"), "03": tr("helveczia.UI.Tres"), "04": tr("helveczia.UI.Cuatro"), "05": tr("helveczia.UI.Cinco"), "06": tr("helveczia.UI.Seis"), "07": tr("helveczia.UI.Siete"), "08": tr("helveczia.UI.Ocho"), "09": tr("helveczia.UI.Nueve"), 10: tr("helveczia.UI.Diez") }[f.n] ?? f.n} ${sufijo}: ${f.t}` : `${f.n === "El Loco" ? tr("helveczia.UI.ElLoco") : f.n} ${f.t}`) : f.t);
  return { name: t.t, formula: `1d${results.length}`, description: `<p>${tr("helveczia.UI.HelvecziaPagPagImportadaDeTu", { pag: t.pag })}</p>`, results: results.map((x, i) => ({ type: "text", name: "", description: x, weight: 1, range: [i + 1, i + 1] })) };
}

export async function importarManual() {
  const v = await pregunta({ titulo: tr("helveczia.UI.ImportarDeTuManual"), ok: "Importar", icono: "fa-solid fa-book-open", ancho: 470, contenido: `<p>${tr("helveczia.UI.EligeTuPdfDelManualBasico")}</p>${campo(tr("helveczia.UI.ArchivoPdf"), `<input type="file" name="pdf" accept="application/pdf">`)}
    ${casilla("textos", tr("helveczia.UI.TextoIntegroDeConjurosMonstruosY"), true)}${casilla("tablas", tr("helveczia.UI.TablasOciosidadTarotLibrosAldeasDiligenc"), true)}${casilla("aventura", tr("helveczia.UI.LaAventuraLosSieteBribonesComo"), true)}${casilla("paginas", tr("helveczia.UI.ElManualEnteroComoDiarios"))}` });
  if (!(v?.pdf instanceof File) || !v.pdf.size) return;
  const lib = await import("../lib/pdfjs/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = new URL("../lib/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  const url = URL.createObjectURL(v.pdf), tarea = lib.getDocument({ url, verbosity: 0 }), FP = foundry.applications.apps.FilePicker.implementation;
  const barra = ui.notifications.info(tr("helveczia.UI.AbriendoElManual"), { progress: true }), paso = (pct, message) => barra.update?.({ pct, message });
  try {
    const pdf = await tarea.promise;
    if (pdf.numPages !== PAGINAS) return void ui.notifications.warn(tr("helveczia.UI.NameNoPareceElManualBasico", { name: v.pdf.name, PAGINAS, numPages: pdf.numPages }));
    await FP.createDirectory("data", CARPETA).catch(() => { /* ya existe */ });
    const sube = async f => { const r = await FP.upload("data", CARPETA, f, {}, { notify: false }); if (!r?.path) throw new Error(tr("helveczia.UI.NoSePudoGuardarNameComprueba", { name: f.name })); return r.path; };
    const memo = new Map(), items = async n => { if (!memo.has(n)) { const p = await pdf.getPage(n); memo.set(n, (await p.getTextContent()).items); p.cleanup(); } return memo.get(n); };
    const rango = async (a, b) => { const l = []; for (let n = a; n <= b; n++) l.push(await items(n)); return l; };
    if (v.textos) {
      paso(0.05, tr("helveczia.UI.LeyendoLosTextos"));
      const claves = async p => new Set([...(await game.packs.get(`${ID}.${p}`).getIndex())].map(e => slug(e.name)));
      const todo = conVariantes({ ...entradasDe(await rango(66, 88), await claves("conjuros")), ...entradasDe(await rango(150, 169), await claves("bestiario")), ...objetosDe(await rango(176, 183)) });
      await sube(new File([JSON.stringify(todo)], "textos.json", { type: "application/json" }));
      await game.settings.set(ID, "textos", Date.now()); await cargarTextos();
    }
    if (v.tablas) {
      paso(0.15, tr("helveczia.UI.LeyendoLasTablas"));
      const carpeta = game.folders.find(f => f.type === "RollTable" && f.name === "Helvéczia: manual") ?? await Folder.implementation.create({ name: tr("helveczia.UI.HelvecziaManual"), type: "RollTable" });
      for (const t of TABLAS) { for (const c of t.partes.flatMap(p => p[1])) await items(c[0]); const d = datosTabla(t, c => filasDe(memo.get(c[0]), c)), ya = game.tables.find(x => x.name === t.t && x.folder?.id === carpeta.id); if (ya) await ya.delete(); await RollTable.implementation.create({ ...d, folder: carpeta.id }); }
    }
    const diarios = DIARIOS.filter(([t]) => (t.startsWith("Aventura") ? v.aventura || v.paginas : v.paginas)), total = diarios.reduce((s, [, a, b]) => s + b - a + 1, 0); let hechas = 0;
    for (const [titulo, a, b, secreto] of diarios) {
      const pages = [];
      for (let n = a; n <= b; n++) {
        const p = await pdf.getPage(n), vista = p.getViewport({ scale: 2 }), c = lienzo(vista.width, vista.height);
        await p.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: vista, intent: "print" }).promise; // «print» no se para si la pestaña queda oculta.
        p.cleanup();
        pages.push({ name: tr("helveczia.UI.PaginaP", { p: n - 1 }), type: "image", src: await sube(await webp(c, `pag-${String(n).padStart(3, "0")}.webp`)), title: { show: false }, sort: n * 1000 });
        paso(0.2 + 0.8 * ++hechas / total, titulo);
      }
      await JournalEntry.implementation.create({ name: titulo, pages, ownership: { default: secreto ? 0 : 2 } });
    }
    ui.notifications.info(tr("helveczia.UI.ManualImportado"));
  } catch (err) { console.error("Helvéczia |", err); ui.notifications.error(err.message); }
  finally { ui.notifications.remove?.(barra); await tarea.destroy(); URL.revokeObjectURL(url); }
}

registraDatos({ DIARIOS, TABLAS });
