// drawPerson(ctx, who, x, y, opts): a walking figure with its feet at x, y (whole pixels look best).
// who: 'player', anyone in data/people.js, 'warden', 'inspector', 'gran' or 'worker:<role>:<index>'.
// opts: { dir, step 0..3, moving, t seconds, fx: [ids], pose: null|'dig'|'water'|'carry'|'caught', shadow: true,
//         k: 0..1 how far through a dig or pour (otherwise it loops), talk: mouth open, sneak: crouched }
import { castId } from './portraits.js';
import { Pix, R, INK, lru, pack } from './people-kit.js';
import { Spr, W, H, FX, FY, frame, drawBody } from './people-body.js';
import { FOLK } from './people-cast.js';
import { FOLK2 } from './people-cast2.js';
import { tint, stampCanvas, isInk, word } from './people-stamps.js';

const ALL = { ...FOLK, ...FOLK2 };
const VIEW = [0, 1, 1, 3], TURN = [3, 2, 1, 0], NONE = [];
const cache = lru(700); // small cropped canvases: a few MB when full
const ids = new Map(), idOf = (who) => { let i = ids.get(who); if (!i) { i = castId(who); if (ids.size > 200) ids.clear(); ids.set(who, i); } return i; };
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

const TASH = ['kk...............kk', 'kLk.............kDk', 'kLkk...kk.kk...kkDk', 'kLMMkkkLLkMMkkkMMDk', '.kLMMMLMMMMMMMMMDk.', '..kkMMMMDkDMMMDkk..', '....kkkkk.kkkkk....'];
const TASH_SIDE = ['...........kk', '..........kMk', '.kkkk....kkMk', 'kLLMMkkkkMMDk', 'kLMMMMMMMMDk.', '.kDDMMMDDkk..', '..kkkkkkk....'];
function moustache(h, v) { // drawn with its own outline, so it shows up on anyone
  const M = { k: INK, L: '#c98a4e', M: '#8a5230', D: '#5a3328' };
  if (v === 3) { h.stamp(['.kk', 'kLk', 'kMk', 'kMk', 'kkk'], h.T[4] - 12, h.T[5] - 7, M); h.stamp(['kk.', 'kMk', 'kDk', 'kDk', 'kkk'], h.T[4] + 9, h.T[5] - 7, M); return; }
  if (!h.mouthAt) return; const x = Math.round(h.mouthAt[0]), y = Math.round(h.mouthAt[1]);
  if (v === 1) h.stamp(TASH_SIDE, x - 6, y - 5, M); else h.stamp(TASH, Math.round((x + h.T[4]) / 2) - 9, y - 5, M);
}
function icicles(h, v) { if (v === 3) { for (const x of [-4, 0, 3]) { h.r(x, 0, 1, 3, '#eefcff'); } return; } if (!h.mouthAt) return; const x = Math.round(h.mouthAt[0] - h.T[4]), y = Math.round(h.mouthAt[1] - h.T[5]); for (const [i, n] of v === 1 ? [[1, 4], [-2, 3]] : [[-4, 3], [-1, 5], [2, 3], [4, 4]]) { h.r(x + i, y + 2, 1, n, '#eefcff'); h.r(x + i + 1, y + 2, 1, n - 2, '#a5e4f5'); } }

// Swell the head without smearing it: double every pixel, then round off the corners.
function swell(src, ox, oy) {
  const o = new Pix(W, H), g = (x, y) => src.get(x, y);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const fx = (x + 0.5 - ox) / 1.75 + ox, fy = (y + 0.5 - oy) / 1.75 + oy, sx = Math.floor(fx), sy = Math.floor(fy), c = g(sx, sy), a = fx - sx < 0.5 ? g(sx - 1, sy) : g(sx + 1, sy), b = fy - sy < 0.5 ? g(sx, sy - 1) : g(sx, sy + 1);
    const cx = Math.abs(fx - sx - 0.5), cy = Math.abs(fy - sy - 0.5); o.b[y * W + x] = a === b && a !== c && cx + cy > 0.72 ? a : c;
  }
  return o;
}
function shrink(src, eyes) { // half size, keeping whichever colour is commonest in each little patch
  const o = new Pix(W, H), q = 0.56;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = new Map(); let blank = 0;
    for (const [i, j] of [[0.2, 0.2], [0.8, 0.2], [0.5, 0.5], [0.2, 0.8], [0.8, 0.8]]) { const c = src.get(Math.floor((x + i - FX) / q + FX), Math.floor((y + j - FY) / q + FY)); if (c) n.set(c, (n.get(c) ?? 0) + (isInk(c) ? 0.6 : 1)); else blank++; }
    if (blank > 2 || !n.size) continue; let best = 0, m = 0; for (const [c, k] of n) if (k > m) { m = k; best = c; } o.b[y * W + x] = best;
  }
  for (const [ex, ey] of eyes) { const x = Math.floor((ex - FX) * q + FX), y = Math.round((ey + 1 - FY) * q + FY); o.set(x, y, '#ffffff'); o.set(x, y + 1, INK); }
  return o;
}
function jelly(p, phase) { const s = p.b.slice(), y0 = FY - 13; for (let y = y0; y < H; y++) { const d = Math.round(Math.sin((y - y0) * 0.75 + (phase / 7) * Math.PI * 2) * Math.min(2.2, (y - y0) * 0.35)); for (let x = 0; x < W; x++) p.b[y * W + x] = x - d >= 0 && x - d < W ? s[y * W + x - d] : 0; } }

function build(id, v, mirror, s, walking, pose, fx, o) {
  const c = ALL[id], b = c.b, h = (k) => fx.has(k), F = frame(b, v, s, walking, o.sneak), base = { fx, v, s: walking ? s : 0, t: 0, k: o.k, skin: c.skin, blink: o.blink, talk: o.talk, scared: pose === 'caught', pose };
  const B = new Spr(base), D = new Spr(base); let ty = 0;
  B.off(FX, FY, () => { ty = drawBody(B, b, F, walking, pose); if (pose === 'carry' && v !== 3) { const x = v === 1 ? 3 : -4; B.block(x, ty + 1, 8, 6, R.leather, 0); B.r(x, ty + 3, 8, 1, R.leather[1]); } });
  const nx = FX + F.hx, ny = FY + ty + 1 - (c.neck ?? 0) + o.breath + (o.sneak ? 1 : 0);
  D.off(nx, ny, () => { c.head(D, v); if (h('moustache')) moustache(D, v); if (h('chilly')) icicles(D, v); });
  let out, mouth = D.mouthAt, eyes = D.eyesAt;
  if (h('tiny')) {
    const m = new Pix(W, H); m.over(B); m.over(D); // a tiny person with a big head just gets a normal one
    out = shrink(m, v === 3 || fx.size > 1 && D.eyeFx.length ? [] : eyes); if (h('bighead')) { const E = new Pix(W, H); E.over(D, 0, Math.round((FY - ny) * 0.44)); E.outline(); out.outline(); out.over(E); } else out.outline();
    if (mouth) mouth = h('bighead') ? [mouth[0], mouth[1] + (FY - ny) * 0.44] : [(mouth[0] - FX) * 0.56 + FX, (mouth[1] - FY) * 0.56 + FY];
  } else {
    let K = D; if (h('bighead')) { K = swell(D, nx, ny); if (mouth) mouth = [(mouth[0] - nx) * 1.75 + nx, (mouth[1] - ny) * 1.75 + ny]; }
    B.outline(); K.outline(); out = B; out.over(K);
  }
  if (h('jelly')) jelly(out, o.phase);
  tint(out, fx, 1.6, o.phase, FY - (h('tiny') ? 6 : 11));
  if (h('glowing')) { const a = out.b.slice(), n = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[y * W + x] >>> 24; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!n(x, y)) { let d = 9; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) if (n(x + i, y + j)) d = Math.min(d, Math.hypot(i, j)); if (d < 1.2) out.b[y * W + x] = pack(240, 255, 170, 235); else if (d < 3.2 && ((x + y) & 1 || d < 2.3)) out.b[y * W + x] = pack(198, 255, 94, 95); } }
  if (mirror) { const a = out.b.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out.b[y * W + x] = a[y * W + W - 1 - x]; if (mouth) mouth = [W - mouth[0], mouth[1]]; }
  // crop, so hundreds of these stay cheap
  let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out.b[y * W + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cut = new Pix(x1 - x0 + 1, y1 - y0 + 1); for (let y = 0; y < cut.h; y++) for (let x = 0; x < cut.w; x++) cut.b[y * cut.w + x] = out.b[(y + y0) * W + x + x0];
  let hw = 0; { const y = Math.round((mouth?.[1] ?? FY - 16) - 3); for (let x = 0; x < W; x++) if (out.b[y * W + x] >>> 24) hw = Math.max(hw, Math.abs(x + 0.5 - FX)); }
  return { img: cut.canvas(), ox: x0 - FX, oy: y0 - FY, top: y0 - FY, mouth: mouth ? [mouth[0] - FX, mouth[1] - FY] : [0, y0 - FY + 10], hw: Math.min(16, hw || 8), wide: b.w };
}

function sprite(id, dir, step, moving, pose, fxList, t) { // t: { s: seconds, k, talk, sneak }
  const n = fxList.length, back = n && fxList.includes('backwards'), d = back ? TURN[dir] : dir, s = back ? 3 - step : step, seed = hash(id) % 100;
  const o = { k: pose === 'dig' || pose === 'water' ? t.k : 0, blink: !moving && (t.s + seed * 0.37) % 4.3 < 0.14, talk: t.talk, sneak: t.sneak, breath: !moving && !pose && (t.s * 0.9 + seed * 0.1) % 1.6 > 0.95 ? 1 : 0, phase: n && (fxList.includes('rainbow') || fxList.includes('jelly')) ? Math.floor(t.s * 8) % 7 : 0 };
  const f = n > 1 ? [...fxList].sort() : fxList, key = `${id}|${d}|${moving ? s : 9}|${pose ?? ''}${o.k}|${+o.blink}${+o.talk}${+o.sneak}${o.breath}${o.phase}|${f}`;
  return cache.get(key) ?? cache.set(key, build(id, VIEW[d], d === 1, s, moving, pose, new Set(f), o));
}

const shadows = new Map();
function shadow(w) { let c = shadows.get(w); if (!c) { const p = new Pix(w, 5); p.rect(3, 0, w - 6, 5, INK); p.rect(1, 1, w - 2, 3, INK); p.rect(0, 2, w, 1, INK); p.each(() => pack(32, 24, 48, 82)); shadows.set(w, (c = p.canvas())); } return c; }
const plates = new Map();
function plate(text) { let c = plates.get(text); if (!c) { const p = new Pix(text.length * 4 + 3, 9); p.rect(0, 0, p.w, 9, INK); p.rect(1, 1, p.w - 2, 7, text === 'HONK' ? '#ffffff' : R.yellow[2]); word(p, text, 2, 2); plates.set(text, (c = p.canvas())); } return c; }
let rew = null; const rewind = () => { if (!rew) { const p = new Pix(11, 7); for (const x of [1, 6]) for (let i = 0; i < 4; i++) p.rect(x + i, 3 - i, 1, i * 2 + 1, '#ffffff'); p.outline(); rew = p.canvas(); } return rew; };

export function drawPerson(ctx, who, x, y, { dir = 0, step = 0, moving = false, t = 0, fx = NONE, pose = null, shadow: sh = true, k, talk = false, sneak = false } = {}) {
  const id = idOf(who), has = (q) => fx.includes(q); step &= 3; t = Math.max(0, t);
  if (fx.length && has('zoomies') && moving) step = Math.floor(t * 18) & 3;
  const S = sprite(id, dir, step, moving, pose, fx, { s: t, k: (k ?? (t * 2.2) % 1) < 0.5 ? 0 : 0.9, talk, sneak });
  const tiny = fx.length && has('tiny'), up = fx.length && has('floaty') ? 7 + Math.round(Math.sin(t * 2.6) * 2) : 0;
  if (sh) { const w = Math.max(6, Math.round((S.wide + 5) * (tiny ? 0.6 : 1) * (up ? 0.7 : 1)) & ~1); if (fx.length && has('seethrough')) { ctx.save(); ctx.globalAlpha *= 0.4; ctx.drawImage(shadow(w), x - w / 2, y - 3); ctx.restore(); } else ctx.drawImage(shadow(w), x - w / 2, y - 3); }
  if (!fx.length) { ctx.drawImage(S.img, x + S.ox, y + S.oy); return; }
  if (has('chilly')) x += Math.floor(t * 22) & 1; if (has('zoomies') && !moving) x += (Math.floor(t * 30) % 3) - 1; if (has('loud')) x += Math.floor(t * 14) & 1; if (has('dizzy')) x += Math.round(Math.sin(t * 5) * 1.5);
  if (has('giggles')) y -= Math.floor(t * 9) & 1;
  y -= up; effects(ctx, S, x, y, fx, t, dir, moving, false); ctx.drawImage(S.img, x + S.ox, y + S.oy); effects(ctx, S, x, y, fx, t, dir, moving, true);
}

const st = (ctx, n, x, y) => { const c = stampCanvas(n); ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); };
function effects(ctx, S, x, y, fx, t, dir, moving, front) {
  const top = y + S.top, hw = S.hw, mx = x + S.mouth[0], my = y + S.mouth[1], ph = (n, sp, i) => (t * sp + i / n) % 1;
  for (const f of fx) switch (f) {
    case 'dizzy': for (let i = 0; i < 4; i++) { const a = t * 5 + (i * Math.PI) / 2; if (Math.sin(a) > 0 === front) st(ctx, i & 1 ? 'bird' : 'star', x + Math.cos(a) * (hw + 2), top + 3 + Math.sin(a) * 3); } break;
    case 'zoomies': if (!front) { const d = moving ? [0, 1, -1, 0][dir] : 0; for (let i = 0; i < 5; i++) { const q = ph(5, 3.5, i), yy = Math.round(top + 4 + ((i * 7) % 5) * ((-S.top - 4) / 5)); ctx.fillStyle = i & 1 ? '#ff5a4d' : '#ffffff'; if (d) ctx.fillRect(Math.round(x + d * (7 + q * 9)) - (d < 0 ? 9 : 0), yy, 9, 1); else { const xx = Math.round(x - 10 + i * 5); ctx.fillRect(xx, Math.round(dir === 3 ? y - 2 + q * 7 : top - 9 + q * 7), 1, 6); } } st(ctx, 'puff', x + (d || (Math.floor(t * 8) & 1 ? 1 : -1)) * (8 + ph(1, 4, 0) * 5), y - 2); } break;
    case 'dozy': if (front) for (let i = 0; i < 2; i++) { const q = ph(2, 0.45, i); st(ctx, q > 0.4 ? 'z' : 'zS', x + hw - 2 + q * 7 + Math.sin(q * 7) * 2, top + 4 - q * 13); } break;
    case 'loud': if (front) { ctx.fillStyle = '#f5832f'; const e = Math.floor(t * 10) & 1; for (const d of [-1, 1]) for (const [a, b] of [[-5, -3], [0, 0], [5, 3]]) { const X = Math.round(x + d * (hw + 3 + e)); ctx.fillRect(d < 0 ? X - 4 : X, Math.round(my + a), 4, 2); ctx.fillRect(d < 0 ? X - 6 - e : X + 4, Math.round(my + a + Math.sign(b)), 2 + e, 1); } } break;
    case 'giggles': if (front) { const e = Math.floor(t * 2.4) & 1, c = plate('HA'), r = ph(1, 2.4, 0); ctx.drawImage(c, Math.round(e ? x + hw + 1 : x - hw - 1 - c.width), Math.round(top + 3 - r * 4)); for (const d of [-1, 1]) st(ctx, 'tear', x + d * (hw + r * 4), my - 6 + r * r * 8); } break;
    case 'chilly': if (front) for (let i = 0; i < 3; i++) { const q = ph(3, 0.5, i); st(ctx, 'flake', x + [-1, 1, 0.5][i] * (hw + 3) + Math.sin(q * 6 + i) * 2, top - 3 + q * 22); } break;
    case 'bubbly': if (front) for (let i = 0; i < 6; i++) { const q = ph(6, 0.7, i), d = i & 1 ? 1 : -1; st(ctx, i % 3 ? 'bubbleS' : 'bubble', x + d * (hw + 1 + q * 5) + Math.sin(q * 9) * 1.5, my - 4 - q * 16); } break;
    case 'lovestruck': if (front) for (let i = 0; i < 3; i++) { const q = ph(3, 0.55, i); st(ctx, i & 1 ? 'heart' : 'heartS', x + (i - 1) * 8 + Math.sin(q * 6 + i) * 3, top + 2 - q * 12); } break;
    case 'musical': if (front) for (let i = 0; i < 3; i++) { const q = ph(3, 0.6, i); st(ctx, i & 1 ? 'notes' : 'note', x + [-1, 1, -0.6][i] * (hw + 2 + q * 5), top + 8 - q * 15 + Math.sin(q * 10)); } break;
    case 'honking': if (front && (t * 0.7) % 1 < 0.4) { const c = plate('HONK'); ctx.drawImage(c, Math.round(x + 3), Math.round(top - 8)); } break;
    case 'gulls': if (front) { st(ctx, 'gull', x, top - 3); const a = t * 2.1; st(ctx, Math.floor(t * 7) & 1 ? 'gullA' : 'gullB', x + Math.cos(a) * 15, top - 5 + Math.sin(a * 1.7) * 5); if (ph(1, 0.6, 0) < 0.6) st(ctx, 'splat', x + 7, top + 4 + ph(1, 0.6, 0) * 30); } break;
    case 'sparkly': if (front) for (let i = 0; i < 7; i++) { const q = ph(7, 0.8, i), n = Math.floor(t * 0.8 + i / 7) * 5 + i * 3; st(ctx, q < 0.25 || q > 0.75 ? 'dot' : i & 1 ? 'spark' : 'sparkS', x + ((n * 7) % 23) - 11, top + 1 + ((n * 11) % 25) * (-S.top / 25) + q * 3); } break;
    case 'golden': if (front) for (let i = 0; i < 2; i++) { const q = ph(2, 0.7, i); if (q < 0.4) st(ctx, 'sparkS', x + (i ? 6 : -5), top + (i ? 14 : 5)); } break;
    case 'hotbreath': if (front && dir !== 3 && (t * 0.8) % 1 < 0.7) { const e = Math.floor(t * 12) & 1 ? 'flame' : 'flameB'; if (dir === 0) { st(ctx, e, mx + 1, my + 4); } else { const d = dir === 1 ? -1 : 1; st(ctx, e, mx + d * 5, my - 1); st(ctx, e, mx + d * 9, my - 3); } } if (front) for (const d of [-1, 1]) { const q = (t * 1.6 + (d > 0 ? 0.5 : 0)) % 1; if (q < 0.7) st(ctx, q < 0.35 ? 'puffS' : 'puffM', x + d * (hw + 2 + q * 5), my - 4 - q * 8); } break;
    case 'backwards': if (front && (t * 0.8) % 1 < 0.72) ctx.drawImage(rewind(), Math.round(x - 5), Math.round(top - 9)); break;
  }
}

const tall = new Map();
// How many pixels tall they are from the ground, for bubbles and marks above the head.
export function personHeight(who, fx = NONE) {
  const id = idOf(who), k = id + (fx.includes('bighead') ? 'b' : '') + (fx.includes('tiny') ? 't' : '');
  let h = tall.get(k); if (!h) { h = -build(id, 0, false, 0, false, null, new Set(fx.filter((f) => f === 'bighead' || f === 'tiny')), { k: 0, breath: 0, phase: 0 }).top; tall.set(k, h); }
  return h + (fx.includes('floaty') ? 8 : 0) + (fx.includes('gulls') ? 8 : 0);
}
export const CAST_IDS = Object.keys(ALL);
