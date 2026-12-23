// More of the town. Same rules as portraits-cast.js.
import { R, INK } from './people-kit.js';

const { a, b, c } = R;
export const CAST2 = {
  colin: { // a wardrobe with a kind little face
    skin: b, mid: [32, 32], neck: [32, 56],
    body(f) { f.blob([-4, 74, -3, 40, 6, 33, 32, 31, 58, 33, 67, 40, 68, 74], R.purple, { r: 14 }); f.stroke([4, 44, 12, 39], 1.6, R.purple[3]); f.stroke([50, 38, 58, 42], 1.6, R.purple[3]); f.poly([18, 48, 32, 62, 46, 48, 46, 70, 18, 70], R.pink); f.poly([6, 42, 18, 44, 30, 66, 22, 72], R.purple, { bias: 0.2 }); f.poly([58, 42, 46, 44, 34, 66, 42, 72], R.purple, { bias: -0.2 }); },
    head(f) {
      f.ear(5, 32, 3.4, 5); f.ear(59, 32, 3.4, 5);
      f.blob([8, 16, 6, 30, 5, 44, 8, 52, 20, 56, 32, 57, 44, 56, 56, 52, 59, 44, 58, 30, 56, 16, 44, 11, 20, 11], b, { r: 12 });
      f.wrinkle([14, 50, 23, 53, 32, 53.5, 41, 53, 50, 50]); f.wrinkle([20, 47, 32, 49, 44, 47]);
      f.cheek(22, 37, 3.4); f.cheek(43, 37, 3.4);
      f.eye(27, 32, 3, 3.4, { lid: 0.12, look: [0.1, 0], pup: 1.8 }); f.eye(37, 32, 3, 3.4, { lid: 0.12, look: [-0.1, 0], pup: 1.8 });
      f.nose(32, 36); f.ell(32, 36, 2.4, 1.9, b, { line: 'under', bias: 0.2 });
      f.mouth(32, 40.5, 8, { curve: 1.6, teeth: 'gold' });
      f.brow(29, 27, 24, 27.5, 1.3, INK, { arch: 1.5 }); f.brow(35, 27, 40, 27.5, 1.3, INK, { arch: 1.5 });
      f.blob([21, 9, 22, 2, 32, 0, 42, 2, 43, 9], R.char, { r: 4 }); f.poly([22, 6, 42, 6, 43, 9, 21, 9], R.red[2], { line: false }); f.blob([16, 11, 18, 8.4, 32, 9.4, 46, 8.4, 48, 11, 32, 13], R.char, { r: 3 });
    },
    front(f) { const P = []; for (let i = 0; i <= 10; i++) { const t = i / 10, x = 12 + 40 * t; P.push([x, 52 + Math.sin(t * Math.PI) * 9]); } for (const [x, y] of P) f.ell(x, y, 2.2, 1.8, R.gold); f.ell(32, 61, 4, 3.6, R.gold); f.stroke([31, 60, 33, 60, 31, 63, 33, 63], 1, R.gold[0]); },
  },
  una: { // all nose and hush
    skin: ['#4a2a35', '#7a463f', '#a86a4d', '#cf9468'], mid: [31, 28],
    body(f) { f.shoulders(R.green, { y: 57, l: 12, r: 54, n: 8 }); f.blob([22, 66, 22, 47, 32, 45, 42, 47, 42, 66], R.green); for (const y of [50, 54, 58]) f.stroke([23, y, 32, y + 1.5, 41, y], 1, R.green[1]); },
    head(f) {
      const s = this.skin;
      f.poly([11, 42, 10, 14, 17, 3, 32, 0, 47, 3, 54, 14, 54, 41, 45, 45, 42, 30, 22, 30, 20, 46], R.black, { r: 10 });
      f.blob([20, 16, 19, 32, 22, 42, 29, 50, 34, 51, 40, 45, 45, 34, 45, 16, 32, 10], s);
      f.wrinkle([22, 38, 25, 43]);
      f.eye(25, 26, 4.6, 4, { lid: 0.42, look: [0.1, 0.2], pup: 2, lash: [[2.6, 1.4]] }); f.eye(39, 26, 4.6, 4, { lid: 0.36, look: [-0.5, 0.2], pup: 2, lash: [[2.6, 1.4]] });
      f.mouth(29, 45, 7, { curve: 0.2, lip: R.red });
      f.brow(29, 20, 20, 17, 1.4, INK, { arch: 0.5 }); f.brow(35, 19, 44, 15, 1.4, INK, { arch: 1.5 });
      f.poly([11, 27, 11, 13, 18, 4, 32, 1, 46, 4, 53, 13, 53, 27, 46, 24, 45, 17, 19, 17, 18, 24], R.black, { r: 7 }); f.poly([17, 13, 47, 13, 46, 19, 18, 19], R.black, { line: false, r: 4 }); f.stroke([17, 10, 27, 7, 32, 8], 1.4, R.black[3]);
      f.poly([12, 24, 20, 24, 21, 45, 11, 42], R.black); f.poly([44, 24, 52, 24, 53, 41, 45, 44], R.black);
      f.nose(34, 36); f.blob([31, 21, 34, 21, 38, 29, 48, 35, 61, 42, 62, 45, 58, 45, 44, 42, 33, 41, 29, 37, 30, 30], s, { bias: 0.12 }); f.blob([32, 41, 35, 38, 38, 41], s[0], { line: false }); // it arrives before she does
    },
    front(f) { if (f.mood !== 'plain' && f.mood !== 'cross' || ['loud', 'giggles', 'honking', 'hotbreath'].some((k) => f.fx.has(k))) return; const s = this.skin; f.blob([13, 70, 14, 58, 20, 53, 28, 53, 31, 58, 29, 70], s); f.stroke([26, 57, 27, 51, 28, 45], 4, s, { line: INK, bias: 0.15 }); f.stroke([17, 60, 27, 59], 1, s[0]); f.stroke([18, 64, 27, 63], 1, s[0]); f.rect(27, 43, 2, 2, R.red[3]); },
  },
  cuthbert: { // mostly ears
    skin: ['#94525a', '#d38478', '#f5b9a0', '#ffe2cb'], mid: [32, 36],
    body(f) { f.blob([0, 74, 3, 60, 14, 53, 32, 52, 50, 53, 61, 60, 64, 74], R.char); f.box(20, 52, 24, 7, 2, R.white); f.rect(29, 53, 6, 5, '#ffffff'); f.stroke([12, 62, 15, 70], 1, R.char[2]); f.stroke([51, 62, 49, 70], 1, R.char[2]); },
    head(f) {
      const s = this.skin;
      f.blob([20, 34, 13, 18, 4, 13, 0, 22, 1, 36, 8, 46, 19, 47], s, { r: 6 }); f.blob([44, 34, 50, 16, 59, 10, 64, 19, 63, 35, 56, 46, 45, 47], s, { r: 6 });
      f.blob([17, 36, 12, 24, 6, 19, 4, 27, 8, 39, 16, 42], s[1], { line: false }); f.blob([47, 36, 52, 22, 58, 17, 60, 25, 56, 38, 48, 42], s[1], { line: false }); f.stroke([14, 38, 10, 30, 7, 24], 1.4, s[0]); f.stroke([50, 38, 54, 29, 57, 22], 1.4, s[0]);
      f.blob([17, 30, 16, 42, 22, 53, 32, 56, 42, 53, 48, 42, 47, 30, 42, 19, 32, 15, 22, 19], s); f.ell(26, 21, 4.4, 2.4, '#fff6ea', { line: false, rot: -0.5 });
      f.stroke([31, 15, 30, 9, 34, 7], 1, R.grey[1]); f.stroke([34, 15, 36, 10], 1, R.grey[1]);
      f.cheek(21, 45, 4.4, '#f0606c', 0.55); f.cheek(43, 45, 4.4, '#f0606c', 0.55);
      f.mouth(32, 48, 14, { curve: 3, teeth: 'few' });
      for (const x of [24, 41]) f.ell(x, 35, 8.5, 8, R.glass, { bias: 0.1 });
      f.eye(24, 35, 6.6, 6.4, { lid: 0, look: [0.1, -0.15], pup: 3.6 }); f.eye(41, 35, 6.6, 6.4, { lid: 0, look: [0.15, -0.15], pup: 3.6 });
      for (const x of [24, 41]) f.stroke([x - 6, 31, x - 3, 28.5], 1.4, '#ffffff');
      f.nose(32, 42); f.ell(32.5, 41, 3, 2.6, ['#a84a52', '#e07a70', '#fba692', '#ffdccb'], { line: 'under' });
      f.brow(28, 25, 19, 25, 1.7, R.white, { arch: 1.5 }); f.brow(37, 25, 46, 25, 1.7, R.white, { arch: 1.5 });
    },
  },
  gwen: { // a jaw with a boat attached
    skin: ['#7a3d3e', '#b56a52', '#dd9870', '#f6c79b'], mid: [32, 30],
    body(f) {
      f.blob([-6, 74, -4, 54, 8, 48, 32, 46, 56, 48, 68, 54, 70, 74], R.navy); f.poly([20, 42, 44, 42, 48, 56, 16, 56], this.skin, { bias: -0.3 });
      f.blob([3, 74, 5, 56, 14, 49, 21, 52, 27, 62, 30, 74], R.orange); f.blob([61, 74, 59, 56, 50, 49, 43, 52, 37, 62, 34, 74], R.orange); f.poly([27, 60, 37, 60, 36, 74, 28, 74], R.orange, { bias: -0.3 }); f.stroke([5, 60, 25, 62], 2.4, R.white[2]); f.stroke([40, 62, 58, 60], 2.4, R.white[2]); f.box(28, 60, 8, 4, 1, R.char);
    },
    head(f) {
      const s = this.skin;
      f.ear(11, 28, 3, 4.6); f.ear(53, 28, 3, 4.6);
      f.blob([14, 16, 13, 28, 9, 36, 10, 47, 20, 53, 32, 54, 44, 53, 54, 47, 55, 36, 51, 28, 50, 16, 32, 10], s);
      f.wrinkle([16, 33, 13, 39, 15, 45]); f.wrinkle([48, 33, 51, 39, 49, 45]); f.stroke([31, 50, 32, 53], 1, s[1]);
      f.eye(23, 28, 4, 3, { lid: 0.62, low: 0.25, look: [0.2, 0.1], pup: 1.5, iris: '#5286c4' }); f.eye(41, 27, 4.6, 4.2, { lid: 0.42, low: 0.12, look: [-0.2, 0], pup: 1.6, iris: '#5286c4' });
      for (const [x, y, u, v] of [[16, 28, 12, 26], [16, 30, 12, 31], [48, 27, 52, 25], [48, 29, 52, 30]]) f.wrinkle([x, y, u, v], s[0]);
      f.nose(32, 34); f.blob([29, 24, 34, 24, 35, 31, 38, 35, 33, 38, 27, 36, 28, 31], s, { line: 'under' }); f.stroke([28, 31, 35, 30], 1, s[0]);
      f.mouth(34, 44, 17, { curve: 0.4, tilt: -1.6, teeth: 'full' }); f.stroke([41, 43, 49, 47], 1.4, R.straw[2]);
      f.brow(28, 22.5, 17, 23, 3, R.silver, { arch: 0.4 }); f.brow(36, 21.5, 48, 21, 3, R.silver, { arch: 1 });
      f.poly([12, 19, 11, 9, 15, 5, 20, 7, 23, 3, 28, 5, 32, 2, 36, 5, 41, 3, 44, 7, 50, 5, 53, 10, 52, 19, 47, 14, 32, 13, 17, 14], R.silver, { r: 5 });
    },
    front(f) { const A = '#2a4a6e'; f.stroke([44, 50, 44, 55], 1, A); f.stroke([42, 51, 46, 51], 1, A); f.stroke([41, 54, 44, 56, 47, 54], 1, A); },
  },
  hollis: { // a compost heap with qualifications
    skin: a, mid: [32, 34],
    body(f) { f.neck(12, 48, 58); f.shoulders(R.tweed, { y: 54, tex: (x, y, t) => (t && (Math.floor(x) + Math.floor(y)) % 5 === 0 ? R.tweed[t - 1] : (Math.floor(x) - Math.floor(y) + 200) % 7 === 0 ? R.tweed[Math.min(3, t + 1)] : 0) }); f.poly([24, 53, 32, 64, 40, 53], R.white); f.blob([32, 58, 24, 54, 23, 62], R.red); f.blob([32, 58, 40, 54, 42, 62], R.red); f.ell(32, 58, 2, 2, R.red); f.stroke([52, 64, 53, 55], 1.4, R.green[1]); f.blob([53, 57, 58, 52, 60, 57], R.lime); f.blob([53, 58, 47, 55, 48, 60], R.lime); },
    head(f) {
      const spikes = []; for (let i = 0; i < 17; i++) { const t = Math.PI * (0.82 + (i / 16) * 1.36), k = i % 2 ? 22 : 33 - ((i * 7) % 5); spikes.push(32 + Math.cos(t) * k * 1.0, 34 + Math.sin(t) * k * 1.02); }
      f.blob([...spikes, 46, 40, 18, 40], R.white, { r: 6 });
      f.ear(15, 36, 3.6, 5); f.ear(49, 36, 3.6, 5);
      f.blob([17, 26, 16, 38, 20, 49, 32, 54, 44, 49, 48, 38, 47, 26, 32, 18], a);
      f.stroke([20, 47, 25, 50], 2.4, R.leather[2]); f.stroke([42, 23, 46, 27], 2.4, R.leather[2]); f.stroke([39, 49, 42, 47], 1.6, R.leather[1]);
      f.mouth(33, 48, 10, { curve: 1.6, tilt: 0.8, teeth: 'buck' });
      f.stroke([12, 32, 52, 31], 3, R.leather, { line: INK });
      f.ell(23, 33, 10.5, 10, R.leather); f.ell(42, 32, 9.4, 9, R.leather);
      const g1 = f.ell(23, 33, 8.4, 8, R.lime, { bias: 0.1 }), g2 = f.ell(42, 32, 7.4, 7, R.lime, { bias: 0.1 });
      f.eye(23, 33, 7, 6.6, { lid: 0, look: [0.1, 0], pup: 4.4, iris: '#87513f' }); f.eye(42, 32, 5, 5, { lid: 0, look: [-0.2, 0.2], pup: 1.6, iris: '#87513f' });
      f.stroke([17, 30, 21, 26.5], 1.6, '#ffffff', { clip: g1 }); f.stroke([37, 29, 40, 26.5], 1.6, '#ffffff', { clip: g2 });
      f.nose(33, 42); f.ell(33, 42, 4, 3.2, ['#8a3f48', '#d06b62', '#f09a82', '#ffd0b4'], { line: 'under' });
      f.brow(28, 22, 16, 21, 3.4, R.white, { line: INK, arch: 2 }); f.brow(37, 21, 50, 21, 3.4, R.white, { line: INK, arch: 2 });
      f.blob([14, 12, 7, 6, 12, 3, 18, 8], R.green); f.stroke([10, 6, 15, 10], 1, R.green[0]); f.blob([47, 9, 50, 1, 56, 4, 52, 10], R.lime); f.stroke([48, 9, 53, 4], 1, R.lime[0]); f.blob([33, 6, 28, 2, 34, -1, 38, 4], R.orange); // autumn arrives early
      f.stroke([31, 14, 29, 9], 1.6, R.brown[1]);
    },
  },
  grimshaw: { // teeth first, man second
    skin: R.sallow, mid: [32, 32],
    body(f) { f.neck(9, 46, 60); f.shoulders(R.white, { y: 55, l: 8, r: 56, n: 9 }); f.poly([26, 54, 32, 64, 38, 54], R.teal); f.poly([20, 54, 26, 53, 31, 66, 24, 66], R.white); f.poly([44, 54, 38, 53, 33, 66, 40, 66], R.white); f.stroke([46, 60, 46, 67], 1.6, R.silver[1]); f.stroke([49, 60, 50, 67], 1, R.red[2]); },
    head(f) {
      const s = R.sallow;
      f.ear(14, 28, 3, 5); f.ear(50, 28, 3, 5);
      f.blob([17, 12, 16, 26, 18, 34, 14, 40, 17, 48, 26, 53, 38, 53, 47, 48, 50, 40, 46, 34, 48, 26, 47, 12, 32, 5], s, { r: 8 });
      f.blob([17, 28, 22, 33, 22, 38, 17, 37], s[1], { line: false }); f.blob([47, 28, 42, 33, 42, 38, 47, 37], s[0], { line: false });
      for (const x of [24, 40]) f.ell(x, 25, 6, 5.4, ['#4a4356', '#6d6473', '#8f8788', '#b5ad9e'], { line: false });
      f.eye(24, 25, 4.4, 4, { lid: 0.08, look: [0.1, 0], pup: 1.2 }); f.eye(40, 25, 4.4, 4, { lid: 0.08, look: [-0.1, 0], pup: 1.2 });
      f.nose(32, 33); f.blob([31, 23, 33, 23, 34, 31, 36, 34, 32, 36, 28, 34, 30, 31], s, { line: 'under' });
      if (f.mood === 'plain' && !f.fx.size) f.mouth(32, 40, 30, { curve: 3.4, teeth: 'perfect', open: true, h: 12, tongue: false }); else f.mouth(32, 40, 27, { curve: 3.4, teeth: 'perfect', h: 12 });
      if (!f.fx.has('honking')) { f.stroke([22, 42, 22, 38], 1, '#ffffff'); f.stroke([20, 40, 24, 40], 1, '#ffffff'); }
      f.brow(28, 18, 18, 15, 1.6, INK, { arch: -0.5 }); f.brow(36, 18, 46, 13, 1.6, INK, { arch: 1 });
      f.blob([14, 24, 13, 12, 20, 3, 32, 0, 45, 3, 51, 12, 50, 24, 47, 14, 40, 10, 32, 16, 32, 16, 24, 10, 17, 14], R.black); f.stroke([20, 7, 27, 4], 1, R.black[3]); f.stroke([37, 4, 44, 7], 1, R.black[3]);
    },
  },
  philippa: { // seen, as always, from below
    skin: R.pale, mid: [31, 40],
    body(f) { f.poly([25, 48, 39, 48, 40, 60, 24, 60], R.pale, { bias: -0.2 }); const P = []; for (let i = 0; i < 18; i++) { const t = (i / 18) * Math.PI * 2, k = i % 2 ? 1 : 0.86; P.push(31 + Math.cos(t) * 31 * k, 65 + Math.sin(t) * 12 * k); } f.blob(P, R.beige); f.blob([23, 54, 31, 60, 40, 54, 38, 64, 25, 64], R.pale, { line: false }); for (let i = 0; i < 7; i++) f.ell(22 + i * 3, 56 + Math.sin((i / 6) * Math.PI) * 4.4, 1.9, 1.9, R.white); },
    head(f) {
      const s = R.pale;
      f.blob([14, 40, 8, 30, 13, 20, 9, 11, 17, 4, 24, -2, 40, -3, 49, 3, 55, 12, 50, 20, 55, 30, 48, 41], R.lilac, { r: 12 });
      f.stroke([16, 24, 26, 18, 38, 19, 48, 24], 1.2, R.lilac[1]); f.stroke([14, 13, 24, 9, 36, 8, 48, 13], 1.2, R.lilac[1]); f.stroke([20, 5, 30, 1, 42, 3], 1.2, R.lilac[1]);
      f.ear(15, 40, 2.6, 4); f.ear(48, 39, 2.6, 4); f.ell(14, 46, 2, 2.4, R.white); f.ell(49, 45, 2, 2.4, R.white);
      f.blob([18, 30, 16, 42, 21, 52, 31, 56, 41, 52, 47, 41, 45, 30, 31, 23], s);
      f.cheek(21, 43, 3.6, '#f0607c'); f.cheek(43, 42, 3.6, '#f0607c');
      f.eye(22, 32.5, 5.2, 4.6, { lid: 0.5, look: [0.1, 0.75], pup: 1.6, skin: ['#61479a', '#8f70c4', '#a98bd6', '#cfb4ee'], lash: [[3, 2], [3.5, 0]] }); f.eye(40, 31.5, 5.2, 4.6, { lid: 0.5, look: [-0.1, 0.75], pup: 1.6, skin: ['#61479a', '#8f70c4', '#a98bd6', '#cfb4ee'], lash: [[3, 2], [3.5, 0]] });
      f.nose(31, 40); f.blob([29, 30, 33, 30, 36, 35, 40, 41, 35, 43.5, 31, 42.5, 27, 43.5, 22, 41, 27, 35], ['#b0707f', '#dba09a', '#f7cfbc', '#fff0dc'], { line: 'under', bias: 0.2 }); f.ell(27.6, 40, 2.4, 1.9, '#5a3550', { line: false }); f.ell(35, 39.8, 2.4, 1.9, '#5a3550', { line: false });
      f.mouth(31, 48, 9, { curve: -1.4, tilt: 0.6, lip: R.red, teeth: 'full' }); f.dot(39, 47, INK);
      f.brow(27, 27, 18, 25, 1.4, R.lilac[0], { arch: 3 }); f.brow(35, 26, 44, 23, 1.4, R.lilac[0], { arch: 3 });
      f.blob([16, 30, 17, 22, 26, 18, 32, 22, 40, 17, 47, 23, 47, 30, 40, 24, 31, 26, 23, 24], R.lilac, { r: 5 });
      f.poly([43, 14, 47, 6, 51, 14, 47, 18], R.glass); f.ell(47, 13, 2, 2, '#ffffff', { line: false });
    },
    front(f) { // Admiral, the dog
      f.blob([44, 70, 44, 58, 50, 54, 58, 54, 64, 58, 66, 70], R.tweed); f.blob([46, 55, 41, 47, 48, 50], R.leather); f.blob([59, 54, 63, 45, 64, 53], R.leather); f.ell(53, 55, 7.5, 6, ['#6e4f3a', '#a8764c', '#d9a86c', '#f5d9a2']);
      f.ell(49, 53.6, 3, 3, R.eye, { bias: 0.4 }); f.ell(57, 52.6, 3.2, 3.2, R.eye, { bias: 0.4 }); f.rect(48, 53, 2, 2, INK); f.rect(57, 51, 2, 2, INK); f.ell(53, 57, 1.8, 1.4, INK, { line: false }); f.rect(53, 59, 2, 3, R.pink[2]); f.rect(48, 61, 11, 2, R.red[2]);
    },
  },
  pip: { // hat, with trainee
    skin: a, mid: [32, 40], neck: [32, 56],
    body(f) { f.neck(8, 50, 62); f.blob([-2, 74, 2, 58, 12, 53, 22, 56, 32, 66, 42, 56, 52, 53, 62, 58, 66, 74], R.uniform); f.poly([12, 53, 21, 48, 32, 65, 22, 68], R.uniform, { bias: 0.15 }); f.poly([52, 53, 43, 48, 32, 65, 42, 68], R.uniform, { bias: -0.15 }); f.poly([29, 62, 35, 62, 34, 70, 30, 70], R.red); f.box(47, 60, 10, 4, 1, R.yellow); f.rect(49, 61, 6, 1, INK); },
    head(f) {
      f.blob([18, 38, 10, 32, 4, 34, 5, 42, 12, 47, 20, 46], a, { r: 5 }); f.blob([46, 38, 54, 32, 60, 33, 59, 42, 52, 47, 44, 46], a, { r: 5 }); f.stroke([15, 41, 8, 37], 1.4, a[0]); f.stroke([49, 41, 56, 36], 1.4, a[0]);
      f.blob([18, 28, 17, 42, 22, 52, 32, 57, 42, 52, 47, 42, 46, 28], a);
      f.eye(25, 38, 5.6, 6.6, { lid: 0.1, look: [0.2, -0.3], pup: 2 }); f.eye(39, 39, 5.6, 6.6, { lid: 0.1, look: [0.5, -0.3], pup: 2 });
      f.nose(32, 44); f.ell(32, 44, 2.6, 2.2, ['#a8484c', '#e27a6a', '#f8a68c', '#ffd8c0'], { line: 'under' });
      for (const [x, y] of [[20, 45], [22, 47], [24, 45], [40, 47], [42, 45], [44, 47], [27, 47], [37, 46]]) f.dot(x, y, '#c9664a');
      if (f.mood === 'plain' && !f.fx.size && !f.o.talk) { f.A.mouth = { x: 32, y: 51, w: 13 }; f.stroke([25, 51, 27, 49.5, 29, 51.5, 31.5, 49.5, 34, 51.5, 36, 49.5, 39, 51], 1, INK, { straight: true }); } else f.mouth(32, 50, 13, { curve: 1, teeth: 'buck' });
      f.blob([21, 57, 19, 51, 18, 53], '#a5dcea', { line: false });
      f.blob([10, 26, 6, 14, 14, 5, 32, 1, 52, 4, 59, 14, 54, 26], R.uniform, { r: 11 }); f.poly([10, 22, 32, 18, 55, 21, 55, 30, 32, 27, 11, 31], R.char, { r: 5 });
      f.poly([28, 10, 33, 8, 38, 10, 37, 17, 33, 20, 29, 17], R.gold); f.dot(33, 13, R.gold[0]); f.dot(32, 14, R.gold[0]); f.dot(34, 14, R.gold[0]);
      f.blob([8, 33, 12, 27, 32, 25, 53, 26, 58, 32, 46, 36, 32, 33, 18, 37], R.black, { r: 4 });
    },
  },
  prudence: { // poured, not born
    skin: R.ash, mid: [32, 33],
    body(f) { f.neck(14, 50, 60); f.poly([2, 74, 1, 58, 8, 53, 24, 55, 40, 55, 56, 53, 63, 58, 62, 74], R.char, { r: 8 }); f.poly([24, 54, 32, 60, 40, 54, 38, 66, 26, 66], R.white); f.poly([17, 54, 24, 52, 32, 66, 24, 70], R.char, { bias: 0.25 }); f.poly([47, 54, 40, 52, 32, 66, 40, 70], R.char); for (let i = 0; i < 6; i++) { f.ell(12 + i * 3, 55 + i * 1.6, 1.9, 1.7, R.gold); f.ell(52 - i * 3, 55 + i * 1.6, 1.9, 1.7, R.gold); } },
    head(f) {
      const s = R.ash, calm = f.mood === 'plain' || f.mood === 'cross';
      f.poly([4, 42, 1, 24, 4, 11, 13, 2, 30, -1, 49, 2, 60, 11, 63, 24, 60, 42, 50, 45, 46, 24, 18, 24, 14, 45], R.iron, { r: 14 });
      f.blob([17, 14, 16, 30, 12, 40, 13, 50, 22, 56, 32, 55, 42, 56, 51, 50, 52, 40, 48, 30, 47, 14, 32, 9], s);
      f.wrinkle([14, 42, 17, 50, 22, 53], s[0]); f.wrinkle([50, 42, 47, 50, 42, 53], s[0]); f.wrinkle([25, 37, 21, 43], s[0]); f.wrinkle([39, 37, 43, 43], s[0]);
      f.ell(23, 27, 7, 5.6, ['#5c4a68', '#7f6780', '#a5899a', '#c4a9ae'], { line: false }); f.ell(42, 26, 7, 6.4, ['#5c4a68', '#7f6780', '#a5899a', '#c4a9ae'], { line: false });
      f.eye(23, 28, 5.4, 4.6, { lid: 0.52, low: 0.1, look: [0.15, 0.1], pup: 1.5, iris: '#83899b' }); f.eye(42, 27, 5.6, 6, { lid: 0.14, low: 0.06, look: [-0.15, 0.1], pup: 1.5, iris: '#83899b' });
      f.nose(32, 36); f.blob([31, 22, 34, 22, 35, 31, 38, 36, 32, 38.5, 26, 36, 30, 31], s, { line: 'under' });
      if (calm && !f.fx.size && !f.o.talk) { // a drawstring, pulled tight
        f.A.mouth = { x: 32, y: 46, w: 10 };
        for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2 + 0.26, k = i % 2 ? 6.4 : 7.6; f.stroke([32 + Math.cos(t) * 2.6, 46 + Math.sin(t) * 2, 32 + Math.cos(t) * k, 46 + Math.sin(t) * k * 0.82], 1, s[0]); }
        f.ell(32, 46, 2.6, 2, R.maroon);
      } else f.mouth(32, 45, 12, { curve: -1, teeth: 'full' });
      f.brow(29, 22, 16, 20.5, 3, R.iron, { arch: 0, line: INK });
      if (calm) { f.stroke([35, 19, 40, 13, 46, 11.5, 52, 16], 3, R.iron, { line: INK }); f.stroke([54, 8, 57, 6], 1, s[3]); } else f.brow(35, 20, 50, 16, 3, R.iron, { line: INK, arch: 2 });
      f.poly([14, 26, 6, 25, 5, 12, 15, 3, 30, 0, 48, 3, 59, 12, 58, 25, 50, 26, 50, 13, 40, 8, 24, 8, 14, 13], R.iron, { r: 6 }); f.stroke([10, 13, 18, 6, 29, 3], 1.8, R.iron[3]); f.stroke([8, 28, 9, 38], 1.6, R.iron[3]); f.stroke([42, 4, 52, 10, 55, 20], 1, R.iron[0]); f.stroke([36, 3, 47, 6], 1, R.iron[0]);
    },
    front(f) { f.ell(32, 62, 6, 5.6, R.gold); f.ell(32, 62, 3.4, 3, R.red, { line: R.gold[0] }); f.stroke([30, 63, 32, 61.4, 34, 63], 1, R.gold[3]); }, // a small gold frown
  },
};
