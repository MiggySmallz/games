// Runs the rules in order and decides what the action button does. No page access in here either,
// so tools/bot.mjs can play it in Node.
import * as C from './core.js';
import { ITEMS } from './data/items.js';
import { PEOPLE } from './data/people.js';
import { newState, SAVE_VERSION } from './data/state.js';
import * as World from './sim/world.js';
import * as People from './sim/people.js';
import * as Farm from './sim/farm.js';
import * as Craft from './sim/craft.js';
import * as Trade from './sim/trade.js';
import * as Quests from './sim/quests.js';
import * as Law from './sim/law.js';
import * as Empire from './sim/empire.js';
import { MAPS } from './sim/map.js';

export * from './core.js';
export * from './sim/map.js';
export * from './sim/world.js';
export * from './sim/people.js';
export * from './sim/farm.js';
export * from './sim/craft.js';
export * from './sim/trade.js';
export * from './sim/quests.js';
export * from './sim/law.js';
export * from './sim/empire.js';

const wrap = (s) => ({ s, ev: [], rt: {} });
export function newGame(seed) {
  const g = wrap(newState(seed));
  for (const [item, n] of [['hoe', 1], ['can', 1], ['seed_giggleroot', 8], ['seed_potato', 6], ['sandwich', 1]]) C.give(g, { item, n }, true);
  People.peopleDay(g); Law.lawDay(g); Trade.tradeDay(g); g.ev.length = 0;
  return g;
}
export function loadGame(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json; if (!s || s.v !== SAVE_VERSION) return null;
  const fresh = newState(s.rng); for (const k in fresh) s[k] ??= fresh[k]; // saves from before a field existed
  for (const k in fresh.stats) s.stats[k] ??= 0; for (const id in fresh.people) s.people[id] ??= fresh.people[id];
  return wrap(s);
}
export const saveGame = (g) => JSON.stringify(g.s);

// input: { ax, ay, sneak, act, target }. Not called while a menu is open, so time stops there.
export function tick(g, input, dt) {
  const s = g.s, p = s.player, minutes = dt * C.MIN_PER_SEC;
  s.min += minutes; if (p.boost > 0) p.boost = Math.max(0, p.boost - minutes);
  if (p.anim && (p.anim.t -= dt) <= 0) p.anim = null;
  p.sneak = !!input.sneak;
  World.movePlayer(g, p.anim ? 0 : input.ax || 0, p.anim ? 0 : input.ay || 0, dt);
  if (input.act) act(g, input.target);
  People.peopleTick(g, dt); Law.lawTick(g, dt); Trade.tradeTick(g, minutes); Craft.craftTick(g, minutes); Empire.empireTick(g, dt); Quests.questTick(g);
  if (s.min >= C.DAY_END) g.rt.endDay ??= 'late';
}

export const front = (g) => { const p = g.s.player, d = C.DIRS[p.dir]; return { x: Math.floor(p.x + d.x * 0.8), y: Math.floor(p.y - 0.15 + d.y * 0.8) }; };
const PROP_ACTS = {
  bed_own: ['Go to bed', { panel: 'sleep' }], table: ['Read the letter', { panel: 'letter' }], stand: ['Open your stand', { panel: 'stand' }], noticeboard: ['Read the notices', { panel: 'notice' }],
  shipcrate: ['Check the shipment', { panel: 'shipcrate' }], estates: ['Property for sale', { panel: 'office' }],
  shop_grocer: ['Shop', { panel: 'shop', shop: 'grocer' }], shop_sweets: ['Shop', { panel: 'shop', shop: 'sweets' }], shop_hardware: ['Shop', { panel: 'shop', shop: 'hardware' }],
};
const OBJ_ACTS = { barrel: ['Mix', 'mix'], bench: ['Pack', 'pack'], chest: ['Open chest', 'chest'] };

// What the action button would do right now: { text, x, y, run }. The hint on screen and the action itself share this, so they always agree.
export function choose(g, target) {
  const p = g.s.player, m = p.map, f = target || front(g), at = { x: f.x + 0.5, y: f.y + 0.5 };
  if (p.hidden != null) return { text: 'Climb out', x: p.x, y: p.y - 1, run: () => Law.unhide(g) };
  const who = target ? People.personNear(g, at.x, at.y + 0.3, 0.9) : People.personNear(g, p.x + C.DIRS[p.dir].x * 0.7, p.y + C.DIRS[p.dir].y * 0.7, 1);
  if (who && C.dist(g.s.people[who], p) < 2.2) return { text: 'Talk to ' + PEOPLE[who].name, x: g.s.people[who].x, y: g.s.people[who].y - 1.6, run: () => { People.facePlayer(g, who); C.emit(g, 'open', { panel: 'talk', id: who }); } };
  const hint = Farm.farmHint(g, f.x, f.y), soil = g.s.soil[m + ':' + f.x + ',' + f.y];
  const farm = { text: hint, x: at.x, y: f.y, tile: f, run: () => { if (Farm.farmAct(g, f.x, f.y)) p.anim = { kind: g.s.bag[g.s.held]?.item === 'can' ? 'water' : 'dig', t: 0.16 }; } };
  if (hint && soil?.crop && /harvest|pick/i.test(hint)) return farm;
  const o = World.objAt(g, m, f.x, f.y);
  if (o && OBJ_ACTS[o.type] && C.held(g)?.item !== 'hoe') { const [text, panel] = OBJ_ACTS[o.type]; return { text, x: at.x, y: f.y - 0.4, tile: f, run: () => C.emit(g, 'open', { panel, obj: o.id }) }; }
  const found = m === 'world' && g.s.forage.find((q) => q.x === f.x && q.y === f.y);
  if (found) return { text: 'Pick up ' + ITEMS[found.item].name.toLowerCase(), x: at.x, y: f.y, tile: f, run: () => { if (!C.give(g, { item: found.item, n: 1 })) { g.s.forage = g.s.forage.filter((q) => q !== found); C.addXp(g, 1); C.emit(g, 'pickup', { x: f.x, y: f.y, map: m }); } } };
  const hit = World.propAt(m, f.x, f.y);
  if (hit) {
    const a = PROP_ACTS[hit.prop.type];
    if (a) return { text: a[0], x: hit.prop.x + (hit.prop.w || 1) / 2, y: hit.prop.y - 0.3, run: () => C.emit(g, 'open', a[1]) };
    if (Law.canHide?.(g, hit.index) ?? false) return { text: 'Hide', x: at.x, y: f.y - 0.4, run: () => Law.hide(g, hit.index) };
  }
  if (hint) return farm;
  const h = C.held(g);
  if (h && ITEMS[h.item]?.throws && m === 'world' && g.s.wardens.length && (g.s.chase.on || Law.visibility(g) > 0.05 || C.curfew(g))) { const d = C.DIRS[p.dir], w = g.s.wardens.filter((q) => C.dist(q, p) < 8).sort((q, r) => C.dist(q, p) - C.dist(r, p))[0], to = w || { x: p.x + d.x * 4, y: p.y + d.y * 4 }; return { text: 'Throw chips', x: p.x, y: p.y - 2, run: () => Law.throwChips(g, to.x, to.y) }; } // at the nearest warden: there's no time to aim
  if (h && ITEMS[h.item]?.energy && p.energy < p.maxEnergy) return { text: 'Eat ' + ITEMS[h.item].name.toLowerCase(), x: p.x, y: p.y - 2, run: () => Craft.eat(g, g.s.held) };
  return null;
}
export function act(g, target) { const c = choose(g, target); if (c) c.run(); return !!c; }
export const hint = (g, target) => { const c = choose(g, target); return c ? { text: c.text, x: c.x, y: c.y, tile: c.tile } : null; };

// Ends the day. how: 'bed', 'late' (fell asleep outside) or 'caught'.
export function sleep(g, how = 'bed') {
  const s = g.s, p = s.player, day = s.day, night = 1440 + C.DAY_START - s.min; g.rt.endDay = null;
  if (p.hidden != null) Law.unhide(g);
  Craft.craftTick(g, night); Empire.empireDay(g); Farm.farmDay(g);
  if (how === 'late') { const fee = Math.min(s.cash, 25); s.cash -= fee; s.today.notes.push(fee ? `You fell asleep outside. Someone carried you home and took ${C.money(fee)} for their trouble.` : 'You fell asleep outside. Someone carried you home.'); }
  const summary = { day, how, ...structuredClone(s.today), rank: C.rankOf(g) };
  s.day++; s.min = C.DAY_START; Quests.rollWeather(g);
  s.today = { cash: 0, bank: 0, spent: 0, sold: 0, harvested: 0, laundered: 0, notes: [] };
  Object.assign(p, { map: 'house', x: 5.5, y: 4.5, dir: 0, moving: false, anim: null, boost: 0, hidden: null, energy: how === 'bed' ? p.maxEnergy : Math.round(p.maxEnergy * 0.7) });
  Law.lawDay(g); Trade.tradeDay(g); People.peopleDay(g); g.rt.dealUntil = 0;
  summary.notes.push(...s.today.notes); s.today.notes = []; // a raid or inspection you slept through is settled by lawDay
  C.emit(g, 'morning', { summary }); return summary;
}
export { MAPS };
