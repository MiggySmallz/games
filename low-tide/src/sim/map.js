// Mizzle Bay and the insides of its buildings, laid out by hand. Built once at import and never changed.
//
// Prop and door x,y are whole tiles. Spots, and where a door puts you (tx,ty), are the middles of tiles: 47.5, 22.5.
// Building props carry `door`: which column of the footprint the front door is in. The tile below it is the spot.
import { GROUND, GID, PROPS, SPOTS } from '../data/places.js';

export const MAPS = {};
export const WALKABLE = GROUND.map((k) => !['void', 'sea', 'deep', 'wall', 'rockface'].includes(k));
const BLOCKS_VIEW = GROUND.map((k) => ['void', 'wall', 'rockface'].includes(k));

// A fixed-seed random of its own, so the town is the same for everyone.
let seed = 1987;
const rnd = () => { let a = (seed = (seed + 0x6d2b79f5) | 0); a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
const wob = (t, p = 0) => Math.sin(t * 0.31 + p) * 0.6 + Math.sin(t * 0.83 + p * 2.3) * 0.4; // -1..1, smooth

let M, taken, keep; // the map being drawn; which prop covers each tile; tiles scattered things must avoid
function begin(id, w, h, base) {
  M = MAPS[id] = { id, w, h, ground: new Uint8Array(w * h).fill(GID[base]), props: [], solid: new Uint8Array(w * h), opaque: new Uint8Array(w * h), at: null, spots: {}, zones: [], doors: [], indoors: id !== 'world' };
  taken = M.at = new Int16Array(w * h).fill(-1); keep = new Uint8Array(w * h);
}
const inside = (x, y) => x >= 0 && y >= 0 && x < M.w && y < M.h, I = (x, y) => y * M.w + x;
const get = (x, y) => (inside(x, y) ? GROUND[M.ground[I(x, y)]] : 'void');
const set = (x, y, k) => { if (inside(x, y)) M.ground[I(x, y)] = GID[k]; };
const rect = (x, y, w, h, k) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, k); };
const reserve = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (inside(i, j)) keep[I(i, j)] = 1; };
function each(x, y, w, h, f) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (inside(i, j)) f(i, j); }
function blob(cx, cy, rx, ry, k, over) { each(Math.floor(cx - rx - 1), Math.floor(cy - ry - 1), Math.ceil(rx * 2 + 3), Math.ceil(ry * 2 + 3), (x, y) => { const a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx); if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1 + wob(a * 5, cx) * 0.18 && (!over || over.includes(get(x, y)))) set(x, y, k); }); }

// A winding track through the given points, r tiles either side of the middle.
function trail(pts, r, k, over = ['grass', 'flowers', 'sand']) {
  for (let n = 0; n + 1 < pts.length; n++) {
    const [ax, ay] = pts[n], [bx, by] = pts[n + 1], d = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / d, ny = (bx - ax) / d;
    for (let s = 0; s <= d; s += 0.25) {
      const t = s / d, off = wob(s, ax + ay) * Math.sin(Math.PI * t) * Math.min(1.1, d / 9), x = ax + (bx - ax) * t + nx * off, y = ay + (by - ay) * t + ny * off;
      each(Math.floor(x - r - 1), Math.floor(y - r - 1), Math.ceil(r * 2 + 3), Math.ceil(r * 2 + 3), (i, j) => { if (Math.hypot(i + 0.5 - x, j + 0.5 - y) <= r && (!over || over.includes(get(i, j)))) { set(i, j, k); keep[I(i, j)] = 1; } });
    }
  }
}

const fits = (type, x, y) => { const p = PROPS[type]; for (let j = y; j < y + p.h; j++) for (let i = x; i < x + p.w; i++) if (!inside(i, j) || taken[I(i, j)] >= 0) return false; return true; };
function put(type, x, y, extra) {
  const p = PROPS[type]; if (!fits(type, x, y)) throw new Error(`map ${M.id}: ${type} at ${x},${y} overlaps`);
  each(x, y, p.w, p.h, (i, j) => { taken[I(i, j)] = M.props.length; });
  M.props.push({ type, x, y, w: p.w, h: p.h, ...extra }); return M.props.at(-1);
}
const many = (type, list, extra) => list.forEach(([x, y], n) => put(type, x, y, { v: n, ...extra }));
const row = (type, x, y, n, dx, dy) => { for (let i = 0; i < n; i++) if (taken[I(x + i * dx, y + i * dy)] < 0) put(type, x + i * dx, y + i * dy); };
const spot = (name, x, y, dir = 0) => { M.spots[name] = { x: x + 0.5, y: y + 0.5, dir }; reserve(x - 1, y - 1, 3, 3); };
const zone = (id, name, x, y, w, h) => M.zones.push({ id, name, x, y, w, h });
// A building with its front door, the spot outside it, and clear ground in front and behind the roof.
function building(type, x, y, name, extra) {
  const p = PROPS[type], door = p.w >> 1; put(type, x, y, { door, ...extra });
  reserve(x - 1, y - (p.up || 0), p.w + 2, p.h + (p.up || 0)); reserve(x, y + p.h, p.w, 2);
  if (name) spot(name, x + door, y + p.h);
  return { x: x + door, y: y + p.h - 1 };
}
// Scatter props on free ground of the right kind, never on a path, a doorway or behind a roof.
function scatter(types, n, x, y, w, h, on = ['grass'], gap = 1) {
  for (let tries = n * 14; n > 0 && tries > 0; tries--) {
    const type = types[Math.floor(rnd() * types.length)], p = PROPS[type], i = x + Math.floor(rnd() * w), j = y + Math.floor(rnd() * h);
    let ok = fits(type, i, j);
    if (ok) each(i, j, p.w, p.h, (a, b) => { if (keep[I(a, b)] || !on.includes(get(a, b))) ok = false; });
    if (ok && gap) each(i - gap, j - gap, p.w + gap * 2, p.h + gap * 2, (a, b) => { if (taken[I(a, b)] >= 0) ok = false; });
    if (ok) { put(type, i, j, { v: Math.floor(rnd() * 4) }); n--; }
  }
}
function finish(startX, startY) {
  M.ground.forEach((k, i) => { M.solid[i] = WALKABLE[k] ? 0 : 1; M.opaque[i] = BLOCKS_VIEW[k] ? 1 : 0; });
  for (const p of M.props) { const d = PROPS[p.type]; each(p.x, p.y, d.w, d.h, (x, y) => { if (d.solid !== false) M.solid[I(x, y)] = 1; if (d.sight) M.opaque[I(x, y)] = 1; }); }
  // Close off any pocket nobody could walk into, so nothing is ever left there to be found.
  const seen = new Uint8Array(M.w * M.h), todo = [I(startX, startY)]; seen[todo[0]] = 1;
  while (todo.length) { const i = todo.pop(), x = i % M.w, y = (i - x) / M.w; for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (inside(a, b) && !seen[I(a, b)] && !M.solid[I(a, b)]) { seen[I(a, b)] = 1; todo.push(I(a, b)); } }
  for (let i = 0; i < seen.length; i++) if (!seen[i]) M.solid[i] = 1;
  // A bush nobody can get to would be a hiding place that doesn't work, so it grows into a tree.
  for (const p of M.props) if (p.type === 'bush' && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => inside(p.x + a, p.y + b) && seen[I(p.x + a, p.y + b)])) { p.type = 'tree'; M.opaque[I(p.x, p.y)] = 1; }
}

// ---------------------------------------------------------------- Mizzle Bay
export const FARM = { x: 5, y: 11, w: 31, h: 26 }; // everything inside your fence
// The parts of it that can be dug. Which one a warden can see into is most of the game.
export const FIELDS = [
  { id: 'front', x: 17, y: 25, w: 18, h: 10 },  // big, sunny and in full view of the lane
  { id: 'west', x: 6, y: 25, w: 8, h: 10 },     // behind the orchard
  { id: 'garden', x: 6, y: 13, w: 9, h: 7 },    // Gran's walled garden, behind the house
];
begin('world', 112, 72, 'grass');

// The coast first: sea, beach, cliffs. Everything else goes on top.
for (let x = 0; x < 112; x++) {
  const top = x < 37 ? 44 + Math.round(wob(x, 2) * 1.4) : 47, wet = 53 + Math.round(wob(x, 5)), sea = 55 + Math.round(wob(x * 0.8, 1));
  for (let y = top; y < 72; y++) set(x, y, y >= sea + 5 + Math.round(wob(x, 8)) ? 'deep' : y >= sea ? 'sea' : y >= wet ? 'wetsand' : 'sand');
}
rect(89, 38, 23, 34, 'sea'); for (let x = 86; x < 112; x++) for (let y = 57 + Math.round(wob(x, 3)); y < 72; y++) set(x, y, 'deep');
for (let y = 0; y < 34; y++) { const e = 108 + Math.round(wob(y, 4)); for (let x = e; x < 112; x++) set(x, y, x < e + 2 ? 'rockface' : 'sea'); }       // east face of Gull Head
for (let x = 92; x < 112; x++) { const n = 3 + Math.round(wob(x, 6)) - (x < 96 ? 96 - x : 0); for (let y = 0; y < n; y++) if (x < 109) set(x, y, y >= n - 2 ? 'rockface' : 'sea'); }
for (let x = 94; x < 112; x++) for (let y = 28 + Math.round(wob(x, 1) * 0.8); y < 32; y++) set(x, y, 'rockface');   // the drop down to the harbour

// Roads. Cobbles in town, dirt outside it.
trail([[41.5, 0], [41.5, 12], [41.5, 22], [41.5, 34], [41.5, 43]], 1.5, 'path');  // Farm Lane
rect(43, 11, 46, 2, 'cobble');                                     // Church Walk
rect(43, 22, 47, 3, 'cobble'); rect(58, 21, 15, 7, 'cobble');      // High Street and the square
rect(43, 32, 48, 2, 'cobble');                                     // Fish Street
rect(62, 28, 6, 14, 'cobble');                                     // the Steps, square to sea
rect(36, 42, 55, 2, 'cobble'); rect(36, 44, 55, 3, 'planks');      // the promenade
trail([[36, 44.5], [30, 44], [22, 46], [15, 46.5]], 1.2, 'path', ['grass', 'sand']);  // it gives up and becomes a dune track
trail([[42, 15.5], [50, 15.4], [58.5, 15.4]], 0.9, 'path'); rect(58, 13, 2, 8, 'cobble'); rect(69, 13, 2, 8, 'cobble');  // the Backs, behind the shops, and either side of the town hall
rect(50, 13, 2, 9, 'path'); rect(80, 13, 2, 9, 'cobble');          // Humbug Alley, the hotel steps
trail([[42, 35.6], [56, 35.5], [62, 35.5]], 0.9, 'path'); rect(66, 34, 12, 2, 'tarmac'); rect(75, 34, 2, 8, 'tarmac'); trail([[77, 35.5], [90, 35.5]], 0.9, 'path'); // the Ginnel, and the alley behind the arcade
rect(49, 34, 2, 8, 'path'); rect(83, 34, 2, 8, 'path'); rect(50, 25, 2, 7, 'path'); rect(74, 24, 2, 8, 'path');         // cut-throughs
trail([[90, 23.5], [90.5, 28], [90.5, 33]], 1.5, 'cobble');        // the hill down to the harbour
rect(43, 25, 1, 7, 'grass');

// Green Gull Head, its winding path, and the steps cut into the rock.
trail([[88, 23.5], [95, 24], [99, 21], [104.5, 17]], 1.2, 'path'); trail([[95.5, 14], [96, 18], [98.5, 21.5]], 1, 'path'); trail([[88, 12], [95.5, 14]], 1, 'path');
trail([[99, 21.5], [101, 25]], 0.9, 'path'); rect(100, 24, 1, 9, 'path'); reserve(99, 24, 3, 10);

// Harbour: quay, basin, the good jetty, and the one nobody mentions.
rect(89, 33, 14, 9, 'cobble'); rect(88, 42, 10, 9, 'cobble'); for (let y = 47; y < 55; y++) rect(86, y, 2, 1, y < 52 ? 'sand' : 'wetsand');
rect(100, 41, 2, 12, 'planks'); rect(98, 51, 6, 2, 'planks');
each(103, 32, 9, 9, (x, y) => { if (y < 38 + Math.round(wob(x, 2) + (x > 108 ? -1 : 0))) set(x, y, 'sand'); else if (get(x, y) !== 'sea') set(x, y, y < 40 ? 'wetsand' : 'sea'); });
rect(106, 37, 2, 12, 'planks'); trail([[102, 35], [107, 35.5], [112, 34.8]], 0.8, 'path', ['sand']);

// The pier.
rect(62, 47, 4, 15, 'planks'); rect(58, 60, 12, 9, 'planks');

// Farmland, the yard track, and the ways out: front gate, woodland gate, dune gate.
for (const f of FIELDS) rect(f.x, f.y, f.w, f.h, 'farm');
trail([[43, 23], [36, 23], [28, 22.6], [22.5, 20.5], [22.5, 18]], 1, 'path'); trail([[24, 22], [16, 22.6], [10.5, 22.5]], 0.9, 'path'); trail([[10.5, 22.5], [10.5, 20]], 0.7, 'path'); trail([[10.5, 12.5], [10.5, 9.5]], 0.7, 'path'); trail([[15.5, 23], [15.5, 38]], 0.7, 'path');
reserve(FARM.x, FARM.y, FARM.w, FARM.h);

// Tanglewood: a trail from the lane to a clearing, round behind the farm and down to the dunes.
blob(22.5, 4.8, 3.6, 2.4, 'flowers'); reserve(19, 2, 8, 6);
trail([[41, 5], [33, 3.6], [26, 5.2], [22, 5], [15, 4], [10.5, 7], [10.5, 9.5]], 0.9, 'path'); trail([[10.5, 7.5], [3, 9], [2.2, 20], [2.2, 32], [6, 40], [15.5, 39.5], [15.5, 46]], 0.8, 'path');
trail([[45, 1.8], [52, 1.2], [61.5, 1.8], [72, 5], [74.5, 11]], 0.8, 'path'); trail([[42, 3], [45, 1.8]], 0.8, 'path'); trail([[59.5, 1.5], [59.5, 3.9]], 0.5, 'path');  // Gravedigger's Path

// ---- Buildings
const farmDoor = building('farmhouse', 19, 14);
building('church', 46, 6, 'church'); building('cottage', 63, 8, 'cottage6', { hue: 2 }); building('cottage', 69, 8, 'cottage5', { hue: 5 }); building('hotel', 76, 6);
building('shop_grocer', 45, 19, 'grocer'); building('shop_sweets', 52, 19, 'sweets'); building('townhall', 60, 16, 'townhall'); building('shop_hardware', 74, 19, 'hardware'); building('estates', 83, 19, 'estates');
building('library', 44, 28, 'library'); building('clinic', 52, 29, 'clinic'); building('postoffice', 58, 29, 'postoffice'); building('station', 68, 29, 'station'); building('pub', 76, 29, 'pub'); building('cottage', 83, 29, 'cottage2', { hue: 0 });
building('cottage', 44, 39, 'cottage3', { hue: 3 }); building('bnb', 51, 38, 'bnb'); building('chippy', 57, 39, 'chippy'); building('arcade', 67, 38, 'arcade'); building('cottage', 78, 39, 'cottage4', { hue: 6 }); building('cottage', 85, 39, 'cottage1', { hue: 1 });
building('manor', 91, 9, 'manor'); building('cottage', 89, 19, 'cottage7', { hue: 4 });
const lightDoor = building('lighthouse', 102, 12, 'lighthouse'), boatDoor = building('boathouse', 90, 43);
put('chipvan', 54, 44);

// ---- Spots that aren't doorways
spot('farmgate', 39, 24, 1); spot('square', 61, 25); spot('churchyard', 57, 6); spot('promenade', 60, 44); spot('pier', 65, 66); spot('beach', 48, 50); spot('huts', 22, 50); spot('jetty', 101, 50); spot('harbour', 95, 37); spot('smuggler', 107, 46); spot('cliff', 104, 23); spot('woods', 23, 5); spot('alley', 71, 35); spot('away', 111, 34, 1);

// ---- Your farm
for (const [x, y] of [[36, 22], [36, 23], [10, 10], [15, 37]]) put('gate', x, y);
row('fence', 4, 10, 33, 1, 0); row('fence', 4, 37, 33, 1, 0); row('fence', 4, 11, 26, 0, 1); row('fence', 36, 11, 26, 0, 1);
put('stand', 37, 20); put('postbox', 38, 26); put('signpost', 39, 21);
row('wall', 6, 21, 4, 1, 0); row('wall', 12, 21, 4, 1, 0); row('wall', 16, 13, 4, 0, 1); row('wall', 16, 19, 3, 0, 1); many('tree', [[17, 12], [17, 18]]);   // what's left of the garden wall
many('tree', [[14, 25], [14, 28], [16, 30], [14, 32], [16, 34], [16, 26]]);        // the orchard
many('tree', [[28, 12], [33, 14], [31, 18], [26, 35]]); many('bush', [[25, 17], [18, 18], [34, 20], [5, 24], [34, 36], [7, 36]]); many('rock', [[29, 36], [5, 12]]); put('flowerbed', 24, 19); put('bench', 27, 16); put('bin', 26, 13); put('bigbush', 30, 11);

// ---- Church and churchyard. The hole in the back wall is not on any plan.
put('gate', 57, 10); row('wall', 53, 10, 9, 1, 0); row('wall', 53, 4, 6, 0, 1); row('wall', 61, 4, 6, 0, 1); row('wall', 53, 3, 6, 1, 0); row('wall', 60, 3, 2, 1, 0);
many('gravestone', [[55, 5], [59, 5], [55, 7], [59, 7], [54, 9], [59, 9], [55, 9]]); many('pine', [[54, 4], [60, 8]]); put('bigbush', 56, 4); put('bush', 60, 6); put('bush', 54, 8); put('bench', 44, 9); put('bush', 44, 7); put('lamppost', 52, 10);

// ---- The Backs: gardens and bins behind the High Street
many('bin', [[49, 16], [52, 16], [57, 18], [71, 17], [79, 17], [82, 17]]); many('bush', [[46, 13], [55, 13], [44, 17], [57, 13], [72, 14], [59, 13], [87, 17]]); many('bigbush', [[48, 14], [53, 14]]); many('tree', [[44, 13], [57, 16], [73, 16]]); put('crates', 47, 16);

// ---- The Grand Hotel: tired formal gardens
many('flowerbed', [[77, 14], [83, 14], [77, 16], [83, 16]]); many('bush', [[76, 14], [79, 14], [82, 14], [85, 14], [76, 16], [85, 16]]); many('bench', [[74, 13], [86, 13]]); many('lamppost', [[79, 13], [82, 13]]); put('phonebox', 88, 10); put('bigbush', 74, 9);

// ---- The square and the High Street
put('fountain', 63, 23); put('statue', 69, 24); put('noticeboard', 71, 21); put('phonebox', 58, 21); many('bench', [[59, 23], [67, 22]]); many('lamppost', [[62, 22], [67, 26], [61, 26], [49, 24], [57, 24], [73, 24], [79, 24], [87, 24]]); many('flowerbed', [[47, 25], [54, 25], [77, 25], [82, 25]]); many('bush', [[45, 25], [53, 26], [56, 26], [76, 26], [85, 26], [80, 26], [88, 26]]); many('tree', [[43, 27], [83, 26], [57, 27]]); many('bin', [[50, 21], [73, 26], [58, 26]]); put('bunting', 62, 28); put('signpost', 43, 21); put('bench', 80, 25); put('bigbush', 86, 26);

// ---- Fish Street and the Ginnel
put('postbox', 57, 31); many('lamppost', [[51, 31], [62, 31], [67, 31], [75, 31], [82, 31]]); many('bin', [[50, 31], [57, 29], [82, 29], [74, 29], [48, 34], [84, 37]]); put('crates', 80, 34); put('phonebox', 67, 33); many('bush', [[44, 34], [46, 36], [53, 34], [59, 36], [79, 36], [81, 36], [86, 34], [89, 36]]); many('bigbush', [[55, 34], [86, 36]]); many('tree', [[56, 37], [61, 38], [47, 34], [88, 34]]); many('lobsterpots', [[82, 34], [90, 36]]); many('bollard', [[62, 34], [65, 34]]);
row('wall', 68, 34, 7, 1, 0); many('bin', [[67, 34], [75, 34], [77, 38], [77, 35]]); put('crates', 73, 35); put('bigbush', 65, 36); put('bench', 61, 36);

// ---- The promenade
many('lamppost', [[38, 43], [47, 43], [56, 43], [66, 43], [75, 43], [83, 43]]); many('bench', [[43, 45], [51, 45], [68, 45], [79, 45], [86, 45]]); many('bin', [[46, 45], [58, 46], [77, 45], [42, 42]]); many('claw', [[68, 42], [74, 42]]); put('signpost', 61, 43); put('phonebox', 83, 42); put('bunting', 67, 44); put('bunting', 43, 44); many('flowerbed', [[53, 46], [70, 46], [81, 45]]);
for (let x = 37; x < 89; x++) if (taken[I(x, 46)] < 0 && !(x >= 61 && x <= 66) && ![40, 41, 48, 49, 55, 56, 72, 73, 82, 83].includes(x)) put('fence', x, 46);

// ---- The beach, the huts and the pier
[9, 12, 15, 18, 21, 25, 28, 31, 34].forEach((x, n) => put('beachhut', x, 48, { v: n, hue: n % 7 }));
many('parasol', [[45, 49], [51, 51], [57, 49], [71, 50], [78, 49]]); many('deckchair', [[44, 50], [46, 50], [50, 52], [52, 52], [58, 50], [70, 51], [72, 51], [79, 50]]); many('rowboat', [[38, 50], [54, 48], [67, 48], [80, 52], [4, 50], [27, 52]]); many('bigrock', [[2, 53], [7, 51], [86, 52]]); many('rock', [[5, 53], [1, 51], [9, 53], [36, 53], [75, 53], [84, 51]]); many('beachhut', [[75, 48], [85, 48]], { hue: 3 }); put('helterskelter', 59, 63);
many('lamppost', [[62, 50], [65, 56], [62, 62], [69, 61], [58, 68], [69, 68]]); many('bench', [[62, 54], [64, 59], [63, 68], [66, 63]]); many('claw', [[68, 63], [68, 65]]); put('bin', 65, 52); put('bin', 62, 58); put('bin', 61, 67); put('bin', 69, 66); put('deckchair', 67, 67); put('phonebox', 58, 61);

// ---- The harbour, the jetties and the cove
many('lobsterpots', [[90, 35], [91, 35], [97, 41], [101, 43], [103, 51], [97, 48]]); many('crates', [[93, 34], [97, 34], [89, 50], [100, 38]]); many('bollard', [[98, 41], [97, 44], [97, 50], [98, 51]]); many('lamppost', [[93, 39], [99, 40], [97, 46], [103, 52]]); many('boat', [[102, 48], [92, 53], [101, 55]]); put('rowboat', 98, 36); put('rowboat', 90, 38); put('bin', 98, 52); put('bin', 96, 34); put('bin', 95, 40); put('phonebox', 92, 32); put('bench', 97, 39);
put('boat', 107, 53, { v: 3 }); many('rowboat', [[104, 36]]); many('bigrock', [[109, 36]]); many('rock', [[103, 33], [105, 38], [108, 38]]); many('bush', [[106, 32], [110, 32]]); put('crates', 108, 33); put('lobsterpots', 106, 42);

// ---- Snood Manor and Gull Head
row('wall', 89, 8, 7, 0, 1); row('wall', 101, 5, 9, 0, 1); many('flowerbed', [[92, 15], [97, 14]]); many('bush', [[91, 15], [94, 15], [99, 13], [97, 16], [90, 13], [100, 18]]); many('pine', [[90, 6], [100, 7], [90, 16], [99, 10]]); put('statue', 99, 14);
many('bush', [[95, 26], [98, 26], [102, 26], [106, 18], [101, 17], [106, 25], [97, 23], [93, 22]]); many('bigbush', [[92, 26], [102, 20], [105, 21]]); many('rock', [[107, 14], [99, 25], [106, 23]]); many('bigrock', [[106, 8], [96, 19]]); put('bench', 103, 24); put('signpost', 98, 23); put('lamppost', 88, 21);

// ---- Woods and wild edges
many('bigrock', [[19, 2], [26, 2], [18, 6]]); many('bush', [[20, 7], [26, 7], [25, 3], [38, 6], [12, 8], [1, 25], [4, 41], [14, 41], [39, 9], [39, 15], [43, 8]]); put('bench', 21, 3);
scatter(['tree', 'pine', 'pine', 'tree'], 105, 0, 0, 40, 9, ['grass'], 0); scatter(['bush', 'bigbush', 'bush', 'rock'], 20, 0, 0, 40, 9);
scatter(['tree', 'pine', 'tree'], 34, 0, 9, 4, 33, ['grass'], 0); scatter(['tree', 'pine'], 20, 4, 38, 33, 5); scatter(['bush', 'bigbush'], 12, 0, 10, 4, 34, ['grass'], 0); scatter(['bush', 'bigbush', 'rock'], 11, 4, 38, 35, 6);
scatter(['pine', 'tree', 'pine'], 34, 43, 0, 52, 8, ['grass'], 0); scatter(['bush', 'bigbush', 'bush'], 12, 43, 0, 52, 8);
scatter(['bush', 'tree', 'bush'], 9, 37, 8, 3, 33); scatter(['tree', 'bush', 'pine'], 9, 90, 3, 17, 25); scatter(['rock', 'bush'], 5, 90, 3, 17, 25);
// Flowers are only colour, so they can go anywhere there's grass.
for (const [x, y, r] of [[46, 14, 1.6], [87, 15, 1.5], [55, 27, 1.4], [79, 27, 1.5], [103, 22, 2], [97, 25, 1.6], [38, 12, 1.5], [38, 31, 1.6], [30, 15, 1.8], [7, 40, 1.6], [26, 40, 2], [58, 7, 1.5], [70, 4, 1.8], [92, 14, 1.4], [59, 36, 1.3], [86, 36, 1.3], [32, 6, 1.6], [6, 4, 1.8]]) blob(x, y, r, r * 0.8, 'flowers', ['grass']);

// ---- Names, most particular first
zone('stand', 'Your vegetable stand', 37, 19, 3, 3); zone('farm', 'Gran\'s Farm', 4, 10, 33, 28); zone('churchyard', 'The churchyard', 53, 3, 9, 8); zone('huts', 'The beach huts', 8, 46, 29, 6); zone('pier', 'Mizzle Pier', 58, 47, 12, 22); zone('smuggler', 'The old jetty', 103, 32, 9, 20); zone('steps', 'The cliff steps', 100, 26, 1, 6);
zone('alley', 'Behind the arcade', 66, 34, 12, 4); zone('square', 'The town square', 58, 21, 15, 7); zone('steps2', 'The Steps', 62, 28, 6, 14); zone('hotel', 'The Grand Hotel', 74, 5, 14, 14); zone('manor', 'Snood Manor', 89, 4, 13, 14); zone('lighthouse', 'The old lighthouse', 100, 9, 9, 9);
zone('humbug', 'Humbug Alley', 50, 13, 2, 9); zone('church', 'St Limpet\'s', 43, 4, 10, 9); zone('churchwalk', 'Church Walk', 43, 8, 46, 5); zone('backs', 'The Backs', 43, 13, 46, 6); zone('high', 'High Street', 43, 19, 46, 9); zone('fish', 'Fish Street', 43, 28, 46, 6); zone('ginnel', 'The Ginnel', 43, 34, 46, 8);
zone('harbour', 'The harbour', 88, 31, 16, 23); zone('cliff', 'Gull Head', 88, 0, 24, 32); zone('prom', 'The promenade', 36, 42, 53, 5); zone('lane', 'Farm Lane', 37, 9, 6, 33); zone('gravedigger', 'Gravedigger\'s Path', 43, 0, 46, 8); zone('woods', 'Tanglewood', 0, 0, 43, 44); zone('beach', 'Mizzle Beach', 0, 42, 90, 30); zone('sea', 'The sea', 0, 0, 112, 72);
finish(41, 22);
const world = M;

// ---------------------------------------------------------------- Indoors
const room = (id, w, h, floor) => { begin(id, w, h, 'wall'); rect(1, 2, w - 2, h - 3, floor); };
// Joins a door on the current map to one back out. Inside, you leave by walking onto the mat in the bottom wall.
function wayOut(x, y, front, label, inLabel, needs) {
  set(x, y, 'rug'); M.doors.push({ x, y, to: 'world', tx: front.x + 0.5, ty: front.y + 1.5, dir: 0, label });
  world.doors.push({ x: front.x, y: front.y, to: M.id, tx: x + 0.5, ty: y - 0.5, dir: 3, label: inLabel, ...(needs && { needs }) });
}

room('house', 12, 9, 'woodfloor'); rect(4, 4, 4, 3, 'rug'); wayOut(5, 8, farmDoor, 'Outside', 'Home');
put('bed_own', 1, 2); many('dresser', [[3, 2]]); put('window', 6, 1); put('window', 2, 1); put('shelf', 7, 2); put('stove', 10, 2); put('table', 8, 5); put('lantern', 5, 1); put('trapdoor', 1, 6);
M.doors.push({ x: 1, y: 6, to: 'cellar', tx: 11.5, ty: 3.5, dir: 1, label: 'The cellar', needs: 'cellar' }); zone('house', 'Home', 0, 0, 12, 9); finish(5, 4);

room('cellar', 14, 11, 'stonefloor'); rect(3, 4, 3, 2, 'bed'); rect(7, 4, 3, 2, 'bed');
put('stairs', 12, 3); M.doors.push({ x: 12, y: 3, to: 'house', tx: 2.5, ty: 6.5, dir: 2, label: 'Upstairs' }); many('growlamp', [[4, 3], [8, 3]]); many('shelf', [[1, 2], [6, 2]]); put('lantern', 11, 1); put('lantern', 2, 1); zone('cellar', 'The cellar', 0, 0, 14, 11); finish(11, 3);

room('boathouse', 14, 11, 'planks'); rect(8, 5, 5, 4, 'sea'); wayOut(4, 10, boatDoor, 'The harbour', 'The boathouse', 'boathouse'); put('boat', 8, 6, { v: 1 }); put('shipcrate', 5, 3); many('shelf', [[1, 2], [3, 2]]); put('lobsterpots', 12, 2); put('lobsterpots', 11, 2); put('crates', 8, 2); put('window', 7, 1); put('window', 11, 1); put('lantern', 5, 1); zone('boathouse', 'The boathouse', 0, 0, 14, 11); finish(4, 8);

begin('lighthouse', 17, 17, 'void'); each(0, 0, 17, 17, (x, y) => { const d = Math.hypot(x - 8, y - 8); if (d < 8.4) set(x, y, d < 7.3 && y > 1 ? 'stonefloor' : 'wall'); });
for (const [x, y] of [[4, 4], [10, 4], [4, 10], [10, 10]]) rect(x, y, 3, 2, 'bed'); wayOut(8, 16, lightDoor, 'Gull Head', 'The old lighthouse', 'lighthouse'); set(8, 15, 'stonefloor');
put('lantern', 8, 8); many('growlamp', [[5, 6], [11, 6], [5, 9], [11, 9]]); many('window', [[4, 1], [8, 1], [12, 1]].filter(([x, y]) => get(x, y) === 'wall')); zone('lighthouse', 'The glasshouse', 0, 0, 17, 17); finish(8, 13);

for (const s of SPOTS) if (!world.spots[s]) throw new Error('no spot ' + s);
