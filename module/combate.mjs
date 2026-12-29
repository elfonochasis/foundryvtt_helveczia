/** Iniciativa y lo que ocurre al pasar de ronda (45). */
import { ID } from "./config.mjs";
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
  if (game.user !== game.users.activeGM || !("round" in cambios)) return;
  for (const c of combate.combatants) {
    const a = c.actor; if (!a) continue;
    if (a.statuses.has("cargando")) await a.toggleStatusEffect("cargando", { active: false });
    if (a.statuses.has("sorprendido") && cambios.round > 1) await a.toggleStatusEffect("sorprendido", { active: false });
    if (a.getFlag(ID, "esquivas")) await a.unsetFlag(ID, "esquivas");
  }
}
