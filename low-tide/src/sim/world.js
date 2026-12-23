// Walking, bumping into things, finding the way and seeing. Everything here works on any map.
import { GID, PLACED, SPOT_NAMES } from '../data/places.js';
import { CROPS } from '../data/plants.js';
import { clamp, DIRS, dirTo, emit, hasUpgrade, toast } from '../core.js';
import { MAPS, FARM } from './map.js';

const fl = Math.floor;

// ---- What is on a tile
// A quick lookup of the things you've put down, rebuilt whenever the list looks different.
function objGrid(g) {
  const o = g.s.objs, last = o.length ? o[o.length - 1].id : 0; let c = g.rt.objGrid;
  if (!c || c.src !== o || c.n !== o.length || c.last !== last) {
    c = g.rt.objGrid = { src: o, n: o.length, last, maps: {} };
    for (const q of o) if (MAPS[q.map]) (c.maps[q.map] ??= new Map()).set(q.y * MAPS[q.map].w + q.x, q);
  }
  return c.maps;
}
export function objAt(g, map, x, y) { const m = MAPS[map]; x = fl(x); y = fl(y); return (x >= 0 && x < m.w && objGrid(g)[map]?.get(y * m.w + x)) || null; }
export function propAt(map, x, y) { const m = MAPS[map]; x = fl(x); y = fl(y); if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null; const i = m.at[y * m.w + x]; return i < 0 ? null : { prop: m.props[i], index: i }; }
export function solidAt(g, map, x, y) {
  const m = MAPS[map]; x = fl(x); y = fl(y);
  if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x]) return true;
  const o = objGrid(g)[map]?.get(y * m.w + x); return !!o && PLACED[o.type]?.solid !== false;
}
export function opaqueAt(g, map, x, y) {
  const m = MAPS[map]; x = fl(x); y = fl(y); if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
  const i = y * m.w + x; if (m.opaque[i]) return true;
  const o = objGrid(g)[map]?.get(i); if (o && PLACED[o.type]?.sight) return true;
  if (m.ground[i] !== GID.farm && m.ground[i] !== GID.bed) return false;
  const c = g.s.soil[map + ':' + x + ',' + y]?.crop, d = c && CROPS[c.id]; return !!d?.tall && !c.dead && c.age >= d.days / 2;
}
// Can someone at a see someone at b? What they are standing on never counts, only what is in between.
export function canSee(g, map, ax, ay, bx, by) {
  let x = fl(ax), y = fl(ay); const ex = fl(bx), ey = fl(by), dx = bx - ax, dy = by - ay, sx = Math.sign(dx), sy = Math.sign(dy);
  const ix = sx ? Math.abs(1 / dx) : Infinity, iy = sy ? Math.abs(1 / dy) : Infinity;
  let tx = sx ? (sx > 0 ? x + 1 - ax : ax - x) * ix : Infinity, ty = sy ? (sy > 0 ? y + 1 - ay : ay - y) * iy : Infinity;
  for (let n = Math.abs(ex - x) + Math.abs(ey - y); n > 0; n--) { if (tx < ty) { x += sx; tx += ix; } else { y += sy; ty += iy; } if (x === ex && y === ey) return true; if (opaqueAt(g, map, x, y)) return false; }
  return true;
}
// May you dig or put things down here? Whether something is already in the way is the caller's question.
export function isYours(g, map, x, y) {
  const m = MAPS[map]; x = fl(x); y = fl(y); if (!m || x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x]) return false;
  const k = m.ground[y * m.w + x];
  if (map !== 'world') return map === 'house' || hasUpgrade(g, map);
  return k === GID.farm || ((k === GID.grass || k === GID.flowers) && x >= FARM.x && y >= FARM.y && x < FARM.x + FARM.w && y < FARM.y + FARM.h);
}
export function zoneAt(map, x, y) { return MAPS[map].zones.find((z) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h) ?? null; }
export const zoneName = (g) => zoneAt(g.s.player.map, g.s.player.x, g.s.player.y)?.name ?? 'Mizzle Bay';
export const spotName = (id) => SPOT_NAMES[id] ?? 'the ' + id;

// ---- Bumping into things. The feet box is 0.6 wide, 0.35 deep, and sits just above x,y.
const L = 0.3, UP = 0.3, DN = 0.05, EPS = 1e-4;
const hits = (g, map, x, y) => { for (let j = fl(y - UP); j <= fl(y + DN - EPS); j++) for (let i = fl(x - L); i <= fl(x + L - EPS); i++) if (solidAt(g, map, i, j)) return true; return false; };

function free(g, map, b) { // started inside something: smallest step out, else the nearest clear tile
  for (let r = 0.1; r <= 0.6; r += 0.1) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!hits(g, map, b.x + i * r, b.y + j * r)) { b.x += i * r; b.y += j * r; return; }
  const cx = fl(b.x), cy = fl(b.y); let best = null, bd = Infinity;
  for (let r = 0; r < 60 && !best; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && !solidAt(g, map, cx + i, cy + j)) { const d = i * i + j * j; if (d < bd) { bd = d; best = [cx + i, cy + j]; } }
  if (best) { b.x = best[0] + 0.5; b.y = best[1] + 0.5; }
}
function slide(g, map, b, d, ax, other) { // move along one axis; returns how far short it fell
  const go = b[ax] + d, x = ax === 'x' ? go : b.x, y = ax === 'x' ? b.y : go;
  if (!hits(g, map, x, y)) { b[ax] = go; return 0; }
  // Up against it: go as far as the edge of the tile.
  const lead = ax === 'x' ? L : d > 0 ? DN : UP, edge = d > 0 ? fl(go + lead - EPS) - lead : fl(go - lead) + 1 + lead;
  if ((edge - b[ax]) * d > 0) { const was = b[ax]; b[ax] = edge; if (hits(g, map, b.x, b.y)) b[ax] = was; }
  // Only just clipping a corner: ease sideways so doorways and gaps don't need lining up.
  if (!other) {
    const o = ax === 'x' ? 'y' : 'x', ahead = Math.sign(d) * 0.12, at = (s) => (ax === 'x' ? hits(g, map, b.x + ahead, b.y + s) : hits(g, map, b.x + s, b.y + ahead));
    const by = (s) => (ax === 'x' ? hits(g, map, b.x, b.y + s) : hits(g, map, b.x + s, b.y));
    for (let r = 0.05; r <= 0.45; r += 0.05) for (const s of [r, -r]) if (!at(s) && !by(s) && !by(s / 2)) { b[o] += Math.sign(s) * Math.min(Math.abs(d), r); return Math.abs(d); }
  }
  return Math.abs(d);
}
export function moveBody(g, map, b, dx, dy) {
  if (hits(g, map, b.x, b.y)) free(g, map, b);
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2); if (!n) return;
  const sx = dx / n, sy = dy / n, X = Math.abs(sx) < 1e-6, Y = Math.abs(sy) < 1e-6;
  for (let i = 0; i < n; i++) { if (!X) slide(g, map, b, sx, 'x', !Y); if (!Y) slide(g, map, b, sy, 'y', !X); }
}

// ---- You
export function movePlayer(g, ax, ay, dt) {
  const p = g.s.player, len = Math.hypot(ax, ay), still = len < 0.08 || p.hidden != null;
  if (still) { p.moving = false; g.rt.doorHold = null; return; }
  if (len > 1) { ax /= len; ay /= len; }
  const v = (p.sneak ? (hasUpgrade(g, 'boots') ? 3.8 : 2.2) : 4.6) * (p.boost > 0 ? 1.35 : 1) * (hasUpgrade(g, 'bike') && p.map === 'world' && !p.sneak ? 1.35 : 1), x = p.x, y = p.y;
  moveBody(g, p.map, p, ax * v * dt, ay * v * dt);
  const d = DIRS[p.dir]; if (d.x * ax + d.y * ay < 0.6 * Math.min(1, len)) p.dir = dirTo(ax, ay);   // keeps facing one way on a diagonal
  p.moving = true;
  const m = MAPS[p.map], gone = Math.hypot(p.x - x, p.y - y); g.rt.stride = (g.rt.stride || 0) + gone;
  if (g.rt.stride > 1.25) { g.rt.stride = 0; emit(g, 'step', { ground: m.ground[fl(p.y) * m.w + fl(p.x)], sneak: p.sneak }); }
  useDoors(g, p, ay);
}
function useDoors(g, p, ay) {
  const fx = fl(p.x), fy = fl(p.y), h = g.rt.doorHold; if (h && Math.hypot(p.x - h.x, p.y - h.y) > 1.3) g.rt.doorHold = null;
  // Inside you step onto the way out. Outside you push up against the door.
  const d = MAPS[p.map].doors.find((q) => (fx === q.x && fy === q.y) || (ay < -0.4 && fy === q.y + 1 && Math.abs(p.x - q.x - 0.5) < 0.6 && p.y - q.y - 1 < UP + 0.06 && solidAt(g, p.map, q.x, q.y)));
  if (!d || g.rt.doorHold) return;
  if (d.needs && !hasUpgrade(g, d.needs)) { g.rt.doorHold = { x: p.x, y: p.y }; toast(g, 'It\'s locked. Desmond at the estate agent\'s sells the key.', 'bad'); return; }
  Object.assign(p, { map: d.to, x: d.tx, y: d.ty, dir: d.dir }); g.rt.doorHold = { x: p.x, y: p.y }; // let go, or walk on, before a door works again
  emit(g, 'door', { to: d.to });
}

// ---- Finding the way
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], ROADS = [GID.path, GID.cobble, GID.planks, GID.tarmac];
const work = {}; // scratch arrays, one set per map
function workFor(m) {
  if (work[m.id]) return work[m.id]; const n = m.w * m.h;
  return (work[m.id] = { cost: Float32Array.from(m.ground, (k) => (m.indoors || ROADS.includes(k) ? 1 : 1.3)), dist: new Float32Array(n), from: new Int32Array(n), mark: new Uint32Array(n), run: 0, heap: new Int32Array(n * 8), pri: new Float32Array(n * 8) }); // people keep to the roads when it's not much further
}
// Tile centres from the next tile to the goal, [] if already there, null if there's no way.
// If the goal itself is solid (a chest, a bin), the path ends beside it.
export function findPath(map, ax, ay, bx, by, g) {
  const m = MAPS[map], w = m.w, W = workFor(m), objs = g && objGrid(g)[map], { cost, dist, from, mark, heap, pri } = W;
  const shut = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= m.h) return true; const i = y * w + x; if (m.solid[i]) return true; const o = objs?.get(i); return !!o && PLACED[o.type]?.solid !== false; };
  ax = clamp(fl(ax), 0, w - 1); ay = clamp(fl(ay), 0, m.h - 1); bx = fl(bx); by = fl(by);
  const start = ay * w + ax, beside = shut(bx, by), done = (x, y) => (beside ? Math.abs(x - bx) + Math.abs(y - by) <= 1 : x === bx && y === by);
  if (done(ax, ay)) return [];
  const est = (x, y) => { const p = Math.abs(x - bx), q = Math.abs(y - by); return Math.max(0, p > q ? p + q * 0.4142 : q + p * 0.4142) - (beside ? 1 : 0); };
  let n = 0; const run = ++W.run;
  const push = (i, f) => { let k = n++; while (k) { const u = (k - 1) >> 1; if (pri[u] <= f) break; heap[k] = heap[u]; pri[k] = pri[u]; k = u; } heap[k] = i; pri[k] = f; };
  const pop = () => { const top = heap[0], i = heap[--n], f = pri[n]; let k = 0; for (;;) { let c = k * 2 + 1; if (c >= n) break; if (c + 1 < n && pri[c + 1] < pri[c]) c++; if (pri[c] >= f) break; heap[k] = heap[c]; pri[k] = pri[c]; k = c; } heap[k] = i; pri[k] = f; return top; };
  mark[start] = run; dist[start] = 0; from[start] = -1; push(start, est(ax, ay));
  while (n) {
    const f = pri[0], i = pop(), x = i % w, y = (i - x) / w; if (f > dist[i] + est(x, y) + 1e-3) continue;
    if (done(x, y)) { const out = []; for (let k = i; k !== start; k = from[k]) out.push({ x: (k % w) + 0.5, y: fl(k / w) + 0.5 }); return out.reverse(); }
    for (const [dx, dy] of N8) {
      const u = x + dx, v = y + dy; if (shut(u, v) || (dx && dy && (shut(u, y) || shut(x, v)))) continue;
      const j = v * w + u, c = dist[i] + (dx && dy ? 1.4142 : 1) * cost[j]; if (mark[j] === run && dist[j] <= c + 1e-4) continue;
      mark[j] = run; dist[j] = c; from[j] = i; push(j, c + est(u, v));
    }
  }
  return null;
}
export function pathLength(map, ax, ay, bx, by, g) { const p = findPath(map, ax, ay, bx, by, g); if (!p) return Infinity; let d = 0, x = ax, y = ay; for (const q of p) { d += Math.hypot(q.x - x, q.y - y); x = q.x; y = q.y; } return d; }

// Walks a body (anything with x, y, dir and moving; its map is 'world' unless it says) towards a tile. True once it's there.
export function walk(g, b, tx, ty, speed, dt) {
  const map = b.map ?? 'world', paths = (g.rt.paths ??= new WeakMap()), gx = fl(tx), gy = fl(ty); let st = paths.get(b);
  if (!st || st.gx !== gx || st.gy !== gy || st.map !== map) { st = { gx, gy, map, path: null, i: 0, wait: 0 }; paths.set(b, st); }
  if (st.wait > 0) { st.wait -= dt; b.moving = false; return false; }
  let left = speed * dt, tries = 0;
  while (left > 0) {
    let next = st.path?.[st.i];
    // Pushed off the route, or something was put down in the way: think again.
    if (!st.path || (next && (Math.abs(fl(next.x) - fl(b.x)) > 1 || Math.abs(fl(next.y) - fl(b.y)) > 1 || solidAt(g, map, next.x, next.y)))) {
      if (tries++) { st.path = null; b.moving = false; return false; }
      st.path = findPath(map, b.x, b.y, tx, ty, g); st.i = 0;
      if (!st.path) { st.wait = 1; b.moving = false; return false; }
      if (!solidAt(g, map, b.x, b.y)) { const n0 = st.path[0]; if (!n0 || (fl(n0.x) !== fl(b.x) && fl(n0.y) !== fl(b.y))) st.path.unshift({ x: fl(b.x) + 0.5, y: fl(b.y) + 0.5 }); } // line up first, so a diagonal can't clip a corner
      continue;
    }
    if (!next) break;
    const dx = next.x - b.x, dy = next.y - b.y, d = Math.hypot(dx, dy);
    if (d > 0.02) b.dir = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.15 && DIRS[b.dir]?.x * dx + DIRS[b.dir]?.y * dy > 0 ? b.dir : dirTo(dx, dy);
    if (d <= left) { b.x = next.x; b.y = next.y; left -= d; st.i++; } else { b.x += (dx / d) * left; b.y += (dy / d) * left; left = 0; }
  }
  const there = !!st.path && st.i >= st.path.length; b.moving = !there; return there;
}
export const stopWalking = (g, b) => { g.rt.paths?.delete(b); b.moving = false; };
