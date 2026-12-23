// Head-and-shoulders drawings, one per person. Each is { skin, back?, body, head, front?, neck?, mid? }.
// f is a Face: 64 by 64, y down. head may be stretched, spun or swollen by effects, so keep all of it in head().
// neck: where the head joins. mid: the middle of the face.
import { R, INK } from './people-kit.js';

const { a, b, c } = R;
export const CAST = {
  player: {
    skin: R.farmer, mid: [32, 32],
    body(f) {
      f.neck(12, 46, 56);
      const M = f.shoulders(R.blue, { y: 52, tex: (x, y, t) => (t === 2 && (Math.floor(y / 2) + Math.floor(x)) % 4 === 0 ? R.blue[1] : 0) });
      f.box(20, 48, 24, 7, 3, R.blue, { bias: 0.1 }); for (let i = 22; i < 43; i += 3) f.stroke([i, 50, i, 53], 1, R.blue[1]);
      f.poly([42, 57, 51, 55, 54, 63, 45, 65], R.red, { clip: M, tex: (x, y) => ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? R.red[1] : 0) }); for (const [x, y] of [[42, 59], [43, 62], [45, 55], [49, 54], [53, 57], [54, 60]]) f.dot(x, y, '#fff8e3');
    },
    head(f) {
      f.blob([11, 26, 5, 34, 9, 44, 16, 46, 48, 46, 54, 42, 58, 32, 52, 20, 32, 12, 14, 18], R.mop); // hair behind
      f.ear(11, 34, 4, 5); f.ear(53, 32, 4, 5);
      f.blob([14, 26, 15, 40, 23, 50, 34, 52, 45, 48, 50, 38, 50, 24, 40, 16, 22, 17], R.farmer);
      f.cheek(19, 41, 4.5); f.cheek(46, 39, 4.5);
      f.eye(23, 32, 6.5, 7.5, { lid: 0.12, look: [0.2, -0.1], pup: 3.2 }); f.eye(41, 31, 5, 5.5, { lid: 0.3, look: [-0.2, -0.1], pup: 2.7 });
      f.nose(33, 38); f.ell(33, 38, 3.6, 3, R.farmer, { line: 'under', bias: 0.15 });
      f.mouth(34, 45, 15, { curve: 2.4, tilt: 1, teeth: 'gap' });
      for (const [x, y] of [[27, 40], [29, 42], [38, 41], [40, 39], [25, 42]]) f.dot(x, y, R.farmer[1]);
      f.stroke([44, 44, 48, 42, 49, 45], 1.7, '#6b3f3c'); // mud
      f.blob([10, 30, 8, 20, 13, 10, 20, 9, 22, 3, 28, 7, 37, 2, 38, 8, 49, 7, 48, 13, 57, 19, 55, 30, 51, 24, 47, 22, 43, 27, 38, 19, 32, 25, 27, 19, 21, 25, 17, 22, 14, 29], R.mop);
      f.brow(27, 23.5, 19, 24, 2, R.mop[0]); f.brow(38, 24, 46, 23, 2, R.mop[0]);
      f.blob([43, 8, 47, 1, 55, 1, 53, 8, 46, 11], R.lime); f.stroke([45, 9, 52, 3], 1, R.lime[0]);
    },
  },
  norbert: {
    skin: R.ruddy, mid: [32, 33],
    body(f) { f.shoulders(R.yellow, { y: 46, l: 1, r: 63, n: 16 }); f.stroke([32, 56, 32, 66], 1, R.yellow[0]); },
    head(f) {
      f.blob([15, 26, 14, 38, 22, 46, 42, 46, 50, 38, 49, 26, 32, 18], R.ruddy);
      f.cheek(19, 36, 5, '#e2574f'); f.cheek(47, 35, 5, '#e2574f');
      f.eye(23, 30, 4, 4.4, { lid: 0.62, low: 0.2, pup: 2 }); f.eye(42, 29, 5, 5.5, { lid: 0.2, look: [-0.3, 0.2], pup: 2.4 });
      f.blob([12, 32, 6, 42, 9, 52, 14, 56, 18, 62, 25, 61, 31, 66, 38, 61, 46, 62, 49, 55, 57, 51, 58, 41, 52, 31, 47, 39, 40, 41, 25, 41, 17, 39], R.white, { r: 7 });
      f.stroke([16, 50, 20, 56], 1, R.white[1]); f.stroke([46, 47, 43, 55], 1, R.white[1]); f.stroke([28, 57, 30, 61], 1, R.white[1]);
      f.mouth(32, 48, 13, { curve: 1.5, teeth: 'few', open: true, h: 6 });
      f.blob([33, 41, 24, 38, 14, 42, 13, 47, 22, 48, 32, 45, 42, 48, 53, 45, 50, 40, 42, 38], R.white, { r: 4 });
      f.nose(33, 36); f.ell(33, 36, 8, 6.5, ['#8a2f4a', '#cf4a4f', '#f0705c', '#ffb59a']); f.dot(30, 38, '#cf4a4f'); f.dot(36, 39, '#8a2f4a');
      f.brow(27, 25, 17, 25, 3.6, R.white, { line: INK }); f.brow(37, 23, 48, 23, 3.6, R.white, { line: INK });
      f.blob([14, 22, 16, 9, 25, 2, 37, 1, 47, 8, 50, 21], R.yellow); f.stroke([32, 3, 33, 17], 1, R.yellow[1]);
      f.blob([1, 32, 1, 26, 12, 18, 32, 15, 52, 17, 62, 24, 63, 31, 52, 24, 32, 21, 13, 25], R.yellow, { r: 5 });
    },
  },
  dot: {
    skin: a, mid: [32, 34],
    body(f) { f.shoulders(R.white, { y: 53, l: 2, r: 62 }); f.poly([17, 54, 47, 54, 51, 70, 13, 70], R.white, { tex: (x) => (Math.floor((x + 100) / 4) % 2 ? R.red[2] : 0) }); f.neck(16, 48, 55); },
    head(f) {
      f.blob([4, 30, 2, 20, 12, 14, 32, 10, 52, 14, 62, 21, 60, 32, 50, 22, 14, 22], R.brown);
      f.blob([5, 34, 6, 46, 18, 54, 32, 56, 47, 54, 58, 45, 59, 33, 50, 20, 32, 16, 14, 20], a);
      for (const [x, d] of [[4, -1], [60, 1]]) { f.stroke([x, 40, x + d * 3, 45, x, 51, x - d * 3, 45, x, 40], 2, R.gold[2], { line: INK }); }
      f.ell(12, 42, 6, 5, ['#d9536a', '#f0717a', '#ff9a94', '#ffd0c0'], { line: false }); f.ell(52, 41, 6, 5, ['#d9536a', '#f0717a', '#ff9a94', '#ffd0c0'], { line: false });
      f.eye(23, 32, 4.5, 6, { lid: 0.05, low: 0.2, look: [0.1, -0.2], pup: 2.7, lash: [[2.5, 1], [2, 3]] }); f.eye(41, 31, 5, 6.5, { lid: 0.05, low: 0.2, look: [-0.1, -0.2], pup: 2.9, lash: [[2.5, 1], [2, 3]] });
      f.nose(32, 38); f.ell(32, 38, 3.4, 2.8, a, { line: 'under', bias: 0.2 });
      f.mouth(32, 43, 25, { curve: 3, teeth: 'gap', open: true, h: 9 });
      f.brow(27, 23, 18, 22, 1.6, R.brown[0], { arch: 2 }); f.brow(37, 22, 47, 22, 1.6, R.brown[0], { arch: 2 });
      for (const [x, y] of [[8, 25], [14, 20], [21, 18], [43, 17], [50, 20], [56, 26]]) f.ell(x, y, 4, 3.6, R.brown);
      f.poly([13, 19, 9, 6, 22, 8, 32, 3, 43, 7, 55, 5, 51, 18, 32, 15], R.white, { r: 4 }); f.poly([13, 18, 12, 14.5, 32, 10.5, 52, 14, 51, 17.5, 32, 14.5], R.red[2], { line: false });
    },
  },
  ozzy: {
    skin: ['#7f4238', '#b9704a', '#e29b62', '#f8c98d'], mid: [32, 32],
    body(f) {
      const s = this.skin; f.neck(11, 48, 60);
      const pal = ['#f2657e', '#fbc93c', '#53b8a0', '#5286c4', '#a45bc8'];
      f.shoulders(R.pink, { y: 55, l: 6, r: 58, n: 8, tex: (x, y, t) => { const d = Math.hypot(x - 26, y - 66), an = Math.atan2(y - 66, x - 26), k = Math.floor(d / 4.2 + an * 1.4 + 20) % 5; return t === 0 ? 0 : pal[k]; } });
      f.blob([24, 54, 32, 60, 40, 54, 36, 57, 32, 58, 28, 57], s, { line: false });
    },
    head(f) {
      const s = this.skin;
      f.blob([12, 22, 9, 36, 12, 46, 18, 44, 46, 44, 52, 47, 55, 34, 51, 18, 32, 8], R.blonde);
      f.ear(16, 34, 3.4, 4.6, { rot: 0.2 }); f.ear(48, 34, 3.4, 4.6);
      f.blob([18, 20, 17, 36, 21, 48, 26, 57, 32, 60, 38, 57, 43, 48, 47, 36, 46, 20, 32, 12], s);
      f.eye(25, 31, 5.4, 4.8, { lid: 0.55, low: 0.05, look: [0.25, 0.3], pup: 2.5, iris: '#3ba396' }); f.eye(40, 32, 5.4, 4.8, { lid: 0.62, low: 0.05, look: [0.3, 0.3], pup: 2.5, iris: '#3ba396' });
      f.nose(32, 39); f.blob([30, 28, 34, 28, 36, 38, 37, 42, 32, 44, 27, 42, 28, 37], s, { line: 'under' }); f.stroke([26, 38, 32, 37, 38, 38.5], 3.2, '#f4fbff'); // sun cream
      f.mouth(33, 49, 14, { curve: 1.6, tilt: -1.2, teeth: 'full' });
      f.poly([29, 58, 36, 58, 33, 64], R.blonde, { r: 2 });
      f.brow(29, 24, 21, 25, 2.2, R.blonde[0]); f.brow(37, 25, 44, 26, 2.2, R.blonde[0]);
      f.blob([10, 32, 9, 18, 16, 7, 30, 2, 46, 5, 55, 16, 55, 30, 50, 24, 46, 17, 42, 24, 36, 18, 30, 26, 20, 31, 24, 22, 17, 24, 14, 36], R.blonde);
      f.stroke([18, 10, 14, 18, 13, 28], 1, R.blonde[1]); f.stroke([34, 6, 30, 14, 24, 22], 1, R.blonde[1]); f.stroke([44, 7, 48, 14, 52, 24], 1, R.blonde[1]);
    },
  },
  ivy: {
    skin: b, mid: [32, 34],
    body(f) { f.neck(12, 48, 58); f.shoulders(R.teal, { y: 53 }); f.poly([25, 52, 39, 52, 32, 62], b, { bias: -0.2 }); f.box(45, 57, 8, 5, 1, R.white); f.dot(47, 59, R.red[2]); f.dot(48, 59, R.red[2]); },
    head(f) {
      f.blob([20, 10, 16, 3, 24, 0, 33, -2, 42, 1, 47, 6, 43, 13, 30, 15], R.black); f.stroke([22, 4, 30, 8, 40, 5], 1, R.black[2]);
      f.stroke([44, 0, 34, 14], 2, R.yellow[2], { line: INK }); f.stroke([16, 2, 26, 12], 2, R.red[2], { line: INK });
      f.blob([11, 30, 10, 18, 20, 9, 44, 9, 54, 18, 53, 30, 52, 40, 48, 28, 16, 28, 12, 41], R.black);
      f.ear(13, 35, 3.4, 4.4); f.ear(51, 35, 3.4, 4.4);
      f.blob([16, 24, 14, 38, 17, 49, 32, 54, 47, 49, 50, 38, 48, 24, 40, 17, 24, 17], b);
      for (const [x, d] of [[23, 1], [42, -1]]) { f.ell(x, 40, 7.5, 5.5, ['#5b3558', '#7a4a66', '#9a6272', '#b57a7c'], { line: false }); f.stroke([x - 6, 42, x, 45.4, x + 6, 42], 1, '#5b3558'); f.stroke([x - 4, 41, x, 43, x + 4, 41], 1, '#7a4a66'); }
      f.eye(23, 33, 6.8, 6.4, { lid: 0.42, look: [0.1, 0.35], pup: 1.9, skin: ['#5b3558', '#845060', '#b0726a', '#cf9478'] }); f.eye(42, 33, 6.8, 6.4, { lid: 0.52, look: [-0.1, 0.35], pup: 1.9, skin: ['#5b3558', '#845060', '#b0726a', '#cf9478'] });
      if (!f.eyeFx.length) for (const [x, y] of [[18, 34], [19, 36], [47, 34], [46, 36]]) f.dot(x, y, '#e8566a');
      f.nose(33, 40); f.ell(32.5, 40, 3, 2.6, b, { line: 'under', bias: 0.1 });
      f.mouth(32, 48, 12, { curve: -1, tilt: 0.6 });
      f.brow(28, 23, 18, 26, 1.8, INK); f.brow(37, 23, 47, 26.5, 1.8, INK);
      f.blob([13, 28, 14, 15, 26, 9, 42, 10, 51, 18, 51, 29, 45, 19, 36, 17, 30, 21, 24, 18, 18, 22], R.black);
      f.stroke([50, 16, 57, 13, 58, 18], 1, R.black[1]); f.stroke([14, 17, 7, 16, 6, 21], 1, R.black[1]); f.stroke([28, 10, 26, 5, 20, 7], 1, R.black[1]);
    },
    front(f) { f.stroke([14, 53, 18, 57, 14, 62], 2.4, R.white, { line: INK, straight: true }); f.box(1, 50, 14, 15, 2, R.white); f.ell(8, 51, 6, 1.8, '#5e3638', { line: false }); f.dot(6, 57, R.red[2]); f.dot(9, 57, R.red[2]); f.rect(5, 58, 6, 2, R.red[2]); f.rect(6, 60, 4, 1, R.red[2]); f.rect(7, 61, 2, 1, R.red[2]); f.stroke([5, 47, 3, 44, 6, 41, 4, 38], 1, '#e3e8ea'); f.stroke([10, 47, 9, 44, 11, 42], 1, '#e3e8ea'); },
  },
  barry: {
    skin: a, mid: [33, 18], neck: [33, 34],
    back(f) { f.ell(33, 47, 29, 22, R.red); f.ell(33, 47, 25, 18, R.white, { bias: -0.2 }); f.stroke([12, 34, 8, 44, 13, 58], 1.6, R.gold[2]); f.stroke([53, 33, 59, 45, 54, 58], 1.6, R.gold[2]); },
    body(f) {
      f.shoulders(R.white, { y: 56, l: 11, r: 55, n: 8, cx: 33 }); f.poly([16, 70, 18, 59, 27, 57, 33, 66, 39, 57, 48, 59, 50, 70], R.green);
      f.poly([28, 28, 38, 28, 38, 58, 41, 61, 25, 61, 28, 57], a, { bias: -0.05 }); f.ell(34, 47, 3, 3.4, a, { line: 'under' });
      f.wrinkle([28, 52, 33, 54, 38, 52]); f.poly([25, 59, 33, 62, 25, 65], R.maroon); f.poly([41, 59, 33, 62, 41, 65], R.maroon);
    },
    head(f) { f.with([0.84, 0, 0, 0.84, 5.3, 1], () => this.face(f)); },
    face(f) {
      for (const [x, y, r] of [[17, 14, 6], [15, 22, 6], [49, 13, 6], [51, 22, 6], [22, 7, 6], [44, 6, 6], [33, 4, 7]]) f.ell(x, y, r, r, R.ginger);
      f.ear(20, 24, 2.6, 4); f.ear(46, 24, 2.6, 4);
      f.blob([21, 14, 21, 26, 19, 31, 26, 38, 33, 40, 40, 38, 47, 31, 45, 26, 45, 14, 33, 8], a);
      f.ell(23, 31, 4.6, 4, ['#d9695f', '#ee8a76', '#fbb393', '#ffdcc0'], { line: false }); f.ell(43, 31, 4.6, 4, ['#d9695f', '#ee8a76', '#fbb393', '#ffdcc0'], { line: false });
      f.eye(28, 21, 4, 5, { lid: 0.1, look: [0.4, -0.3], pup: 1.9 }); f.eye(38, 20, 4.6, 5.6, { lid: 0.05, look: [-0.3, -0.3], pup: 2 });
      f.nose(33, 28); f.blob([32, 20, 34, 20, 37, 28, 33, 31, 29, 28], a, { line: 'under' });
      f.mouth(33, 34, 9, { curve: 0.6 });
      f.brow(31, 14, 24, 14, 1.8, R.ginger[1], { arch: 2 }); f.brow(36, 12, 43, 13, 1.8, R.ginger[1], { arch: 2 });
      for (const [x, y, r] of [[25, 9, 4], [31, 7, 4.4], [38, 7, 4.4], [43, 10, 4]]) f.ell(x, y, r, r, R.ginger);
    },
    front(f) { f.stroke([24, 58, 18, 48, 23, 36], 1, R.silver[1]); f.stroke([42, 58, 48, 48, 43, 36], 1, R.silver[1]); if (!f.fx.has('bighead')) { const y = f.mood === 'plain' && !f.fx.size && !f.o.talk ? 34 : 41; f.box(24, y, 18, 4, 1, R.silver); for (let x = 26; x < 41; x += 3) f.stroke([x, y + 2, x + 1, y + 2], 1, R.black[1]); } },
  },
  mabel: {
    skin: R.pale, mid: [32, 36],
    body(f) { f.neck(15, 48, 58); f.shoulders(R.lav, { y: 54, tex: (x, y, t) => (t === 2 && (x + y) % 4 < 1 ? R.lav[3] : 0) }); f.poly([22, 53, 32, 63, 42, 53, 42, 57, 32, 70, 22, 57], R.white); f.ell(32, 60, 3, 3.4, R.pink); },
    head(f) {
      f.blob([10, 32, 9, 20, 18, 12, 46, 12, 55, 20, 54, 32, 46, 24, 18, 24], R.grey);
      f.ear(11, 38, 3, 5); f.ear(53, 38, 3, 5); f.ell(11, 45, 1.8, 1.8, R.white); f.ell(53, 45, 1.8, 1.8, R.white);
      f.blob([16, 26, 14, 38, 9, 46, 14, 54, 24, 55, 32, 57, 40, 55, 50, 54, 55, 46, 50, 38, 48, 26, 32, 20], R.pale);
      f.wrinkle([13, 47, 17, 52, 23, 52]); f.wrinkle([51, 47, 47, 52, 41, 52]); f.cheek(18, 45, 4, '#ee8a98', 0.35); f.cheek(47, 45, 4, '#ee8a98', 0.35);
      f.eye(24, 33, 3.4, 3, { lid: 0.35, low: 0.1, look: [0.9, 0], pup: 1.4 }); f.eye(41, 33, 3.4, 3, { lid: 0.4, low: 0.1, look: [0.9, 0], pup: 1.4 });
      f.nose(32, 41); f.blob([30, 31, 34, 31, 35, 38, 37, 42, 32, 45, 27, 42, 29, 38], R.pale, { line: 'under' });
      f.mouth(32, 50, 7, { curve: -1.4, lip: R.pink, teeth: 'full' }); for (const x of [27, 37]) f.wrinkle([x, 48, x + (x < 32 ? 1 : -1), 50]);
      for (const x of [23.5, 41.5]) { f.stroke([x - 6, 38.5, x - 5, 42, x, 44, x + 5, 42, x + 6, 38.5, x - 6, 38.5], 1, R.gold[1], { straight: true }); f.dot(x - 3, 40, '#ffffff'); f.dot(x - 2, 39, '#ffffff'); }
      f.stroke([29.5, 39.5, 35, 39.5], 1, R.gold[1]); f.stroke([17, 38, 11, 36], 1, R.gold[1]); f.stroke([48, 38, 53, 36], 1, R.gold[1]);
      f.brow(28, 27, 20, 25, 1.4, R.grey[1], { arch: 2.5 }); f.brow(37, 26, 45, 28, 1.4, R.grey[1], { arch: 2 });
      const cur = (x, y, w, h, r = 0) => f.with([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), x, y], () => { f.box(-w / 2, -h / 2, w, h, 3, R.pink); f.stroke([-w / 2 + 2, -h / 2 + 2, -w / 2 + 2, h / 2 - 2], 1, R.pink[1]); f.stroke([w / 2 - 2, -h / 2 + 2, w / 2 - 2, h / 2 - 2], 1, R.pink[1]); f.stroke([-w / 2 + 4, 0, w / 2 - 4, 0], 1.4, R.grey[3]); });
      cur(9, 27, 11, 8, -1.2); cur(55, 27, 11, 8, 1.2); cur(16, 15, 13, 9, -0.6); cur(48, 15, 13, 9, 0.6); cur(32, 16, 17, 9); cur(32, 6, 18, 10);
    },
  },
  wren: {
    skin: c, mid: [32, 32],
    body(f) { f.neck(13, 46, 58); f.shoulders(R.red, { y: 54, l: 8, r: 56 }); f.poly([24, 53, 32, 61, 40, 53, 40, 51, 24, 51], R.white, { bias: -0.2 }); f.poly([24, 52, 40, 52, 32, 60], c, { bias: -0.2 }); f.poly([10, 57, 16, 54, 48, 70, 40, 72], R.blue); },
    head(f) {
      for (const [x, y, r] of [[13, 22, 5], [51, 22, 5], [15, 13, 6], [49, 13, 6], [24, 7, 6.5], [40, 7, 6.5], [32, 5, 7]]) f.ell(x, y, r, r, R.black);
      f.ear(14, 33, 3, 4.6); f.ear(50, 33, 3, 4.6);
      f.blob([17, 18, 16, 34, 19, 45, 27, 54, 32, 55, 39, 53, 46, 44, 48, 34, 47, 18, 32, 11], c);
      f.wrinkle([20, 40, 23, 46]); f.wrinkle([45, 40, 42, 46]);
      f.nose(32, 38); f.blob([30, 28, 35, 28, 37, 38, 34, 41, 28, 39], c, { line: 'under' });
      f.mouth(33, 45, 19, { curve: 2.6, tilt: -1.4, teeth: 'full', open: true, h: 6.5 });
      f.brow(28, 23, 19, 20, 2, INK); f.brow(37, 23, 46, 19, 2, INK);
      const V = f.blob([12, 25, 32, 27, 53, 24, 53, 33, 44, 37, 36, 36, 32, 32, 28, 36, 20, 37, 12, 33], R.blue, { tex: (x, y) => { const v = y - 24 + Math.sin(x * 0.35) * 1.3; return v < 3 ? '#ffe98a' : v < 5 ? '#ff9a5a' : v < 7.5 ? '#f0567a' : v < 10 ? '#8a58c2' : '#38589c'; } });
      f.stroke([17, 35, 24, 26], 2, '#fff7e0', { clip: V }); f.stroke([37, 34, 43, 26], 1, '#fff7e0', { clip: V }); f.lensEye(22, 31, 4); f.lensEye(43, 30, 4);
      f.poly([14, 20, 14, 14, 32, 10, 50, 14, 50, 20, 32, 16], R.yellow, { r: 3 });
      for (const [x, y, r] of [[23, 10, 4], [31, 8, 4.6], [40, 9, 4]]) f.ell(x, y, r, r, R.black);
    },
  },
};
