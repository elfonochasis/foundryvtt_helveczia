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
import { mudar, ofrecerMudanza, registrarMudanza } from "./module/mudanza.mjs";
import { registrarSoporte } from "./module/soporte.mjs";
import { t as tr, D } from "./module/i18n.mjs";

const { ID, RUTA } = C;
registrarSoporte({ id: ID, tipo: "system", titulo: D("helveczia.Datos._.Helveczia", "Helvéczia"), repo: "https://github.com/elfonochasis/foundryvtt_helveczia" });

Hooks.once("init", () => {
  game.helveczia = { config: C, tirar, atacar, lanzar, descansar, abrirAlmanaque, mudar, crear: a => new Creacion(a).render({ force: true }), macro };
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
  hoja(Actor, HojaPersonaje, ["personaje"], tr("helveczia.UI.HelvecziaPersonaje"));
  hoja(Actor, HojaPnj, ["pnj"], tr("helveczia.UI.HelvecziaMonstruoOPnj"));
  hoja(Item, HojaObjeto, Object.keys(ITEMS), tr("helveczia.UI.HelvecziaObjeto"));

  const ajuste = (clave, name, hint) => game.settings.register(ID, clave, { scope: "world", config: true, type: Boolean, default: true, name, hint });
  ajuste("danoAutomatico", tr("helveczia.UI.AplicarElDanoAMonstruosY"), tr("helveczia.UI.CuandoUnAtaqueAciertaAUna"));
  ajuste("tirarPnj", tr("helveczia.UI.TirarLosPgYLaVirtud"), tr("helveczia.UI.CadaMonstruoOPnjQueLlega"));
  registrarMudanza({ viejo: C.ID_ANTIGUO, nuevo: ID });
  game.settings.register(ID, "textos", { scope: "world", config: false, type: Number, default: 0 });
  game.settings.registerMenu(ID, "importarManual", {
    name: tr("helveczia.UI.ImportarDeTuManual"), label: tr("helveczia.UI.ElegirPdf"), icon: "fa-solid fa-book-open", restricted: true,
    hint: tr("helveczia.UI.SacaDeTuPropioPdfLos"),
    type: class extends foundry.applications.api.ApplicationV2 { async render() { importarManual(); return this; } }
  });
  return foundry.applications.handlebars.loadTemplates(["parte-estados", "chat-botones"].map(t => `${RUTA}/templates/${t}.hbs`));
});

Hooks.once("ready", async () => { game.socket.on(`system.${ID}`, alRecibir); await cargarTextos(); return ofrecerMudanza(); });
Hooks.on("renderChatMessageHTML", prepararMensaje);
Hooks.on("createChatMessage", alCrearMensaje);
Hooks.on("createChatMessage", alPedirAyuda);
Hooks.on("updateCombat", alCambiarCombate);
for (const h of ["updateActor", "createActor", "deleteActor"]) Hooks.on(h, refrescarAlmanaque);
Hooks.on("createToken", (ficha, opciones, usuario) => { if (usuario === game.user.id && ficha.actor?.type === "pnj" && !ficha.actorLink && game.settings.get(ID, "tirarPnj")) ficha.actor.tirarPnj(); });

Hooks.on("getSceneControlButtons", controles => {
  const tokens = controles.tokens;
  if (!tokens?.tools) return;
  tokens.tools.helvecziaAlmanaque = { name: "helvecziaAlmanaque", title: tr("helveczia.UI.AlmanaqueDelDirector"), icon: "fa-solid fa-book-atlas", order: 90, button: true, visible: game.user.isGM, onChange: () => abrirAlmanaque() };
  tokens.tools.helvecziaDescanso = { name: "helvecziaDescanso", title: tr("helveczia.UI.Descansar"), icon: "fa-solid fa-bed", order: 91, button: true, visible: true, onChange: () => { const pj = miPersonaje(); return pj ? descansar(pj) : void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeTuPersonaje")); } };
});

/** Usa un objeto desde la barra de macros. */
function macro(tipo, nombre) {
  const actor = miPersonaje();
  if (!actor) return void ui.notifications.warn(tr("helveczia.UI.SeleccionaLaFichaDeTuPersonaje"));
  const item = actor.items.find(i => i.type === tipo && i.name === nombre);
  if (!item) return void ui.notifications.warn(tr("helveczia.UI.NameNoTieneNombre", { name: actor.name, nombre }));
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
