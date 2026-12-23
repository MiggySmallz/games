// Eyes, brows, mouths and so on. Every character places and shapes their own; these helpers
// only make moods and effects bend whatever face they are given.
import { Pix, R, INK, col, INKN, blend } from './people-kit.js';

const EYE_FX = ['lovestruck', 'dizzy', 'giggles', 'dozy', 'zoomies'];
const MAW = '#4a1730', MAW2 = '#6e2340', TONGUE = ['#8f2f4a', '#c9485f', '#ee7480', '#ffa79c'];

export class Face extends Pix {
  constructor(mood = 'plain', fx = [], o = {}) {
    super(64, 64); this.mood = mood; this.fx = new Set(fx); this.o = o; this.skin = R.a; this.cx = 32;
    this.A = { eyes: [], mouth: null, nose: null }; // where things ended up, for effects to hang on to
    this.eyeFx = EYE_FX.filter((k) => this.fx.has(k)); this.nEye = 0;
  }
  // ---- eyes. lid/low: how far each lid covers (0-1). look: where the pupil points, -1..1.
  eye(x, y, rx, ry = rx, o = {}) {
    const n = this.nEye++, side = o.side ?? (x < this.cx ? 1 : -1), m = this.mood, sk = o.skin ?? this.skin; // side: +1 when the nose is to the right
    let { lid = 0.15, low = 0, look = [0, 0], pup = Math.min(rx, ry) * 0.5, iris, slant = 0 } = o;
    this.A.eyes.push({ x, y, rx, ry, side });
    const kind = this.eyeFx.length ? this.eyeFx[n % this.eyeFx.length] : this.o.blink ? 'blink' : null;
    if (kind && this.fxEye(kind, x, y, rx, ry, sk)) return;
    if (m === 'happy') { low = Math.max(low, 0.3) + 0.08; lid *= 0.6; }
    if (m === 'cross') { lid = Math.max(lid, 0.28) + 0.05; slant += 0.5; pup *= 0.85; }
    if (m === 'shock') { rx *= 1.1; ry *= 1.2; lid = low = slant = 0; pup *= 0.55; }
    if (m === 'silly') { if (n % 2) { lid = Math.max(lid, 0.35); low = Math.max(low, 0.2); } else { rx *= 1.15; ry *= 1.2; lid = low = 0; } look = [side * 0.75, n % 2 ? 0.5 : -0.4]; slant = 0; }
    const M = this.ell(x, y, rx, ry, R.eye, { bias: 0.25, rot: o.rot });
    const px = x + look[0] * (rx - pup * 0.8), py = y + look[1] * (ry - pup * 0.8);
    if (iris) { this.ell(px, py, pup + 1.3, pup + 1.3, iris, { line: false, clip: M }); }
    this.ell(px, py, pup, pup, INK, { line: false, clip: M });
    if (pup > 1.2) this.ell(px - pup * 0.45, py - pup * 0.5, Math.max(0.55, pup * 0.33), Math.max(0.55, pup * 0.33), '#ffffff', { line: false, clip: M });
    this.lids(M, x, y, rx, ry, lid, low, slant * side, sk);
    if (o.lash) for (const d of o.lash) this.stroke([x + side * -rx * 0.75, y - ry * 0.55, x + side * -(rx + d[0]), y - ry * 0.55 - d[1]], 1, INK);
  }
  lids(M, x, y, rx, ry, lid, low, slant, sk) {
    const inv = this._inv(), S = sk.map(col);
    for (let i = 0; i < M.length; i++) if (M[i]) {
      const [lx, ly] = inv((i % 64) + 0.5, ((i / 64) | 0) + 0.5), u = (lx - x) / rx, v = (ly - y) / ry, top = -1 + lid * 2 + slant * u * 0.6, bot = 1 - low * 2, px = 1 / (ry * this.scale);
      if (lid > 0 && v < top) this.b[i] = v > top - px * 1.15 ? INKN : S[v < top - px * 4 ? 2 : 1];
      else if (low > 0 && v > bot) this.b[i] = v < bot + px * 1.1 ? S[0] : S[2];
    }
  }
  fxEye(kind, x, y, rx, ry, sk = this.skin) {
    const r = Math.max(rx, ry, 3.6);
    if (kind === 'lovestruck') { const k = r * 1.25; this.blob([x, y + k, x, y + k, x - k, y - k * 0.1, x - k * 0.85, y - k * 0.8, x - k * 0.35, y - k * 0.85, x, y - k * 0.35, x, y - k * 0.35, x + k * 0.35, y - k * 0.85, x + k * 0.85, y - k * 0.8, x + k, y - k * 0.1], ['#a81f4e', '#e83f6a', '#ff6f8c', '#ffd0d4']); return true; }
    if (kind === 'dizzy') { const k = r * 1.1; this.ell(x, y, k, k, R.eye, { bias: 0.3 }); const p = []; for (let a = 0; a < 15; a++) { const q = (a / 14) * k * 0.82, t = a * 0.95; p.push(x + Math.cos(t) * q, y + Math.sin(t) * q); } this.stroke(p, 1, '#4b3a78'); return true; }
    if (kind === 'giggles') { this.ell(x, y, rx, ry, sk[2], { line: false }); this.stroke([x - r, y + r * 0.45, x - r * 0.55, y - r * 0.25, x, y - r * 0.5, x + r * 0.55, y - r * 0.25, x + r, y + r * 0.45], 2, INK); return true; }
    if (kind === 'dozy') { this.ell(x, y, rx, ry, sk, { bias: -0.1 }); this.stroke([x - rx, y + ry * 0.1, x, y + ry * 0.62, x + rx, y + ry * 0.1], 1.9, INK); return true; }
    if (kind === 'blink') { this.ell(x, y, rx, ry, sk, { line: false, bias: -0.1 }); this.stroke([x - rx, y + ry * 0.1, x, y + ry * 0.45, x + rx, y + ry * 0.1], 1, INK); return true; }
    if (kind === 'zoomies') { const M = this.ell(x, y, r * 1.25, r * 1.25, R.eye, { bias: 0.4 }); for (const a of [0.4, 2.2, 3.6, 5.2]) this.stroke([x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, x + Math.cos(a + 0.3) * r * 0.65, y + Math.sin(a + 0.3) * r * 0.65], 1, '#e8566a', { clip: M }); this.ell(x, y, 1, 1, INK, { line: false }); return true; }
    return false;
  }
  // Lenses and visors hide the eyes, so only the special ones show through.
  lensEye(x, y, r) { const n = this.nEye++; this.A.eyes.push({ x, y, rx: r, ry: r, side: x < this.cx ? 1 : -1 }); if (this.eyeFx.length) this.fxEye(this.eyeFx[n % this.eyeFx.length], x, y, r, r); }
  brow(x1, y1, x2, y2, w, ramp, o = {}) { // give the end nearest the nose first
    const m = this.mood, left = x1 < this.cx || x2 < this.cx, d = m === 'cross' ? [2.6, -1] : m === 'shock' ? [-3.5, -3] : m === 'happy' ? [-1.8, -0.8] : m === 'silly' ? (left ? [-3, -4] : [1.5, 0]) : [0, 0];
    y1 += d[0]; y2 += d[1];
    return this.stroke([x1, y1, (x1 + x2) / 2, (y1 + y2) / 2 - (o.arch ?? 1), x2, y2], w, ramp, { line: o.line ?? false, ...o });
  }
  cheek(x, y, r, c = '#f0787a', t = 0.45) { const M = this.maskEll(x, y, r, r * 0.8); for (let i = 0; i < M.length; i++) if (M[i] && this.b[i]) this.b[i] = blend(this.b[i], c, t); }
  ear(x, y, rx, ry, o = {}) { const sk = o.skin ?? this.skin; this.ell(x, y, rx, ry, sk, { rot: o.rot ?? 0 }); this.ell(x + (x < this.cx ? 0.6 : -0.6), y + 0.4, rx * 0.5, ry * 0.55, sk[0], { line: false, rot: o.rot ?? 0 }); }
  nose(x, y) { this.A.nose = { x, y }; }
  wrinkle(pts, c = this.skin[1]) { this.stroke(pts, 1, c); }
  shoulders(ramp, o = {}) { const { y = 50, l = 4, r = 60, n = 11 } = o, c = o.cx ?? this.cx; return this.blob([l - 2, 74, l, y + 9, l + 7, y + 3, c - n, y, c + n, y, r - 7, y + 3, r, y + 9, r + 2, 74], ramp, { r: 9, ...o }); }
  neck(w, y0, y1, o = {}) { const c = o.cx ?? this.cx; this.poly([c - w / 2, y0, c + w / 2, y0, c + w / 2 + 1, y1, c - w / 2 - 1, y1], this.skin, { bias: -0.25, ...o }); }

  // ---- mouths. w: width. curve: + is a smile. teeth: full gap buck few perfect gold none
  mouth(x, y, w, o = {}) {
    this.A.mouth = { x, y, w };
    const f = this.fx, m = this.mood, { curve = 1, tilt = 0, teeth = 'full', h = w * 0.55, lip } = o, big = o.big ?? 1;
    if (f.has('honking')) return this.bill(x, y, Math.max(w * 0.62, 9));
    if (f.has('loud')) return this.maw(x, y - 1, Math.max(w * 1.15, 20) * big, Math.max(h * 1.6, 18) * big, { curve: 0, teeth, loud: true, lip });
    if (f.has('giggles')) return this.maw(x, y - 1, Math.max(w * 1.05, 15), Math.max(h * 1.15, 9), { curve: 2.5, tilt, teeth, lip });
    if (f.has('hotbreath')) return this.maw(x, y - 1, Math.max(w * 0.6, 9), 8, { curve: 0, teeth: 'none', round: true, hot: true });
    if (f.has('chilly')) return this.clench(x, y, Math.max(w * 0.85, 11), 5, true);
    if (f.has('musical')) { this.ell(x, y + 1, 3.4, 3.6, TONGUE); this.ell(x, y + 1.2, 1.5, 1.7, MAW, { line: false }); return; }
    if (f.has('dozy')) { this.maw(x, y, Math.max(w * 0.45, 6), 5, { curve: 0, teeth: 'none', round: true }); this.stroke([x + w * 0.2, y + 3, x + w * 0.24, y + 9], 1.8, '#a5dcea'); this.dot(x + w * 0.2, y + 6, '#eefcff'); return; }
    if (this.o.talk) return this.maw(x, y, Math.max(w * 0.7, 8), Math.max(h * 0.7, 6), { curve: curve * 0.5, tilt, teeth, lip });
    if (m === 'happy') return this.maw(x, y - 1, Math.max(w * 1.1, 12), Math.max(h, 7), { curve: 2.6, tilt, teeth, lip });
    if (m === 'cross') return this.clench(x, y + 1, Math.max(w * 0.95, 10), 5);
    if (m === 'shock') return this.maw(x, y - 1, Math.max(w * 0.5, 8), Math.max(h * 1.1, 10), { curve: 0, teeth: teeth === 'buck' ? 'buck' : 'none', round: true, lip });
    if (m === 'silly') { this.maw(x, y - 1, Math.max(w * 1.05, 12), Math.max(h * 0.8, 6), { curve: 2.2, tilt: tilt + 1.5, teeth, tongue: false, lip }); const tx = x + w * 0.2; this.blob([tx - 3, y + 2, tx + 3, y + 2, tx + 3.6, y + 8, tx, y + 11, tx - 3.4, y + 8], TONGUE); this.stroke([tx, y + 3, tx, y + 7], 1, TONGUE[0]); return; }
    if (o.open) return this.maw(x, y, w, h, { curve, tilt, teeth, lip, round: o.round, tongue: o.tongue });
    if (lip) this.blob([x - w / 2, y - curve + tilt, x - w * 0.2, y - 2.2, x, y - 1.2, x + w * 0.2, y - 2.2, x + w / 2, y - curve - tilt, x + w * 0.2, y + 2.6 + curve * 0.4, x - w * 0.2, y + 2.6 + curve * 0.4], lip, { line: 'under', lineCol: lip[0] });
    this.stroke([x - w / 2, y - curve + tilt, x - w * 0.22, y + curve * 0.35 + tilt * 0.4, x + w * 0.22, y + curve * 0.35 - tilt * 0.4, x + w / 2, y - curve - tilt], 1, INK);
    if (!lip && !o.bare) this.stroke([x - w * 0.18, y + 3 + curve * 0.4, x + w * 0.18, y + 3 + curve * 0.4], 1, this.skin[1]);
  }
  maw(x, y, w, h, o) {
    const c = o.curve ?? 0, t = o.tilt ?? 0;
    const pts = o.round ? [x - w * 0.5, y + h * 0.4, x - w * 0.36, y + h * 0.05, x, y - h * 0.08, x + w * 0.36, y + h * 0.05, x + w * 0.5, y + h * 0.4, x + w * 0.36, y + h * 0.85, x, y + h, x - w * 0.36, y + h * 0.85]
      : o.loud ? [x - w * 0.42, y - h * 0.12, x, y - h * 0.24, x + w * 0.42, y - h * 0.12, x + w * 0.5, y + h * 0.4, x + w * 0.3, y + h * 0.74, x, y + h * 0.8, x - w * 0.3, y + h * 0.74, x - w * 0.5, y + h * 0.4]
        : [x - w / 2, y - c + t, x - w / 2, y - c + t, x - w * 0.2, y + 0.4 + t * 0.4, x + w * 0.2, y + 0.4 - t * 0.4, x + w / 2, y - c - t, x + w / 2, y - c - t, x + w * 0.36, y + h * 0.62, x, y + h, x - w * 0.36, y + h * 0.62];
    const lips = o.lip; if (lips) this.blob(pts.map((v, i) => (i % 2 ? v + Math.sign(v - y - h * 0.4) * 1.5 : v + Math.sign(v - x) * 1.6)), lips);
    const M = this.blob(pts, o.hot ? '#ff8a2a' : MAW);
    if (o.hot) { this.ell(x, y + h * 0.55, w * 0.24, h * 0.3, '#ffe98a', { line: false, clip: M }); return; }
    this.ell(x, y + h * 0.35, w * 0.3, h * 0.25, MAW2, { line: false, clip: M });
    if (o.tongue !== false) { const b = o.loud ? y + h * 0.72 : y + h; this.ell(x + w * 0.04, b, w * 0.3, h * 0.33, TONGUE, { line: false, clip: M }); }
    if (o.loud) { this.stroke([x, y - h * 0.2, x, y + h * 0.02], 1.2, TONGUE[1], { clip: M }); this.ell(x, y + h * 0.06, 1.5, 1.7, TONGUE[2], { line: false, clip: M }); }
    this.teeth(M, x, o.teeth ?? 'full', Math.max(2, Math.min(4, h * 0.3)));
  }
  teeth(M, x, kind, th) { // hang a row of teeth from the top edge of a mouth
    if (kind === 'none') return;
    const s = this.scale, [cx] = this.at(x, 0), T = Math.max(1, Math.round((kind === 'perfect' ? th * 1.6 : th) * s)), W = Math.max(2, Math.round((kind === 'perfect' ? 3 : 4) * s)), A = col('#fffdf2'), B = col('#cfc6cf');
    for (let X = 0; X < 64; X++) {
      let Y = 0; while (Y < 64 && !M[Y * 64 + X]) Y++; if (Y === 64) continue;
      const k = Math.floor(X - cx + 100 * W + W / 2), n = Math.floor(k / W) - 100, edge = k % W === 0;
      if (kind === 'gap' && n === 0) continue;
      if (kind === 'buck' && (n < -1 || n > 0)) continue;
      if (kind === 'few' && n !== -1 && n !== 2 && n !== 1) continue;
      const len = T + (kind === 'buck' ? 2 : 0) - (kind === 'few' && n === 2 ? 1 : 0), c = kind === 'gold' && n === 1 ? col('#fbc93c') : edge ? B : A;
      for (let j = 0; j < len; j++) if (M[(Y + j) * 64 + X]) this.b[(Y + j) * 64 + X] = c;
      if (kind === 'perfect') { let y = 63; while (y > Y && !M[y * 64 + X]) y--; for (let j = 0; j < T * 0.6; j++) if (y - j > Y + T) this.b[(y - j) * 64 + X] = c; }
    }
  }
  clench(x, y, w, h, shiver) {
    const M = this.blob([x - w / 2, y + h * 0.7, x - w * 0.34, y - h * 0.3, x, y - h * 0.5, x + w * 0.34, y - h * 0.3, x + w / 2, y + h * 0.7, x + w * 0.3, y + h * 0.55, x, y + h * 0.4, x - w * 0.3, y + h * 0.55], '#fffdf2');
    const [cx] = this.at(x, y), [, cy] = this.at(x, y); for (let i = 0; i < M.length; i++) if (M[i]) { const X = i % 64, Y = (i / 64) | 0, z = shiver ? ((X >> 1) & 1) : 0; if (Y === Math.round(cy) + z || (Math.abs(Math.round(X - cx)) % 3 === 0)) this.b[i] = col('#9a8fa8'); }
  }
  bill(x, y, w) { // a goose's, worn with pride
    const O = R.orange; this.ell(x, y, w * 0.95, w * 0.5, ['#b9b4c9', '#dcd8e2', '#f6f3ee', '#ffffff'], {});
    this.blob([x - w * 0.7, y + 1, x, y + 0.5, x + w * 0.7, y + 1, x + w * 0.55, y + w * 0.75, x, y + w * 1.0, x - w * 0.55, y + w * 0.75], O, { bias: -0.45 });
    this.blob([x - w * 0.85, y - 1, x - w * 0.3, y - w * 0.5, x + w * 0.3, y - w * 0.5, x + w * 0.85, y - 1, x + w * 0.62, y + w * 0.3, x, y + w * 0.52, x - w * 0.62, y + w * 0.3], O);
    this.dot(x - 2, y - w * 0.18, O[0]); this.dot(x + 2, y - w * 0.18, O[0]);
  }
}
