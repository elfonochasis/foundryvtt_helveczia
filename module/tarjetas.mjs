/** Tarjetas de chat, diálogos y tiradas sueltas. */
import { ID, RUTA } from "./config.mjs";
import { aplicarModo } from "./modos.mjs";

export const pintar = (plantilla, datos) => foundry.applications.handlebars.renderTemplate(`${RUTA}/templates/${plantilla}.hbs`, datos);
export const tira = async (formula, datos = {}) => new Roll(String(formula), datos).evaluate();
export const azar = async (n, d = 6) => (await tira(`1d${d}`)).total <= n;
export const hablante = actor => ChatMessage.getSpeaker(actor ? { actor } : {});
export const esc = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Crea una tarjeta. Los botones llevan {accion, icono, texto, para: "dj"|"dueno", una, ...datos}. */
export async function nota(actor, plantilla, datos, flags = {}, { modo, ...extra } = {}) {
  const botones = datos.botones?.filter(Boolean).map(({ accion, icono, texto, para, una, ...resto }) => ({ accion, icono, texto, para, una, datos: JSON.stringify(resto) }));
  const content = await pintar(`chat-${plantilla}`, { ...datos, botones, palo: actor?.system.clase, retrato: actor?.img });
  const mensaje = { speaker: hablante(actor), content, flags: { [ID]: { actor: actor?.uuid ?? null, ...flags } }, ...extra };
  if (mensaje.rolls?.length) mensaje.sound = CONFIG.sounds?.dice;
  return ChatMessage.create(aplicarModo(mensaje, modo));
}
export const aviso = (actor, titulo, texto, { botones = [], flags = {}, pag = "", lineas = [], ...extra } = {}) => nota(actor, "nota", { titulo, texto, botones, pag, lineas }, flags, extra);

export function miPersonaje() {
  const pj = game.user.character ?? canvas.tokens?.controlled[0]?.actor;
  if (pj?.type === "personaje" && pj.isOwner) return pj;
  const mios = game.actors.filter(a => a.type === "personaje" && a.isOwner);
  return mios.length === 1 ? mios[0] : null;
}
export const objetivos = () => [...(game.user.targets ?? [])].filter(t => t.actor).map(t => ({ actor: t.actor, token: t, uuid: t.actor.uuid, nombre: t.name ?? t.actor.name }));
export const objetivo = () => objetivos()[0] ?? null;
export const enMano = () => { const l = (canvas.tokens?.controlled ?? []).map(t => t.actor).filter(a => a?.isOwner); return l.length ? l : [miPersonaje()].filter(Boolean); };

/** Diálogo con el aspecto del sistema. Devuelve los datos del formulario o null. */
export async function pregunta({ titulo, contenido, ok = "Aceptar", icono = "fa-solid fa-check", ancho = 440, render }) {
  const v = await foundry.applications.api.DialogV2.wait({
    window: { title: titulo }, classes: ["helveczia", "hz-dialogo"], position: { width: ancho }, rejectClose: false, content: contenido, render,
    buttons: [{ action: "ok", label: ok, icon: icono, default: true, callback: (ev, boton) => Object.fromEntries([...new FormData(boton.form)].reduce((m, [k, x]) => m.set(k, m.has(k) ? [].concat(m.get(k), x) : x), new Map())) }]
  });
  return v && typeof v === "object" ? v : null;
}
export const campo = (label, control) => `<label class="hz-campo"><span>${label}</span>${control}</label>`;
export const opciones = (o, puesto) => Object.entries(o).map(([k, v]) => `<option value="${esc(k)}" ${String(k) === String(puesto) ? "selected" : ""}>${esc(v)}</option>`).join("");
export const casilla = (name, label, puesta = false, value = "on") => `<label class="hz-check"><input type="checkbox" name="${name}" value="${value}" ${puesta ? "checked" : ""}> ${label}</label>`;
