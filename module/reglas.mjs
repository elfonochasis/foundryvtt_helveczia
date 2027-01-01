/** Reglas puras, sin Foundry: se prueban en tests/reglas.test.mjs. Entre paréntesis, la página del manual. */
import * as C from "./config.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

/** (característica ÷ 3) - 3 (17). */
export const mod = v => Math.min(3, Math.floor(Math.max(0, v) / 3) - 3);
export const signo = n => (n < 0 ? `-${-n}` : `+${n}`);
export const nivelTotal = n => Object.values(n).reduce((s, v) => s + v, 0);

/** Ataque base (21): guerrero, nivel; los demás, nivel × 2 ÷ 3. El soldado va un nivel por delante. */
export const ataqueBase = (n, esp = "") => n.guerrero + (esp === "soldado" && n.guerrero ? 1 : 0) + ["vagabundo", "clerigo", "estudiante"].reduce((s, k) => s + Math.floor(n[k] * 2 / 3), 0);
/** Salvaciones base (21): buena, nivel ÷ 2 + 2; mala, nivel ÷ 2. Con varias clases se suman. */
export function salvacionesBase(n, esp = "") {
  const r = { bravura: 0, agilidad: 0, tentacion: 0 };
  for (const [k, v] of Object.entries(n)) if (v) for (const s of Object.keys(r)) r[s] += Math.floor(v / 2) + (C.CLASES[k].buenas.includes(s) ? 2 : 0);
  if (esp === "campeon" && n.guerrero) for (const s of Object.keys(r)) r[s] += 1;
  return r;
}
export const conjurosPorNivel = n => C.CONJUROS_NIVEL[Math.min(6, Math.max(n.clerigo, n.estudiante))];
/** Conjuros extra por característica alta (17). */
export const conjurosExtra = v => (v >= 18 ? [1, 1, 1] : v >= 15 ? [1, 1, 0] : v >= 12 ? [1, 0, 0] : [0, 0, 0]);
/** Los 2 × 8 espacios son para Fuerza 18; uno menos por cada escalón (32). */
export const capacidad = fue => 13 + mod(fue);
/** Tramos de Virtud: siete puntos cada uno (39-40). */
export const tramoVirtud = v => (v <= 7 ? "baja" : v <= 14 ? "media" : "alta");
export const TRAMOS = { baja: "Baja Virtud", media: "Virtud media", alta: "Alta Virtud" };

/**
 * Cambio de Virtud (40-42). acto: {puntos (con signo), confesion, exhaustiva, voto, fe, predestinado}.
 * Devuelve {virtud, cambio, nota}. Salir de la baja Virtud pide una obra de 2 o una confesión exhaustiva;
 * con 3 o menos, una de 3 y las confesiones no sirven.
 */
export function cambiaVirtud(actual, { puntos, confesion = false, exhaustiva = false, voto = false, fe = "catolico", predestinado = "" }) {
  let p = puntos;
  if (p < 0 && voto) p -= 1;
  if (fe === "calvinista" && predestinado && p && !confesion) p += (predestinado === "alta" && p > 0) ? 1 : (predestinado === "baja" && p < 0) ? -1 : 0;
  if (p > 0 && actual <= 3) {
    if (confesion) return { virtud: actual, cambio: 0, nota: tr("helveczia.UI.ConTanBajaVirtudLaConfesion") };
    if (p < 3) { const v = Math.min(3, actual + p); return { virtud: v, cambio: v - actual, nota: v === 3 ? tr("helveczia.UI.ParaSalirDeLaMuyBaja") : "" }; }
  }
  let v = Math.max(1, Math.min(21, actual + p)), nota = "";
  if (p > 0 && actual <= 7 && v > 7 && !(confesion ? exhaustiva : p >= 2)) { v = 7; nota = tr("helveczia.UI.ParaSalirDeLaBajaVirtud"); }
  return { virtud: v, cambio: v - actual, nota };
}

/** «Veneno (Normal, 1d6 PG / 2d6 PG)» → {cd, ahora, luego} (147). null si el texto no trae uno. */
export function venenoDe(texto = "") {
  const m = texto.match(/[Vv]eneno\S*\s*\((Normal|Difícil|Heroica|Bravura), ([^/)]+) \/ ([^)]+)\)/);
  return m ? { cd: { "Difícil": 18, Heroica: 24 }[m[1]] ?? 12, ahora: m[2].trim(), luego: m[3].trim() } : null;
}
/** Resultado de una prueba (9, 26). */
export function prueba(dado, total, cd) {
  const grado = total >= 24 ? "Heroica" : total >= 18 ? tr("helveczia.UI.Dificil2") : total >= 12 ? "Normal" : "";
  if (dado === 20) return { exito: true, rotundo: true, grado: grado || "Normal" };
  if (dado === 1) return { exito: false, grave: true, grado: "" };
  return { exito: cd ? total >= cd : null, grado };
}
/** Enfrentada: gana quien saca 5 o más por encima (9). 1, 0 o -1. */
export const enfrentada = (a, b) => (a - b >= 5 ? 1 : b - a >= 5 ? -1 : 0);
/** ¿Acierta? 20 siempre, 1 nunca (45). Sin CA conocida, null. */
export const acierta = (dado, total, ca) => (dado === 20 ? true : dado === 1 ? false : ca === null ? null : total >= ca);

/** Fuerza al daño: ×1½ a dos manos si suma. */
export const fuerzaDano = (m, dos) => (dos && m > 0 ? Math.floor(m * 1.5) : m);
/** Pólvora: cada dado en su máximo se vuelve a tirar y se suma (35). */
export const explosivo = f => f.replace(/(\d+d\d+)\+(?!\s*\d)/g, "$1x");
/** Maestro de armas (21). */
export function maestria(veces, eleccion = "dano") {
  if (!veces) return { dano: 0, ataque: 0 };
  if (veces === 1) return { dano: 2, ataque: 0 };
  if (veces === 2) return eleccion === "golpe" ? { dano: 2, ataque: 1 } : { dano: 3, ataque: 0 };
  return { dano: 3, ataque: 1 };
}
export const furtivo = nivel => Math.ceil(nivel / 2);

/** Recarga en medias rondas (34-35, 47). */
export function recarga(medias, rapido) {
  if (!rapido || !medias) return medias;
  return medias >= 6 ? 5 : medias - 1;
}
export const rondas = m => ({ 0: tr("helveczia.UI.SinRecarga"), 1: "½ ronda", 2: "1 ronda", 3: "1½ rondas", 5: "2½ rondas", 6: "3 rondas" })[m] ?? `${m / 2} rondas`;

/** Medicina según el grado (28). */
export const medicina = grado => ({ Normal: "1d4", "Difícil": "1d4+2", Heroica: "1d4+4" })[grado] ?? null;

/** Monedas: 1 tá = 10 pfg = 100 gr (32). */
export const enGr = ({ ta = 0, pfg = 0, gr = 0 }) => ta * 100 + pfg * 10 + gr;
export const deGr = g => ({ ta: Math.floor(g / 100), pfg: Math.floor(g % 100 / 10), gr: g % 10 });
export function precio(g) {
  if (!g) return "-";
  if (g % 100 === 0) return tr("helveczia.UI.PTa", { p: g / 100 });
  if (g % 10 === 0) return `${g / 10} pfg`;
  return `${g} gr`;
}
/** Paga quitando de las monedas que hay y da cambio. Null si no llega. */
export function pagar(bolsa, gr) { const t = enGr(bolsa) - gr; return t < 0 ? null : deGr(t); }

export const espacios = ({ cantidad = 1, porEspacio = 1, espacios: e = 1 }) => (cantidad ? Math.ceil(cantidad / Math.max(1, porEspacio)) * e : 0);
export const pxReto = nivel => C.PX_RETO[Math.min(10, Math.max(1, nivel)) - 1];
export const nivelPorPX = px => C.PX.findLastIndex(p => px >= p) + 1;

/** Dosis y coste de un veneno según sus puntos (112). */
export function veneno(puntos) {
  const cd = puntos >= 9 ? 24 : puntos >= 5 ? 18 : 12;
  return { cd, materias: puntos * 50, final: puntos * 150 };
}
/** Dosis: 1d3+1, y +2 o +3 con Difícil o Heroica, menos lo que pide la preparación (112). */
export const dosisVeneno = (cd, total) => { const g = t => (t >= 24 ? 2 : t >= 18 ? 1 : 0); return `1d3+${1 + Math.max(0, g(total) - g(cd))}`; };

/** Salvaciones de un monstruo (147): la mejor, NV÷2+2; las demás, NV÷2; más el bonificador de nivel. */
export const tipoEncuentro = (lugar, d6, d12) => { const l = C.LUGARES[lugar], mitad = d6 <= l.d6 ? 0 : 1; const i = (mitad ? l.b : l.a).findIndex(t => d12 <= t); return C.TIPOS_ENCUENTRO[mitad][i]; };

/** La mano del Diablo (58-59). */
export const carta = id => { const [palo, fig] = id.split("-"), [n, puntos, coste] = C.FIGURAS[fig]; return { id, palo, fig, nombre: tr("helveczia.UI.NDeLargo", { n, largo: C.PALOS[palo].largo }), corto: n, puntos, coste, especial: C.ESPECIALES[id] ?? (fig === "rey" ? ["", tr("helveczia.UI.SiElPersonajeTieneNivel5")] : null) }; };
export const BARAJA = Object.keys(C.PALOS).flatMap(p => Object.keys(C.FIGURAS).map(f => `${p}-${f}`));
export const sumaCartas = ids => ids.reduce((s, id) => s + carta(id).puntos, 0);
/** Usos de la Santa Biblia por aventura (58). */
export const usosBiblia = v => ({ baja: 1, media: 2, alta: 3 })[tramoVirtud(v)];

registraDatos({ TRAMOS });
