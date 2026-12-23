// portrait(who, { mood, fx }) -> a 64 by 64 canvas.
// Also: blink: true (eyes shut) and talk: true (mouth open), for bringing a face to life while it speaks.
import { WORKERS } from '../data/people.js';
import { CAST } from './portraits-cast.js';
import { CAST2 } from './portraits-cast2.js';
import { CAST3 } from './portraits-cast3.js';
import { Face } from './portraits-face.js';
import { Pix, R, INK, lru, blend, pack } from './people-kit.js';
import { put, word, tint } from './people-stamps.js';

const ALL = { ...CAST, ...CAST2, ...CAST3 };
export const PORTRAITS = Object.keys(ALL);
const ALIAS = new Map([['council', 'warden'], ['station', 'warden'], ['raid', 'inspector'], ['professor', 'hollis']]);

// 'worker:dealer:1' -> 'dealer1', and a few friendly aliases.
export function castId(who) {
  if (!who) return 'stranger';
  if (Object.hasOwn(ALL, who)) return who;
  const [, role, n = 0] = String(who).split(':');
  if (Object.hasOwn(WORKERS, role)) return role + (Math.abs(+n || 0) % WORKERS[role].names.length);
  if (Object.hasOwn(WORKERS, who)) return who + '0';
  return ALIAS.get(who) ?? 'stranger';
}

const cache = lru(240); // about 4 MB at most
export function portrait(who, { mood = 'plain', fx = [], blink = false, talk = false } = {}) {
  const id = castId(who), k = `${id}|${mood}|${[...fx].sort()}|${+blink}${+talk}`;
  return cache.get(k) ?? cache.set(k, render(id, { mood, fx: [...fx], blink, talk }).canvas());
}

const scaleAt = (s, px, py, qx = px, qy = py) => [s, 0, 0, s, qx - px * s, qy - py * s];
function render(id, o) {
  const c = ALL[id], f = new Face(o.mood, o.fx, o), h = (k) => f.fx.has(k), neck = c.neck ?? [32, 50], mid = c.mid ?? [32, 32];
  f.skin = c.skin;
  let W = [1, 0, 0, 1, 0, 0];
  if (h('tiny')) W = scaleAt(0.55, 32, 64, 34, 64);
  if (h('floaty')) W = [W[0], 0, 0, W[3], W[4], W[5] - 7];
  const big = h('bighead'), B = big ? scaleAt(0.46, 32, 64) : [1, 0, 0, 1, 0, 0], at = (s, x, y) => [32 + (x - 32) * s, 64 + (y - 64) * s];
  f.with(W, () => {
    f.with(B, () => { c.back?.(f); c.body(f); });
    let H = big ? scaleAt(1.3, neck[0], neck[1], ...at(0.46, neck[0], neck[1])) : [1, 0, 0, 1, 0, 0];
    f.with(H, () => {
      if (h('zoomies')) H = [1, 0, 0.2, 1, -mid[1] * 0.2 - 1, 0]; else H = [1, 0, 0, 1, 0, 0];
      f.with(H, () => { const flip = () => { c.head(f); if (h('moustache')) moustache(f); f.H = f.T; }; if (h('backwards')) f.with([-1, 0, 0, -1, 2 * mid[0], 2 * mid[1]], flip); else flip(); });
    });
    f.with(B, () => c.front?.(f));
  });
  tint(f, f.fx, 4);
  if (h('jelly')) wobble(f);
  return dress(f, h, mid);
}

function moustache(f) { // worthy of a sea captain
  const m = f.A.mouth ?? { x: 32, y: 46 }, x = 32 + (m.x - 32) * 0.4, y = Math.min(m.y - 2.5, (f.A.nose?.y ?? m.y - 6) + 5), M = ['#2e1a26', '#5a3328', '#8a5230', '#c98a4e'];
  for (const k of [-1, 1]) {
    f.blob([x, y - 2, x + k * 6, y - 4, x + k * 13, y - 1, x + k * 19, y + 1, x + k * 24, y - 2, x + k * 25, y - 7, x + k * 21, y - 8, x + k * 20, y - 5, x + k * 23, y - 5, x + k * 27, y - 11, x + k * 30, y - 4, x + k * 26, y + 5, x + k * 17, y + 8, x + k * 8, y + 6, x, y + 3], M, { r: 4 });
    f.stroke([x + k * 3, y + 1, x + k * 11, y + 4, x + k * 20, y + 4], 1, M[1]);
  }
}
function wobble(f) { const s = f.b.slice(), { w, h } = f; for (let y = 0; y < h; y++) { const a = 0.8 + (y / h) * 2.4, d = Math.round(Math.sin(y * 0.42) * a); for (let x = 0; x < w; x++) f.b[y * w + x] = x - d >= 0 && x - d < w ? s[y * w + x - d] : 0; } }

// Everything that hangs in the air round them, behind first and then in front.
function dress(f, h, mid) {
  const out = new Pix(64, 64), A = f.A, H = f.H, P = (x, y) => [H[0] * x + H[2] * y + H[4], H[1] * x + H[3] * y + H[5]];
  const mouth = P(A.mouth?.x ?? 32, A.mouth?.y ?? 46), nose = P(A.nose?.x ?? 32, A.nose?.y ?? 38), eyes = A.eyes.map((e) => P(e.x, e.y)), s = Math.sqrt(Math.abs(H[0] * H[3] - H[1] * H[2]));
  const solid = (x, y) => f.get(x, y) >>> 24, C = P(mid[0], mid[1]);
  let top = 0; const tx = Math.max(6, Math.min(57, Math.round(C[0]))); while (top < 60 && !solid(tx, top)) top++;
  const ey = Math.max(4, Math.min(60, Math.round(eyes.length ? (eyes[0][1] + eyes[eyes.length - 1][1]) / 2 + 3 * s : C[1])));
  let L = 0, Rr = 63; while (L < 30 && !solid(L, ey)) L++; while (Rr > 34 && !solid(Rr, ey)) Rr--;

  if (h('glowing')) for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (!solid(x, y)) {
    let d = 9; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (d > 1 && solid(x + i, y + j)) d = Math.min(d, Math.hypot(i, j));
    if (d < 1.5) out.set(x, y, '#fbffd0'); else if (d < 3.5) out.set(x, y, pack(214, 255, 110, 190)); else if (d < 8 - ((x + y) & 1) * 2.5) out.set(x, y, pack(198, 255, 94, 95));
  }
  if (h('zoomies')) for (const [y, a, b, c] of [[7, 0, 20, '#ffffff'], [15, 0, 13, '#ff5a4d'], [24, 0, 11, '#ffffff'], [33, 0, 9, '#ffb45c'], [43, 0, 12, '#ffffff'], [51, 0, 8, '#ff5a4d'], [11, 46, 60, '#ffffff'], [57, 50, 63, '#ffb45c']]) { out.rect(a, y, b - a, 2, c); out.rect(a, y + 2, (b - a) * 0.6 | 0, 1, blend(c, INK, 0.5)); }
  if (h('dizzy')) out.stroke([8, top + 4, 18, top - 3, 32, top - 5, 46, top - 3, 56, top + 4], 1, '#fff6c8');
  out.over(f);

  if (h('gulls')) { const y = Math.max(5, Math.min(18, top - 3)); bigGull(out, C[0], Math.max(17, Math.min(30, top + 9)), Math.max(0.7, s)); put(out, 'gullA', 56, 6); put(out, 'splat', C[0] - 12, y + 10); put(out, 'splat', 52, 55); put(out, 'feather', 7, 44); }
  if (h('chilly')) {
    const ice = (x, y, n, w = 2) => { x = Math.round(x); y = Math.round(y); for (let i = 0; i <= n; i++) { const r = Math.max(0, Math.round(w * (1 - i / n))); for (let k = -r; k <= r; k++) out.set(x + k, y + i, k < 0 || !r ? '#ffffff' : '#a5e4f5'); out.set(x - r - 1, y + i, '#4f86b8'); out.set(x + r + 1, y + i, '#4f86b8'); } out.set(x, y + n + 1, '#4f86b8'); };
    ice(nose[0], nose[1] + 2 * s, 5 * s); for (const [k, n] of [[-0.7, 6], [-0.25, 9], [0.3, 7], [0.75, 10]]) { let y = 63; const x = C[0] + k * (Rr - L) * 0.42; y = Math.round(mouth[1] + 7 * s); ice(x, y, n * s, 1.4); }
    if (eyes.length) for (const e of [eyes[0], eyes[eyes.length - 1]]) ice(e[0], e[1] - 8 * s, 3 * s + 2, 1);
    for (const [x, y] of [[5, 8], [58, 14], [4, 30], [59, 40], [12, 18]]) put(out, 'flake', x, y);
  }
  if (h('dizzy')) { const y = Math.max(6, top + 6); put(out, 'star', 9, y); put(out, 'bird', 22, y + 4); put(out, 'star', 36, y + 5); put(out, 'bird', 49, y + 3); put(out, 'star', 57, y - 2); }
  if (h('bubbly')) for (const [k, x] of [[-1, L], [1, Rr]]) { put(out, 'bubble', x + k * 2, ey + 2); put(out, 'bubbleS', x + k * 5, ey - 7); put(out, 'bubble', Math.max(4, Math.min(59, x + k * 3)), ey - 15); put(out, 'bubbleS', x - k * 1, ey - 23); put(out, 'bubbleS', Math.max(3, Math.min(60, x + k * 7)), ey - 29); }
  if (h('lovestruck')) { put(out, 'heart', 7, 20); put(out, 'heartS', 14, 8); put(out, 'heart', 56, 12); put(out, 'heartS', 59, 27); put(out, 'heartS', 4, 36); }
  if (h('giggles')) { for (const [i, e] of eyes.slice(0, 2).entries()) { const k = i ? 1 : -1; put(out, 'tear', e[0] + k * 10 * s, e[1] + 2); put(out, 'tear', e[0] + k * 13 * s, e[1] - 4); } plate(out, 'HA', 1, 48); plate(out, 'HA', 53, 41); }
  if (h('dozy')) { put(out, 'zS', 47, 14); put(out, 'z', 53, 9); put(out, 'z', 60, 3); const r = 5.5 * Math.max(0.7, s); out.ell(nose[0] + r, nose[1] + 1, r, r, R.glass, { bias: 0.2 }); out.set(Math.round(nose[0] + r - 2), Math.round(nose[1] - 1), '#ffffff'); }
  if (h('loud')) for (const k of [-1, 1]) for (const [a, r0, r1] of [[-0.55, 21, 31], [-0.18, 23, 34], [0.2, 23, 34]]) { const q = Math.max(0.65, s), c = Math.cos(a) * k, d = Math.sin(a), X = mouth[0], Y = mouth[1] + 4; out.poly([X + c * r0 * q, Y + d * r0 * q, X + c * r1 * q - d * 2.6, Y + d * r1 * q + c * 2.6, X + c * r1 * q + d * 2.6, Y + d * r1 * q - c * 2.6], R.orange); }
  if (h('hotbreath')) {
    const x = mouth[0], y = mouth[1] + 4 * s, q = Math.max(0.75, s), F = (k, r) => out.blob([x - 3 * q * k, y, x + 4 * q * k, y - 1, x + 11 * q * k, y + 1, x + 15 * q * k, y - 3 * k, x + 17 * q * k, y + 4, x + 24 * q * k, y + 4 * k, x + 19 * q * k, y + 8 * k, x + 20 * q * k, y + 15 * k, x + 12 * q * k, y + 12 * k, x + 5 * q * k, y + 13 * k, x - 1, y + 7 * k], r, { line: k === 1 ? INK : false });
    F(1, '#e2452f'); F(0.78, '#ff8a2a'); F(0.5, '#ffe98a'); put(out, 'puff', Math.max(4, L), ey - 8); put(out, 'puff', Math.min(60, Rr), ey - 9);
  }
  if (h('musical')) { put(out, 'notes', 7, 13); put(out, 'note', 57, 9); put(out, 'note', 5, 33); put(out, 'notes', 58, 27); }
  if (h('honking')) { out.poly([42, 3, 62, 3, 62, 14, 53, 14, 50, 19, 48, 14, 42, 14], '#ffffff'); word(out, 'HONK', 45, 6); }
  if (h('sparkly')) { for (let i = 0; i < 46; i++) { const x = (i * 23 + 7) % 64, y = (i * 37 + 11) % 64; if (solid(x, y)) out.set(x, y, i % 3 ? '#ffffff' : '#ffe98a'); } for (const [x, y, n] of [[8, 10, 'spark'], [55, 16, 'spark'], [24, 25, 'sparkS'], [46, 40, 'spark'], [10, 46, 'sparkS'], [33, 5, 'sparkS'], [58, 52, 'sparkS'], [20, 57, 'spark']]) put(out, n, x, y); }
  if (h('golden')) for (const [x, y, n] of [[14, 15, 'spark'], [49, 24, 'sparkS'], [22, 50, 'sparkS'], [57, 57, 'spark']]) put(out, n, x, y);
  if (h('floaty')) for (const [x, y, r] of [[4, 62, 8], [16, 60, 7], [27, 63, 7], [38, 60, 8], [50, 62, 7], [61, 60, 7]]) out.ell(x, y, r, r * 0.8, R.white);
  if (h('floaty')) { out.rect(0, 62, 64, 2, R.white[2]); out.stroke([7, 40, 7, 48], 1, '#ffffff'); out.stroke([57, 42, 57, 50], 1, '#ffffff'); }
  if (h('tiny')) { out.box(2, 2, 10, 62, 1, R.straw); for (let y = 6; y < 64; y += 4) out.rect(3, y, y % 16 === 6 ? 7 : y % 8 === 6 ? 5 : 3, 1, INK); if (!h('floaty')) { out.ell(57, 60, 6, 5, R.red); out.rect(54, 58, 2, 2, '#ffffff'); out.rect(59, 60, 2, 2, '#ffffff'); out.box(55, 63, 4, 4, 1, R.white); } } // for scale
  if (h('backwards')) for (const x of [2, 11]) out.poly([x, 57, x + 9, 51, x + 9, 63], R.white);
  return out;
}
function bigGull(out, x, y, q) { // it lives here now
  const G = [1, 0, 0, 1, x, y];
  out.with(G, () => out.with([q, 0, 0, q, 0, 0], () => {
    out.stroke([-2, -3, -2, 1], 1.4, R.orange[2]); out.stroke([3, -3, 3, 1], 1.4, R.orange[2]); out.stroke([-5, 1, 0, 1], 1.4, R.orange[2]); out.stroke([0, 1, 5, 1], 1.4, R.orange[2]);
    out.blob([-8, -9, -4, -3, 6, -3, 15, -8, 10, -10, 0, -11, -5, -13], R.white); out.blob([-1, -10, 8, -11, 17, -8, 7, -5, 0, -6], R.grey);
    out.ell(-7, -13, 4.4, 4, R.white); out.poly([-10, -14, -18, -12, -16, -10, -10, -10.5], R.yellow); out.stroke([-19, -12, -15, -9], 2, R.straw[3], { line: INK }); out.dot(-9, -15, INK); out.dot(-8, -15, INK); out.dot(-9, -14, INK);
  }));
}
function plate(out, t, x, y) { out.box(x, y, 9, 8, 1, R.yellow[2]); word(out, t, x + 1, y + 1.5 | 0); }
