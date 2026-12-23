import { SPECIES } from '../data/species.js';
export const scale = (lv) => 1 + .11 * (lv - 1);
export const maxHp = (m) => Math.round(SPECIES[m.sp].hp * scale(m.lv));
export const known = (m) => SPECIES[m.sp].cards.filter(([l]) => l <= m.lv).map(([, c]) => c);
export const xpNeed = (lv) => Math.round(26 * lv + .35 * lv * lv);
export const MAX_LV = 50;
export function makeMon(sp, lv) {
  const m = { sp, lv, xp: 0, hp: 0, deck: [] };
  m.deck = known(m).slice(-4); m.hp = maxHp(m); return m;
}
// Adds experience and returns what happened: level ups, new cards, refirings.
export function gainXp(m, amount) {
  const out = []; if (m.lv >= MAX_LV) return out;
  m.xp += amount;
  while (m.lv < MAX_LV && m.xp >= xpNeed(m.lv)) {
    m.xp -= xpNeed(m.lv);
    const before = known(m), hp0 = maxHp(m); m.lv++;
    const evo = SPECIES[m.sp].evo; let from = null;
    if (evo && m.lv >= evo[1]) { from = m.sp; m.sp = evo[0]; }
    if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - hp0);
    out.push({ k: 'level', mon: m, lv: m.lv });
    for (const c of known(m)) if (!before.includes(c)) {
      const slot = m.deck.length < 4; if (slot) m.deck.push(c); else {
        // Swap out the oldest card that isn't the only guard.
        const i = m.deck.findIndex((d) => d === 'bump'); if (i >= 0) m.deck[i] = c;
      }
      out.push({ k: 'learn', mon: m, card: c, equipped: m.deck.includes(c) });
    }
    if (from) out.push({ k: 'evolve', mon: m, from, to: m.sp });
  }
  return out;
}
