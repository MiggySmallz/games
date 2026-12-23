// Shopkeepers, the law, Gran and the staff, at walking size. Same rules as people-cast.js.
import { R, INK } from './people-body.js';

const { a, b, c } = R;
const smile = (p, x, y, w, k = p.skin[0]) => { p.r(x + 1, y + 1, w - 2, 1, k); p.d(x, y, k); p.d(x + w - 1, y, k); };
const grin = (p, x, y, w, h = 2) => { p.r(x, y, w, 1, '#ffffff'); p.r(x + (w > 4 ? 1 : 0), y + 1, w > 4 ? w - 2 : w, h - 1, '#8a2038'); };
const shades = (p, v, y, col = R.black) => { if (v === 3) return; if (v === 0) { p.r(-5, y, 10, 1, col[0]); p.r(-5, y, 4, 3, col[1]); p.r(1, y, 4, 3, col[1]); p.d(-4, y + 1, '#a5dcea'); p.d(2, y + 1, '#a5dcea'); if (p.eyeFx.length) { p.eye(-4, y, 3, 3); p.eye(1, y, 3, 3); } } else { p.r(-1, y, 7, 1, col[0]); p.r(3, y, 4, 3, col[1]); p.d(4, y + 1, '#a5dcea'); if (p.eyeFx.length) p.eye(3, y, 3, 3); } };
const collar = (p, v, ty, k) => { if (v === 3) { p.block(-5, ty - 4, 10, 5, k); return; } if (v === 0) { p.r(-6, ty - 3, 3, 6, k[3]); p.r(3, ty - 3, 3, 6, k[1]); p.r(-3, ty, 1, 4, k[1]); p.r(2, ty, 1, 4, k[0]); } else { p.r(-5, ty - 4, 5, 6, k[2]); p.r(-5, ty - 4, 1, 6, k[3]); p.r(0, ty - 1, 3, 3, k[1]); } };
const straw = (p, v, y, band, w = 10) => { const h = R.straw; p.bx(-5, y - 5, 10, 6, 3, h); p.r(-5, y - 1, 10, 1, band); p.bl([-w, y + 1, -5, y - 1, 5, y - 1, w, y + 1, 5, y + 2, -5, y + 2], h, { r: 2 }); for (const [x, q] of [[-3, -3], [0, -4], [2, -2]]) p.d(x, y + q, h[1]); };

export const FOLK2 = {
  hobb: {
    skin: ['#8a4a4a', '#c98268', '#ecb18e', '#fcd8b4'], b: { w: 13, th: 8, l: 3, dw: 11, aw: 3, top: R.white, legs: R.brown, shoes: R.leather, sleeve: ['#8a4a4a', '#c98268', '#ecb18e', '#fcd8b4'], coat: 1, gait: 'stomp', wear(p, v, ty) { for (let x = -6; x < 6; x += 3) p.r(x, ty + 1, 1, 3, R.blue[2]); if (v === 3) { p.r(-6, ty + 5, 12, 1, R.leather[1]); p.r(-1, ty + 5, 2, 3, R.leather[2]); return; } const x = v === 1 ? 0 : -4, w = v === 1 ? 6 : 8; p.block(x, ty + 1, w, 8, R.leather, 0); } },
    head(p, v) {
      const h = R.grey;
      p.el(0, -14, 3.2, 2.6, h); p.r(-2, -14, 4, 1, h[1]);
      p.bx(-6, -12, 12, 10, 4, v === 3 ? h : p.skin, { bias: 0.08 }); if (v === 3) return; p.bx(v === 1 ? -4 : -7, -5, v === 1 ? 12 : 14, 6, 3, p.skin, { bias: 0.08 });
      if (v === 0) { p.ears(12, -7, { w: 1 }); p.eye(-4, -7, 3, 3, 1); p.eye(1, -7, 3, 3, 1); p.d(-5, -9, h[0]); p.r(-4, -9, 2, 1, h[0]); p.r(2, -9, 2, 1, h[0]); p.d(4, -9, h[0]); p.r(-1, -5, 3, 2, '#d97f68'); p.d(-1, -5, '#ffdcc0'); p.mouth(-2, -1, 5, () => { p.r(-1, -2, 4, 1, INK); p.d(-2, -1, INK); }); }
      if (v === 1) { p.ears(12, -7); p.eye(3, -7, 3, 3, 2); p.r(7, -5, 2, 2, '#d97f68'); p.mouth(4, -1, 4, () => p.r(4, -2, 4, 1, INK)); }
      p.bl(v === 1 ? [-6, -4, -6, -11, 0, -13, 5, -11, 1, -10, -3, -5] : [-6, -7, -6, -11, 0, -13, 6, -11, 6, -7, 4, -10, 0, -11, -4, -10], h);
      const x = v === 1 ? -2 : 6; p.ln([x, -7, x + 3, -10], R.yellow[2], 1); p.d(x + 4, -11, R.pink[2]);
    },
  },
  tansy: {
    skin: c, b: { w: 9, th: 7, l: 4, top: R.mint, legs: c, shoes: R.pink, gait: 'bounce', wear(p, v, ty) { p.r(-6, ty + 6, 12, 2, R.mint[2]); p.r(-7, ty + 8, 14, 1, R.mint[1]); for (let x = -6; x < 7; x += 3) p.d(x, ty + 8, '#ffffff'); if (v === 0) { p.r(-2, ty, 4, 2, '#ffffff'); p.d(0, ty + 1, R.pink[1]); } } },
    head(p, v) {
      const h = R.pink;
      p.bl([-7, -4, -9, -9, -7, -14, -4, -18, 2, -20, 7, -17, 9, -11, 8, -5], h, { r: 6 });
      if (v !== 3) p.skull(10, 9, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.eye(-4, -7, 3, 4, 1); if (p.eyeFx.length || p.scared) p.eye(1, -7, 3, 4, 1); else { p.d(1, -5, INK); p.r(2, -4, 2, 1, INK); p.d(4, -5, INK); p.r(2, -6, 2, 1, '#65b69a'); } p.r(-4, -7, 3, 1, '#65b69a'); p.mouth(-1, -2, 4, () => { smile(p, -1, -3, 5, R.red[2]); }); for (const x of [-8, 6]) { p.r(x, -2, 3, 1, R.gold[2]); p.r(x + 1, -3, 1, 3, R.gold[3]); } }
      if (v === 1) { p.ears(10, -5); p.r(-2, -1, 3, 1, R.gold[2]); p.r(-1, -2, 1, 3, R.gold[3]); p.eye(3, -7, 3, 4, 2); p.r(3, -7, 3, 1, '#65b69a'); p.r(6, -4, 2, 1, c[2]); p.mouth(4, -2, 3, () => p.r(4, -2, 3, 1, R.red[2])); }
      if (v === 3) p.bl([-9, -11, 0, -16, 9, -11, 7, -2, 0, 0, -7, -2], h); else p.bl(v === 1 ? [-7, -3, -8, -11, 0, -13, 7, -10, 6, -8, 1, -9, -2, -4] : [-7, -4, -7, -10, 0, -12, 7, -10, 7, -4, 4, -8, 0, -9, -4, -8], h);
      p.ln([-7, -12, -1, -14, 6, -12], h[1]); p.ln([-4, -16, 1, -17, 6, -15], h[3]); p.ln([5, -13, 7, -10], '#ffffff'); p.el(4, -15, 2.6, 2.6, R.white); p.d(4, -15, R.red[2]); p.d(5, -16, R.red[2]); p.d(3, -14, R.red[2]);
    },
  },
  fergus: {
    skin: ['#8a4640', '#c97a5c', '#ee9f78', '#ffcda0'], b: { w: 16, th: 9, l: 4, dw: 13, lw: 4, aw: 3, top: R.red, legs: R.blue, shoes: R.leather, boot: 2, gait: 'waddle', wear(p, v, ty) { const x0 = v === 1 ? -6 : -8, w = v === 1 ? 13 : 16; for (let x = 1; x < w - 1; x += 4) p.r(x0 + x, ty, 1, 9, R.green[1]); for (const y of [2, 6]) p.r(x0 + 1, ty + y, w - 2, 1, R.green[1]); p.r(x0, ty + 8, w, 2, R.leather[2]); p.r(v === 1 ? 2 : -1, ty + 8, 2, 2, R.gold[2]); p.r(x0 + w - 4, ty + 9, 2, 4, R.silver[2]); p.r(x0 + w - 4, ty + 8, 2, 2, '#955c42'); } },
    head(p, v) {
      const h = R.ginger;
      p.skull(13, 12, 4);
      if (v === 3) { p.bx(-7, -8, 14, 6, 2, h); p.r(-6, -10, 12, 2, R.char[1]); return; }
      if (v === 0) { p.ears(13, -7); p.eye(-4, -8, 2, 3, 1); p.eye(2, -8, 2, 3, 0); p.r(-5, -9, 4, 1, h[1]); p.r(1, -9, 4, 1, h[1]); p.mouth(-2, 0, 4); p.bl([0, -4, -5, -4, -10, -6, -10, -2, -5, 0, 0, -2, 5, 0, 10, -2, 10, -6, 5, -4], h, { r: 2 }); p.el(0, -5, 2.6, 2.2, ['#9c4240', '#d96a56', '#f8957a', '#ffc9a8']); }
      if (v === 1) { p.r(-6, -9, 4, 5, h[2]); p.ears(13, -7); p.eye(3, -8, 2, 3, 1); p.r(2, -9, 4, 1, h[1]); p.mouth(4, 0, 3); p.bl([7, -4, 2, -4, -2, -6, -3, -2, 2, 0, 9, -1, 11, -4], h, { r: 2 }); p.el(7, -5, 2.4, 2.2, ['#9c4240', '#d96a56', '#f8957a', '#ffc9a8']); }
      p.r(-7, -12, 14, 1, R.char[1]); if (v === 0) { for (const x of [-5, 1]) { p.r(x, -14, 5, 4, R.char[2]); p.r(x + 1, -13, 3, 2, R.glass[2]); p.d(x + 1, -13, '#ffffff'); } } else { p.r(3, -14, 5, 4, R.char[2]); p.r(5, -13, 3, 2, R.glass[2]); }
    },
  },
  barnacle: {
    skin: ['#6e3f42', '#a86f5c', '#d3a07c', '#efcc9f'], b: { w: 12, th: 8, l: 3, dw: 10, top: R.navy, legs: R.brown, shoes: R.black, gait: 'shuffle', coat: 2, wear(p, v, ty) { p.r(-4, ty + 6, 3, 3, R.green[2]); p.d(-4, ty + 6, R.straw[3]); if (v === 0) { p.d(0, ty + 2, R.gold[2]); p.d(0, ty + 5, R.gold[2]); p.r(2, ty + 3, 2, 2, R.maroon[2]); } if (v === 3) { for (let i = 0; i < 6; i++) p.r(-1 - (i & 1), ty - 1 + i * 2, 4, 2, i & 1 ? R.silver[2] : R.silver[3]); p.r(-1, ty + 11, 2, 1, R.red[2]); } }, front(p, v, ty) { const x = v === 3 ? 4 : v === 1 ? -4 : -8, w = p.s & 1; p.r(x, ty - 2, 4, 2, R.red[2]); p.d(x, ty - 2, R.red[3]); p.d(x - 1, ty - 4 + w, R.red[2]); p.d(x + 4, ty - 3 - w, R.red[2]); if (v !== 3) { p.d(x + 1, ty - 3, '#ffffff'); p.d(x + 3, ty - 3, '#ffffff'); } if (v === 0) for (let i = 0; i < 5; i++) p.r(4 + (i & 1), ty + 1 + i * 2, 3, 2, i & 1 ? R.silver[2] : R.silver[3]); } },
    head(p, v) {
      const h = R.silver, s = p.skin;
      if (v !== 3) p.skull(12, 10, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.ears(12, -6, { w: 1 }); p.d(-7, -2, R.gold[2]); p.eye(-5, -7, 4, 4, 1, 1); p.r(1, -7, 4, 3, INK); p.r(-2, -8, 8, 1, INK); p.r(0, -4, 2, 2, s[1]); p.d(1, -3, s[0]); p.r(-4, -2, 2, 1, s[1]); p.mouth(0, -1, 4, () => { p.r(-1, -1, 4, 1, INK); p.d(0, -1, '#ffffff'); }); p.r(3, 0, 3, 1, R.leather[1]); p.r(5, -2, 2, 3, R.maroon[1]); p.d(6, -4 - (p.s & 1), '#e3e8ea'); }
      if (v === 1) { p.ears(12, -6); p.r(3, -7, 3, 3, INK); p.r(-3, -8, 9, 1, INK); p.eyesAt.push([p.T[4] + 4, p.T[5] - 7]); p.r(7, -5, 2, 2, s[2]); p.r(8, -4, 2, 2, s[1]); p.r(6, -1, 3, 2, s[2]); p.mouth(5, -1, 3); p.r(8, -1, 3, 1, R.leather[1]); p.r(10, -3, 2, 3, R.maroon[1]); p.d(11, -5 - (p.s & 1), '#e3e8ea'); }
      p.bl(v === 3 ? [-7, -9, 0, -13, 7, -9, 6, -2, 0, 0, -6, -2] : v === 1 ? [-6, -2, -6, -10, 0, -13, 6, -10, 7, -8, 2, -9, -2, -5] : [-7, -5, -6, -11, 0, -13, 6, -11, 7, -5, 5, -9, 0, -11, -5, -9], h);
    },
  },
  desmond: {
    skin: ['#93544a', '#d08a66', '#f2b88c', '#ffe0b4'], b: { w: 12, th: 8, l: 5, dw: 9, top: R.beige, legs: R.beige, shoes: R.leather, gait: 'bounce', wear(p, v, ty) { if (v === 0) { p.r(-2, ty, 4, 5, '#ffffff'); p.r(0, ty + 1, 1, 5, R.orange[2]); p.r(-1, ty + 1, 1, 5, R.lime[2]); p.r(-3, ty, 1, 6, R.beige[3]); p.r(2, ty, 1, 6, R.beige[1]); } }, front(p, v, ty) { if (v === 3 || p.pose) return; const x = v === 1 ? 3 : -8; p.r(x, ty + 3, 5, 7, R.leather[2]); p.r(x + 1, ty + 4, 3, 5, '#ffffff'); p.r(x + 1, ty + 5, 2, 1, R.grey[1]); p.r(x + 1, ty + 7, 3, 1, R.red[2]); p.r(x + 1, ty + 2, 3, 1, R.silver[1]); } },
    head(p, v) {
      const h = R.brown;
      p.skull(12, 12, 4);
      if (v === 0) { p.ears(12, -6); p.r(-7, -8, 1, 3, h[2]); p.r(6, -8, 1, 3, h[2]); p.eye(-4, -8, 3, 3, 1, 1); p.eye(1, -8, 3, 3, 1, 1); p.r(-4, -9, 3, 1, h[0]); p.r(1, -10, 3, 1, h[0]); p.d(4, -9, h[0]); p.r(-1, -5, 2, 1, p.skin[1]); p.mouth(-4, -3, 8, () => { p.r(-4, -3, 8, 2, '#ffffff'); p.d(1, -3, R.gold[2]); p.d(1, -2, R.gold[2]); p.r(-3, -1, 6, 1, '#8a2038'); p.d(-5, -4, INK); p.d(4, -4, INK); }); if (p.s & 1) p.d(2, -4, '#ffffff'); }
      if (v === 1) { p.r(-6, -8, 4, 4, h[2]); p.ears(12, -6); p.eye(3, -8, 3, 3, 2, 1); p.r(3, -10, 3, 1, h[0]); p.r(6, -6, 2, 2, p.skin[2]); p.mouth(2, -3, 4, () => { p.r(2, -3, 5, 2, '#ffffff'); p.r(3, -1, 3, 1, '#8a2038'); }); }
      if (v === 3) { p.bx(-7, -8, 14, 5, 2, h); }
      p.ln([-6, -9, -3, -12, 3, -12, 6, -10], h[1]); p.ln([-5, -8, -2, -11, 4, -10], h[1]); p.d(-3, -13, h[1]); p.d(5, -13, h[1]); p.d(6, -12, h[1]);
    },
  },
  warden: {
    skin: ['#5d5468', '#94858f', '#c4b0ac', '#e2d3c6'], b: { w: 13, th: 9, l: 5, dw: 9, lw: 4, aw: 3, top: R.uniform, legs: R.char, shoes: R.black, boot: 2, gait: 'stomp', wear(p, v, ty) { p.r(v === 1 ? -4 : -6, ty + 7, v === 1 ? 9 : 13, 1, R.black[0]); if (v === 0) { p.r(-1, ty, 2, 4, R.black[1]); p.r(-6, ty, 3, 1, R.gold[2]); p.r(3, ty, 3, 1, R.gold[1]); p.d(0, ty + 7, R.gold[2]); } if (v === 1) p.r(-2, ty, 3, 1, R.gold[2]); if (v === 3) { p.r(-6, ty, 3, 1, R.gold[2]); p.r(3, ty, 3, 1, R.gold[1]); } }, front(p, v, ty) { if (v === 3 || p.pose) return; const x = v === 1 ? 3 : 2; p.r(x, ty + 3, 6, 7, R.leather[2]); p.r(x + 1, ty + 4, 4, 5, '#ffffff'); p.r(x + 2, ty + 2, 2, 2, R.silver[2]); p.d(x + 1, ty + 5, INK); p.d(x + 4, ty + 5, INK); p.r(x + 2, ty + 7, 2, 1, INK); } },
    head(p, v) {
      const s = p.skin, u = R.uniform;
      p.bx(-6, -12, 12, 13, 2, s, { bias: 0.08 }); if (v !== 3) p.bx(v === 1 ? -3 : -7, -4, v === 1 ? 11 : 14, 6, 2, s, { bias: 0.08 });
      if (v === 0) { p.ears(12, -7, { w: 1 }); p.eye(-4, -6, 3, 2, 1, 0); p.eye(1, -6, 3, 2, 1, 0); p.r(-1, -5, 2, 3, s[1]); p.d(-1, -5, s[3]); p.r(-2, -2, 4, 1, R.char[1]); p.mouth(-3, 0, 6, () => p.r(-3, 0, 6, 1, INK)); }
      if (v === 1) { p.ears(12, -7); p.eye(4, -6, 2, 2, 1, 0); p.r(6, -5, 3, 3, s[2]); p.r(8, -3, 1, 1, s[1]); p.r(5, -2, 3, 1, R.char[1]); p.mouth(4, 0, 4, () => p.r(4, 0, 4, 1, INK)); }
      p.bl([-7, -8, -9, -13, -4, -16, 4, -16, 9, -13, 7, -8], u, { r: 5 }); p.r(-7, -10, 14, 2, R.char[1]); if (v === 0) { p.r(-7, -8, 14, 1, R.black[1]); p.r(-6, -7, 12, 1, R.black[0]); p.r(-5, -8, 5, 1, R.black[3]); p.r(-1, -14, 3, 3, R.silver[2]); p.d(-1, -14, '#ffffff'); p.d(0, -11, R.silver[1]); } if (v === 1) { p.r(1, -8, 9, 1, R.black[1]); p.r(3, -7, 8, 1, R.black[0]); p.r(3, -8, 4, 1, R.black[3]); p.r(5, -14, 2, 3, R.silver[2]); }
    },
  },
  inspector: {
    skin: R.pale, b: { w: 11, th: 9, l: 5, dw: 9, top: R.mac, legs: R.char, shoes: R.black, coat: 3, gait: 'glide', wear(p, v, ty) { p.r(v === 1 ? -4 : -5, ty + 6, v === 1 ? 9 : 11, 1, R.mac[0]); if (v === 0) { p.r(-1, ty, 2, 4, '#ffffff'); p.r(0, ty + 1, 1, 4, R.maroon[2]); } collar(p, v, ty + 1, R.mac); }, front(p, v, ty) { if (v === 3 || p.pose) return; const x = v === 1 ? 5 : 5; p.ln([x, ty + 4, x + 1, ty + 1], R.leather[2], 2); } },
    head(p, v) {
      const s = R.pale, h = R.char;
      if (v !== 3) p.skull(10, 12, 4, { x: v === 1 ? 1 : 0 }); else p.bx(-5, -10, 10, 10, 3, R.pale, { bias: -0.2 });
      if (v === 0) { p.ears(10, -7, { w: 1 }); p.eye(-4, -7, 3, 2, 1, 0); p.el(3.5, -6, 3.6, 3.6, R.gold); p.eye(1, -8, 5, 5, 2, 1); p.r(-1, -5, 2, 2, s[1]); p.r(-6, -4, 6, 1, s[3]); p.r(-7, -3, 7, 1, s[2]); p.d(-8, -4, R.red[2]); p.d(-8, -3, R.red[2]); p.r(-2, -2, 5, 1, h[0]); p.mouth(-1, -1, 3, () => p.r(-1, -1, 3, 1, s[0])); }
      if (v === 1) { p.eye(3, -8, 3, 3, 2, 1); p.r(6, -6, 5, 1, s[3]); p.r(6, -5, 7, 1, s[2]); p.r(12, -6, 2, 2, R.red[2]); p.r(4, -3, 4, 1, h[0]); p.mouth(4, -2, 3); p.el(10, -9, 3, 3, R.gold); p.el(10, -9, 2, 2, R.glass); }
      p.bx(-6, -17, 12, 8, 4, h); p.r(-6, -11, 12, 1, R.black[0]); p.r(-9, -10, 18, 1, h[2]); p.r(-9, -11, 1, 1, h[2]); p.r(8, -11, 1, 1, h[1]); p.r(-7, -9, 14, 1, h[1]); if (v === 3) p.r(-5, -8, 10, 2, h[1]);
    },
  },
  gran: {
    skin: ['#8a4a34', '#c47a48', '#e8a468', '#fccf94'], b: { w: 12, th: 7, l: 4, dw: 10, top: R.red, legs: R.beige, shoes: R.yellow, gait: 'waddle', coat: 1, wear(p, v, ty) { for (const [x, y] of [[-4, 2], [2, 4], [-1, 6], [4, 1], [-4, 6]]) { p.r(x, ty + y, 2, 1, '#ffffff'); p.d(x, ty + y - 1, R.yellow[2]); } }, front(p, v, ty) { if (v === 3) return; const x = v === 1 ? 5 : -9; p.r(x, ty + 1, 5, 1, R.glass[2]); p.r(x + 1, ty + 2, 3, 1, R.orange[2]); p.r(x + 2, ty + 3, 1, 3, R.glass[2]); p.d(x + 4, ty, R.red[2]); p.r(x, ty - 1, 3, 1, R.pink[2]); } },
    head(p, v) {
      p.bl([-8, -7, -8, -2, -5, 0, 5, 0, 8, -2, 8, -7], R.white);
      if (v !== 3) p.skull(12, 11, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.ears(12, -5, { w: 1 }); p.r(-1, -4, 2, 1, '#f4fbff'); p.mouth(-3, -3, 6, () => { grin(p, -3, -3, 6, 2); p.d(0, -3, '#8a2038'); }); }
      if (v === 1) { p.r(-6, -8, 5, 7, R.white[2]); p.r(7, -5, 2, 2, p.skin[2]); p.d(8, -5, '#f4fbff'); p.mouth(3, -2, 4, () => grin(p, 3, -3, 4, 2)); }
      if (v === 3) p.bl([-7, -9, 7, -9, 7, -2, 3, 0, 0, -1, -3, 0, -7, -2], R.white);
      shades(p, v, -8, R.purple); straw(p, v, -10, R.pink[2], 11); if (v !== 1) { p.r(3, -12, 3, 2, R.red[2]); p.d(4, -12, R.yellow[2]); }
    },
  },
  farmhand0: {
    skin: ['#8c3a3c', '#cf5f4c', '#f0866a', '#ffb893'], b: { w: 9, th: 8, l: 6, top: R.white, legs: R.blue, shoes: R.leather, boot: 2, gait: 'walk', wear(p, v, ty) { const w = v === 1 ? 7 : 9; p.r(-(w >> 1) - (v === 1 ? 0 : 0), ty + 3, w, 6, R.blue[2]); p.r((w >> 1), ty + 3, 1, 6, R.blue[1]); if (v !== 1) { p.r(-3, ty, 1, 3, R.blue[2]); p.r(2, ty, 1, 3, R.blue[2]); if (v === 0) { p.d(-3, ty + 3, R.gold[2]); p.d(2, ty + 3, R.gold[2]); } } } },
    head(p, v) {
      const s = p.skin; p.r(-1, -1, 3, 2, s[1]); p.bx(-5 + (v === 1 ? 1 : 0), -12, 9, 13, 3, s, { bias: 0.08 });
      if (v === 0) { p.ears(9, -7); p.eye(-4, -8, 3, 3, 0); p.eye(1, -8, 3, 3, 2); p.r(-1, -5, 2, 2, s[1]); p.d(-1, -4, '#fff0dc'); p.mouth(-2, -2, 5, () => { p.r(-2, -2, 5, 1, INK); p.r(0, -2, 2, 2, '#ffffff'); }); p.ln([3, -2, 7, -4], R.straw[2]); }
      if (v === 1) { p.ears(9, -7); p.eye(2, -8, 3, 3, 2); p.r(5, -6, 2, 3, s[2]); p.d(6, -4, s[1]); p.mouth(3, -2, 3); p.ln([5, -2, 9, -3], R.straw[2]); }
      if (v === 3) { p.r(-4, -9, 7, 4, R.ginger[1]); p.r(-4, -2, 7, 1, '#cf3f3c'); }
      straw(p, v, -11, R.red[2], 10);
    },
  },
  farmhand1: {
    skin: ['#8a4236', '#cb7450', '#ee9d6c', '#fdcb98'], b: { w: 10, th: 7, l: 4, top: R.yellow, legs: R.teal, shoes: R.red, boot: 2, gait: 'bounce', wear(p, v, ty) { const w = v === 1 ? 8 : 10; p.r(-w / 2, ty + 3, w, 5, R.teal[2]); p.r(w / 2 - 1, ty + 3, 1, 5, R.teal[1]); if (v !== 1) { p.r(-3, ty, 1, 3, R.teal[2]); p.r(2, ty, 1, 3, R.teal[2]); p.d(-3, ty + 3, R.gold[2]); p.d(2, ty + 3, R.gold[2]); } } },
    head(p, v) {
      const h = R.ginger, k = p.s & 1 ? -1 : 0;
      if (v === 1) { p.el(-6, -4, 2.4, 2, h); p.el(-9, -5 + k, 2, 1.8, h); p.d(-11, -6 + k, R.red[2]); } else for (const q of [-1, 1]) { p.el(q * 7.4, -4, 2.2, 2, h); p.el(q * 10, -5.5 + k, 2, 1.8, h); p.r(q * 12 - 1, -8 + k, 2, 2, R.red[2]); }
      if (v !== 3) p.skull(13, 11, 4.6, { x: v === 1 ? 1 : 0 }); else p.bx(-6, -11, 12, 11, 4, h);
      if (v === 0) { p.eye(-5, -8, 3, 4, 2, 1); p.eye(2, -8, 3, 4, 0, 1); p.r(-6, -4, 3, 2, '#ee6a58'); p.r(4, -4, 2, 2, '#ee6a58'); p.d(0, -5, p.skin[1]); p.mouth(-2, -3, 5, () => { smile(p, -3, -4, 7, INK); p.r(-1, -2, 3, 2, '#ffffff'); p.d(0, -1, R.white[1]); }); }
      if (v === 1) { p.r(-5, -9, 4, 6, h[2]); p.eye(3, -8, 3, 4, 2, 1); p.r(2, -4, 3, 2, '#ee6a58'); p.r(7, -5, 1, 1, p.skin[2]); p.mouth(5, -3, 3, () => { p.r(4, -3, 4, 1, INK); p.r(6, -2, 2, 2, '#ffffff'); }); }
      if (v !== 1) p.r(-6, -10, 12, 2, h[2]); straw(p, v, -10, R.green[2], 9); p.r(2, -12, 2, 2, '#ffffff'); p.d(3, -11, R.yellow[2]);
    },
  },
  mixer0: {
    skin: ['#6d4244', '#ab7462', '#dba486', '#f7cdaa'], b: { w: 9, th: 7, l: 5, top: R.white, legs: R.char, shoes: R.orange, gait: 'bounce', wear(p, v, ty) { if (v === 3) { p.r(-4, ty + 4, 9, 1, R.char[1]); return; } const x = v === 1 ? 0 : -3; p.block(x, ty + 1, v === 1 ? 4 : 7, 9, R.char, 0); p.r(x + 1, ty + 4, 1, 3, R.lime[2]); p.r(x + 2, ty + 7, 2, 1, R.pink[2]); } },
    head(p, v) {
      const h = R.char;
      p.bl([-6, -4, -9, -10, -6, -11, -7, -17, -3, -13, -1, -19, 2, -13, 6, -18, 6, -12, 9, -13, 7, -5], h, { r: 3 }); p.d(-1, -18, R.orange[2]); p.d(5, -17, R.orange[2]); p.d(-6, -16, R.orange[2]);
      if (v !== 3) p.skull(11, 10, 4, { x: v === 1 ? 1 : 0 }); else p.bl([-6, -10, 6, -10, 6, -3, 0, 0, -6, -3], h);
      if (v === 0) { p.r(-6, -7, 12, 1, R.leather[1]); for (const x of [-6, 1]) { p.r(x, -9, 5, 5, R.silver[2]); p.r(x, -9, 5, 1, R.silver[3]); } p.eye(-5, -8, 3, 3, 1, 1); p.eye(2, -8, 3, 3, 1, 1); p.r(-1, -4, 2, 1, '#6d4a52'); p.d(-4, -2, '#6d4a52'); p.d(4, -3, '#6d4a52'); p.mouth(-2, -3, 5, () => grin(p, -2, -3, 5, 2)); }
      if (v === 1) { p.r(-5, -7, 7, 1, R.leather[1]); p.r(2, -9, 5, 5, R.silver[2]); p.eye(3, -8, 3, 3, 2, 1); p.r(6, -4, 2, 1, '#6d4a52'); p.mouth(3, -2, 4, () => grin(p, 3, -3, 4, 2)); }
      p.d(3 - (p.s & 1), -21, '#c3bfce'); p.d(3 + (p.s & 1), -20, '#ebe7e4');
    },
  },
  mixer1: {
    skin: c, b: { w: 14, th: 8, l: 4, dw: 11, aw: 3, top: R.maroon, legs: R.brown, shoes: R.black, boot: 2, gait: 'stomp', wear(p, v, ty) { if (v === 3) { p.r(-7, ty + 5, 14, 1, R.leather[1]); return; } const x = v === 1 ? 0 : -4; p.block(x, ty + 1, v === 1 ? 5 : 8, 9, R.leather, 0); p.d(x + 1, ty + 5, R.teal[3]); p.r(x + 3, ty + 7, 2, 1, R.leather[1]); } },
    head(p, v) {
      const h = R.black;
      p.bx(-6, -13, 12, 13, 5, c, { bias: 0.08 }); p.r(-3, -13, 3, 1, '#e3ab7c');
      if (v === 0) { p.ears(12, -7); p.bl([-7, -4, 7, -4, 7, 1, 4, 1, 2, 4, 0, 2, -3, 4, -4, 1, -7, 1], h, { r: 3 }); p.r(-7, -10, 14, 5, R.orange[2]); p.r(-7, -10, 14, 1, R.orange[3]); p.r(-5, -9, 10, 3, R.glass[2]); p.eye(-4, -9, 3, 3, 1, 1); p.eye(1, -9, 3, 3, 1, 1); p.r(-1, -5, 3, 2, c[2]); p.d(-1, -5, c[3]); p.mouth(-2, -1, 5, () => { p.r(-2, -1, 5, 1, '#ffffff'); p.d(1, -1, R.gold[2]); }); p.d(-3, 3, R.orange[2]); p.d(5, 1, R.orange[2]); p.r(-4, -12, 3, 1, INK); }
      if (v === 1) { p.bl([-3, -4, 7, -4, 9, 0, 6, 3, 3, 2, 0, 4, -3, 1], h, { r: 3 }); p.ears(12, -7); p.r(-6, -8, 7, 1, R.char[1]); p.r(1, -10, 7, 5, R.orange[2]); p.r(3, -9, 5, 3, R.glass[2]); p.eye(4, -9, 3, 3, 2, 1); p.r(7, -5, 2, 2, c[2]); p.mouth(5, -1, 3, () => p.r(5, -1, 3, 1, '#ffffff')); p.d(5, 3, R.orange[2]); }
      if (v === 3) { p.r(-6, -8, 12, 1, R.char[1]); p.r(-4, -3, 8, 1, c[1]); }
      p.d(1 - (p.s & 1), -15, '#ebe7e4'); p.d(1 + (p.s & 1), -16, '#c3bfce');
    },
  },
  dealer0: {
    skin: a, b: { w: 9, th: 10, l: 5, dw: 7, top: R.char, legs: R.black, shoes: R.black, coat: 4, gait: 'glide', front(p, v, ty) { if (v === 0) p.r(-1, ty, 2, 3, R.green[2]); collar(p, v, ty, R.char); } },
    head(p, v) {
      p.bx(-3 + (v === 1 ? 1 : 0), -11, 6, 12, 2, a, { bias: 0.08 }); const h = R.char;
      if (v === 0) { p.mouth(-1, -2, 3, () => { p.r(-1, -2, 3, 1, INK); p.d(2, -1, R.straw[2]); p.d(3, 0, R.straw[2]); }); p.r(0, -5, 1, 2, a[1]); } if (v === 1) { p.r(4, -6, 2, 3, a[2]); p.d(5, -4, a[1]); p.mouth(2, -2, 2, () => p.r(2, -2, 2, 1, INK)); }
      if (v === 0) { p.r(-4, -9, 8, 1, INK); p.r(-4, -9, 3, 3, INK); p.r(1, -9, 3, 3, INK); p.d(-3, -8, '#a5dcea'); p.d(2, -8, '#a5dcea'); if (p.eyeFx.length) { p.eye(-4, -9, 3, 3); p.eye(1, -9, 3, 3); } } if (v === 1) { p.r(-1, -9, 5, 1, INK); p.r(2, -9, 3, 3, INK); p.d(3, -8, '#a5dcea'); if (p.eyeFx.length) p.eye(2, -9, 3, 3); }
      p.bx(-5, -17, 10, 7, 2, h); p.r(-1, -17, 2, 1, h[1]); p.r(-5, -12, 10, 1, R.purple[2]); p.r(-8, -11, 16, 1, h[2]); p.r(-7, -10, 14, 1, h[1]);
    },
  },
  dealer1: {
    skin: R.ruddy, b: { w: 15, th: 8, l: 2, dw: 13, aw: 3, top: R.mac, legs: R.brown, shoes: R.leather, coat: 2, gait: 'waddle', wear(p, v, ty) { if (v === 0) { p.r(-7, ty + 5, 15, 1, R.mac[0]); p.d(-2, ty + 3, R.mac[0]); p.d(2, ty + 3, R.mac[0]); } }, front(p, v, ty) { collar(p, v, ty + 1, R.mac); if (v === 0) { p.r(-2, ty, 4, 2, R.green[2]); p.r(-3, ty + 1, 1, 2, R.green[1]); p.r(2, ty + 1, 1, 2, R.green[1]); } } },
    head(p, v) {
      p.bl([-8, -3, -8, -9, -4, -13, 0, -14, 4, -13, 8, -9, 8, -3, 4, 0, -4, 0], R.green, { r: 5 }); for (const [x, y] of v === 3 ? [[-4, -9], [0, -11], [4, -9], [-2, -6], [2, -6], [0, -3], [-6, -5], [6, -5]] : [[-5, -11], [0, -13], [5, -11], [-7, -7], [7, -7], [-7, -3]]) p.d(x, y, R.yellow[2]);
      if (v === 3) return; p.bx(v === 1 ? -1 : -6, -10, v === 1 ? 9 : 12, 10, 4, R.ruddy, { bias: 0.08 }); p.r(v === 1 ? 1 : -4, -11, v === 1 ? 5 : 8, 2, R.ginger[2]);
      if (v === 0) { p.r(-1, -5, 3, 2, '#e8705c'); p.d(-1, -5, '#ffc3a4'); p.mouth(-2, -2, 5, () => { p.r(-2, -2, 5, 1, INK); p.d(3, -1, INK); }); p.d(-3, -1, R.ruddy[0]); } else { p.r(7, -5, 2, 2, '#e8705c'); p.mouth(4, -2, 3, () => p.r(4, -2, 3, 1, INK)); }
      shades(p, v, -8);
    },
  },
  dealer2: {
    skin: ['#5a3345', '#8e5553', '#bd7d66', '#e3ac86'], b: { w: 10, th: 9, l: 4, dw: 8, top: R.maroon, legs: R.black, shoes: R.red, coat: 4, gait: 'glide', wear(p, v, ty) { p.r(-6, ty + 12, 12, 1, R.maroon[1]); }, front(p, v, ty) { if (v === 0) for (let x = -2; x < 3; x += 2) p.d(x, ty + 1, '#ffffff'); collar(p, v, ty, R.maroon); } },
    head(p, v) {
      const h = R.black; p.bl([-7, -3, -7, -10, 7, -10, 7, -3, 4, -1, -4, -1], R.red); if (v !== 3) p.skull(10, 11, 4, { x: v === 1 ? 1 : 0 });
      if (v === 0) { p.r(0, -5, 1, 2, p.skin[1]); p.mouth(-1, -2, 3, () => p.r(-1, -2, 4, 1, R.red[2])); p.ln([3, -2, 7, -3], INK); p.r(7, -5, 3, 3, R.pink[2]); p.d(7, -5, '#ffffff'); p.r(-6, -3, 1, 2, R.gold[2]); p.r(5, -3, 1, 1, R.gold[2]); } if (v === 1) { p.r(-5, -9, 4, 7, R.red[2]); p.r(6, -6, 1, 2, p.skin[2]); p.mouth(4, -2, 3, () => p.r(4, -2, 2, 1, R.red[2])); p.ln([6, -2, 10, -3], INK); p.r(10, -5, 3, 3, R.pink[2]); }
      shades(p, v, -8); p.bx(-5, -15, 10, 5, 2, h); p.r(-5, -12, 10, 1, R.red[2]); p.bl([-12, -8, -6, -11, 6, -12, 11, -14, 9, -10, -3, -9], h, { r: 2 }); p.bl([2, -13, 5, -18, 10, -19, 8, -15], R.white, { r: 2 });
    },
  },
  lookout0: {
    skin: b, b: { w: 12, th: 8, l: 4, dw: 10, top: R.green, legs: R.brown, shoes: R.black, boot: 2, gait: 'shuffle', coat: 1, arms: true, wear(p, v, ty) { if (v === 0) { p.r(0, ty, 1, 9, R.yellow[2]); p.r(-4, ty + 5, 3, 1, R.green[1]); p.r(2, ty + 5, 3, 1, R.green[1]); } if (v === 3) { p.r(-4, ty + 1, 8, 7, R.red[2]); for (let x = -3; x < 4; x += 2) p.r(x, ty + 1, 1, 7, '#ffffff'); p.r(-5, ty, 1, 9, R.silver[2]); p.r(4, ty, 1, 9, R.silver[1]); } if (v === 1) { p.r(-7, ty, 2, 9, R.red[2]); p.r(-7, ty - 1, 1, 11, R.silver[2]); } } },
    head(p, v) {
      p.bl([-8, -3, -8, -9, -4, -13, 0, -16, 4, -13, 8, -9, 8, -3, 4, 0, -4, 0], R.green, { r: 5 }); if (v === 3) { p.r(0, -13, 1, 11, R.green[1]); return; }
      const k = R.char; if (v === 0) { p.bx(-5, -10, 10, 10, 4, b, { bias: -0.05 }); p.r(-1, -3, 2, 1, b[1]); p.mouth(-1, -1, 3); p.r(-7, -10, 6, 6, k[2]); p.r(1, -10, 6, 6, k[2]); p.r(-1, -8, 2, 2, k[1]); p.r(-7, -10, 6, 1, k[3]); p.r(1, -10, 6, 1, k[3]); p.r(-6, -9, 4, 4, R.glass[2]); p.r(2, -9, 4, 4, R.glass[2]); p.eye(-6, -9, 4, 4, 1, 1); p.eye(2, -9, 4, 4, 1, 1); } else { p.bx(1, -10, 7, 10, 3, b, { bias: 0.05 }); p.mouth(4, -2, 3); p.r(5, -9, 5, 4, k[2]); p.r(10, -10, 3, 6, k[1]); p.r(5, -9, 5, 1, k[3]); p.r(12, -9, 1, 4, R.glass[2]); p.eyesAt.push([p.T[4] + 8, p.T[5] - 9]); if (p.eyeFx.length) p.eye(9, -9, 3, 4); }
    },
  },
  stranger: { skin: R.char, b: { w: 10, th: 7, l: 4, top: R.char, legs: R.char }, head(p, v) { p.skull(12, 12, 4); if (v === 0) { p.r(-2, -9, 4, 1, R.yellow[2]); p.r(1, -8, 1, 2, R.yellow[2]); p.r(-1, -6, 2, 1, R.yellow[2]); p.d(-1, -3, R.yellow[2]); p.mouthAt = [p.T[4], p.T[5] - 2]; } } },
};
