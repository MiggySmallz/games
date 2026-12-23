// The country, painted as glazed tiles, and the people in it.
import { wheel, tone } from './pot.js';
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 97531) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const S = 48; // one square, in drawing units

function square(x, X, Y, col, lift = 1) {
  x.fillStyle = col; x.fillRect(X + .8, Y + .8, S - 1.6, S - 1.6);
  x.fillStyle = `rgba(255,255,255,${.26 * lift})`; x.fillRect(X + .8, Y + .8, S - 1.6, 2.2); x.fillRect(X + .8, Y + .8, 2.2, S - 1.6);
  x.fillStyle = `rgba(25,20,60,${.15 * lift})`; x.fillRect(X + .8, Y + S - 3, S - 1.6, 2.2); x.fillRect(X + S - 3, Y + .8, 2.2, S - 1.6);
}
export function paintGround(m, scale) {
  const c = canvas(m.w * S * scale, m.h * S * scale), x = c.getContext('2d'), P = wheel(x), t = m.theme; x.scale(scale, scale);
  x.fillStyle = t.dark ? '#2c2f55' : tone(t.ground[1], -.25); x.fillRect(0, 0, m.w * S, m.h * S);
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    const k = m.g[j][i], X = i * S, Y = j * S, r = hash(i, j), q = hash(i, j, 5), cx = X + S / 2, cy = Y + S / 2;
    if (k === ',') { square(x, X, Y, t.path[r < .5 ? 0 : 1]); if (q < .1) { P.l([[X + 12, cy], [cx, Y + 12], [X + 36, cy], [cx, Y + 36], [X + 12, cy]], tone(t.path[1], -.18), 2); } }
    else if (k === '~') { square(x, X, Y, r < .5 ? '#2f64ad' : '#2a5ba1', .7); const o = q * 8; P.l([[X + 7, Y + 16 + o], [X + 15, Y + 12 + o], [X + 24, Y + 16 + o], [X + 33, Y + 12 + o], [X + 41, Y + 16 + o]], '#8fc0e8aa', 2.2); if (r > .6) P.l([[X + 14, Y + 34], [X + 22, Y + 31], [X + 30, Y + 34]], '#8fc0e877', 2); }
    else if (k === 'b') { square(x, X, Y, '#b98a5e'); for (let n = 1; n < 4; n++) P.l([[X + n * 12, Y + 3], [X + n * 12, Y + S - 3]], '#7d5733', 1.8); }
    else if (k === '#') { square(x, X, Y, r < .5 ? '#343762' : '#3b3f6d'); P.l([[X + 12, Y + 12], [X + 36, Y + 36]], '#54598f', 2); P.l([[X + 36, Y + 12], [X + 12, Y + 36]], '#54598f', 2); if (m.theme.dark && q < .05) P.d([[cx, cy, 3]], '#bcd2ff'); }
    else {
      square(x, X, Y, t.ground[Math.floor(r * 3)], .8);
      if (k === 'w') { x.fillStyle = t.wild + '66'; x.fillRect(X + 1, Y + 1, S - 2, S - 2); }
      else if (k === 'f') { const cs = ['#e36a62', '#f0f2ec', '#3f6fc0', '#e8b04a']; P.petal(cx, cy + 4, 15, 4, 1.1, t.leaf); P.petal(cx, cy + 4, 15, 4, 2, t.leaf); P.flower(cx, cy, 9, cs[Math.floor(q * 4)], q < .75 ? '#f7d06a' : '#7c2413'); }
      else if (q < .07) { P.petal(cx, cy + 6, 12, 3, -1.2, t.leaf + '88'); P.petal(cx, cy + 6, 13, 3, -1.9, t.leaf + '88'); }
    }
  } return c;
}
const cache = new Map();
const sprite = (key, w, h, scale, fn) => { const k = key + '@' + scale; let c = cache.get(k); if (!c) { c = canvas(w * scale, h * scale); const x = c.getContext('2d'); x.scale(scale, scale); fn(wheel(x), x); cache.set(k, c); c.w = w; c.h = h; } return c; };
const shadow = (x, X, Y, rx, ry) => { x.fillStyle = 'rgba(25,20,60,.22)'; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, 7); x.fill(); };
export const tuft = (t, s) => sprite('tuft' + t.wild, 48, 40, s, (P) => { for (const [x, r, l, d] of [[8, -1.9, 26, -.2], [16, -1.45, 33, -.05], [24, -1.7, 29, -.2], [32, -1.35, 34, 0], [40, -1.2, 26, -.15]]) { P.petal(x, 39, l, 7, r, tone(t.wild, -.38)); P.petal(x, 39, l - 3, 4.6, r, d ? tone(t.wild, .12) : t.wild); } });
export const tree = (t, v, s) => sprite('tree' + t.leaf + v, 60, 84, s, (P, x) => { shadow(x, 30, 76, 21, 6); P.g([[25, 50], [35, 50], [37, 76], [23, 76]], '#9a6a44', { line: 3 }); if (v) { P.e(30, 42, 23, 20, t.leaf); P.e(30, 20, 15, 14, tone2(t.leaf, .1)); } else { P.b([[30, 2], [46, 30], [53, 56], [30, 63], [7, 56], [14, 30]], t.leaf); P.l([[16, 44], [30, 49], [44, 44]], '#ffffff66', 2.4); P.l([[20, 28], [30, 32], [40, 28]], '#ffffff66', 2.4); } });
const tone2 = (c, k) => '#' + [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
export const rock = (t, v, s) => sprite('rock' + t.ground[0] + v, 60, 56, s, (P, x) => { shadow(x, 30, 47, 25, 7); const c = t.dark ? '#7b80b3' : '#a9a196'; P.b(v ? [[6, 38], [14, 16], [32, 8], [50, 20], [55, 40], [32, 49]] : [[8, 40], [10, 24], [26, 14], [46, 14], [54, 36], [30, 48]], c); P.l([[18, 30], [26, 26], [34, 31]], '#ffffff77', 2.5); });
export const shard = (s) => sprite('shard', 40, 40, s, (P, x) => { shadow(x, 20, 33, 12, 4); P.g([[8, 26], [16, 9], [30, 13], [32, 28], [18, 33]], '#f0f2ec', { line: 3 }); P.l([[14, 22], [20, 17], [27, 22]], '#24479b', 2.5); P.l([[8, 26], [16, 9], [30, 13]], '#e2a72e', 3); });
export function house(h, s, font) {
  const W = h.w * S, H = h.h * S, top = 52; return sprite(`house${h.kind}${h.col}${h.w}x${h.h}${h.label}`, W + 16, H + top + 12, s, (P, x) => {
    x.translate(8, top); shadow(x, W / 2, H + 1, W / 2 + 4, 7); const wy = H - S * 1.45, d = (h.w >> 1) * S;
    P.g([[4, wy], [W - 4, wy], [W - 4, H], [4, H]], '#f0f2ec', { line: 4 }); P.l([[8, H - 9], [W - 8, H - 9]], h.col, 5);
    if (h.kind === 'kiln') P.b([[W * .2, wy + 12], [W * .24, -4], [W * .4, -40], [W * .44, -50], [W * .56, -50], [W * .6, -40], [W * .76, -4], [W * .8, wy + 12]], h.col, { in: () => { for (let r = 0; r < 12; r++) { P.l([[0, -46 + r * 13], [W, -46 + r * 13]], '#f2d3a488', 2); for (let k = 0; k < 12; k++) P.l([[k * 22 + (r % 2) * 11, -46 + r * 13], [k * 22 + (r % 2) * 11, -33 + r * 13]], '#f2d3a488', 2); } } });
    else P.g([[-6, wy + 12], [16, h.kind === 'hall' ? -34 : -12], [W - 16, h.kind === 'hall' ? -34 : -12], [W + 6, wy + 12]], h.col, { in: () => { for (let r = 0; r < 14; r++) for (let k = -1; k < W / 20 + 1; k++) { x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2.2; x.beginPath(); x.arc(k * 20 + (r % 2) * 10, -34 + r * 14, 10, 0, Math.PI); x.stroke(); } } });
    P.g([[d + 8, H - 1], [d + 8, H - 42], [d + 40, H - 42], [d + 40, H - 1]], h.kind === 'kiln' ? '#3a2430' : '#7a4a2c', { line: 4 }); if (h.kind === 'kiln') P.flame(d + 24, H - 4, 26, 20); else P.d([[d + 34, H - 20, 2.6]], '#e2a72e');
    for (let i = 0; i < h.w; i++) if (i !== h.w >> 1) { const X = i * S + 13; P.g([[X, H - 46], [X + 22, H - 46], [X + 22, H - 22], [X, H - 22]], '#86b9d8', { line: 3 }); P.l([[X + 11, H - 45], [X + 11, H - 23]], '#fff', 2); }
    if (h.kind === 'hall') { for (const X of [W * .2, W * .8]) { P.g([[X - 10, -26], [X + 10, -26], [X + 10, 26], [X, 16], [X - 10, 26]], '#f0f2ec', { line: 3 }); P.flower(X, -6, 8, h.col); } }
    if (h.label) { x.font = `15px ${font}`; const w = x.measureText(h.label).width + 18; P.g([[W / 2 - w / 2, wy - 6], [W / 2 + w / 2, wy - 6], [W / 2 + w / 2, wy + 17], [W / 2 - w / 2, wy + 17]], '#24479b', { flat: 1, line: 4 }); x.fillStyle = '#f0f2ec'; x.textAlign = 'center'; x.fillText(h.label, W / 2, wy + 11); }
  });
}
// A peg-doll person, standing on (0,0). dir: up down left right. step: 0 to 1 through a stride, or -1 standing.
export function person(x, L, dir, step, scale = 1) {
  const key = `p${JSON.stringify(L)}${dir}${step < 0 ? 's' : step < .5 ? 'a' : 'b'}`, c = sprite(key, 48, 66, scale, (P, c2) => {
    c2.translate(24, 60); shadow(c2, 0, 0, 14, 4.5); const side = dir === 'left' || dir === 'right'; if (dir === 'right') c2.scale(-1, 1); const back = dir === 'up', a = step < 0 ? 0 : step < .5 ? 3 : -3;
    P.e(-5, -2 - Math.max(0, a), 5, 4, '#4a3428', 0, { line: 2 }); P.e(5, -2 - Math.max(0, -a), 5, 4, '#4a3428', 0, { line: 2 });
    if (L.hat === 'tails' || L.hat === 'hood') P.b([[-15, -44], [0, -56], [15, -44], [14, -24], [-14, -24]], L.hat === 'hood' ? L.hatCol : L.hair, { line: 3 });
    P.b([[-8, -30], [8, -30], [14, -8], [11, -3], [-11, -3], [-14, -8]], L.coat, { line: 3 }); P.l([[-11, -8], [0, -6], [11, -8]], L.trim, 2.6); if (!back) P.l([[side ? -5 : 0, -27], [side ? -6 : 0, -12]], L.trim, 2);
    P.e(-12, -18, 3.6, 7, L.coat, .25, { line: 2 }); P.e(12, -18, 3.6, 7, L.coat, -.25, { line: 2 });
    P.e(0, -38, 13, 12.5, L.skin, 0, { line: 3 });
    if (back) P.e(0, -39, 13.4, 12.8, L.hair, 0, { line: 3 }); else { P.b(side ? [[-11, -46], [0, -53], [12, -46], [14, -32], [7, -30], [4, -42]] : [[-13, -38], [-11, -48], [0, -53], [11, -48], [13, -38], [6, -45], [-5, -44]], L.hair, { line: 3 }); P.d(side ? [[-8, -36, 2.1]] : [[-5, -36, 2.1], [5, -36, 2.1]], '#1d1a33'); P.d(side ? [[-5, -31, 2]] : [[-8.5, -31.5, 2.2], [8.5, -31.5, 2.2]], '#e0705a66'); P.l(side ? [[-10, -30.5], [-7, -29.5]] : [[-2.5, -30.5], [0, -29.6], [2.5, -30.5]], '#7a3f34', 1.6); }
    if (L.hat === 'cap') { P.b([[-13, -44], [-9, -54], [9, -54], [13, -44], [0, -46]], L.hatCol, { line: 3 }); if (!back) P.b(side ? [[-20, -44], [-8, -48], [-6, -43]] : [[-10, -44], [0, -47], [10, -44], [0, -41]], L.hatCol, { line: 2 }); }
    if (L.hat === 'brim') { P.b([[-9, -48], [-6, -57], [6, -57], [9, -48]], L.hatCol, { line: 3 }); P.e(0, -47, 19, 4.5, L.hatCol, 0, { line: 3 }); }
    if (L.hat === 'bun') P.e(0, -55, 6.5, 6, L.hatCol, 0, { line: 3 });
    if (L.hat === 'scarf') { P.b([[-11, -29], [0, -31], [11, -29], [10, -23], [0, -21], [-10, -23]], L.hatCol, { line: 2 }); if (back || side) P.b([[4, -26], [12, -24], [14, -11], [7, -12]], L.hatCol, { line: 2 }); }
    if (L.hat === 'crown') P.g([[-12, -46], [-13, -57], [-6, -51], [0, -60], [6, -51], [13, -57], [12, -46]], L.hatCol, { line: 3 });
    if (L.hat === 'tails' && !back) P.d([[-13, -42, 3.5], [13, -42, 3.5]], '#24479b');
  });
  return c;
}
