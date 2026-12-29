// Genera assets/iconos/ (glifos de game-icons.net, CC BY 3.0) y assets/naipes/ (la baraja de Tell, dibujada aquí). Uso: node tools/iconos.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import * as C from "../module/config.mjs";
import * as O from "../module/objetos.mjs";
import { MONSTRUOS, PNJ } from "./monstruos.mjs";
const { icons } = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json");
// Un glifo que no está en game-icons: dos triángulos.
icons["star-of-david"] = { body: '<path fill="none" stroke="currentColor" stroke-width="34" stroke-linejoin="round" d="M256 40 443 364H69ZM256 472 69 148h374Z"/>' };
const base = new URL("../assets/", import.meta.url).pathname, { slug } = C;
const AZUL = "#123a63", ROJO = "#a61b26", VERDE = "#2e5e3a", NEGRO = "#1a1712", OCRE = "#7a4a12", PAPEL = "#f7f6f0", AMARILLO = "#f2b91d";
const e = Object.entries, desde = (o, pre, f) => Object.fromEntries(e(o).map(([k, v]) => [`${pre}-${k}`, f(v, k)]));
const papel = (glifo, tinta) => [glifo, tinta, PAPEL];
const CLASE = { guerrero: ["crossed-swords", OCRE], vagabundo: ["robin-hood-hat", VERDE], clerigo: ["jerusalem-cross", ROJO], estudiante: ["spell-book", AZUL] };

/** archivo -> [glifo, tinta, fondo] */
const MAPA = {
  ...desde(CLASE, "clase", ([g, t]) => papel(g, t)), ...desde(C.PUEBLOS, "pueblo", p => papel(p.glifo, AZUL)),
  ...desde({ soldado: "musket", maestro: "sword-brandish", campeon: "laurel-crown", duelista: "sword-clash", husar: "cavalry", francotirador: "crosshair" }, "esp", g => papel(g, OCRE)),
  ...desde(C.APTITUDES_VAGABUNDO, "apt", a => papel(a.glifo, VERDE)), ...Object.fromEntries(C.HABILIDADES.map(h => [`hab-${slug(h.nombre)}`, papel(h.glifo, AZUL)])),
  ...Object.fromEntries(O.ARMAS.map(a => [`arma-${slug(a.name)}`, papel(O.GLIFO_ARMA[a.name], ROJO)])), ...Object.fromEntries(O.ARMADURAS.map((a, i) => [`prot-${slug(a.name)}`, papel(O.GLIFO_ARMADURA[i], NEGRO)])), "prot-camisa-protectora": papel("shirt", NEGRO),
  ...Object.fromEntries([...O.EQUIPO, ...O.BOTIQUIN, ...O.MISCELANEA].map(x => [`eq-${slug(x.name)}`, papel(O.GLIFO_EQUIPO[x.name], { "Botiquín medicinal": VERDE, "Miscelánea mágica": AZUL, "Gabinete de curiosidades": ROJO }[x.system.grupo] ?? OCRE)])), "eq-cebolla": papel("garlic", OCRE),
  ...Object.fromEntries(Object.values(O.ESTADOS_ITEM).map(x => [`est-${slug(x[0])}`, papel(x[3], ROJO)])),
  ...desde({ habilidad: "skills", aptitud: "feather", conjuro: "spell-book", arma: "broadsword", armadura: "breastplate", equipo: "swap-bag", estado: "hourglass" }, "tipo", g => papel(g, NEGRO)),
  ...Object.fromEntries(e({ clerigo: [["candle-light", "prayer", "angel-wings"], ROJO], estudiante: [["scroll-unfurled", "pentacle", "magic-swirl"], AZUL], ambos: [["candlebright", "star-formation", "sun-radiations"], VERDE] }).flatMap(([k, [l, t]]) => l.map((g, i) => [`conj-${k}-${i + 1}`, papel(g, t)]))),
  "act-personaje": ["cloaked-figure-on-horseback", NEGRO, AMARILLO], "act-pnj": ["cultist", PAPEL, AZUL],
  ...Object.fromEntries(MONSTRUOS.map(m => [`cri-${slug(m.nombre)}`, [m.glifo, PAPEL, AZUL]])), ...Object.fromEntries(PNJ.map(m => [`pnj-${slug(`${m.grupo} ${m.nombre}`)}`, [m.glifo, NEGRO, AMARILLO]]))
};
const faltan = e({ ...MAPA, ...desde(C.ESTADOS, "token", x => [x.glifo]) }).filter(([, [g]]) => !icons[g]);
if (faltan.length) { console.error("Glifos inexistentes:", faltan.map(([k, [g]]) => `${k}→${g}`).join(", ")); process.exit(1); }
const nuevo = d => { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); return d; };
const iconos = nuevo(`${base}iconos/`), naipes = nuevo(`${base}naipes/`);
for (const [archivo, [glifo, tinta, fondo]] of e(MAPA)) fs.writeFileSync(`${iconos}${archivo}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" rx="44" fill="${fondo}"/><rect x="19" y="19" width="474" height="474" rx="28" fill="none" stroke="${tinta}" stroke-width="7"/><g transform="translate(64 64) scale(.75)">${icons[glifo].body.replaceAll("currentColor", tinta)}</g></svg>\n`);
for (const [k, x] of e(C.ESTADOS)) fs.writeFileSync(`${iconos}token-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${icons[x.glifo].body.replaceAll("currentColor", "#fff")}</svg>\n`);

/* La baraja de Tell: 32 naipes de dos cabezas. Los palos miden 100×100. */
const L = `stroke="${NEGRO}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const PALO = {
  corazon: `<path d="M50 92C22 66 8 50 8 31 8 17 18 8 30 8c9 0 16 5 20 13C54 13 61 8 70 8c12 0 22 9 22 23 0 19-14 35-42 61Z" fill="#b3202a" ${L}/><path d="M22 34c0-8 4-12 9-13" fill="none" stroke="#f7f6f0" stroke-width="5" stroke-linecap="round"/>`,
  hoja: `<path d="M50 8c8 12 34 20 34 44 0 15-12 24-24 22-4 0-8-2-10-4-2 2-6 4-10 4-12 2-24-7-24-22C16 28 42 20 50 8Z" fill="#3a7747" ${L}/><path d="M50 26v68M50 44l16-9M50 44l-16-9M50 60l18-8M50 60l-18-8" fill="none" ${L}/>`,
  calabaza: `<path d="M42 14a8 8 0 1 1 16 0v6H42Z" fill="#f2b91d" ${L}/><circle cx="50" cy="55" r="36" fill="#f2b91d" ${L}/><path d="M15 50h70v13H16Z" fill="#b3202a" ${L}/><circle cx="50" cy="74" r="5" fill="${NEGRO}"/><path d="M50 76v14" ${L}/>`,
  bellota: `<path d="M26 46h48c2 24-10 38-24 48-14-10-26-24-24-48Z" fill="#c98b2e" ${L}/><path d="M18 46c0-18 14-28 32-28s32 10 32 28c-20 7-44 7-64 0Z" fill="#3a7747" ${L}/><path d="M50 18V6M32 24l12 25M50 18v32M68 24 56 49M21 38c18 5 40 5 58 0" fill="none" ${L}/>`
};
const p = (palo, x, y, t) => `<g transform="translate(${x - t / 2} ${y - t / 2}) scale(${t / 100})">${PALO[palo]}</g>`;
const glifo = (g, x, y, t, c) => `<g transform="translate(${x - t / 2} ${y - t / 2}) scale(${t / 512})">${icons[g].body.replaceAll("currentColor", c)}</g>`;
const texto = (t, x, y, s, c = NEGRO) => `<text x="${x}" y="${y}" font-family="Besley,Georgia,serif" font-weight="800" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`;
const carta = (dentro, fondo = PAPEL) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 400" width="250" height="400"><rect x="1.5" y="1.5" width="247" height="397" rx="16" fill="${fondo}" stroke="${NEGRO}" stroke-width="3"/>${dentro}</svg>\n`;
const doble = m => `<g>${m}</g><g transform="rotate(180 125 200)">${m}</g><path d="M16 200h218" stroke="${NEGRO}" stroke-width="3"/>`;
const FIG = { unter: "broadsword", ober: "musket", rey: "old-king" }, ESTACION = { corazon: "daisy", calabaza: "wheat", hoja: "grapes", bellota: "snowing" }, TINTA = { corazon: ROJO, hoja: VERDE, calabaza: "#8f6a08", bellota: OCRE };
for (const palo of Object.keys(C.PALOS)) for (const [fig, [rotulo]] of e(C.FIGURAS)) {
  let d;
  if (Number(fig)) {
    const cuatro = [[72, 90], [178, 90], [72, 152], [178, 152]], medio = { 7: [[72, 90], [178, 90], [125, 142]], 8: cuatro, 9: cuatro, 10: [...cuatro, [125, 121]] }[fig];
    d = `${medio.map(([x, y]) => p(palo, x, y, 50) + `<g transform="rotate(180 125 200)">${p(palo, x, y, 50)}</g>`).join("")}${fig === "7" || fig === "9" ? p(palo, 125, 200, 50) : ""}${texto(rotulo, 125, 46, 34)}<g transform="rotate(180 125 200)">${texto(rotulo, 125, 46, 34)}</g>`;
  } else if (fig === "as") d = doble(`${p(palo, 78, 72, 82)}${glifo(ESTACION[palo], 168, 118, 104, TINTA[palo])}${texto(C.ESPECIALES[`${palo}-as`][0].toUpperCase(), 125, 192, 20)}`);
  else { const alto = fig !== "unter", nombre = C.ESPECIALES[`${palo}-${fig}`]?.[0] ?? "Rey"; d = doble(`${p(palo, 50, alto ? 50 : 142, 58)}${glifo(FIG[fig], 154, 102, 134, TINTA[palo])}${texto(nombre, 125, 191, nombre.length > 14 ? 17 : 20)}`); }
  fs.writeFileSync(`${naipes}${palo}-${fig}.svg`, carta(d));
}
const rombos = Array.from({ length: 9 }, (_, j) => Array.from({ length: 5 }, (_, i) => `<path d="M${45 + i * 40} ${26 + j * 40}l14 18-14 18-14-18Z"/>`).join("")).join("");
fs.writeFileSync(`${naipes}reverso.svg`, carta(`<rect x="14" y="14" width="222" height="372" rx="8" fill="${AZUL}"/><g fill="none" stroke="${AMARILLO}" stroke-width="2.5">${rombos}</g><rect x="14" y="14" width="222" height="372" rx="8" fill="none" stroke="${NEGRO}" stroke-width="3"/>`));
for (const k of Object.keys(C.PALOS)) fs.writeFileSync(`${naipes}palo-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${PALO[k]}</svg>\n`);
console.log(`${fs.readdirSync(iconos).length} iconos y ${fs.readdirSync(naipes).length} naipes`);
