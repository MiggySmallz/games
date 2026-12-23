// Little pictures that float round people while an effect lasts: hearts, notes, bubbles and birds.
import { Pix, INK, col, blend, lum, pack } from './people-kit.js';

const M = { k: INK, w: '#ffffff', W: '#d9e2ea', g: '#8f9ab0', o: '#f5832f', O: '#cc5526', y: '#ffe98a', Y: '#f8c743', r: '#e83f6a', p: '#ffb3c4', P: '#a81f4e', v: '#8a58c2', V: '#c79bff', b: '#a5dcea', B: '#5fa3c4', c: '#eefcff', m: '#7a4b2a' };
const ART = {
  heart: ['.kk.kk.', 'krrkrrk', 'krprrrk', 'krrrrPk', '.krrPk.', '..kPk..', '...k...'],
  heartS: ['kk.kk', 'krkrk', 'krrPk', '.kPk.', '..k..'],
  note: ['...kkk.', '...kVVk', '...kVkV', '...kVk.', '.kkkVk.', 'kVVVVk.', 'kvVVvk.', '.kkkk..'],
  notes: ['..kkkkkkk', '..kVVVVVk', '..kVkkkVk', '..kVk.kVk', 'kkkVkkkVk', 'kVVvkVVvk', 'kvvkkvvkk', '.kk..kk..'],
  star: ['...k...', '..kyk..', 'kkkykkk', 'kyyyyYk', '.kyyYk.', '.kykYk.', '.kk.kk.'],
  z: ['kkkkkk', 'kwwwwk', 'kkkwkk', '.kwkkk', 'kwwwwk', 'kkkkkk'],
  zS: ['kkkkk', 'kwwwk', 'kkwkk', 'kwwwk', 'kkkkk'],
  spark: ['...w...', '...w...', '..wyw..', 'wwywyww', '..wyw..', '...w...', '...w...'],
  sparkS: ['..w..', '.wyw.', 'wywyw', '.wyw.', '..w..'],
  dot: ['.w.', 'wyw', '.w.'],
  bubble: ['..kkk..', '.kcbbk.', 'kcwbbBk', 'kbbbbBk', 'kbbbBck', '.kBBBk.', '..kkk..'],
  bubbleS: ['.kkk.', 'kcbbk', 'kbbBk', 'kbBck', '.kkk.'],
  tear: ['.k.', 'kbk', 'kck', '.k.'],
  bird: ['.kkk...', 'kyywk..', 'kyykyok', '.kyyyk.', '..kkk..'],
  flake: ['..c..', 'c.c.c', '.ccc.', 'c.c.c', '..c..'],
  // a herring gull, unimpressed: standing, then two flaps of flying
  gull: ['...kkkk.....', '..kwwwwk....', 'kkwwkwwk....', 'YYkwwwwk....', 'okkwwwwkkkk.', '..kwwwgggggk', '..kwwwwggggk', '...kwwwwwkkk', '....kkkkkk..', '.....o.o....', '....oo.oo...'],
  gullA: ['kk.........kk', 'kggk.....kggk', '.kgggk.kgggk.', '..kgwwkwwgk..', '...kwwwwwk...', '....kwkwk....', '.....kYk.....', '......o......'],
  gullB: ['.............', '....kkkkk....', '..kkwwwwwkk..', '.kgwwkwkwwgk.', 'kggkkkYkkkggk', 'kgk...o...kgk', 'kk.........kk'],
  splat: ['..www.', 'wwwwWw', '.wwww.', '.w.Ww.', '...w..'],
  feather: ['....kk', '..kkwk', '.kwwk.', 'kwWk..', 'kkk...'],
  puff: ['..kkk..', '.kwwwk.', 'kwwwWWk', 'kwwWWWk', '.kkkkk.'],
  puffS: ['ggg', 'gwg', 'ggg'], puffM: ['.ggg.', 'gwWWg', 'gWWWg', '.ggg.'],
  flame: ['...r...', '..ro...', '..roo.r', '.roYoro', 'roYyYoo', 'roywyYo', '.oYyYo.', '..ooo..'],
  flameB: ['.r.....', '..r..r.', '.rorro.', '.ooYor.', 'roYyYoo', 'oYywyYo', '.oYyYo.', '..ooo..'],
};
const F35 = { H: '101101111101101', O: '111101101101111', N: '110101101101101', K: '101110100110101', A: '111101111101101', '!': '010010010000010' };
const made = new Map();
export function stampPix(name) {
  let p = made.get(name);
  if (!p) { const a = ART[name]; p = new Pix(Math.max(...a.map((r) => r.length)), a.length); p.stamp(a, 0, 0, name.startsWith('flame') ? { ...M, r: '#e2452f' } : M); made.set(name, p); }
  return p;
}
const canv = new Map();
export const stampCanvas = (name) => { let c = canv.get(name); if (!c) canv.set(name, (c = stampPix(name).canvas())); return c; };
export function put(pix, name, cx, cy) { const s = stampPix(name); pix.over(s, Math.round(cx - s.w / 2), Math.round(cy - s.h / 2)); }
export function word(pix, text, x, y, ink = INK) { for (const ch of text) { const g = F35[ch]; for (let i = 0; i < 15; i++) if (g[i] === '1') pix.set(x + (i % 3), y + ((i / 3) | 0), ink); x += 4; } }

// ---- whole-body colour effects, used on portraits and sprites alike
const ramp = (list) => { const c = list.map(col); return (l) => { const q = Math.min(0.999, Math.max(0, l)) * (c.length - 1), i = q | 0; return blend(c[i], c[i + 1], q - i); }; };
const ICE = ramp(['#22355e', '#3f6fa8', '#7fc4e4', '#c9f1fb', '#ffffff']), LIT = ramp(['#2f5a35', '#6fb03c', '#c0f558', '#f2ffa8', '#ffffff']), AU = ramp(['#4a2420', '#a3591c', '#e8a020', '#ffd84a', '#fffbd0']);
const HUES = ['#ff5f6d', '#ff9f45', '#ffe25a', '#6fdc7a', '#5cc4f0', '#a884f0', '#f58ad6'].map((c) => ramp([blend(c, '#2a1a40', 0.75), blend(c, '#3a2050', 0.35), c, blend(c, '#ffffff', 0.75)]));
export const isInk = (c) => lum(c) < 0.17;
export function tint(p, fx, k = 1, phase = 0, y0 = p.h * 0.72) { // k: how many pixels wide one unit of pattern is
  if (fx.has('jelly')) { const J = ramp(['#1f5a48', '#3fae62', '#8df09a', '#e6ffd8']); p.each((c, x, y) => (y > y0 && !isInk(c) ? blend(c, J(lum(c)), 0.72) : c)); }
  if (fx.has('chilly')) p.each((c) => (isInk(c) ? blend(c, '#22355e', 0.5) : blend(c, ICE(lum(c) * 1.05), 0.62)));
  if (fx.has('glowing')) p.each((c) => (isInk(c) ? blend(c, '#2f5a35', 0.2) : c === 0xffffffff ? c : blend(c, LIT(lum(c) * 1.15 - 0.02), 0.56)));
  if (fx.has('golden')) p.each((c, x, y) => { const g = ((x + y) / k) % 13; return isInk(c) ? col('#5a2c22') : AU(lum(c) * 0.95 + 0.06 + (g > 10 && g < 12 ? 0.16 : 0)); });
  if (fx.has('rainbow')) p.each((c, x, y) => (isInk(c) ? c : blend(c, HUES[(((Math.floor((x * 0.4 + y) / (k * 2.1)) - phase) % 7) + 7) % 7](lum(c)), 0.78)));
  if (fx.has('stripy')) p.each((c, x, y) => (isInk(c) ? c : (Math.floor((y + Math.sin(x / (k * 2.4)) * k * 0.7) / (k * 1.25)) & 1) ? blend(c, ramp(['#2a1a35', '#4b2e52', '#6d4468'])(lum(c)), c === 0xffffffff ? 0.25 : 0.8) : blend(c, '#fffdf2', 0.72)));
  if (fx.has('seethrough')) p.each((c) => { const d = isInk(c), t = blend(c, '#cfe8f0', d ? 0.35 : 0.4); return pack(t & 255, (t >>> 8) & 255, (t >>> 16) & 255, d ? 165 : 92); });
}
