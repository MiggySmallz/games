// The 16 by 16 drawings themselves. Each draws inside a one-pixel margin; the dark outline goes on afterwards.
import { Pix, R, INK, col, blend } from './people-kit.js';
import { EFFECTS } from '../data/plants.js';

export class Ico extends Pix {
  constructor() { super(16, 16); }
  r(x, y, w, h, c) { this.rect(x, y, w, h, c); }
  d(x, y, c) { this.set(x, y, c); }
  el(x, y, rx, ry, c, o) { return this.ell(x, y, rx, ry, c, { line: false, ...o }); }
  bl(p, c, o) { return this.blob(p, c, { line: false, r: 4, ...o }); }
  po(p, c, o) { return this.poly(p, c, { line: false, r: 4, ...o }); }
  bx(x, y, w, h, r, c, o) { return this.box(x, y, w, h, r, c, { line: false, r: 4, ...o }); }
  ln(p, w, c, o) { return this.stroke(p, w, c, { straight: true, ...o }); }
}
const W = ['#43293a', '#6b3f3c', '#955c42', '#bf8450'], LEAF = R.green, COPPER = ['#7a3a2c', '#b8603a', '#e58d52', '#ffc58a'], PAPER = ['#a08f86', '#cfbfa2', '#ece0c0', '#fff8e3'], FOAM = ['#7fb8c8', '#b5e0e4', '#e2f7f4', '#ffffff'];
const rampOf = (c) => [blend(c, '#2a1840', 0.55), blend(c, '#5a2a50', 0.26), col(c), blend(c, '#fffbe0', 0.55)];
const leaves = (p, x, y, c = LEAF, s = 1) => { p.bl([x, y, x - 3 * s, y - 1 * s, x - 4.6 * s, y - 4 * s, x - 1.4 * s, y - 2.6 * s], c); p.bl([x, y, x + 3 * s, y - 1 * s, x + 4.6 * s, y - 4 * s, x + 1.4 * s, y - 2.6 * s], c); p.bl([x - 1 * s, y, x - 1 * s, y - 4 * s, x, y - 5.6 * s, x + 1 * s, y - 4 * s, x + 1 * s, y], c); };

// ---- Plants. Scalable, because seed packets, jars and pies all use them small.
// b: options for the coloured part, so a mix can be painted in the colours of what it does.
export const PLANTS = {
  potato(p) { p.bl([2, 9, 4, 4.5, 9, 3, 13.4, 6, 13.6, 11, 10, 13.6, 5, 13.4], ['#7a4a35', '#a8764a', '#d3a462', '#f0cf8e']); for (const [x, y] of [[6, 7], [10, 6], [8.5, 10], [11.4, 10]]) p.stroke([x, y, x + 0.8, y + 0.3], 1, '#7a4a35'); },
  cabbage(p) { p.el(8, 8.6, 6, 5.8, R.green); p.bl([3, 8, 5, 3.6, 8, 3, 8, 13, 4, 12], R.lime); p.bl([13, 8, 11, 3.6, 8, 3, 8, 13, 12, 12], R.lime, { bias: -0.35 }); p.stroke([8, 13, 8, 5], 1, '#dcf59a'); p.stroke([8, 10, 5, 7], 1, '#dcf59a'); p.stroke([8, 10, 11, 7], 1, R.lime[1]); },
  strawberry(p) { p.bl([3, 7, 5, 4.6, 11, 4.6, 13, 7, 11.4, 11, 8, 14.2, 4.6, 11], R.red); leaves(p, 8, 6.4, LEAF, 0.9); for (const [x, y] of [[5.6, 8], [8, 9], [10.4, 8], [6.8, 11], [9.4, 11]]) p.stroke([x, y, x, y + 0.1], 1, R.yellow[3]); },
  tomato(p) { p.el(8, 9, 6, 5.2, ['#7a2340', '#b8303f', '#ea4b3f', '#ff9a7a']); leaves(p, 8, 6, LEAF, 0.8); p.stroke([5, 7.6, 6, 7], 1, '#ffe0d0'); },
  sunflower(p) { p.stroke([8, 10, 8, 15], 1.8, LEAF[2]); p.bl([8, 14, 11, 11.6, 13, 12, 11, 14], LEAF); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.el(8 + Math.cos(a) * 4.4, 6.2 + Math.sin(a) * 4.2, 1.8, 1.8, R.yellow); } p.el(8, 6.2, 3, 2.9, R.leather); },
  sweetcorn(p) { p.bl([5, 9, 5.4, 4, 8, 1.4, 10.6, 4, 11, 9, 8, 14], R.yellow, { tex: (x, y, t) => ((Math.floor(x) + Math.floor(y)) % 2 && Math.floor(y) % 2 ? R.yellow[Math.max(0, t - 1)] : 0) }); p.bl([8, 14.6, 3.6, 12, 2.6, 6, 6, 10], LEAF); p.bl([8, 14.6, 12.4, 12, 13.4, 6, 10, 10], LEAF, { bias: -0.2 }); },
  pumpkin(p) { p.el(4.6, 9.4, 3.4, 4.4, R.orange); p.el(11.4, 9.4, 3.4, 4.4, R.orange, { bias: -0.35 }); p.el(8, 9.4, 3.2, 5, R.orange); p.stroke([8, 5, 8.4, 3, 10, 2.2], 1.9, LEAF[1]); },
  leek(p) { p.ln([4, 13, 9, 7.6], 3.4, ['#b9c9a0', '#dfeac0', '#fbfbe8', '#ffffff']); p.bl([7.4, 7, 9, 1.6, 10.4, 5, 14.4, 2, 12.6, 6.6, 14.6, 8.6, 10, 9.4], LEAF); p.stroke([3.4, 13.4, 2, 14], 1, PAPER[1]); },
  kale(p) { p.stroke([8, 14.6, 8, 8], 2, '#dcf59a'); for (const [x, y, q] of [[4, 8, 2.8], [12, 8, 2.8], [5, 4.4, 2.8], [11, 4.4, 2.8], [8, 3.4, 2.6], [8, 7, 3]]) p.el(x, y, q, q, R.teal); p.stroke([8, 9, 8, 4], 1, R.mint[2]); p.stroke([8, 9, 5, 6], 1, R.mint[2]); p.stroke([8, 9, 11, 6], 1, R.mint[1]); },

  giggleroot(p, b) { p.bl([3.6, 6.4, 6, 4.4, 10, 4.4, 12.4, 6.4, 11, 10.6, 8.4, 15, 7, 13.6, 5, 10.6], b.ramp ?? ['#a8501f', '#e08a22', '#ffd042', '#fff0a0'], b); leaves(p, 8, 5.6, R.lime, 0.95); if (!b.small) { p.d(6, 7, INK); p.d(10, 7, INK); p.r(6, 9, 5, 1, INK); p.r(7, 10, 3, 1, '#d9485f'); } else p.stroke([6, 8.6, 10, 8.6], 1, INK); },
  wobblewort(p, b) { p.bl([6.6, 14.8, 5, 12, 8, 9.6, 6, 7, 8.6, 6, 10.4, 8, 9, 10.4, 10.6, 12.6, 9.6, 14.8], LEAF); for (const [x, y, q] of [[4, 5, 2.8], [11.8, 4.8, 2.8], [8, 3.4, 2.6], [4, 11, 2.1], [12.2, 10.6, 2.1]]) p.el(x, y, q, q, b.ramp ?? ['#2d7a5a', '#4fba72', '#8bee92', '#e0ffd8'], b); },
  yellcorn(p, b) { p.bl([4.6, 9, 5, 3.6, 8, 1.2, 11, 3.6, 11.4, 9, 8, 13.6], b.ramp ?? R.orange, b); if (!b.small) { p.el(8, 7, 2.2, 2.6, '#4a1730'); p.r(7, 5, 2, 1, '#ffffff'); p.r(7, 8, 2, 1, '#ff9a94'); p.d(6, 3, INK); p.d(9, 3, INK); p.r(1, 4, 2, 1, R.orange[2]); p.r(13, 4, 2, 1, R.orange[2]); } else p.el(8, 6.4, 1.8, 2, '#4a1730', {}); p.bl([8, 14.8, 3.4, 12, 2.4, 8, 6, 10.4], LEAF); p.bl([8, 14.8, 12.6, 12, 13.6, 8, 10, 10.4], LEAF, { bias: -0.2 }); },
  blushberry(p, b) { p.stroke([5, 9, 8, 2.4, 11.6, 8], 1, LEAF[1]); p.bl([8, 3, 11, 1, 14, 2.4, 11, 4.4], LEAF); for (const [x, y] of [[4.8, 10.6], [11.4, 9.8]]) { p.el(x, y, 3.6, 3.6, b.ramp ?? R.pink, b); if (!b.small) { p.d(x - 1, y - 0.4 | 0, INK); p.d(x + 1, y - 0.4 | 0, INK); p.d(x - 2, y + 1 | 0, R.red[2]); p.d(x + 2, y + 1 | 0, R.red[2]); } } },
  moonmelon(p, b) { p.el(8, 8.4, 6.2, 6, b.ramp ?? ['#4a4a96', '#7a86d0', '#b7c9ff', '#f2f6ff'], b); const k = b.ramp ? blend(b.ramp[1], '#2a1840', 0.2) : '#7a86d0'; for (const [x, y, q] of [[5.6, 7, 1.4], [10, 10.6, 1.7], [10.6, 6, 0.9]]) p.el(x, y, q, q, k); p.stroke([8, 2.6, 9, 1, 11, 1.4], 1, LEAF[2]); },
  ghostchard(p, b) { p.stroke([8, 15, 8, 9], 1.8, '#f7a8c8'); p.bl([8, 11.6, 3.4, 10.6, 2, 6, 4, 2.6, 8, 1.2, 12, 2.6, 14, 6, 12.6, 10.6], b.ramp ?? ['#7ba6b0', '#abd0d4', '#dcf3f0', '#ffffff'], b); p.stroke([8, 11, 8, 3.6], 1, '#f7a8c8'); if (!b.small) { p.r(5, 5, 2, 2, INK); p.r(9, 5, 2, 2, INK); p.r(7, 8, 2, 2, INK); } else { p.stroke([5.4, 6, 5.5, 6], 1, INK); p.stroke([10.4, 6, 10.5, 6], 1, INK); } },
  bubblekelp(p, b) { p.bl([6.6, 15, 5, 11, 8, 8, 6, 4.6, 8, 1, 10, 4.6, 9, 8, 11.4, 11, 9.4, 15], R.teal); for (const [x, y, q] of [[4, 6, 2.6], [12.2, 7.4, 2.8], [4, 12, 2.1], [11.6, 2.8, 1.9]]) { p.el(x, y, q, q, b.ramp ?? ['#3a70b0', '#62a8e4', '#a2dcff', '#f0fcff'], b); } },
  cometcress(p, b) { p.stroke([3, 14, 6, 9.6], 1.8, R.orange[2]); p.stroke([1.6, 11, 5, 8.6], 1.4, R.yellow[2]); p.stroke([6, 14.6, 8, 11], 1.4, R.red[2]); const s = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + 0.25, k = i % 2 ? 2.8 : 6; s.push(9.4 + Math.cos(a) * k, 6.6 + Math.sin(a) * k); } p.po(s, b.ramp ?? ['#c07a2a', '#f0bc48', '#fff0a0', '#ffffff'], b); if (!b.small) { p.d(8, 6, INK); p.d(11, 6, INK); } p.bl([4, 13.6, 6, 11.4, 8, 12, 6, 14], R.lime); },
};
const NATURAL = { giggleroot: 'giggles', wobblewort: 'jelly', yellcorn: 'loud', blushberry: 'lovestruck', moonmelon: 'floaty', ghostchard: 'seethrough', bubblekelp: 'bubbly', cometcress: 'sparkly' };
export function paintOf(base, fx = []) { // how a mix colours its plant: slanting bands, one per effect
  const own = NATURAL[base], extra = fx.filter((f) => f !== own); if (!extra.length) return {};
  const list = fx.map((f) => rampOf(EFFECTS[f]?.color ?? '#ffffff'));
  return { ramp: list[0], tex: (x, y, t) => list[Math.max(0, Math.min(list.length - 1, Math.floor(((x * 0.55 + y - 5) / 13) * list.length)))][t] };
}
const small = (p, s, x, y, id, b = {}) => p.with([s, 0, 0, s, x - 8 * s, y - 8 * s], () => PLANTS[id](p, { ...b, small: true }));

export function seed(p, id, banned) {
  const c = banned ? R.purple : PAPER; p.bx(2, 1, 12, 14, 1, c, { r: 2 }); p.r(2, 1, 12, 2, banned ? R.purple[1] : LEAF[2]); for (let x = 3; x < 14; x += 2) p.d(x, 1, banned ? R.purple[3] : LEAF[3]);
  p.el(8, 9, 5, 5, banned ? '#2b2540' : '#bcd8c0', {}); small(p, 0.62, 8, 9, id);
}
export function product(p, st) {
  const paint = paintOf(st.base, st.fx);
  if (st.wrap === 'jar') {
    p.bx(2, 4, 12, 11, 3, FOAM); p.bx(3, 5, 10, 9, 2, '#9ccfd8'); small(p, 0.66, 8, 9.6, st.base, paint); p.ln([4, 7, 4, 11], 1, '#ffffff'); p.d(12, 12, '#ffffff');
    p.bx(3, 1, 10, 3, 1, R.red); p.r(4, 1, 8, 1, R.red[3]); for (let x = 4; x < 13; x += 2) p.d(x, 2, '#ffffff');
  } else if (st.wrap === 'pie') {
    small(p, 0.66, 8, 5, st.base, paint); const c = ['#8a4a2a', '#c07a3a', '#e8ab5c', '#fbd992'];
    p.bl([1.4, 10, 3, 7.6, 8, 6.4, 13, 7.6, 14.6, 10, 8, 11.6], c); p.r(7, 8, 2, 1, c[0]); p.r(4, 9, 2, 1, c[0]); p.r(10, 9, 2, 1, c[0]); p.po([2, 11, 14, 11, 12.4, 15, 3.6, 15], R.silver); for (let x = 4; x < 13; x += 2) p.r(x, 12, 1, 3, R.silver[1]); for (let x = 1; x < 15; x += 2) p.r(x, 10, 2, 1, x & 2 ? c[3] : c[1]);
  } else PLANTS[st.base](p, paint);
}
export function quality(p, q) { // goes on after the outline, so it always shows
  const star = (x, y, c, k) => { for (const [i, j] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [2, 0], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) p.d(x + i, y + j, k); p.d(x, y, '#ffffff'); p.d(x - 1, y, c); p.d(x + 1, y, c); p.d(x, y - 1, c); p.d(x, y + 1, c); };
  if (q === 2) star(13, 2, '#7fd1e8', INK); if (q === 3) { star(13, 2, '#ffcf4a', INK); star(2, 13, '#ffcf4a', INK); }
  if (q === 0) { p.d(3, 3, '#6b6079'); p.d(2, 1, '#6b6079'); p.d(4, 1, '#6b6079'); }
}

const canShape = (p, m, dots) => { p.bx(5, 6, 8, 8, 1.6, m); p.r(5, 6, 8, 1, m[3]); p.ln([5.5, 11.5, 2.5, 6.5], 2, m[1]); p.r(1, 4, 3, 3, m[3]); p.d(1, 6, m[1]); p.stroke([6, 5, 9, 2, 12, 5], 1.6, m[1]); if (dots) { p.d(0, 8, dots); p.d(1, 10, dots); p.d(0, 12, dots); } };
const hoeShape = (p, m) => { p.ln([3, 14, 11, 4], 2.4, W); p.bl([8, 2, 12, 1.4, 14.6, 5, 14.4, 8.6, 12.4, 6.6, 9, 4.6], m, { r: 3 }); };
const tin = (p, c, label) => { p.bx(3, 3, 10, 12, 1.5, c); p.r(3, 3, 10, 1, R.silver[3]); p.r(3, 14, 10, 1, R.silver[1]); p.el(8, 3, 5, 1.6, R.silver); if (label) p.bx(4, 6, 8, 6, 0.5, PAPER); };
const sack = (p, c) => { p.bl([3, 14.6, 1.6, 10, 4, 5.4, 12, 5.4, 14.4, 10, 13, 14.6], c); p.bl([5, 5.4, 4, 2, 7, 3, 9, 1.6, 12, 2, 11, 5.4], c, { bias: 0.15 }); p.r(5, 5, 6, 1, c[0]); };
const bottle = (p, c, cap, y = 6) => { p.bx(4, y, 8, 15 - y, 2, FOAM); p.bx(5, y + 2, 6, 12 - y, 1, c); p.r(6, 3, 4, y - 2, FOAM[2]); p.r(6, 1, 4, 2, cap); p.d(5, y + 2, '#ffffff'); p.d(5, y + 3, '#ffffff'); };

export const ITEM = {
  hoe: (p) => hoeShape(p, R.silver), hoe2: (p) => { hoeShape(p, COPPER); p.d(11, 3, '#ffffff'); },
  can: (p) => canShape(p, R.silver, '#8fd0ff'), can2: (p) => canShape(p, COPPER, '#8fd0ff'), can3: (p) => { canShape(p, R.gold, '#8fd0ff'); p.d(10, 9, '#ffffff'); },
  coat(p) { const c = R.grey; p.bl([4, 3, 12, 3, 14.6, 11, 12, 12, 12.4, 15, 3.6, 15, 4, 12, 1.4, 11], c); p.po([5, 2, 8, 6, 11, 2, 12, 4, 8, 8, 4, 4], c, { bias: 0.4 }); p.r(8, 7, 1, 8, c[0]); p.d(6, 9, R.gold[2]); p.d(6, 12, R.gold[2]); p.r(4, 6, 1, 6, c[1]); p.r(11, 6, 1, 6, c[0]); },
  boots(p) { for (const x of [1, 8]) { p.bx(x + 1, 3, 4, 9, 1, R.leather); p.bx(x + 1, 10, 6, 4, 1.5, R.leather); p.r(x + 1, 14, 6, 1, R.pink[2]); p.r(x + 1, 3, 4, 2, PAPER[2]); p.d(x + 2, 7, R.leather[3]); } },
  bike(p) { for (const x of [4, 12]) { p.el(x, 11, 3.6, 3.6, '#443a52'); p.el(x, 11, 2.3, 2.3, '#e8e4d4'); p.d(x, 11, '#443a52'); p.d(x - 1, 10, '#443a52'); } const c = R.red[2]; p.ln([4, 11, 6.4, 6, 11, 6, 8, 11, 4, 11], 1, c); p.ln([12, 11, 10.6, 3], 1.4, c); p.ln([9, 3, 12, 2.6], 1, R.silver[2]); p.r(5, 4, 3, 1, R.leather[2]); p.d(6, 5, c); p.r(12, 4, 3, 3, W[3]); p.ln([8, 11, 6.6, 6], 1, c); },
  sherbet(p) { p.po([3, 3, 11, 3, 10.4, 15, 3.6, 15], R.yellow); for (let y = 6; y < 15; y += 3) p.r(4, y, 7, 1, R.pink[2]); p.po([2, 3, 12, 3, 11, 5, 3, 5], ['#c0a0d0', '#e8d0f0', '#fff4ff', '#ffffff']); p.ln([8, 4, 12.4, 0.6], 1.8, R.char); p.d(4, 1, '#ffffff'); p.d(13, 4, R.yellow[3]); p.d(6, 1, '#ffc4cf'); },
  custard(p) { tin(p, R.blue, false); p.r(3, 6, 10, 6, R.yellow[2]); p.r(3, 6, 10, 1, R.yellow[3]); p.r(6, 8, 4, 3, R.yellow[3]); p.r(5, 9, 6, 2, R.white[2]); p.d(8, 7, R.red[2]); },
  mustard(p) { p.po([5, 6, 11, 6, 12.6, 9, 12, 15, 4, 15, 3.4, 9], R.yellow); p.po([7, 1, 9, 1, 10, 6, 6, 6], R.red); p.r(5, 9, 6, 4, PAPER[3]); p.ln([6.5, 10, 6.5, 12], 1, R.red[1]); p.r(7, 10, 1, 1, R.red[1]); p.r(8, 11, 1, 1, R.red[1]); p.r(9, 10, 1, 3, R.red[1]); },
  humbugs(p) { p.po([1, 1, 5, 2, 5, 5, 2, 5.4], PAPER); p.po([15, 15, 11, 14, 11, 11, 14, 10.6], PAPER); p.el(8, 8, 5.4, 4.6, R.leather, { rot: 0.7, tex: (x, y, t) => (Math.floor((x - y * 0.6 + 40) / 1.9) % 2 ? PAPER[Math.min(3, t + 1)] : 0) }); },
  icecream(p) { p.po([4.4, 8, 11.6, 8, 8, 15.4], ['#8a4f2c', '#c98744', '#eeb868', '#fbdc9c'], { tex: (x, y, t) => ((Math.floor(x + y) % 3 === 0 || Math.floor(x - y + 30) % 3 === 0) && t ? '#c98744' : 0) }); p.el(8, 6, 4.4, 3.6, ['#c9588f', '#f286ac', '#ffb3c8', '#fff0f0']); p.el(8, 3.6, 3, 2.6, PAPER); p.el(9, 1.6, 1.3, 1.3, R.red); p.d(5, 9, '#ffb3c8'); p.d(11, 9, '#f286ac'); },
  chips(p) { for (const [x, y, q] of [[4, 3, 0], [6, 1, 1], [8, 2, 0], [10, 1, 1], [12, 3, 0]]) p.ln([x + 0.5, y, 8, 10], 2, q ? R.yellow[2] : R.yellow[3]); p.po([2, 7, 5, 8.4, 8, 7.4, 11, 8.4, 14, 7, 12, 15, 4, 15], PAPER, { tex: (x) => (Math.floor(x + 1) % 4 < 1 ? R.red[2] : 0) }); },
  chillipowder(p) { bottle(p, R.red, R.silver[1], 5); p.bl([5, 9, 8, 8, 11, 10, 9.6, 12.6, 8.4, 10.6, 6, 11], '#ffe98a', {}); p.d(5, 8, LEAF[2]); p.d(7, 1, R.silver[0]); p.d(9, 1, R.silver[0]); },
  cuttleink(p) { p.bx(3, 6, 10, 9, 2, ['#17131f', '#2b2352', '#45389a', '#8d80e0']); p.r(6, 3, 4, 3, '#45389a'); p.r(5, 1, 6, 3, W[3]); p.r(5, 1, 6, 1, W[2]); p.r(5, 9, 6, 4, PAPER[3]); p.el(8, 10.4, 1.7, 1.3, '#2b2352'); p.d(6, 12, '#2b2352'); p.d(8, 12, '#2b2352'); p.d(10, 12, '#2b2352'); p.d(4, 8, '#c8c0ff'); },
  seafoam(p) { bottle(p, R.teal, W[3], 6); p.el(6.4, 9, 1.6, 1.4, '#ffffff'); p.el(9.4, 9.4, 1.8, 1.4, '#ffffff'); p.d(8, 12, FOAM[1]); p.d(6, 13, FOAM[2]); p.d(10, 12, FOAM[2]); },
  yeast(p) { p.bl([2, 12, 2, 7, 5, 3, 8, 4, 11, 2, 14, 7, 14, 12], PAPER); p.po([1.4, 11, 14.6, 11, 12.6, 15, 3.4, 15], R.blue); p.ln([4.5, 6, 6.5, 7], 1, INK); p.ln([11.5, 6, 9.5, 7], 1, INK); p.d(6, 8, INK); p.d(10, 8, INK); p.r(6, 10, 5, 1, INK); },
  prunes(p) { for (const [x, y] of [[5, 6], [11, 6.4], [8, 11]]) { p.el(x, y, 3.6, 3.3, ['#2e1838', '#54285c', '#7d4488', '#c08ac8']); p.stroke([x - 1.4, y + 1.6, x, y + 0.4, x + 1.6, y + 1.4], 1, '#2e1838'); } },
  kazoo(p) { p.ln([2.5, 13, 13, 4], 4.4, R.red); p.ln([11, 5.6, 14, 3], 3, R.gold); p.el(7.4, 6.6, 2.4, 2.2, R.gold); p.el(7.4, 6.4, 1, 0.9, '#8a4a20'); p.d(3, 3, '#c79bff'); p.r(4, 1, 1, 3, '#c79bff'); p.r(4, 1, 3, 1, '#c79bff'); },
  glowworm(p) { p.bx(3, 4, 10, 11, 2.4, FOAM); p.bx(4, 6, 8, 8, 1.4, R.lime); p.bl([5, 12, 6, 9, 8, 10, 9, 7.6, 11, 9, 10, 12, 8, 12.6], ['#74ab3f', '#dcf59a', '#fbffd0', '#ffffff']); p.d(9, 9, INK); p.bx(3, 1, 10, 3, 1, R.leather); p.d(4, 7, '#ffffff'); },
  rosewater(p) { p.el(7.6, 10.4, 5, 4.6, ['#c9588f', '#f286ac', '#ffbccb', '#fff0f0']); p.r(6, 4, 3, 3, FOAM[2]); p.el(7.6, 3, 2, 1.8, R.gold); p.ln([10, 5, 13, 4], 1, R.gold[1]); p.el(13.6, 4.4, 1.6, 1.8, R.red); p.el(7.4, 10.4, 2, 1.9, R.red); p.d(7, 10, '#ffc4cf'); },
  thimble(p) { p.po([4.4, 3, 11.6, 3, 13, 13, 3, 13], R.silver); p.el(8, 3.4, 3.8, 1.6, R.silver, { bias: 0.4 }); for (let y = 5; y < 11; y += 2) for (let x = 5 + ((y >> 1) & 1); x < 12; x += 2) p.d(x, y, R.silver[1]); p.r(2, 12, 12, 2, R.silver[2]); p.r(2, 12, 6, 1, R.silver[3]); p.d(1, 15, R.silver[2]); p.d(4, 15, R.silver[3]); p.d(13, 15, R.silver[2]); },
  stardust(p) { sack(p, R.navy); const s = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, k = i % 2 ? 1.6 : 3.8; s.push(8 + Math.cos(a) * k, 10 + Math.sin(a) * k); } p.po(s, R.gold[2]); p.d(4, 8, '#ffffff'); p.d(12, 12, '#fff3a0'); p.d(6, 1, '#fff3a0'); p.d(10, 1, '#ffffff'); p.d(13, 3, '#fff3a0'); },
  jar(p) { p.bx(3, 4, 10, 11, 3, FOAM); p.bx(4, 6, 8, 8, 2, '#a9d6de'); p.ln([5.5, 7, 5.5, 11], 1.4, '#ffffff'); p.d(10, 12, '#ffffff'); p.bx(3, 1, 10, 3, 1, R.red); for (let x = 4; x < 13; x += 2) p.d(x, 2, '#ffffff'); },
  piecase(p) { const c = R.silver; p.el(8, 7, 6.8, 3.6, c, { bias: 0.4 }); p.el(8, 7.4, 5, 2.2, c[0]); p.po([1.4, 8, 5, 10, 11, 10, 14.6, 8, 12.6, 13.6, 3.4, 13.6], c); for (let x = 3; x < 14; x += 2) p.ln([x + 0.5, 10, 4.5 + (x - 2) * 0.62, 13], 1, c[1]); },
  compost(p) { sack(p, W); p.bx(4, 8, 8, 5, 0.5, R.lime); leaves(p, 8, 12.6, R.green, 0.7); },
  guano(p) { sack(p, R.silver); p.bl([4, 6, 6, 5, 10, 5, 12, 6, 11, 9, 10, 8, 9, 10.6, 7, 8.6, 5.4, 10], '#ffffff', {}); p.el(8, 11.6, 2, 1.4, R.yellow); p.d(7, 11, INK); p.d(9, 11, INK); },
  sandwich(p) { const b = ['#a8693a', '#dba35c', '#f7d794', '#fff2c8']; p.po([1.4, 11, 13, 4.4, 14.6, 10.6, 3, 14.6], b); p.po([1.4, 9, 12, 2, 14.6, 7.4, 3, 12], b); p.ln([2, 11, 14, 8], 1.4, R.lime[2]); p.ln([3, 12.4, 14, 9.6], 1, R.red[2]); p.el(12.6, 4.4, 1.7, 1.5, R.red); p.d(12, 2, R.red[2]); p.d(14, 3, R.red[2]); },
  tea(p) { p.bx(4, 4, 8, 11, 1.5, R.green, { tex: (x, y) => (Math.floor(x) % 4 === 0 || Math.floor(y) % 4 === 0 ? R.red[2] : 0) }); p.bx(5, 1, 6, 4, 1, R.red); p.r(4, 5, 8, 1, R.silver[2]); p.r(4, 14, 8, 1, R.silver[1]); p.stroke([12, 7, 14, 8, 14, 11, 12, 12], 1.4, R.red[1]); },
  rock(p) { p.ln([3, 13, 11, 5], 4.6, R.pink); p.el(11.6, 4.4, 2.8, 2.8, PAPER); p.el(11.6, 4.4, 1.4, 1.4, R.pink[1]); p.bl([1, 11, 4, 12, 5, 15, 2, 14.4], R.glass); p.ln([4, 11, 9, 6], 1, '#ffffff'); },
  barrel(p) { p.bl([3, 2, 13, 2, 14.4, 8, 13, 14.6, 3, 14.6, 1.6, 8], W); p.r(5, 3, 1, 11, W[1]); p.r(9, 3, 1, 11, W[1]); p.r(2, 5, 12, 1, R.silver[2]); p.r(2, 11, 12, 1, R.silver[1]); p.el(8, 2.6, 5, 1.6, R.lime); p.d(6, 1, R.lime[3]); p.d(10, 2, '#ffffff'); p.d(8, 8, INK); },
  bench(p) { p.bx(1, 6, 14, 3, 0.5, W); p.r(1, 6, 14, 1, W[3]); p.r(2, 9, 2, 6, W[1]); p.r(12, 9, 2, 6, W[1]); p.r(3, 12, 10, 1, W[2]); p.bx(3, 2, 4, 4, 1, FOAM); p.r(3, 1, 4, 1, R.red[2]); p.bl([8, 6, 9, 3.6, 12, 3.4, 13.6, 6], ['#8a4a2a', '#c07a3a', '#e8ab5c', '#fbd992']); },
  chest(p) { p.bl([1.6, 7, 3, 3, 8, 2.4, 13, 3, 14.4, 7], W, { bias: 0.15 }); p.bx(1, 7, 14, 7, 0.5, W); p.r(1, 7, 14, 1, INK); p.r(3, 3, 1, 11, R.gold[1]); p.r(12, 3, 1, 11, R.gold[1]); p.r(7, 6, 3, 4, R.gold[2]); p.d(8, 8, INK); },
  sprinkler(p) { p.r(7, 7, 2, 7, R.silver[2]); p.r(4, 13, 8, 2, R.silver[1]); p.r(4, 13, 4, 1, R.silver[3]); p.bx(4, 5, 8, 3, 1, R.green); for (const [x, y] of [[2, 6], [1, 9], [3, 3], [13, 6], [14, 9], [12, 3], [6, 2], [9, 2]]) p.r(x, y, 1, 2, '#8fd0ff'); },
  bigsprinkler(p) { p.ln([8, 6, 3, 15], 1.6, R.silver[1]); p.ln([8, 6, 13, 15], 1.6, R.silver[1]); p.r(7, 6, 2, 8, R.silver[2]); p.bx(2, 3, 12, 4, 1, R.gold); p.el(8, 5, 2, 2, R.red); for (const [x, y] of [[1, 1], [0, 4], [1, 8], [14, 1], [15, 4], [14, 8], [5, 0], [10, 0]]) p.r(x, y, 1, 2, '#8fd0ff'); },
  hedge(p) { p.po([4, 11, 12, 11, 11, 15, 5, 15], ['#5a2f3f', '#8a4444', '#b5614f', '#d68a65']); p.r(3, 10, 10, 2, '#d68a65'); p.bx(2, 1, 12, 10, 3, R.green, { tex: (x, y, t) => ((Math.floor(x) * 7 + Math.floor(y) * 5) % 9 === 0 ? R.green[Math.min(3, t + 1)] : (Math.floor(x) * 5 + Math.floor(y) * 3) % 11 === 0 ? R.green[Math.max(0, t - 1)] : 0) }); },
  lamp(p) { p.r(7, 9, 2, 5, R.char[2]); p.r(5, 14, 6, 1, R.char[1]); p.bx(4, 3, 8, 7, 1, R.yellow, { bias: 0.3 }); p.el(8, 6.4, 1.6, 2, '#ffffff'); p.po([3, 3.4, 8, 0.8, 13, 3.4], R.char); p.r(4, 9, 8, 1, R.char[1]); p.d(1, 5, R.yellow[3]); p.d(14, 5, R.yellow[3]); },
  scarewarden(p) { p.r(7, 11, 2, 4, W[2]); p.r(1, 8, 14, 1, W[2]); p.bx(4, 8, 8, 4, 0.5, R.uniform); p.r(1, 8, 3, 2, R.straw[2]); p.r(12, 8, 3, 2, R.straw[2]); p.el(8, 5.6, 3.6, 2.8, R.straw); p.d(6, 6, INK); p.d(9, 6, INK); p.r(6, 7, 4, 1, W[1]); p.bx(3, 1, 10, 3, 1.4, R.uniform); p.r(3, 4, 10, 1, INK); p.r(7, 1, 2, 2, R.gold[2]); p.d(8, 10, R.gold[2]); },
  shell(p) { const c = R.pink; p.bl([8, 14.6, 5, 12.4, 1.6, 8, 3, 3.6, 8, 1.6, 13, 3.6, 14.4, 8, 11, 12.4], c); for (const [x, y] of [[4, 5], [6.4, 3.4], [9.6, 3.4], [12, 5]]) p.ln([x, y, 8, 13], 1, c[1]); p.r(6, 13, 4, 2, c[1]); },
  driftwood(p) { const c = ['#6b5560', '#9a8480', '#c9b49c', '#f0e2c6']; p.stroke([10.5, 7, 12, 2.4], 2.4, c); p.bl([1.4, 9, 3, 6, 8, 6.4, 13, 5.6, 14.8, 8, 13.6, 12, 8, 12.6, 3, 13.4], c); p.stroke([9, 8, 13, 7.6], 1, c[1]); p.r(4, 8, 1, 2, INK); p.r(7, 8, 1, 2, INK); p.r(5, 11, 2, 1, INK); p.d(4, 12, INK); p.d(7, 12, INK); },
  mushroom(p) { p.bx(6, 8, 5, 7, 1.8, PAPER); p.bl([1.6, 9, 3, 4, 8, 1.6, 13, 4, 14.4, 9, 8, 10], ['#6e3a2c', '#a8623c', '#d9935a', '#f8c98c']); p.el(5.6, 5.6, 1.2, 1, PAPER[3]); p.el(10, 4.4, 1.4, 1.1, PAPER[3]); p.d(12, 7, PAPER[2]); },
  seaglass(p) { p.po([4, 3, 9, 1.6, 13.6, 5, 12.6, 11, 8, 14.4, 3, 11, 2, 6.4], ['#2a8478', '#4fbfa2', '#98ecc4', '#effff0']); p.po([5, 5, 8, 4, 8, 8, 4.4, 9], '#d8ffe6'); p.ln([9, 5, 11.6, 9], 1, '#4fbfa2'); },
  // buildings, for the empire page
  stand(p) { p.r(2, 9, 12, 5, W[2]); p.r(2, 9, 12, 1, W[3]); p.r(2, 4, 1, 6, W[1]); p.r(13, 4, 1, 6, W[1]); p.po([2, 1.6, 14, 1.6, 15, 6, 1, 6], PAPER, { tex: (x) => (Math.floor(x) % 4 < 2 ? R.red[2] : 0) }); p.el(5, 8.6, 1.6, 1.5, R.lime); p.el(8, 8.6, 1.5, 1.5, R.orange); p.el(11, 8.6, 1.6, 1.5, R.red); },
  cellar(p) { p.bx(1, 3, 14, 11, 0.5, R.silver, { bias: -0.2 }); p.po([3, 5, 8, 5, 8, 13, 3, 13], W); p.po([8, 5, 13, 5, 13, 13, 8, 13], '#17131f'); for (let i = 0; i < 4; i++) p.r(8 + i, 6 + i * 2, 5 - i, 1, R.yellow[1]); p.d(6, 9, R.gold[2]); },
  chipvan(p) { p.bx(1, 4, 14, 8, 1.5, FOAM); p.r(1, 9, 14, 2, R.red[2]); p.r(3, 5, 6, 3, R.yellow[2]); p.r(2, 4, 8, 1, R.red[2]); p.r(11, 5, 3, 3, R.glass[1]); for (const x of [4, 12]) { p.el(x, 12.4, 2, 2, '#443a52'); p.d(x, 12, '#c4c4bd'); } p.ln([5, 3, 4.4, 1], 1.4, R.yellow[2]); p.ln([7, 3, 7.6, 1], 1.4, R.yellow[3]); },
  boathouse(p) { p.po([1, 6, 8, 1, 15, 6], R.blue); p.r(2, 6, 12, 8, W[2]); for (let x = 3; x < 14; x += 3) p.r(x, 6, 1, 8, W[1]); p.r(5, 8, 6, 6, '#17131f'); p.po([5, 11, 11, 11, 10, 13.6, 6, 13.6], R.orange); p.r(1, 14, 14, 1, '#62abb0'); },
  arcade(p) { p.bx(3, 1, 10, 14, 1.4, R.purple); p.r(5, 3, 6, 5, '#17131f'); p.d(6, 4, R.lime[2]); p.d(8, 4, R.pink[2]); p.d(9, 6, R.yellow[2]); p.r(6, 7, 3, 1, R.glass[2]); p.r(4, 9, 8, 2, R.purple[3]); p.d(5, 9, R.red[2]); p.r(8, 9, 1, 1, R.yellow[2]); p.d(10, 9, R.lime[2]); p.r(6, 12, 4, 1, INK); p.r(4, 1, 8, 1, R.yellow[2]); },
  lighthouse(p) { p.po([5, 5, 11, 5, 12.6, 15, 3.4, 15], PAPER, { tex: (x, y, t) => (Math.floor((y - 5) / 3) % 2 ? R.red[t] : 0) }); p.r(5, 2, 6, 3, R.yellow[3]); p.r(4, 4, 8, 1, INK); p.po([4, 2, 8, 0, 12, 2], R.red); p.r(1, 2, 2, 1, R.yellow[2]); p.r(13, 2, 2, 1, R.yellow[2]); p.r(7, 12, 2, 3, W[1]); },
  hotel(p) { p.bx(2, 3, 12, 12, 0.5, ['#b8788a', '#e0a0a4', '#f8ccc0', '#fff0e0']); p.r(1, 2, 14, 2, PAPER[3]); for (let y = 5; y < 11; y += 3) for (let x = 3; x < 13; x += 3) p.r(x, y, 2, 2, (x + y) % 2 ? R.yellow[2] : R.glass[1]); p.r(7, 12, 3, 3, W[1]); p.r(7, 0, 3, 2, R.red[2]); },
  unknown(p) { p.bx(2, 3, 12, 11, 1, W); p.ln([5.5, 6, 6.5, 5, 9, 5, 10, 6.5, 8, 8.5, 8, 9.6], 1.4, R.yellow[2]); p.r(7, 11, 2, 1, R.yellow[2]); },
};
ITEM.letter = (p) => { p.bx(1, 3, 14, 10, 0.5, PAPER); p.ln([1, 3, 8, 9, 14, 3], 1, PAPER[1]); p.el(8, 9, 2, 2, R.red); };

const cloud = (p, y, c = FOAM) => { p.el(5, y, 3.6, 3, c); p.el(9, y - 1.6, 4, 3.6, c); p.el(12, y + 0.4, 2.8, 2.4, c); p.r(3, y, 11, 3, c[2]); p.r(3, y + 2, 11, 1, c[1]); };
const speaker = (p) => { p.po([2, 6, 5, 6, 9, 2, 9, 14, 5, 10, 2, 10], R.silver); };
export const UI = {
  cash(p) { p.po([1, 5, 13, 3, 14.6, 10, 2.6, 12.4], ['#1d5a48', '#2f8a5a', '#6cc47a', '#c0f0a8']); p.el(8, 7.8, 3.8, 4, '#e8ffd0'); const k = '#1d5a48'; p.r(8, 5, 2, 1, k); p.r(7, 6, 1, 4, k); p.d(10, 6, k); p.r(6, 7, 3, 1, k); p.r(6, 10, 5, 1, k); },
  bank(p) { p.po([1, 6, 8, 1, 15, 6], PAPER); p.r(2, 6, 12, 1, PAPER[1]); for (const x of [3, 7, 11]) { p.r(x, 7, 2, 5, PAPER[2]); p.r(x + 1, 7, 1, 5, PAPER[1]); } p.r(1, 12, 14, 2, PAPER[3]); p.r(1, 13, 14, 1, PAPER[1]); p.el(8, 4.2, 1.4, 1.3, R.gold[2]); },
  energy(p) { p.po([9.4, 1, 3, 9, 7, 9, 5.6, 15, 13, 6.4, 8.8, 6.4, 11.4, 1], R.yellow, { bias: 0.15 }); },
  suspicion(p) { p.bl([2, 6, 1.4, 3.4, 5, 1.4, 11, 1.4, 14.6, 3.4, 14, 6], R.uniform); p.r(2, 6, 12, 2, R.black[1]); p.r(3, 8, 10, 1, R.black[2]); p.r(7, 2, 2, 3, R.gold[2]); p.r(3, 9, 10, 3, R.pale[2]); p.r(4, 9, 3, 2, '#ffffff'); p.r(9, 9, 3, 2, '#ffffff'); p.d(6, 10, R.red[2]); p.d(9, 10, R.red[2]); p.r(5, 12, 6, 2, R.pale[1]); p.r(6, 13, 4, 1, INK); },
  eye(p) { p.bl([1, 8, 1, 8, 4, 4.4, 8, 3, 12, 4.4, 15, 8, 15, 8, 12, 11.6, 8, 13, 4, 11.6], ['#c3bfce', '#ebe7e4', '#ffffff', '#ffffff']); p.el(8, 8, 3.2, 3.4, R.teal); p.el(8, 8, 1.5, 1.7, INK); p.d(7, 6, '#ffffff'); },
  clock(p) { p.el(8, 8, 6.8, 6.8, R.gold); p.el(8, 8, 5, 5, '#fffdf2'); p.r(8, 4, 1, 5, INK); p.r(8, 8, 3, 1, INK); for (const [x, y] of [[8, 3], [12, 8], [8, 12], [3, 8]]) p.d(x, y, R.leather[2]); },
  sun(p) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.ln([8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 8 + Math.cos(a) * 6.8, 8 + Math.sin(a) * 6.8], 1.8, R.yellow[1]); } p.el(8, 8, 4, 4, R.yellow, { bias: 0.15 }); },
  rain(p) { cloud(p, 6, R.silver); for (const [x, y] of [[4, 11], [8, 10], [12, 11], [6, 13], [10, 13]]) p.ln([x + 0.5, y, x, y + 1.5], 1, '#8fd0ff'); },
  fog(p) { cloud(p, 5, R.white); p.r(1, 10, 10, 2, '#d5dce2'); p.r(5, 13, 10, 2, '#b8c2cc'); p.r(12, 10, 2, 2, '#d5dce2'); p.r(1, 13, 3, 2, '#b8c2cc'); },
  storm(p) { cloud(p, 5, R.grey); p.po([9, 8, 5, 12, 8, 12, 6.6, 15.6, 12, 10.6, 9, 10.6, 11, 8], R.yellow[2]); },
  phone(p) { p.bx(4, 1, 8, 14, 1.5, R.char); p.r(5, 3, 6, 8, R.glass[2]); p.r(5, 3, 3, 3, R.glass[3]); p.r(6, 5, 3, 1, '#ffffff'); p.r(7, 8, 3, 1, R.green[2]); p.r(7, 12, 2, 2, R.silver[2]); },
  bag(p) { p.stroke([5, 5, 5.4, 1.8, 10.6, 1.8, 11, 5], 1.6, W[1]); p.bl([3, 5, 13, 5, 14.6, 13, 12.4, 15, 3.6, 15, 1.4, 13], W); p.bx(4, 9, 8, 5, 1, W, { bias: 0.2 }); p.r(4, 9, 8, 1, W[0]); p.r(7, 9, 2, 2, R.gold[2]); },
  map(p) { p.po([1, 3, 5.6, 1.6, 5.6, 13, 1, 14.4], PAPER); p.po([5.6, 1.6, 10.4, 3, 10.4, 14.4, 5.6, 13], PAPER, { bias: -0.3 }); p.po([10.4, 3, 15, 1.6, 15, 13, 10.4, 14.4], PAPER); p.bl([1.6, 9, 5, 10, 9, 9, 14, 11, 14, 12.6, 10.4, 13.6, 5.6, 12, 1.6, 13], R.glass[1]); p.ln([10, 4, 13, 7], 1.2, R.red[2]); p.ln([13, 4, 10, 7], 1.2, R.red[2]); p.d(4, 7, R.leather[2]); p.d(6, 6, R.leather[2]); p.d(8, 6, R.leather[2]); },
  star(p) { const s = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, k = i % 2 ? 3.2 : 7.2; s.push(8 + Math.cos(a) * k, 8.4 + Math.sin(a) * k); } p.po(s, R.gold, { bias: 0.1 }); },
  heart(p) { p.bl([8, 14.4, 8, 14.4, 1.6, 7.6, 1.6, 4, 4.6, 2, 8, 4.6, 8, 4.6, 11.4, 2, 14.4, 4, 14.4, 7.6], ['#8a1f4e', '#c9305a', '#ff5f7e', '#ffc4cf']); p.r(4, 4, 2, 1, '#ffffff'); },
  lock(p) { p.stroke([4.6, 8, 4.6, 4, 6, 2, 8, 1.6, 10, 2, 11.4, 4, 11.4, 8], 1.9, R.silver[2]); p.bx(2, 7, 12, 8, 1.4, R.gold); p.r(7, 9, 2, 2, INK); p.r(7, 11, 2, 2, INK); },
  xp(p) { p.bl([2, 12, 5, 9.4, 4, 6, 7, 3, 11, 3, 13.4, 5.4, 11.6, 5.6, 10, 5, 8.6, 6.6, 10, 9, 14, 9.6, 14.6, 13, 2, 13.6], ['#2a5a8a', '#3b8fb8', '#6fd0e0', '#d8fbf4']); p.r(1, 13, 14, 2, '#2b6a98'); p.d(9, 3, '#ffffff'); p.d(11, 4, '#ffffff'); p.d(12, 6, '#ffffff'); },
  moon(p) { p.el(7.6, 8, 6.4, 6.6, ['#a07a3a', '#dcb458', '#fbe59a', '#fffbe0'], { bias: 0.15 }); const c = p.maskEll(10.8, 6, 5.2, 5.4); for (let i = 0; i < c.length; i++) if (c[i]) p.b[i] = 0; p.d(11, 4, '#ffffff'); p.d(13, 8, '#ffffff'); },
  spring(p) { p.ln([8, 9, 8, 15], 1.4, LEAF[2]); p.bl([8, 14, 11, 11, 13.6, 11.6, 11, 14.4], LEAF); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; p.el(8 + Math.cos(a) * 3.4, 6 + Math.sin(a) * 3.4, 2.4, 2.4, R.pink); } p.el(8, 6, 1.8, 1.8, R.yellow); },
  summer(p) { p.ln([8, 4, 8, 14], 1.4, W[3]); p.bl([1, 8, 2.6, 3.6, 8, 1.4, 13.4, 3.6, 15, 8, 11, 7, 8, 8, 5, 7], R.yellow, { tex: (x, y, t) => (Math.floor((x - 8 + 40) / 2.6) % 2 ? R.red[t] : 0) }); p.bl([1, 14.6, 5, 12.6, 11, 12.6, 15, 14.6], R.straw); },
  autumn(p) { p.bl([8, 1, 10, 4, 14, 3.4, 12.6, 7, 14.6, 9.4, 10, 11, 8, 13, 6, 11, 1.4, 9.4, 3.4, 7, 2, 3.4, 6, 4], R.orange); p.ln([8, 15, 8, 4], 1, R.orange[0]); p.ln([8, 9, 5, 6.4], 1, R.orange[0]); p.ln([8, 9, 11, 6.4], 1, R.orange[0]); },
  winter(p) { const c = '#d8f4ff'; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + Math.PI / 2, x = Math.cos(a) * 6.4, y = Math.sin(a) * 6.4; p.ln([8 - x, 8 - y, 8 + x, 8 + y], 1.6, c); } for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 2; p.ln([8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 8 + Math.cos(a + 0.42) * 6, 8 + Math.sin(a + 0.42) * 6], 1, '#8fd0ff'); } p.el(8, 8, 1.6, 1.6, '#ffffff'); },
  tick(p) { p.ln([2.6, 8.4, 6.4, 12.4, 13.4, 3.6], 3, ['#2f8a4a', '#4cb85a', '#7be070', '#d8ffb0']); },
  cross(p) { p.ln([3.4, 3.4, 12.6, 12.6], 3, R.red); p.ln([12.6, 3.4, 3.4, 12.6], 3, R.red); },
  arrow(p) { p.po([1.6, 6, 8, 6, 8, 2, 14.8, 8, 8, 14, 8, 10, 1.6, 10], R.yellow); },
  gear(p) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.el(8 + Math.cos(a) * 5.4, 8 + Math.sin(a) * 5.4, 1.6, 1.6, R.silver[2]); } p.el(8, 8, 5.2, 5.2, R.silver); p.el(8, 8, 2, 2, INK); },
  sound(p) { speaker(p); p.stroke([11, 5.4, 12.2, 8, 11, 10.6], 1.4, R.yellow[2]); p.stroke([13, 3.4, 14.8, 8, 13, 12.6], 1.4, R.yellow[2]); },
  mute(p) { speaker(p); p.ln([11, 6, 14.6, 10], 1.6, R.red[2]); p.ln([14.6, 6, 11, 10], 1.6, R.red[2]); },
  person(p) { p.el(8, 5, 3.6, 3.8, R.b); p.bl([2, 14.8, 3, 10.6, 8, 9.2, 13, 10.6, 14, 14.8], R.blue); p.bl([4, 4, 5, 1.4, 11, 1.4, 12, 4, 8, 3], R.brown); p.d(7, 5, INK); p.d(9, 5, INK); },
  people(p) { p.el(11, 5, 2.8, 3, R.a); p.bl([7, 14, 8, 9.4, 11, 8.6, 14.6, 10, 15, 14], R.red); p.el(5.6, 6, 3, 3.2, R.b); p.bl([1, 15, 1.6, 11, 5.6, 9.8, 9.6, 11, 10.4, 15], R.blue); },
  home(p) { p.po([1, 8, 8, 1.4, 15, 8], R.red); p.r(3, 8, 10, 7, PAPER[2]); p.r(12, 8, 1, 7, PAPER[1]); p.r(7, 10, 3, 5, W[2]); p.r(4, 9, 2, 2, R.glass[2]); p.r(11, 2, 2, 4, R.red[1]); },
  book(p) { p.bx(2, 2, 12, 12, 1, R.purple); p.r(4, 3, 9, 10, PAPER[3]); p.r(2, 2, 2, 12, R.purple[1]); p.r(5, 5, 6, 1, PAPER[1]); p.r(5, 7, 5, 1, PAPER[1]); p.r(5, 9, 6, 1, PAPER[1]); p.r(10, 1, 2, 5, R.red[2]); },
  message(p) { p.bx(1, 2, 14, 10, 2, FOAM); p.po([4, 11, 9, 11, 4, 15], FOAM[2]); for (const x of [4, 7, 10]) p.r(x, 6, 2, 2, R.glass[0]); },
  pause(p) { p.bx(3, 2, 4, 12, 1, PAPER); p.bx(9, 2, 4, 12, 1, PAPER); },
  help(p) { p.el(8, 8, 6.8, 6.8, R.blue); p.ln([5.6, 6, 7, 4.4, 9.4, 4.4, 10.4, 6, 8, 8.4, 8, 9.4], 1.7, '#ffffff'); p.r(7, 11, 2, 2, '#ffffff'); },
};
export { INK };
