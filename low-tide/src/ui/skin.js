// The stuff the menus are made of: council paper, chip paper, painted boards, enamel plates. All drawn here, 3 screen pixels to a dot.
import { makeCanvas, PAL, INK } from '../art/canvas.js';
const S = 3;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
function px(w, h, draw, s = S) {
  const c = makeCanvas(w, h), x = c.getContext('2d'), dot = (col, a, b, cw = 1, ch = 1) => { x.fillStyle = col; x.fillRect(a, b, cw, ch); };
  draw(dot, x); const o = makeCanvas(w * s, h * s), y = o.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, w * s, h * s); return `url(${o.toDataURL()})`;
}
const speck = (dot, w, h, n, cols) => { for (let i = 0; i < n; i++) dot(cols[ri(0, cols.length - 1)], ri(0, w - 1), ri(0, h - 1), rnd() < 0.3 ? 2 : 1); };
// A tide mark: where salt water dried, leaving a pale patch with a darker wobbly edge.
function stain(dot, w, h, cx, cy, r, fill, edge) {
  const k = [ri(3, 5), ri(6, 9)], o = [rnd() * 6, rnd() * 6];
  for (let y = -r - 4; y <= r + 4; y++) for (let x = -r - 4; x <= r + 4; x++) {
    const a = Math.atan2(y, x), R = r + Math.sin(a * k[0] + o[0]) * r * 0.12 + Math.sin(a * k[1] + o[1]) * r * 0.06, d = Math.hypot(x, y);
    if (d < R) { const c = d > R - 1.2 ? edge : fill; if (c && (c === edge || (x + y) % 2 === 0)) dot(c, (cx + x + w) % w, (cy + y + h) % h); }
  }
}
// The frame of a panel as a 9-slice, 24 dots square with 5-dot edges.
const frame = (body, line, extra) => px(24, 24, (dot) => {
  dot(line, 1, 1, 22, 22); dot(line, 2, 0, 20, 24); dot(line, 0, 2, 24, 20); dot(body, 2, 1, 20, 22); dot(body, 1, 2, 22, 20); extra?.(dot);
});

export function textures() {
  const T = {}, C = PAL.cream;
  T.paper = px(112, 112, (dot) => { dot('#efe4c6', 0, 0, 112, 112); speck(dot, 112, 112, 90, ['#e8dbb9', '#f5ecd3']); stain(dot, 112, 112, 84, 30, 19, '#f6eed8', '#e2d3ad'); stain(dot, 112, 112, 20, 90, 12, '#f6eed8', '#e2d3ad'); stain(dot, 112, 112, 97, 48, 7, null, '#e2d3ad'); });
  T.paperEdge = frame('#efe4c6', INK, (dot) => { for (let i = 3; i < 21; i++) { if (rnd() < 0.3) dot('#d8c79c', i, 22); if (rnd() < 0.2) dot('#d8c79c', 22, i); if (rnd() < 0.18) dot('#f9f1dd', i, 1); } });
  T.chip = px(120, 96, (dot) => {
    dot('#e6e2d3', 0, 0, 120, 96);
    for (let c = 0; c < 3; c++) for (let y = 3; y < 94; y += 3) { const head = (y + c * 21) % 48 === 3; if (head) { dot('#cfcaba', 3 + c * 40, y, 34, 2); y += 3; } else { let x = 3 + c * 40; const end = x + 34 - ((y + c) % 5 === 0 ? ri(6, 20) : 0); while (x < end) { const w = Math.min(ri(2, 6), end - x); dot('#d9d4c4', x, y, w, 1); x += w + 1; } } }
    for (const [a, b, r] of [[26, 24, 15], [92, 66, 20], [60, 84, 7]]) stain(dot, 120, 96, a, b, r, '#e0d5b0', '#d6c9a0');
  });
  T.chipEdge = px(24, 24, (dot) => { dot(INK, 1, 1, 22, 22); dot('#e6e2d3', 2, 2, 20, 20); for (let i = 1; i < 23; i++) if (i % 4 < 2) { dot(INK, i, 0); dot('#e6e2d3', i, 1); dot(INK, i, 23); dot('#e6e2d3', i, 22); dot(INK, 0, i); dot('#e6e2d3', 1, i); dot(INK, 23, i); dot('#e6e2d3', 22, i); } });
  const planks = (cols, bare) => px(96, 64, (dot) => {
    for (let r = 0; r < 4; r++) { dot(cols[1], 0, r * 16, 96, 16); dot(cols[2], 0, r * 16, 96, 1); dot(cols[0], 0, r * 16 + 15, 96, 1); for (let i = 0; i < 16; i++) { const x = ri(0, 88), y = r * 16 + ri(3, 12); dot(rnd() < 0.5 ? cols[3] : cols[4], x, y, ri(4, 14), 1); } const j = 20 + r * 23; dot(cols[0], j % 96, r * 16, 1, 16); dot(cols[0], (j + 3) % 96, r * 16 + 3); dot(cols[0], (j + 3) % 96, r * 16 + 12); if (bare) for (let k = 0; k < 3; k++) { const x = ri(0, 90), y = r * 16 + ri(2, 12); dot(bare, x, y, ri(2, 5), 1); dot(bare, x + 1, y + 1, ri(1, 3), 1); } }
  });
  T.board = planks(['#1b3350', '#28506f', '#336585', '#244966', '#2d5877'], '#7d8f8e');
  T.boardEdge = frame('#e8dcc0', '#1c1830', (dot) => { dot('#c9b58d', 2, 21, 20, 1); dot('#c9b58d', 21, 2, 1, 20); dot('#28506f', 4, 4, 16, 16); dot('#1b3350', 4, 4, 16, 1); dot('#1b3350', 4, 4, 1, 16); for (const [a, b] of [[2, 2], [20, 2], [2, 20], [20, 20]]) { dot('#955c42', a, b, 2, 2); dot('#d68a65', a, b); } });
  T.wood = planks(['#38222f', '#5c3738', '#75473f', '#533134', '#674040']);
  T.woodEdge = frame('#8d9198', '#1c1830', (dot) => { dot('#c4c4bd', 2, 1, 20, 1); dot('#6d7082', 2, 22, 20, 1); dot('#6d7082', 22, 2, 1, 20); dot('#38222f', 4, 4, 16, 16); for (const [a, b] of [[2, 2], [21, 2], [2, 21], [21, 21], [11, 2], [11, 21], [2, 11], [21, 11]]) dot('#4a4a5e', a, b); });
  T.phoneEdge = frame('#c75f8b', '#1c1830', (dot) => { dot('#ee92a8', 2, 1, 20, 1); dot('#ee92a8', 1, 2, 1, 20); dot('#8a3a6a', 2, 22, 20, 1); dot('#8a3a6a', 22, 2, 1, 20); dot('#8a3a6a', 4, 4, 16, 16); dot('#1c1830', 5, 5, 14, 14); });
  T.screen = px(8, 8, (dot) => { dot('#1e2c49', 0, 0, 8, 8); dot('#212f4e', 0, 0, 8, 1); dot('#1c2944', 0, 4, 8, 1); });
  T.plate = frame('#28506f', '#1c1830', (dot) => { dot('#e8dcc0', 2, 2, 20, 20); dot('#28506f', 3, 3, 18, 18); for (const [a, b] of [[2, 2], [21, 2], [2, 21], [21, 21]]) dot('#b5614f', a, b); });
  T.note = px(24, 24, (dot) => { dot('#1c1830', 0, 1, 24, 22); dot('#1c1830', 1, 0, 22, 24); dot('#b8c98e', 1, 1, 22, 22); dot('#8fa86f', 2, 2, 20, 1); dot('#8fa86f', 2, 21, 20, 1); dot('#8fa86f', 2, 2, 1, 20); dot('#8fa86f', 21, 2, 1, 20); dot('#d5e0ab', 1, 1, 8, 1); });
  T.book = px(24, 24, (dot) => { dot('#1c1830', 0, 1, 24, 22); dot('#1c1830', 1, 0, 22, 24); dot('#3d5a9c', 1, 1, 22, 22); dot('#2a3568', 1, 1, 3, 22); dot('#5b8fc7', 4, 1, 19, 1); dot('#ece0c0', 1, 22, 22, 1); });
  T.cell = px(24, 24, (dot) => { dot('#1c1830', 1, 0, 22, 24); dot('#1c1830', 0, 1, 24, 22); dot('#8a6f58', 1, 1, 22, 22); dot('#c9ad83', 2, 2, 20, 20); dot('#a88a68', 2, 2, 20, 1); dot('#a88a68', 2, 2, 1, 20); });
  T.cellOn = px(24, 24, (dot) => { dot('#1c1830', 1, 0, 22, 24); dot('#1c1830', 0, 1, 24, 22); dot('#fff8e3', 1, 1, 22, 22); dot('#f5be45', 2, 2, 20, 20); dot('#f3dfa6', 3, 3, 18, 18); });
  const awn = (a, a2, b, b2) => px(16, 15, (dot) => { dot(a, 0, 0, 8, 12); dot(b, 8, 0, 8, 12); dot(a2, 0, 9, 8, 3); dot(b2, 8, 9, 8, 3); for (const [o, c] of [[0, a2], [8, b2]]) { dot(INK, o, 12, 8, 2); dot(c, o + 1, 12, 6, 1); dot(c, o + 2, 13, 4, 1); dot(INK, o, 12); dot(INK, o + 7, 12); dot('#0000', 0, 0); } dot(INK, 0, 11, 1, 1); });
  T.awnGrocer = awn('#5d9c4f', '#3f7a4c', '#fff8e3', '#cfbfa2'); T.awnSweets = awn('#ee92a8', '#c75f8b', '#fff8e3', '#cfbfa2');
  T.awnHardware = awn('#d98b32', '#a35a2c', '#fff8e3', '#cfbfa2'); T.awnSmuggler = awn('#2a3568', '#1f2648', '#6b6079', '#443a52'); T.awnOffice = awn('#a8324a', '#6b2340', '#fff8e3', '#cfbfa2');
  T.coin = px(9, 9, (dot) => { dot(INK, 2, 0, 5, 9); dot(INK, 0, 2, 9, 5); dot(INK, 1, 1, 7, 7); dot('#f5be45', 2, 1, 5, 7); dot('#f5be45', 1, 2, 7, 5); dot('#ffe98a', 2, 2, 3, 1); dot('#ffe98a', 2, 2, 1, 3); dot('#d98b32', 6, 3, 1, 4); dot('#d98b32', 3, 6, 4, 1); dot('#a35a2c', 4, 3, 1, 3); });
  T.crest = px(22, 22, (dot) => { // the council's coat of arms: a gull, forbidden
    const r = '#a8324a'; for (let a = 0; a < 80; a++) { const t = a / 80 * Math.PI * 2; dot(r, Math.round(10.5 + Math.cos(t) * 9.6), Math.round(10.5 + Math.sin(t) * 9.6)); dot(r, Math.round(10.5 + Math.cos(t) * 8.8), Math.round(10.5 + Math.sin(t) * 8.8)); }
    const k = '#2a3568'; dot(k, 3, 8, 3, 1); dot(k, 5, 9, 3, 1); dot(k, 7, 10, 3, 1); dot(k, 9, 11, 4, 2); dot(k, 12, 10, 3, 1); dot(k, 14, 9, 3, 1); dot(k, 16, 8, 3, 1); dot(k, 10, 13, 2, 2); dot(k, 10, 9, 2, 2); for (let i = 0; i < 13; i++) dot(r, 4 + i, 4 + i, 2, 1);
  });
  T.crack = px(48, 48, (dot) => { for (let i = 0; i < 30; i++) dot('#1c183022', ri(0, 47), ri(0, 47), ri(1, 4)); });
  return T;
}

// ---- The title lettering. The O is a lifebelt and the I is a lighthouse; the sea has got as far as everyone's knees.
const L = {
  L: ['####....', '####....', '####....', '####....', '####....', '####....', '####....', '####....', '####....', '####...#', '########', '########', '########'],
  W: ['###..###..###', '###..###..###', '###..###..###', '###..###..###', '###..###..###', '###..###..###', '###..###..###', '###.#####.###', '#############', '#############', '#############', '.#####.#####.', '..###...###..'],
  T: ['##########', '##########', '##########', '#..####..#', '...####...', '...####...', '...####...', '...####...', '...####...', '...####...', '...####...', '...####...', '..######..'],
  D: ['########..', '#########.', '##########', '####..####', '####...###', '####...###', '####...###', '####...###', '####...###', '####..####', '##########', '#########.', '########..'],
  E: ['#########', '#########', '#########', '####....#', '####.....', '#######..', '#######..', '#######..', '####.....', '####....#', '#########', '#########', '#########'],
};
export const LOGO = { w: 66, h: 66 };
export function drawLogo(cv, t, still) {
  if (cv.width !== LOGO.w) { cv.width = LOGO.w; cv.height = LOGO.h; }
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, LOGO.w, LOGO.h);
  const dot = (c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, f = still ? 0 : Math.floor(t * 3);
  const letter = (ch, ox, oy, ramp) => {
    const G = L[ch], on = (r, c) => G[r]?.[c] === '#';
    for (let p = 0; p < 2; p++) for (let r = -1; r <= G.length; r++) for (let c = -1; c <= G[0].length; c++) {
      if (p === 0) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) near ||= on(r + a, c + b); if (near) dot(INK, ox + c, oy + r, 1, 4); } // outline and drop
      else if (on(r, c)) dot(!on(r - 1, c) ? '#fffdf2' : !on(r, c - 1) ? ramp[0] : !on(r, c + 1) || !on(r + 1, c) ? ramp[2] : r > 8 && (r + c) % 2 ? ramp[2] : ramp[1], ox + c, oy + r);
    }
  };
  const cream = ['#fff8e3', '#f3dfb4', '#d9b583'], coral = ['#ffc9a4', '#f58a6a', '#cf5b55'];
  letter('L', 11, 13, cream); letter('W', 41, 13, cream);
  // lifebelt
  const bx = 29.5, by = 19;
  for (let py = -9; py <= 12; py++) for (let qx = -9; qx <= 9; qx++) { const d = Math.hypot(qx, py), d2 = Math.hypot(qx, py - 3); if ((d2 <= 8.6 && d2 >= 2) && d > 7.6) dot(INK, Math.round(bx + qx), Math.round(by + py)); if (d <= 8.6 && d >= 1.9) { const a = ((Math.atan2(py, qx) / Math.PI) * 180 + 382) % 90, red = a < 44; dot(d > 7.6 || d < 2.9 ? INK : red ? (py < -2 ? '#f58a6a' : qx > 3 || py > 4 ? '#a8324a' : '#d9534f') : py > 4 || qx > 5 ? '#cfbfa2' : '#fff8e3', Math.round(bx + qx), Math.round(by + py)); } }
  letter('T', 8, 39, coral); letter('D', 34, 39, coral); letter('E', 48, 39, coral);
  // lighthouse, with its lamp going round
  const lx = 22, T = 9; dot(INK, lx - 1, 25 + T, 10, 20); dot(INK, lx + 1, 21 + T, 6, 5);
  for (let r = 0; r < 15; r++) { const inset = r < 9 ? 1 : 0, red = Math.floor(r / 4) % 2 === 1; dot(red ? '#d9534f' : '#fff8e3', lx + inset, 28 + T + r, 8 - inset * 2, 1); dot(red ? '#a8324a' : '#cfbfa2', lx + 6 - inset, 28 + T + r, 2, 1); }
  const lit = still || f % 6 < 4; dot(lit ? '#ffe98a' : '#d98b32', lx + 2, 23 + T, 4, 4); if (lit) dot('#fff8e3', lx + 3, 24 + T, 2, 2); dot('#a8324a', lx + 1, 22 + T, 6, 1); dot('#d9534f', lx + 2, 21 + T, 4, 1); dot(INK, lx - 1, 27 + T, 10, 1);
  if (lit) for (let i = 0; i < 8; i++) { x.globalAlpha = 0.6 - i * 0.07; const side = f % 6 < 2 ? -1 : 1; for (let j = -Math.floor(i / 3); j <= Math.floor(i / 3); j++) dot('#ffe98a', side < 0 ? lx - 2 - i : lx + 9 + i, 25 + T + j); } x.globalAlpha = 1;
  // the tide, going out
  for (let c = 1; c < 65; c++) { const wob = Math.round(Math.sin(c * 0.33 + f * 0.5) + Math.sin(c * 0.12 - f * 0.3)), top = 51 + wob, edge = Math.min(c - 1, 64 - c), depth = Math.min(11, 3 + edge / 1.8); for (let r = 0; r < depth; r++) dot(r === 0 ? '#fff8e3' : r === 1 ? '#a5d8c8' : r < 5 ? '#62abb0' : r < 8 ? '#3b809b' : '#2b5a80', c, top + r); if ((c * 7 + f) % 19 < 3) dot('#a5d8c8', c, top + 5); }
  // one gull, unimpressed
  const gx = 43, gy = 5, look = f % 14 < 9; dot(INK, gx - 1, gy + 1, 10, 6); dot(INK, look ? gx - 2 : gx + 4, gy - 3, 6, 6); dot('#fff8e3', gx, gy + 2, 8, 3); dot('#c4c4bd', gx + 3, gy + 2, 5, 2); dot('#6d7082', gx + 7, gy + 2, 2, 1); dot('#fff8e3', look ? gx - 1 : gx + 5, gy - 2, 4, 5); dot(INK, look ? gx : gx + 7, gy - 1); dot('#f5be45', look ? gx - 3 : gx + 9, gy, 2, 1); dot('#d98b32', gx + 2, gy + 6, 1, 1); dot('#d98b32', gx + 5, gy + 6, 1, 1);
}

// ---- The town's eye. open 0 (nobody is looking) to 4 (wide awake); hot 0-1 is a warden noticing you right now.
export function drawEye(cv, open, look, hot) {
  if (cv.width !== 30) { cv.width = 30; cv.height = 20; }
  const x = cv.getContext('2d'); x.clearRect(0, 0, 30, 20); const dot = (c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  if (open === 0) { for (let c = 2; c < 28; c++) { const d = Math.round(Math.sin(((c - 1.5) / 26) * Math.PI) * 4); dot('#cfa888', c, 8, 1, d); dot(INK, c, 8 + d, 1, 2); } for (const [a, b] of [[4, 11], [9, 13], [15, 14], [20, 13], [25, 11]]) dot(INK, a, b, 1, 3); return; }
  const cy = 10, half = [0, 2.6, 4.4, 6.2, 8][open], white = hot > 0.6 ? '#ffc9c4' : '#fff8e3', iris = hot > 0.6 ? '#d9534f' : hot > 0.1 ? '#d98b32' : '#3b809b';
  for (let c = 1; c < 29; c++) { const k = Math.sin(((c - 0.5) / 28.5) * Math.PI), up = Math.round(half * k), dn = Math.round(Math.max(half, 0.6) * k * 0.85); dot(INK, c, cy - up - 1, 1, up + dn + 3); if (up + dn > 0) { dot(white, c, cy - up, 1, up + dn + 1); if (open > 1) dot('#cfbfa2', c, cy - up); } }
  if (open) { const ix = 15 + look, top = Math.round(half * 0.95), bot = Math.round(half * 0.8); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (Math.hypot(a, b) < 5 && b >= -top && b <= bot) dot(Math.hypot(a, b) < 2.4 + hot ? '#17131f' : Math.hypot(a, b) > 4 ? INK : iris, ix + a, cy + b); if (top > 1) dot('#ffffff', ix - 2, cy - Math.min(2, top), 2, 1); }
  if (open > 2) for (const [a, b] of [[4, 9], [5, 10], [6, 10], [25, 11], [24, 10], [23, 10]]) dot('#d9534f', a, b);
  for (const a of [4, 9, 15, 20, 25]) { const k = Math.sin(((a - 0.5) / 28.5) * Math.PI); dot(INK, a, cy - Math.round(half * k) - 3, 1, 2); }
}

// ---- Estate agent's snaps, 44 by 30, taken on a grey day.
export function drawSnap(id) {
  const c = makeCanvas(44, 30), x = c.getContext('2d'), d = (col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  d('#96c9e3', 0, 0, 44, 22); d('#c8dfe2', 0, 9, 44, 6); d('#e8e4d4', 6, 4, 9, 2); d('#e8e4d4', 8, 3, 5, 1); d('#e8e4d4', 30, 6, 8, 1); d('#5d9c4f', 0, 22, 44, 8); d('#3f7a4c', 0, 22, 44, 1);
  const box = (col, sh, a, b, w, h) => { d(INK, a - 1, b - 1, w + 2, h + 2); d(col, a, b, w, h); d(sh, a + w - 3, b, 3, h); };
  const win = (a, b, w = 3, h = 3) => { d(INK, a - 1, b - 1, w + 2, h + 2); d('#ffe98a', a, b, w, h); d('#f5be45', a, b + h - 1, w, 1); };
  if (id === 'stand') { for (const a of [10, 31]) d(INK, a, 9, 3, 17); for (let i = 0; i < 28; i += 4) { d(INK, 8 + i, 6, 4, 7); d(i % 8 ? '#fff8e3' : '#5d9c4f', 8 + i, 7, 4, 5); } box('#bf8450', '#955c42', 9, 18, 26, 8); for (let i = 0; i < 6; i++) d(['#d9534f', '#f5be45', '#86ba5a'][i % 3], 11 + i * 4, 16, 3, 2); }
  if (id === 'cellar') { d('#43293a', 0, 0, 44, 30); for (let i = 0; i < 40; i++) d('#5a3a3a', (i * 17) % 44, (i * 11) % 30, 3, 1); d('#6b3f3c', 0, 22, 44, 8); for (let i = 0; i < 5; i++) { d(INK, 3 + i * 5, 4 + i * 4, 6, 26 - i * 4); d('#955c42', 3 + i * 5, 5 + i * 4, 5, 2); } d(INK, 34, 0, 1, 6); d('#ffe98a', 32, 6, 5, 3); d('#8a5a45', 29, 9, 11, 3); d('#3f7a4c', 31, 19, 3, 4); d('#86ba5a', 36, 18, 3, 5); d('#ffd84a', 32, 18, 1, 1); }
  if (id === 'chipvan') { d('#cfaa74', 0, 22, 44, 8); box('#fff8e3', '#cfbfa2', 7, 9, 30, 14); d('#d9534f', 7, 17, 30, 3); d(INK, 13, 10, 15, 7); d('#ffe98a', 14, 11, 13, 5); for (let i = 0; i < 16; i += 4) d(i % 8 ? '#fff8e3' : '#d9534f', 12 + i, 8, 4, 3); d('#62abb0', 32, 11, 4, 5); for (const a of [11, 29]) { d(INK, a, 22, 6, 5); d('#979aa3', a + 2, 24, 2, 1); } d('#f5be45', 17, 3, 1, 4); d('#f5be45', 19, 2, 1, 5); d('#f5be45', 21, 3, 1, 4); d('#d9534f', 16, 5, 7, 3); }
  if (id === 'boathouse') { d('#3b809b', 0, 22, 44, 8); d('#a5d8c8', 4, 26, 9, 1); d('#a5d8c8', 26, 28, 12, 1); for (let i = 0; i < 9; i++) d(INK, 8 + i * 1.6, 11 - i, 28 - i * 3.2, 1); for (let i = 0; i < 8; i++) d('#54507a', 10 + i * 1.6, 11 - i, 24 - i * 3.2, 1); box('#955c42', '#6b3f3c', 10, 12, 24, 13); d(INK, 15, 15, 14, 10); d('#2b5a80', 16, 20, 12, 5); d('#d9534f', 18, 19, 9, 2); }
  if (id === 'arcade') { box('#6a4590', '#3e2a5e', 4, 8, 36, 17); d(INK, 8, 2, 28, 8); for (let i = 0; i < 26; i += 2) d(['#ffe98a', '#ff9ae0', '#9fe3f5'][(i / 2) % 3], 9 + i, 3, 1, 1), d(['#9fe3f5', '#ffe98a', '#ff9ae0'][(i / 2) % 3], 9 + i, 8, 1, 1); d('#f5be45', 13, 5, 18, 2); win(8, 14, 9, 6); win(27, 14, 9, 6); d(INK, 19, 14, 6, 11); d('#ee92a8', 20, 15, 4, 10); }
  if (id === 'lighthouse') { d('#979aa3', 6, 23, 32, 7); d('#6d7082', 10, 25, 28, 5); for (let r = 0; r < 20; r++) { const w = 7 + Math.floor(r / 5); d(INK, 21 - Math.floor(w / 2), 7 + r, w + 2, 1); d(Math.floor(r / 5) % 2 ? '#d9534f' : '#fff8e3', 22 - Math.floor(w / 2), 7 + r, w, 1); } d(INK, 17, 1, 9, 7); d('#ffe98a', 19, 3, 5, 4); d('#a8324a', 18, 1, 7, 1); for (let i = 0; i < 14; i++) { d('#ffe98a', 27 + i, 4 - Math.floor(i / 6), 1, 2 + Math.floor(i / 3)); } }
  if (id === 'hotel') { box('#ece0c0', '#cfbfa2', 3, 6, 38, 20); d(INK, 3, 3, 38, 3); d('#8a4444', 4, 3, 36, 2); d(INK, 15, 0, 14, 7); d('#a8324a', 16, 1, 12, 5); d('#ffe98a', 18, 3, 8, 1); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { if (r === 2 && (i === 2 || i === 3)) continue; d((i * 5 + r * 3) % 4 ? '#3d5a9c' : '#ffe98a', 6 + i * 6, 9 + r * 5, 3, 3); } d(INK, 18, 19, 8, 7); d('#955c42', 19, 20, 6, 6); }
  return c;
}
