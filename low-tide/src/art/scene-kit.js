// A tiny pixel painter. Sprites are built in a plain array, then turned into a canvas once and kept.
import { makeCanvas, INK, PAL } from './canvas.js';

const seen = new Map();
// '#rrggbb' or '#rrggbbaa' to the byte order a canvas uses
export function C(h) { let v = seen.get(h); if (v === undefined) { const n = parseInt(h.slice(1, 7), 16), a = h.length > 7 ? parseInt(h.slice(7), 16) : 255; v = ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; seen.set(h, v); } return v; }
export const rgb = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255];
export const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export function mix(a, b, t) { const p = rgb(C(a)), q = rgb(C(b)); return '#' + p.map((v, i) => hex2(v + (q[i] - v) * t)).join(''); }
export const ramp = (list, to, t) => list.map((c) => mix(c, to, t));

export const h2 = (x, y, s = 0) => { let a = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; a = Math.imul(a ^ (a >>> 13), 1103515245); a ^= a >>> 16; a = Math.imul(a, 2246822519); return ((a ^ (a >>> 15)) >>> 0) / 4294967296; };
export const vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const fbm = (x, y, s = 0) => vn(x, y, s) * 0.6 + vn(x * 2.1, y * 2.1, s + 7) * 0.28 + vn(x * 4.3, y * 4.3, s + 13) * 0.12;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = typeof c === 'string' ? C(c) : c; return this; }
  g(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  r(x, y, w, h, c) { const v = typeof c === 'string' ? C(c) : c; for (let j = Math.max(0, y | 0); j < Math.min(this.h, (y | 0) + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(this.w, (x | 0) + w); i++) this.d[j * this.w + i] = v; return this; }
  // every pixel of a box through a function: return a colour, or nothing to leave it
  f(x, y, w, h, fn) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = fn(i, j, x + i, y + j); if (c) this.p(x + i, y + j, c); } return this; }
  line(x0, y0, x1, y1, c, t = 1) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { t > 1 ? this.r(x0, y0, t, t, c) : this.p(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return this; }
  el(cx, cy, rx, ry, c) { for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry; if (u * u + v * v <= 1) { const k = typeof c === 'function' ? c(u, v, i, j) : c; if (k) this.p(i, j, k); } } return this; }
  // a rounded thing lit from the top left
  ball(cx, cy, rx, ry, rm, o = {}) { const n = rm.length; return this.el(cx, cy, rx, ry, (u, v, i, j) => { let s = 0.62 - u * 0.36 - v * 0.46 + (o.bias || 0) + (h2(i, j, o.seed || 3) - 0.5) * (o.grit ?? 0.06); return rm[Math.max(0, Math.min(n - 1, Math.floor(s * n)))]; }); }
  // darken or tint what is already there
  tint(x, y, w, h, c, t) { const q = rgb(C(c)); for (let j = Math.max(0, y | 0); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(this.w, x + w); i++) { const k = j * this.w + i, v = this.d[k]; if (!v) continue; const t2 = typeof t === 'function' ? t(i - x, j - y, i, j) : t; if (!t2) continue; const a = rgb(v); this.d[k] = pack(a[0] + (q[0] - a[0]) * t2, a[1] + (q[1] - a[1]) * t2, a[2] + (q[2] - a[2]) * t2, v >>> 24); } return this; }
  outline(c = INK, diag = false) { const v = C(c), s = this.d.slice(), { w, h } = this, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (s[y * w + x] >>> 24) > 128; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!s[y * w + x] && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || (diag && (at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1))))) this.d[y * w + x] = v; return this; }
  // an outline that takes on the colour next to it, for softer things such as leaves
  softline(t = 0.6, c = INK) { const s = this.d.slice(), { w, h } = this, q = rgb(C(c)), at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? s[y * w + x] : 0); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!s[y * w + x]) { const n = at(x, y - 1) || at(x - 1, y) || at(x + 1, y) || at(x, y + 1); if (n) { const a = rgb(n); this.d[y * w + x] = pack(a[0] + (q[0] - a[0]) * t, a[1] + (q[1] - a[1]) * t, a[2] + (q[2] - a[2]) * t); } } return this; }
  blit(o, x, y, flip) { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const v = o.d[j * o.w + (flip ? o.w - 1 - i : i)]; if (v) this.p(x + i, y + j, v); } return this; }
  // rows of characters, one colour each; a space leaves a gap
  art(x, y, rows, key, flip) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = key[r[i]]; if (c) this.p(x + (flip ? r.length - 1 - i : i), y + j, c); } }); return this; }
  clone() { const o = new Pix(this.w, this.h); o.d.set(this.d); return o; }
  // lean each row sideways: fn(y) gives the whole-pixel shift
  lean(fn) { const o = new Pix(this.w, this.h); for (let y = 0; y < this.h; y++) { const k = Math.round(fn(y)); for (let x = 0; x < this.w; x++) { const v = this.d[y * this.w + x]; if (v) o.p(x + k, y, v); } } return o; }
  fade(a) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = ((this.d[i] & 0xffffff) | (Math.round((this.d[i] >>> 24) * a) << 24)) >>> 0; return this; }
  canvas() { const c = makeCanvas(this.w, this.h), x = c.getContext('2d'), im = x.createImageData(this.w, this.h); new Uint32Array(im.data.buffer, im.data.byteOffset, this.d.length).set(this.d); x.putImageData(im, 0, 0); return c; }
}

// Chalky paint for the town, dark to light
export const PASTEL = [
  ['#7d8f96', '#a5bfbd', '#c6ddd3', '#e3f0e2'], // mint
  ['#a88a72', '#d3b98a', '#eddcae', '#faf0cf'], // butter
  ['#96707f', '#cb9a9d', '#e9c0b8', '#f9dfd0'], // pink
  ['#68809c', '#92b2c6', '#b7d4db', '#dbecea'], // sky
  ['#7c7099', '#a79cbf', '#cabfd8', '#e7dfec'], // lilac
  ['#a8765f', '#dba182', '#f0c4a0', '#fbe2c2'], // peach
  ['#9a8f8c', '#c8bdae', '#e6decb', '#f8f3e2'], // chalk
];
export const TRIM = ['#c9595a', '#3f7f8c', '#3d5a9c', '#d98b32', '#6a4590', '#3f7a4c', '#8a3a6a'];

// Leaves: overlapping clumps with ragged edges. blobs are [x, y, rx, ry], back to front.
export function foliage(p, blobs, rm, seed = 1, o = {}) {
  const n = rm.length;
  for (const [cx, cy, rx, ry] of blobs) for (let j = Math.floor(cy - ry - 2); j <= cy + ry + 2; j++) for (let i = Math.floor(cx - rx - 2); i <= cx + rx + 2; i++) {
    const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry, a = Math.atan2(v, u), edge = 1 + (vn(a * 3.2 + 9, seed + cx, seed) - 0.5) * (o.rag ?? 0.34), d = Math.hypot(u, v) / edge;
    if (d > 1) continue;
    // short dabs, two wide and one high, read as leaves
    const leaf = h2((i + (j & 1)) >> 1, j, seed + 5), s = 0.58 - u * 0.26 - v * 0.44 + (leaf - 0.5) * (o.grit ?? 0.42) - (d > 0.86 ? 0.16 : 0);
    p.p(i, j, rm[Math.max(0, Math.min(n - 1, Math.floor(s * n)))]);
  }
  return p;
}
const F = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', '&': '25257', '!': '22202', '.': '00002', "'": '22000', '-': '00700', ' ': '00000', 1: '26227', 2: '61247', 3: '61216', 0: '25552', 9: '25311', '%': '51245' };
export function text(p, x, y, s, c) { for (const ch of s) { const g = F[ch]; if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j] & (4 >> i)) p.p(x + i, y + j, c); x += ch === ' ' || ch === '.' || ch === "'" ? 3 : 4; } return x; }
export const textW = (s) => [...s].reduce((t, ch) => t + (ch === ' ' || ch === '.' || ch === "'" ? 3 : 4), -1);
export { INK, PAL };
