// Growing things: digging, planting, watering, harvesting, the night's growth, what turns up on the beach,
// and putting things down and picking them up again.
//
// soil: { wet, fert (0-2), crop: null | { id, age, thirst, ready, wait, dead, out } }
//   wait: nights until a regrowing plant fruits again. out: the harvest, decided the moment it's ready.
import { CROPS, QUALITY } from '../data/plants.js';
import { ITEMS } from '../data/items.js';
import { GID } from '../data/places.js';
import { DIRS, SEASON_DAYS, SEASONS, clamp, chance, emit, give, hasUpgrade, held, isProduct, key, makeProduct, newId, pick, putIn, rand, randInt, roomFor, season, seasonDay, takeAt, toast, useEnergy } from '../core.js';
import { MAPS } from './map.js';
import { isYours, objAt, solidAt } from './world.js';
import { eventOn } from './quests.js';

export const soilKey = (map, x, y) => map + ':' + key(x, y);
const outdoors = (map) => map === 'world';
const groundAt = (map, x, y) => { const m = MAPS[map]; return m && x >= 0 && y >= 0 && x < m.w && y < m.h ? m.ground[y * m.w + x] : 0; };
const isBed = (map, x, y) => groundAt(map, x, y) === GID.bed;
const tile = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : null);
const raining = (g) => g.s.weather === 'rain' || g.s.weather === 'storm';
const seasonOf = (day) => SEASONS[Math.floor((day - 1) / SEASON_DAYS) % 4];
export const rightSeason = (g, cropId, map, day = g.s.day) => !outdoors(map) || CROPS[cropId].seasons.includes(seasonOf(day));

// The soil on a tile, or null if it hasn't been dug. Beds are always dug, so they get an entry when first asked for with make.
export function soilAt(g, map, x, y, make) {
  const k = soilKey(map, x, y), so = g.s.soil[k];
  if (so) return so;
  if (!isBed(map, x, y)) return null;
  const fresh = { wet: false, fert: 0, crop: null };
  return make ? (g.s.soil[k] = fresh) : fresh;
}
export function cropStage(crop) {
  if (!crop) return 0;
  if (crop.ready) return 4;
  if (crop.wait) return 3;
  return clamp(Math.floor((crop.age / CROPS[crop.id].days) * 4), 0, 3);
}
// Will it fruit before the season kills it? Only matters outdoors.
function tooLate(g, cropId, map) {
  if (!outdoors(map)) return false;
  const c = CROPS[cropId], left = SEASON_DAYS - seasonDay(g);
  return c.days > left && !c.seasons.includes(SEASONS[(SEASONS.indexOf(season(g)) + 1) % 4]);
}

// ---- One tile at a time. Farmhands use these too. They return false or null when there is nothing to do.
export function digTile(g, map, x, y) {
  const k = soilKey(map, x, y), so = g.s.soil[k];
  if (so) { if (!so.crop || (!so.crop.dead && rightSeason(g, so.crop.id, map))) return false; so.crop = null; so.fert = 0; return true; } // only ever clears what can't be saved
  if (groundAt(map, x, y) !== GID.farm || !isYours(g, map, x, y) || solidAt(g, map, x, y)) return false;
  g.s.soil[k] = { wet: outdoors(map) && raining(g), fert: 0, crop: null };
  return true;
}
export function waterTile(g, map, x, y) {
  const so = soilAt(g, map, x, y, true);
  if (!so || so.wet || so.crop?.dead) return false;
  so.wet = true; g.s.stats.watered++;
  return true;
}
export function plantTile(g, map, x, y, cropId) {
  const c = CROPS[cropId], so = c && soilAt(g, map, x, y, true);
  if (!so || so.crop || !rightSeason(g, cropId, map) || objAt(g, map, x, y)) return false;
  so.crop = { id: cropId, age: 0, thirst: 0, ready: false, wait: 0 };
  g.s.stats.planted++;
  if (c.banned) g.s.stats.plantedBanned++;
  return true;
}
// What a ready crop will give, without picking it. Quality: compost makes Lovely likely, guano makes Prize-winning likely,
// the lighthouse adds a whole step, and every dry night costs.
export function cropYield(g, map, x, y) {
  const so = soilAt(g, map, x, y), crop = so?.crop;
  if (!crop?.ready) return null;
  if (!crop.out) {
    const c = CROPS[crop.id], n = randInt(g, c.yield[0], c.yield[1]);
    const q = clamp(Math.floor(1.12 + [0, 0.62, 1.4][so.fert || 0] + (map === 'lighthouse' ? 1 : 0) - 0.45 * (crop.thirst || 0) + rand(g) * 0.99), 0, QUALITY.length - 1);
    crop.out = { n, q };
  }
  const { n, q } = crop.out;
  return CROPS[crop.id].banned ? makeProduct(crop.id, n, q) : { item: crop.id, n, q };
}
export function takeCrop(g, map, x, y) {
  const st = cropYield(g, map, x, y);
  if (!st) return null;
  const so = g.s.soil[soilKey(map, x, y)], c = CROPS[so.crop.id];
  if (c.regrow) Object.assign(so.crop, { ready: false, wait: c.regrow, thirst: 0, out: null });
  else { so.crop = null; so.fert = 0; }
  g.s.stats.harvested += st.n; g.s.today.harvested += st.n;
  if (c.banned) { g.s.stats.harvestedBanned += st.n; (g.s.seenFx ??= {})[c.fx] = true; }
  return st;
}
export function harvest(g, x, y) {
  const map = g.s.player.map, st = cropYield(g, map, x = tile(x), y = tile(y));
  if (!st) return false;
  if (roomFor(g.s.bag, st) < st.n) { toast(g, 'No room in your bag for that.', 'bad'); return false; }
  takeCrop(g, map, x, y);
  give(g, st);
  emit(g, 'harvest', { x, y, map, stack: st });
  return true;
}

// ---- Things you put down
const NO_PANEL = ['sprinkler', 'bigsprinkler', 'hedge', 'lamp', 'scarewarden']; // pick these up with empty hands too
export function canPlace(g, x, y) {
  const p = g.s.player, map = p.map, m = MAPS[map];
  if (!m || !isYours(g, map, x, y) || solidAt(g, map, x, y) || objAt(g, map, x, y) || soilAt(g, map, x, y)?.crop) return false;
  if (Math.floor(p.x) === x && Math.floor(p.y) === y) return false;
  // never block a doorway, from either side
  if (m.doors.some((d) => Math.abs(d.x - x) + Math.abs(d.y - y) <= 1)) return false;
  return !Object.values(MAPS).some((o) => o.doors.some((d) => d.to === map && Math.floor(d.tx) === x && Math.floor(d.ty) === y));
}
function putDown(g, x, y) {
  const st = takeAt(g.s.bag, g.s.held, 1), type = ITEMS[st.item].places, map = g.s.player.map, o = { id: newId(g), type, map, x, y };
  if (type === 'chest') o.items = Array(24).fill(null);
  if (type === 'barrel') o.job = null;
  if (!isBed(map, x, y)) delete g.s.soil[soilKey(map, x, y)];
  g.s.objs.push(o);
  if (type.endsWith('sprinkler')) sprinkle(g, o);
  emit(g, 'place', { x, y, map, type, id: o.id });
}
// Nothing with something in it can be picked up, so nothing is ever lost.
export function pickUp(g, objId) {
  const i = g.s.objs.findIndex((o) => o.id === objId), o = g.s.objs[i];
  if (!o) return { ok: false, why: 'There is nothing there.' };
  if (o.items?.some(Boolean)) return { ok: false, why: 'Empty it first.' };
  if (o.job) return { ok: false, why: 'There is a batch in it.' };
  const st = { item: o.type, n: 1 };
  if (!roomFor(g.s.bag, st)) return { ok: false, why: 'Your bag is full.' };
  g.s.objs.splice(i, 1); putIn(g.s.bag, st);
  emit(g, 'pickup', { x: o.x, y: o.y, map: o.map, stack: st });
  return { ok: true, stack: st };
}

// ---- What acting on a tile would do. farmHint reads the label, farmAct runs it, so they can never disagree.
function area(g, x, y, wide, square) {
  const d = DIRS[g.s.player.dir] ?? DIRS[0], out = [{ x, y }];
  if (square) for (let a = 0; a < 3; a++) for (let b = -1; b <= 1; b++) { if (a || b) out.push({ x: x + d.x * a + (d.y ? b : 0), y: y + d.y * a + (d.x ? b : 0) }); }
  else if (wide) for (let a = 1; a < 3; a++) out.push({ x: x + d.x * a, y: y + d.y * a });
  return out;
}
function plan(g, x, y) {
  x = tile(x); y = tile(y);
  const p = g.s.player, map = p.map, m = MAPS[map];
  if (!m || x == null || y == null || x < 0 || y < 0 || x >= m.w || y >= m.h || p.hidden != null) return null;
  const so = soilAt(g, map, x, y), h = held(g), it = h && !isProduct(h) ? ITEMS[h.item] : null;
  if (so?.crop?.ready) return { label: 'Harvest', run: () => harvest(g, x, y) };

  const found = outdoors(map) && (g.s.forage.find((f) => f.x === x && f.y === y) ?? g.s.forage.find((f) => f.x === Math.floor(p.x) && f.y === Math.floor(p.y)));
  if (found) return { label: 'Pick up', run: () => {
    const st = { item: found.item, n: 1 };
    if (!roomFor(g.s.bag, st)) { toast(g, 'Your bag is full.', 'bad'); return false; }
    g.s.forage.splice(g.s.forage.indexOf(found), 1); give(g, st);
    emit(g, 'pickup', { x: found.x, y: found.y, map, stack: st });
    return true;
  } };
  const o = objAt(g, map, x, y);
  if (o) return h?.item === 'hoe' || (!h && NO_PANEL.includes(o.type)) ? { label: 'Pick up', run: () => { const r = pickUp(g, o.id); if (!r.ok) toast(g, r.why, 'bad'); return r.ok; } } : null;
  if (!h || !it) return null;

  // Tools cover more ground when upgraded, for the energy of one swing.
  const swing = (tiles, test, one, energy, ev) => {
    if (!tiles.some(test)) return null;
    return () => {
      if (!useEnergy(g, energy)) return false;
      for (const t of tiles) if (test(t) && one(t)) emit(g, ev, { x: t.x, y: t.y, map });
      return true;
    };
  };
  if (h.item === 'hoe') {
    if (so?.crop && !so.crop.dead && rightSeason(g, so.crop.id, map)) return null;
    const test = (t) => { const s = g.s.soil[soilKey(map, t.x, t.y)]; return s ? !!s.crop && (s.crop.dead || !rightSeason(g, s.crop.id, map)) : groundAt(map, t.x, t.y) === GID.farm && isYours(g, map, t.x, t.y) && !solidAt(g, map, t.x, t.y); };
    const run = swing(area(g, x, y, hasUpgrade(g, 'hoe2')), test, (t) => digTile(g, map, t.x, t.y), 2, 'dig');
    return run && { label: so?.crop ? 'Clear' : 'Dig', run };
  }
  if (h.item === 'can') {
    const test = (t) => { const s = soilAt(g, map, t.x, t.y); return !!s && !s.wet && !s.crop?.dead; };
    const run = swing(area(g, x, y, hasUpgrade(g, 'can2'), hasUpgrade(g, 'can3')), test, (t) => waterTile(g, map, t.x, t.y), 1, 'water');
    return run && { label: 'Water', run };
  }
  if (it.kind === 'seed' && so && !so.crop) {
    const c = CROPS[it.plants];
    if (!rightSeason(g, it.plants, map)) return { label: 'Wrong season', run: () => { toast(g, `${c.name} won't grow outdoors in ${season(g)}.`, 'bad'); return false; } };
    return { label: `Plant ${c.name}${tooLate(g, it.plants, map) ? ' (too late this season)' : ''}`, run: () => {
      if (!plantTile(g, map, x, y, it.plants)) return false;
      takeAt(g.s.bag, g.s.held, 1); emit(g, 'plant', { x, y, map, crop: it.plants });
      return true;
    } };
  }
  if (it.kind === 'fertiliser' && so && (so.fert || 0) < it.boost && !so.crop?.dead) return { label: `Spread ${it.name.toLowerCase()}`, run: () => {
    soilAt(g, map, x, y, true).fert = it.boost; takeAt(g.s.bag, g.s.held, 1);
    emit(g, 'dig', { x, y, map, fert: it.boost });
    return true;
  } };
  if (it.kind === 'placeable' && canPlace(g, x, y)) return { label: 'Put down', run: () => { putDown(g, x, y); return true; } };
  return null;
}
export const farmHint = (g, x, y) => plan(g, x, y)?.label ?? null;
export const farmAct = (g, x, y) => plan(g, x, y)?.run() ?? false;

// ---- Overnight. Call at bedtime, before the day and the weather move on, so its notes land in tonight's summary.
// Today's water grows the crops, then tomorrow's rain and the sprinklers wet the soil.
function sprinkle(g, o) {
  const r = o.type === 'bigsprinkler' ? 2 : 1;
  for (let y = o.y - r; y <= o.y + r; y++) for (let x = o.x - r; x <= o.x + r; x++) { const so = soilAt(g, o.map, x, y); if (so) soilAt(g, o.map, x, y, true).wet = true; }
}
export function farmDay(g) {
  const day = g.s.day + 1, lost = {}, doomed = {}, ready = {}, left = SEASON_DAYS - ((day - 1) % SEASON_DAYS), rain = g.s.tomorrow === 'rain' || g.s.tomorrow === 'storm';
  for (const [k, so] of Object.entries(g.s.soil)) {
    const map = k.slice(0, k.indexOf(':')), crop = so.crop, out = outdoors(map);
    if (crop && !crop.dead) {
      const c = CROPS[crop.id];
      if (!crop.ready) {
        if (so.wet) {
          if (crop.wait) crop.wait--; else crop.age++;
          if (!crop.wait && crop.age >= c.days) crop.ready = true;
        } else crop.thirst++;
        if (crop.ready) ready[crop.id] = (ready[crop.id] || 0) + 1;
      }
      if (!rightSeason(g, crop.id, map, day)) { Object.assign(crop, { dead: true, ready: false, wait: 0, out: null }); lost[c.name] = (lost[c.name] || 0) + 1; }
      else if (out && !c.seasons.includes(seasonOf(day + left))) doomed[c.name] = true;
    }
    so.wet = out && rain;
  }
  for (const o of g.s.objs) if (o.type.endsWith('sprinkler')) sprinkle(g, o);
  const notes = g.s.today.notes, list = (a) => a.join(', ').replace(/, ([^,]*)$/, ' and $1');
  if (Object.keys(ready).length) notes.push(`Ready to harvest: ${list(Object.entries(ready).map(([id, n]) => `${CROPS[id].name} (${n})`))}.`);
  if (Object.keys(lost).length) notes.push(`The season turned. Outdoors you lost: ${list(Object.keys(lost))}. The hoe clears what's left.`);
  if (left === 2 && Object.keys(doomed).length) notes.push(`Two days of ${seasonOf(day)} left. These won't survive outdoors after that: ${list(Object.keys(doomed))}.`);
  forageDay(g);
}
// Banned plants a warden could recognise. Seeds that haven't come up yet look like any other mud.
export function visibleContraband(g) {
  const out = [];
  for (const [k, so] of Object.entries(g.s.soil)) if (so.crop && CROPS[so.crop.id].banned && !so.crop.dead && cropStage(so.crop) > 0 && k.startsWith('world:')) { const [x, y] = k.slice(6).split(',').map(Number); out.push({ x, y, map: 'world' }); }
  return out;
}

// ---- Beach and woods
let beach = null, woods = null; // worked out once from the map, which never changes
function forageSpots() {
  if (beach) return;
  beach = []; woods = [];
  const m = MAPS.world, seen = new Uint8Array(m.w * m.h), q = [Math.floor(m.spots.farmgate.x) + Math.floor(m.spots.farmgate.y) * m.w], wz = m.zones.filter((z) => /wood/i.test(z.id + z.name)), at = m.spots.woods;
  const inWoods = (x, y) => (wz.length ? wz.some((z) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h) : Math.hypot(x - at.x, y - at.y) < 9);
  seen[q[0]] = 1;
  for (let i = 0; i < q.length; i++) {
    const x = q[i] % m.w, y = (q[i] / m.w) | 0, gr = m.ground[q[i]];
    if (gr === GID.sand || gr === GID.wetsand) beach.push({ x, y }); else if (gr === GID.grass && inWoods(x, y)) woods.push({ x, y });
    for (const d of DIRS) { const nx = x + d.x, ny = y + d.y, k = ny * m.w + nx; if (nx >= 0 && ny >= 0 && nx < m.w && ny < m.h && !seen[k] && !m.solid[k]) { seen[k] = 1; q.push(k); } }
  }
}
export function forageDay(g) {
  forageSpots();
  const f = g.s.forage;
  while (f.length > 12) f.shift(); // old finds wash away
  for (let n = randInt(g, 4, 6) * (eventOn(g.s.day + 1)?.forage || 1), tries = 0; n > 0 && tries < 60; tries++) {
    const inland = woods.length && chance(g, 0.3), list = inland ? woods : beach;
    if (!list.length) return;
    const t = pick(g, list);
    if (f.some((o) => o.x === t.x && o.y === t.y) || solidAt(g, 'world', t.x, t.y)) continue;
    const r = rand(g);
    f.push({ id: newId(g), item: inland ? (r < 0.8 ? 'mushroom' : 'driftwood') : r < 0.5 ? 'shell' : r < 0.8 ? 'driftwood' : 'seaglass', x: t.x, y: t.y });
    n--;
  }
}
