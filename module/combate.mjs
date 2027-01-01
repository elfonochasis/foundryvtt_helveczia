/** Iniciativa y lo que ocurre al pasar de ronda (45). */
import { ID } from "./config.mjs";
import { aviso } from "./tarjetas.mjs";
import { t } from "./i18n.mjs";
export class HZCombat extends Combat {
  async rollInitiative(ids, o = {}) {
    for (const id of [].concat(ids)) { const a = this.combatants.get(id)?.actor; if (a?.isOwner) await a.destinoAciago?.(); }
    return super.rollInitiative(ids, o);
  }
}
export class HZCombatant extends Combatant {
  /** 1d20 + Destreza y modificadores. */
  getInitiativeRoll() { return new Roll("1d20 + @inic", { inic: this.actor?.system.iniciativa ?? 0 }); }
}
/** La carga y la sorpresa duran una ronda; los lentos actúan los últimos por su cuenta. */
export async function alCambiarCombate(combate, cambios) {
  if (game.user !== game.users.activeGM || !("round" in cambios) || cambios.round < 2 || (combate.previous?.round ?? 0) > cambios.round) return; // Empezar el combate no gasta una ronda.
  for (const c of combate.combatants) {
    const a = c.actor; if (!a) continue;
    if (a.statuses.has("cargando")) await a.toggleStatusEffect("cargando", { active: false });
    if (a.statuses.has("sorprendido")) await a.toggleStatusEffect("sorprendido", { active: false });
    for (const e of a.items.filter(i => i.type === "estado" && i.system.activo && i.system.rondas !== null)) {
      if (e.system.rondas > 1) await e.update({ "system.rondas": e.system.rondas - 1 });
      else { await e.delete(); await aviso(a, e.name, t("helveczia.UI.TerminaElEfectoSobreName", { name: a.name })); }
    }
    if (a.getFlag(ID, "esquivas")) await a.unsetFlag(ID, "esquivas");
  }
}
