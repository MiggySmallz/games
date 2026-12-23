// Everyone in Mizzle Bay at walking size. b: the body (see drawBody). head(p, v): v is 0 front, 1 side, 3 back.
import { R, INK } from './people-body.js';

const { a, b, c } = R;
const smile = (p, x, y, w, k = p.skin[0]) => { p.r(x + 1, y + 1, w - 2, 1, k); p.d(x, y, k); p.d(x + w - 1, y, k); };
const grin = (p, x, y, w, h = 2) => { p.r(x, y, w, 1, '#ffffff'); p.r(x + (w > 4 ? 1 : 0), y + 1, w > 4 ? w - 2 : w, h - 1, '#8a2038'); };
const buttons = (p, ty, n, k, x = 0) => { for (let i = 0; i < n; i++) p.d(x, ty + 2 + i * 2, k); };

export const FOLK = {
  player: {
    skin: R.farmer, b: { w: 10, th: 7, l: 5, top: R.blue, legs: R.leather, shoes: R.green, boot: 3, gait: 'bounce', wear(p, v, ty) { p.r(-3, ty, 6, 1, R.blue[3]); if (v === 0) { p.r(1, ty + 3, 3, 3, R.red[2]); p.d(1, ty + 3, R.red[3]); p.d(3, ty + 5, R.red[1]); for (const x of [-4, -2]) p.d(x, ty + 5, R.blue[1]); } if (v === 1) p.r(0, ty + 5, 2, 1, R.blue[1]); if (v === 3) { p.r(-3, ty + 3, 2, 2, R.yellow[2]); p.d(2, ty + 5, R.blue[1]); } } },
    head(p, v) {
      const h = R.mop;
      p.bl([-8, -8, -8, -3, -5, -1, 5, -1, 8, -3, 8, -9, 0, -14], h);
      if (v !== 3) p.skull(12, 11, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.ears(12, -6); p.eye(-5, -7, 4, 4, 1); p.eye(1, -7, 3, 3, 1); p.r(-1, -3, 2, 1, R.farmer[1]); p.mouth(-2, -2, 5, () => smile(p, -2, -3, 5, INK)); p.d(4, -3, '#6b3f3c'); }
      if (v === 1) { p.r(-7, -9, 6, 7, h[2]); p.ears(12, -6); p.eye(3, -7, 3, 4, 2); p.r(7, -5, 2, 2, R.farmer[2]); p.d(8, -4, R.farmer[1]); p.mouth(4, -2, 3); }
      p.bl([-8, -8, -8, -12, -4, -14, -3, -16, 1, -14, 4, -16, 5, -13, 8, -11, 8, -7, 5, -9, 3, -7, 0, -9, -3, -7, -5, -9], h);
      if (v === 3) { p.bl([-8, -12, 0, -14, 8, -11, 8, -4, 5, -1, 2, -3, -1, -1, -4, -3, -7, -2], h); p.ln([-3, -10, -4, -5], h[1]); p.ln([2, -10, 3, -5], h[1]); }
      const L = v === 3 ? -6 : 3; p.r(L, -17, 3, 2, R.lime[2]); p.d(L + 2, -18, R.lime[3]); p.d(L, -15, R.lime[1]);
    },
  },
  norbert: {
    skin: R.ruddy, b: { w: 14, th: 8, l: 3, dw: 13, top: R.yellow, legs: R.navy, shoes: R.black, gait: 'waddle', coat: 1, wear(p, v, ty) { if (v === 0) buttons(p, ty + 4, 2, R.yellow[0]); if (v === 3) p.r(-3, ty + 3, 6, 1, R.yellow[1]); } },
    head(p, v) {
      const w = R.white, y = R.yellow;
      if (v !== 3) p.skull(12, 10, 4);
      if (v === 0) { p.eye(-4, -8, 2, 2, 1, 1); p.eye(2, -9, 3, 3, 0); p.bl([-7, -5, -8, 1, -4, 4, 0, 6, 4, 4, 8, 1, 7, -5, 3, -3, -3, -3], w); p.mouth(-2, 0, 4, () => p.r(-2, 0, 4, 1, '#8a2038')); p.r(-6, -4, 5, 2, w[3]); p.r(1, -4, 5, 2, w[2]); p.el(0, -5, 2.4, 2.2, ['#8a2f4a', '#cf4a4f', '#f0705c', '#ffb59a']); }
      if (v === 1) { p.eye(3, -8, 2, 3, 1); p.bl([-5, -6, -5, 0, 0, 4, 6, 4, 9, 0, 8, -4, 2, -3], w); p.mouth(5, 0, 3); p.r(3, -4, 6, 2, w[3]); p.el(7.5, -5, 2.4, 2, ['#8a2f4a', '#cf4a4f', '#f0705c', '#ffb59a']); }
      if (v === 3) p.bl([-7, -8, -7, -1, 0, 3, 7, -1, 7, -8], w);
      p.bl([-6, -8, -6, -13, 0, -16, 6, -13, 6, -8], y); p.bl(v === 1 ? [-11, -4, -8, -9, 0, -10, 9, -9, 10, -7, 0, -7, -8, -4] : [-11, -6, -8, -10, 0, -11, 8, -10, 11, -6, 5, -8, 0, -9, -5, -8], y, { r: 2 }); p.r(-5, -10, 10, 1, y[1]);
    },
  },
  dot: {
    skin: a, b: { w: 14, th: 7, l: 3, dw: 12, top: R.white, legs: R.brown, shoes: R.red, gait: 'waddle', coat: 1, wear(p, v, ty) { if (v === 3) { p.r(-7, ty + 4, 14, 1, R.red[2]); p.r(-1, ty + 4, 3, 3, R.red[1]); return; } const x0 = v === 1 ? 0 : -5, w = v === 1 ? 6 : 10; for (let i = 0; i < w; i++) p.r(x0 + i, ty + 1, 1, 8, (i >> 1) % 2 ? R.white[2] : R.red[2]); } },
    head(p, v) {
      const h = R.brown;
      p.bl([-9, -9, -7, -12, 0, -13, 7, -12, 9, -9, 8, -5, -8, -5], h);
      if (v !== 3) p.bx(-8 + (v === 1 ? 1 : 0), -10, 16 - (v === 1 ? 1 : 0), 11, 4, a, { bias: 0.08 });
      if (v === 0) { p.eye(-5, -8, 3, 4, 1); p.eye(2, -8, 3, 4, 1); p.r(-7, -4, 3, 2, '#f58a94'); p.r(4, -4, 3, 2, '#ee7480'); p.d(0, -5, a[1]); p.mouth(-3, -3, 7, () => grin(p, -3, -3, 7, 2)); for (const x of [-10, 8]) { p.r(x, -4, 2, 4, R.gold[2]); p.d(x + (x > 0 ? 0 : 1), -3, INK); } }
      if (v === 1) { p.r(-7, -9, 5, 6, h[2]); p.ears(14, -6); p.r(-2, -3, 2, 3, R.gold[2]); p.eye(3, -8, 3, 4, 2); p.r(2, -4, 3, 2, '#f58a94'); p.r(8, -5, 1, 2, a[2]); p.mouth(5, -3, 4, () => grin(p, 5, -3, 3, 2)); }
      if (v === 3) { p.bl([-9, -9, 0, -13, 9, -9, 8, -1, 0, 1, -8, -1], h); for (const [x, y] of [[-5, -6], [0, -4], [5, -6]]) p.el(x, y, 2.6, 2.4, h); }
      p.r(-6, -14, 13, 4, R.white[2]); p.r(-7, -16, 3, 4, R.white[3]); p.r(5, -16, 3, 4, R.white[1]); p.r(-1, -16, 3, 3, R.white[2]); p.r(-6, -11, 13, 1, R.red[2]);
    },
  },
  ozzy: {
    skin: ['#7f4238', '#b9704a', '#e29b62', '#f8c98d'], b: { w: 9, th: 8, l: 7, top: R.purple, legs: R.black, shoes: ['#7f4238', '#b9704a', '#e29b62', '#f8c98d'], sleeve: R.pink, wear(p, v, ty) { const k = ['#f2657e', '#fbc93c', '#53b8a0', '#5286c4', '#a45bc8']; const W = v === 1 ? 7 : 9; for (let y = 0; y < 6; y++) for (let x = 0; x < W; x++) if (!((y === 0) && (x === 0 || x === W - 1))) p.d(-(W >> 1) + x - (v === 1 ? 0 : 0), ty + y, k[Math.floor(Math.hypot(x - 3, y - 3) * 0.9 + Math.atan2(y - 3, x - 3) + 10) % 5]); p.r(-(W >> 1), ty + 6, W, 3, R.black[2]); p.r(-(W >> 1), ty + 6, W, 1, R.black[3]); if (v !== 1) { p.r(-5, ty + 7, 2, 4, R.black[1]); p.r(3, ty + 7, 2, 4, R.black[1]); } } },
    head(p, v) {
      const h = R.blonde, s = p.skin;
      p.bl([-6, -12, -7, -4, -5, -1, 5, -1, 7, -4, 6, -12], h);
      if (v !== 3) { p.bx(-4 + (v === 1 ? 1 : 0), -12, 9, 13, 4, s, { bias: 0.1 }); }
      if (v === 0) { p.eye(-3, -7, 3, 3, 1, 1, { lid: 1 }); p.eye(2, -7, 3, 3, 1, 1, { lid: 1 }); p.r(0, -5, 2, 2, s[3]); p.r(-1, -4, 4, 1, '#f4fbff'); p.mouth(-1, -2, 4, () => smile(p, -1, -2, 4)); p.r(0, 1, 2, 2, h[2]); }
      if (v === 1) { p.r(-6, -11, 6, 9, h[2]); p.r(-6, -11, 1, 9, h[3]); p.eye(3, -7, 3, 3, 1, 1, { lid: 1 }); p.r(6, -5, 2, 1, '#f4fbff'); p.d(6, -4, s[2]); p.mouth(4, -2, 3); p.r(4, 1, 2, 2, h[2]); }
      p.bl(v === 1 ? [-7, -7, -7, -13, -1, -16, 5, -14, 7, -10, 5, -7, 2, -10, -2, -8] : [-7, -5, -7, -13, -1, -16, 6, -13, 7, -5, 5, -9, 1, -10, -2, -6, -4, -9], h);
      if (v === 3) { p.bl([-7, -13, 0, -15, 7, -13, 7, -2, 3, 0, 0, -2, -3, 0, -7, -2], h); p.ln([-2, -11, -3, -3], h[1]); p.ln([3, -11, 3, -3], h[1]); }
    },
  },
  ivy: {
    skin: b, b: { w: 9, th: 7, l: 5, top: R.teal, legs: R.teal, shoes: R.white, gait: 'shuffle', wear(p, v, ty) { if (v === 0) { p.r(-1, ty, 2, 2, b[2]); p.r(1, ty + 3, 2, 2, '#ffffff'); p.d(1, ty + 3, R.red[2]); } }, front(p, v, ty) { if (v === 3) return; const x = v === 1 ? 5 : -7; p.r(x, ty + 3, 4, 4, '#ffffff'); p.r(x, ty + 3, 4, 1, R.brown[1]); p.d(x + 3, ty + 6, R.white[1]); p.r(x + (v === 1 ? -1 : 4), ty + 4, 1, 2, '#ffffff'); p.d(x + 1 + (p.s & 1), ty + 1, '#e3e8ea'); p.d(x + 2 - (p.s & 1), ty - 1, '#e3e8ea'); } },
    head(p, v) {
      const h = R.black, E = ['#7a4a66', '#8a5a70'];
      p.el(1, -14, 3.6, 3, h); p.r(3, -17, 1, 4, R.yellow[2]); p.d(-3, -16, R.red[2]); p.d(-2, -15, R.red[2]);
      if (v !== 3) p.skull(12, 11, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.ears(12, -6); for (const x of [-5, 1]) { p.r(x, -7, 4, 5, E[1]); p.eye(x, -8, 4, 4, 1, 2, { lid: 1, lidc: E[0] }); p.r(x + 1, -3, 2, 1, E[0]); } p.d(0, -4, b[1]); p.mouth(-1, -1, 4, () => { p.r(-1, -2, 3, 1, INK); p.d(2, -1, INK); }); }
      if (v === 1) { p.ears(12, -6); p.r(2, -7, 4, 5, E[1]); p.eye(3, -7, 3, 3, 2, 1, { lid: 1, lidc: E[0] }); p.r(7, -5, 1, 2, b[2]); p.mouth(4, -2, 3); }
      p.bl(v === 1 ? [-6, -2, -7, -8, -4, -12, 2, -13, 7, -11, 7, -8, 2, -9, -1, -5, -4, -2] : [-7, -4, -7, -10, -3, -13, 3, -13, 7, -10, 7, -4, 5, -8, 0, -10, -5, -8], h);
      if (v === 3) p.bl([-7, -10, 0, -13, 7, -10, 7, -4, 3, 0, -3, 0, -7, -4], h); p.d(7, -11, h[1]); p.d(8, -12, h[1]); p.d(-8, -11, h[1]);
    },
  },
  barry: {
    skin: a, b: { w: 8, th: 8, l: 6, top: R.green, legs: R.tweed, shoes: R.maroon, sleeve: R.white, gait: 'bounce',
      back(p, v, ty) { const s = p.s, drum = (x) => { p.el(x, ty + 3, 8.5, 8, R.red); p.el(x, ty + 3, 6.6, 6, R.white); }; if (v === 0) { drum(0.5); } if (v === 1) { p.bx(-11, ty - 4, 8, 14, 3, R.red); p.r(-10, ty - 3, 1, 12, R.white[2]); p.r(-4, ty - 3, 1, 12, R.white[1]); p.ln([-7, ty - 4, -3, ty - 7 + (s & 1) * 2], R.leather[2]); p.r(-3, ty - 8 + (s & 1) * 2, 2, 2, R.white[3]); } },
      wear(p, v, ty) { if (v === 0) { p.r(-1, ty, 2, 7, '#ffffff'); p.d(-1, ty + 1, R.red[2]); p.d(0, ty + 1, R.red[2]); } },
      front(p, v, ty) { const s = p.s; if (v === 3) { p.el(0.5, ty + 3, 8.5, 8, R.red); p.el(0.5, ty + 3, 6.6, 6, R.white); p.r(-1, ty + 1, 3, 4, R.gold[2]); p.d(0, ty + 2, R.red[1]); return; } const k = R.gold; if (v === 0) { const o = s & 1 ? 0 : 1; p.r(-4 - o, 5 - 9, 3, 2, k[2]); p.d(-4 - o, 5 - 9, k[3]); p.r(1 + o, 5 - 9, 3, 2, k[1]); p.d(1 + o, -4, k[3]); } else { p.r(1, -5, 1, 4, k[2]); p.r(3 - (s & 1), -5, 1, 4, k[1]); } } },
    neck: 5,
    head(p, v) {
      const h = R.ginger;
      p.r(-1, -1, 3, 7, a[2]); p.r(1, -1, 1, 7, a[1]); p.d(v === 1 ? 2 : 0, 2, a[1]);
      if (v !== 3) p.skull(10, 9, 3, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.eye(-3, -7, 3, 4, 2); p.eye(1, -7, 3, 4, 0); p.r(0, -4, 1, 2, a[1]); p.d(-4, -3, '#ee8a76'); p.d(4, -3, '#ee8a76'); p.mouth(-1, -2, 4); }
      if (v === 1) { p.eye(3, -7, 3, 4, 2); p.r(6, -4, 3, 1, a[2]); p.d(7, -3, a[1]); p.mouth(4, -2, 3); }
      for (const [x, y, r] of v === 1 ? [[-3, -4, 2.6], [-4, -7, 2.8], [-2, -10, 3], [2, -11, 3], [5, -9.5, 2.4], [-1, -7, 2.4]] : [[-6, -5, 2.6], [6, -5, 2.6], [-6, -8.5, 2.8], [6, -8.5, 2.8], [-3, -11, 2.8], [3, -11, 2.8], [0, -11.5, 2.8]]) p.el(x, y, r, r, h);
      if (v === 3) for (const [x, y] of [[-3, -7], [2, -8], [0, -4], [4, -5], [-4, -3], [3, -2], [-1, -1]]) p.el(x, y, 2.8, 2.6, h);
    },
  },
  mabel: {
    skin: R.pale, b: { w: 12, th: 7, l: 3, dw: 10, top: R.lav, legs: R.pale, shoes: R.purple, gait: 'glide', coat: 2, wear(p, v, ty) { if (v === 0) { p.r(-1, ty, 2, 3, '#ffffff'); p.d(0, ty + 1, R.pink[2]); buttons(p, ty + 3, 2, R.lav[0]); } p.r(-6, ty + 7, 12, 2, R.purple[2]); } },
    head(p, v) {
      const h = R.grey, k = R.pink, cur = (x, y, w = 5, q = 4) => { p.r(x, y, w, q, k[2]); p.r(x, y, w, 1, k[3]); p.r(x, y + q - 1, w, 1, k[1]); p.r(x + 1, y + 1, 1, q - 2, k[1]); p.r(x + w, y, 1, q, INK); };
      p.bl([-7, -3, -8, -9, 0, -13, 8, -9, 7, -3], h);
      if (v !== 3) { p.skull(12, 10, 4, { x: v === 1 ? 1 : 0 }); p.bx(v === 1 ? -4 : -7, -5, v === 1 ? 12 : 14, 5, 2, R.pale, { bias: 0.1 }); }
      if (v === 0) { p.eye(-4, -7, 3, 2, 2, 0); p.eye(2, -7, 3, 2, 2, 0); p.r(-5, -4, 4, 1, R.gold[1]); p.r(1, -4, 4, 1, R.gold[1]); p.r(-4, -5, 2, 1, '#ffffff'); p.r(0, -5, 1, 2, R.pale[1]); p.mouth(-1, -2, 2, () => p.r(-1, -2, 2, 1, k[1])); p.r(-7, -3, 2, 1, '#f2a9ae'); p.r(5, -3, 2, 1, '#f2a9ae'); }
      if (v === 1) { p.ears(12, -6); p.eye(4, -7, 3, 2, 2, 0); p.r(3, -4, 4, 1, R.gold[1]); p.r(8, -5, 2, 2, R.pale[2]); p.mouth(6, -2, 2, () => p.r(6, -2, 2, 1, k[1])); }
      if (v === 1) { cur(-8, -7); cur(-6, -12); cur(-1, -14, 6); cur(4, -11, 4); } else { cur(-9, -8, 4); cur(5, -8, 4); cur(-7, -13); cur(2, -13); cur(-3, -12, 5); cur(-3, -16, 6); }
      if (v === 3) { cur(-6, -8); cur(1, -8); cur(-3, -4, 6); }
    },
  },
  wren: {
    skin: c, b: { w: 9, th: 7, l: 6, top: R.red, legs: c, shoes: R.white, gait: 'bounce', sleeve: R.red, wear(p, v, ty) { p.r(v === 1 ? -4 : -5, ty + 6, v === 1 ? 8 : 10, 3, R.red[1]); if (v === 1) return; p.ln([-4, ty, 3, ty + 6], R.blue[1], 2); }, front(p, v, ty) { const x = v === 1 ? -4 : v === 3 ? -7 : 3; p.block(x, ty + 4, 6, 5, R.blue, 0); p.r(x + 1, ty + 3, 4, 2, '#ffffff'); p.r(x, ty + 5, 6, 1, R.blue[1]); if (v !== 1) { p.r(-5, -4 - 0, 1, 2, c[3]); p.r(4, -4, 1, 2, c[1]); } } },
    head(p, v) {
      const h = R.black;
      if (v !== 3) p.skull(10, 11, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.ears(10, -6); p.mouth(-2, -3, 5, () => grin(p, -2, -3, 5, 2)); }
      if (v === 1) { p.ears(10, -6); p.r(6, -5, 2, 2, c[2]); p.mouth(3, -3, 4, () => grin(p, 3, -3, 3, 2)); }
      if (v !== 3) { const x = v === 1 ? 0 : -6, w = v === 1 ? 7 : 12; p.r(x, -8, w, 1, '#ffe98a'); p.r(x, -7, w, 1, '#ff7a5a'); p.r(x, -6, w, 1, '#a04ab0'); p.r(x + 1, -5, w - 2, 1, '#38589c'); p.d(x + 2, -7, '#ffffff'); p.d(x + 3, -8, '#ffffff'); if (p.eyeFx.length) { if (v === 0) { p.eye(-4, -8, 3, 3); } p.eye(v === 1 ? 3 : 2, -8, 3, 3); } }
      for (const [x, y, r] of v === 1 ? [[-3, -5, 2.6], [-4, -8, 2.8], [-3, -11, 2.8], [1, -13, 3], [5, -11, 2.6]] : [[-5, -9, 2.6], [5, -9, 2.6], [-4, -12, 2.8], [4, -12, 2.8], [0, -13, 3]]) p.el(x, y, r, r, h);
      if (v === 3) for (const [x, y] of [[-3, -8], [3, -8], [0, -10], [0, -5], [-3, -4], [3, -4], [0, -2]]) p.el(x, y, 2.8, 2.6, h);
      p.r(v === 1 ? -4 : -5, -10, 10, 1, R.yellow[2]);
    },
  },
  colin: {
    skin: b, b: { w: 20, th: 13, l: 4, dw: 17, lw: 5, gap: 1, aw: 3, top: R.purple, legs: R.purple, shoes: R.black, gait: 'waddle', wear(p, v, ty) { if (v === 0) { p.r(-3, ty, 6, 10, R.pink[2]); p.r(-4, ty, 2, 7, R.purple[3]); p.r(2, ty, 2, 7, R.purple[1]); p.ln([-4, ty + 1, -1, ty + 5, 0, ty + 5, 3, ty + 1], R.gold[2]); p.r(-1, ty + 5, 2, 2, R.gold[3]); } if (v !== 3) { p.r(v === 1 ? 3 : -8, ty + 3, 1, 3, R.purple[3]); } else { p.r(-7, ty + 3, 3, 1, R.purple[3]); p.r(0, ty + 9, 1, 5, R.purple[0]); } } },
    head(p, v) {
      p.bx(-8, -12, 16, 13, 3, b, { bias: 0.08 });
      if (v === 0) { p.ears(16, -7, { w: 1 }); p.r(-3, -7, 2, 2, '#ffffff'); p.r(1, -7, 2, 2, '#ffffff'); p.eye(-3, -7, 2, 2, 1, 0); p.eye(1, -7, 2, 2, 0, 0); p.d(0, -5, b[1]); p.mouth(-1, -3, 3, () => smile(p, -2, -4, 4, INK)); p.r(-5, -4, 2, 1, '#d8806a'); p.r(3, -4, 2, 1, '#d8806a'); }
      if (v === 1) { p.r(-4, -7, 2, 3, b[1]); p.eye(4, -7, 2, 2, 1, 0); p.r(8, -5, 1, 2, b[2]); p.mouth(5, -3, 3, () => p.r(5, -3, 2, 1, INK)); }
      if (v === 3) { p.r(-5, -3, 10, 1, b[1]); p.r(-4, -5, 8, 1, b[1]); }
      p.r(-3, -16, 6, 3, R.char[2]); p.r(-3, -16, 4, 1, R.char[3]); p.r(-3, -14, 6, 1, R.red[2]); p.r(-5, -13, 10, 1, R.char[1]);
    },
  },
  una: {
    skin: ['#4a2a35', '#7a463f', '#a86a4d', '#cf9468'], b: { w: 8, th: 9, l: 5, top: R.green, legs: R.black, shoes: R.black, gait: 'glide', coat: 2, wear(p, v, ty) { const w = v === 1 ? 6 : 8; p.r(-w / 2, ty + 7, w, 4, R.char[2]); p.r(w / 2 - 1, ty + 7, 1, 4, R.char[1]); p.r(-w / 2, ty, w, 1, R.green[3]); for (let y = 2; y < 6; y += 2) p.r(-2, ty + y, 4, 1, R.green[1]); }, front(p, v, ty) { if (v === 0) { p.r(-4, ty + 2, 3, 2, R.green[3]); p.r(-2, ty - 2, 2, 4, p.skin[2]); } if (v === 3 || p.pose) return; const x = v === 1 ? 2 : 3; p.block(x, ty + 5, 5, 5, R.red, 0); p.r(x + 4, ty + 6, 1, 3, '#ffffff'); } },
    head(p, v) {
      const h = R.black, s = p.skin;
      p.r(-2, -1, 4, 2, R.green[1]);
      p.bx(-6, -13, 12, 13, 3, h);
      if (v !== 3) p.bx(v === 1 ? 0 : -4, -9, v === 1 ? 6 : 8, 10, 2, s, { bias: 0.1 });
      if (v === 0) { p.eye(-3, -7, 3, 2, 1, 0); p.eye(1, -7, 3, 2, 1, 0); p.r(-3, -8, 3, 1, INK); p.r(1, -8, 3, 1, INK); p.mouth(-2, -1, 3, () => p.r(-2, -1, 2, 1, R.red[2])); }
      if (v === 1) { p.eye(3, -7, 2, 2, 1, 0); p.r(2, -8, 3, 1, INK); p.r(6, -6, 1, 1, s[2]); p.r(6, -5, 4, 1, s[3]); p.r(6, -4, 7, 1, s[2]); p.d(12, -4, s[1]); p.mouth(4, -1, 2, () => p.r(4, -1, 2, 1, R.red[2])); }
      p.r(-5, -12, 5, 1, h[3]); p.r(-5, -10, 10, 2, h[1]); if (v === 0) { p.r(-6, -8, 2, 7, h[2]); p.r(4, -8, 2, 7, h[1]); } if (v === 1) p.r(-1, -8, 2, 7, h[1]); if (v === 3) p.r(-6, -2, 12, 1, h[1]);
      if (v === 0) { p.r(-1, -6, 3, 2, s[3]); p.r(0, -4, 6, 1, s[3]); p.r(1, -3, 8, 1, s[2]); p.r(5, -2, 6, 1, s[1]); p.r(-1, -4, 1, 1, s[1]); }
    },
  },
  cuthbert: {
    skin: ['#94525a', '#d38478', '#f5b9a0', '#ffe2cb'], b: { w: 9, th: 6, l: 1, top: R.char, legs: R.char, shoes: R.black, gait: 'walk', coat: 1, wear(p, v, ty) { p.r(-3, ty, 6, 1, '#ffffff'); if (v === 0) buttons(p, ty, 3, R.char[0]); p.r(-7, ty + 7, 14, 1, R.char[1]); if (p.s & 1) p.d(7, ty + 7, R.char[2]); } },
    head(p, v) {
      const s = p.skin;
      if (v !== 1) for (const k of [-1, 1]) { p.bl([k * 4, -3, k * 5, -9, k * 10, -12, k * 11, -6, k * 8, -2], s, { r: 2 }); if (v === 0) p.bl([k * 6, -4, k * 6.5, -8, k * 9, -10, k * 9.4, -6], s[1], {}); }
      p.skull(11, 10, 4.6, { x: 0 }); p.r(-3, -10, 3, 1, '#fff6ea'); p.d(1, -11, R.grey[1]); p.d(2, -12, R.grey[1]);
      if (v === 0) { p.r(-5, -8, 5, 5, R.glass[1]); p.r(1, -8, 5, 5, R.glass[1]); p.eye(-4, -7, 3, 3, 1, 1); p.eye(2, -7, 3, 3, 1, 1); p.r(0, -5, 1, 2, '#e07a70'); p.r(-5, -3, 2, 1, '#f0808a'); p.r(4, -3, 2, 1, '#f0808a'); p.mouth(-1, -2, 4, () => smile(p, -1, -2, 4)); }
      if (v === 1) { p.r(2, -8, 4, 5, R.glass[1]); p.eye(3, -7, 3, 3, 2, 1); p.r(6, -5, 2, 2, '#e07a70'); p.mouth(3, -2, 3); p.bl([0, -2, -2, -8, -8, -12, -9, -7, -5, -2], s, { r: 2 }); p.bl([-2, -4, -3, -7, -7, -10, -7, -6], s[1], {}); }
      if (v === 3) p.r(-4, -3, 8, 1, s[1]);
    },
  },
  gwen: {
    skin: ['#7a3d3e', '#b56a52', '#dd9870', '#f6c79b'], b: { w: 14, th: 8, l: 5, dw: 11, lw: 4, aw: 3, top: R.navy, legs: R.navy, shoes: R.yellow, boot: 2, gait: 'stomp', wear(p, v, ty) { const w = v === 1 ? 9 : 10; p.block(-w / 2, ty, w, 8, R.orange); p.r(-w / 2, ty + 4, w, 1, '#ffffff'); if (v === 0) { p.r(0, ty, 1, 8, R.orange[0]); p.r(-1, ty + 5, 3, 1, R.char[1]); } } },
    head(p, v) {
      const s = p.skin, h = R.silver;
      p.bx(-6, -11, 12, 8, 2, s, { bias: 0.1 }); p.bx(-7, -6, 14, 7, 3, s, { bias: 0.1 });
      if (v === 0) { p.ears(12, -7, { w: 1 }); p.eye(-4, -7, 3, 2, 1, 0, { lid: 1 }); p.eye(2, -7, 3, 2, 1, 0); p.r(-5, -8, 4, 1, h[2]); p.r(1, -8, 4, 1, h[2]); p.r(-1, -5, 3, 2, s[1]); p.d(-1, -5, s[3]); p.mouth(-2, -1, 6, () => { p.r(-2, -2, 5, 1, INK); p.r(3, -2, 3, 1, R.straw[2]); }); }
      if (v === 1) { p.r(-3, -7, 2, 3, s[1]); p.eye(3, -7, 3, 2, 2, 0, { lid: 1 }); p.r(2, -8, 4, 1, h[2]); p.r(6, -6, 2, 3, s[2]); p.mouth(4, -1, 4, () => { p.r(4, -2, 3, 1, INK); p.r(7, -2, 3, 1, R.straw[2]); }); }
      p.r(-6, -13, 12, 4, h[2]); for (let x = -6; x < 6; x += 2) p.d(x, -14, h[3]); p.r(-6, -13, 7, 1, h[3]); p.r(4, -13, 2, 4, h[1]); p.r(-6, -10, 12, 1, v === 3 ? h[2] : h[1]); if (v === 3) { p.r(-6, -9, 12, 3, h[2]); p.r(-6, -6, 12, 1, h[1]); }
    },
  },
  hollis: {
    skin: a, b: { w: 10, th: 8, l: 4, top: R.tweed, legs: R.brown, shoes: R.leather, gait: 'shuffle', coat: 1, wear(p, v, ty) { for (const [x, y] of [[-3, 3], [2, 5], [-1, 6], [3, 2]]) p.d(x, ty + y, R.tweed[3]); if (v === 0) { p.r(-2, ty, 4, 2, '#ffffff'); p.r(-2, ty + 1, 4, 2, R.red[2]); p.r(0, ty + 1, 1, 2, R.red[1]); p.r(2, ty + 4, 2, 2, R.lime[2]); p.d(3, ty + 3, R.lime[3]); } p.d(-3, ty + 7, R.brown[1]); } },
    head(p, v) {
      const w = R.white, sp = []; for (let i = 0; i < 13; i++) { const t = Math.PI * (0.8 + (i / 12) * 1.4), k = i % 2 ? 7.4 : 11; sp.push(Math.cos(t) * k - (v === 1 ? 1.5 : 0), -6 + Math.sin(t) * k); }
      p.bl([...sp, 5, -2, -5, -2], w, { r: 3 });
      if (v !== 3) p.skull(10, 10, 4, { x: v === 1 ? 1 : 0 }); else p.bl([-7, -9, 0, -13, 7, -9, 7, -3, 3, -1, 0, 1, -3, -1, -7, -3], w);
      if (v === 0) { p.r(-7, -6, 14, 1, R.leather[1]); p.el(-3, -5.5, 3.6, 3.4, R.leather); p.el(3.4, -5.5, 3.2, 3.2, R.leather); p.eye(-5, -7, 4, 4, 1, 1); p.eye(2, -7, 3, 3, 1, 1); p.r(0, -3, 2, 2, '#f09a82'); p.mouth(-1, -1, 4, () => { p.r(-1, -1, 4, 1, INK); p.r(0, -1, 2, 2, '#ffffff'); }); p.r(-4, -2, 2, 1, '#6e4f3a'); }
      if (v === 1) { p.r(-5, -6, 7, 1, R.leather[1]); p.el(4, -5.5, 3, 3.4, R.leather); p.eye(3, -7, 3, 4, 2, 1); p.r(7, -4, 2, 2, '#f09a82'); p.mouth(4, -1, 3); p.r(0, -8, 2, 4, w[1]); }
      p.r(-6, -14, 3, 2, R.green[2]); p.d(-7, -15, R.green[3]); p.r(4, -13, 2, 2, R.orange[2]); p.d(1, -15, R.brown[1]); p.d(1, -16, R.brown[1]);
    },
  },
  grimshaw: {
    skin: R.sallow, b: { w: 9, th: 9, l: 6, top: R.white, legs: R.char, shoes: R.black, gait: 'glide', coat: 2, wear(p, v, ty) { if (v === 0) { p.r(-1, ty, 2, 4, R.teal[2]); p.r(2, ty + 3, 2, 1, R.silver[1]); p.d(3, ty + 2, R.red[2]); } } },
    head(p, v) {
      const h = R.black, s = R.sallow;
      if (v !== 3) { p.bx(-5 + (v === 1 ? 1 : 0), -13, 10, 9, 3, s, { bias: 0.1 }); p.bx(-6 + (v === 1 ? 2 : 0), -6, v === 1 ? 10 : 12, 7, 3, s, { bias: 0.1 }); }
      if (v === 0) { p.r(-4, -9, 3, 3, s[1]); p.r(1, -9, 3, 3, s[1]); p.eye(-4, -9, 3, 3, 1, 1); p.eye(1, -9, 3, 3, 1, 1); p.r(0, -6, 1, 2, s[1]); p.mouth(-4, -3, 9, () => { p.r(-5, -4, 10, 3, '#ffffff'); for (let x = -4; x < 5; x += 2) p.r(x, -4, 1, 3, R.white[1]); p.r(-4, -1, 8, 1, INK); p.d(-6, -4, INK); p.d(5, -4, INK); }); }
      if (v === 1) { p.r(-2, -8, 2, 3, s[1]); p.eye(3, -9, 2, 3, 1, 1); p.r(6, -7, 2, 2, s[2]); p.mouth(3, -3, 5, () => { p.r(2, -4, 6, 3, '#ffffff'); for (let x = 3; x < 8; x += 2) p.r(x, -4, 1, 3, R.white[1]); p.r(2, -1, 6, 1, INK); }); }
      if (v === 3) { p.bx(-6, -7, 12, 8, 3, s, { bias: -0.1 }); p.bl([-6, -5, -6, -12, 0, -15, 6, -12, 6, -5, 3, -3, -3, -3], h); p.r(-3, -13, 4, 1, h[3]); return; }
      p.bl(v === 1 ? [-5, -5, -5, -13, 0, -15, 5, -14, 7, -11, 2, -10, -1, -6] : [-6, -8, -6, -13, 0, -15.6, 6, -13, 6, -8, 4, -11, 0, -9.4, -4, -11], h); p.r(-3, -14, 3, 1, h[3]);
    },
  },
  philippa: {
    skin: R.pale, b: { w: 11, th: 8, l: 3, dw: 9, top: R.purple, legs: R.purple, shoes: R.gold, gait: 'glide', coat: 2, wear(p, v, ty) { p.r(-7, ty + 9, 14, 1, R.purple[1]); }, front(p, v, ty) { for (let x = -7; x < 7; x += 2) p.block(x, ty - 1 + (x & 2 ? 1 : 0), 3, 4, R.beige, 0); if (v === 0) for (let x = -2; x < 3; x++) p.d(x, ty + (Math.abs(x) < 2 ? 1 : 0), '#ffffff'); if (v === 3) return; const x = v === 1 ? 2 : 3, k = ['#6e4f3a', '#a8764c', '#d9a86c', '#f5d9a2']; p.bx(x, ty + 3, 6, 5, 2, k); p.r(x, ty + 2, 1, 2, R.leather[1]); p.r(x + 5, ty + 2, 1, 2, R.leather[1]); p.r(x + 1, ty + 4, 2, 2, '#ffffff'); p.r(x + 4, ty + 4, 2, 2, '#ffffff'); p.d(x + 2, ty + 5, INK); p.d(x + 4, ty + 4, INK); p.d(x + 3, ty + 6, INK); if (p.s & 1) p.d(x + 3, ty + 7, R.pink[2]); } },
    head(p, v) {
      const h = R.lilac, s = R.pale;
      p.bl([-6, -5, -7, -11, -6, -16, -7, -20, 0, -23, 7, -20, 6, -16, 7, -11, 6, -5], h, { r: 6 }); p.ln([-5, -15, 0, -16, 5, -15], h[1]); p.ln([-5, -19, 0, -20, 5, -19], h[1]);
      if (v === 3) { p.bl([-6, -11, 6, -11, 6, -2, 0, 0, -6, -2], h); return; }
      p.skull(10, 10, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.eye(-4, -8, 3, 3, 1, 2, { lid: 1, lidc: '#8f70c4' }); p.eye(1, -8, 3, 3, 1, 2, { lid: 1, lidc: '#8f70c4' }); p.r(-1, -5, 3, 2, s[3]); p.d(-1, -4, '#5a3550'); p.d(1, -4, '#5a3550'); p.r(-4, -4, 2, 1, '#f2a9ae'); p.r(3, -4, 2, 1, '#f2a9ae'); p.mouth(-1, -2, 3, () => p.r(-1, -2, 3, 1, R.red[2])); p.r(-6, -3, 1, 2, '#ffffff'); p.r(5, -3, 1, 2, '#ffffff'); }
      if (v === 1) { p.ears(10, -6); p.d(-1, -3, '#ffffff'); p.eye(3, -7, 3, 2, 1, 1, { lid: 1, lidc: '#8f70c4' }); p.r(6, -7, 2, 2, s[2]); p.r(7, -8, 2, 1, s[3]); p.d(7, -6, '#5a3550'); p.mouth(4, -3, 3, () => p.r(4, -3, 2, 1, R.red[2])); }
      p.bl([-6, -8, -5, -12, 0, -11, 5, -12, 6, -8, 3, -9, 0, -8.4, -3, -9], h); p.r(4, -17, 2, 3, R.glass[2]); p.d(4, -17, '#ffffff');
    },
  },
  pip: {
    skin: a, b: { w: 13, th: 8, l: 2, dw: 11, top: R.uniform, legs: R.uniform, shoes: R.black, coat: 1, aw: 3, hand: R.uniform, gait: 'shuffle', wear(p, v, ty) { if (v === 0) { p.r(-2, ty, 4, 1, a[1]); p.r(-1, ty + 1, 1, 5, R.red[2]); p.r(2, ty + 3, 3, 1, R.yellow[2]); } p.r(v === 1 ? -5 : -6, ty + 6, v === 1 ? 10 : 12, 1, R.char[1]); } },
    head(p, v) {
      const u = R.uniform;
      if (v !== 1) for (const k of [-1, 1]) p.bl([k * 4, -2, k * 5, -6, k * 9, -6.5, k * 9, -3], a, { r: 2 });
      p.skull(10, 9, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.eye(-4, -6, 3, 3, 1, 0); p.eye(1, -6, 3, 3, 2, 0); p.d(0, -3, '#e27a6a'); for (const [x, y] of [[-4, -3], [-3, -2], [3, -3], [4, -2]]) p.d(x, y, '#c9664a'); p.mouth(-1, -1, 4, () => { p.d(-1, -1, INK); p.d(0, -2, INK); p.d(1, -1, INK); p.d(2, -2, INK); }); }
      if (v === 1) { p.eye(3, -6, 3, 3, 2, 0); p.r(6, -4, 2, 1, '#e27a6a'); p.d(3, -2, '#c9664a'); p.d(2, -3, '#c9664a'); p.mouth(4, -1, 3); p.bl([-1, -2, -2, -6, -6, -6, -5, -2], a, { r: 2 }); }
      p.bl([-8, -7, -9, -12, -4, -15, 4, -15, 9, -12, 8, -7], u); p.r(-7, -8, 14, 2, R.char[1]); if (v === 0) { p.r(-7, -7, 14, 2, R.black[1]); p.r(-5, -7, 6, 1, R.black[3]); p.r(-1, -12, 3, 3, R.gold[2]); p.d(0, -9, R.gold[1]); } if (v === 1) { p.r(2, -7, 9, 2, R.black[1]); p.r(3, -7, 5, 1, R.black[3]); p.r(5, -12, 2, 3, R.gold[2]); }
    },
  },
  prudence: {
    skin: R.ash, b: { w: 11, th: 9, l: 4, dw: 8, top: R.char, legs: R.char, shoes: R.black, gait: 'glide', coat: 1, wear(p, v, ty) { if (v === 0) { p.r(-1, ty, 2, 4, '#ffffff'); p.ln([-4, ty + 1, -1, ty + 5, 0, ty + 5, 3, ty + 1], R.gold[2]); p.r(-2, ty + 5, 4, 3, R.gold[2]); p.r(-1, ty + 6, 2, 1, R.red[2]); } if (v === 1) p.ln([-1, ty, 3, ty + 5], R.gold[2]); if (v === 3) p.ln([-4, ty, 0, ty + 2, 3, ty], R.gold[1]); } },
    head(p, v) {
      const h = R.iron, s = R.ash;
      p.bx(-8, -14, 16, 14, 5, h);
      if (v !== 3) { p.bx(v === 1 ? 0 : -5, -9, v === 1 ? 7 : 10, 11, 3, s, { bias: 0.1 }); }
      if (v === 0) { p.eye(-4, -7, 3, 2, 1, 0); p.eye(1, -7, 3, 3, 1, 1); p.r(-4, -8, 3, 1, INK); p.r(1, -9, 2, 1, INK); p.d(3, -10, INK); p.d(4, -9, INK); p.r(0, -5, 1, 3, s[1]); p.mouth(-1, -1, 3, () => { p.r(0, -1, 1, 1, R.maroon[1]); p.d(-1, -2, s[0]); p.d(1, -2, s[0]); p.d(-1, 0, s[0]); p.d(1, 0, s[0]); }); }
      if (v === 1) { p.eye(4, -7, 2, 2, 1, 0); p.r(4, -9, 3, 1, INK); p.r(7, -5, 2, 2, s[2]); p.mouth(6, -1, 2, () => p.d(6, -1, R.maroon[1])); }
      p.r(-6, -13, 6, 1, h[3]); p.r(-7, -11, 1, 6, h[3]); if (v === 0) { p.r(-8, -9, 3, 9, h[2]); p.r(5, -9, 3, 9, h[1]); p.r(-5, -10, 10, 1, h[1]); } if (v === 1) p.r(-1, -10, 2, 9, h[1]); if (v === 3) { p.ln([-4, -10, -4, -2], h[1]); p.ln([3, -10, 3, -2], h[1]); }
    },
  },
};
