import * as C from "./module/config.mjs";
import { ITEMS, PersonajeData, PnjData } from "./module/datos.mjs";
import { HZActor, HZItem } from "./module/actor.mjs";
import { HZCombat, HZCombatant, alCambiarCombate } from "./module/combate.mjs";
import { alCrearMensaje, alRecibir, atacar, prepararMensaje, tirar } from "./module/tirada.mjs";
import { lanzar } from "./module/magia.mjs";
import { descansar } from "./module/descanso.mjs";
import { HojaObjeto, HojaPersonaje, HojaPnj } from "./module/hojas.mjs";
import { Creacion } from "./module/creacion.mjs";
import { alPedirAyuda } from "./module/diablo.mjs";
import { abrirAlmanaque, refrescarAlmanaque } from "./module/almanaque.mjs";
import { cargarTextos, importarManual } from "./module/manual.mjs";
import { miPersonaje } from "./module/tarjetas.mjs";
import { registrarSoporte } from "./module/soporte.mjs";

const { ID, RUTA } = C;
registrarSoporte({ id: ID, tipo: "system", titulo: "Helvéczia", repo: "https://github.com/elfonochasis/foundryvtt_helveczia" });

Hooks.once("init", () => {
  game.helveczia = { config: C, tirar, atacar, lanzar, descansar, abrirAlmanaque, crear: a => new Creacion(a).render({ force: true }), macro };
  CONFIG.Actor.documentClass = HZActor;
  CONFIG.Item.documentClass = HZItem;
  CONFIG.Combat.documentClass = HZCombat;
  CONFIG.Combatant.documentClass = HZCombatant;
  Object.assign(CONFIG.Actor.dataModels, { personaje: PersonajeData, pnj: PnjData });
  Object.assign(CONFIG.Item.dataModels, ITEMS);
  CONFIG.Actor.trackableAttributes = { personaje: { bar: ["pg"], value: ["virtud", "ca.total", "px"] }, pnj: { bar: ["pg"], value: ["virtud", "caTotal"] } };

  // Estados propios más «muerto». v13 los guarda en una lista y v14, por clave.
  const propios = Object.entries(C.ESTADOS).map(([id, e]) => ({ id, name: e.label, img: C.icono(`token-${id}`) }));
  if (Array.isArray(CONFIG.statusEffects)) CONFIG.statusEffects = [...CONFIG.statusEffects.filter(e => e.id === "dead"), ...propios];
  else {
    for (const k of Object.keys(CONFIG.statusEffects)) if (k !== "dead") delete CONFIG.statusEffects[k];
    for (const e of propios) CONFIG.statusEffects[e.id] = e;
  }

  const { DocumentSheetConfig } = foundry.applications.apps;
  const hoja = (doc, clase, types, label) => DocumentSheetConfig.registerSheet(doc, ID, clase, { types, makeDefault: true, label });
  hoja(Actor, HojaPersonaje, ["personaje"], "Helvéczia: personaje");
  hoja(Actor, HojaPnj, ["pnj"], "Helvéczia: monstruo o PNJ");
  hoja(Item, HojaObjeto, Object.keys(ITEMS), "Helvéczia: objeto");

  const ajuste = (clave, name, hint) => game.settings.register(ID, clave, { scope: "world", config: true, type: Boolean, default: true, name, hint });
  ajuste("danoAutomatico", "Aplicar el daño a monstruos y PNJ", "Cuando un ataque acierta a una ficha marcada, el daño se aplica solo y se puede deshacer desde el chat. Los personajes siempre lo aplican desde el botón.");
  ajuste("tirarPnj", "Tirar los PG y la Virtud al colocar una ficha", "Cada monstruo o PNJ que llega a una escena tira sus PG (1d8 por nivel) y su Virtud.");
  game.settings.register(ID, "textos", { scope: "world", config: false, type: Number, default: 0 });
  game.settings.registerMenu(ID, "importarManual", {
    name: "Importar de tu manual", label: "Elegir PDF", icon: "fa-solid fa-book-open", restricted: true,
    hint: "Saca de tu propio PDF los textos íntegros de conjuros, monstruos y objetos, las tablas literarias y la aventura. El sistema no los incluye.",
    type: class extends foundry.applications.api.ApplicationV2 { async render() { importarManual(); return this; } }
  });
  return foundry.applications.handlebars.loadTemplates(["parte-estados", "chat-botones"].map(t => `${RUTA}/templates/${t}.hbs`));
});

Hooks.once("ready", () => { game.socket.on(`system.${ID}`, alRecibir); return cargarTextos(); });
Hooks.on("renderChatMessageHTML", prepararMensaje);
Hooks.on("createChatMessage", alCrearMensaje);
Hooks.on("createChatMessage", alPedirAyuda);
Hooks.on("updateCombat", alCambiarCombate);
for (const h of ["updateActor", "createActor", "deleteActor"]) Hooks.on(h, refrescarAlmanaque);
Hooks.on("createToken", (ficha, opciones, usuario) => { if (usuario === game.user.id && ficha.actor?.type === "pnj" && !ficha.actorLink && game.settings.get(ID, "tirarPnj")) ficha.actor.tirarPnj(); });

Hooks.on("getSceneControlButtons", controles => {
  const tokens = controles.tokens;
  if (!tokens?.tools) return;
  tokens.tools.helvecziaAlmanaque = { name: "helvecziaAlmanaque", title: "Almanaque del director", icon: "fa-solid fa-book-atlas", order: 90, button: true, visible: game.user.isGM, onChange: () => abrirAlmanaque() };
  tokens.tools.helvecziaDescanso = { name: "helvecziaDescanso", title: "Descansar", icon: "fa-solid fa-bed", order: 91, button: true, visible: true, onChange: () => { const pj = miPersonaje(); return pj ? descansar(pj) : void ui.notifications.warn("Selecciona la ficha de tu personaje."); } };
});

/** Usa un objeto desde la barra de macros. */
function macro(tipo, nombre) {
  const actor = miPersonaje();
  if (!actor) return void ui.notifications.warn("Selecciona la ficha de tu personaje.");
  const item = actor.items.find(i => i.type === tipo && i.name === nombre);
  if (!item) return void ui.notifications.warn(`${actor.name} no tiene «${nombre}».`);
  if (tipo === "arma") return atacar(actor, item);
  if (tipo === "habilidad") return tirar(actor, "habilidad", nombre);
  if (tipo === "conjuro") return lanzar(actor, item);
  return item.sheet.render({ force: true });
}
Hooks.on("hotbarDrop", (barra, datos, hueco) => {
  if (datos.type !== "Item") return;
  const item = fromUuidSync(datos.uuid);
  if (!["arma", "habilidad", "conjuro", "equipo"].includes(item?.type)) return;
  const command = `game.helveczia.macro(${JSON.stringify(item.type)}, ${JSON.stringify(item.name)});`;
  Promise.resolve(game.macros.find(m => m.isOwner && m.command === command) ?? Macro.implementation.create({ name: item.name, type: "script", img: item.img, command })).then(m => game.user.assignHotbarMacro(m, hueco));
  return false;
});
