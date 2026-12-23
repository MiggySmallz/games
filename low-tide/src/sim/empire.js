// Property, laundering, hired help and orders out to sea.
//
// Workers are real bodies who walk to each job. Goods are only ever moved from one list to another (chest, a worker's
// hands, a barrel, the crate), so nothing is made or lost on the way. If you go to bed early, finishDay() plays out the
// rest of their shift with the same jobs, minus the walking.
import { DAY_END, addSuspicion, addXp, canPay, chance, clamp, contrabandIn, dirTo, dist, earnBank, earnCash, emit, fxKey, hasUpgrade, isProduct, makeProduct, money, newId, pay, pick, putIn, rand, randInt, rankOf, roomFor, sameStack, takeAt, takeItem, countItem, unitValue } from '../core.js';
import { CROPS, EFFECTS, INGREDIENTS, QUALITY, WRAPS, mixEffects } from '../data/plants.js';
import { ITEMS } from '../data/items.js';
import { HANDOVERS, PEOPLE, WORKERS } from '../data/people.js';
import { GID } from '../data/places.js';
import { PROPERTY, RANKS } from '../data/progress.js';
import { MAPS } from './map.js';
import { solidAt, walk } from './world.js';
import { cropYield, plantTile, rightSeason, soilKey, takeCrop, waterTile } from './farm.js';
import { BATCH, collectMixTo, craftTick, knownFx, mixCost, startMixFrom } from './craft.js';
import { applyFx, fairPrice, score, sellPrice } from './trade.js';
import { eventToday } from './quests.js';
import { sendMessage } from './law.js';

const no = (why) => ({ ok: false, why }), whole = (n) => Math.floor(Number(n)) || 0;
const rankName = (r) => `Rank ${r}: ${RANKS[r].name}`;
export const empire = (g) => (g.s.empire ??= { levels: {}, left: [], plots: {}, offer: null, nextOffer: 0, gave: 0 });
const note = (g, text) => { g.s.today.notes.push(text); };
export const workerById = (g, wid) => g.s.workers.find((w) => w.id === wid) ?? null;

// ---- Property
export function buyProperty(g, id) {
  const p = Object.hasOwn(PROPERTY, id ?? '') ? PROPERTY[id] : null; if (!p || !p.price) return no('Desmond has never heard of it.');
  if (g.s.owned[id]) return no('It\'s already yours.'); if (rankOf(g) < p.rank) return no(rankName(p.rank));
  if (!canPay(g, p.price, 'bank')) return no(g.s.cash + g.s.bank >= p.price ? 'Desmond wants clean money, from the bank.' : `It costs ${money(p.price)}, from the bank.`);
  pay(g, p.price, 'bank'); g.s.owned[id] = true; if (id === 'boathouse') empire(g).nextOffer = 0, offerShipment(g);
  emit(g, 'property', { id }); return { ok: true, text: `${p.name}. Yours.` };
}
// Doing a place up: more room in its books, and more income, for as long as you can keep paying for it.
const DO_UP = { stand: 250, chipvan: 1200, arcade: 6000, hotel: 24000 }, WORKS = ['A lick of paint', 'A proper sign', 'Working lights', 'New carpets', 'A second till', 'Brass fittings', 'A string quartet', 'A fountain', 'Gold taps', 'A bigger fountain'];
export const propertyLevel = (g, id) => empire(g).levels[id] || 0;
export const launderLimit = (g, id) => (g.s.owned[id] ? Math.round((PROPERTY[id]?.launder || 0) * (1 + 0.4 * propertyLevel(g, id)) / 10) * 10 : 0);
export const propertyIncome = (g, id) => (g.s.owned[id] ? Math.round((PROPERTY[id]?.income || 0) * (1 + 0.4 * propertyLevel(g, id))) : 0);
// { level, cost, name, launder, income } for the next level, or null if it can't be improved
export function improvement(g, id) {
  if (!DO_UP[id] || !g.s.owned[id]) return null; const level = propertyLevel(g, id), p = PROPERTY[id];
  return { level, cost: Math.round(DO_UP[id] * 1.65 ** level / 50) * 50, name: level < WORKS.length ? WORKS[level] : `Even more brass (${level - WORKS.length + 2})`, launder: Math.round((p.launder || 0) * (1 + 0.4 * (level + 1)) / 10) * 10, income: Math.round((p.income || 0) * (1 + 0.4 * (level + 1))) };
}
export function improve(g, id) {
  const i = improvement(g, id); if (!i) return no('Nothing to improve there.');
  if (!pay(g, i.cost, 'bank')) return no(`That costs ${money(i.cost)}, from the bank.`);
  empire(g).levels[id] = i.level + 1; addXp(g, Math.min(400, i.cost / 40)); emit(g, 'improve', { id, level: i.level + 1 }); return { ok: true, text: `${i.name}. Very smart.` };
}
// A gift to the wardens' tea fund. A dear way to cool things down, once a day.
export const donationCost = (g) => Math.round(50 * (rankOf(g) + 1) ** 1.7 / 10) * 10;
export function donate(g) {
  const E = empire(g), cost = donationCost(g); if (E.gave === g.s.day) return no('Once a day, or it looks like a bribe.');
  if (g.s.suspicion < 1) return no('They already think well of you.'); if (!pay(g, cost, 'bank')) return no(`That costs ${money(cost)}, from the bank.`);
  E.gave = g.s.day; addSuspicion(g, -12, 'You gave to the wardens\' tea fund.'); emit(g, 'donate', { cost }); return { ok: true, text: 'The wardens have biscuits. They think of you fondly.' };
}

// ---- Turning loose cash into clean money
export function launderLeft(g, id) { return Math.max(0, launderLimit(g, id) - (g.s.laundry[id]?.usedToday || 0)); }
export function launder(g, id, amount) {
  if (!launderLimit(g, id)) return no('You can\'t put cash through there.');
  const n = Math.min(whole(amount), launderLeft(g, id), g.s.cash); if (!launderLeft(g, id)) return no('That\'s as much as it can hide today.'); if (n < 1) return no('You have no loose cash.');
  const l = (g.s.laundry[id] ??= { queued: 0, usedToday: 0 }); g.s.cash -= n; l.queued += n; l.usedToday += n; g.s.stats.laundered += n; g.s.today.laundered += n;
  emit(g, 'launder', { id, n }); return { ok: true, n };
}

// ---- Hiring
const PLACES = { farmhand: ['world', 'cellar', 'lighthouse'], mixer: ['house', 'cellar', 'boathouse', 'lighthouse', 'world'] };
const PLACE_NAMES = { world: 'the farm', house: 'the kitchen', cellar: 'the cellar', boathouse: 'the boathouse', lighthouse: 'the lighthouse' };
export const workplaces = (g, role) => (PLACES[role] || []).filter((m) => m === 'world' || m === 'house' || hasUpgrade(g, m)).map((id) => ({ id, name: PLACE_NAMES[id] }));
function doorstep(map) { // where a worker turns up
  const d = MAPS.world.doors.find((q) => q.to === (map === 'world' ? 'house' : map)) ?? MAPS.house.doors.find((q) => q.to === map); return map === 'world' ? { x: d.x - 1 + 0.5, y: d.y + 1.5 } : { x: d.tx, y: d.ty };
}
const post = (w) => (w.role === 'dealer' ? MAPS.world.spots.square : w.role === 'lookout' ? { x: MAPS.world.spots.farmgate.x, y: MAPS.world.spots.farmgate.y + 3 } : doorstep(w.map));
function toPost(w) { const at = post(w); Object.assign(w, { x: at.x, y: at.y, dir: 0, moving: false, away: false, job: null, t: 0, goal: null, anim: null }); }
export function hireInfo(g, role) { // { cost, wage, have, max, why } where why is null if you can hire one now
  const r = WORKERS[role], have = g.s.workers.filter((w) => w.role === role).length;
  return { cost: r.fee, wage: r.wage, cut: r.cut || 0, have, max: r.max, why: rankOf(g) < r.rank ? rankName(r.rank) : have >= r.max ? 'Nobody else is looking for work.' : !canPay(g, r.fee) ? `You need ${money(r.fee)}.` : null };
}
export function hire(g, role) {
  if (!Object.hasOwn(WORKERS, role ?? '')) return no('Nobody does that.'); const r = WORKERS[role], i = hireInfo(g, role); if (i.why) return no(i.why);
  pay(g, r.fee); const used = g.s.workers.filter((w) => w.role === role).map((w) => w.index); let index = 0; while (used.includes(index)) index++;
  const w = { id: newId(g), role, index, name: r.names[index], look: `worker:${role}:${index}`, hired: g.s.day, items: Array(12).fill(null), map: role === 'mixer' ? 'house' : 'world', cash: 0, unpaid: 0, recipe: null, job: null, note: 'Just getting started.' };
  toPost(w); if (role === 'mixer') { const b = g.s.objs.find((o) => o.type === 'barrel' && workplaces(g, 'mixer').some((m) => m.id === o.map)); if (b) { w.map = b.map; toPost(w); } }
  g.s.workers.push(w); g.s.stats.hired++; emit(g, 'hired', { id: w.id, role }); return { ok: true, id: w.id, text: `${w.name} starts now.` };
}
// Find somewhere for goods to go: your bag, then a chest, then the pile by the door (see collectLeft).
function handBack(g, list) {
  for (let i = 0; i < list.length; i++) {
    const st = list[i]; if (!st) continue; let left = putIn(g.s.bag, st);
    for (const o of g.s.objs) if (left && o.type === 'chest') left = putIn(o.items, { ...st, n: left }); if (left) empire(g).left.push({ ...st, n: left }); list[i] = null;
  }
}
export function collectLeft(g) { const E = empire(g), l = E.left; if (!l.length) return no('Nothing waiting for you.'); E.left = []; handBack(g, l); return { ok: true, left: E.left.length }; }
function letGo(g, w) {
  handBack(g, w.items); const cash = w.cash; if (cash) { earnCash(g, cash); w.cash = 0; }
  for (const id in g.s.people) if (g.s.people[id].dealer === w.id) g.s.people[id].dealer = null; g.s.workers = g.s.workers.filter((o) => o !== w); return cash;
}
export function fire(g, wid) { const w = workerById(g, wid); if (!w) return no('They don\'t work for you.'); const cash = letGo(g, w); emit(g, 'fired', { id: wid }); return { ok: true, text: `${w.name} hands back everything${cash ? ` and ${money(cash)}` : ''}. No hard feelings.` }; }
export function setWorkplace(g, wid, map) {
  const w = workerById(g, wid); if (!w || !PLACES[w.role]) return no('They go where they like.'); if (!workplaces(g, w.role).some((m) => m.id === map)) return no('You don\'t own that yet.');
  if (w.map !== map) { w.map = map; toPost(w); } return { ok: true };
}
export const dailyWages = (g) => g.s.workers.reduce((t, w) => t + WORKERS[w.role].wage, 0);

// ---- Walking to a job and doing it. A job is { do, x, y, ... }: walk beside x,y, spend secs on it, then it happens.
const near = (g, w) => g.s.player.map === w.map && dist(w, g.s.player) < 14;
const chests = (g, map) => g.s.objs.filter((o) => o.type === 'chest' && o.map === map);
const at = (o) => ({ x: o.x, y: o.y });
const busyWith = (g, w, x, y) => g.s.workers.some((o) => o !== w && o.map === w.map && o.job && o.job.x === x && o.job.y === y);
const carrying = (w) => w.items.some(Boolean);
function beside(g, w, x, y) { // somewhere to stand to work on a tile
  let best = null, bd = 1e9; for (const [i, j] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) if (!solidAt(g, w.map, x + i, y + j)) { const d = Math.hypot(x + i + 0.5 - w.x, y + j + 0.5 - w.y); if (d < bd) { bd = d; best = { sx: x + i, sy: y + j }; } }
  return best || { sx: x, sy: y };
}
const nearest = (w, list) => { let best = null, bd = 1e9; for (const q of list) { const d = Math.hypot(q.x + 0.5 - w.x, q.y + 0.5 - w.y); if (d < bd) { bd = d; best = q; } } return best; };
function putAway(g, w) { // into the first chest that will take any of it
  const st = w.items.find(Boolean); if (!st) return null; const c = chests(g, w.map).find((o) => roomFor(o.items, st) > 0); return c ? { do: 'stow', id: c.id, ...at(c) } : null;
}
function stow(g, w, id) { const c = g.s.objs.find((o) => o.id === id); if (!c?.items) return; w.items.forEach((st, i) => { if (!st) return; const left = putIn(c.items, st); if (left) st.n = left; else w.items[i] = null; }); }
function fetch(g, w, id, test, n) { // take up to n of the first thing in a chest that passes the test
  const c = g.s.objs.find((o) => o.id === id), i = c?.items ? c.items.findIndex((st) => st && test(st)) : -1; if (i < 0) return 0;
  n = Math.min(n, c.items[i].n, roomFor(w.items, c.items[i])); if (n < 1) return 0; putIn(w.items, takeAt(c.items, i, n)); return n;
}

// Farmhand: harvest, then water, then replant, and put everything away in between.
function farmJob(g, w) {
  const pre = w.map + ':', ready = [], dry = [], bare = [];
  for (const k in g.s.soil) {
    if (!k.startsWith(pre)) continue; const so = g.s.soil[k], c = so.crop; if (c?.dead) continue;
    if (!c ? true : c.ready || !so.wet) { const [x, y] = k.slice(pre.length).split(',').map(Number); if (busyWith(g, w, x, y)) continue; (c?.ready ? ready : c ? dry : bare).push({ x, y, k }); }
  }
  if (w.map !== 'world') { const m = MAPS[w.map]; for (const [x, y] of bedsOf(m)) if (!g.s.soil[soilKey(w.map, x, y)] && !busyWith(g, w, x, y)) bare.push({ x, y, k: soilKey(w.map, x, y) }); }
  const box = chests(g, w.map), seedIn = w.items.findIndex((st) => ITEMS[st?.item]?.kind === 'seed'), goods = w.items.some((st) => st && ITEMS[st.item]?.kind !== 'seed'); w.note = '';
  if (ready.length) {
    const q = nearest(w, ready), st = cropYield(g, w.map, q.x, q.y), fits = roomFor(w.items, st) >= st.n && w.items.filter(Boolean).length < 6, room = box.some((o) => roomFor(o.items, st) >= st.n);
    if (room && fits) { w.note = 'Harvesting.'; return { do: 'reap', x: q.x, y: q.y }; }
    if (!room) w.note = box.length ? 'The chest is full, so the harvest has to wait.' : `There's no chest at ${PLACE_NAMES[w.map]} to put the harvest in.`;
  }
  if (goods) { const j = putAway(g, w); if (j) { w.note = 'Putting things away.'; return j; } }
  if (dry.length) { w.note ||= 'Watering.'; return { do: 'water', ...nearest(w, dry) }; }
  const wants = (item) => (q) => { const id = ITEMS[item].plants; return rightSeason(g, id, w.map) ? (empire(g).plots[q.k] === id ? 2 : empire(g).plots[q.k] && stocked(box, empire(g).plots[q.k]) ? 0 : 1) : 0; };
  if (bare.length) {
    if (seedIn >= 0) { const like = wants(w.items[seedIn].item), spots = bare.filter((q) => like(q)); if (spots.length) { w.note ||= 'Planting.'; return { do: 'sow', ...nearest(w, spots), slot: seedIn }; } } else for (const o of box) for (const st of o.items) if (ITEMS[st?.item]?.kind === 'seed') { const n = bare.filter(wants(st.item)).length; if (n) { w.note ||= 'Getting seeds.'; return { do: 'seeds', id: o.id, item: st.item, n, ...at(o) }; } }
  }
  if (carrying(w)) { const j = putAway(g, w); if (j) return j; }
  w.note ||= bare.length ? 'Everything is watered. There are no seeds in the chest to plant.' : 'All done. Leaning on something.'; return null;
}
const stocked = (box, crop) => box.some((o) => countItem(o.items, 'seed_' + crop) > 0);
const beds = {}; const bedsOf = (m) => (beds[m.id] ??= [...m.ground].flatMap((k, i) => (k === GID.bed ? [[i % m.w, Math.floor(i / m.w)]] : [])));

// Mixer: which step of the recipe a stack has reached. 0 is fresh from the ground, steps.length is finished, -1 isn't part of it.
export function recipeStages(base, steps) { const out = [[CROPS[base].fx]]; for (const s of steps) out.push(mixEffects(out.at(-1), s)); return out; }
function stageOf(st, r) { if (!isProduct(st) || (r.base && st.base !== r.base)) return -1; const k = fxKey(st.base, st.fx), all = recipeStages(st.base, r.steps); for (let i = all.length - 1; i >= 0; i--) if (fxKey(st.base, all[i]) === k) return i; return -1; }
export function setRecipe(g, wid, recipe, { base = null, wrap = null } = {}) { // recipe: a list of ingredient ids, or the key of a product you've made
  const w = workerById(g, wid); if (w?.role !== 'mixer') return no('They wouldn\'t know which end of the barrel is up.');
  if (recipe == null) { w.recipe = null; return { ok: true }; }
  if (typeof recipe === 'string') { const r = g.s.recipes[recipe]; if (!r) return no('You haven\'t made that yet.'); base = r.base; recipe = r.steps; }
  if (!Array.isArray(recipe) || !recipe.length || recipe.length > 8 || recipe.some((i) => !Object.hasOwn(INGREDIENTS, i))) return no('A recipe needs between 1 and 8 ingredients.');
  if (base && !CROPS[base]?.banned) return no('That plant doesn\'t mix.'); if (wrap && !WRAPS[wrap]?.uses) wrap = null;
  if (base) { const all = recipeStages(base, recipe).map((fx) => fxKey(base, fx)); if (new Set(all).size < all.length) return no('One of those steps wouldn\'t change anything.'); }
  w.recipe = { base, steps: [...recipe], wrap }; return { ok: true };
}
function mixJob(g, w) {
  const r = w.recipe, barrels = g.s.objs.filter((o) => o.type === 'barrel' && o.map === w.map), box = chests(g, w.map);
  w.note = !barrels.length ? `There's no barrel in ${PLACE_NAMES[w.map]}.` : !box.length ? `There's no chest in ${PLACE_NAMES[w.map]} to work from.` : !r ? 'Waiting for a recipe.' : ''; if (w.note) return carrying(w) ? putAway(g, w) : null;
  const free = barrels.filter((o) => !o.job && !busyWith(g, w, o.x, o.y)), held = w.items.findIndex((st) => { const s = stageOf(st, r); return s >= 0 && s < r.steps.length && st.wrap === 'loose' && countItem(w.items, r.steps[s]) > 0; });
  if (w.load && held >= 0 && free.length) { const o = nearest(w, free); w.note = 'Filling a barrel.'; return { do: 'fill', id: o.id, slot: held, ...at(o) }; }
  w.load = false;
  if (carrying(w)) { const j = putAway(g, w); w.note = j ? 'Putting things away.' : 'The chest is full.'; return j; }
  const full = nearest(w, barrels.filter((o) => o.job?.done && !busyWith(g, w, o.x, o.y) && box.some((c) => roomFor(c.items, o.job.stack) >= o.job.stack.n))); if (full) { w.note = 'Emptying a barrel.'; return { do: 'empty', id: full.id, ...at(full) }; }
  let best = null, missing = null;
  if (free.length) for (const c of box) for (const st of c.items) {
    const s = st?.wrap === 'loose' ? stageOf(st, r) : -1; if (s < 0 || s >= r.steps.length) continue; const ing = r.steps[s], from = box.find((o) => countItem(o.items, ing) > 0); if (!from) { missing = ing; continue; }
    const n = Math.min(BATCH, st.n, countItem(from.items, ing) * 2); if (!best || s * 100 + n > best.v) best = { v: s * 100 + n, do: 'load', id: c.id, from: from.id, ing, key: fxKey(st.base, st.fx), q: st.q, n, ...at(c) };
  }
  if (best) { w.note = 'Fetching a batch.'; return best; }
  if (r.wrap && g.s.objs.some((o) => o.type === 'bench' && o.map === w.map)) { const use = WRAPS[r.wrap].uses, c = box.find((o) => countItem(o.items, use) > 0 && o.items.some((st) => st?.wrap === 'loose' && stageOf(st, r) === r.steps.length)); if (c) { w.note = 'Wrapping.'; return { do: 'wrap', id: c.id, use, ...at(c) }; } }
  w.note = barrels.some((o) => o.job && !o.job.done) ? 'Waiting for a barrel.' : missing ? `Out of ${ITEMS[missing].name.toLowerCase()}.` : barrels.some((o) => o.job?.done) ? 'The chest is full.' : 'Nothing in the chest to mix.'; return null;
}

const SECS = { reap: 0.7, water: 0.55, sow: 0.55, stow: 0.6, seeds: 0.6, fill: 1.2, empty: 1, load: 0.8, wrap: 2.5 };
function finish(g, w, j, quiet) { // the job happens. Everything is checked again, since you may have got there first
  const say = (t, d) => { if (!quiet && near(g, w)) emit(g, t, { x: j.x, y: j.y, map: w.map, by: w.id, ...d }); }, o = j.id && g.s.objs.find((q) => q.id === j.id);
  switch (j.do) {
    case 'reap': { const st = cropYield(g, w.map, j.x, j.y), k = soilKey(w.map, j.x, j.y), id = g.s.soil[k]?.crop?.id; if (!st || roomFor(w.items, st) < st.n) return; takeCrop(g, w.map, j.x, j.y); putIn(w.items, st); empire(g).plots[k] = id; say('harvest', { stack: st }); return; }
    case 'water': if (waterTile(g, w.map, j.x, j.y)) say('water'); return;
    case 'sow': { const st = w.items[j.slot], id = ITEMS[st?.item]?.plants; if (id && plantTile(g, w.map, j.x, j.y, id)) { takeAt(w.items, j.slot, 1); say('plant', { crop: id }); } return; }
    case 'seeds': fetch(g, w, j.id, (st) => st.item === j.item, j.n); return;
    case 'stow': stow(g, w, j.id); return;
    case 'load': { const n = fetch(g, w, j.id, (st) => isProduct(st) && st.wrap === 'loose' && st.q === j.q && fxKey(st.base, st.fx) === j.key, j.n); if (n) fetch(g, w, j.from, (st) => st.item === j.ing, mixCost(n)); w.load = n > 0; return; }
    case 'fill': { const st = w.items[j.slot], s = st && w.recipe ? stageOf(st, w.recipe) : -1; if (o && s >= 0 && w.recipe.steps[s]) startMixFrom(g, j.id, w.items, j.slot, w.recipe.steps[s], st.n); w.load = false; return; }
    case 'empty': if (o?.job?.done) collectMixTo(g, j.id, w.items); return;
    case 'wrap': {
      const i = o?.items ? o.items.findIndex((st) => st?.wrap === 'loose' && w.recipe && stageOf(st, w.recipe) === w.recipe.steps.length) : -1; if (i < 0 || !w.recipe.wrap) return;
      const n = Math.min(o.items[i].n, countItem(o.items, j.use), BATCH), copy = structuredClone(o.items), out = { ...takeAt(copy, i, n), wrap: w.recipe.wrap }; if (n < 1 || !takeItem(copy, j.use, n) || putIn(copy, out)) return; o.items = copy; return;
    }
  }
}
function doJobs(g, w, dt, next) {
  if (w.anim && (w.anim.t -= dt) <= 0) w.anim = null;
  if (!w.job) { w.moving = false; if ((w.t = (w.t || 0) - dt) > 0) return; const j = next(g, w); if (!j) { w.t = 0.8; return; } w.job = { ...j, ...beside(g, w, j.x, j.y) }; w.t = 0; }
  const j = w.job;
  if (!j.there) { j.took = (j.took || 0) + dt; if (walk(g, w, j.sx, j.sy, 3.1, dt)) { j.there = true; w.moving = false; w.dir = dirTo(j.x + 0.5 - w.x, j.y + 0.5 - w.y); w.anim = { kind: j.do === 'water' ? 'water' : j.do === 'reap' || j.do === 'sow' ? 'dig' : 'carry', t: SECS[j.do] }; w.t = 0; } else if (j.took > 25) { w.job = null; w.t = 2; w.note = 'Can\'t find a way through.'; } return; }
  if ((w.t += dt) >= SECS[j.do]) { finish(g, w, j); w.job = null; w.t = 0.05; }
}

// ---- Dealers
export const DEALER_MAX = 5, LYING_LOW = 80;
export const dealerCustomers = (g, wid) => Object.keys(g.s.people).filter((id) => g.s.people[id].dealer === wid);
export function assignCustomer(g, wid, personId) { // wid null: you look after them again. personId null: the dealer lets everyone go
  if (personId == null) { for (const id of dealerCustomers(g, wid)) g.s.people[id].dealer = null; return { ok: true }; }
  const p = Object.hasOwn(PEOPLE, personId) ? g.s.people[personId] : null; if (!p) return no('Nobody by that name.');
  if (wid == null) { p.dealer = null; return { ok: true }; }
  const w = workerById(g, wid); if (w?.role !== 'dealer') return no('They don\'t deal.'); if (!p.customer) return no('They aren\'t a customer yet.'); if (p.dealer === wid) return { ok: true };
  if (dealerCustomers(g, wid).length >= DEALER_MAX) return no(`${w.name} can only look after ${DEALER_MAX}.`);
  p.dealer = wid; for (const o of g.s.orders) if (o.who === personId && o.state === 'new') o.state = 'declined';
  if (w.planDay === g.s.day && p.lastDeal !== g.s.day && !w.plan.some((q) => q.who === personId)) w.plan.push({ who: personId, at: Math.max(600, g.s.min) + randInt(g, 20, 180) }); return { ok: true };
}
export function stockDealer(g, wid, bagIndex, n = 99) {
  const w = workerById(g, wid), st = g.s.bag[bagIndex]; if (w?.role !== 'dealer') return no('They don\'t deal.'); if (!isProduct(st)) return no('They only carry banned produce.');
  n = Math.min(whole(n), st.n, roomFor(w.items, st)); if (n < 1) return no(`${w.name}'s pockets are full.`); putIn(w.items, takeAt(g.s.bag, bagIndex, n)); return { ok: true, n };
}
export function unstockDealer(g, wid) { const w = workerById(g, wid); if (w?.role !== 'dealer') return no('They don\'t deal.'); let n = 0; w.items.forEach((st, i) => { if (!st) return; const left = putIn(g.s.bag, st); n += st.n - left; if (left) st.n = left; else w.items[i] = null; }); return n ? { ok: true, n } : no('Nothing to hand back, or no room in your bag.'); }
export function collectDealer(g, wid) { const w = workerById(g, wid); if (w?.role !== 'dealer') return no('They don\'t deal.'); const cash = w.cash; if (!cash) return no('Nothing to collect yet.'); w.cash = 0; earnCash(g, cash); emit(g, 'collect', { cash, id: wid }); return { ok: true, cash }; }
function planDay(g, w) {
  w.planDay = g.s.day; w.sold = 0; w.took = 0; w.plan = dealerCustomers(g, w.id).filter((id) => g.s.people[id].lastDeal !== g.s.day && chance(g, 0.75 + g.s.people[id].fond * 0.002)).map((who) => ({ who, at: Math.max(600, g.s.min) + Math.floor(rand(g) * Math.max(30, 1290 - Math.max(600, g.s.min))) })).sort((a, b) => a.at - b.at);
}
const served = (g, id) => g.s.people[id].lastDeal === g.s.day || g.s.orders.some((o) => o.who === id && o.state === 'accepted'); // someone waiting for you waits for you
function sellTo(g, w, id) {
  const p = g.s.people[id], sus = g.s.suspicion; if (sus >= LYING_LOW || p.dealer !== w.id || served(g, id)) return false;
  let slot = -1, top = 0.35; w.items.forEach((st, i) => { if (!isProduct(st)) return; const v = score(id, st); if (v > top) { top = v; slot = i; } }); if (slot < 0) return false;
  const st = w.items[slot]; let n = 1; const one = fairPrice(g, id, st, 1); while (n < Math.min(8, st.n) && fairPrice(g, id, st, n + 1) - fairPrice(g, id, st, n) > one * 0.85) n++; if (sus >= 50) n = Math.max(1, Math.floor(n / 2));
  const price = fairPrice(g, id, st, n), cut = Math.round(price * WORKERS.dealer.cut), sold = takeAt(w.items, slot, n);
  w.cash += price - cut; w.sold += n; w.took += price - cut; p.lastDeal = g.s.day; p.fond = clamp(p.fond + top, 0, 100); applyFx(g, id, sold.fx); g.s.stats.deals++; g.s.today.sold += n; addXp(g, 1 + price * 0.015); addSuspicion(g, sold.wrap === 'pie' ? 0.1 : 0.35, `${w.name} was seen working.`);
  return { price, n };
}
function dealerTick(g, w, dt) {
  if (w.planDay !== g.s.day) planDay(g, w); const s = g.s, stock = contrabandIn(w.items), spots = MAPS.world.spots;
  const next = s.min >= 560 && stock && s.suspicion < LYING_LOW ? w.plan.find((q) => q.at <= s.min) : null;
  if (next) {
    const p = s.people[next.who]; w.goal = null;
    if (p.dealer !== w.id || served(g, next.who)) { w.plan = w.plan.filter((q) => q !== next); return; }
    const late = s.min > next.at + 100, close = !p.away && dist(w, p) < 1.4;
    if (close || late) { const r = sellTo(g, w, next.who); w.plan = w.plan.filter((q) => q !== next); w.moving = false; if (r) { w.dir = dirTo(p.x - w.x, p.y - w.y); w.rest = 2; if (near(g, w)) emit(g, 'dealt', { x: w.x, y: w.y, by: w.id, who: next.who, cash: r.price }); } return; }
    walk(g, w, p.x, p.y, 3, dt); return;
  }
  if ((w.rest = (w.rest || 0) - dt) > 0) { w.moving = false; return; }
  if (!w.goal) w.goal = pick(g, s.min < 600 ? ['square', 'pub'] : HANDOVERS);
  const at = spots[w.goal]; if (walk(g, w, at.x + (w.index - 1), at.y, 2.2, dt)) { w.goal = null; w.rest = 14 + rand(g) * 14; w.dir = randInt(g, 0, 2); }
}
export function empireTick(g, dt) {
  const s = g.s; if (g.rt.endDay) return;
  for (const w of s.workers) {
    if (w.role === 'farmhand' || w.role === 'mixer') {
      const end = w.role === 'farmhand' ? 1290 : 1500;
      if (s.min >= end && !w.job && !carrying(w)) { if (!w.away) { const at = post(w); w.note = 'Gone home.'; if (walk(g, w, at.x, at.y, 2.6, dt) || (w.t = (w.t || 0) + dt) > 20) w.away = true; } continue; }
      doJobs(g, w, dt, w.role === 'farmhand' ? farmJob : mixJob);
    } else if (w.role === 'dealer') dealerTick(g, w, dt);
    else { w.moving = false; if ((w.t = (w.t || 0) - dt) <= 0) { w.t = 2 + rand(g) * 3; w.dir = randInt(g, 0, 3); } }
  }
}
export function workerStatus(g, wid) {
  const w = workerById(g, wid); if (!w) return '';
  if (w.unpaid) return 'Wasn\'t paid last night. One more and they\'re off.';
  if (w.role === 'lookout') return g.s.raid ? 'Watching the lane. There\'s a raid coming.' : g.s.suspicion >= 80 ? 'Says a raid is being planned.' : 'Watching the lane. All quiet.';
  if (w.role === 'dealer') { const n = contrabandIn(w.items), c = dealerCustomers(g, wid).length; return !c ? 'Has nobody to sell to.' : g.s.suspicion >= LYING_LOW ? 'Lying low until things cool down.' : !n ? 'Out of stock.' : `Carrying ${n}. ${w.sold && w.planDay === g.s.day ? `Sold ${w.sold} today.` : 'No sales yet today.'}${g.s.suspicion >= 50 ? ' Selling less while the wardens are twitchy.' : ''}`; }
  return w.note || 'Working.';
}

// ---- Big orders by sea. s.shipment is the one you've taken; an offer waits in s.empire.offer until you do.
// What you're paid follows what you load: a bit over its going rate, plus a bonus for filling the crate.
const crateWorth = (sh) => sh.crate.reduce((t, st) => t + unitValue(st) * st.n, 0);
const repay = (sh) => { sh.pay = Math.round((crateWorth(sh) + (sh.n - sh.loaded) * sh.unit) * 1.1 + sh.bonus); };
function offerShipment(g) {
  const E = empire(g), s = g.s; if (!s.owned.boathouse || s.shipment || E.offer || s.day < E.nextOffer) return; const rank = rankOf(g), first = !s.stats.shipments;
  const can = [...knownFx(g)].filter((f) => EFFECTS[f]), grown = Object.values(CROPS).filter((c) => c.banned && c.rank <= rank), want = can.length ? pick(g, can) : pick(g, grown).fx, n = first ? 20 : Math.round((20 + rank * 5 + rand(g) * 25) / 5) * 5;
  const like = Object.values(s.recipes).filter((r) => r.fx.includes(want)).map((r) => unitValue(makeProduct(r.base, 1, 1, r.fx))), plain = grown.filter((c) => c.fx === want).map((c) => c.value * 1.2), unit = Math.max(20, ...like, ...plain);
  E.offer = { want, n, minQ: !first && rank >= 6 && chance(g, 0.4) ? 2 : first ? 0 : 1, due: s.day + (first ? 6 : 4) + (n > 60 ? 1 : 0), loaded: 0, state: 'offer', crate: [], unit: Math.round(unit), bonus: Math.round((unit * n * 0.2 + 100) / 10) * 10, pay: 0 }; repay(E.offer);
}
export function shipmentOffer(g) { if (!g.s.owned.boathouse || g.s.shipment) return null; const E = empire(g); if (E.offer && E.offer.due < g.s.day) E.offer = null; offerShipment(g); return E.offer; }
export function acceptShipment(g) { const o = shipmentOffer(g); if (!o) return no('No boats are asking for anything.'); empire(g).offer = null; g.s.shipment = { ...o, state: 'loading' }; return { ok: true }; }
export function declineShipment(g) { const E = empire(g); if (!E.offer) return no('There\'s nothing to turn down.'); E.offer = null; E.nextOffer = g.s.day + 1; return { ok: true }; }
export function loadShipment(g, bagIndex, n = 99) {
  const sh = g.s.shipment, st = g.s.bag[bagIndex]; if (!sh) return no('Take an order first.'); if (sh.state !== 'loading') return no('It\'s already at sea.'); if (!isProduct(st)) return no('They only want banned produce.');
  if (sh.want && !st.fx.includes(sh.want)) return no(`They want something ${EFFECTS[sh.want].name}.`); if (st.q < sh.minQ) return no(`It has to be ${QUALITY[sh.minQ].name} or better.`);
  n = Math.min(whole(n), st.n, sh.n - sh.loaded); if (n < 1) return no(sh.loaded >= sh.n ? 'The crate is full.' : 'Choose how many.');
  const part = takeAt(g.s.bag, bagIndex, n), same = sh.crate.find((c) => sameStack(c, part)); if (same) same.n += n; else sh.crate.push(part); sh.loaded += n; repay(sh); emit(g, 'loaded', { n }); return { ok: true, n };
}
export function unloadShipment(g) {
  const sh = g.s.shipment; if (sh?.state !== 'loading' || !sh.loaded) return no('The crate is empty.'); let n = 0;
  for (const st of sh.crate) { const left = putIn(g.s.bag, st); n += st.n - left; st.n = left; } sh.crate = sh.crate.filter((st) => st.n > 0); sh.loaded -= n; repay(sh); return n ? { ok: true, n } : no('Your bag is full.');
}
export const cutterOdds = (g) => clamp((g.s.suspicion - 40) / 150, 0, 0.4); // the chance the coastguard stops the boat and helps itself to a third
export function sendShipment(g) { const sh = g.s.shipment; if (!sh) return no('Take an order first.'); if (sh.state !== 'loading') return no('It\'s already at sea.'); if (sh.loaded < sh.n) return no(`It needs ${sh.n - sh.loaded} more.`); sh.state = 'sailing'; emit(g, 'sail', {}); return { ok: true, odds: cutterOdds(g) }; }
function shipNight(g) {
  const s = g.s, sh = s.shipment, E = empire(g); if (!sh) return;
  if (sh.state === 'sailing') {
    if (s.weather === 'storm') { note(g, 'The storm kept your boat in the harbour. It sails tomorrow night.'); return; }
    const cut = chance(g, cutterOdds(g)), cash = cut ? Math.round(sh.pay * 0.67) : sh.pay; earnCash(g, cash); s.stats.shipments++; addXp(g, 40 + cash * 0.03); s.shipment = null; E.nextOffer = s.day + randInt(g, 2, 3);
    note(g, cut ? `The coastguard stopped your boat and helped themselves to a third. It still made ${money(cash)}, in cash.` : `Your shipment got through. ${money(cash)}, in cash, smelling of fish.`); emit(g, 'shipped', { cash, cut }); return;
  }
  if (s.day >= sh.due) { handBack(g, sh.crate); s.shipment = null; E.nextOffer = s.day + 2; note(g, `The boat left without your order.${sh.loaded ? ' What you had loaded has been sent back.' : ''}`); }
}

// ---- The end of the day. Call before the crops grow (farmDay), while it's still the old day and s.min is still bedtime.
function finishDay(g) {
  const s = g.s, start = s.min;
  for (const w of s.workers) if (w.role === 'farmhand') {
    if (w.job) { finish(g, w, w.job, true); w.job = null; }
    for (let t = Math.max(0, 1290 - start) + 6; t > 0; t -= 3) { const j = farmJob(g, w); if (!j) break; finish(g, w, j, true); w.x = j.x + 0.5; w.y = j.y + 0.5; }
    for (let i = 0; i < 4 && carrying(w); i++) { const j = putAway(g, w); if (!j) break; finish(g, w, j, true); }
  }
  const mixers = s.workers.filter((w) => w.role === 'mixer');
  if (mixers.length) {
    for (const w of mixers) if (w.job) { finish(g, w, w.job, true); w.job = null; }
    for (let t = Math.max(0, DAY_END - start) + 10, i = 0; t > 0 && i < 400; i++) {
      let busy = false; for (const w of mixers) { const j = mixJob(g, w); if (j) { finish(g, w, j, true); w.x = j.x + 0.5; w.y = j.y + 0.5; busy = true; } } if (busy) { t -= 3; craftTick(g, 3); continue; }
      const left = s.objs.filter((o) => o.job && !o.job.done).map((o) => o.job.left); if (!left.length) break; const step = Math.max(1, Math.min(...left)); craftTick(g, step); t -= step;
    }
    craftTick(g, 240); // barrels keep bubbling while everyone sleeps
    for (const w of mixers) for (let i = 0; i < 4 && carrying(w); i++) { const j = putAway(g, w); if (!j) break; finish(g, w, j, true); }
  }
  for (const w of s.workers) if (w.role === 'dealer') { if (w.planDay !== s.day) planDay(g, w); for (const q of w.plan) if (q.at < DAY_END) sellTo(g, w, q.who); w.plan = []; }
}
function payWages(g) {
  let paid = 0; for (const w of [...g.s.workers].sort((a, b) => b.unpaid - a.unpaid)) { // whoever went without last time is first in line
    const wage = WORKERS[w.role].wage; if (!wage || w.hired === g.s.day) continue; if (pay(g, wage)) { paid += wage; w.unpaid = 0; continue; }
    if (++w.unpaid >= 2) { const name = w.name; letGo(g, w); note(g, `${name} wasn't paid again, and has gone to work for the council.`); emit(g, 'quit', { name }); } else note(g, `You couldn't pay ${w.name}. They'll give you one more day.`);
  }
  if (paid) note(g, `Wages: ${money(paid)}.`);
}
function standSales(g) {
  const s = g.s, m = eventToday(g)?.market || 1; let room = Math.round((10 + rankOf(g) * 3 + propertyLevel(g, 'stand') * 8) * m), cash = 0, n = 0;
  for (let i = 0; i < s.stand.length && room > 0; i++) { const st = s.stand[i], each = st && sellPrice(st, g); if (!each) continue; const k = Math.min(room, st.n); takeAt(s.stand, i, k); room -= k; n += k; cash += each * k * 1.1; } // a tenth over the grocer, for the fresh air
  if (n) { cash = Math.round(cash); earnBank(g, cash); note(g, `Your stand sold ${n} for ${money(cash)}.`); }
}
export function empireDay(g) {
  const s = g.s, E = empire(g); finishDay(g); payWages(g); standSales(g);
  let income = 0, clean = 0; for (const id in PROPERTY) { income += propertyIncome(g, id); const l = s.laundry[id]; if (l) { clean += l.queued; l.queued = 0; l.usedToday = 0; } }
  if (income) { earnBank(g, income); note(g, `Your businesses earned ${money(income)}.`); } if (clean) { earnBank(g, clean); note(g, `${money(clean)} came out clean.`); }
  for (const w of s.workers) if (w.role === 'dealer' && w.took) note(g, `${w.name} sold ${w.sold} and is holding ${money(w.cash)} for you.`);
  shipNight(g); if (E.offer && E.offer.due <= s.day) E.offer = null; if (E.left.length) collectLeft(g); if (E.left.length) note(g, 'Some of your things are waiting. Make some room in a chest.');
  for (const w of s.workers) { toPost(w); w.load = false; w.rest = 0; }
  if (s.owned.boathouse && !s.shipment && !E.offer && s.day + 1 >= E.nextOffer) sendMessage(g, 'gwen', pick(g, ['There\'s a boat asking for something special. Look in the crate at the boathouse.', 'New order in from sea. It\'s pinned to the crate.']));
}
