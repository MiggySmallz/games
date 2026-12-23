// A tiny pixel sculptor shared by the portraits, walking sprites and icons.
// Shapes are given as curves, rasterised without smoothing, then lit from the top left and
// snapped to a short colour ramp, so a face can be stretched or shrunk and still be clean pixels.
import { makeCanvas, INK, PAL } from './canvas.js';

const memo = new Map();
// '#rrggbb' -> the 32-bit number an ImageData buffer wants (little-endian ABGR).
export function col(c) {
  if (typeof c === 'number') return c;
  let v = memo.get(c);
  if (v === undefined) { const n = parseInt(c.slice(1), 16); v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; memo.set(c, v); }
  return v;
}
export const pack = (r, g, b, a = 255) => ((a << 24) | (clamp8(b) << 16) | (clamp8(g) << 8) | clamp8(r)) >>> 0;
const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
export const blend = (a, b, t) => { a = col(a); b = col(b); const f = (s) => ((a >>> s) & 255) + (((b >>> s) & 255) - ((a >>> s) & 255)) * t; return pack(f(0), f(8), f(16), a >>> 24); };
export const lum = (c) => ((c & 255) * 0.35 + ((c >>> 8) & 255) * 0.5 + ((c >>> 16) & 255) * 0.15) / 255;
export const INKN = col(INK);

// A cache that forgets whatever was used longest ago.
export function lru(max) {
  const m = new Map();
  return {
    get(k) { const v = m.get(k); if (v !== undefined) { m.delete(k); m.set(k, v); } return v; },
    set(k, v) { m.set(k, v); if (m.size > max) m.delete(m.keys().next().value); return v; },
    get size() { return m.size; },
  };
}

const LX = -0.52, LY = -0.66, LZ = 0.54;
const tone = (v) => (v > 0.87 ? 3 : v > 0.27 ? 2 : v > -0.2 ? 1 : 0);

function spline(pts, closed) { // Catmull-Rom through every point; repeat a point for a sharp corner
  const n = pts.length / 2, out = [], P = (i) => { i = closed ? (i + n) % n : i < 0 ? 0 : i >= n ? n - 1 : i; return [pts[i * 2], pts[i * 2 + 1]]; };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, t2 = t * t, t3 = t2 * t;
      for (const j of [0, 1]) out.push(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3));
    }
  }
  if (!closed) out.push(...P(n - 1));
  return out;
}

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.b = new Uint32Array(w * h); this.T = [1, 0, 0, 1, 0, 0]; }
  // ---- moving things about
  with(T, fn) { const o = this.T, [a, b, c, d, e, f] = o, [A, B, C, D, E, F] = T; this.T = [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f]; fn(); this.T = o; }
  at(x, y) { const [a, b, c, d, e, f] = this.T; return [a * x + c * y + e, b * x + d * y + f]; }
  get scale() { const [a, b, c, d] = this.T; return Math.sqrt(Math.abs(a * d - b * c)); }
  _map(pts) { const o = new Array(pts.length); for (let i = 0; i < pts.length; i += 2) { const q = this.at(pts[i], pts[i + 1]); o[i] = q[0]; o[i + 1] = q[1]; } return o; }
  // ---- masks
  _poly(p) {
    const m = new Uint8Array(this.w * this.h), n = p.length / 2;
    for (let y = 0; y < this.h; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) { const y1 = p[j * 2 + 1], y2 = p[i * 2 + 1]; if ((y1 <= yc) !== (y2 <= yc)) xs.push([p[j * 2] + ((yc - y1) / (y2 - y1)) * (p[i * 2] - p[j * 2]), y2 > y1 ? 1 : -1]); }
      xs.sort((a, b) => a[0] - b[0]);
      for (let i = 0, w = 0; i < xs.length - 1; i++) { w += xs[i][1]; if (w) for (let x = Math.max(0, Math.ceil(xs[i][0] - 0.5)); x < Math.min(this.w, xs[i + 1][0] - 0.5); x++) m[y * this.w + x] = 1; }
    }
    return m;
  }
  _line(pts, w0, w1) {
    const m = new Uint8Array(this.w * this.h), s = this.scale, put = (x, y) => { if (x >= 0 && y >= 0 && x < this.w && y < this.h) m[y * this.w + x] = 1; };
    let L = 0; for (let i = 2; i < pts.length; i += 2) L += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
    let run = 0, px = [], lx = null, ly = null;
    for (let i = 2; i < pts.length; i += 2) {
      const d = Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]), n = Math.max(1, Math.ceil(d * 3));
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = pts[i - 2] + (pts[i] - pts[i - 2]) * t, y = pts[i - 1] + (pts[i + 1] - pts[i - 1]) * t, r = ((w0 + (w1 - w0) * ((run + d * t) / (L || 1))) * s) / 2;
        if (r <= 0.75) { const X = Math.floor(x), Y = Math.floor(y); if (X !== lx || Y !== ly) { px.push([X, Y]); lx = X; ly = Y; } } else for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++) if ((X + 0.5 - x) ** 2 + (Y + 0.5 - y) ** 2 <= r * r) put(X, Y);
      }
      run += d;
    }
    // One-pixel lines: drop the elbow of every L so curves look drawn, not stepped.
    for (let i = 0; i < px.length; i++) { const a = px[i - 1], b = px[i], c = px[i + 1]; if (a && c && (a[0] === b[0] || a[1] === b[1]) && (c[0] === b[0] || c[1] === b[1]) && a[0] !== c[0] && a[1] !== c[1]) { px.splice(i, 1); i--; } }
    for (const [x, y] of px) put(x, y);
    return m;
  }
  // ---- paint a mask. ramp: 4 colours dark to light, or one colour.
  // o: line (outline colour, false, or 'under' for a soft edge on the shadow side), lineCol, r (bevel depth), bias, tex(x,y,tone) -> colour|0,
  //    clip (mask), atop (only over what is already there)
  paint(m, ramp, o = {}, norm) {
    const { w, h, b } = this, flat = !Array.isArray(ramp), R = flat ? null : ramp.map(col), F = flat ? col(ramp) : 0;
    const ok = (i) => (!o.clip || o.clip[i]) && (!o.atop || b[i] >>> 24);
    const line = o.line === undefined ? INKN : o.line === false ? 0 : o.line === 'under' ? col(o.lineCol ?? (R ? ramp[0] : INK)) : col(o.line);
    if (line) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (!m[i] && ok(i)) {
      const l = x && m[i - 1], u = y && m[i - w], r = x < w - 1 && m[i + 1], d = y < h - 1 && m[i + w];
      if (o.line === 'under' ? l || u : l || u || r || d) b[i] = line;
    }
    let nv = norm;
    if (!flat && !nv) nv = this._inflate(m, (o.r ?? 9) * this.scale);
    const tones = new Int8Array(w * h).fill(-1);
    for (let i = 0; i < w * h; i++) if (m[i]) tones[i] = flat ? 2 : tone(nv(i) + (o.bias ?? 0));
    const inv = o.tex && this._inv();
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (m[i] && ok(i)) {
      let t = tones[i];
      if (!flat) { // tidy single stray pixels out of the shading
        const n = [x && m[i - 1] ? tones[i - 1] : t, x < w - 1 && m[i + 1] ? tones[i + 1] : t, y && m[i - w] ? tones[i - w] : t, y < h - 1 && m[i + w] ? tones[i + w] : t];
        if (!n.includes(t)) t = n.sort()[1];
      }
      let c = flat ? F : R[Math.min(t, R.length - 1)];
      if (inv) { const [lx, ly] = inv(x + 0.5, y + 0.5), k = o.tex(lx, ly, t); if (k) c = col(k); }
      b[i] = c;
    }
    return m;
  }
  _inv() { const [a, b, c, d, e, f] = this.T, D = a * d - b * c; return (x, y) => [(d * (x - e) - c * (y - f)) / D, (a * (y - f) - b * (x - e)) / D]; }
  _inflate(m, rad) { // treat the flat shape as a puffy cushion and light that
    const { w, h } = this, d = new Float32Array(w * h), g = (x, y) => (x < 0 || y < 0 ? 0 : x >= w || y >= h ? 6 : d[y * w + x]);
    for (let i = 0; i < w * h; i++) d[i] = m[i] ? 99 : 0;
    const sweep = (y0, y1, s) => { for (let y = y0; y !== y1; y += s) for (let k = 0; k < w; k++) { const x = s > 0 ? k : w - 1 - k, i = y * w + x; if (m[i]) d[i] = Math.min(d[i], g(x - s, y) + 1, g(x, y - s) + 1, g(x - s, y - s) + 1.41, g(x + s, y - s) + 1.41); } };
    sweep(0, h, 1); sweep(h - 1, -1, -1);
    let mx = 1; for (let i = 0; i < w * h; i++) if (d[i] < 90 && d[i] > mx) mx = d[i];
    const R = Math.min(rad, mx);
    let z = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) if (m[i]) { const q = Math.min(1, d[i] / R); z[i] = R * Math.sqrt(1 - (1 - q) ** 2); }
    for (let k = 0; k < 2; k++) { const o = new Float32Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (m[i]) { let s = 0, c = 0; for (let Y = -1; Y < 2; Y++) for (let X = -1; X < 2; X++) { const a = x + X, e = y + Y; if (a >= 0 && e >= 0 && a < w && e < h) { s += z[e * w + a]; c++; } } o[i] = s / c; } z = o; }
    const Z = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : z[y * w + x]);
    return (i) => { const x = i % w, y = (i / w) | 0, nx = x === 0 || x === w - 1 ? 0 : (Z(x - 1, y) - Z(x + 1, y)) / 2, ny = y === h - 1 ? 0 : (Z(x, y - 1) - Z(x, y + 1)) / 2; return (nx * LX + ny * LY + 0.75 * LZ * 1.2) / Math.hypot(nx, ny, 0.75); };
  }
  // ---- shapes
  blob(pts, ramp, o) { return this.paint(this._poly(this._map(spline(pts, true))), ramp, o); }
  poly(pts, ramp, o) { return this.paint(this._poly(this._map(pts)), ramp, o); }
  maskEll(cx, cy, rx, ry, rot = 0) { const p = [], c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; p.push(cx + x * c - y * s, cy + x * s + y * c); } return this._poly(this._map(p)); }
  ell(cx, cy, rx, ry, ramp, o = {}) {
    const m = this.maskEll(cx, cy, rx, ry, o.rot), w = this.w, inv = this._inv(), [A, B, C, D] = this.T, c = Math.cos(o.rot ?? 0), s = Math.sin(o.rot ?? 0);
    return this.paint(m, ramp, o, Array.isArray(ramp) && ((i) => {
      const [x, y] = inv((i % w) + 0.5, ((i / w) | 0) + 0.5), dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry;
      const q = Math.sqrt(Math.max(0, 1 - u * u - v * v)), lx = u * c - v * s, ly = u * s + v * c, X = A * lx + C * ly, Y = B * lx + D * ly, L = Math.hypot(X, Y) || 1, k = Math.min(1, Math.hypot(u, v));
      return (X / L) * k * LX + (Y / L) * k * LY + q * LZ * 1.25;
    }));
  }
  box(x, y, w, h, r, ramp, o) {
    const p = []; for (const [cx, cy, a] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let k = 0; k <= 4; k++) { const t = ((a + k * 22.5) * Math.PI) / 180; p.push(cx + Math.cos(t) * r, cy + Math.sin(t) * r); }
    return this.poly(p, ramp, o);
  }
  stroke(pts, w, ramp, o = {}) { const [a, b] = Array.isArray(w) ? w : [w, w]; return this.paint(this._line(this._map(o.straight ? pts : spline(pts, false)), a, b), ramp, { line: false, ...o }); }
  dot(x, y, c) { const [X, Y] = this.at(x + 0.5, y + 0.5); this.set(Math.floor(X), Math.floor(Y), c); }
  // ---- plain pixels, no transform
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b[y * this.w + x] = col(c); }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.b[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { c = col(c); for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.b[j * this.w + i] = c; }
  stamp(rows, x, y, map, flip) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = map[r[i]]; if (c) this.set(x + (flip ? r.length - 1 - i : i), y + j, c); } }); }
  outline(c = INKN) { const { w, h, b } = this, s = b.slice(); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (!s[i] && ((x && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y && s[i - w]) || (y < h - 1 && s[i + w]))) b[i] = col(c); return this; }
  over(src, dx = 0, dy = 0) { for (let y = 0, i = 0; y < src.h; y++) for (let x = 0; x < src.w; x++, i++) if (src.b[i]) this.set(x + dx, y + dy, src.b[i]); return this; }
  each(fn) { const { w, h, b } = this; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (b[i]) b[i] = fn(b[i], x, y, i); return this; }
  canvas() { const c = makeCanvas(this.w, this.h), x = c.getContext('2d'), d = x.createImageData(this.w, this.h); new Uint32Array(d.data.buffer).set(this.b); x.putImageData(d, 0, 0); return c; }
}

// ---- Colour ramps the cast needs beyond PAL, all dark to light.
export const R = {
  a: PAL.skin.a, b: PAL.skin.b, c: PAL.skin.c,
  ruddy: ['#8a3f48', '#cc6b5f', '#ee9d80', '#ffcfa8'], pale: ['#8b7089', '#c4a3a6', '#ecd2c0', '#fff0dc'], sallow: ['#5f5a62', '#97907f', '#cfc8a4', '#eeecc8'], ash: ['#6a5c70', '#a08a90', '#d0b8b0', '#ecdccb'],
  white: ['#8f88a6', '#c3bfce', '#ebe7e4', '#ffffff'], eye: ['#a79fb8', '#d9d2d8', '#fbf6ea', '#ffffff'], silver: ['#565a78', '#858ba4', '#b5bcc9', '#e3e8ea'], grey: ['#3e4058', '#5e6379', '#83899b', '#aeb4bf'], iron: ['#34364a', '#4d5268', '#71788c', '#a3abb8'],
  black: ['#17131f', '#2b2540', '#403a5e', '#6d6b96'], brown: ['#3a2230', '#5e3638', '#87513f', '#b57a50'], ginger: ['#7a2f2c', '#b34c2a', '#e07a35', '#ffb05a'], blonde: ['#a8703a', '#d9a24a', '#f3d072', '#fff0ae'], straw: ['#9a6a34', '#cf9a45', '#eec866', '#fdeb9e'],
  yellow: ['#a35a2c', '#dc9330', '#f8c743', '#ffe98a'], red: ['#6b2340', '#a8324a', '#db4d4c', '#f58a6a'], orange: ['#8f3526', '#cc5526', '#f5832f', '#ffb765'], pink: ['#8a3a6a', '#c9588f', '#f286ac', '#ffc4cf'], lilac: ['#61479a', '#8f70c4', '#bf9fe6', '#e8d3fb'], lav: ['#5c4c86', '#8573b0', '#ae9fd4', '#d5cbee'],
  purple: ['#3a2262', '#5f3a92', '#8a58c2', '#c294ea'], blue: ['#26305f', '#38589c', '#5286c4', '#8fc2e4'], navy: ['#1a1c38', '#2a3157', '#3f4c7c', '#6475a6'], teal: ['#17474f', '#237276', '#3ba396', '#7ed3b6'], mint: ['#3a7f78', '#65b69a', '#9fe0b8', '#d6f7d6'], green: ['#1d4540', '#2d6b48', '#4c9450', '#86bd5c'], lime: ['#3f7a3a', '#74ab3f', '#aad655', '#dcf59a'],
  // the player: fair, sunny skin against dark plum-brown hair, so the face still reads at night
  farmer: ['#a05a4c', '#dc9670', '#f7c393', '#ffe4bd'], mop: ['#291a2c', '#432838', '#653a40', '#96594a'],
  tweed: ['#46332f', '#6e4f3a', '#94724c', '#bd9a68'], beige: ['#85674f', '#b8956a', '#dcc08c', '#f3e0b4'], mac: ['#5c4a3e', '#8b7355', '#b89c72', '#dcc698'], char: ['#1f1d2e', '#34324a', '#4d4d68', '#74768f'], uniform: ['#33364a', '#4f556b', '#737b8f', '#9ea6b3'], gold: ['#8a4a20', '#cf8a26', '#fbc93c', '#fff2a0'], glass: ['#33678c', '#5fa3c4', '#a5dcea', '#eefcff'], leather: ['#3b2430', '#5c3a38', '#805445', '#ab7a58'], maroon: ['#3f1a32', '#662742', '#93384c', '#c15f5c'],
};
export { INK, PAL };
