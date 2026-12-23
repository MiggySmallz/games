// Shopkeepers, the law, Gran and the staff. Same rules as portraits-cast.js.
import { R, INK } from './people-kit.js';

const { a, b, c } = R;
const shades = (f, x, y, w, h, o = {}) => { // dark glasses that catch the light
  const M = f.blob(o.cat ? [x - w, y - h * 1.5, x - w * 0.3, y - h * 0.8, x + w, y - h * 0.8, x + w * 0.8, y + h * 0.6, x, y + h, x - w * 0.7, y + h * 0.5] : [x - w, y - h * 0.8, x, y - h, x + w, y - h * 0.8, x + w * 0.85, y + h * 0.6, x, y + h, x - w * 0.85, y + h * 0.6], o.ramp ?? R.black, { bias: -0.35 });
  f.stroke([x - w * 0.5, y + h * 0.4, x + w * 0.1, y - h * 0.7], 1.5, o.shine ?? '#a5dcea', { clip: M }); f.lensEye(x, y, Math.min(w, h) * 0.72);
};
const collarUp = (f, ramp, tie) => { // the long raincoat look
  f.shoulders(ramp, { y: 52, l: 4, r: 60, n: 14 }); if (tie) f.poly([25, 52, 32, 66, 39, 52], tie); f.wrinkle([32, 62, 32, 66], ramp[0]);
};
const collarFlaps = (f, ramp, y = 42) => { f.poly([8, 62, 7, y + 2, 14, y, 27, 60, 22, 66], ramp, { bias: 0.15, r: 6 }); f.poly([56, 62, 57, y + 2, 50, y, 37, 60, 42, 66], ramp, { r: 6 }); };

export const CAST3 = {
  hobb: { // the bun is load-bearing
    skin: ['#8a4a4a', '#c98268', '#ecb18e', '#fcd8b4'], mid: [32, 34],
    body(f) { f.neck(17, 48, 58); f.shoulders(R.white, { y: 53, l: 0, r: 64, tex: (x, y, t) => (Math.floor(x + 100) % 6 === 0 ? R.blue[2] : 0) }); f.poly([18, 56, 46, 56, 49, 72, 15, 72], R.leather); f.stroke([19, 57, 23, 50], 2.6, R.leather[2], { line: INK }); f.stroke([45, 57, 41, 50], 2.6, R.leather[2], { line: INK }); },
    head(f) {
      const s = this.skin;
      f.blob([22, 10, 21, 3, 27, -1, 37, -1, 43, 3, 42, 10, 32, 13], R.grey); f.stroke([25, 5, 32, 7, 39, 4], 1, R.grey[1]); f.stroke([27, 2, 33, 3, 38, 1], 1, R.grey[1]);
      f.ear(11, 32, 3.4, 5.4); f.ear(53, 32, 3.4, 5.4);
      f.blob([16, 22, 14, 34, 8, 43, 11, 53, 22, 57, 32, 55, 42, 57, 53, 53, 56, 43, 50, 34, 48, 22, 40, 11, 24, 11], s);
      f.blob([12, 28, 14, 14, 24, 7, 32, 6, 40, 7, 50, 14, 52, 28, 47, 18, 39, 12, 32, 11, 25, 12, 17, 18], R.grey, { r: 5 }); for (const [x, y, u, v] of [[18, 16, 26, 9], [46, 16, 38, 9], [32, 11, 32, 7]]) f.stroke([x, y, u, v], 1, R.grey[1]);
      f.wrinkle([10, 47, 15, 53, 22, 54], s[0]); f.wrinkle([54, 47, 49, 53, 42, 54], s[0]);
      f.eye(24, 29, 4.4, 4.2, { lid: 0.3, low: 0.16, look: [0.3, 0], pup: 1.8 }); f.eye(41, 28, 4, 3.8, { lid: 0.42, low: 0.16, look: [-0.3, 0], pup: 1.7 });
      f.nose(32, 37); f.ell(32, 36, 5, 4.4, ['#a0504e', '#d97f68', '#f6b091', '#ffdcc0'], { line: 'under' });
      f.mouth(33, 46, 16, { curve: -1.2, tilt: 0.8, teeth: 'full' }); f.dot(44, 44, s[0]); f.dot(45, 43, s[0]);
      f.brow(28, 21, 18, 17, 2, R.grey[0], { arch: 2 }); f.brow(37, 20, 47, 16, 2, R.grey[0], { arch: 2 }); // the bun does this
      f.stroke([48, 34, 60, 22], 2.6, R.yellow, { line: INK }); f.stroke([60, 22, 61.5, 20.5], 2.4, R.pink[2], { line: INK }); f.stroke([46.5, 35.5, 48, 34], 1.4, INK);
    },
  },
  tansy: { // eighty per cent hair, all of it edible
    skin: c, mid: [31, 38],
    body(f) { f.neck(10, 50, 60); f.shoulders(R.mint, { y: 57, l: 10, r: 52, n: 10, cx: 31 }); f.blob([20, 58, 26, 55, 31, 61, 36, 55, 42, 58, 38, 64, 31, 63, 24, 64], R.white, { r: 4 }); },
    head(f) {
      f.blob([10, 40, 3, 32, 2, 20, 9, 14, 8, 6, 20, 0, 28, -6, 44, -3, 53, 5, 53, 13, 61, 20, 60, 34, 52, 42, 31, 30], R.pink, { r: 14 });
      f.stroke([8, 29, 20, 21, 34, 22, 46, 19, 56, 25], 1.8, R.pink[3]); f.stroke([7, 24, 18, 16, 30, 16, 50, 14], 1, R.pink[1]); f.stroke([13, 9, 26, 4, 40, 6, 48, 9], 1.8, R.pink[3]); f.stroke([12, 13, 25, 9, 38, 11, 50, 14], 1, R.pink[1]);
      f.blob([16, 30, 15, 42, 21, 52, 31, 58, 41, 52, 46, 42, 45, 30, 31, 22], c);
      f.cheek(20, 45, 4, '#e8577c', 0.5); f.cheek(43, 44, 4, '#e8577c', 0.5);
      const sk = [c[0], '#3a8f84', '#65b69a', '#9fe0b8'];
      f.eye(23, 36, 5.6, 7, { lid: 0.18, look: [0.2, -0.1], pup: 3, skin: sk, iris: '#e07a35', lash: [[3, 1], [3, 3.4], [1, 4.6]] });
      if (f.mood === 'plain' && !f.eyeFx.length) { f.A.eyes.push({ x: 39, y: 37, rx: 5, ry: 5, side: -1 }); f.ell(39, 36, 5.4, 4.4, sk, { line: false }); f.stroke([33.6, 36, 39, 39.4, 44.6, 35], 1.9, INK); f.stroke([43, 37, 47, 38], 1, INK); f.stroke([42, 38, 45, 41], 1, INK); } else f.eye(39, 36, 5.2, 6.4, { lid: 0.18, look: [-0.1, -0.1], pup: 2.8, skin: sk, iris: '#e07a35', lash: [[3, 1], [3, 3.4]] });
      f.nose(31, 42); f.ell(31, 42, 2.6, 2.2, c, { line: 'under', bias: 0.2 });
      f.mouth(33, 49, 14, { curve: 2.6, tilt: -1.4, lip: R.red, teeth: 'gap' }); f.dot(41, 42, INK);
      f.brow(27, 25, 18, 25, 1.6, R.pink[0], { arch: 3 }); f.brow(35, 28, 45, 30, 1.6, R.pink[0], { arch: 1 });
      f.blob([14, 36, 13, 27, 21, 20, 32, 23, 42, 19, 49, 27, 48, 37, 43, 28, 33, 28, 25, 26, 18, 30], R.pink, { r: 6 });
      const star = (x, y) => f.poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((i) => { const t = (i / 10) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? 2.4 : 5.4; return [x + Math.cos(t) * k, y + Math.sin(t) * k]; }), R.gold);
      star(12, 48); star(50, 47);
      f.stroke([47, 15, 54, 24], 1.6, R.white[2], { line: INK }); f.ell(44, 10, 7, 7, R.white); f.stroke([44, 10, 46, 9, 45, 13, 41, 12, 42, 6, 49, 7, 49, 13], 1.7, R.red[2]);
    },
  },
  fergus: { // moustache with a shop
    skin: ['#8a4640', '#c97a5c', '#ee9f78', '#ffcda0'], mid: [32, 34],
    body(f) { f.shoulders(R.red, { y: 50, l: -3, r: 67, n: 15, tex: (x, y, t) => { const X = Math.floor(x + 100) % 9, Y = Math.floor(y + 1) % 9; return X < 2 && Y < 2 ? R.yellow[2] : X < 2 || Y < 2 ? R.green[Math.min(3, t)] : 0; } }); f.poly([22, 49, 32, 60, 42, 49, 44, 54, 33, 64, 20, 54], R.red, { bias: 0.1 }); },
    head(f) {
      const s = this.skin;
      f.ell(12, 24, 5, 7, R.ginger); f.ell(52, 24, 5, 7, R.ginger); f.ear(10, 33, 3.8, 5.4); f.ear(54, 33, 3.8, 5.4);
      f.blob([14, 18, 13, 34, 11, 45, 20, 54, 32, 56, 44, 54, 53, 45, 51, 34, 50, 18, 40, 8, 24, 8], s); f.stroke([20, 12, 27, 9], 1.6, '#fff0dc');
      f.eye(24, 30, 3.6, 3.8, { lid: 0.2, look: [0.2, 0.1], pup: 2 }); f.eye(41, 30, 3.6, 3.8, { lid: 0.2, look: [-0.2, 0.1], pup: 2 });
      f.cheek(16, 39, 4, '#e2574f'); f.cheek(49, 39, 4, '#e2574f');
      f.mouth(32, 50, 12, { curve: 1, teeth: 'full' });
      const M = R.ginger;
      f.blob([32, 41, 22, 39, 12, 44, 4, 42, 0, 36, 0, 47, 7, 55, 18, 56, 27, 52, 32, 47], M, { r: 6 }); f.blob([32, 41, 42, 39, 52, 44, 60, 42, 64, 36, 64, 47, 57, 55, 46, 56, 37, 52, 32, 47], M, { r: 6 });
      for (const k of [-1, 1]) { f.stroke([32 + k * 6, 43, 32 + k * 14, 48, 32 + k * 25, 48], 1, M[1]); f.stroke([32 + k * 5, 47, 32 + k * 12, 52, 32 + k * 20, 52], 1, M[1]); }
      f.nose(32, 37); f.ell(32, 36.5, 7, 6, ['#9c4240', '#d96a56', '#f8957a', '#ffc9a8']);
      f.brow(28, 24, 17, 25, 4, M, { line: INK, arch: 1.4 }); f.brow(37, 24, 48, 25, 4, M, { line: INK, arch: 1.4 });
      f.stroke([12, 17, 32, 13, 52, 17], 3.6, R.char, { line: INK }); for (const x of [23, 41]) { f.ell(x, 13, 8, 6.4, R.char); const G = f.ell(x, 13, 6, 4.6, R.glass); f.stroke([x - 4, 15, x, 9], 1.6, '#ffffff', { clip: G }); }
    },
  },
  barnacle: { // older than the jetty, and better built
    skin: ['#6e3f42', '#a86f5c', '#d3a07c', '#efcc9f'], mid: [32, 34],
    body(f) { f.shoulders(R.navy, { y: 51, l: 3, r: 59, n: 13 }); f.poly([14, 60, 23, 58, 24, 67, 15, 68], R.green); f.stroke([13, 62, 16, 62], 1, R.straw[3]); f.stroke([19, 57, 19, 60], 1, R.straw[3]); f.stroke([22, 61, 25, 61], 1, R.straw[3]); f.poly([20, 50, 32, 60, 44, 50, 46, 56, 33, 68, 17, 56], R.navy, { bias: 0.2 }); f.ell(36, 64, 1.7, 1.7, R.gold); },
    head(f) {
      const s = this.skin;
      f.blob([12, 40, 9, 24, 16, 10, 32, 5, 48, 10, 55, 24, 52, 40, 32, 30], R.silver); f.ear(13, 34, 4, 6); f.stroke([11, 40, 9, 43, 12, 45, 14, 42], 1.6, R.gold[2], { line: INK });
      f.blob([16, 22, 15, 36, 18, 44, 24, 48, 28, 58, 38, 60, 42, 54, 44, 47, 49, 40, 49, 22, 40, 13, 24, 13], s);
      for (const p of [[19, 40, 24, 43], [18, 37, 23, 39], [27, 53, 33, 56], [44, 39, 40, 43], [24, 18, 32, 17, 40, 18], [26, 21, 33, 20, 39, 21]]) f.wrinkle(p);
      f.eye(24, 30, 6.8, 7.2, { lid: 0.2, low: 0.1, look: [0.2, 0], pup: 2.4, iris: '#65b69a' }); f.wrinkle([18, 38, 24, 40, 29, 37], s[0]);
      f.mouth(36, 49, 13, { curve: 1.8, tilt: -1, teeth: 'few' });
      f.nose(32, 40); f.blob([30, 25, 35, 25, 39, 33, 41, 41, 37, 46, 33, 44, 28, 41, 29, 34], s, { line: 'under' }); f.dot(38, 37, s[0]); f.dot(38, 36, R.silver[3]);
      const E = f.blob([36, 24, 48, 24, 49, 33, 42, 37, 36, 32], R.black, { r: 5 }); f.stroke([12, 18, 26, 21, 36, 25], 1.4, INK); f.stroke([48, 24, 53, 19], 1.4, INK); if (f.eyeFx.length > 1) f.fxEye(f.eyeFx[1], 42, 30, 4, 4);
      f.brow(30, 21, 17, 21, 3, R.silver, { line: INK, arch: 2 });
      f.blob([11, 26, 13, 13, 22, 6, 32, 4, 43, 6, 52, 14, 53, 27, 46, 18, 32, 13, 19, 18], R.silver, { r: 6 }); f.stroke([20, 15, 27, 8], 1, R.silver[1]); f.stroke([44, 15, 37, 8], 1, R.silver[1]);
      if (!f.fx.has('honking')) { f.stroke([41, 49, 46, 52, 51, 51], 2.6, R.leather, { line: INK }); f.box(48, 43, 9, 10, 3, R.maroon); f.ell(52.5, 44, 3, 1.3, R.orange[2], { line: false }); f.ell(55, 38, 2.6, 2, R.white[2], { line: false }); f.ell(58, 32, 3.2, 2.4, R.white[2], { line: false }); }
    },
    front(f) {
      for (let i = 0; i < 6; i++) f.ell(59 - (i % 2), 46 + i * 4, 4 - i * 0.2, 3, R.silver); // plait
      f.stroke([3, 54, 0, 50, 2, 46], 1.8, R.red[2], { line: INK }); f.stroke([17, 54, 20, 50, 18, 46], 1.8, R.red[2], { line: INK }); f.ell(3, 45, 3, 2.4, R.red); f.ell(18, 45, 3, 2.4, R.red); f.dot(3, 43, INK); f.dot(18, 43, INK);
      f.ell(10, 56, 7.4, 5, R.red); f.stroke([8, 52, 7, 48], 1, R.red[1]); f.stroke([12, 52, 13, 48], 1, R.red[1]); f.ell(7, 47, 1.9, 1.9, R.eye); f.ell(13, 47, 1.9, 1.9, R.eye); f.dot(7, 47, INK); f.dot(13, 47, INK); f.stroke([8, 57, 10, 58, 12, 57], 1, INK);
    },
  },
  desmond: { // sincerely, Desmond
    skin: ['#93544a', '#d08a66', '#f2b88c', '#ffe0b4'], mid: [32, 32],
    body(f) { f.neck(15, 46, 58); f.shoulders(R.beige, { y: 53, l: 3, r: 61 }); f.poly([21, 52, 32, 58, 43, 52, 40, 68, 24, 68], R.white); f.poly([29, 56, 35, 56, 37, 70, 27, 70], R.lime, { tex: (x, y) => ((Math.floor(x) + Math.floor(y)) % 5 < 2 ? R.orange[2] : 0) }); f.poly([14, 53, 21, 50, 30, 68, 20, 70], R.beige, { bias: 0.2 }); f.poly([50, 53, 43, 50, 34, 68, 44, 70], R.beige); },
    head(f) {
      const s = this.skin;
      f.with([0.995, -0.09, 0.09, 0.995, -2, 3], () => {
        f.ear(11, 32, 3.6, 5.6); f.ear(53, 32, 3.6, 5.6); f.ell(13, 24, 3, 6, R.brown); f.ell(51, 24, 3, 6, R.brown);
        f.blob([14, 20, 14, 34, 13, 43, 20, 52, 32, 56, 44, 52, 51, 43, 50, 34, 50, 20, 40, 7, 24, 7], s); f.ell(40, 12, 4, 2, '#fffbe8', { line: false, rot: 0.5 });
        f.eye(23, 27, 5, 4.2, { lid: 0.3, low: 0.22, look: [0.3, 0], pup: 2.1, iris: '#4c9450' }); f.eye(41, 26, 5, 4.6, { lid: 0.1, low: 0.22, look: [-0.1, 0], pup: 2.1, iris: '#4c9450' });
        f.wrinkle([17, 35, 16, 41]); f.wrinkle([48, 34, 49, 41]);
        f.nose(32, 33); f.blob([30, 24, 34, 24, 36, 32, 39, 35, 32, 37, 25, 35, 28, 31], s, { line: 'under' });
        f.mouth(32, 39, 29, { curve: 4, tilt: -0.6, teeth: 'gold', open: true, h: 11 });
        f.stroke([31, 37.6, 25, 38, 21, 36.6], 1.4, R.brown[0]); f.stroke([33, 37.6, 39, 38, 43, 36.4], 1.4, R.brown[0]);
        f.brow(28, 21, 18, 20, 2, R.brown[0], { arch: 0.6 }); f.brow(36, 18, 48, 16, 2, R.brown[0], { arch: 3 });
        for (const p of [[13, 20, 20, 8, 34, 5, 49, 13], [14, 23, 24, 12, 38, 9, 49, 17], [13, 17, 19, 6, 32, 2.6, 46, 8], [14, 26, 21, 15, 32, 13, 44, 14]]) f.stroke(p, 1.6, R.brown[1]); // four hairs, doing their best
      });
    },
    front(f) { f.poly([0, 50, 14, 47, 18, 66, 2, 70], R.leather); f.poly([2, 53, 13, 50, 16, 66, 4, 68], R.white, { line: false }); f.box(4, 47, 7, 4, 1, R.silver); f.stroke([5, 57, 12, 55], 1, R.red[2]); f.stroke([5, 60, 12, 58], 1, R.grey[1]); f.stroke([6, 63, 13, 61], 1, R.grey[1]); f.ell(1, 62, 4, 3, this.skin); },
  },
  warden: { // the clipboard is the one with feelings
    skin: ['#5d5468', '#94858f', '#c4b0ac', '#e2d3c6'], mid: [32, 34],
    body(f) { f.poly([-2, 74, 0, 56, 10, 51, 54, 51, 64, 56, 66, 74], R.uniform, { r: 8 }); f.neck(20, 48, 54); f.poly([22, 52, 32, 58, 42, 52, 42, 56, 34, 60, 34, 70, 30, 70, 30, 60, 22, 56], R.black); f.box(3, 53, 11, 4, 1, R.gold); f.box(50, 53, 11, 4, 1, R.gold); },
    head(f) {
      const s = this.skin;
      f.ear(9, 33, 3, 5); f.ear(55, 33, 3, 5);
      f.poly([12, 18, 52, 18, 53, 34, 57, 42, 55, 52, 46, 57, 18, 57, 9, 52, 7, 42, 11, 34], s, { r: 8 });
      f.stroke([32, 52, 32, 56], 1.4, s[1]); f.wrinkle([20, 38, 16, 45], s[0]); f.wrinkle([44, 38, 48, 45], s[0]);
      f.eye(23, 34, 5, 3.6, { lid: 0.36, look: [0.1, 0.1], pup: 1, side: 1 }); f.eye(41, 34, 5, 3.6, { lid: 0.36, look: [-0.1, 0], pup: 1 });
      f.nose(32, 37); f.poly([29, 27, 35, 27, 37, 39, 27, 39], s, { line: 'under', r: 3 });
      if (f.mood === 'plain' && !f.fx.size && !f.o.talk) { f.A.mouth = { x: 32, y: 47, w: 16 }; f.stroke([23, 47, 41, 47], 1, INK, { straight: true }); f.stroke([26, 50, 38, 50], 1, s[1], { straight: true }); } else f.mouth(32, 47, 18, { curve: 0, teeth: 'full' });
      f.poly([27, 41, 37, 41, 38, 45, 26, 45], R.char, { line: false, r: 3 });
      f.poly([8, 24, 2, 12, 9, 4, 24, 0, 42, 0, 56, 4, 62, 12, 56, 24], R.uniform, { r: 10 }); f.stroke([8, 13, 22, 9, 42, 9, 56, 13], 1, R.uniform[1]); f.poly([9, 18, 55, 18, 56, 25, 8, 25], R.char, { r: 4 });
      f.poly([32, 6, 37, 8, 37, 14, 32, 18, 27, 14, 27, 8], R.silver); f.stroke([30, 13, 32, 11.6, 34, 13], 1, R.silver[0]); f.dot(30, 9, R.silver[0]); f.dot(33, 9, R.silver[0]);
      f.blob([6, 29, 9, 24, 32, 23, 55, 24, 58, 29, 46, 30.4, 32, 29, 18, 30.4], R.black, { r: 4 });
    },
    front(f) { f.box(36, 50, 24, 20, 2, R.leather); f.box(39, 53, 18, 17, 0.5, R.white, { line: false }); f.box(43, 48, 10, 5, 1, R.silver); f.rect(43, 57, 2, 2, INK); f.rect(51, 57, 2, 2, INK); f.stroke([44, 63, 48, 61, 52, 63], 1, INK); f.ell(35, 60, 4, 3.4, this.skin); },
  },
  inspector: { // sniff
    skin: R.pale, mid: [31, 33],
    body(f) { f.neck(9, 46, 58); collarUp(f, R.mac, R.white); f.poly([30, 55, 34, 55, 35, 68, 29, 68], R.maroon); },
    head(f) {
      const s = R.pale;
      f.ear(13, 31, 3, 4.6); f.ear(49, 31, 3, 4.6);
      f.blob([14, 18, 14, 34, 18, 44, 26, 53, 31, 57, 37, 53, 45, 44, 48, 34, 48, 18, 32, 12], s);
      f.wrinkle([43, 42, 40, 47]);
      f.eye(21.5, 29, 4.6, 3.8, { lid: 0.4, low: 0.16, look: [0.6, 0.1], pup: 1.5 });
      const g = f.ell(42, 29, 11, 11, R.gold); f.ell(42, 29, 9, 9, R.glass, { bias: 0.35 });
      f.eye(42, 29, 8.4, 8.2, { lid: 0.12, low: 0.06, look: [-0.2, 0.1], pup: 3.8, iris: '#87513f' }); f.stroke([36, 26, 39, 22.6], 1.6, '#ffffff'); f.stroke([49, 37, 58, 48], 3.4, R.leather, { line: INK });
      f.nose(29, 39); f.blob([28, 25, 32, 25, 33, 34, 32, 41, 28, 43, 8, 41, 7, 39, 9, 38, 24, 36], ['#b56a7a', '#dd9a98', '#f3c8b6', '#fff0dc'], { r: 4, bias: 0.05 }); f.ell(8.5, 39.5, 3, 2.6, R.red, { line: INK }); f.ell(28, 41, 1.6, 1, '#7a3f58', { line: false }); if (f.mood === 'plain') { f.stroke([1, 33, 4, 36], 1, '#ffffff'); f.stroke([1, 45, 4, 43], 1, '#ffffff'); }
      f.mouth(33, 49, 9, { curve: -1, tilt: 0.6, teeth: 'full' }); f.stroke([31, 46, 36, 44.6, 41, 46.4], 1.4, R.char[0]);
      f.brow(27, 24, 17, 23, 1.6, R.char[0], { arch: 1.4 });
      f.blob([15, 18, 15, 7, 23, 0, 32, -1, 42, 0, 49, 7, 49, 18], R.char, { r: 10 }); f.poly([15, 13, 49, 13, 49, 18, 15, 18], R.black, { line: false }); f.blob([7, 16, 12, 19, 32, 17, 52, 19, 58, 15, 53, 23, 32, 21.4, 11, 23], R.char, { r: 4 });
    },
    front(f) { collarFlaps(f, R.mac, 50); },
  },
  gran: { // officially deceased
    skin: ['#8a4a34', '#c47a48', '#e8a468', '#fccf94'], mid: [32, 34],
    body(f) { f.neck(13, 48, 58); f.shoulders(R.red, { y: 53, tex: (x, y, t) => { const u = ((x + 40) % 11) - 5.5, v = ((y + 4 + Math.floor((x + 40) / 11) * 5) % 10) - 5, d = Math.hypot(u, v); return d < 1.3 ? R.yellow[2] : d < 3.6 && Math.cos(Math.atan2(v, u) * 5) > -0.2 ? R.white[2] : 0; } }); f.poly([24, 52, 40, 52, 32, 62], this.skin, { bias: -0.2 }); },
    head(f) {
      const s = this.skin;
      f.blob([9, 28, 5, 36, 9, 45, 17, 46, 48, 46, 55, 43, 59, 33, 52, 20, 32, 14, 14, 18], R.white);
      f.ear(11, 36, 4, 5); f.ear(53, 35, 4, 5); f.ell(11, 43, 2, 2, R.gold); f.ell(53, 42, 2, 2, R.gold);
      f.blob([14, 26, 14, 40, 20, 52, 33, 56, 46, 51, 51, 39, 50, 24, 40, 16, 22, 17], s);
      f.wrinkle([17, 42, 21, 47]); f.wrinkle([48, 41, 45, 47]); f.wrinkle([28, 53, 34, 54, 39, 52]); f.cheek(19, 43, 4.4, '#ee6a5c'); f.cheek(47, 42, 4.4, '#ee6a5c');
      f.mouth(33, 45, 20, { curve: 3, tilt: 0.8, teeth: 'gap', open: true, h: 8 });
      shades(f, 22, 32, 9.4, 7, { ramp: R.purple, shine: '#ffc4cf', cat: true }); f.with([-1, 0, 0, 1, 64, 0], () => shades(f, 21, 32, 9.4, 7, { ramp: R.purple, shine: '#ffc4cf', cat: true })); f.stroke([29, 29, 35, 29], 1.6, R.purple[2]);
      f.nose(33, 38); f.ell(33, 38, 4, 3.4, s, { line: 'under', bias: 0.2 }); f.stroke([30, 37, 36, 37], 1.6, '#f4fbff');
      f.blob([15, 25, 14, 14, 22, 7, 32, 5, 42, 7, 49, 14, 49, 25], R.straw, { tex: (x, y, t) => (t === 2 && (Math.floor(x) + Math.floor(y) * 2) % 4 === 0 ? R.straw[1] : 0) }); f.blob([13, 26, 15, 16, 22, 21, 27, 17, 32, 22, 38, 17, 43, 21, 48, 16, 51, 25, 46, 22, 32, 25, 20, 23], R.white, { r: 4 }); f.poly([14, 16, 50, 15, 50, 20, 14, 21], R.pink); f.blob([-2, 22, 6, 25, 14, 20, 32, 20, 50, 19, 60, 23, 66, 18, 60, 29, 48, 24, 32, 25, 16, 25, 4, 30], R.straw, { r: 5 });
      f.ell(47, 14, 4, 4, R.red); f.ell(43, 11, 3, 3, R.red); f.ell(50, 10, 3, 3, R.red); f.ell(47, 11.6, 1.6, 1.6, R.yellow, { line: false });
    },
    front(f) { f.poly([1, 48, 17, 48, 10, 58, 9, 66, 8, 58], R.glass); f.poly([3, 51, 15, 51, 9, 57], R.orange[2], { line: false }); f.stroke([9, 51, 14, 39], 1, R.leather[2]); f.blob([5, 42, 12, 34, 22, 40], R.pink, { tex: (x) => (Math.floor(x / 3) % 2 ? R.yellow[2] : 0) }); f.ell(3, 48, 2.4, 2.4, R.red); f.ell(9, 63, 5, 4, this.skin); },
  },

  farmhand0: { // Moss, medium rare
    skin: ['#8c3a3c', '#cf5f4c', '#f0866a', '#ffb893'], mid: [32, 32],
    body(f) { f.neck(12, 48, 60); f.shoulders(R.white, { y: 54, l: 8, r: 56, n: 9 }); f.poly([18, 58, 46, 58, 48, 72, 16, 72], R.blue); for (const x of [19, 43]) { f.stroke([x, 60, x + (x < 32 ? 3 : -1), 52], 3, R.blue[2], { line: INK }); f.ell(x + 1, 60, 1.6, 1.6, R.gold); } },
    head(f) {
      const s = this.skin; f.ear(15, 32, 4, 5.6); f.ear(49, 32, 4, 5.6);
      f.blob([18, 18, 18, 36, 20, 50, 27, 59, 37, 59, 44, 50, 46, 36, 46, 18], s); f.poly([18, 22, 46, 22, 46, 27, 18, 27], R.a[3], { line: false }); // hat tan line
      f.eye(25, 31, 4.4, 5, { lid: 0.3, look: [-0.3, -0.1], pup: 1.7 }); f.eye(39, 32, 4.8, 5.4, { lid: 0.22, look: [0.5, 0], pup: 1.7 });
      f.nose(32, 39); f.blob([31, 28, 34, 28, 36, 37, 39, 42, 32, 45, 26, 42, 28, 36], s, { line: 'under' }); f.dot(30, 41, '#fff0dc'); f.dot(34, 38, '#fff0dc'); f.dot(35, 40, '#fff0dc');
      f.mouth(33, 50, 16, { curve: 1.2, tilt: 0.8, teeth: 'buck' }); if (!f.fx.has('honking')) { f.stroke([40, 50, 50, 46, 58, 49], 1.3, R.straw[2]); f.stroke([57, 47, 61, 46], 1, R.straw[3]); f.stroke([56, 49, 61, 51], 1, R.straw[1]); }
      f.brow(28, 25, 21, 25.5, 1.8, R.ginger[0]); f.brow(36, 25, 44, 26, 1.8, R.ginger[0]);
      f.blob([16, 21, 17, 8, 25, 3, 33, 6, 40, 3, 47, 9, 48, 21], R.straw, { tex: (x, y, t) => (t === 2 && (Math.floor(x) + Math.floor(y) * 2) % 4 === 0 ? R.straw[1] : 0) }); f.poly([16, 15, 48, 15, 48, 19, 16, 19], R.red, { line: false }); f.blob([2, 17, 10, 22, 32, 18, 54, 22, 63, 16, 56, 27, 32, 23.4, 9, 28], R.straw, { r: 5 }); f.stroke([3, 19, 0, 15], 1, R.straw[2]); f.stroke([58, 25, 62, 28], 1, R.straw[2]);
    },
  },
  farmhand1: { // Tilly, windproof
    skin: ['#8a4236', '#cb7450', '#ee9d6c', '#fdcb98'], mid: [32, 34],
    body(f) { f.neck(12, 50, 60); f.shoulders(R.yellow, { y: 55, l: 6, r: 58, n: 9, tex: (x) => (Math.floor(x + 100) % 6 < 2 ? R.white[2] : 0) }); f.poly([18, 59, 46, 59, 48, 72, 16, 72], R.teal); for (const x of [19, 43]) { f.stroke([x, 61, x + (x < 32 ? 3 : -1), 53], 3, R.teal[2], { line: INK }); f.ell(x + 1, 61, 1.6, 1.6, R.gold); } },
    head(f) {
      const s = this.skin;
      for (const k of [-1, 1]) { for (let i = 0; i < 5; i++) f.ell(32 + k * (19 + i * 2.7), 36 + i * 1.2 - i * i * 0.9, 4, 3.6, R.ginger); f.ell(32 + k * 30.5, 27, 1.8, 2.4, R.red); }
      f.blob([14, 24, 11, 38, 17, 50, 32, 55, 47, 50, 53, 38, 50, 24, 32, 16], s);
      f.cheek(18, 42, 5, '#ee5a4c', 0.6); f.cheek(46, 42, 5, '#ee5a4c', 0.6); for (const [x, y] of [[25, 41], [27, 43], [38, 43], [40, 41], [32, 43]]) f.dot(x, y, s[0]);
      f.eye(24, 33, 5.6, 6.6, { lid: 0.02, look: [0.45, 0], pup: 2.6, iris: '#4c9450' }); f.eye(40, 33, 5.6, 6.6, { lid: 0.02, look: [-0.45, 0], pup: 2.6, iris: '#4c9450' });
      f.nose(32, 39); f.ell(32, 39, 2.8, 2.4, s, { line: 'under', bias: 0.2 });
      if (f.mood === 'plain' && !f.fx.size && !f.o.talk) { f.mouth(32, 45, 16, { curve: 2.4 }); f.box(28, 45, 4, 6, 1, R.white); f.box(32, 45, 4.4, 6, 1, R.white); } else f.mouth(32, 45, 17, { curve: 2.4, teeth: 'buck' });
      f.brow(28, 24, 20, 25, 1.8, R.ginger[0], { arch: 2 }); f.brow(36, 24, 44, 25, 1.8, R.ginger[0], { arch: 2 });
      f.blob([14, 28, 15, 19, 32, 17, 49, 19, 50, 28, 42, 22, 34, 25, 24, 22], R.ginger, { r: 4 });
      f.blob([17, 20, 19, 7, 32, 3, 45, 7, 47, 20], R.straw, { tex: (x, y, t) => (t === 2 && (Math.floor(x) + Math.floor(y) * 2) % 4 === 0 ? R.straw[1] : 0) }); f.poly([17, 14, 47, 14, 47, 18, 17, 18], R.green, { line: false }); f.ell(43, 14, 3.4, 3.4, R.white); f.ell(43, 14, 1.3, 1.3, R.yellow[2], { line: false }); f.blob([4, 22, 18, 18, 32, 17, 46, 18, 60, 22, 50, 25, 32, 21.4, 14, 25], R.straw, { r: 5 });
    },
  },
  mixer0: { // Fizz, moments after
    skin: ['#6d4244', '#ab7462', '#dba486', '#f7cdaa'], mid: [32, 36],
    body(f) { f.neck(11, 50, 60); f.shoulders(R.white, { y: 55, l: 8, r: 56 }); f.poly([19, 56, 45, 56, 49, 72, 15, 72], R.char); f.stroke([23, 61, 23, 66], 1.6, R.lime[2]); f.ell(39, 63, 2.4, 2, R.pink[2], { line: false }); },
    head(f) {
      const s = this.skin;
      f.blob([14, 34, 8, 22, 10, 10, 15, 16, 16, 2, 23, 12, 28, -2, 34, 11, 42, -1, 44, 13, 52, 4, 50, 17, 58, 13, 53, 26, 50, 36, 32, 28], R.char, { r: 6 }); for (const [x, y] of [[16, 5], [28, 2], [42, 3], [51, 7]]) f.dot(x, y, R.orange[2]);
      f.ear(14, 38, 3.4, 5); f.ear(50, 38, 3.4, 5);
      f.blob([16, 28, 15, 42, 21, 53, 32, 57, 43, 53, 49, 42, 48, 28, 40, 21, 24, 21], s);
      f.blob([17, 45, 22, 43, 27, 50, 24, 54, 19, 51], '#6d4a52', { line: false }); f.blob([40, 46, 46, 42, 47, 47, 42, 52], '#6d4a52', { line: false }); f.ell(32, 25, 7, 3, '#8a5c58', { line: false });
      f.stroke([13, 34, 51, 34], 3.4, R.leather, { line: INK }); for (const x of [23, 41]) { f.ell(x, 34, 9, 8.6, R.silver); f.ell(x, 34, 7, 6.6, ['#c7b8a0', '#f3e2b3', '#fff8e3', '#ffffff'], { bias: 0.2 }); }
      f.eye(23, 34, 5.6, 5.8, { lid: 0, look: [0.1, 0], pup: 1.2 }); f.eye(41, 34, 5.6, 5.8, { lid: 0, look: [-0.1, 0], pup: 1.2 });
      f.nose(32, 42); f.ell(32, 42, 3, 2.6, ['#4a3040', '#6d4a52', '#8a6460', '#b98a78'], { line: 'under' });
      f.mouth(32, 48, 18, { curve: 2.4, tilt: 0.4, teeth: 'gap', open: true, h: 6 });
      for (const x of [20, 24, 40, 44]) f.stroke([x, 23, x + (x % 3) - 1, 21], 1, INK); // what's left of the eyebrows
      f.stroke([53, 6, 56, 2, 53, -1], 1.6, R.white[1]); f.stroke([12, 8, 9, 4, 12, 0], 1.6, R.white[1]);
    },
  },
  mixer1: { // Bram, who used to have a beard
    skin: c, mid: [32, 32],
    body(f) { f.shoulders(R.maroon, { y: 51, l: 0, r: 64, n: 14 }); f.poly([16, 56, 48, 56, 52, 72, 12, 72], R.leather); f.stroke([17, 57, 22, 50], 3, R.leather[2], { line: INK }); f.stroke([47, 57, 42, 50], 3, R.leather[2], { line: INK }); f.ell(26, 64, 2.6, 2, R.teal[3], { line: false }); },
    head(f) {
      f.ear(11, 32, 4, 5.6); f.ear(53, 32, 4, 5.6);
      f.blob([15, 20, 13, 34, 14, 46, 22, 54, 32, 56, 42, 54, 50, 46, 51, 34, 49, 20, 40, 9, 32, 7, 24, 9], c); f.ell(26, 12, 4.6, 2.4, '#e3ab7c', { line: false, rot: -0.5 });
      f.poly([13, 38, 20, 42, 26, 41, 32, 43, 38, 41, 44, 42, 51, 38, 52, 47, 47, 50, 48, 56, 42, 54, 40, 61, 35, 57, 32, 62, 28, 57, 23, 60, 22, 54, 16, 55, 17, 49, 12, 47], R.black, { r: 6 }); for (const [x, y] of [[47, 55], [39, 59], [23, 58], [32, 60], [16, 53]]) { f.dot(x, y, R.orange[2]); f.dot(x, y - 1, R.orange[1]); }
      f.mouth(32, 48, 15, { curve: 2, teeth: 'gold', open: true, h: 6 });
      f.stroke([12, 26, 52, 26], 3.4, R.char, { line: INK }); f.box(14, 18, 36, 16, 6, R.orange); const G = f.box(17, 21, 30, 10, 4, R.glass, { bias: 0.1 });
      f.eye(25, 26, 4.6, 4.6, { lid: 0.3, look: [0.1, 0.1], pup: 2 }); f.eye(39, 26, 4.6, 4.6, { lid: 0.12, look: [-0.1, 0.1], pup: 2 }); f.stroke([19, 28, 22, 22], 1.4, '#ffffff', { clip: G }); f.stroke([43, 29, 46, 23], 1.4, '#ffffff', { clip: G });
      f.nose(32, 37); f.ell(32, 37, 5, 4.2, c, { line: 'under', bias: 0.15 }); f.brow(27, 15, 19, 15.6, 1.6, INK, { arch: 1.6 }); f.stroke([39, 14, 41, 13], 1.6, INK); // the other one went
      f.stroke([30, 4, 28, 1, 31, -2], 1.6, R.white[1]); f.stroke([36, 5, 38, 2, 35, -1], 1.6, R.white[1]);
    },
  },
  dealer0: { // Slim Jim, sideways-friendly
    skin: R.a, mid: [32, 30], neck: [32, 48],
    body(f) { f.neck(7, 44, 62); collarUp(f, R.char, R.green); },
    head(f) {
      f.ear(22, 30, 2.4, 4.4); f.ear(42, 30, 2.4, 4.4);
      f.blob([24, 16, 23, 32, 25, 46, 30, 56, 34, 56, 39, 46, 41, 32, 40, 16], a, { r: 7 }); f.wrinkle([26, 40, 28, 47]); f.wrinkle([38, 40, 36, 47]);
      f.nose(32, 38); f.blob([31, 26, 33, 26, 35, 38, 32, 43, 29, 38], a, { line: 'under' });
      f.mouth(33, 48, 8, { curve: 1, tilt: -1, teeth: 'gold' }); if (!f.fx.has('honking')) f.stroke([36, 47, 45, 51], 1.2, R.straw[2]);
      shades(f, 26.4, 29, 5.6, 4.4); shades(f, 38, 29, 5.6, 4.4); f.stroke([30, 27, 34, 27], 1.4, INK);
      f.blob([20, 18, 21, 5, 27, 1, 32, 4, 38, 1, 43, 5, 44, 18], R.char, { r: 8 }); f.poly([20, 13, 44, 13, 44, 17, 20, 17], R.purple[2], { line: false }); f.blob([9, 20, 20, 17, 32, 17, 44, 16, 55, 17, 47, 22.4, 32, 21, 17, 24], R.char, { r: 4 });
    },
    front(f) { collarFlaps(f, R.char, 40); },
  },
  dealer1: { // Peg, a very wide secret
    skin: R.ruddy, mid: [32, 36],
    body(f) { collarUp(f, R.mac, R.lav); },
    head(f) {
      const s = R.ruddy;
      f.blob([5, 34, 8, 18, 20, 8, 32, 5, 44, 8, 56, 18, 59, 34, 54, 52, 32, 58, 10, 52], R.green, { tex: (x, y, t) => { const u = ((x + 40) % 9) - 4.5, v = ((y + Math.floor((x + 40) / 9) * 4) % 8) - 4; return Math.hypot(u, v) < 1.7 ? R.yellow[2] : 0; } });
      f.blob([12, 32, 14, 21, 32, 16, 50, 21, 52, 32, 51, 44, 42, 53, 32, 55, 22, 53, 13, 44], s); f.blob([13, 27, 16, 19, 32, 16, 48, 19, 51, 27, 41, 21, 32, 23, 24, 20], R.ginger, { r: 4 });
      f.cheek(17, 42, 4.4, '#e2574f'); f.cheek(47, 42, 4.4, '#e2574f');
      shades(f, 22, 32, 8.6, 6); shades(f, 42, 32, 8.6, 6); f.stroke([29, 30, 35, 30], 1.6, INK);
      f.nose(32, 39); f.ell(32, 39, 4.6, 3.8, ['#8a2f4a', '#cf5a54', '#f38a70', '#ffc3a4'], { line: 'under' });
      f.mouth(32, 46, 15, { curve: -0.6, tilt: 1.4, teeth: 'few' }); f.dot(24, 49, s[0]); f.stroke([23, 49, 21, 52], 1, s[0]);
    },
    front(f) { collarFlaps(f, R.mac, 46); f.blob([32, 58, 24, 56, 23, 63, 32, 60, 41, 63, 40, 56], R.green, { r: 4 }); },
  },
  dealer2: { // The Duchess, probably not one
    skin: ['#5a3345', '#8e5553', '#bd7d66', '#e3ac86'], mid: [32, 34],
    body(f) { f.neck(9, 48, 62); collarUp(f, R.maroon, R.black); for (let i = 0; i < 5; i++) f.ell(26 + i * 3, 56 + Math.sin((i / 4) * Math.PI) * 3, 1.6, 1.6, R.white); },
    head(f) {
      const s = this.skin; f.blob([15, 44, 13, 28, 20, 14, 44, 14, 51, 28, 49, 44, 42, 34, 22, 34], R.red);
      f.blob([20, 22, 19, 38, 24, 49, 32, 57, 40, 49, 45, 38, 44, 22], s); f.ell(16, 45, 2.2, 3, R.gold); f.ell(48, 45, 2.2, 3, R.gold);
      f.cheek(23, 42, 3.4, '#e8577c', 0.5); f.cheek(41, 42, 3.4, '#e8577c', 0.5);
      shades(f, 24.5, 32, 7.4, 5, { cat: true }); f.with([-1, 0, 0, 1, 64, 0], () => shades(f, 24.5, 32, 7.4, 5, { cat: true })); f.stroke([30, 30, 34, 30], 1.6, INK);
      f.nose(32, 40); f.blob([31, 33, 33, 33, 35, 39, 32, 41.6, 29, 39], s, { line: 'under' });
      f.mouth(33, 47, 11, { curve: 0.8, tilt: -0.8, lip: R.red, teeth: 'full' }); f.dot(27, 45, INK);
      if (!f.fx.has('honking')) { f.stroke([37, 47, 52, 42], 1.6, R.black, { line: INK }); f.ell(55, 40.5, 4, 4, R.pink); f.stroke([53, 40, 55, 38, 57, 41], 1, R.white[3]); } // a lollipop, held like a scandal
      f.brow(29, 25, 20, 21, 1.4, INK, { arch: 1 }); f.brow(35, 25, 44, 21, 1.4, INK, { arch: 1 });
      f.blob([18, 18, 21, 6, 32, 3, 43, 6, 46, 18], R.black, { r: 8 }); f.poly([18, 13, 46, 13, 46, 17, 18, 17], R.red[2], { line: false }); f.blob([-3, 26, 4, 17, 20, 16, 44, 14, 60, 9, 66, 14, 56, 21, 34, 21, 12, 25], R.black, { r: 6 });
      f.blob([42, 14, 46, 4, 56, -2, 62, 1, 57, 8, 48, 15], R.white, { r: 5 }); f.stroke([44, 13, 50, 5, 58, 1], 1, R.white[1]);
    },
    front(f) { collarFlaps(f, R.maroon, 45); },
  },
  lookout0: { // Hawk, seeing you seeing Hawk
    skin: b, mid: [32, 34],
    body(f) { f.shoulders(R.green, { y: 50, l: 2, r: 62, n: 14 }); f.stroke([32, 56, 32, 66], 1.4, R.yellow[2]); f.stroke([26, 54, 24, 62], 1.4, R.white[2]); f.stroke([38, 54, 41, 61], 1.4, R.white[2]); f.ell(24, 62, 1.6, 1.6, R.orange); f.ell(41, 61, 1.6, 1.6, R.orange); },
    head(f) {
      f.blob([8, 40, 7, 24, 14, 10, 27, 3, 33, -2, 39, 4, 50, 10, 57, 24, 56, 40, 48, 54, 32, 58, 16, 54], R.green, { r: 11 }); f.stroke([33, 1, 33, 10], 1, R.green[1]);
      const P = []; for (let i = 0; i < 20; i++) { const t = (i / 20) * Math.PI * 2, k = i % 2 ? 1 : 0.94; P.push(32 + Math.cos(t) * 19 * k, 34 + Math.sin(t) * 20 * k); } f.blob(P, R.green, { bias: -0.4 });
      f.blob([17, 32, 21, 20, 32, 17, 43, 20, 47, 32, 44, 44, 32, 51, 20, 44], b); f.wrinkle([22, 45, 26, 49]);
      f.nose(32, 41); f.ell(32, 41, 3.6, 3, b, { line: 'under', bias: 0.2 }); f.mouth(32, 46.5, 9, { curve: -0.4, tilt: 0.6, teeth: 'gap' });
      f.box(28, 26, 8, 8, 1, R.char);
      for (const x of [21, 43]) { f.ell(x, 30, 12, 11.4, R.char); f.ell(x, 30, 9.6, 9, R.glass, { bias: 0.25 }); }
      f.eye(21, 30, 8.4, 8, { lid: 0.1, look: [0.15, 0.05], pup: 3.2, iris: '#dc9330' }); f.eye(43, 30, 8.4, 8, { lid: 0.1, look: [0.15, 0.05], pup: 3.2, iris: '#dc9330' }); f.stroke([14.5, 28, 18, 23], 1.8, '#ffffff'); f.stroke([36.5, 28, 40, 23], 1.8, '#ffffff');
    },
    front(f) { f.blob([2, 50, 4, 38, 9, 33, 13, 36, 11, 44, 12, 52, 6, 58], R.green); f.ell(10.5, 35, 3.6, 4, b); f.blob([62, 50, 60, 38, 55, 33, 51, 36, 53, 44, 52, 52, 58, 58], R.green); f.ell(53.5, 35, 3.6, 4, b); },
  },
  stranger: { // for anyone we don't have a face for
    skin: R.char, mid: [32, 32],
    body(f) { f.shoulders(R.char, { y: 52 }); },
    head(f) { f.blob([15, 24, 15, 38, 22, 50, 32, 54, 42, 50, 49, 38, 49, 24, 40, 12, 24, 12], R.char); f.nose(32, 38); f.A.mouth = { x: 32, y: 45, w: 14 }; if (!f.fx.size) { f.stroke([26, 27, 27, 22, 33, 20, 39, 23, 38, 29, 33, 33, 32, 38], 3.4, R.yellow[2]); f.ell(32, 44, 2.2, 2.2, R.yellow[2], { line: false }); } else { f.eye(25, 31, 5); f.eye(40, 31, 5); f.mouth(32, 44, 14); } },
  },
};
