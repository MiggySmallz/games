// All the pictures, drawn once at start-up into one big sheet.
import { WEAPONS, PASSIVES, POWERS } from './data.js';
const INK = '#1e1a30', TAU = Math.PI * 2;
let c; // the canvas being drawn on
const paint = (f, w = 3) => { if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
const R = (x, y, w, h, r, f, l) => { c.beginPath(); c.roundRect(x, y, w, h, r); paint(f, l); };
const C = (x, y, r, f, l) => { c.beginPath(); c.arc(x, y, r, 0, TAU); paint(f, l); };
const El = (x, y, a, b, rot, f, l) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); paint(f, l); };
const P = (p, f, l) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); paint(f, l); };
const L = (p, col, w = 3) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
const arc = (x, y, r, a, b, col, w = 3) => { c.beginPath(); c.arc(x, y, r, a, b); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
const T = (s, x, y, size, col, w = 700, al = 'center') => { c.font = `${w} ${size}px "Barlow Condensed",sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const eyes = (x, y, g, r = 5, mad = 1) => { for (const s of [-1, 1]) { C(x + s * g, y, r, '#fff', 2.4); C(x + s * g * 0.8 + 1, y + 0.8, r * 0.45, INK, 0); if (mad) L([[x + s * (g + r + 1), y - r - 3], [x + s * (g - r), y - r + 1.5]], INK, 3.2); } };
const mouth = (w, y, open) => { // a zip that is also teeth
  if (!open) { L([[-w, y], [w, y]], INK, 5); const p = []; for (let i = 0; i <= 12; i++) p.push([-w + 2 + (i / 12) * (w * 2 - 4), y + (i % 2 ? 1.8 : -1.8)]); L(p, '#ffe9a8', 1.8); R(w - 5, y - 1, 6, 8, 2, '#ffd34d', 2); return; }
  const h = open; c.beginPath(); c.ellipse(0, y, w, h, 0, 0, TAU); paint('#5c1230', 3.4); c.save(); c.clip(); El(0, y + h * 0.8, w * 0.55, h * 0.62, 0, '#ff6f91', 0); const n = 6; for (let i = 0; i < n; i++) { const x = -w + ((i + 0.5) / n) * w * 2, q = w / n; P([[x - q, y - h - 2], [x + q, y - h - 2], [x, y - h * 0.18]], '#fffbe8', 1.6); P([[x - q, y + h + 2], [x + q, y + h + 2], [x, y + h * 0.3]], '#fffbe8', 1.6); } c.restore(); c.beginPath(); c.ellipse(0, y, w, h, 0, 0, TAU); paint(null, 3.4);
};
const wheels = (x, y) => { for (const s of [-1, 1]) C(s * x, y, 4.2, '#4a4660', 2.4); };

const ENEMY = {
  duffel: [64, 56, (o) => { c.beginPath(); c.arc(0, -12, 13, Math.PI, 0); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#e8a04a'; c.stroke(); R(-26, -16, 52, 36, 14, '#d2493f'); R(-26, 9, 52, 11, [0, 0, 14, 14], '#a5343a', 0); R(-26, -16, 52, 36, 14, null); for (const x of [-15, 9]) R(x, -15, 6, 34, 1, '#f0b45c', 0); mouth(19, 6, o && 12); eyes(0, -6, 8); }],
  pack: [44, 48, (o) => { arc(0, -14, 6, Math.PI, 0, INK, 5); R(-15, -15, 30, 34, [13, 13, 8, 8], '#36a7c9'); R(-10, 6, 20, 11, 4, '#2b82ab', 2.4); mouth(10, 2, o && 8); eyes(0, -6, 5.5, 4); }],
  roller: [56, 76, (o) => { L([[-9, -20], [-9, -34], [9, -34], [9, -20]], INK, 7); L([[-9, -20], [-9, -34], [9, -34], [9, -20]], '#aab4c4', 2.8); R(-21, -22, 42, 48, 8, '#7a56c8'); for (const x of [-12, 0, 12]) L([[x, -17], [x, 21]], '#6243a8', 3); mouth(15, 9, o && 12); eyes(0, -8, 8); wheels(13, 29); }],
  brief: [60, 50, (o) => { R(-9, -22, 18, 11, 4, null, 7); R(-9, -22, 18, 11, 4, null, 0); c.strokeStyle = '#c8995a'; c.lineWidth = 2.6; c.stroke(); R(-25, -14, 50, 34, 5, '#8a5a34'); R(-25, -14, 50, 8, [5, 5, 0, 0], '#a7713f', 0); R(-25, -14, 50, 34, 5, null); mouth(18, 9, o && 10); for (const x of [-19, 13]) R(x, -11, 6, 6, 1, '#ffd34d', 2); eyes(0, -3, 7, 4.4); }],
  vanity: [60, 58, (o) => { arc(0, -14, 11, Math.PI, 0, INK, 7); arc(0, -14, 11, Math.PI, 0, '#fff0f6', 2.6); R(-23, -15, 46, 38, 12, '#f28bb8'); R(-23, 11, 46, 12, [0, 0, 12, 12], '#d4699b', 0); R(-23, -15, 46, 38, 12, null); mouth(16, 9, o && 11); eyes(0, -4, 8); for (const s of [-1, 1]) for (const k of [0, 1]) L([[s * (12 + k * 3), -9], [s * (15 + k * 4), -14]], INK, 2); }],
  cube: [32, 32, () => { R(-11, -11, 22, 22, 5, '#ffc6de'); mouth(7, 5, 0); eyes(0, -3, 4, 3); }],
  crate: [58, 58, () => { R(-22, -20, 44, 42, 3, '#d9a65b'); for (const y of [-7, 7]) L([[-20, y], [20, y]], '#a8783a', 2.4); R(-22, -20, 44, 42, 3, null, 3.4); R(-17, 7, 34, 11, 1, '#e8443a', 2); T('FRAGILE', 0, 13, 10.5, '#fff'); eyes(0, -6, 8, 5.4, 0); L([[-15, -15], [-6, -12]], INK, 3); L([[15, -15], [6, -12]], INK, 3); }],
  shell: [80, 88, (o) => { L([[-11, -28], [-11, -39], [11, -39], [11, -28]], INK, 7.5); L([[-11, -28], [-11, -39], [11, -39], [11, -28]], '#c6d0da', 3); R(-30, -30, 60, 64, 15, '#3fae7c'); for (const x of [-20, -7, 7, 20]) L([[x, -23], [x, 27]], '#2f8a63', 4.4); R(-30, -30, 60, 64, 15, null, 3.6); mouth(22, 12, o && 16); eyes(0, -9, 11, 7); wheels(19, 37); }],
  golden: [56, 76, (o) => { L([[-9, -20], [-9, -34], [9, -34], [9, -20]], INK, 7); L([[-9, -20], [-9, -34], [9, -34], [9, -20]], '#fff2b8', 2.8); R(-21, -22, 42, 48, 8, '#ffc93a'); P([[-21, 6], [-2, -22], [10, -22], [-21, 22]], '#ffe791', 0); R(-21, -22, 42, 48, 8, null, 3.4); mouth(12, 10, o && 7); eyes(0, -7, 8, 6, 0); wheels(13, 29); }],
  case: [64, 56, () => { R(-9, -23, 18, 11, 4, null, 7.5); c.strokeStyle = '#efe3c8'; c.lineWidth = 3; c.stroke(); R(-26, -15, 52, 37, 7, '#c98a4b'); for (const x of [-17, 11]) R(x, -15, 6, 37, 0, '#8a5630', 0); R(-26, -15, 52, 37, 7, null, 3.4); L([[-26, 1], [26, 1]], INK, 2.4); for (const x of [-17, 11]) R(x - 1, -3, 8, 8, 1.5, '#ffd34d', 2); El(1, 10, 7, 5, -0.2, '#5fc0ff', 1.6); P([[-6, -11], [4, -12], [3, -5], [-6, -5]], '#ff7a5c', 1.6); }],
};
const boss = {
  carousel: [220, 220, () => { C(0, 0, 96, '#2c2942', 5); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; L([[Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a + 0.16) * 93, Math.sin(a + 0.16) * 93]], '#4a4668', 4); } C(0, 0, 60, '#c9d2dc', 5); const col = ['#d2493f', '#36a7c9', '#f28bb8', '#3fae7c', '#ffc93a', '#8a5a34']; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.save(); c.translate(Math.cos(a) * 78, Math.sin(a) * 78); c.rotate(a + Math.PI / 2); R(-6, -15, 12, 7, 3, null, 3); R(-16, -11, 32, 22, 6, col[i]); L([[-16, 0], [16, 0]], INK, 2); c.restore(); } }],
  hub: [130, 130, () => { C(0, 0, 50, '#e9eef2', 5); C(0, 0, 41, '#ffcf3a', 3); eyes(0, -11, 17, 11); c.translate(0, 0); mouth(25, 17, 13); }],
  trunk: [200, 190, (o) => { R(-82, -58, 164, 128, 14, '#9b5b35', 5); R(-82, -58, 164, 34, [14, 14, 0, 0], '#b8713f', 5); for (const x of [-58, 38]) R(x, -58, 20, 128, 0, '#5f3724', 4); for (const [x, y] of [[-82, -58], [66, -58], [-82, 54], [66, 54]]) R(x, y, 16, 16, 4, '#ffd34d', 3.4); R(-34, -52, 68, 22, 2, '#fff3d6', 3); T('OVERSIZED', 0, -40, 17, '#d2352c'); eyes(0, -6, 26, 14); mouth(50, 36, o ? 27 : 0); }],
  customs: [230, 250, (o) => { R(-92, -52, 34, 158, 6, '#5d6b8a', 5); R(58, -52, 34, 158, 6, '#5d6b8a', 5); R(-92, -72, 184, 44, 10, '#7f90b5', 5); R(-58, -28, 116, 126, 0, '#141a33', 4); for (let i = 0; i < 9; i++) R(-56 + i * 12.6, 48, 11.4, 50, [0, 0, 3, 3], '#33406b', 2); R(-60, -63, 120, 25, 3, '#12162a', 3); T('CUSTOMS', 0, -50, 23, '#ffcf3a'); c.save(); c.translate(0, 8); eyes(0, -8, 24, 15); mouth(38, 26, o ? 19 : 12); c.restore(); P([[-46, -74], [-52, -88], [52, -88], [46, -74]], '#20315f', 4.4); El(0, -98, 50, 16, 0, '#2b4183', 4.4); C(0, -92, 9, '#ffd34d', 3); for (const s of [-1, 1]) C(s * 75, -84, 8, s > 0 ? '#ff5a4d' : '#63e07c', 3); }],
};
const ITEM = {
  dryer: () => { R(-4, 0, 12, 22, 4, '#e24f7f'); C(-2, -6, 14, '#ff7aa5'); P([[8, -13], [23, -11], [23, 0], [9, 1]], '#58506f'); C(-2, -6, 5, '#ffd0df', 2); },
  marbles: () => { P([[-15, 2], [-9, -17], [9, -17], [15, 2], [11, 20], [-11, 20]], '#8d6bd1'); L([[-9, -12], [9, -12]], '#ffd34d', 4); C(-6, 7, 7, '#4fd0e8', 2.4); C(7, 4, 6, '#ff7a5c', 2.4); C(4, 14, 5.4, '#a4e04f', 2.4); },
  needles: () => { L([[-14, 18], [14, -14]], INK, 7); L([[-14, 18], [14, -14]], '#dfe8f0', 3.4); C(14, -14, 4, null, 3); R(-19, -17, 20, 15, 3, '#e8443a'); for (const y of [-13, -9.5, -6]) L([[-17, y], [-1, y]], '#ff958a', 2); },
  ducks: () => { El(-2, 9, 18, 12, 0, '#ffd23a'); C(6, -7, 11, '#ffd23a'); P([[15, -7], [25, -4], [15, 0]], '#ff8a2b'); C(9, -10, 2.6, INK, 0); El(-6, 8, 8, 5, -0.3, '#f0b41e', 2); },
  bowling: () => { C(0, 0, 20, '#3a4fa8'); El(-7, -9, 7, 4, -0.7, '#6f86e0', 0); for (const [x, y] of [[3, -7], [10, -4], [5, 1]]) C(x, y, 2.6, INK, 0); },
  globe: () => { C(0, -4, 18, '#a8e4f7'); P([[-7, 8], [0, -11], [7, 8]], '#3fae7c', 2); for (const [x, y] of [[-9, -8], [8, -11], [10, 0], [-10, 3], [1, -15]]) C(x, y, 1.9, '#fff', 0); P([[-15, 9], [15, 9], [18, 21], [-18, 21]], '#8a5a34'); },
  golf: () => { for (const [x, k] of [[-7, '#e8443a'], [1, '#5fc0ff'], [9, '#a4e04f']]) { L([[x * 0.6, 14], [x * 1.6, -15]], INK, 5); L([[x * 0.6, 14], [x * 1.6, -15]], '#cfd8e0', 2.2); R(x * 1.6 - 5, -21, 10, 7, 3, k, 2.4); } P([[-11, -2], [11, -2], [8, 22], [-8, 22]], '#2f8a63'); L([[-9, 6], [9, 6]], '#ffd34d', 3); },
  adapter: () => { R(-15, -10, 30, 28, 6, '#f3f5f7'); for (const x of [-7, 7]) R(x - 2.5, -21, 5, 12, 1, '#ffd34d', 2.4); P([[3, -5], [-7, 6], [-1, 6], [-3, 15], [8, 3], [1, 3]], '#ffb800', 2); },
  boomerang: () => { P([[-19, 13], [-3, -19], [8, -17], [20, 11], [12, 16], [2, -4], [-9, 17]], '#e8913a'); for (const [x, y] of [[-10, 5], [2, -11], [12, 7]]) C(x, y, 2.4, '#fff3d6', 0); },
  toaster: () => { R(-10, -21, 20, 14, 5, '#e9b36a'); R(-20, -11, 40, 27, 9, '#c4d2dd'); R(-20, 6, 40, 10, [0, 0, 9, 9], '#93a5b5', 0); R(-20, -11, 40, 27, 9, null); R(11, -4, 5, 11, 2, '#e8443a', 2); C(-8, 3, 4, '#fff', 2); },
  umbrella: () => { L([[0, -14], [0, 17]], INK, 5.6); L([[0, -14], [0, 17]], '#c8995a', 2.4); arc(5, 16, 5, 0, Math.PI, INK, 5); c.beginPath(); c.arc(0, 1, 21, Math.PI, 0); c.closePath(); paint('#e8443a'); c.beginPath(); c.ellipse(0, 1, 8, 21, 0, Math.PI, 0); paint('#fff3d6', 2.4); },
  hairspray: () => { R(-9, -8, 18, 30, 4, '#c04fd6'); R(-9, 3, 18, 8, 0, '#ffd34d', 0); R(-9, -8, 18, 30, 4, null); R(-5, -16, 10, 8, 2, '#f3f5f7'); for (const [x, y] of [[9, -19], [14, -14], [15, -21]]) C(x, y, 2, '#ffc6ff', 1.4); },
  perfume: () => { R(-14, -3, 28, 24, 6, '#9be06b'); R(-5, -10, 10, 8, 1, '#ffd34d', 2.4); R(-8, -20, 16, 11, 3, '#3f7a4a'); P([[-7, 5], [0, 12], [7, 5], [0, 17]], '#e6ffd2', 0); },
  disco: () => { L([[0, -22], [0, -15]], INK, 4); C(0, 2, 18, '#9fb2dc'); c.save(); c.beginPath(); c.arc(0, 2, 16.6, 0, TAU); c.clip(); const k = ['#ff7bc0', '#5fc0ff', '#fff', '#ffd34d', '#b7a4ff']; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { c.fillStyle = k[(x * 3 + y * 2) % 5]; c.fillRect(-17 + x * 6, -15 + y * 6, 4.8, 4.8); } c.restore(); C(0, 2, 18, null); },
  fireworks: () => { for (const [x, r, k] of [[-9, -0.25, '#5fc0ff'], [9, 0.25, '#ffd34d'], [0, 0, '#e8443a']]) { c.save(); c.translate(x, 0); c.rotate(r); L([[0, 8], [0, 22]], '#c8995a', 3); R(-5, -10, 10, 20, 1, k, 2.6); P([[-7, -10], [7, -10], [0, -21]], '#fff3d6', 2.6); c.restore(); } },
  mic: () => { P([[-4, 0], [6, 4], [-8, 23], [-14, 19]], '#3b3654'); C(5, -7, 12, '#c4d2dd'); for (const k of [-5, 0, 5]) { L([[5 + k - 5, -15], [5 + k + 5, 1]], '#7f8fa3', 1.6); L([[5 + k + 5, -15], [5 + k - 5, 1]], '#7f8fa3', 1.6); } C(5, -7, 12, null); },
  clock: () => { for (const s of [-1, 1]) { C(s * 11, -14, 7, '#ffd34d'); L([[s * 9, 15], [s * 14, 21]], INK, 5); } C(0, 2, 17, '#e8443a'); C(0, 2, 12, '#fff', 2.4); L([[0, 2], [0, -6]], INK, 3); L([[0, 2], [6, 4]], INK, 3); },
  cat: () => { R(-9, -21, 18, 9, 4, null, 5); R(-21, -13, 42, 33, 8, '#5fc0a8'); R(-14, -7, 28, 22, 4, '#1b2a3c', 2.6); for (const s of [-1, 1]) { El(s * 6, 3, 4, 5, 0, '#ffe14d', 0); El(s * 6, 3, 1.3, 4.6, 0, INK, 0); } for (const x of [-7, 0, 7]) L([[x, -7], [x, 15]], '#c4d2dd', 2); },
  vacuum: () => { L([[5, -5], [16, -20]], INK, 7); L([[5, -5], [16, -20]], '#ffd34d', 3); C(0, 5, 15, '#5b3fb0'); C(0, 5, 9, '#16102e', 2.4); arc(0, 5, 5, 0, 4, '#b7a4ff', 2.4); C(0, 5, 1.6, '#fff', 0); },
  package: () => { R(-19, -13, 38, 32, 3, '#b98550'); R(-4, -13, 8, 32, 0, '#e8d6a8', 0); R(-19, -13, 38, 32, 3, null); T('?', 0, 4, 27, '#e8443a'); L([[9, -13], [12, -20]], INK, 3); C(13, -21, 3, '#ff5a4d', 2); },
  bogof: () => { P([[-21, -11], [21, -11], [21, -4], [17, 0], [21, 4], [21, 12], [-21, 12], [-21, 4], [-17, 0], [-21, -4]], '#ffd34d'); T('2 for 1', 0, 1, 14, '#c0322b'); },
  teeth: () => { R(-18, -10, 36, 10, 5, '#ff6f91'); for (let i = 0; i < 6; i++) { const x = -15 + i * 5.2, h = i === 1 || i === 4 ? 15 : 7; P([[x, -1], [x + 4.6, -1], [x + 2.3, h]], '#fff', 2); } },
  battery: () => { R(-4, -21, 8, 6, 1, '#93a5b5', 2.6); R(-11, -16, 22, 36, 4, '#33304a'); R(-11, -16, 22, 11, [4, 4, 0, 0], '#ffb800', 2.6); P([[2, -2], [-6, 8], [-1, 8], [-3, 16], [6, 5], [1, 5]], '#ff5a4d', 0); },
  chilli: () => { c.beginPath(); c.moveTo(8, -11); c.quadraticCurveTo(17, 10, -17, 19); c.quadraticCurveTo(-2, 8, -4, -8); c.closePath(); paint('#ff3d2e'); P([[-6, -8], [2, -15], [10, -11], [4, -6]], '#4faa4a', 2.4); L([[3, -14], [6, -21]], '#4faa4a', 3.4); },
  bands: () => { for (const [x, y, k] of [[-5, -3, '#ff7a5c'], [6, 0, '#5fc0ff'], [-1, 6, '#ffd34d']]) { El(x, y, 14, 10, x * 0.2, null, 7); c.strokeStyle = k; c.lineWidth = 3; c.stroke(); } },
  trolley: () => { L([[-15, -19], [-9, -19], [-3, 14], [17, 14]], INK, 6.6); L([[-15, -19], [-9, -19], [-3, 14], [17, 14]], '#c4d2dd', 2.8); R(-3, -8, 18, 19, 3, '#e8913a'); C(0, 19, 4, '#4a4660', 2.4); C(14, 19, 4, '#4a4660', 2.4); },
  banana: () => { c.beginPath(); c.moveTo(-17, -13); c.quadraticCurveTo(-13, 14, 16, 13); c.quadraticCurveTo(21, 7, 16, 5); c.quadraticCurveTo(-1, 6, -9, -16); c.closePath(); paint('#ffdb3a'); R(-18, -20, 9, 7, 2, '#8a5a34', 2.4); },
  meal: () => { El(0, 7, 21, 11, 0, '#c4d2dd'); El(0, 5, 15, 7, 0, '#fff', 2); El(-4, 1, 9, 6, -0.3, '#c9713a', 2.6); C(7, 2, 4.4, '#8fe36b', 2.2); for (const x of [-7, 1]) L([[x, -10], [x + 3, -14], [x, -19]], '#fff', 2.6); },
  sauce: () => { R(-8, -5, 16, 26, 5, '#ff3d2e'); R(-4.5, -14, 9, 10, 2, '#ff3d2e'); R(-5.5, -21, 11, 8, 2, '#4faa4a'); R(-8, 2, 16, 12, 0, '#fff3d6', 2.4); P([[0, 3], [4, 9], [0, 13], [-4, 9]], '#ff8a2b', 0); },
  socks: () => { P([[-9, -20], [5, -20], [5, 3], [17, 9], [15, 18], [-3, 16], [-9, 8]], '#b7a4ff'); L([[-9, -14], [5, -14]], '#fff', 4); P([[14, -20], [6, -7], [11, -7], [8, 3], [20, -10], [14, -10]], '#ffe14d', 2.4); },
  elbows: () => { L([[-15, -17], [10, 1], [-13, 17]], INK, 15); L([[-15, -17], [10, 1], [-13, 17]], '#ff8a2b', 9.5); C(-14, 17, 5, '#f2b98c', 2.6); P([[14, -5], [23, 1], [14, 7]], '#fff', 2.6); L([[17, -13], [22, -17]], INK, 3); L([[17, 15], [22, 19]], INK, 3); },
  popper: () => { P([[-20, 20], [-9, -7], [7, 9]], '#e24fd0'); L([[-15, 8], [-7, 15]], '#ffd34d', 4); El(-1, 1, 11, 4.4, 0.78, '#7a2270', 2.6); for (const [x, y, k] of [[6, -13, '#ffd34d'], [15, -4, '#5fc0ff'], [17, -17, '#ff5a4d'], [1, -20, '#8fe36b'], [21, 5, '#fff']]) R(x - 2.6, y - 2.6, 5.4, 5.4, 1, k, 1.8); },
  icepack: () => { R(-18, -13, 36, 30, 7, '#7fd6ff'); R(-7, -20, 14, 8, 3, '#e8f6ff', 2.6); for (let i = 0; i < 3; i++) { const q = (i / 3) * Math.PI; L([[-Math.cos(q) * 9, 2 - Math.sin(q) * 9], [Math.cos(q) * 9, 2 + Math.sin(q) * 9]], '#fff', 3.4); } },
  cutout: () => { P([[-3, 14], [3, 14], [13, 22], [-13, 22]], '#8a5f34'); R(-11, -2, 22, 18, 5, '#d9a65b'); C(0, -9, 10, '#d9a65b'); P([[-11, -11], [-9, -20], [9, -20], [11, -11]], '#b98550', 2.6); for (const x of [-4, 4]) C(x, -7, 1.7, INK, 0); L([[-3, -3], [3, -3]], INK, 2); L([[-11, 6], [11, 6]], '#fff3d6', 3); },
  bubble: () => { R(-19, -18, 38, 36, 5, '#bfeaff'); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { C(-11 + i * 11, -10.5 + j * 10.5, 4.3, '#eafaff', 2); C(-12.4 + i * 11, -12 + j * 10.5, 1.2, '#fff', 0); } },
  skates: () => { P([[-13, -20], [1, -20], [3, -5], [17, 0], [18, 9], [-13, 9]], '#5fc0a8'); L([[-13, -12], [1, -12]], '#fff', 3.4); R(-15, 9, 34, 4, 1, '#4a4660', 2.4); for (const x of [-9, 1, 12]) C(x, 17, 4.6, '#ffd34d', 2.6); },
  insurance: () => { P([[-17, -17], [0, -21], [17, -17], [15, 7], [0, 21], [-15, 7]], '#4673c8'); L([[-8, 0], [-2, 7], [9, -8]], '#fff', 5); },
};
// small boosts, for you or for one weapon
const STAT = {
  hp: () => { c.beginPath(); c.moveTo(0, 19); c.bezierCurveTo(-32, -2, -17, -26, 0, -10); c.bezierCurveTo(17, -26, 32, -2, 0, 19); c.closePath(); paint('#ff4d6d'); El(-8, -7, 5, 3.4, -0.7, '#ffb3c1', 0); },
  speed: () => { P([[-20, 11], [-18, -9], [-6, -11], [3, 0], [18, 4], [21, 13], [-20, 13]], '#ff5a4d'); R(-21, 11, 43, 7, 3, '#fff', 2.8); for (const x of [-6, -1, 4]) L([[x, -3 + (x + 6) * 0.6], [x + 5, -7 + (x + 6) * 0.6]], '#fff', 2.4); },
  dmg: () => { R(-16, -10, 32, 31, 5, '#33304a'); R(-18, -18, 36, 9, 3, '#e8443a'); T('MAX', 0, 6, 15, '#ffd34d'); },
  rate: () => { P([[-13, -9], [11, -9], [14, 17], [-16, 17]], '#c4d2dd'); P([[-11, -9], [9, -9], [4, -18], [-6, -18]], '#93a5b5'); arc(15, 3, 8, -1.4, 1.5, INK, 6); C(-1, -20, 3, INK, 0); },
  size: () => { L([[8, 8], [19, 19]], INK, 9); L([[8, 8], [19, 19]], '#8a5a34', 4); C(-3, -4, 15, '#c9f0ff'); arc(-3, -4, 9, 3.4, 4.6, '#fff', 3); },
  crit: () => { c.save(); c.rotate(0.25); R(-15, -15, 30, 30, 6, '#fff'); for (const [x, y] of [[-7, -7], [7, 7], [0, 0], [7, -7], [-7, 7]]) C(x, y, 3, '#e8443a', 0); c.restore(); },
  critD: () => { L([[-21, -5], [21, -5]], INK, 5); for (const s of [-1, 1]) { P([[s * 3, -6], [s * 21, -6], [s * 18, 8], [s * 7, 8]], '#3a3360'); L([[s * 8, -2], [s * 12, 3]], '#8f86c8', 3); } },
  armor: () => { P([[-8, -19], [8, -19], [21, -4], [15, 3], [12, -1], [13, 20], [-13, 20], [-12, -1], [-15, 3], [-21, -4]], '#4673c8'); L([[0, -16], [0, 19]], INK, 2.4); P([[-8, -19], [8, -19], [0, -8]], '#fff3d6', 2.4); for (const y of [-2, 5, 12]) C(4, y, 1.8, '#ffd34d', 0); },
  regen: () => { c.save(); c.rotate(-0.6); R(-22, -9, 44, 18, 9, '#f2b98c'); R(-8, -9, 16, 18, 1, '#ffe3cc', 2.4); for (const x of [-15, 15]) for (const y of [-3, 3]) C(x, y, 1.5, INK, 0); c.restore(); P([[11, 6], [16, 6], [16, 11], [21, 11], [21, 16], [16, 16], [16, 21], [11, 21], [11, 16], [6, 16], [6, 11], [11, 11]], '#5fe07c', 2.6); },
  dash: () => { for (const [x, k] of [[-13, '#ffb35c'], [-1, '#ff8a2b'], [11, '#ff5a1f']]) P([[x - 7, -16], [x + 1, -16], [x + 10, 0], [x + 1, 16], [x - 7, 16], [x + 2, 0]], k); },
  mag: () => { c.beginPath(); c.arc(0, 3, 17, 0, Math.PI); c.lineTo(-17, -15); c.lineTo(-7, -15); c.lineTo(-7, 3); c.arc(0, 3, 7, Math.PI, 0, true); c.lineTo(7, -15); c.lineTo(17, -15); c.closePath(); paint('#e8443a'); for (const x of [-17, 7]) R(x, -17, 10, 8, 0, '#eef3f6', 2.6); },
  miles: () => { c.save(); c.rotate(-0.12); R(-20, -13, 40, 27, 4, '#3f6fd1'); R(-20, -8, 40, 6, 0, '#1e2f63', 0); P([[8, 1], [13, 6], [8, 11], [3, 6]], '#4fe0ff', 2); L([[-15, 4], [-3, 4]], '#fff', 2.4); L([[-15, 9], [-7, 9]], '#fff', 2.4); c.restore(); },
  kg: () => { arc(0, -8, 9, Math.PI * 0.85, Math.PI * 2.15, INK, 9); arc(0, -8, 9, Math.PI * 0.85, Math.PI * 2.15, '#93a5b5', 4); C(0, 6, 15, '#4a5570'); T('KG', 0, 7, 15, '#ffd34d'); },
  n: () => { R(-20, -17, 24, 28, 4, '#5fc0ff'); R(-12, -11, 24, 28, 4, '#a4e04f'); R(-4, -5, 24, 26, 4, '#ffd34d'); T('+1', 8, 9, 18, INK); },
  pierce: () => { El(1, 0, 9, 17, 0, '#ff7a5c'); El(1, 0, 4, 9, 0, '#ffd8cc', 2); L([[-20, 0], [12, 0]], INK, 7); L([[-20, 0], [12, 0]], '#dfe8f0', 3.4); P([[11, -8], [23, 0], [11, 8]], '#dfe8f0'); },
  bounce: () => { L([[-21, 17], [21, 17]], INK, 4); L([[-18, -9], [-6, 14], [5, -4]], INK, 6); L([[-18, -9], [-6, 14], [5, -4]], '#fff', 2.4); C(10, -10, 9, '#ff7bc0'); El(7, -13, 3, 2, -0.6, '#fff', 0); },
};
const POWER = {
  coffee: () => { R(-12, -6, 21, 23, [2, 2, 8, 8], '#fff'); arc(11, 4, 6, -1.5, 1.5, INK, 5); El(-1.5, -6, 10, 3, 0, '#6b3f22', 2); for (const x of [-6, 2]) L([[x, -12], [x + 3, -16], [x, -20]], '#fff', 2.6); },
  cart: () => { L([[-18, -14], [-11, -14], [-7, 9], [16, 9]], INK, 6); L([[-18, -14], [-11, -14], [-7, 9], [16, 9]], '#eef3f6', 2.6); P([[-9, -7], [18, -7], [14, 5], [-6, 5]], '#8fe36b'); C(-4, 15, 4, INK, 0); C(12, 15, 4, INK, 0); },
  triple: () => { for (const [x, y] of [[-9, -5], [0, 0], [9, 5]]) R(x - 11, y - 8, 22, 14, 2, '#e8f6ff', 2.6); L([[2, 5], [15, 5]], '#e8443a', 3); },
  giant: () => { P([[0, -20], [13, -5], [5, -5], [5, 18], [-5, 18], [-5, -5], [-13, -5]], '#fff'); },
  stop: () => { C(0, 0, 17, '#fff'); L([[0, 0], [0, -10]], INK, 3.4); L([[0, 0], [7, 4]], INK, 3.4); L([[-14, 14], [14, -14]], '#e8443a', 4); },
  gold: () => { P([[-17, 11], [-20, -9], [-9, -1], [0, -16], [9, -1], [20, -9], [17, 11]], '#fff6cf'); R(-17, 9, 34, 7, 1, '#ffb800', 2.6); },
  alarm: () => { c.beginPath(); c.arc(0, 4, 13, Math.PI, 0); c.closePath(); paint('#ff5a4d'); R(-17, 4, 34, 10, 2, '#fff'); for (const a of [-2.4, -1.57, -0.74]) L([[Math.cos(a) * 17, 2 + Math.sin(a) * 17], [Math.cos(a) * 22, 2 + Math.sin(a) * 22]], '#fff', 3); },
  hoover: () => { C(-3, -3, 12, '#fff'); L([[6, 6], [16, 16]], INK, 7); T('?', -3, -2, 18, '#1a9c88'); },
  sandwich: () => { P([[-19, 7], [0, -13], [19, 7]], '#f4d9a0'); L([[-15, 10], [15, 10]], '#e8443a', 4); L([[-17, 7], [17, 7]], '#7ac74f', 4); R(-19, 11, 38, 6, 2, '#e9b36a', 2.6); },
};
const DOTS = {
  px: [8, 8, () => { c.fillStyle = '#fff'; c.fillRect(-8, -8, 16, 16); }],
  glow: [128, 128, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 64); for (let i = 0; i <= 10; i++) { const t = i / 10; g.addColorStop(t, `rgba(255,255,255,${(1 - t) ** 2.2})`); } c.fillStyle = g; c.fillRect(-64, -64, 128, 128); }],
  dot: [40, 40, () => C(0, 0, 18, '#fff', 0)],
  puff: [72, 72, () => { for (const [x, y, r] of [[0, 0, 22], [-14, 6, 15], [14, 5, 16], [-6, -13, 15], [9, -11, 14]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.6, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }],
  ring: [136, 136, () => { C(0, 0, 60, null, 0); c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(); }],
  thin: [136, 136, () => { C(0, 0, 63, null, 0); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.stroke(); }],
  streak: [64, 16, () => { const g = c.createLinearGradient(-32, 0, 32, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, '#fff'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 31, 4, 0, 0, TAU); c.fill(); }],
  star: [48, 48, () => { const p = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 6 : 22; p.push([Math.cos(a) * r, Math.sin(a) * r]); } P(p, '#fff', 0); }],
  flake: [40, 40, () => { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI, x = Math.cos(a) * 15, y = Math.sin(a) * 15; L([[-x, -y], [x, y]], '#fff', 3); } }],
  cloth: [28, 28, () => P([[-10, -8], [-3, -11], [3, -11], [10, -8], [7, -1], [6, 10], [-6, 10], [-7, -1]], '#fff', 2)],
  swing: [280, 280, () => { const g = c.createRadialGradient(0, 0, 50, 0, 0, 134); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(255,255,255,.5)'); g.addColorStop(0.96, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 134, -1.35, 1.35); c.closePath(); c.fill(); }],
  wave: [80, 100, () => { for (const [r, a] of [[40, 1], [30, 0.6], [20, 0.35]]) arc(-26, 0, r, -0.95, 0.95, `rgba(255,255,255,${a})`, 6); }],
  shadow: [72, 40, () => { c.scale(1, 0.5); const g = c.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, 'rgba(8,6,22,.55)'); g.addColorStop(0.6, 'rgba(8,6,22,.42)'); g.addColorStop(1, 'rgba(8,6,22,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); }],
  slat: [112, 14, () => { c.fillStyle = 'rgba(255,255,255,1)'; c.beginPath(); c.roundRect(-52, -2, 104, 4, 2); c.fill(); }],
  chev: [48, 44, () => L([[-14, 10], [0, -8], [14, 10]], '#fff', 7)],
  marble: [24, 24, () => { C(0, 0, 9, '#fff', 2.4); C(-3, -3, 2.6, '#fff', 0); }],
  needle: [36, 10, () => { L([[-13, 0], [14, 0]], INK, 5); L([[-13, 0], [14, 0]], '#fff', 2.6); }],
  toast: [32, 32, () => { c.beginPath(); c.roundRect(-10, -11, 20, 22, [8, 8, 3, 3]); paint('#d9924a', 2.6); R(-6.5, -7, 13, 14, 3, '#f6cf8c', 0); }],
  rocket: [40, 20, () => { R(-11, -4, 20, 8, 1, '#ff5a4d', 2.4); P([[9, -6], [9, 6], [18, 0]], '#fff3d6', 2.4); }],
  ball: [20, 20, () => C(0, 0, 7, '#fff', 2.4)],
  orb: [32, 32, () => { C(0, 0, 11, '#ff2f86', 3); C(0, 0, 5, '#fff', 0); }],
  plane: [40, 34, () => { P([[17, 0], [-14, -13], [-7, 0], [-14, 13]], '#fff', 3); L([[17, 0], [-7, 0]], '#ff2f86', 2.6); }],
  sock: [36, 36, () => { P([[-6, -13], [5, -13], [5, 2], [13, 7], [10, 14], [-5, 10], [-7, 3]], '#fff', 3); L([[-6, -8], [5, -8]], '#ff2f86', 4); L([[9, 12], [12, 8]], '#ff2f86', 3); }],
  tag: [40, 26, () => { P([[-15, -8], [8, -8], [16, 0], [8, 8], [-15, 8]], '#fff', 3); C(8, 0, 2.6, '#ff2f86', 0); for (const x of [-11, -7.5, -5, -1.5]) L([[x, -4], [x, 4]], '#ff2f86', 2); }],
  mile: [26, 26, () => { P([[0, -10], [8, 0], [0, 10], [-8, 0]], '#4fe0ff', 2.8); P([[0, -5], [4, 0], [0, 1], [-4, 0]], '#d6faff', 0); }],
  miles: [34, 34, () => { P([[0, -14], [11, 0], [0, 14], [-11, 0]], '#b48cff', 3); P([[0, -8], [6, 0], [0, 1], [-6, 0]], '#efe4ff', 0); }],
  duck: [56, 50, ITEM.ducks], catrun: [70, 54, () => { L([[-19, 0], [-27, -10], [-25, -18]], INK, 9); L([[-19, 0], [-27, -10], [-25, -18]], '#ffffff', 4.4); for (const x of [-13, -6, 8, 14]) R(x - 3, 8, 6, 12, 2.6, '#fff', 2.6); El(-2, 3, 19, 11, 0, '#fff'); P([[8, -12], [10, -23], [17, -15]], '#fff', 2.6); P([[18, -15], [26, -22], [26, -10]], '#fff', 2.6); C(17, -6, 11, '#fff'); for (const x of [14, 22]) El(x, -7, 2, 3.4, 0, '#36c98a', 1); P([[17, -1], [21, -1], [19, 1.6]], '#ff6f91', 0); }],
  peel: [40, 34, () => { P([[0, -12], [4, -2], [16, 6], [12, 10], [1, 5], [-11, 11], [-16, 7], [-4, -2]], '#ffdb3a', 2.8); }],
  porter: [64, 84, () => { // body, face and cap; the feet are separate so they can walk
    R(-16, 0, 32, 26, 9, '#ff6a12'); R(-16, 14, 32, 4, 0, '#fff7b0', 0); for (const x of [-11, 8]) R(x, 1, 3, 24, 0, '#fff7b0', 0); R(-16, 0, 32, 26, 9, null, 3.2); C(0, -13, 16, '#f2b98c', 3.2); C(5, -11, 2.6, INK, 0); C(-5, -11, 2.6, INK, 0); L([[-3, -4], [4, -4.6]], INK, 2.4); c.beginPath(); c.arc(0, -16, 16.6, Math.PI, 0); c.closePath(); paint('#23458f', 3.2); R(-4, -17, 25, 6, 3, '#16305f', 2.8); C(0, -25, 4, '#ffd34d', 2.2); }],
  foot: [22, 16, () => El(0, 0, 8, 5, 0, '#3b2a3a', 2.8)],
  pillar: [120, 190, () => { El(0, 48, 48, 26, 0, '#69748a', 4); c.fillStyle = '#8d98ab'; c.fillRect(-48, -60, 96, 108); L([[-48, -60], [-48, 48]], INK, 4); L([[48, -60], [48, 48]], INK, 4); c.fillStyle = '#6f7b92'; c.fillRect(18, -58, 28, 108); El(0, 48, 48, 26, 0, null, 0); c.beginPath(); c.ellipse(0, 48, 48, 26, 0, 0, Math.PI); paint('#7c879c', 4); c.fillStyle = '#8d98ab'; c.fillRect(-46, 40, 64, 14); c.fillStyle = '#d9a92c'; c.fillRect(-46, -22, 92, 32); L([[-48, -22], [48, -22]], INK, 3); L([[-48, 10], [48, 10]], INK, 3); El(0, -60, 48, 26, 0, '#a9b4c4', 4); }],
  jet: [640, 420, () => { P([[-60, -30], [-150, -200], [-90, -200], [60, -30]], '#dfe7ee', 6); P([[-60, 30], [-150, 200], [-90, 200], [60, 30]], '#dfe7ee', 6); P([[-250, -14], [-300, -90], [-262, -90], [-200, -14]], '#ff7a2b', 5); P([[-250, 14], [-300, 90], [-262, 90], [-200, 14]], '#ff7a2b', 5); c.beginPath(); c.moveTo(-290, 0); c.quadraticCurveTo(-250, -44, -120, -46); c.lineTo(190, -46); c.quadraticCurveTo(290, -34, 306, 0); c.quadraticCurveTo(290, 34, 190, 46); c.lineTo(-120, 46); c.quadraticCurveTo(-250, 44, -290, 0); paint('#fff', 6); P([[236, -28], [272, -16], [272, 16], [236, 28]], '#2c3f6b', 4); for (const y of [-34, 34]) for (let x = -110; x < 200; x += 26) C(x, y, 4, '#6fb8e8', 0); L([[-280, 0], [-150, 0]], '#ff7a2b', 12); for (const y of [-112, 112]) R(-56, y - 13, 56, 26, 10, '#aebccb', 5); }],
  stamp: [170, 90, () => { c.rotate(-0.12); R(-74, -28, 148, 56, 8, null, 0); c.strokeStyle = '#fff'; c.lineWidth = 7; c.stroke(); T('DENIED', 0, 3, 46, '#fff'); }],
  casefall: [64, 56, ENEMY.case[2]],
};

let sheet;
export function makeAtlas(size = 2048) {
  const canvas = document.createElement('canvas'), S = 2, uv = {}; canvas.width = size; canvas.height = size * 1.5; c = canvas.getContext('2d'); let x = 4, y = 4, row = 0;
  const add = (name, w, h, draw, arg) => { const W = Math.ceil(w * S), H = Math.ceil(h * S); if (x + W + 8 > canvas.width) { x = 4; y += row + 8; row = 0; } if (y + H > canvas.height) throw new Error('art sheet is full at ' + name); c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); c.translate(x + W / 2, y + H / 2); c.scale(S, S); draw(arg); c.restore(); uv[name] = [x / canvas.width, y / canvas.height, (x + W) / canvas.width, (y + H) / canvas.height, w, h, x, y]; x += W + 8; row = Math.max(row, H); };
  const list = []; for (const k in ENEMY) list.push(['e_' + k, ...ENEMY[k]], ['o_' + k, ...ENEMY[k], 1]); for (const k in boss) list.push(['e_' + k, ...boss[k]]); for (const k of ['trunk', 'customs']) list.push(['o_' + k, ...boss[k], 1]);
  for (const k in WEAPONS) list.push(['i_' + k, 54, 54, ITEM[k]]); for (const k of [...Object.keys(PASSIVES), 'meal']) if (ITEM[k]) list.push(['i_' + k, 54, 54, ITEM[k]]); for (const k in STAT) list.push(['s_' + k, 54, 54, STAT[k]]); for (const k in POWERS) list.push(['p_' + k, 54, 54, POWER[k]]); for (const k in DOTS) list.push([k, ...DOTS[k]]);
  for (const ch of '0123456789K!') list.push(['n' + ch, ch === '!' ? 12 : 22, 38, () => { c.font = '700 36px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(ch, 0, 2); c.fillStyle = '#fff'; c.fillText(ch, 0, 2); }]);
  for (const l of list.sort((a, b) => b[2] - a[2])) add(...l); return (sheet = { canvas, uv });
}
export function iconURL(name) { const u = sheet.uv[name], k = document.createElement('canvas'); k.width = u[4] * 2; k.height = u[5] * 2; k.getContext('2d').drawImage(sheet.canvas, u[6], u[7], k.width, k.height, 0, 0, k.width, k.height); return k.toDataURL(); }

// The floor of each zone, painted once per flight. Kept plain on purpose: the fight should be the only busy thing on screen.
const LOOK = [
  { base: '#2f5a63', a: '#356570', wall: '#8b9ba3', trim: '#d9a92c', belt: '#242736' },
  { base: '#474e60', a: '#4e566a', wall: '#353a49', trim: '#d9a92c', belt: '#20222e' },
  { base: '#43345a', a: '#4b3b64', wall: '#281b38', trim: '#b8573c', belt: '#1c1528' },
];
export function makeFloor(g) {
  const k = document.createElement('canvas'), W = (k.width = g.W), H = (k.height = g.H), Z = LOOK[g.zone]; c = k.getContext('2d');
  c.fillStyle = Z.base; c.fillRect(0, 0, W, H);
  const q = 150; c.fillStyle = Z.a; for (let j = 0; j <= H / q; j++) for (let i = j % 2; i <= W / q; i += 2) c.fillRect(i * q, j * q, q, q);
  for (const b of g.belts) { c.fillStyle = 'rgba(8,6,22,.35)'; c.fillRect(b.x - 5, b.y - 5, b.w + 10, b.h + 14); c.fillStyle = Z.belt; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = '#8d97a8'; if (b.vx) { c.fillRect(b.x, b.y - 5, b.w, 8); c.fillRect(b.x, b.y + b.h - 3, b.w, 8); } else { c.fillRect(b.x - 5, b.y, 8, b.h); c.fillRect(b.x + b.w - 3, b.y, 8, b.h); } }
  const w = 30; c.fillStyle = Z.wall; c.fillRect(0, 0, W, w); c.fillRect(0, H - w, W, w); c.fillRect(0, 0, w, H); c.fillRect(W - w, 0, w, H); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(w, w, W - w * 2, H - w * 2); c.strokeStyle = Z.trim; c.lineWidth = 5; c.strokeRect(w - 6, w - 6, W - w * 2 + 12, H - w * 2 + 12);
  const signs = ['Arrivals', 'Baggage reclaim', 'Toilets', 'Lost property', 'Exit (closed)', 'Gates 1 to 99', 'No re-entry', 'Meeting point']; for (let i = 0; i < 6; i++) for (const y of [13, H - 13]) { const x = ((i + 0.5) / 6) * W, t = signs[(i * 3 + g.r + (y > 20 ? 4 : 0)) % signs.length]; c.fillStyle = '#d9a92c'; c.fillRect(x - 78, y - 11, 156, 22); T(t, x, y + 1, 18, INK, 600); }
  const sh = c.createLinearGradient(0, w, 0, w + 46); sh.addColorStop(0, 'rgba(8,6,22,.5)'); sh.addColorStop(1, 'rgba(8,6,22,0)'); c.fillStyle = sh; c.fillRect(w, w, W - w * 2, 46); return k;
}
