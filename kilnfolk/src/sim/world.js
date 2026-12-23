// Walking about, bags, and saves. No screen code in here.
import { MAPS, solid } from '../data/maps.js';
import { makeMon, maxHp } from './mon.js';
export const ITEMS = {
  tile: { n: 'Blank tile', d: 'Press a tired wild creature into it.', cost: 40, mul: 1 },
  glazed: { n: 'Glazed tile', d: 'A better tile. Twice as likely to hold.', cost: 130, mul: 2 },
  slip: { n: 'Healing slip', d: 'Runny clay that mends half a creature\'s health.', cost: 45 },
};
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const newGame = () => ({ v: 1, map: 'slipwater', x: 9, y: 10, dir: 'up', team: [], box: [], coins: 120, items: { tile: 0, glazed: 0, slip: 0 }, flags: {}, shards: [], seen: {}, caught: {}, starter: null, rest: ['slipwater', 14, 6], towns: { slipwater: 1 }, time: 0, calm: 0 });
export const npcsOn = (s) => MAPS[s.map].npcs.filter((n) => !(n.hide && s.flags[n.hide]) && (!n.beast || s.team.length));
const at = (n, x, y) => x >= n.x && y >= n.y && x < n.x + n.w && y < n.y + n.h;
export const npcAt = (s, x, y) => npcsOn(s).find((n) => at(n, x, y));
export const exitAt = (s, x, y) => MAPS[s.map].exits.find((e) => at(e, x, y));
export const walkable = (s, x, y) => { const c = MAPS[s.map].g[y]?.[x]; return !!c && !solid(c) && !npcAt(s, x, y); };
export const facing = (s) => [s.x + DIRS[s.dir][0], s.y + DIRS[s.dir][1]];
export const perks = (s) => ({ draw: s.flags.mark1, press: s.flags.mark2, heat: s.flags.mark3 });
export const calmWeather = (s) => { const n = { ashfield: 'leg1', tideflats: 'leg2', windstair: 'leg3', underglaze: 'leg4' }[s.map]; return !n || s.flags[n]; };

// Try to take a step. Returns {moved, exit, blocked}
export function step(s, dir) {
  s.dir = dir; const [x, y] = facing(s), e = exitAt(s, x, y);
  if (e && e.need && !s.flags[e.need]) return { blocked: e.msg };
  if (!walkable(s, x, y)) return {};
  s.x = x; s.y = y; return { moved: 1, exit: e };
}
// What happens after arriving on a square.
export function arrive(s, rng = Math.random) {
  const m = MAPS[s.map], sh = m.shards.find((h) => h.x === s.x && h.y === s.y && !s.shards.includes(h.id));
  if (sh) { s.shards.push(sh.id); return { shard: sh }; }
  if (s.team.some((u) => u.hp > 0)) for (const n of npcsOn(s)) if (n.sight && !s.flags['beat_' + n.id]) {
    const [dx, dy] = DIRS[n.dir]; for (let i = 1; i <= n.sight; i++) { const x = n.x + dx * i, y = n.y + dy * i; if (solid(m.g[y]?.[x] || '#')) break; if (x === s.x && y === s.y) return { spotted: n }; }
  }
  if (m.g[s.y][s.x] === 'w' && s.team.length) {
    if (s.calm > 0) s.calm--; else if (rng() < .13) { s.calm = 5; return { wild: rollWild(m, rng) }; }
  }
  return {};
}
export function rollWild(m, rng = Math.random) {
  let r = rng() * m.wilds.reduce((a, w) => a + w[3], 0); const w = m.wilds.find((q) => (r -= q[3]) <= 0) || m.wilds[0];
  return makeMon(w[0], w[1] + Math.floor(rng() * (w[2] - w[1] + 1)));
}
export function travel(s, map, x, y) { s.map = map; s.x = x; s.y = y; s.calm = 3; }
export function healAll(s) { for (const m of s.team) m.hp = maxHp(m); }
export function addMon(s, m) { s.seen[m.sp] = 1; s.caught[m.sp] = 1; if (s.team.length < 4) { s.team.push(m); return 'team'; } m.hp = maxHp(m); s.box.push(m); return 'box'; }
export function blackout(s) { const lost = Math.floor(s.coins * .1); s.coins -= lost; travel(s, ...s.rest); s.dir = 'down'; healAll(s); return lost; }
export const slipHeal = (s) => s.flags.mark4 ? 1 : .5;
// After the story, any Weather that got away comes back to where you met it.
export function returnLegends(s) { [['1', 'noonmoth'], ['2', 'thundercrock'], ['3', 'vanehare'], ['4', 'rimestag']].forEach(([n, sp]) => { if (s.flags['missed_' + sp] && !s.caught[sp]) { delete s.flags['leg' + n]; delete s.flags['missed_' + sp]; } }); }
