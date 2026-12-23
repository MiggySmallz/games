// The ground, painted in big squares once and kept. Types bleed into each other along wobbly edges.
import { GID } from '../data/places.js';
import { Pix, C, h2, vn, bayer, mix, rgb, pack, PAL, INK } from './scene-kit.js';

export const CHUNK = 8, T = 16, CP = CHUNK * T;
const { void: VOID, grass: GRASS, path: PATH, cobble: COB, sand: SAND, wetsand: WET, sea: SEA, deep: DEEP, planks: PLANK, farm: FARM, woodfloor: WOOD, stonefloor: STONE, bed: BED, wall: WALL, tarmac: TAR, rockface: ROCK, flowers: FLOW, rug: RUG } = GID;
const SOFT = new Uint8Array(32); for (const k of [GRASS, PATH, COB, SAND, WET, SEA, DEEP, FARM, FLOW, ROCK]) SOFT[k] = 1;
const WATER = (k) => k === SEA || k === DEEP, GREEN = (k) => k === GRASS || k === FLOW;

// One wrapping noise picture, looked up everywhere: far cheaper than working noise out per pixel.
const NS = 256, N = new Float32Array(NS * NS), hw = (x, y, m, s) => h2(((x % m) + m) % m, ((y % m) + m) % m, s);
const wrapN = (x, y, m, s) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hw(i, j, m, s), b = hw(i + 1, j, m, s), c = hw(i, j + 1, m, s), d = hw(i + 1, j + 1, m, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) N[y * NS + x] = wrapN(x / 32, y / 32, 8, 1) * 0.5 + wrapN(x / 16, y / 16, 16, 2) * 0.27 + wrapN(x / 8, y / 8, 32, 3) * 0.15 + wrapN(x / 4, y / 4, 64, 4) * 0.08;
const nz = (x, y) => N[(y & 255) * NS + (x & 255)];
const far = (x, y) => nz(x, y) * 0.6 + nz((x * 0.37 + 91) | 0, (y * 0.37 + 47) | 0) * 0.4;

// Grass and its plants through the year, dark to light
export const GRASSES = {
  spring: ['#3a6a52', '#518a55', '#70a85d', '#86b768', '#abcd7c'], summer: ['#35694a', '#4b8a4b', '#6fa751', '#84b558', '#abc968'],
  autumn: ['#55603f', '#7a7c45', '#9c9a51', '#aea85a', '#cabf70'], winter: ['#6c8a94', '#93adb0', '#c3d3d0', '#d5e1dc', '#eef4ee'],
};
const BLOOMS = { spring: ['#fff8e3', '#ffe98a', '#ee92a8', '#cfa8dc'], summer: ['#fff8e3', '#f5be45', '#d9534f', '#96c9e3'], autumn: ['#d98b32', '#c95f3f', '#e6c15a', '#a8324a'], winter: ['#ffffff', '#eef7fa', '#ffffff', '#dfecef'] };
// What the inside of each building is papered with
const ROOMS = {
  house: { face: ['#7a5a62', '#b98d7c', '#d9b594', '#e9cda9'], stripe: '#d3a98c', top: '#3a2c40', edge: '#6b4a4c', floor: PAL.wood },
  cellar: { face: ['#3c3448', '#5c4f5e', '#776672', '#927f84'], brick: true, top: '#1f1826', edge: '#4a3d50', floor: PAL.wood },
  boathouse: { face: ['#3f3a4c', '#5d6268', '#7c8683', '#9aa79b'], board: true, top: '#242231', edge: '#4d4b5a', floor: ['#3d3343', '#5f4f50', '#7d6a62', '#978475', '#b5a48e'] },
  lighthouse: { face: ['#8b8597', '#bdb8b8', '#dcd7ca', '#f3efe0'], stone: true, top: '#33304a', edge: '#77718a', floor: PAL.wood },
};

const at = (m, x, y) => m.ground[(y < 0 ? 0 : y >= m.h ? m.h - 1 : y) * m.w + (x < 0 ? 0 : x >= m.w ? m.w - 1 : x)];
// Which type each pixel really belongs to. Tiles vote by nearness, which rounds corners, and the vote is wobbled with noise.
function classes(m, ox, oy, S) {
  const K = new Uint8Array(S * S), x0 = ox >> 4, y0 = oy >> 4, x1 = (ox + S) >> 4, y1 = (oy + S) >> 4, vote = new Float32Array(32);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const k = at(m, tx, ty), ax = Math.max(0, tx * T - ox), bx = Math.min(S, tx * T + T - ox), ay = Math.max(0, ty * T - oy), by = Math.min(S, ty * T + T - oy);
    let same = true; if (SOFT[k]) for (let j = -1; j <= 1 && same; j++) for (let i = -1; i <= 1; i++) if (at(m, tx + i, ty + j) !== k) { same = false; break; }
    if (same) { for (let y = ay; y < by; y++) K.fill(k, y * S + ax, y * S + bx); continue; }
    const wave = k === SAND || k === WET || WATER(k) ? 16 : 10;
    for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) {
      const px = x + ox, py = y + oy, fx = (px + (nz(px * 2 + 31, py * 2 + 7) - 0.5) * wave + (h2(px >> 1, py >> 1, 5) - 0.5) * 1.4) / T - 0.5, fy = (py + (nz(px * 2 + 140, py * 2 + 99) - 0.5) * wave + (h2(px >> 1, py >> 1, 6) - 0.5) * 1.4) / T - 0.5;
      const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, a = at(m, i, j), b = at(m, i + 1, j), c = at(m, i, j + 1), d = at(m, i + 1, j + 1);
      let best = k; if (a === b && b === c && c === d) best = SOFT[a] ? a : k;
      else { vote[a] = vote[b] = vote[c] = vote[d] = 0; vote[a] += (1 - u) * (1 - v); vote[b] += u * (1 - v); vote[c] += (1 - u) * v; vote[d] += u * v; let t = -1; if (SOFT[a] && vote[a] > t) { t = vote[a]; best = a; } if (SOFT[b] && vote[b] > t) { t = vote[b]; best = b; } if (SOFT[c] && vote[c] > t) { t = vote[c]; best = c; } if (SOFT[d] && vote[d] > t) best = d; }
      K[y * S + x] = best;
    }
  }
  return K;
}
// cobbles belong whole to one side or the other
const cobCell = (px, py) => { const r = Math.floor(py / 6), o = (r & 1) * 4, c = Math.floor((px + o) / 8); return [c * 8 - o + 4, r * 6 + 3, c, r]; };

export function paintChunk(map, cx, cy, season) {
  const M = 14, S = CP + M * 2, ox = cx * CP - M, oy = cy * CP - M, K = classes(map, ox, oy, S), G = GRASSES[season].map(C), W = Math.min(CP, map.w * T - cx * CP), H = Math.min(CP, map.h * T - cy * CP);
  // square up the cobbles, and let grass hang over the edge of anything lower
  const k0 = K.slice();
  for (let y = 2; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, k = k0[i];
    if (SOFT[k] && !WATER(k)) { const [a, b] = cobCell(x + ox, y + oy), ax = a - ox, ay = b - oy; if (ax >= 0 && ay >= 0 && ax < S && ay < S) { const kc = k0[ay * S + ax]; if (kc === COB) K[i] = COB; else if (k === COB) K[i] = kc; } }
    if ((K[i] === PATH || K[i] === SAND || K[i] === FARM) && !GREEN(k)) { const d = 1 + ((h2(x + ox, 0, 8 + ((y + oy) >> 4)) * 3) | 0); if (y >= d && GREEN(k0[(y - d) * S + x])) K[i] = GRASS; }
  }
  const p = new Pix(W, H), kk = (x, y) => K[(y + M) * S + x + M], room = ROOMS[map.id] || ROOMS.house;
  let wet = false, shore = false;
  const D = new Float32Array(S * S).fill(99); // how far into the water, or (below zero) up the beach
  for (let i = 0; i < K.length; i++) if (WATER(K[i])) wet = true; else if (SOFT[K[i]] && K[i] !== COB) D[i] = 0; // no surf against walls and piers
  if (wet) { const st = (i, j, c) => { if (D[j] + c < D[i]) D[i] = D[j] + c; }; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; st(i, i - 1, 1); st(i, i - S, 1); st(i, i - S - 1, 1.4); st(i, i - S + 1, 1.4); } for (let y = S - 2; y > 0; y--) for (let x = S - 2; x > 0; x--) { const i = y * S + x; st(i, i + 1, 1); st(i, i + S, 1); st(i, i + S + 1, 1.4); st(i, i + S - 1, 1.4); } }

  const grassC = (X, Y) => { const n = far(X, Y) + (bayer(X, Y) - 0.5) * 0.05; return n < 0.4 ? gDark : n > 0.61 ? gLite : gMid; };
  const g5 = GRASSES[season], gMid = C(mix(g5[2], g5[3], 0.45)), gDark = C(mix(g5[2], g5[1], 0.22)), gLite = C(mix(g5[3], g5[4], 0.22)), gEdge = C(g5[1]), gTip = C(mix(g5[3], g5[4], 0.6));
  const snow = season === 'winter';
  const PA = (snow ? ['#8d8088', '#ab9f9f', '#c2b8b0', '#d2cabf', '#e4dfd3'] : ['#97735a', '#b99370', '#cdaa82', '#d8b98f', '#e6cda5']).map(C);
  const FA = (snow ? ['#7d7078', '#988b8c', '#aca09b'] : season === 'autumn' ? ['#79583f', '#96724e', '#a98659'] : ['#7d6143', '#987b52', '#aa8f5e']).map(C);
  const SA = ['#c9a878', '#dcc08c', '#e9d3a0', '#f1dfb0', '#f8ecc8'].map(C), WS = ['#9a7d66', '#b3936f', '#c2a47b', '#d2b88f', '#e3d3b4'].map(C);
  const CO = (snow ? ['#7b7a88', '#9a9aa2', '#b0b0b3', '#c3c4c2', '#dcded8'] : ['#7d7276', '#9c8f8a', '#b1a497', '#c0b4a3', '#d3c8b2']).map(C);
  const TA = ['#5d5b6d', '#6c6a7a', '#787683', '#858390'].map(C), RK = ['#4a4358', '#665c69', '#83766f', '#a29482', '#c0b397'].map(C), PL = ['#5a4048', '#84635a', '#a3806c', '#b8967c', '#ccb094'].map(C);

  const R = room.floor, WF = [mix(R[2], R[3], 0.25), mix(R[2], R[3], 0.45), mix(R[2], R[3], 0.62), mix(R[1], R[2], 0.4), mix(R[3], R[4], 0.15), mix(R[2], R[3], 0.15)].map(C), ST = (map.id === 'cellar' ? ['#3b3444', '#514857', '#5f5563', '#6d626d'] : ['#6b6678', '#8d8890', '#a19b9b', '#b3ada8']).map(C), farmGreen = C(snow ? '#c0c9c4' : mix(g5[2], '#a98f58', 0.5));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + cx * CP, Y = y + cy * CP, k = kk(x, y); let c = 0;
    if (GREEN(k)) {
      c = grassC(X, Y);
      const b = kk(x, y + 1), a = kk(x, y - 1);
      if (!GREEN(b) && b !== WALL) c = gEdge; else if (!GREEN(kk(x, y + 2)) && kk(x, y + 2) !== WALL) c = gDark; else if (!GREEN(a) || !GREEN(kk(x - 1, y))) c = gTip;
    } else if (k === PATH) {
      const n = far(X + 60, Y + 20) + (bayer(X, Y) - 0.5) * 0.06; c = PA[n < 0.4 ? 2 : n > 0.62 ? 4 : 3];
      if (h2(X >> 1, Y, 11) < 0.012) c = PA[1]; else if (h2(X, Y, 12) < 0.01) c = PA[4];
      if (GREEN(kk(x, y - 1)) || GREEN(kk(x, y - 2))) c = PA[1]; else if (GREEN(kk(x - 1, y)) || GREEN(kk(x + 1, y))) c = PA[2];
    } else if (k === FARM) {
      const n = far(X + 13, Y + 77) + (bayer(X, Y) - 0.5) * 0.08; c = n < 0.42 ? FA[1] : n > 0.6 ? farmGreen : FA[2];
      if (h2(X >> 1, Y, 14) < 0.02) c = FA[0]; if (GREEN(kk(x, y - 1))) c = FA[0];
    } else if (k === SAND) {
      const n = far(X + 5, Y + 160), rip = Math.sin(Y * 0.62 + nz(X, Y * 2) * 13); c = SA[n < 0.42 ? 2 : 3];
      if (rip > 0.94 && n < 0.56) c = SA[2]; if (rip < -0.965 && n > 0.45) c = SA[4]; if (h2(X, Y, 15) < 0.006) c = SA[1];
      if (GREEN(kk(x, y - 1)) || GREEN(kk(x, y - 2))) c = SA[0];
      if (snow && n > 0.5 && bayer(X, Y) < (n - 0.5) * 3) c = C('#f2f1e6');
    } else if (k === WET) {
      const n = far(X, Y + 160) + (bayer(X, Y) - 0.5) * 0.1, s = Math.sin(Y * 0.5 + nz(X, Y) * 9); c = WS[n < 0.45 ? 1 : 2]; if (s > 0.93) c = WS[3];
      if (kk(x, y - 1) === SAND) c = WS[2]; if (h2(X, Y, 16) < 0.004) c = WS[4];
    } else if (WATER(k)) {
      shore = true; const d = D[(y + M) * S + x + M] + (nz(X * 3, Y * 3) - 0.5) * 6, b = bayer(X, Y);
      // see-through tints: the moving water shows from underneath
      if (k === DEEP) c = b < 0.5 ? pack(31, 58, 95, 120) : pack(31, 58, 95, 96); else if (d < 3) c = pack(190, 226, 205, 190); else if (d < 6 + b * 2) c = pack(150, 210, 196, 140); else if (d < 11 + b * 3) c = pack(110, 184, 184, 84); else c = 0;
      if (k === SEA && kk(x, y + 5) === DEEP && b < 0.5) c = pack(31, 58, 95, 70);
    } else if (k === COB) {
      const [ax, ay, ci, ri] = cobCell(X, Y), u = X - ax, v = Y - ay, t = h2(ci, ri, 21), n = far(X, Y);
      if (u === -4 || v === -3 || ((u === 3 || u === -3) && (v === 2 || v === -2) && t < 0.6)) c = n > 0.6 && !snow && h2(X, Y, 3) < 0.3 ? gDark : CO[1]; else { c = CO[t < 0.2 ? 2 : t > 0.86 ? 4 : 3]; if (n < 0.42 && c === CO[4]) c = CO[3]; if (v === 2) c = t < 0.2 ? CO[1] : CO[2]; }
      if (GREEN(kk(x, y - 1))) c = CO[0];
    } else if (k === TAR) {
      const n = far(X, Y); c = TA[n < 0.42 ? 1 : 2]; if (h2(X, Y, 23) < 0.03) c = TA[3]; else if (h2(X, Y, 24) < 0.03) c = TA[1]; if (Math.abs(nz(X, Y) - 0.5) < 0.004 && n > 0.5) c = TA[0];
      const e = (i, j) => { const q = kk(x + i, y + j); return q !== TAR && q !== PLANK && q !== VOID; };
      if (e(0, -3) || e(0, 3) || e(-3, 0) || e(3, 0)) { c = CO[4]; if ((e(0, -3) || e(0, 3) ? X : Y) % 14 === 0) c = CO[2]; if (e(0, 1)) c = CO[1]; } else if (e(0, -4) || e(-4, 0)) c = TA[0];
    } else if (k === PLANK) {
      const row = Math.floor(Y / 5), v = Y - row * 5, sh = Math.floor(h2(row, 0, 31) * 40), u = (X + sh) % 40, id = Math.floor((X + sh) / 40), t = h2(row, id, 32);
      c = PL[t < 0.22 ? 2 : t > 0.8 ? 4 : 3]; if (v === 4) c = PL[1]; else if (u === 0) c = PL[1]; else if (v === 0) c = t > 0.8 ? PL[4] : t < 0.22 ? PL[3] : C('#c2a287'); else if (h2(X >> 3, Y, 33) < 0.12) c = PL[2]; if ((u === 2 || u === 38) && v === 2) c = PL[0];
      if (snow && nz(X, Y) > 0.58 && v < 4) c = C('#e6e8e2');
    } else if (k === WOOD) {
      const row = Math.floor(Y / 8), v = Y & 7, sh = Math.floor(h2(row, 1, 41) * 48), u = (X + sh) % 48, t = h2(row, Math.floor((X + sh) / 48), 42);
      c = WF[t < 0.3 ? 0 : t > 0.75 ? 2 : 1]; if (v === 7 || u === 0) c = WF[3]; else if (v === 0) c = WF[4]; else if (h2(X >> 3, Y, 43) < 0.1) c = WF[5];
    } else if (k === STONE) {
      const r = Y >> 4, o = (r & 1) * 8, cI = Math.floor((X + o) / 16), u = (X + o) & 15, v = Y & 15, t = h2(cI, r, 51);
      c = ST[t < 0.35 ? 1 : 2]; if (u === 15 || v === 15) c = ST[0]; else if (u === 0 || v === 0) c = ST[t < 0.35 ? 2 : 3]; else if (nz(X * 2, Y * 2) > 0.62) c = ST[1];
    } else if (k === RUG && map.indoors && Y >= map.h * T - T) { // the way out: a doormat with daylight coming under the door
      const v = Y & 15, u = X & 15; c = v > 13 ? C('#fff0c4') : v === 13 ? C('#d9a86a') : v < 2 ? C('#3a2c40') : v > 4 && v < 12 && u > 1 && u < 14 ? C(v === 5 || v === 11 || u === 2 || u === 13 ? '#6b4a3c' : (X + Y) & 1 ? '#b08a5c' : '#9c764c') : WF[1];
    } else if (k === RUG) {
      const e = (n) => kk(x - n, y) !== RUG || kk(x + n, y) !== RUG || kk(x, y - n) !== RUG || kk(x, y + n) !== RUG;
      c = e(1) ? C('#6b2340') : e(3) ? C('#e6b96a') : e(5) ? C('#8a3148') : (((X >> 1) + (Y >> 1)) % 6 === 0 || ((X >> 1) - (Y >> 1) + 600) % 6 === 0) ? C('#c05a55') : C('#ab4350'); if ((X + Y) & 1 && !e(5) && h2(X, Y, 61) < 0.2) c = C('#9c3a4b');
    } else if (k === BED) {
      const e = (n) => kk(x - n, y) !== BED || kk(x + n, y) !== BED || kk(x, y - n) !== BED || kk(x, y + n) !== BED;
      if (e(1)) c = C(kk(x, y + 1) !== BED ? '#43293a' : '#8a5540'); else if (e(2)) c = C('#bf8450'); else if (e(3)) c = C('#6b3f3c'); else c = soilPix(X, Y, false, 0);
    } else if (k === WALL) c = wallPix(map, room, X, Y);
    else if (k === ROCK) {
      const n = nz(X * 2, Y), ledge = (Y + ((nz(X * 2, 40) * 22) | 0)) % 13, q = nz(X * 3 + 9, Y * 2 + 5); c = RK[q < 0.42 ? 1 : q > 0.6 ? 3 : 2]; if (ledge === 0) c = RK[4]; else if (ledge === 1) c = RK[3]; else if (ledge === 12) c = RK[0]; else if (ledge > 9) c = RK[1]; if (Math.abs(n - 0.5) < 0.012) c = RK[0];
      if (GREEN(kk(x, y - 1)) || GREEN(kk(x, y - 2)) || GREEN(kk(x, y - 3))) c = RK[0]; if (!GREEN(kk(x, y + 1)) && kk(x, y + 1) !== ROCK) c = RK[0]; if (kk(x, y - 1) !== ROCK && !GREEN(kk(x, y - 1))) c = RK[4];
    } else c = C('#17131f');

    // Things standing above their neighbour cast a face or a shadow on it
    if (k === SAND || WATER(k) || k === WET) for (let d = 1; d <= 13; d++) { const u = kk(x, y - d); if (u === k || ((WATER(u) || u === SAND || u === WET) && u !== PLANK)) continue; if (u === PLANK) { const post = ((X + 3) % 32) < 5, z = d; if (z <= 4) c = PL[z === 1 ? 0 : z === 4 ? 0 : 1]; else if (post) c = (X + 3) % 32 === 0 ? PL[2] : (X + 3) % 32 === 4 ? PL[0] : PL[1]; else if (WATER(k)) c = pack(24, 40, 70, d < 9 ? 150 : 90); else if (d < 10) c = WS[0]; }
      else if (u === TAR || u === COB || u === STONE) { const hgt = WATER(k) ? 13 : 9; if (d <= hgt) { const r = (d / 4) | 0, uu = (X + (r & 1) * 5) % 11; c = d === 1 ? CO[4] : uu === 0 || d % 4 === 0 ? RK[1] : d > hgt - 2 ? RK[0] : RK[h2((X + (r & 1) * 5) / 11 | 0, r + (Y - d) * 9, 71) < 0.4 ? 2 : 3]; if (WATER(k) && d > 9) c = d === 13 ? C('#2b5a60') : C('#3c5a52'); } else if (d < hgt + 3 && !WATER(k)) c = SA[0]; }
      break; }
    p.d[y * W + x] = c;
  }
  sprinkle(p, map, cx * CP, cy * CP, kk, season, { G, gDark, gEdge, gTip, PA, SA });
  return { p, sea: shore, foam: shore ? foamer(K, D, S, M, W, H, cx * CP, cy * CP) : null };
}

function wallPix(map, room, X, Y) {
  const tx = X >> 4, ty = Y >> 4, below = at(map, tx, ty + 1), below2 = at(map, tx, ty + 2), open = (k) => k !== WALL && k !== VOID, v = Y & 15, u = X & 15;
  let f = -1; if (open(below) && ty + 1 < map.h) f = 16 + v; else if (below === WALL && open(below2) && ty + 2 < map.h) f = v; // two tiles of papered wall above the floor
  if (f < 0) { const L = open(at(map, tx - 1, ty)), R = open(at(map, tx + 1, ty)), U = open(at(map, tx, ty - 1)); return C((R && u > 13) || (L && u < 2) || (U && v < 2) ? room.edge : room.top); }
  const F = room.face; if (f < 3) return C(f === 2 ? INK : room.edge);
  if (f > 28) return C(f === 31 ? F[0] : f === 29 ? '#fff0d0' : mix(F[3], '#ffffff', 0.15));
  let c = F[2];
  if (room.brick || room.stone) { const bh = room.stone ? 7 : 5, bw = room.stone ? 14 : 10, r = Math.floor(Y / bh), a = X + (r & 1) * (bw >> 1), t = h2(Math.floor(a / bw), r, 81); c = Y % bh === 0 || a % bw === 0 ? (room.stone ? mix(F[1], F[2], 0.4) : F[0]) : t < 0.25 ? mix(F[1], F[2], 0.4) : t > 0.8 ? mix(F[2], F[3], 0.6) : F[2]; }
  else if (room.board) { c = X % 9 === 0 ? F[0] : X % 9 === 1 ? F[3] : h2(X, Y >> 3, 82) < 0.12 ? F[1] : F[2]; }
  else { c = X % 8 < 2 ? room.stripe : F[2]; if (X % 16 === 5 && (Y % 10) === 4) c = '#c97f74'; if (X % 16 === 13 && (Y % 10) === 9) c = '#c97f74'; if (f > 20) c = X % 12 === 0 ? F[1] : mix('#a9745a', '#bf8450', X % 12 === 1 ? 1 : 0.35); if (f === 20) c = '#6b3f3c'; if (f === 21) c = '#dfb074'; }
  return C(f < 6 ? mix(c, '#3a2c50', 0.4) : f < 8 ? mix(c, '#3a2c50', 0.18) : c);
}

const SO = [['#5a3a3a', '#70493f', '#835748', '#986a52'], ['#33222f', '#432c35', '#50353a', '#5e4040']].map((a) => a.map(C));
// Dug earth in ridges; w is wet
export function soilPix(X, Y, w) { const R = SO[w ? 1 : 0], v = (Y + (nz(X * 3, Y) > 0.55 ? 1 : 0)) % 5, r = h2(X >> 1, Y, 91); return r < 0.05 ? R[3] : r > 0.96 ? R[0] : v === 0 ? R[0] : v === 1 ? R[3] : v === 4 ? R[1] : R[2]; }

// The odd tuft, pebble, shell and fallen leaf. Sparse on purpose.
function sprinkle(p, map, X0, Y0, kk, season, o) {
  const { w, h } = p, { gDark, gEdge, gTip, PA, SA } = o, bl = BLOOMS[season].map(C), dk = C(GRASSES[season][1]);
  const near = (x, y, k, r = 3) => kk(x - r, y) === k && kk(x + r, y) === k && kk(x, y - r) === k && kk(x, y + r) === k;
  for (let gy = Math.floor(Y0 / 9) - 1; gy * 9 < Y0 + h; gy++) for (let gx = Math.floor(X0 / 9) - 1; gx * 9 < X0 + w; gx++) {
    const r = h2(gx, gy, 101), x = gx * 9 + ((h2(gx, gy, 102) * 7) | 0) - X0, y = gy * 9 + ((h2(gx, gy, 103) * 7) | 0) - Y0;
    if (x < 3 || y < 4 || x > w - 5 || y > h - 4) continue; const k = kk(x, y), patch = nz(x + X0 + 77, y + Y0 + 33);
    if (GREEN(k) && near(x, y, k)) {
      if (k === FLOW ? r < 0.62 : r < 0.035 && patch > 0.52) { const c = bl[(h2(gx >> 1, gy >> 1, 104) * 4) | 0]; if (h2(gx, gy, 105) < 0.6) { p.p(x, y - 2, c).p(x - 1, y - 1, c).p(x + 1, y - 1, c).p(x, y, c).p(x, y - 1, C(season === 'winter' ? '#b9d2da' : '#f5be45')).p(x, y + 1, gEdge).p(x + 1, y + 1, dk); } else p.p(x, y - 1, c).p(x + 1, y - 1, c).p(x, y, gEdge).p(x + 2, y + 1, c).p(x + 2, y + 2, gEdge); }
      else if (r < 0.2 + (patch > 0.55 ? 0.14 : 0)) { const c = r < 0.12 ? dk : gDark; p.p(x, y, c).p(x - 1, y - 1, c).p(x + 1, y - 1, c).p(x + 1, y - 2, gTip); if (r < 0.06) p.p(x + 2, y, c).p(x + 3, y - 1, c); }
      else if (r > 0.94 && season === 'autumn') { const c = bl[(r * 997 | 0) % 4]; p.p(x, y, c).p(x + 1, y, c).p(x + 1, y - 1, c); }
      else if (r > 0.985) { p.p(x, y, C('#a29c94')).p(x + 1, y, C('#8a8488')).p(x, y - 1, C('#c4beb0')).p(x + 1, y - 1, C('#a29c94')).p(x, y + 1, dk).p(x + 1, y + 1, dk); }
    } else if (k === PATH && r < 0.08 && near(x, y, k, 2)) p.p(x, y, PA[1]).p(x + 1, y, PA[1]).p(x, y - 1, PA[4]).p(x + 1, y - 1, PA[2]);
    else if (k === FARM && near(x, y, k, 2)) { if (r < 0.2) p.p(x, y, dk).p(x - 1, y - 1, C(GRASSES[season][2])).p(x + 1, y - 1, C(GRASSES[season][3])).p(x + 1, y - 2, gTip); else if (r > 0.95) p.p(x, y, C('#6b4f3f')).p(x + 1, y, C('#6b4f3f')).p(x, y - 1, C('#c4b08e')).p(x + 1, y - 1, C('#a58f72')); }
    else if (k === SAND && near(x, y, k, 4)) { if (r < 0.02) p.p(x, y, C('#ee92a8')).p(x + 1, y, C('#c75f8b')).p(x, y - 1, C('#ffc9c4')).p(x + 1, y - 1, C('#ee92a8')).p(x, y + 1, SA[0]).p(x + 1, y + 1, SA[0]); else if (r < 0.05) p.p(x, y, C('#fff8e3')).p(x + 1, y, C('#cfbfa2')).p(x, y + 1, SA[0]); else if (r > 0.985) p.r(x - 1, y, 3, 1, C('#5f6b4a')).p(x + 1, y - 1, C('#7f8a55')).p(x - 1, y + 1, C('#7f8a55')); }
    else if (k === WET && near(x, y, k, 2) && r < 0.05) p.p(x, y, C('#7d6a5c')).p(x + 1, y, C('#7d6a5c')).p(x, y - 1, C('#b9b0a0'));
  }
}

// One moment of the waves creeping up the beach
function foamer(K, D, S, M, W, H, X0, Y0) {
  const F1 = pack(255, 250, 232, 235), F2 = pack(214, 240, 226, 150), F3 = pack(140, 196, 190, 110), U = new Float32Array(S * S).fill(99);
  for (let i = 0; i < K.length; i++) if (WATER(K[i])) U[i] = 0;
  for (let y = 1; y < S; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; U[i] = Math.min(U[i], U[i - 1] + 1, U[i - S] + 1, U[i - S - 1] + 1.4, U[i - S + 1] + 1.4); }
  for (let y = S - 2; y >= 0; y--) for (let x = S - 2; x > 0; x--) { const i = y * S + x; U[i] = Math.min(U[i], U[i + 1] + 1, U[i + S] + 1, U[i + S + 1] + 1.4, U[i + S - 1] + 1.4); }
  return (f, n) => { const p = new Pix(W, H), a = (f / n) * Math.PI * 2; let any = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y + M) * S + x + M; if (D[i] > 22 || U[i] > 10) continue; const k = K[i], X = x + X0, Y = y + Y0, wob = (nz(X * 2, Y * 2 + 60) - 0.5) * 7, reach = 2.5 + Math.sin(a + nz(X, 9) * 5) * 3.2;
    if (k === WET || k === SAND) { const u = U[i] + wob * 0.5; if (u < reach) { p.d[y * W + x] = u > reach - 1.4 ? F1 : F3; any = true; } }
    else if (WATER(k)) { const d = D[i] + wob, r = 7 - Math.sin(a + nz(X, 9) * 5) * 3; if (D[i] < 1.5 && h2(X >> 1, Y, f) < 0.75) p.d[y * W + x] = F1; else if (Math.abs(d - r) < 0.7 && nz(X * 3 + f * 2, Y * 3) > 0.42) p.d[y * W + x] = F1; else if (d < r && d > r - 2.6 && bayer(X, Y) < 0.4) p.d[y * W + x] = F2; else if (Math.abs(d - r - 7) < 0.6 && nz(X * 2, Y * 2) > 0.54) p.d[y * W + x] = F2; if (d < 18) any = true; }
  }
  return any ? p.canvas() : null; };
}

// The open sea, a square that repeats both ways and loops in time
export const SEA_N = 12, SEA_SIZE = 128;
export function seaFrame(f, storm) {
  const p = new Pix(SEA_SIZE, SEA_SIZE), t = (f / SEA_N) * Math.PI * 2, q = (Math.PI * 2) / SEA_SIZE, R = (storm ? ['#2a4a63', '#345b72', '#3d6880', '#6d97a3', '#a9c4c4'] : ['#2f6f94', '#387d9d', '#4189a5', '#6fb3b9', '#b6dfd2']).map(C);
  for (let y = 0; y < SEA_SIZE; y++) for (let x = 0; x < SEA_SIZE; x++) {
    const w = nz(x * 2, y * 2) * 8, s = Math.sin(q * (2 * x + 9 * y) + t + w) + Math.sin(q * (-3 * x + 14 * y) - t + w * 0.7) + Math.sin(q * (5 * x + 6 * y) + t * 2 + 2) * 0.7, n = nz(x * 2 + 64, y * 2 + 11);
    p.d[y * SEA_SIZE + x] = R[s > 2.12 ? (n > 0.5 ? 4 : 3) : s > 1.75 ? 3 : s < -1.2 ? 0 : s < 0.1 ? 1 : 2];
  }
  return p.canvas();
}
export { nz };
