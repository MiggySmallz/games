// The way in to all the scenery art. Paints each picture the first time it's asked for and keeps it.
import { GID, PROPS, PLACED } from '../data/places.js';
import { CROPS } from '../data/plants.js';
import { makeCanvas } from './canvas.js';
import { Pix, C, h2, bayer, mix, pack, rgb, PAL, INK } from './scene-kit.js';
import { building, isBuilding } from './scene-build.js';
import { paintProp, paintPlaced, animated } from './scene-props.js';
import { paintCrop, paintDead, CROP_OX, CROP_OY, CROP_FRAMES } from './scene-crops.js';
import { paintChunk, seaFrame, soilPix, CHUNK, SEA_N, SEA_SIZE } from './scene-ground.js';
export { CHUNK, SEA_N, SEA_SIZE, CROP_OX, CROP_OY, CROP_FRAMES, animated };

const cache = new Map(), T = 16;
const keep = (k, make) => { let v = cache.get(k); if (!v) cache.set(k, (v = make())); return v; };
const empty = (p) => { for (const v of p.d) if (v) return false; return true; };
// c: the picture. l: what glows in it after dark, or null. ox, oy: the pixel that sits on the bottom left of the footprint.
// cover: how solid the picture is in each 4 by 4 square, 0 or 1, so we can tell what it really hides.
const coarse = (p) => { const w = Math.ceil(p.w / 4), m = new Uint8Array(w * Math.ceil(p.h / 4)), n = new Uint8Array(m.length); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x] >>> 24 > 128) { const k = (y >> 2) * w + (x >> 2); if (++n[k] === 8) m[k] = 1; } return m; };
const baked = (r) => ({ cover: coarse(r.p), c: r.p.canvas(), l: empty(r.l) ? null : r.l.canvas(), ox: r.ox, oy: r.oy, w: r.p.w, h: r.p.h, smoke: r.smoke });

// How much of a small box is behind this picture, 0 to 1. x, y: the box's top left, from the picture's own top left
export function covered(q, x, y, w, h) { const W = Math.ceil(q.w / 4), H = Math.ceil(q.h / 4); let n = 0, all = 0; for (let j = Math.floor(y / 4); j <= (y + h - 1) >> 2; j++) for (let i = Math.floor(x / 4); i <= (x + w - 1) >> 2; i++) { all++; if (i >= 0 && j >= 0 && i < W && j < H) n += q.cover[j * W + i]; } return n / all; }

const SEASONAL = new Set(['tree', 'pine', 'bush', 'bigbush', 'rock', 'bigrock', 'fence', 'wall', 'gravestone', 'flowerbed']), SWAYS = { tree: 1.4, pine: 1.2, bush: 0.8, bigbush: 0.8 };
export const isSwaying = (t) => !!SWAYS[t];
// Fixed things. f is the frame: for swaying plants 0, 1, 2, 3 leans none, right, none, left.
export function propSprite(type, v = 0, hue = 0, season = 'summer', f = 0, near = null) {
  if (isBuilding(type)) return keep('b' + type + hue, () => baked(building(type, v, hue)));
  const sway = SWAYS[type]; if (sway && !(f & 1)) f = 0; if (!sway && !animated[type]) f = 0;
  const k = near ? near.k : 0;
  const store = type + '|' + (type === 'beachhut' ? hue : v % 12) + '|' + (SEASONAL.has(type) ? season : '') + '|' + f + '|' + k;
  return keep(store, () => {
    const r = paintProp(type, { v: v % 12, hue, season, f: sway ? 0 : f, n: near || undefined, tx: near?.tx, ty: near?.ty });
    if (sway && f) { const top = type === 'tree' || type === 'pine' ? r.oy - 14 : r.oy - 3, tall = top; r.p = r.p.lean((y) => (y < top ? ((f === 1 ? 1 : -1) * sway * (top - y)) / tall : 0)); }
    return baked(r);
  });
}
export const placedSprite = (type, season, f = 0, on = false, near = null) => keep('+' + type + (type === 'hedge' ? season : '') + (on ? f : '') + (near ? near.k : ''), () => baked(paintPlaced(type, { season, f, on, n: near || undefined, tx: near?.tx, ty: near?.ty })));
export const cropSprite = (id, stage, f = 0, dead = false) => (dead ? keep('dead' + !!CROPS[id]?.tall, () => baked({ ...paintDead(CROPS[id]?.tall), ox: CROP_OX, oy: CROP_OY })) : keep('c' + id + stage + (stage > 0 ? f : 0), () => baked({ ...paintCrop(id, stage, f), ox: CROP_OX, oy: CROP_OY })));

// ---- Dug soil. n: which neighbours are dug too (1 up, 2 right, 4 down, 8 left), so edges round off
export const soilSprite = (wet, n, v) => keep('s' + (wet ? 'w' : 'd') + n + '.' + v, () => {
  const p = new Pix(T, T), U = n & 1, R = n & 2, D = n & 4, L = n & 8, out = (x, y) => { const a = L ? -9 : x - (h2(y, 1, v) < 0.4 ? 1 : 0), b = R ? 99 : 15 - x - (h2(y, 2, v) < 0.4 ? 1 : 0), c = U ? 99 : y - (h2(x, 3, v) < 0.4 ? 1 : 0), d = D ? 99 : 15 - y - (h2(x, 4, v) < 0.4 ? 1 : 0), l = L ? 99 : a; const m = Math.min(l, b, c, d), corner = Math.min(l + c, l + d, b + c, b + d); return m < 1 || corner < 4 ? 0 : m < 2 || corner < 5 ? 1 : 2; };
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const e = out(x, y); if (!e) continue; p.p(x, y, e === 1 ? (wet ? '#2a1b28' : y > 8 ? '#6b4a40' : '#4a2f35') : soilPix(x + v * 16, y + v * 5, wet)); }
  return p.canvas();
});
export const wetBed = (v) => keep('wb' + v, () => { const p = new Pix(T, T); p.f(0, 0, T, T, (i, j) => soilPix(i + v * 16, j + v * 5, true)); return p.canvas(); });
export const fertSprite = (n, v) => keep('f' + n + v, () => { const p = new Pix(T, T); for (let i = 0; i < 9; i++) { const x = 2 + h2(i, v, 61) * 12, y = 2 + h2(i, v, 62) * 12; p.p(x, y, n > 1 ? '#f3efe0' : '#8fae52').p(x + 1, y, n > 1 ? '#c9c4bd' : '#5f7a3c'); } return p.canvas(); });

export const sea = (f, storm) => keep('sea' + f + !!storm, () => seaFrame(f, storm));

// ---- Working out a map once: what each thing looks like, where it sorts, and the shadow it casts
const RUNS = { fence: ['fence', 'gate'], wall: ['wall', 'gate'], gate: ['fence', 'wall'] };
export function prepare(map) {
  const recs = [], at = (x, y) => (x < 0 || y < 0 || x >= map.w || y >= map.h ? null : map.props[map.at ? map.at[y * map.w + x] : -1]?.type);
  map.props.forEach((q, i) => {
    const d = PROPS[q.type], v = q.v || 0, hue = q.hue ?? v; let near = null;
    if (RUNS[q.type]) { const j = RUNS[q.type], is = (x, y) => j.includes(at(x, y)); near = { l: is(q.x - 1, q.y), r: is(q.x + 1, q.y), u: is(q.x, q.y - 1), d: is(q.x, q.y + 1), rail: map.ground[q.y * map.w + q.x] === GID.planks, tx: q.type === 'wall' ? q.x & 7 : 0, ty: q.type === 'wall' ? q.y & 3 : 0 }; near.k = (near.l ? 1 : 0) + (near.r ? 2 : 0) + (near.u ? 4 : 0) + (near.d ? 8 : 0) + (near.rail ? 16 : 0) + near.tx * 32 + near.ty * 256; }
    recs.push({ i, type: q.type, v, hue, near, x: q.x, y: q.y, w: d.w, h: d.h, up: d.up || 0, base: (q.y + d.h) * T, k: (q.y + d.h) * T - (d.solid === false ? (q.type === 'bunting' ? -1 : 15) : 0.5), light: d.light || 0, build: isBuilding(q.type), hide: !!d.hide, fade: 1, phase: h2(q.x, q.y, 77), flat: ['window', 'trapdoor', 'lantern', 'growlamp'].includes(q.type) });
  });
  return recs;
}
// Shadows fall to the right and a little down. They are painted into the ground, so they cost nothing later.
const NOSHADE = new Set(['window', 'trapdoor', 'lantern', 'growlamp', 'bunting', 'stairs', 'boat']);
function shade(p, recs, X0, Y0, indoors) {
  const m = new Uint8Array(p.w * p.h), set = (x, y) => { x = Math.floor(x) - X0; y = Math.floor(y) - Y0; if (x >= 0 && y >= 0 && x < p.w && y < p.h) m[y * p.w + x] = 1; };
  const oval = (cx, cy, rx, ry) => { if (cx + rx < X0 || cy + ry < Y0 || cx - rx > X0 + p.w || cy - ry > Y0 + p.h) return; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) set(x, y); };
  for (const r of recs) {
    if (NOSHADE.has(r.type)) continue; const x = r.x * T, y = r.base, w = r.w * T;
    if (x > X0 + p.w + 40 || x + w + 40 < X0 || y - r.h * T - 40 > Y0 + p.h || y + 20 < Y0) continue;
    if (r.build && r.type !== 'stand' && r.type !== 'chipvan') { const s = 8 + r.up * 2; for (let j = -r.h * T + 6; j < 5; j++) for (let i = 0; i < Math.min(s, (j + r.h * T - 6) * 0.8); i++) if (j < 5 - i * 0.3) set(x + w - 2 + i, y + j); for (let j = -2; j < 5; j++) for (let i = 2; i < w; i++) set(x + i + j * 0.5, y + j); }
    else if (r.type === 'tree') oval(x + 11, y - 1, 15, 6); else if (r.type === 'pine') oval(x + 10, y - 1, 12, 5); else if (r.type === 'fence' || r.type === 'gate') { oval(x + 9, y - 1, 5, 2); if (r.near.l) for (let i = 0; i < 9; i++) set(x + i, y - 1); if (r.near.r) for (let i = 7; i < 16; i++) set(x + i, y - 1); } else if (r.type === 'wall') { for (let j = -1; j < 3; j++) for (let i = 0; i < 16; i++) set(x + i + 1, y + j); if (!r.near.r) for (let j = -14; j < 3; j++) for (let i = 0; i < 4; i++) set(x + 15 + i, y + j); }
    else if (r.type === 'lamppost' || r.type === 'signpost' || r.type === 'parasol') oval(x + 11, y - 1, r.type === 'parasol' ? 12 : 6, r.type === 'parasol' ? 4 : 2.5); else oval(x + w / 2 + 2, y - 1, w / 2 + 1.5, Math.min(6, 2 + r.w));
  }
  const t = indoors ? 0.3 : 0.27; for (let i = 0; i < m.length; i++) if (m[i]) { const v = p.d[i]; if (v >>> 24 !== 255) { if (v >>> 24 === 0) p.d[i] = pack(24, 30, 66, 70); continue; } const c = rgb(v); p.d[i] = pack(c[0] * (1 - t) + 42 * t, c[1] * (1 - t) + 34 * t, c[2] * (1 - t) + 84 * t); }
}
export function groundChunk(map, recs, cx, cy, season) {
  const r = paintChunk(map, cx, cy, season); shade(r.p, recs, cx * CHUNK * T, cy * CHUNK * T, map.indoors); return { c: r.p.canvas(), sea: r.sea, foam: r.foam, frames: [] };
}

// ---- Light. Pools fall off in a few flat steps with dithered edges, so they look painted
export const glow = (r, color) => keep('g' + r + color, () => { const p = new Pix(r * 2, r * 2), [a, b, c] = rgb(C(color)); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x + 0.5 - r, (y + 0.5 - r) * 1.12) / r; if (d >= 1) continue; const s = Math.floor((1 - d) ** 1.35 * 8 + bayer(x, y) * 0.9) / 8; if (s > 0) { const q = Math.min(1, s * 1.15); p.d[y * p.w + x] = pack(a * q, b * q, c * q); } } return p.canvas(); });
export const hole = (r) => keep('h' + r, () => { const p = new Pix(r * 2, r * 2); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r; if (d < 1) p.d[y * p.w + x] = pack(0, 0, 0, Math.min(255, Math.floor((1 - d) * 1.5 * 6 + bayer(x, y)) * 42)); } return p.canvas(); });

// ---- Small things drawn by themselves
const icon = (rows, key, line = true) => { const p = new Pix(rows[0].length + 2, rows.length + 2); p.art(1, 1, rows, key); if (line) p.outline(); return p.canvas(); };
const FORAGE = {
  shell: [['  ppp  ', ' pwpwp ', 'pwpwpwp', 'dpdpdpd', ' dpdpd ', '  ddd  '], { p: '#ffc9c4', w: '#fff8e3', d: '#ee92a8' }], driftwood: [['      l  ', ' l   ll  ', 'lmmmlmmml', 'dmmmmmmdd', ' dd ddd  '], { l: '#dcc9a8', m: '#b59a7c', d: '#7f6658' }],
  mushroom: [['  rrr  ', ' rwrrr ', 'rrrrwrd', 'rdddddd', '  ccs  ', '  ccs  '], { r: '#c9764f', w: '#fff0d8', d: '#8f4a3c', c: '#fff0d8', s: '#cfb79a' }], seaglass: [['  aa  ', ' abba ', 'abwbbc', 'bbbbbc', ' bbcc '], { a: '#c8f2dc', b: '#6fc7a8', w: '#ffffff', c: '#3b8f86' }],
};
export const forageSprite = (item) => keep('fo' + item, () => icon(...(FORAGE[item] || FORAGE.shell)));
// Gulls: standing (0, 1 pecking) and flying (2, 3, 4)
const GULL = [['    ww  ', '   wkwyy', ' ggwww  ', 'dggwww  ', '  www   ', '   o o  '], ['        ', ' ggwww  ', 'dggwwww ', '  wwwkw ', '   o oyy', '        '], ['d       d', 'gg     gg', ' ggg ggg ', '   www   ', '   wkw   ', '    y    '], ['         ', '         ', 'dgggwgggd', '   www   ', '   wkw   ', '    y    '], ['         ', '   www   ', '  gwwwg  ', ' gg   gg ', 'dg     gd', '         ']];
export const gull = (f) => keep('gull' + f, () => icon(GULL[f], { w: '#ffffff', g: '#b4bccb', d: '#4a4a5e', y: '#f5a83c', o: '#e08a3a', k: '#2a2233' }));
export const butterfly = (f, v) => keep('bf' + f + v, () => icon(f ? [' c c ', ' ckc ', '  k  '] : ['cc cc', 'cckcc', ' cCc '], { c: ['#fff8e3', '#ffd95c', '#ee92a8', '#96c9e3'][v], C: '#c9a0a0', k: INK }, false));
export const mark = (ch) => keep('m' + ch, () => icon(ch === '!' ? ['rr', 'rr', 'rr', 'rr', '  ', 'rr'] : [' yyy ', 'yy yy', '   yy', '  yy ', '     ', '  yy '], { r: '#ff5a4d', y: '#ffd95c' }));
export const arrow = (d) => keep('ar' + d, () => { const down = ['  yyy  ', '  yyy  ', '  yyy  ', 'yyyyyyy', ' ooooo ', '  ooo  ', '   o   '], n = 7, rows = d === 'down' ? down : d === 'up' ? [...down].reverse() : Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => down[d === 'right' ? x : n - 1 - x][y]).join('')); return icon(rows, { y: '#ffe98a', o: '#f5be45' }); });
export const parcel = () => keep('parcel', () => icon(['   ss   ', '  s  s  ', ' bbbbbb ', 'bbbllbbb', 'bbbllbbd', 'bbbbbbbd', ' bbbbdd '], { s: '#fff8e3', b: '#c98a50', l: '#ffe98a', d: '#8f5a3c' }));
export const bracket = () => keep('br', () => { const p = new Pix(20, 20); for (const [x, y, a, b] of [[1, 1, 1, 1], [18, 1, -1, 1], [1, 18, 1, -1], [18, 18, -1, -1]]) for (let i = 0; i < 5; i++) p.p(x + a * i, y, '#fff8e3').p(x, y + b * i, '#fff8e3'); for (const [x, y, a, b] of [[1, 1, 1, 1], [18, 1, -1, 1], [1, 18, 1, -1], [18, 18, -1, -1]]) for (let i = 1; i < 5; i++) p.p(x + a * i, y + b, '#2a223388').p(x + a, y + b * i, '#2a223388'); return p.canvas(); });
export const blob = (w, h) => keep('bl' + w + '.' + h, () => { const p = new Pix(w, h); p.el(w / 2, h / 2, w / 2, h / 2, '#2a225044'); return p.canvas(); });
// Drifting fog and falling rain, as squares that repeat
export const WX = 256;
export const fogTile = (v) => keep('fog' + v, () => { const p = new Pix(WX, WX), q = (Math.PI * 2) / WX; for (let y = 0; y < WX; y++) for (let x = 0; x < WX; x++) { const s = (k, j, o) => Math.sin(q * (k * x + j * y) + o + v * 2), n = (s(1, 2, 0) + s(2, -3, 1) * 0.8 + s(-3, 5, 2) * 0.6 + s(5, 8, 4) * 0.4 + s(-7, 11, 0.5) * 0.3 + s(9, -14, 3) * 0.22) / 3.3 * 0.5 + 0.5, k = Math.floor(n * 6 + bayer(x, y) * 0.8); if (k > 1) p.d[y * WX + x] = pack(222, 230, 236, Math.min(5, k - 1) * 19); } return p.canvas(); });
export const rainTile = (v) => keep('rain' + v, () => { const p = new Pix(128, 128); for (let i = 0; i < (v ? 70 : 42); i++) { const x = h2(i, v, 1) * 128, y = h2(i, v, 2) * 128, n = 5 + h2(i, v, 3) * 5, a = h2(i, v, 4) < 0.5 ? 'aa' : '66'; for (let j = 0; j < n; j++) p.p((x - j * 0.35 + 128) % 128, (y + j) % 128, '#d3e6ee' + a); } return p.canvas(); });
export { PLACED, mix, h2, makeCanvas, PAL, INK };
