// The townsfolk: where they ought to be, and getting there.
import { MIN_PER_SEC, DIRS, dirTo } from '../core.js';
import { PEOPLE } from '../data/people.js';
import { SHOPS } from '../data/items.js';
import { MAPS } from './map.js';
import { moveBody, pathLength, walk } from './world.js';

const IDS = Object.keys(PEOPLE), spots = MAPS.world.spots;
const hash = (...a) => { let h = 2166136261; for (const c of a.join('/')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const pace = (id) => (id === 'wren' ? 3.4 : 2.4 + hash(id) * 0.5); // tiles a second
const has = (p, fx) => p.fx.some((f) => f.id === fx);

// Places to stand around a spot, best first, so a crowd doesn't share one tile.
const places = {};
function standing(name) {
  if (places[name]) return places[name];
  const m = MAPS.world, s = spots[name], out = [], seen = new Set(), todo = [[Math.floor(s.x), Math.floor(s.y)]];
  while (todo.length && out.length < 9) {
    const [x, y] = todo.shift(), k = x + ',' + y; if (seen.has(k) || x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x]) continue; seen.add(k);
    if (!out.some((o) => Math.abs(o.x - x - 0.5) + Math.abs(o.y - y - 0.5) < 2)) out.push({ x: x + 0.5, y: y + 0.5 });
    todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return (places[name] = out);
}
const trips = {}; // minutes it takes a person to walk between two spots
const trip = (id, a, b) => { const k = a + '>' + b; trips[k] ??= pathLength('world', spots[a].x, spots[a].y, spots[b].x, spots[b].y); return (trips[k] / pace(id)) * MIN_PER_SEC; };

const isDoor = (spot) => /^cottage/.test(spot) || ['bnb', 'church', 'manor', 'townhall', 'lighthouse'].includes(spot);
function indoors(id, spot, min) {
  const c = PEOPLE[id], home = c.day[0][1];
  if (spot === 'away' || /^cottage/.test(spot)) return true;
  if (c.shop && c.shop !== 'smuggler') return min < SHOPS[c.shop].opens - 20 || min > SHOPS[c.shop].closes + 15;
  if (c.office) return min < 460 || min > 1215;
  return c.day.length > 1 && spot === home && isDoor(spot) && (min >= 1260 || min < 420);
}
// Where someone should be right now. They set off early enough to arrive at the time in their diary, give or take.
function plan(g, id) {
  const { day, min, orders } = g.s, d = PEOPLE[id].day; let at = null;
  for (const o of orders) if (o.who === id && o.state === 'accepted' && o.day === day && spots[o.spot] && min <= o.to && (!at || o.from < at.from)) {
    const p = g.s.people[id], early = ((g.rt.setOff ??= {})[o.id] ??= (pathLength('world', p.x, p.y, spots[o.spot].x, spots[o.spot].y) / pace(id)) * MIN_PER_SEC + 4);
    if (min >= o.from - early) at = o;
  }
  if (at) return { spot: at.spot, order: true, inside: false };
  let spot = d[0][1];
  for (let i = 1; i < d.length; i++) { const late = id === 'barnacle' ? 0 : (hash(day, id, i) - 0.5) * 14; if (min >= d[i][0] - trip(id, d[i - 1][1], d[i][1]) + late) spot = d[i][1]; }
  return { spot, order: false, inside: indoors(id, spot, min) };
}
// Which tile they take at a spot. Shopkeepers stand beside their door so customers can reach it.
function standAt(g, id, to) {
  const s = spots[to.spot]; if (to.inside) return s;
  const c = PEOPLE[id]; if ((c.shop && c.shop !== 'smuggler') || c.office) return { x: s.x + 1, y: s.y };
  const claims = (g.rt.claims ??= {}), mine = claims[id]; if (mine?.spot === to.spot) return standing(to.spot)[mine.n];
  const used = new Set(IDS.filter((o) => o !== id && claims[o]?.spot === to.spot).map((o) => claims[o].n)), list = standing(to.spot); let n = 0; while (used.has(n) && n < list.length - 1) n++;
  claims[id] = { spot: to.spot, n }; return list[n];
}
export function facePlayer(g, id) { const p = g.s.people[id], u = g.s.player; if (p) { p.dir = dirTo(u.x - p.x, u.y - p.y); p.moving = false; } }

export function peopleTick(g, dt) {
  const s = g.s, now = s.day * 1440 + s.min, you = s.player, wait = (g.rt.patience ??= {});
  for (const id of IDS) {
    const p = s.people[id]; if (p.fx.length && p.fx.some((f) => f.until <= now)) p.fx = p.fx.filter((f) => f.until > now);
    if (g.rt.talking === id) { facePlayer(g, id); continue; }
    const to = plan(g, id); if (p.spot !== to.spot || !to.inside) { p.spot = to.spot; if (p.away && !(to.inside && atDoor(p, to.spot))) p.away = false; }
    if (p.away) continue;
    if (to.inside && g.rt.claims) delete g.rt.claims[id];
    // Someone standing right by them gets a moment of their time, but not all day.
    const near = you.map === 'world' && you.hidden == null && Math.hypot(you.x - p.x, you.y - p.y) < 1.7;
    if (!near) wait[id] = 0; else if (!you.moving && (wait[id] = (wait[id] || 0) + dt) < 6 && !has(p, 'zoomies')) { facePlayer(g, id); continue; }
    let goal = standAt(g, id, to), speed = pace(id) * (has(p, 'zoomies') ? 2.1 : 1) * (has(p, 'dozy') ? 0.5 : 1) * (has(p, 'jelly') ? 0.75 : 1) * (has(p, 'dizzy') ? 0.75 : 1);
    if (has(p, 'zoomies') && !to.inside && Math.hypot(p.x - goal.x, p.y - goal.y) < 6) { const list = standing(to.spot); goal = list[Math.floor(s.min / 3 + hash(id) * 9) % list.length]; }
    const there = walk(g, p, goal.x, goal.y, speed, dt);
    if (!there && p.moving && has(p, 'dizzy')) { const d = DIRS[p.dir], w = Math.sin(now * 2.2 + hash(id) * 6) * 1.1 * dt, x = Math.floor(p.x), y = Math.floor(p.y), ox = p.x, oy = p.y; moveBody(g, 'world', p, d.y * w, d.x * w); if (Math.floor(p.x) !== x || Math.floor(p.y) !== y) { p.x = ox; p.y = oy; } }
    if (!there) continue;
    if (to.inside) { p.away = true; continue; }
    // Standing about: mostly facing out, with the odd look round.
    const n = Math.floor(now / 7 + hash(id) * 7), look = hash(id, n), base = goal.x === spots[to.spot].x && goal.y === spots[to.spot].y ? spots[to.spot].dir : to.spot === 'square' ? dirTo(spots.square.x - goal.x, spots.square.y - goal.y) : 0;
    p.dir = near ? dirTo(you.x - p.x, you.y - p.y) : look < 0.15 ? 1 : look < 0.3 ? 2 : base;
  }
}
const atDoor = (p, spot) => Math.hypot(p.x - spots[spot].x, p.y - spots[spot].y) < 0.1;

export function peopleDay(g) {
  g.rt.claims = {}; g.rt.setOff = {}; g.rt.patience = {}; g.rt.paths = undefined;
  for (const id of IDS) {
    const p = g.s.people[id], to = plan(g, id), at = standAt(g, id, to);
    Object.assign(p, { map: 'world', x: at.x, y: at.y, dir: spots[to.spot].dir, moving: false, spot: to.spot, away: to.inside });
  }
}
export function personNear(g, x, y, r) {
  let best = null, bd = r; if (g.s.player.map !== 'world') return null;
  for (const id of IDS) { const p = g.s.people[id], d = Math.hypot(p.x - x, p.y - y); if (!p.away && d <= bd) { bd = d; best = id; } }
  return best;
}
