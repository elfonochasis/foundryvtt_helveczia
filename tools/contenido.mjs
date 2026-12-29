/** Contenido de los compendios, montado a partir de las tablas del sistema. */
import { createHash } from "node:crypto";
import * as C from "../module/config.mjs";
import * as O from "../module/objetos.mjs";
import * as R from "../module/reglas.mjs";
import { CONJUROS } from "./conjuros.mjs";
import { MONSTRUOS, PNJ } from "./monstruos.mjs";

const { icono, slug } = C;
export const id = s => { const h = createHash("sha256").update(s).digest(), abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"; return Array.from({ length: 16 }, (_, i) => abc[h[i] % 62]).join(""); };
const p = t => (t && !t.startsWith("<") ? `<p>${t}</p>` : t || "");
const conTexto = l => l.map(d => ({ ...d, system: { ...d.system, clave: d.system.clave || slug(d.name), descripcion: p(d.system.descripcion) } }));

/* ---------------- Objetos ---------------- */
const conjuros = CONJUROS.map(({ nombre, ...c }) => ({ name: nombre, type: "conjuro", img: icono(`conj-${c.clase}-${c.nivel}`), system: { ...c, clave: slug(nombre) } }));
const habilidades = C.HABILIDADES.map(h => O.itemHabilidad(h));
const artes = [...new Set(C.ARTESANIAS.flat())].map(t => O.itemHabilidad(C.habilidad("Artesanía"), { foco: t.replace("*", ""), car: t.endsWith("*") ? "int" : "des", pagina: 28 }));
const ciencias = [...new Set(C.CIENCIAS.flat())].map(t => O.itemHabilidad(C.habilidad("Ciencia"), { foco: t, pagina: 28 }));
const aptitudes = Object.entries(C.APTITUDES_VAGABUNDO).map(([k, a]) => O.itemAptitud(k, a));

/* ---------------- Actores ---------------- */
const actor = (m, img) => {
  const n = m.nivel, pg = Math.max(1, Math.floor((4.5 + n.bono) * Math.max(1, n.base)));
  const { nombre, glifo, ...s } = m;
  return { name: nombre, type: "pnj", img: icono(img), system: { ...s, clave: slug(nombre), pg: { value: pg, max: pg } } };
};
const bestiario = MONSTRUOS.map(m => actor(m, `cri-${slug(m.nombre)}`)), pnj = PNJ.map(m => actor(m, `pnj-${slug(`${m.grupo} ${m.nombre}`)}`));

/* ---------------- Tablas ---------------- */
const tabla = (nombre, formula, filas, pag, inicio = 1) => {
  let n = inicio;
  const results = filas.map((f, i) => { const [txt, hasta] = Array.isArray(f) ? f : [f, n], range = [n, hasta]; n = hasta + 1; return { _id: id(`${nombre}${i}`), type: "text", name: "", img: null, description: txt, weight: range[1] - range[0] + 1, range, drawn: false }; });
  return { name: nombre, img: "icons/svg/d20-grey.svg", description: `<p>Helvéczia, pág. ${pag}.</p>`, formula, replacement: true, displayRoll: true, results };
};
const tablas = [
  ...Object.entries(C.ENCUENTROS).map(([t, l]) => tabla(`Encuentros: ${t.toLowerCase()}`, `1d${l.length}`, l.map(([q, n]) => (n === "1" ? q : `${q} ([[/r ${n}]])`)), "172-174")),
  tabla("Clima en primavera avanzada o verano", "1d6", C.CLIMA.slice(0, 6), 126), tabla("Clima en otoño o primavera temprana", "1d6 + 1", C.CLIMA.slice(1, 7), 126, 2), tabla("Clima en invierno", "1d6 + 2", C.CLIMA.slice(2), 126, 3),
  tabla("Joyas", "1d12", C.JOYAS.map(([t, f]) => (f === "x2" ? `${t}: tira otra vez y dobla el valor` : `${t} ([[/r ${f}]] tá)`)), 183), tabla("Tesoro mágico", "1d24", C.MAGICOS.map(([h, t, n]) => [n === "1" ? t : `${t} ([[/r ${n}]])`, h]), 183),
  tabla("Artesanías", "1d36", C.ARTESANIAS.flat().map(t => t.replace("*", " (INT)")), 28), tabla("Ciencias", "1d36", C.CIENCIAS.flat(), 28)
];

/* ---------------- Pantalla del director ---------------- */
const li = l => `<ul>${l.map(x => `<li>${x}</li>`).join("")}</ul>`, pag = t => `<p><em>${/[-y,]/.test(String(t)) ? "Págs." : "Pág."} ${t}.</em></p>`;
const tb = (cab, filas) => `<table><thead><tr>${cab.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const tramos = l => l.reduce((r, h, i) => { const a = (l[i - 1] ?? 0) + 1; r.push(a > h ? "-" : a === h ? String(h) : `${a}-${h}`); return r; }, []);
const paginas = [
  ["Pruebas", li(["1d20 más modificadores contra Normal 12, Difícil 18 o Heroica 24.", "Un 20 natural siempre es un éxito y un 1 natural, un fallo.", "En una prueba enfrentada gana quien supera al otro por 5 o más.", "Una habilidad entrenada suma nivel y característica; sin entrenar, solo la característica."]) + tb(["Característica", "Modificador"], [["3-5", "-2"], ["6-8", "-1"], ["9-11", "0"], ["12-14", "+1"], ["15-17", "+2"], ["18", "+3"]]) + pag("8, 16 y 26")],
  ["Combate", li(["Iniciativa: 1d20 + Destreza.", "Ataque: 1d20 + ataque base + Fuerza o Destreza contra la CA.", "Crítico: si el dado cae en su rango y acierta, se confirma con otra tirada. Si la confirmación es un 20 natural y una tercera también acierta, muerte instantánea.", "Prueba de combate: ataques enfrentados, gana quien saca 5 más.", "Un «+» tras los dados significa que los máximos se vuelven a tirar y se suman.", "Un PNJ cae a 0 PG; un personaje queda inconsciente a 0 y muere a -5."]) + tb(["Situación", "Efecto"], Object.values(C.ESTADOS).filter(e => e.nota).map(e => [e.label, e.nota.replace(/ \(\d+\)$/, "")])) + pag("30 y 45-49")],
  ["Virtud", tb(["Virtud", "Tramo", "Efecto"], [["1-7", "Baja", "+1 al ataque. No aprende conjuros de clérigo."], ["8-14", "Media", "Ninguno."], ["15-21", "Alta", "+1 a las salvaciones. No aprende conjuros de estudiante."]]) + ["virtud", "pecado"].map(k => `<h3>${k === "virtud" ? "Obras" : "Pecados"}</h3>${tb(["Puntos", "Ejemplos"], Object.entries(C.ACTOS[k]).map(([n, l]) => [`${k === "virtud" ? "+" : "-"}${n}`, `${l.join("; ")}.`]))}`).join("") + pag("39-42")],
  ["Experiencia", tb(["Nivel del reto", "PX"], C.PX_RETO.map((x, i) => [i + 1, x])) + tb(["Nivel", "PX necesarios"], C.PX.map((x, i) => [i + 1, x])) + li(["Cada asterisco cuenta como un nivel más del monstruo.", "Lo colectivo se divide entre los participantes; lo personal, no."]) + pag("37 y 109-110")],
  ["Viaje y encuentros", tb(["Terreno", "Ejemplos", "A pie", "A caballo", "En barco"], C.VIAJE.map(([t, d, a, b, c]) => [t, d, `${a} lg`, `${b} lg`, c ? `${c} lg` : "-"])) + tb(["Lugar", "1d6", ...C.TIPOS_ENCUENTRO[0]], Object.values(C.LUGARES).map(l => [l.label, `1-${l.d6}`, ...tramos(l.a)])) + tb(["Lugar", "1d6", ...C.TIPOS_ENCUENTRO[1]], Object.values(C.LUGARES).map(l => [l.label, `${l.d6 + 1}-6`, ...tramos(l.b)])) + li(["Leguas por día; una legua son 5 km.", "El tipo sale con 1d12 en la fila que indica el 1d6; el encuentro concreto, con 1d24."]) + pag("60, 126 y 172")],
  ["La Biblia del Diablo", tb(["Cartas", "Ayuda", "Qué hace"], Object.entries(C.AYUDA_DIABLO).map(([n, [a, b]]) => [n, a, b])) + tb(["Carta", "Puntos", "Coste"], Object.values(C.FIGURAS).map(([n, a, b]) => [n, a, b])) + tb(["Carta especial", "Vuelve a la baraja"], Object.entries(C.ESPECIALES).map(([k, [n, c]]) => [`${n} (${C.PALOS[k.split("-")[0]].label})`, c])) + pag("58-59")],
  ["Venenos", tb(["Puntos", "Propiedad"], C.VENENO.map(([, n, t]) => [n, t])) + li(["El almanaque del director calcula la dificultad y el precio."]) + pag("111-112")]
];
const reglas = [{ name: "Pantalla del director", pages: paginas.map(([name, content], i) => ({ _id: id(`pantalla${i}`), name, type: "text", title: { show: true, level: 1 }, text: { format: 1, content }, sort: (i + 1) * 100000, ownership: { default: -1 } })) }];

/* ---------------- Compendios ---------------- */
export const PACKS = [
  { name: "conjuros", label: "Conjuros", type: "Item", ver: true, docs: conjuros, carpetas: d => `${{ clerigo: "Clérigo", estudiante: "Estudiante", ambos: "Clérigo y estudiante" }[d.system.clase]}, nivel ${d.system.nivel}` },
  { name: "habilidades", label: "Habilidades y aptitudes", type: "Item", ver: true, docs: [...habilidades, ...artes, ...ciencias, ...aptitudes], carpetas: d => (d.type === "aptitud" ? "Especializaciones de vagabundo" : d.system.foco ? { Artesanía: "Artesanías", Ciencia: "Ciencias" }[d.system.clave] : "Habilidades") },
  { name: "equipo", label: "Armas, armaduras y equipo", type: "Item", ver: true, docs: conTexto([...O.ARMAS, ...O.ARMADURAS, ...O.EQUIPO]), carpetas: d => (d.type === "arma" ? (d.system.distancia ? "Armas a distancia" : "Armas cuerpo a cuerpo") : d.type === "armadura" ? "Armaduras" : d.system.grupo) },
  { name: "botiquin", label: "Botiquín, miscelánea y objetos mágicos", type: "Item", docs: conTexto([...O.BOTIQUIN, ...O.MISCELANEA, ...O.ARMAS_MAGICAS]), carpetas: d => d.system.grupo ?? "Armas y armaduras mágicas" },
  { name: "estados", label: "Efectos y dolencias", type: "Item", ver: true, docs: Object.keys(O.ESTADOS_ITEM).map(O.itemEstado) },
  { name: "bestiario", label: "Bestiario", type: "Actor", docs: bestiario },
  { name: "pnj", label: "Personajes no jugadores", type: "Actor", docs: pnj, carpetas: d => d.system.grupo },
  { name: "tablas", label: "Tablas", type: "RollTable", docs: tablas },
  { name: "reglas", label: "Pantalla del director", type: "JournalEntry", ver: true, docs: reglas }
];
const COLECCION = { Item: "items", Actor: "actors", RollTable: "tables", JournalEntry: "journal" };

/** Documentos listos para compilar, con _id, _key y carpetas. */
export function documentos(pack) {
  const col = COLECCION[pack.type], salida = [], carpetas = new Map(), vistos = new Set();
  for (const d of pack.docs) {
    const _id = id(`${pack.name}/${d.type ?? ""}/${d.system?.grupo ?? ""}/${d.name}`);
    if (vistos.has(_id)) throw new Error(`Repetido: ${pack.name}/${d.name}`);
    vistos.add(_id);
    let folder = null;
    const c = pack.carpetas?.(d);
    if (c) {
      if (!carpetas.has(c)) { const f = id(`${pack.name}/carpeta/${c}`); carpetas.set(c, f); salida.push({ _id: f, _key: `!folders!${f}`, name: c, type: pack.type, sorting: "a", sort: carpetas.size * 1000, color: null, folder: null, flags: {} }); }
      folder = carpetas.get(c);
    }
    const doc = { ...d, _id, _key: `!${col}!${_id}`, folder, flags: {}, ownership: { default: 0 } };
    if (pack.type === "Actor") Object.assign(doc, { items: [], effects: [], prototypeToken: { name: d.name, actorLink: false, disposition: pack.name === "bestiario" ? -1 : 0, displayName: 20, displayBars: 40, bar1: { attribute: "pg" }, texture: { src: d.img } } });
    if (pack.type === "Item") doc.effects = [];
    if (pack.type === "RollTable") doc.results = d.results.map(r => ({ ...r, _key: `!tables.results!${_id}.${r._id}` }));
    if (pack.type === "JournalEntry") doc.pages = d.pages.map(x => ({ ...x, _key: `!journal.pages!${_id}.${x._id}` }));
    salida.push(doc);
  }
  return salida;
}
