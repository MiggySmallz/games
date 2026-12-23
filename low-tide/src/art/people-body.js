// The walking figures, one layer of bold pixels at a time. Coordinates are relative: x 0 is the
// middle, and for bodies y 0 is the ground, for heads y 0 is the chin. Side views face right.
import { Pix, R, INK, col } from './people-kit.js';

export const W = 72, H = 84, FX = 36, FY = 76; // working area, and where the feet go
const EYE_FX = ['lovestruck', 'dizzy', 'giggles', 'dozy', 'zoomies'];

export class Spr extends Pix {
  constructor(o) { super(W, H); Object.assign(this, { fx: new Set(), v: 0, s: 0, skin: R.a, nEye: 0, mouthAt: null, eyesAt: [] }, o); this.eyeFx = EYE_FX.filter((k) => this.fx.has(k)); }
  off(x, y, fn) { this.with([1, 0, 0, 1, x, y], fn); }
  r(x, y, w, h, c) { this.rect(Math.round(x + this.T[4]), Math.round(y + this.T[5]), w, h, c); }
  d(x, y, c) { this.r(x, y, 1, 1, c); }
  // a chunky lit block with its corners knocked off
  block(x, y, w, h, c, cut = 1) { this.r(x + cut, y, w - cut * 2, h, c[2]); this.r(x, y + cut, w, h - cut * 2, c[2]); this.r(x, y + cut, 1, h - cut * 2, c[3]); this.r(x + cut, y, Math.max(1, (w - cut * 2) >> 1), 1, c[3]); this.r(x + w - 1, y + cut, 1, h - cut * 2, c[1]); if (w > 6) this.r(x + w - 2, y + cut + 1, 1, h - cut * 2, c[1]); this.r(x + cut, y + h - 1, w - cut * 2, 1, c[1]); }
  bx(x, y, w, h, r, c, o) { return this.box(x, y, w, h, r, c, { line: false, r: 5, ...o }); }
  el(x, y, rx, ry, c, o) { return this.ell(x, y, rx, ry, c, { line: false, ...o }); }
  bl(pts, c, o) { return this.blob(pts, c, { line: false, r: 4, ...o }); }
  ln(pts, c, w = 1) { return this.stroke(pts.map((v) => v + 0.5), w, c, { straight: true }); }
  skull(w, h, r = 4, o = {}) { const x = o.x ?? 0; this.bx(x - w / 2, -h, w, h, r, this.skin, { bias: 0.08, ...o }); }
  ears(w, y, o = {}) { const n = o.w ?? 2, k = o.h ?? 3, s = this.skin; if (this.v === 1) { this.r(-2, y, 2, k, s[1]); this.d(-1, y + 1, s[0]); return; } this.r(-w / 2 - n, y, n, k, s[2]); this.r(w / 2, y, n, k, s[1]); this.d(-w / 2 - 1, y + 1, s[0]); this.d(w / 2, y + 1, s[0]); }
  // w by h white with a dark pupil; lx, ly nudge the pupil. Effects take over the eyes.
  eye(x, y, w = 3, h = 4, lx = 1, ly = 1, o = {}) {
    if (this.v === 3) return; const n = this.nEye++, s = this.skin; this.eyesAt.push([x + this.T[4] + w / 2, y + this.T[5]]);
    let k = this.eyeFx.length ? this.eyeFx[n % this.eyeFx.length] : this.blink ? 'blink' : null;
    const my = y + (h >> 1), a = x + ((w - 3) >> 1);
    if (k === 'lovestruck') { this.r(x, y, w, h, s[2]); const L = w > 3 ? ['11011', '12111', '01110', '00100'] : ['101', '211', '010'], X = x + ((w - L[0].length + 1) >> 1); L.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '0') this.d(X + i, my - 1 + j - (w > 3 ? 1 : 0), r[i] === '2' ? '#ffb3c4' : '#e0305f'); }); return; }
    if (k === 'dizzy') { this.r(x, my - 2, Math.max(3, w), 4, '#ffffff'); for (const [i, j] of [[0, -2], [2, -2], [1, -1], [0, 0], [2, 0]]) this.d(a + i + (w < 3 ? 1 : 0), my + j, '#4b3a78'); return; }
    if (k === 'giggles') { this.r(x, y, w, h, s[2]); this.r(a - (w < 3 ? 0 : 0), my, 1, 1, INK); this.d(a + 1, my - 1, INK); this.d(a + 2, my, INK); return; }
    if (k === 'dozy' || k === 'blink') { this.r(x, y, w, h, s[k === 'dozy' ? 1 : 2]); this.r(x, my, w, 1, INK); return; }
    if (o.dot) { this.r(x, y, w, h, INK); return; }
    if (k === 'zoomies' || this.scared) { this.r(x - 1, y - 1, w + 1, h + 1, '#ffffff'); this.d(x + (w >> 1), my, INK); return; }
    this.r(x, y, w, h, '#ffffff'); this.r(x + w - 1, y + h - 1, 1, 1, '#d9d2d8'); this.r(x + lx, y + ly, w > 3 ? 2 : 1, Math.min(2, h - ly), INK);
    if (o.lid) this.r(x, y, w, o.lid, o.lidc ?? s[1]);
  }
  // what a mouth does when nothing odd is going on is up to each character: fn draws that
  mouth(x, y, w = 4, fn) {
    if (this.v === 3) return; const f = this.fx, m = this.v === 1; this.mouthAt = [x + this.T[4] + (m ? w - 1 : w / 2), y + this.T[5]];
    if (f.has('honking')) { const a = m ? x + w - 2 : x + w / 2 - 3; this.r(a, y - 2, m ? 7 : 6, 2, '#ffb765'); this.r(a - (m ? 0 : 1), y - 1, 8, 2, '#f5832f'); this.r(a, y + 1, m ? 6 : 6, 2, '#cc5526'); this.d(a + 1, y - 2, INK); return; }
    if (f.has('loud') || this.scared) { const a = m ? x : x + (w >> 1) - 3; this.r(a, y - 2, 6, 6, INK); this.r(a + 1, y - 1, 4, 4, '#8a2038'); this.r(a + 1, y - 1, 4, 1, '#ffffff'); this.r(a + 2, y + 2, 2, 1, '#ff9a94'); return; }
    if (f.has('giggles')) { const a = m ? x : x + (w >> 1) - 3; this.r(a, y - 1, 6, 1, INK); this.r(a, y, 6, 1, '#ffffff'); this.r(a + 1, y + 1, 4, 2, '#8a2038'); return; }
    if (f.has('hotbreath') || f.has('musical') || this.talk) { this.r(x + (w >> 1) - 1, y - 1, 3, 3, INK); this.d(x + (w >> 1), y, '#8a2038'); return; }
    if (f.has('chilly')) { this.r(x + (w >> 1) - 2, y - 1, 5, 3, INK); for (let i = 0; i < 5; i += 2) this.d(x + (w >> 1) - 2 + i, y, '#ffffff'); this.d(x + (w >> 1) - 1, y - 1, '#ffffff'); this.d(x + (w >> 1) + 1, y - 1, '#ffffff'); return; }
    if (fn) fn(); else this.r(x, y, w, 1, this.skin[0]);
  }
}

// ---- The body every figure starts from.
// b: w torso width, th torso height, l leg length, top, legs, shoes, sleeve, hand ramps, bare (shorts), coat (how far a coat hangs), gait
const BOB = [0, 1, 0, 1];
export function frame(b, v, s, walking, sneak) { // how the whole figure shifts on this step
  const g = b.gait ?? 'walk'; let y = !walking ? 0 : g === 'glide' || g === 'shuffle' ? 0 : BOB[s] * (g === 'bounce' ? 2 : 1); const x = walking && g === 'waddle' && v !== 1 ? [-1, 0, 1, 0][s] : 0;
  if (sneak) y = -Math.min(2, (b.l ?? 4) - 1) + (walking ? s & 1 : 0);
  return { x, y, hx: walking && g === 'stomp' && v === 1 ? 1 : x };
}
export function drawBody(p, b, F, walking, pose) {
  const { v, s, t } = p, sk = p.skin, { w = 10, th = 7, l = 4, top = R.blue, legs = R.navy, shoes = R.black, sleeve = top, hand = sk, coat = 0, lw = 3, dw = w - 2, aw = 2 } = b;
  const st = walking ? s : 1, ty = -l - th - F.y, tuck = (x, y, h, c, sc, toe, near = 1) => { p.r(x, y, lw, h, near ? c[2] : c[1]); p.r(x + lw - 1, y, 1, h, near ? c[1] : c[0]); p.r(x, y + h, lw + toe, b.boot ?? 1, near ? sc[2] : sc[1]); if (b.boot) p.r(x, y + h, 1, 1, sc[3]); };
  b.back?.(p, v, ty, F);
  const bh = b.boot ?? 1;
  if (v === 1) { // side: a proper stride
    const [f, bk] = !walking ? [[-1, 0], [-2, 0]] : [[[1, 0], [-4, 1]], [[-1, 0], [-3, 2]], [[-4, 1], [1, 0]], [[-3, 2], [-1, 0]]][st];
    for (const [q, near] of [[bk, 0], [f, 1]]) { const h = l - bh - q[1] + 1 + F.y; tuck(q[0] - ((lw - 3) >> 1), -l - 1 - F.y, h, legs, shoes, 1, near); }
  } else {
    const up = walking ? [[0, 2], [0, 0], [2, 0], [0, 0]][st] : [0, 0], gap = b.gap ?? 1;
    for (const k of [0, 1]) tuck(k ? gap : -gap - lw, -l - 1 - F.y, l - bh - up[k] + 1 + F.y, legs, shoes, 0);
  }
  p.off(F.x, 0, () => {
    const arms = (behind) => {
      const len = Math.max(3, th - 2), fwd = walking ? [2, 0, -2, 0][st] : 0;
      if (pose === 'caught') { if (behind) return; const q = Math.max(w / 2 + 1, 9); for (const k of [-1, 1]) { const x = v === 1 ? 5 + k * 5 : k * q; p.ln([v === 1 ? k : k * (w / 2 - 1), ty + 2, x, ty - 2, x, ty - 6], sleeve[k < 0 ? 2 : 1], aw + 1); p.r(x - 1, ty - 9, 3, 3, hand[k < 0 ? 3 : 2]); } return; }
      if (pose === 'carry' || pose === 'water' || pose === 'dig') {
        const lift = pose === 'dig' ? (p.k < 0.5 ? -4 : 2) : 1;
        if (v === 1) { if (!behind) { p.ln([0, ty + 3, 5, ty + 3 + lift], sleeve[1], 3); p.r(5, ty + 2 + lift, 2, 2, hand[2]); } return; }
        if (behind) return; for (const k of [-w / 2 - 1, w / 2 - 1]) { p.r(k, ty + 2, aw, 3, sleeve[v === 0 ? 2 : 1]); if (v === 0) p.r(k + (k < 0 ? 1 : -1), ty + 4 + (lift > 1 ? 1 : 0), 2, 2, hand[2]); } return;
      }
      if (v === 1) { if (behind) { p.ln([1, ty + 2, 1 - fwd * 1.5, ty + 1 + len], sleeve[0], 2); return; } const x = fwd * 1.5; p.ln([0, ty + 2, x, ty + len], sleeve[1], 3); p.ln([-1, ty + 2, x - 1, ty + len], sleeve[2], 2); p.r(x - 1, ty + len + 1, 2, 2, hand[2]); return; }
      if (behind) return; const a = walking ? [1, 0, -1, 0][st] : 0;
      for (const k of [-1, 1]) { const x = k < 0 ? -w / 2 - aw + 1 : w / 2 - 1, d = a * k; p.r(x, ty + 1, aw, len + d, k < 0 ? sleeve[2] : sleeve[1]); if (k < 0) p.r(x, ty + 1, 1, len + d, sleeve[3]); p.r(x + (k < 0 ? aw : -1), ty + 2, 1, len - 1, sleeve[0]); p.r(x, ty + 1 + len + d, aw, 2, k < 0 ? hand[2] : hand[1]); }
    };
    if (b.arms !== false) arms(true);
    const dv = v === 1 ? dw : w; p.block(-dv / 2, ty, dv, th + coat + 1, top); if (coat) { p.r(-dv / 2 - 1, ty + th, dv + 2, coat, top[2]); p.r(dv / 2 - 1, ty + th, 2, coat, top[1]); p.r(-dv / 2 - 1, ty + th + coat - 1, dv + 2, 1, top[1]); if (v === 0) p.r(0, ty + th - 1, 1, coat + 1, top[0]); }
    b.wear?.(p, v, ty, F);
    if (b.arms !== false) arms(false);
    b.front?.(p, v, ty, F);
    if (pose === 'dig') hoe(p, v, ty); if (pose === 'water') wateringCan(p, v, ty);
  });
  return ty;
}
function hoe(p, v, ty) {
  const up = p.k < 0.5, c = '#bf8450', m = R.silver;
  if (v === 1) { if (up) { p.ln([3, ty + 4, 8, ty - 10], c, 2); p.r(7, ty - 13, 6, 3, m[2]); p.r(7, ty - 13, 6, 1, m[3]); } else { p.ln([2, ty + 1, 13, ty + 8], c, 2); p.r(12, ty + 7, 3, 5, m[2]); p.r(12, ty + 7, 1, 5, m[3]); } return; }
  const y = v === 3 ? -1 : 1; if (up) { p.ln([5, ty + 4, 10, ty - 8], c, 2); p.r(8, ty - 12, 6, 3, m[2]); p.r(8, ty - 12, 6, 1, m[3]); } else if (y > 0) { p.r(-1, ty + 4, 2, 9, c); p.r(-3, ty + 12, 6, 3, m[2]); p.r(-3, ty + 12, 6, 1, m[3]); } else { p.ln([5, ty + 4, 10, ty - 1], c, 2); p.r(9, ty - 4, 5, 3, m[2]); p.r(9, ty - 4, 5, 1, m[3]); }
}
function wateringCan(p, v, ty) {
  const m = R.silver, wob = p.k < 0.5 ? 0 : 1, w = ['#a5dcea', '#eefcff'];
  if (v === 1) { p.block(5, ty + 2, 6, 5, m, 0); p.ln([5, ty + 1, 7, ty - 1, 10, ty + 1], m[1]); p.ln([11, ty + 5, 14, ty + 2], m[1], 2); p.r(14, ty + 1, 2, 3, m[3]); for (let i = 0; i < 4; i++) p.r(16 + (i & 1), ty + 3 + i * 2 + wob, 1, 1, w[i & 1]); p.r(14, ty + 6 + wob, 1, 1, w[0]); return; }
  if (v === 3) { p.r(3, ty - 1, 5, 4, m[1]); return; }
  p.block(-3, ty + 4, 6, 5, m, 0); p.r(-1, ty + 9, 2, 2, m[1]); p.r(-2, ty + 10, 4, 1, m[3]); for (let i = 0; i < 4; i++) p.d(-2 + i, ty + 12 + ((i + wob) & 1), w[i & 1]);
}
export { R, INK, col };
