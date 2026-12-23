// Turns what the rules announce into sparks, smoke, shockwaves, shaking and noise, then draws the frame.
import { TAU } from './game.js';
import { RARITY, POWERS, WEAPONS } from './data.js';
import { makeFloor } from './art.js';
const { sin, cos, min, max, random, hypot, abs, PI, atan2 } = Math, rand = (a, b) => a + random() * (b - a), pick = (a) => a[(random() * a.length) | 0];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), RC = RARITY.map((r) => hex(r.c)), PC = Object.fromEntries(Object.entries(POWERS).map(([k, p]) => [k, hex(p.c)]));
const CLOTH = ['#ff7a5c', '#5fc0ff', '#ffd34d', '#8fe36b', '#ff7bc0', '#b7a4ff', '#fff3d6'].map(hex), PARTY = ['#ff3d7f', '#36d6ff', '#ffe14d', '#7dff6b', '#c77bff', '#ff8a2b'].map(hex), FIRE = [[1, 0.78, 0.32], [1, 0.55, 0.13], [1, 0.33, 0.06], [0.85, 0.16, 0.08]];
const MAX = 6500;

export class View {
  constructor(r, audio, opts) {
    this.r = r; this.a = audio; this.o = opts; const F = (n) => new Float32Array(n);
    this.P = { x: F(MAX), y: F(MAX), vx: F(MAX), vy: F(MAX), t: F(MAX), T: F(MAX), s0: F(MAX), s1: F(MAX), rot: F(MAX), vr: F(MAX), cr: F(MAX), cg: F(MAX), cb: F(MAX), a: F(MAX), add: F(MAX), drag: F(MAX), g: F(MAX), sx: F(MAX), k: new Array(MAX), end: new Uint8Array(MAX), z: F(MAX), vz: F(MAX) };
    this.n = 0; this.nums = []; this.bolts = []; this.rings = []; this.swings = []; this.flares = []; this.stamps = []; this.shocks = []; this.cam = { x: 0, y: 0 }; this.shake = 0; this.kx = 0; this.ky = 0; this.stop = 0; this.flash = [1, 1, 1, 0]; this.hurt = 0; this.fringe = 0; this.dark = 0; this.gray = 0; this.t = 0; this.punch = 0; this.slow = 0; this.quiet = false;
  }
  reset(g) { this.g = g; this.n = 0; this.nums = []; this.bolts = []; this.rings = []; this.swings = []; this.flares = []; this.stamps = []; this.shocks = []; this.r.setFloor(makeFloor(g)); this.cam.x = g.p.x; this.cam.y = g.p.y; this.dark = 0; this.gray = 0; this.hurt = 0; }
  // one particle
  p(k, x, y, vx, vy, T, s0, s1, col, o = {}) {
    if (this.n >= MAX) return; const P = this.P, i = this.n++; P.k[i] = k; P.x[i] = x; P.y[i] = y; P.vx[i] = vx; P.vy[i] = vy; P.t[i] = P.T[i] = T; P.s0[i] = s0; P.s1[i] = s1; P.cr[i] = col[0]; P.cg[i] = col[1]; P.cb[i] = col[2]; P.a[i] = o.a ?? 1; P.add[i] = o.add ?? 0; P.drag[i] = o.drag ?? 3; P.g[i] = o.g ?? 0; P.rot[i] = o.rot ?? random() * TAU; P.vr[i] = o.vr ?? 0; P.sx[i] = o.sx ?? 1; P.end[i] = o.end ?? 0; P.z[i] = o.z ?? 0; P.vz[i] = o.vz ?? 0;
  }
  burst(k, x, y, n, v, T, s0, s1, cols, o = {}) { if (this.n > MAX * 0.7) n *= 0.4; for (let i = 0; i < n; i++) { const a = o.dir !== undefined ? o.dir + rand(-1, 1) * (o.spread ?? 0.5) : random() * TAU, q = v * rand(0.25, 1); this.p(k, x, y, cos(a) * q, sin(a) * q, T * rand(0.6, 1.1), s0 * rand(0.7, 1.25), s1, pick(cols), { ...o, rot: o.align ? a : undefined, vr: o.vr ? rand(-o.vr, o.vr) : 0, vz: o.vz ? rand(o.vz * 0.4, o.vz) : 0 }); } }
  clothes(x, y, n, v = 260) { this.burst('cloth', x, y, n, v, 0.9, 0.8, 0.75, CLOTH, { drag: 2, vr: 14, vz: 260, z: 8, end: 1 }); }
  ring(x, y, r, T, col, o = {}) { this.rings.push({ x, y, r, t: T, T, col, k: o.k || 'ring', from: o.from ?? 0.15, a: o.a ?? 1 }); }
  flare(x, y, r, T, col, light = 1) { this.flares.push({ x, y, r, t: T, T, col, light }); }
  shock(x, y, s, v = 900, T = 0.5) { this.shocks.push({ x, y, s: s * (this.o.flash ? 1 : 0.35), v, t: 0, T }); if (this.shocks.length > 8) this.shocks.shift(); }
  bump(n, x, y) { const g = this.g, d = x === undefined ? 0 : hypot(x - g.p.x, y - g.p.y); this.shake = min(1.25, this.shake + n * max(0.15, 1 - d / 900) * (1 - min(0.9, this.shake * 1.2))); }
  pan(x) { return max(-0.8, min(0.8, (x - this.cam.x) / 800)); }
  snd(k, x, v = 1) { if (!this.quiet) this.a.s(k, v, x === undefined ? 0 : this.pan(x)); }
  num(x, y, s, col, big = 1) { if (this.nums.length > 110) this.nums.shift(); this.nums.push({ x: x + rand(-10, 10), y, s: String(s), col, big, t: 0.75, vx: rand(-34, 34), vy: -120 }); }

  on(k, d) {
    const g = this.g; if (!g) return; const { x, y } = d;
    switch (k) {
      case 'fire': if (d.k === 'bowling') this.bump(0.06); if (d.k === 'fireworks' || d.k === 'marbles' || d.k === 'needles' || d.k === 'toaster') this.flare(x + cos(d.a) * 26, y + sin(d.a) * 26, 46, 0.07, [1, 0.85, 0.5]); this.snd(d.k, x); break;
      case 'hit': { if (d.dot) break; const c = d.w === 'globe' ? [[0.7, 0.95, 1]] : d.w === 'dryer' ? FIRE : d.w === 'perfume' ? [[0.6, 1, 0.4]] : [[1, 1, 0.9], [1, 0.85, 0.4]]; this.burst('streak', x, y, d.crit ? 6 : d.w === 'dryer' ? 1 : 2, d.crit ? 520 : 330, 0.2, d.crit ? 0.6 : 0.4, 0, c, { add: 1, align: 1, drag: 5, ...(d.a !== null ? { dir: d.a, spread: 0.9 } : {}) }); if (d.crit) this.flare(x, y, 60, 0.09, [1, 0.9, 0.5]); this.snd(d.crit ? 'crit' : d.k === 'case' ? 'knock' : 'hit', x); break; }
      case 'num': if (d.n >= 0.5) this.num(d.x, d.y, this.short(d.n), d.crit ? [1, 0.83, 0.2] : [1, 1, 1], d.crit ? 1.35 : min(1.2, 0.72 + d.n / 400)); break;
      case 'die': {
        if (d.boss) { this.clothes(x, y, 90, 620); for (let i = 0; i < 14; i++) setTimeout(() => this.g === g && this.bang(x + rand(-90, 90), y + rand(-90, 90), rand(70, 130)), i * 80); this.shock(x, y, 0.09, 1100, 0.9); this.shake = 1.25; this.stop = 0.22; this.slow = 1.1; this.white(0.75); this.burst('star', x, y, 40, 700, 1.4, 1, 0, PARTY, { add: 1, vr: 8 }); this.snd('bossdie'); break; }
        if (d.k === 'case') { this.clothes(x, y, 16, 420); this.burst('star', x, y, 7, 300, 0.6, 0.6, 0, [[1, 0.9, 0.4]], { add: 1, vr: 9 }); this.ring(x, y, 70, 0.28, [1, 0.9, 0.5]); this.bump(0.14, x, y); this.snd('unzip', x); break; }
        const s = d.r / 20; this.burst('puff', x, y, 4, 120, 0.42, 0.5 * s, 0.9 * s, [[0.85, 0.82, 0.9]], { a: 0.55, drag: 4 }); this.clothes(x, y, d.quiet ? 1 : d.elite ? 16 : random() < 0.5 ? 2 : 1); this.burst('dot', x, y, 3 * s, 300, 0.4, 0.22, 0.05, [[1, 0.35, 0.5], [1, 0.8, 0.3]], { drag: 3 }); this.ring(x, y, 34 * s, 0.18, [1, 1, 1], { a: 0.7 });
        if (!d.quiet && (d.elite || d.k === 'golden')) { this.bang(x, y, 90); this.stop = max(this.stop, 0.06); this.burst('star', x, y, 16, 460, 0.9, 0.8, 0, PARTY, { add: 1, vr: 8 }); } if (!d.quiet) this.snd('die', x); break;
      }
      case 'boom': if (d.k === 'stamp') { this.stamps.push({ k: 'stamp', x, y, s: 1, rot: rand(-0.3, 0.3), c: [0.9, 0.12, 0.2], a: 0.85 }); this.ring(x, y, d.r * 1.2, 0.25, [1, 0.3, 0.4]); this.bump(0.3, x, y); this.snd('stamp', x); break; } this.bang(x, y, d.r, d.small, d.foe); if (d.k === 'bag') this.clothes(x, y, 8, 360); if (d.c) this.burst('star', x, y, 12, 420, 0.7, 0.55, 0, [pick(PARTY)], { add: 1, vr: 9, drag: 2.4 }); break;
      case 'zap': this.bolts.push({ pts: d.pts, t: 0.15, T: 0.15, seed: random() * 99 }); for (const [a, b] of d.pts) this.flare(a, b, 70, 0.12, [0.5, 0.85, 1]); this.snd('zap', d.pts[0][0], d.own ? 1 : 0.5); break;
      case 'nova': this.ring(x, y, d.r, 0.4, [0.7, 0.95, 1]); this.ring(x, y, d.r * 0.8, 0.5, [1, 1, 1], { k: 'thin' }); this.burst('flake', x, y, 46, d.r * 3.4, 0.9, 0.7, 0.2, [[0.8, 0.96, 1], [1, 1, 1]], { vr: 5, drag: 3.4 }); this.burst('puff', x, y, 14, d.r * 2.4, 0.7, 0.9, 2, [[0.75, 0.92, 1]], { a: 0.4, drag: 3 }); this.flare(x, y, d.r * 1.5, 0.3, [0.5, 0.8, 1]); this.shock(x, y, 0.022, d.r * 2.4, 0.4); break;
      case 'shatter': this.burst('flake', x, y, 10, 420, 0.5, 0.6, 0, [[0.8, 0.96, 1]], { add: 1, vr: 9 }); this.ring(x, y, 60, 0.2, [0.6, 0.9, 1]); this.snd('shatter', x); break;
      case 'swing': this.swings.push({ a: d.a, r: d.r, t: 0.2, T: 0.2 }); this.burst('streak', x + cos(d.a) * d.r * 0.6, y + sin(d.a) * d.r * 0.6, 12, 700, 0.22, 0.8, 0, [[1, 1, 1], [0.8, 1, 0.9]], { add: 1, align: 1, dir: d.a, spread: 1.2 }); this.bump(0.12); break;
      case 'ring': for (let i = 0; i < 3; i++) this.ring(x, y, 620, 0.55 + i * 0.13, [1, 0.45 + i * 0.2, 0.4], { k: 'thin' }); this.shock(x, y, 0.05, 1200, 0.6); this.bump(0.35); this.fringe = max(this.fringe, 0.012); break;
      case 'bounce': this.p('dot', x, y, 0, 0, 0.12, 0.3, 0.5, [1, 1, 1], { a: 0.7, add: 1 }); this.snd('tick', x, 0.5); break;
      case 'block': this.burst('streak', x, y, 5, 360, 0.22, 0.4, 0, [[1, 0.5, 0.75], [1, 1, 1]], { add: 1, align: 1 }); this.snd('block', x); break;
      case 'quack': this.snd('quack', x); break; case 'scratch': for (const o of [-9, 0, 9]) this.p('streak', x + o, y + o * 0.4, 0, 0, 0.16, 1.1, 0.7, [1, 1, 1], { rot: -0.9, add: 0.6 }); this.snd('cat', x); break;
      case 'strike': this.word(x, y, 'strike'); this.bang(x, y, 100, 1); this.snd('strike'); break;
      case 'slip': this.snd('slip', x); break;
      case 'surprise': this.burst('star', x, y, 8, 260, 0.4, 0.5, 0, PARTY, { add: 1, vr: 9 }); break;
      case 'dash': for (let i = 0; i < 14; i++) this.p('puff', x + rand(-10, 10), y + 14, -cos(d.a) * rand(60, 340) + rand(-50, 50), -sin(d.a) * rand(60, 340) + rand(-40, 40), 0.45, 0.35, 0.95, [1, 1, 1], { a: 0.5, drag: 4 }); for (let i = 0; i < 7; i++) this.p('streak', x + rand(-18, 18), y + rand(-24, 20), cos(d.a) * rand(500, 900), sin(d.a) * rand(500, 900), 0.24, 1.3, 0.2, [1, 0.85, 0.5], { add: 1, rot: d.a, drag: 3 }); this.ring(x, y + 8, 46, 0.2, [1, 0.9, 0.6], { k: 'thin' }); this.snd('dash'); break;
      case 'dashfire': this.burst('glow', x, y, 12, 260, 0.4, 0.5, 0.05, FIRE, { add: 1, g: -260, drag: 4 }); this.flare(x, y, 110, 0.2, FIRE[1]); this.snd('dashfire'); break;
      case 'dashzap': for (const [a, b] of d.pts) { this.bolts.push({ pts: [[x, y], [a, b]], t: 0.2, T: 0.2 }); this.flare(a, b, 60, 0.14, [0.5, 0.85, 1]); } this.ring(x, y, d.r, 0.28, [0.5, 0.85, 1], { k: 'thin' }); this.burst('streak', x, y, 14, 620, 0.25, 0.7, 0, [[0.6, 0.9, 1], [1, 1, 1]], { add: 1, align: 1 }); this.flare(x, y, d.r, 0.2, [0.4, 0.75, 1], 1.4); this.bump(0.16); this.snd('dashzap'); break;
      case 'elbow': if (!d.n) { this.burst('puff', x, y, 2, 130, 0.25, 0.3, 0.6, [[1, 1, 1]], { a: 0.5 }); this.snd('knock', x, 0.5); break; } this.burst('star', x, y, 5 + d.n * 2, 420, 0.4, 0.7, 0, [[1, 0.95, 0.7], [1, 0.6, 0.25]], { add: 1, vr: 10, dir: d.a, spread: 0.9 }); this.ring(x, y, d.r * 2.2, 0.2, [1, 0.8, 0.5]); this.bump(0.1 + d.n * 0.03); this.stop = max(this.stop, 0.025); this.snd('elbow', x); break;
      case 'popper': this.burst('cloth', x, y, 34, 560, 1, 0.55, 0.45, PARTY, { drag: 2.2, vr: 16, vz: 300, z: 10 }); this.burst('star', x, y, 22, 620, 0.8, 0.8, 0, PARTY, { add: 1, vr: 9 }); this.ring(x, y, d.r * 1.2, 0.35, pick(PARTY)); this.snd('popper'); break;
      case 'dashice': this.ring(x, y, d.r, 0.35, [0.6, 0.92, 1]); this.burst('flake', x, y, 24, d.r * 3.4, 0.7, 0.6, 0.15, [[0.8, 0.96, 1], [1, 1, 1]], { vr: 6, drag: 3.6 }); this.burst('puff', x, y, 8, d.r * 2, 0.5, 0.7, 1.4, [[0.75, 0.92, 1]], { a: 0.4, drag: 3.4 }); this.flare(x, y, d.r, 0.2, [0.5, 0.85, 1]); this.snd('dashice'); break;
      case 'decoy': this.burst('puff', x, y, 8, 170, 0.35, 0.5, 1, [[0.85, 0.7, 0.45]], { a: 0.6 }); this.snd('decoy'); break;
      case 'decoyPop': this.burst('cloth', x, y, 26, 480, 1, 1, 0.8, [[0.85, 0.65, 0.36], [0.72, 0.52, 0.28], [1, 0.95, 0.84]], { drag: 2, vr: 13, vz: 280, z: 10, end: 1 }); this.shock(x, y, 0.035, 900, 0.4); this.snd('decoyPop', x); break;
      case 'bubble': this.ring(x, y, d.r, 0.2, [0.7, 0.95, 1], { k: 'thin' }); this.burst('dot', x, y, 5, 170, 0.28, 0.2, 0, [[0.8, 0.96, 1], [1, 1, 1]], { drag: 3 }); this.snd('bubble', x); break;
      case 'mile': this.p('star', x, y, 0, -40, 0.22, 0.4, 0, [0.4, 0.9, 1], { add: 1, vr: 7 }); this.snd('coin'); break;
      case 'level': for (let i = 0; i < 3; i++) this.ring(x, y, 150 + i * 80, 0.4 + i * 0.12, [0.35, 0.9, 1]); this.burst('star', x, y, 34, 520, 0.9, 0.9, 0, [[0.4, 0.9, 1], [1, 1, 1], [1, 0.85, 0.3]], { add: 1, vr: 8 }); this.flare(x, y, 260, 0.35, [0.4, 0.9, 1]); this.snd('levelup'); break;
      case 'take': { const c = [RC[d.it.rar || 0]]; if (d.it.u || d.it.y) { this.ring(x, y, 64, 0.3, c[0]); this.burst('star', x, y - 8, 7 + 4 * (d.it.rar || 0), 150, 0.7, 0.45, 0, c, { add: 1, vr: 6, g: -220 }); this.flare(x, y, 90, 0.2, c[0]); this.snd('tune'); break; } this.ring(x, y, 85, 0.35, c[0]); this.burst('star', x, y, 14 + 8 * (d.it.rar || 0), 320, 0.7, 0.6, 0, c, { add: 1, vr: 8 }); this.flare(x, y, 150, 0.25, c[0]); this.snd(d.up ? 'levelup' : 'pickup' + min(3, d.it.rar || 0)); break; }
      case 'power': { const c = PC[d.k]; this.ring(x, y, 260, 0.5, c); this.ring(x, y, 180, 0.4, [1, 1, 1], { k: 'thin' }); this.burst('star', x, y, 40, 640, 0.9, 0.9, 0, [c, [1, 1, 1]], { add: 1, vr: 8 }); this.shock(x, y, 0.05, 1000, 0.55); this.flare(x, y, 320, 0.4, c, 2); this.bump(0.3); this.snd('power'); break; }
      case 'powerEnd': this.snd('powerend'); break;
      case 'alarm': this.shock(x, y, 0.11, 1500, 0.8); this.white(0.6); this.shake = 1; this.ring(x, y, 900, 0.6, [1, 0.3, 0.25]); this.ring(x, y, 700, 0.75, [1, 0.8, 0.6]); this.snd('alarm'); break;
      case 'heal': if (d.n > 4) { this.burst('star', x, y, 14, 200, 0.8, 0.5, 0, [[0.5, 1, 0.6]], { add: 1, g: -160 }); this.num(x, y - 40, Math.round(d.n), [0.5, 1, 0.55], 1.2); } break; case 'nom': this.snd('nom'); break;
      case 'hurt': if (d.d > 80) { this.shock(x, y, 0.12, 1200, 0.8); this.white(0.8); this.bang(x, y, 130); this.clothes(x, y, 40, 700); this.shake = 1.25; this.stop = 0.2; } this.hurt = min(1, 0.6 + d.d / 60); this.bump(0.55); this.stop = max(this.stop, 0.07); this.fringe = max(this.fringe, 0.012); this.burst('dot', x, y, 14, 380, 0.5, 0.3, 0, [[1, 0.2, 0.3]], { drag: 3 }); this.num(x, y - 36, Math.round(d.d), [1, 0.3, 0.35], 1.3); this.snd('hurt'); break;
      case 'revive': this.white(0.8); this.shock(x, y, 0.1, 1300, 0.8); this.ring(x, y, 420, 0.6, [1, 0.9, 0.5]); this.snd('power'); break;
      case 'dead': this.slow = 1.6; this.stop = 0.3; this.shake = 1.2; this.clothes(x, y, 60, 560); this.shock(x, y, 0.1, 900, 0.9); this.bang(x, y, 120); this.snd('dead'); break;
      case 'spawn': this.burst('puff', x, y, d.big ? 30 : 3, d.big ? 420 : 90, 0.4, d.big ? 1.6 : 0.5, 1, [[0.8, 0.76, 0.95]], { a: 0.5 }); if (d.big) { this.shock(x, y, 0.09, 1100, 0.9); this.shake = 1; this.snd('slam'); } if (d.elite) this.snd('elite', x); break;
      case 'charge': this.snd('charge', x); break; case 'spit': this.snd('spit', x); this.burst('puff', x, y, 4, 160, 0.25, 0.4, 0.8, [[1, 0.6, 0.8]], { a: 0.5 }); break;
      case 'slam': this.ring(x, y, d.r * 1.5, 0.35, [1, 0.8, 0.6]); this.burst('puff', x, y, 22, 520, 0.6, 0.9, 1.7, [[0.8, 0.76, 0.8]], { a: 0.5, drag: 3 }); this.shock(x, y, 0.07, 1000, 0.5); this.bump(0.7, x, y); this.snd('slam', x); break;
      case 'strip': { const v = d.h > d.w, n = Math.ceil((v ? d.h : d.w) / 120); for (let i = 0; i < n; i++) { const a = v ? d.x : (i + 0.5) * 120, b = v ? (i + 0.5) * 120 : d.y; this.flare(a, b, 100, 0.18, [1, 0.45, 0.7], 0.6); this.p('streak', a, b, 0, 0, 0.2, 2.2, 1.2, [1, 0.7, 0.85], { rot: v ? PI / 2 : 0, add: 1 }); } this.bump(0.06); break; }
      case 'note': this.snd('key' + d.n); break; case 'flip': this.snd('flap', x, 2); this.snd('charge', x); break;
      case 'confiscate': case 'returned': this.ring(x, y, 200, 0.4, [0.4, 0.6, 1]); this.white(0.3); this.snd(k === 'returned' ? 'pickup3' : 'confiscate'); break;
      case 'jet': this.snd('jet'); this.shake = 1; break; case 'escaped': this.burst('star', x, y, 20, 400, 0.6, 0.6, 0, [[1, 0.9, 0.4]], { add: 1 }); this.snd('nope'); break;
      case 'event': this.snd('chime'); if (d.k === 'blackout') this.snd('poweroff'); break; case 'eventEnd': break;
      case 'wave': this.bump(0.2); this.snd('chime'); break;
      case 'bossCall': this.bump(0.4); this.snd('elite'); this.snd('chime'); break;
      case 'tick': this.snd('tock'); break; case 'nope': this.snd('nope'); break;
      case 'tier': this.snd('tier' + d.i); this.fringe = max(this.fringe, 0.014); this.punch = 0.05; break;
      case 'combo': this.white(0.25); this.shock(g.p.x, g.p.y, 0.06, 1000, 0.6); this.burst('star', g.p.x, g.p.y, 50, 620, 1.1, 1, 0, PARTY, { add: 1, vr: 8 }); this.snd('synergy'); break;
      case 'clear': this.white(0.35); this.shock(g.p.x, g.p.y, 0.07, 1300, 0.9); this.snd('clear'); break;
    }
  }
  short(n) { return n >= 9950 ? Math.round(n / 1000) + 'K' : String(Math.max(1, Math.round(n))); }
  word() { this.punch = 0.05; }
  white(a) { if (this.o.flash) this.flash = [1, 0.98, 0.92, max(this.flash[3], a * 0.6)]; }
  bang(x, y, r, small, foe) {
    const k = r / 80, c = foe ? [[1, 0.5, 0.75], [1, 0.3, 0.5], [0.8, 0.2, 0.5]] : FIRE; this.flare(x, y, r * 2, small ? 0.12 : 0.2, c[0], small ? 0.7 : 1.4); this.ring(x, y, r * 1.12, small ? 0.2 : 0.3, c[0]);
    this.burst('glow', x, y, small ? 3 : 6 * min(2, k), r * 3, 0.3, 0.5 * k, 0.15, c, { add: 1, drag: 5 }); this.burst('puff', x, y, small ? 2 : 7, r * 2, 0.65, 0.6 * k, 1.3 * k, [[0.32, 0.28, 0.38], [0.45, 0.38, 0.45]], { a: 0.6, drag: 4 }); this.burst('streak', x, y, small ? 4 : 11, r * 8, 0.3, 0.75, 0, c, { add: 1, align: 1, drag: 4 });
    if (!small) { this.stamps.push({ k: 'glow', x, y, s: r / 58, rot: 0, c: [0.07, 0.05, 0.12], a: 0.34 }); this.shock(x, y, min(0.06, 0.018 * k), r * 7, 0.35); this.bump(0.13 * min(2.4, k), x, y); } this.snd(small ? 'pop' : 'boom', x, min(1, 0.45 + k * 0.4));
  }

  update(dt, real) {
    this.t += dt; const P = this.P;
    for (let i = 0; i < this.n; i++) {
      if ((P.t[i] -= dt) <= 0) { if (P.end[i] === 1) this.stamps.push({ k: 'cloth', x: P.x[i], y: P.y[i], s: P.s1[i], rot: P.rot[i], c: [P.cr[i] * 0.6, P.cg[i] * 0.6, P.cb[i] * 0.6], a: 0.38 }); const j = --this.n; for (const q in P) P[q][i] = P[q][j]; i--; continue; }
      const f = 1 - min(1, P.drag[i] * dt); P.vx[i] *= f; P.vy[i] = P.vy[i] * f + P.g[i] * dt; P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.rot[i] += P.vr[i] * dt; if (P.vz[i] || P.z[i]) { P.vz[i] -= 700 * dt; P.z[i] += P.vz[i] * dt; if (P.z[i] < 0) { P.z[i] = 0; P.vz[i] = 0; P.vr[i] *= 0.3; P.vx[i] *= 0.4; P.vy[i] *= 0.4; } }
    }
    const age = (l) => { for (const o of l) o.t -= dt; return l.filter((o) => o.t > 0); }; this.bolts = age(this.bolts); this.rings = age(this.rings); this.swings = age(this.swings); this.flares = age(this.flares);
    for (const n of this.nums) { n.t -= dt; n.x += n.vx * dt; n.y += n.vy * dt; n.vy += 230 * dt; } this.nums = this.nums.filter((n) => n.t > 0);
    for (const s of this.shocks) s.t += real; this.shocks = this.shocks.filter((s) => s.t < s.T);
    this.shake = max(0, this.shake - real * 2.4); this.flash[3] = max(0, this.flash[3] - real * 2.2); this.hurt = max(0, this.hurt - real * 1.7); this.fringe = max(0, this.fringe - real * 0.03); this.punch = max(0, this.punch - real * 0.16); this.slow = max(0, this.slow - real); this.stop = max(0, this.stop - real);
  }

  draw(g, real, aim) {
    const r = this.r, W = r.canvas.width, H = r.canvas.height, o = this.o, t = this.t, p = g.p, giant = p.pow.giant > 0 ? 2.05 : 1; this.gs = (this.gs || 1) + (giant - (this.gs || 1)) * min(1, real * 10);
    const base = max(H / 760, W / 1560), zoom = base * (1 + this.punch + (this.zoomIn || 0)), hw = W / 2 / zoom, hh = H / 2 / zoom, lead = aim ? 0.16 : 0;
    const wx = p.x + ((aim?.x ?? p.x) - p.x) * lead, wy = p.y + ((aim?.y ?? p.y) - p.y) * lead, k = 1 - Math.exp(-real * 9), cl = (v, h, S, m) => (S + m * 2 < h * 2 ? S / 2 : min(max(v, h - m), S - h + m)); this.cam.x += (wx - this.cam.x) * k; this.cam.y += (wy - this.cam.y) * k; const cx0 = cl(this.cam.x, hw, g.W, 130), cy0 = cl(this.cam.y, hh, g.H, 115), q = this.shake ** 2 * 26 * o.shake;
    const cx = cx0 + sin(t * 91) * q, cy = cy0 + cos(t * 77) * q, rot = (sin(t * 63) * this.shake ** 2 * 0.022 + sin(g.tiltA) * g.tilt * 0.075) * o.shake; this.eye = { x: cx, y: cy, zoom, rot, W, H };
    if (this.stamps.length) { const l = this.stamps.splice(0); r.view(0, 0, 1, 0, 2, 2); r.stamp(() => { for (const s of l) r.spr(s.k, s.x, s.y, s.s, s.s, s.rot, s.a, 0, ...s.c); }, g.W, g.H); }
    r.begin(...[[0.05, 0.1, 0.13], [0.07, 0.08, 0.12], [0.11, 0.06, 0.08], [0.06, 0.03, 0.09], [0.03, 0.05, 0.1]][g.zone]); r.view(cx, cy, zoom, rot, W, H); r.drawFloor(g.W, g.H);
    const seen = (x, y, R = 90) => abs(x - cx) < hw + R + 40 && abs(y - cy) < hh + R + 40;
    // belts
    for (const b of g.belts) { const v = b.vy ? 1 : 0, L = v ? b.h : b.w, dir = Math.sign(b.vx || b.vy), off = ((g.beltAt || 0) * dir) % 38, fast = g.beltK > 2; for (let i = 0; i < L / 38 + 1; i++) { const u = ((i * 38 + off + 76) % (L + 38)) - 19, x = v ? b.x + b.w / 2 : b.x + u, y = v ? b.y + u : b.y + b.h / 2; if (!seen(x, y) || u < 32 || u > L - 32) continue; r.spr('slat', x, y, 0.92, 1, v ? 0 : PI / 2, 0.55, 0, 0.42, 0.45, 0.58); if (i % 4 === 0) r.spr('chev', x, y, 0.7, 0.7, atan2(b.vy, b.vx) + PI / 2, fast ? 0.95 : 0.4, 0, 1, fast ? 0.35 : 0.81, 0.23); } }
    if (g.phase === 'fight' || g.phase === 'clear') g.beltAt = (g.beltAt || 0) + 95 * g.beltK * real;
    // zones on the floor
    for (const z of g.zones) { const f = min(1, z.t * 2, (z.T - z.t) * 5); if (z.k === 'gas') for (let i = 0; i < 4; i++) { const a = i * 1.6 + z.x + t * 0.7; r.put('puff', z.x + cos(a) * z.r * 0.4, z.y + sin(a) * z.r * 0.35, z.r * 1.7, z.r * 1.7, a, 0.55, 0.95, 0.35, 0.34 * f, 0.25); } else if (z.k === 'peel') r.spr('peel', z.x, z.y); else if (z.k === 'hole') { for (let i = 0; i < 5; i++) { const s = z.r * 2.1 * (1 - ((t * 0.9 + i / 5) % 1)); r.put('thin', z.x, z.y, s, s, 0, 0.7, 0.5, 1, 0.7 * f * (1 - s / (z.r * 2.2)), 1); } r.put('glow', z.x, z.y, z.r * 2.2, z.r * 2.2, 0, 0.45, 0.2, 0.9, 0.6 * f, 1); r.put('dot', z.x, z.y, 66 * f, 66 * f, 0, 0.02, 0, 0.08, 1); r.put('ring', z.x, z.y, 82 * f, 82 * f, 0, 0.85, 0.7, 1, 1, 1); if (random() < 0.7) { const a = random() * TAU; this.p('streak', z.x + cos(a) * z.r, z.y + sin(a) * z.r, -cos(a) * 420, -sin(a) * 420, 0.35, 0.5, 0.2, [0.8, 0.6, 1], { add: 1, rot: a + PI, drag: 0 }); } } }
    // puddles you skid on, and clouds you should not breathe. A cloud is only an outline until it can hurt you
    for (const z of g.pools) {
      const f = min(1, z.t * 2, (z.T - z.t) * 5); if (z.k === 'wet') { r.put('dot', z.x, z.y, z.r * 2.2, z.r * 1.7, 0, 0.35, 0.72, 0.95, 0.4 * f); r.put('ring', z.x, z.y, z.r * 2.2, z.r * 1.7, 0, 0.8, 0.95, 1, 0.55 * f); r.put('dot', z.x - z.r * 0.3, z.y - z.r * 0.25, z.r * 0.6, z.r * 0.2, -0.3, 1, 1, 1, 0.5 * f); continue; }
      const on = z.arm <= 0; r.put('ring', z.x, z.y, z.r * 2.2, z.r * 2.2, 0, 1, 0.2, 0.55, (on ? 0.75 : 0.95) * f); if (!on) { r.put('dot', z.x, z.y, z.r * 2.1 * (1 - z.arm / 0.8), z.r * 2.1 * (1 - z.arm / 0.8), 0, 1, 0.15, 0.5, 0.2); continue; }
      r.put('dot', z.x, z.y, z.r * 2.1, z.r * 2.1, 0, 1, 0.12, 0.5, 0.18 * f); for (let i = 0; i < 5; i++) { const a = i * 1.26 + z.x + t * 0.6; r.put('puff', z.x + cos(a) * z.r * 0.45, z.y + sin(a) * z.r * 0.4, z.r * 1.5, z.r * 1.5, a, 1, 0.35, 0.75, 0.42 * f, 0.2); }
    }
    // wind: streaks that show which way you are being pushed
    { const w = g.wind0 || (g.wind0 = { x: 0, y: 0 }), v = hypot(w.x, w.y); if (v > 25 && g.phase === 'fight') for (let i = 0; i < 2; i++) this.p('streak', cx + rand(-hw, hw), cy + rand(-hh, hh), w.x * 3.4, w.y * 3.4, 0.5, 1.5, 0.6, [0.85, 0.95, 1], { rot: atan2(w.y, w.x), drag: 0, a: 0.5 * min(1, v / 120), add: 0.5 }); }
    // the burning trail behind a dash
    for (const f of g.dashState?.fires || []) { if (!seen(f.x, f.y)) continue; const a = min(1, f.t * 2.5), q = f.r * (2.7 + 0.35 * sin(t * 19 + f.x)); r.put('dot', f.x, f.y, f.r * 1.9, f.r * 1.3, 0, 0.12, 0.03, 0.05, 0.4 * a); r.put('glow', f.x, f.y, q, q * 0.8, 0, ...FIRE[2], 0.6 * a, 1); r.put('glow', f.x + sin(t * 13 + f.y) * 4, f.y - 8, q * 0.5, q * 0.7, 0, ...FIRE[0], 0.55 * a, 1); if (random() < 0.12) this.p('glow', f.x + rand(-1, 1) * f.r * 0.6, f.y, rand(-15, 15), rand(-130, -60), 0.45, 0.24, 0.03, pick(FIRE), { add: 1 }); }
    // warnings
    for (const h of g.haz) { const f = 1 - max(0, h.t) / h.T; if (h.k === 'plane') { if (!h.live) { const on = sin(t * 16) > 0 ? 0.42 : 0.24; r.put('px', g.W / 2, h.y, g.W, 190, 0, 1, 0.81, 0.23, on * 0.55); for (const s of [-1, 1]) r.put('px', g.W / 2, h.y + s * 95, g.W, 7, 0, 1, 0.81, 0.23, 0.95); const n = Math.round(g.W / 140); for (let i = 0; i < n; i++) r.spr('chev', ((i + ((t * 1.4) % 1) * h.dir + n) % n) * (g.W / n), h.y, 1.6, 1.6, (h.dir * PI) / 2, 0.8, 0, 1, 0.81, 0.23); } continue; } if (h.k === 'strip') { const on = f > 0.75 && sin(t * 40) > 0 ? 0.2 : 0; r.put('px', h.x, h.y, h.w, h.h, 0, 1, 0.12, 0.4, 0.14 + 0.3 * f + on); const v = h.h > h.w; for (const s of [-1, 1]) r.put('px', h.x + (v ? (s * h.w) / 2 : 0), h.y + (v ? 0 : (s * h.h) / 2), v ? 5 : h.w, v ? h.h : 5, 0, 1, 0.3, 0.5, 0.8); continue; } r.put('dot', h.x, h.y, h.r * 2.2, h.r * 2.2, 0, 1, 0.12, 0.4, 0.17); r.put('dot', h.x, h.y, h.r * 2.2 * f, h.r * 2.2 * f, 0, 1, 0.12, 0.4, 0.28); r.put('ring', h.x, h.y, h.r * 2.26, h.r * 2.26, 0, 1, 0.2, 0.45, 0.95); }
    for (const q of g.marks) { const f = max(0, 1 - q.t / q.T), s = q.big ? 4 : q.elite ? 1.5 : 1; r.put('ring', q.x, q.y, 66 * s * (1.4 - f * 0.6), 60 * s * (1.4 - f * 0.6), 0, 1, 0.25, 0.45, 0.35 + f * 0.6); r.put('dot', q.x, q.y, 40 * s * f, 36 * s * f, 0, 0.08, 0.02, 0.14, 0.8); }
    for (const y of g.rays) { const L = y.L, x0 = y.e.x + cos(y.a) * L / 2, y0 = y.e.y + sin(y.a) * L / 2; if (y.warn > 0) r.put('px', x0, y0, L, 3 + sin(t * 40), y.a, 1, 0.2, 0.4, 0.75); else { r.put('px', x0, y0, L, y.w * 2.6, y.a, 1, 0.1, 0.35, 0.3, 1); r.put('px', x0, y0, L, y.w * 1.5, y.a, 1, 0.25, 0.5, 0.8, 0.8); r.put('px', x0, y0, L, y.w * 0.6, y.a, 1, 0.95, 1, 1, 1); } }
    // loot
    for (const c of g.drops) { if (!seen(c.x, c.y)) continue; const b = sin(t * 5 + c.id) * 3; if (c.k === 'mile') { r.spr(c.v > 1 ? 'miles' : 'mile', c.x, c.y + b * 0.5, 0.92); continue; } r.spr('shadow', c.x, c.y + 20, 0.7); if (c.k === 'heal') { const q = 1 + 0.08 * sin(t * 6 + c.id); r.put('glow', c.x, c.y, 120, 120, 0, 0.1, 0.8, 0.25, 0.4, 1); r.spr('plus', c.x, c.y + b, q); } else if (c.k === 'power') { const C = PC[c.p]; r.put('glow', c.x, c.y, 170, 170, 0, ...C, 0.7, 1); r.put('dot', c.x, c.y + b, 56, 56, 0, ...C, 1); r.put('ring', c.x, c.y + b, 66 + sin(t * 8) * 5, 66 + sin(t * 8) * 5, 0, 1, 1, 1, 0.9); r.spr('p_' + c.p, c.x, c.y + b, 0.85); } }
    this.parts(0);
    // everyone, back to front
    const list = []; for (const e of g.enemies) if (seen(e.x, e.y, 160)) list.push([e.y + (e.air ? 400 : 0), 0, e]); for (const q of g.pillars) if (seen(q.x, q.y, 160)) list.push([q.y + q.r * 0.6, 1, q]); for (const m of g.minions) list.push([m.y, 2, m]); if (g.phase !== 'dead') list.push([p.y, 3, p]); if (g.decoy) list.push([g.decoy.y, 4, g.decoy]); list.sort((a, b) => a[0] - b[0]);
    for (const [, k, e] of list) if (k === 0) this.enemy(e, t); else if (k === 1) { const s = e.r / 46; r.put('shadow', e.x + 14, e.y + 18, e.r * 3.6, e.r * 1.9, 0); r.spr('pillar', e.x, e.y - 34 * s, s); } else if (k === 2) this.minion(e, t); else if (k === 4) this.cutout(e, t); else this.porter(g, t);
    // your shots
    for (const s of this.swings) { const f = s.t / s.T; r.put('swing', p.x, p.y, s.r * 2.1, s.r * 2.1, s.a + (0.5 - f) * 0.7, 0.9, 1, 0.95, f * 0.9, 0.7); }
    for (const b of g.beams) { const C = PARTY[b.i % 6], x = b.x + cos(b.a) * b.L / 2, y = b.y + sin(b.a) * b.L / 2; r.put('px', x, y, b.L, 15, b.a, ...C, 0.22, 1); r.put('px', x, y, b.L, 6, b.a, ...C, 0.85, 1); r.put('px', x, y, b.L, 2, b.a, 1, 1, 1, 0.9, 1); r.put('glow', b.x + cos(b.a) * b.L, b.y + sin(b.a) * b.L, 46, 46, 0, ...C, 0.9, 1); }
    for (const b of g.shots) this.shot(b, t);
    for (const w of p.weapons) if (w.w === 'umbrella' && w.pos && !w.held) for (const [x, y, a, R] of w.pos) { r.put('shadow', x, y + 24, R * 2, R, 0, 1, 1, 1, 0.6); r.spr('i_umbrella', x, y, R / 21, R / 21, a + PI / 2 + t * 7); }
    for (const l of g.lobs) { r.put('shadow', l.x, l.y, 40, 22, 0); r.spr(l.k === 'hole' ? 'i_vacuum' : 'i_hairspray', l.x, l.y - l.z, 0.8, 0.8, t * 14); r.put('ring', l.tx, l.ty, l.r * 2, l.r * 2, 0, 1, 1, 1, 0.22); }
    for (const b of this.bolts) this.bolt(b);
    for (const s of this.rings) { const f = 1 - s.t / s.T, e = 1 - (1 - f) ** 3, R = s.r * 2.26 * (s.from + (1 - s.from) * e); r.put(s.k, s.x, s.y, R, R, 0, ...s.col, (1 - f) * s.a, 1); }
    const glare = (this.glare = 1 / (1 + max(0, this.flares.length - 4) * 0.12 + max(0, (this.hot || 0) - 24) * 0.02)); // many blasts at once share the brightness
    for (const f of this.flares) { const k = (f.t / f.T) * glare; r.put('glow', f.x, f.y, f.r * 2 * (0.7 + 0.3 * k), f.r * 2 * (0.7 + 0.3 * k), 0, ...f.col, k * 0.62, 1); }
    this.parts(1);
    for (const h of g.haz) { if (h.k === 'claw') { const z = max(0, h.t / h.T); r.spr('clawdrop', h.x, h.y - 46 - (z > 0.35 ? 210 + (z - 0.35) * 260 : z * 600), 1.15); } if (h.k === 'cargo' || h.k === 'snack') { const z = max(0, h.t / h.T); r.spr(h.k === 'cargo' ? 'casefall' : 'can', h.x, h.y - 10 - (h.k === 'cargo' ? sin(z * PI) * 40 : z * 560), h.k === 'cargo' ? 1.15 : 2, h.k === 'cargo' ? 1.15 : 2, z * 7); } if (h.k === 'bag') { const z = max(0, h.t / h.T); if (h.t < h.T) r.spr('casefall', h.x, h.y - z * 620, 1.5, 1.5, z * 9); } if (h.k === 'plane' && h.live && h.px !== undefined) { r.put('shadow', h.px + 26, h.y + 40, 700, 420, 0, 1, 1, 1, 0.7); r.spr('jet', h.px, h.y, h.dir, 1); for (const s of [-1, 1]) { r.put('glow', h.px - h.dir * 90, h.y + s * 112, 200, 80, 0, 1, 0.6, 0.2, 1, 1); for (let i = 0; i < 2; i++) this.p('puff', h.px - h.dir * 120, h.y + s * 112 + rand(-10, 10), -h.dir * 300, rand(-50, 50), 0.7, 0.8, 2.4, [0.9, 0.9, 1], { a: 0.5 }); } } }
    if (g.phase !== 'dead') this.porter(g, t, true); // never lose yourself in your own explosions
    // their shots go on top of everything so you can always read them
    for (const b of g.bad) { if (!seen(b.x, b.y, 30)) continue; const a = atan2(b.vy, b.vx); r.put('glow', b.x, b.y, 58, 58, 0, 1, 0.12, 0.5, 0.75, 1); if (b.k === 'sock' || b.k === 'can') r.spr(b.k, b.x, b.y, 0.95, 0.95, t * 9); else if (b.k === 'snow') r.spr('snowball', b.x, b.y, b.r / 10, b.r / 10, t * 5); else if (b.k === 'note' || b.k === 'fluff') r.spr(b.k, b.x, b.y, 1, 1, sin(t * 6 + b.y * 0.02) * 0.3); else r.spr(b.k, b.x, b.y, 0.95, 0.95, a); }
    // which way to a boss, or a golden suitcase, that is off the screen
    for (const e of g.enemies) if ((e.boss || e.k === 'golden') && !seen(e.x, e.y, e.r - 130)) { const a = atan2(e.y - cy, e.x - cx), c = cos(a), s = sin(a), R = min((hw - 60) / max(0.01, abs(c)), (hh - 130) / max(0.01, abs(s))), b = 1 + 0.12 * sin(t * 9), C = e.boss ? [1, 0.25, 0.55] : [1, 0.81, 0.23]; r.put('glow', cx + c * R, cy + s * R, 130, 130, 0, ...C, 0.6, 1); for (const o of [0, 20]) r.spr('chev', cx + c * (R - o), cy + s * (R - o), 1.7 * b, 1.7 * b, a + PI / 2, 1, 0, ...C); }
    for (const n of this.nums) { const s = n.big * (0.42 + 0.3 * max(0, (n.t - 0.6) / 0.15)), w = 17 * s, a = min(1, n.t * 4); for (let i = 0; i < n.s.length; i++) r.spr('n' + n.s[i], n.x + (i - (n.s.length - 1) / 2) * w, n.y, s, s, 0, a, 0, ...n.col); }
    // light
    const dark = g.ev === 'blackout' ? 1 : 0; this.dark += (dark - this.dark) * min(1, real * 5); const A = [[0.96, 0.97, 1], [0.7, 0.73, 0.86], [0.98, 0.88, 0.84], [0.62, 0.52, 0.76], [0.6, 0.68, 0.88]][g.zone].map((v, i) => v * (1 - this.dark) + [0.05, 0.05, 0.12][i] * this.dark);
    r.lights(A, () => {
      const li = (x, y, R, c, a) => r.put('glow', x, y, R * 2, R * 2, 0, c[0], c[1], c[2], a, 1); li(p.x, p.y, 330, [1, 0.93, 0.8], 0.1 + 0.5 * this.dark); if (this.dark > 0.2) li(p.x + cos(p.aim) * 170, p.y + sin(p.aim) * 170, 230, [1, 0.95, 0.8], 0.5 * this.dark);
      for (const f of this.flares) li(f.x, f.y, f.r * 2, f.col, 0.55 * f.light * (f.t / f.T) * this.glare); for (const b of g.bad) if (seen(b.x, b.y, 60)) li(b.x, b.y, 60, [1, 0.3, 0.6], 0.4); let n = 0; for (const b of g.shots) if (n++ < 120) li(b.x, b.y, b.k === 'flame' ? 110 : 60, b.k === 'flame' ? [1, 0.55, 0.2] : [1, 0.9, 0.7], b.k === 'flame' ? 0.13 : 0.2);
      for (const c of g.drops) if (c.k !== 'mile') li(c.x, c.y, 130, c.k === 'power' ? PC[c.p] : [0.2, 0.8, 0.3], c.k === 'power' ? 0.4 : 0.15); for (const f of g.dashState?.fires || []) li(f.x, f.y, f.r * 3, [1, 0.5, 0.2], 0.16 * min(1, f.t * 2)); for (const b of g.beams) li(b.x + cos(b.a) * b.L * 0.6, b.y + sin(b.a) * b.L * 0.6, 150, PARTY[b.i % 6], 0.35); for (const e of g.enemies) if (e.elite || e.burn > 0 || e.k === 'golden' || e.boss) li(e.x, e.y, e.r * 4, e.burn > 0 ? [1, 0.5, 0.2] : e.boss ? [1, 0.6, 0.6] : [1, 0.85, 0.4], 0.3);
    });
    const sh = this.shocks.map((s) => { const X = ((s.x - cx) * zoom) / (W / 2), Y = ((s.y - cy) * zoom) / (H / 2); return [X / 2 + 0.5, 0.5 - Y / 2, (s.t * s.v * zoom) / H, s.s * (1 - s.t / s.T)]; }), low = g.phase === 'fight' && p.hp < g.s.hp * 0.3 ? 0.3 + 0.12 * sin(t * 7) : 0;
    this.gray += ((p.pow.stop > 0 ? 0.65 : g.phase === 'dead' ? 0.8 : 0) - this.gray) * min(1, real * 6);
    r.end({ fringe: (0.0016 + this.fringe + this.shake * 0.0035) * (o.flash ? 1 : 0.2), hurt: max(this.hurt, low), gray: this.gray, flash: this.flash, shocks: sh });
  }
  parts(layer) { const P = this.P, r = this.r; if (layer) this.hot = 0; for (let i = 0; i < this.n; i++) { if ((P.k[i] === 'cloth' ? 0 : 1) !== layer) continue; if (P.k[i] === 'glow') this.hot++; const f = P.t[i] / P.T[i], s = P.s1[i] + (P.s0[i] - P.s1[i]) * f; r.spr(P.k[i], P.x[i], P.y[i] - P.z[i], s * P.sx[i], s, P.rot[i], P.a[i] * (P.k[i] === 'cloth' ? 1 : min(1, f * 2.2) * (P.k[i] === 'glow' ? this.glare : 1)), 0, P.cr[i], P.cg[i], P.cb[i], P.add[i]); } }
  bolt(b) { const r = this.r, f = b.t / b.T; for (let i = 1; i < b.pts.length; i++) { const [x0, y0] = b.pts[i - 1], [x1, y1] = b.pts[i], L = hypot(x1 - x0, y1 - y0), n = max(3, (L / 24) | 0), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1); let px = x0, py = y0; for (let j = 1; j <= n; j++) { const o = j === n ? 0 : rand(-15, 15), k = j / n, x = x0 + (x1 - x0) * k + nx * o, y = y0 + (y1 - y0) * k + ny * o, l = hypot(x - px, y - py) + 3, a = atan2(y - py, x - px); r.put('px', (x + px) / 2, (y + py) / 2, l, 13 * f, a, 0.3, 0.65, 1, 0.4, 1); r.put('px', (x + px) / 2, (y + py) / 2, l, 4.4 * f, a, 0.85, 0.97, 1, 1, 1); px = x; py = y; } } }
  shot(b, t) {
    const r = this.r, a = b.rot, col = b.s.aff.scorched ? [1, 0.6, 0.3] : b.s.aff.frozen ? [0.6, 0.92, 1] : b.s.aff.haunted ? [0.75, 1, 0.8] : null, tr = (c, w, l) => r.put('streak', b.x - cos(a) * l * 0.4, b.y - sin(a) * l * 0.4, l, w, a, ...c, 0.75, 1);
    switch (b.k) {
      case 'flame': { const f = b.life / b.max, C = FIRE[min(3, ((1 - f) * 4) | 0)], s = b.r * 3.3; r.put('glow', b.x, b.y, s, s, 0, ...C, 0.42 * min(1, f * 3), 1); if (f < 0.35) r.put('puff', b.x, b.y, s * 0.7, s * 0.7, t + b.x, 0.3, 0.25, 0.3, 0.16); break; }
      case 'marble': { const C = col || PARTY[(b.r0 * 0 + (b.hue ??= (random() * 6) | 0)) % 6]; tr(C, b.r * 1.7, 50); r.put('marble', b.x, b.y, b.r * 2.9, b.r * 2.9, 0, ...C); break; }
      case 'needle': tr(col || [0.8, 0.95, 1], 8, 44); r.spr('needle', b.x, b.y, 0.95, 0.95, a, 1, 0, ...(col || [1, 1, 1])); break;
      case 'bowl': r.put('shadow', b.x, b.y + b.r * 0.8, b.r * 3, b.r * 1.4, 0); r.spr('i_bowling', b.x, b.y, b.r / 20, b.r / 20, t * 13); if (random() < 0.5) this.p('puff', b.x, b.y + b.r * 0.7, 0, 0, 0.35, 0.4, 0.8, [1, 1, 1], { a: 0.3 }); break;
      case 'rang': r.put('ring', b.x, b.y, b.r * 3.4, b.r * 3.4, 0, 1, 0.75, 0.35, 0.35, 1); r.spr('i_boomerang', b.x, b.y, b.r / 17, b.r / 17, t * 24); break;
      case 'toast': r.spr('toast', b.x, b.y, b.r / 11, b.r / 11, t * 11 + b.vx); break;
      case 'rocket': r.spr('rocket', b.x, b.y, b.r / 8, b.r / 8, a); r.put('glow', b.x - cos(a) * 14, b.y - sin(a) * 14, 40, 40, 0, 1, 0.7, 0.3, 1, 1); if (random() < 0.7) this.p('puff', b.x, b.y, rand(-20, 20), rand(-20, 20), 0.4, 0.22, 0.6, [0.9, 0.85, 0.9], { a: 0.45 }); break;
      case 'wave': r.put('wave', b.x, b.y, b.r * 1.7, b.r * 2.5, a, 1, 0.55, 0.85, 0.85 * min(1, (b.life / b.max) * 2), 0.8); break;
      case 'ball': tr([1, 1, 1], 14, 70); r.spr('ball', b.x, b.y, 1.1); break;
    }
  }
  enemy(e, t) {
    const r = this.r, base = e.k, sc = e.sc || (e.elite ? 1.45 : 1), fr = e.frz > 0, wh = max(0, min(1, e.flash * 11)), stop = this.g.p.pow.stop > 0;
    if (e.k === 'case') { const w = sin(t * 3 + e.id) > 0.93 ? sin(t * 60) * 0.06 : 0; r.put('shadow', e.x, e.y + 20, 74, 30, 0); if (e.gold) r.put('glow', e.x, e.y, 150, 150, 0, 1, 0.85, 0.3, 0.6, 1); r.put('glow', e.x, e.y, 120, 120, 0, 1, 0.9, 0.6, 0.25 + 0.12 * sin(t * 4 + e.id), 1); r.spr('e_case', e.x, e.y, 1, 1, w, 1, wh); return; }
    if (e.k === 'carousel') { r.put('shadow', e.x, e.y + 60, 260, 130, 0); r.spr('e_carousel', e.x, e.y, 1, 1, e.spin || 0, 1, wh * 0.2); const j = e.mode === 'aim' ? sin(t * 70) * 5 : 0; r.spr('e_hub', e.x + j, e.y, 1 + 0.04 * sin(t * 8), 1, 0, 1, wh * 0.2); return; }
    const hop = fr || stop ? 0 : e.k === 'pet' ? (e.st === 1 ? 0 : 0.5) : abs(sin(e.t * (e.k === 'pack' || e.k === 'cube' ? 11 : e.hype > 0 ? 10 : 7))), z = (e.z || 0) + hop * (e.boss ? 5 : 7) * sc, sq = e.air ? 1 : 1 + (0.5 - hop) * 0.14, rot = fr ? 0 : sin(e.t * 7) * 0.07 + (e.fly > 0 ? t * 15 : 0);
    let open = e.st > 0 || e.open || (!e.boss && hypot(this.g.p.x - e.x, this.g.p.y - e.y) < e.r + 62); if (e.k === 'crate' || e.k === 'cube') open = false;
    r.put('shadow', e.x, e.y + e.r * 0.85, e.r * 2.9 * (e.air ? 0.8 : 1), e.r * 1.25, 0); let jx = 0; if (e.line) { jx = sin(t * 80) * 4; r.put('px', e.x + cos(e.a) * 700, e.y + sin(e.a) * 700, 1400, 9, e.a, 1, 0.2, 0.4, 0.35 + 0.25 * sin(t * 30)); } if (e.k === 'roller' && e.st === 1) { jx = sin(t * 80) * 3; r.put('px', e.x + cos(e.a) * 200, e.y + sin(e.a) * 200, 360, 5, e.a, 1, 0.2, 0.4, 0.5); }
    if (e.k === 'guide' && !fr) for (let i = 0; i < 2; i++) { const f = (t * 0.7 + i / 2) % 1; r.put('thin', e.x, e.y, 480 * f, 480 * f, 0, 1, 0.45, 0.6, 0.5 * (1 - f), 1); }
    if (e.elite) r.put('glow', e.x, e.y, e.r * 6, e.r * 6, 0, 1, 0.75, 0.2, 0.5 + 0.15 * sin(t * 7), 1); if (e.k === 'golden' && random() < 0.4) this.p('star', e.x + rand(-20, 20), e.y + rand(-20, 20), 0, -30, 0.5, 0.5, 0, [1, 0.9, 0.4], { add: 1, vr: 5 });
    const tint = fr ? [0.55, 0.85, 1] : e.chill > 0 ? [0.75, 0.92, 1] : e.burn > 0 ? [1, 0.72, 0.55] : e.elite ? [1, 0.88, 0.6] : e.hype > 0 ? [1, 0.72, 0.72] : [1, 1, 1]; r.spr((open ? 'o_' : 'e_') + base, e.x + jx, e.y - z, sc * sq * (e.face < 0 && !e.boss && e.k !== 'crate' ? -1 : 1), sc / sq, rot, 1, max(wh * (e.boss ? 0.2 : 0.85), fr ? 0.25 : 0), ...tint);
    if (fr) r.spr('flake', e.x, e.y - e.r - 12, 0.6, 0.6, t, 0.9, 0, 0.8, 0.95, 1); if (e.burn > 0 && random() < 0.35) this.p('glow', e.x + rand(-1, 1) * e.r * 0.7, e.y + rand(-1, 1) * e.r * 0.6, 0, -90, 0.35, 0.28, 0.05, pick(FIRE), { add: 1 });
    if (e.elite) { const w = 58, y = e.y - e.r - 26; r.put('px', e.x, y, w + 6, 11, 0, 0.12, 0.1, 0.19, 0.9); r.put('px', e.x - (w * (1 - e.hp / e.max)) / 2, y, (w * max(0, e.hp)) / e.max, 6, 0, 1, 0.78, 0.2, 1); }
  }
  minion(m, t) { const r = this.r; if (m.k === 'duck') { const h = abs(sin(m.t * 13)), q = m.s.size; r.put('shadow', m.x, m.y + 12, 34, 16, 0); r.spr('duck', m.x, m.y - h * 6, Math.cos(m.a) < 0 ? -q : q, q, sin(m.t * 13) * 0.2, 1, sin(m.t * 26) > 0.6 ? 0.35 : 0); } else { const v = hypot(m.vx, m.vy), s = 0.82 * m.s.size, C = [[1, 0.62, 0.3], [0.42, 0.42, 0.5], [1, 0.95, 0.88], [0.85, 0.7, 0.55]][m.hue % 4]; r.put('shadow', m.x, m.y + 16, 48, 20, 0); r.spr('catrun', m.x, m.y - abs(sin(m.t * 15)) * min(12, v * 0.03), (m.vx < 0 ? -1 : 1) * s, s, (v > 60 ? sin(m.t * 15) * 0.14 : 0), 1, 0, ...C); } }
  cutout(d, t) { // a flat cardboard you, wobbling when it is about to go
    const r = this.r, late = d.t < 0.6, s = 0.94, a = d.T - d.t, up = min(1, a * 9), w = sin(t * (late ? 38 : 5)) * (late ? 0.1 : 0.035), y = d.y - 4; r.put('shadow', d.x, d.y + 23, 52, 16, 0); r.put('px', d.x, d.y + 22, 34, 6, 0, 0.45, 0.3, 0.16, 1);
    r.spr('porter', d.x + 3, y + 1, (d.face < 0 ? -1 : 1) * s * 0.92, s * up, w, 0.9, 0, 0.4, 0.27, 0.14); r.spr('porter', d.x, y, (d.face < 0 ? -1 : 1) * s * 0.92, s * up, w, 0.92, late && sin(t * 40) > 0 ? 0.5 : 0, 0.9, 0.72, 0.46); if (late) r.put('ring', d.x, d.y, 80 + 90 * (0.6 - d.t), 80 + 90 * (0.6 - d.t), 0, 1, 0.75, 0.35, 0.6, 1);
  }
  porter(g, t, top) {
    const r = this.r, p = g.p, s = 0.94 * this.gs, v = hypot(p.vx, p.vy), run = min(1, v / 200), st = sin(t * 17) * run, bob = abs(st) * 4 * s, tilt = max(-0.22, min(0.22, p.vx / 2400)), wh = p.inv > 0 && g.phase === 'fight' && sin(t * 45) > 0 ? 0.55 : 0, n = p.weapons.length;
    if (top) { r.spr('porter', p.x, p.y - bob - 4 * s, p.face * s, s * (1 - 0.05 * p.kick), tilt, 1, wh); return; }
    if (p.dash > 0) { const da = atan2(p.dy, p.dx); r.put('streak', p.x - p.dx * 60, p.y - p.dy * 60, 170, 74 * s, da, 1, 0.75, 0.35, 0.5, 1); for (let i = 1; i < 7; i++) r.spr('porter', p.x - p.dx * i * 19, p.y - p.dy * i * 19 - 8, p.face * s, s, 0, 0.42 / i + 0.05, 1, 1, 0.72, 0.4); if (g.s.bubble) r.put('ring', p.x, p.y, (60 + 30 * g.s.bubble) * 2.26, (60 + 30 * g.s.bubble) * 2.26, 0, 0.7, 0.95, 1, 0.6, 1); }
    if (p.pow.gold > 0) r.put('glow', p.x, p.y, 230, 230, 0, 1, 0.8, 0.2, 0.55, 1); if (p.pow.coffee > 0 && random() < 0.6) this.p('puff', p.x + rand(-10, 10), p.y - 30, rand(-20, 20), -90, 0.4, 0.2, 0.5, [1, 0.95, 0.85], { a: 0.5 });
    r.put('shadow', p.x, p.y + 24 * s, 62 * s, 28 * s, 0); r.put('ring', p.x, p.y + 20 * s, 62 * s, 32 * s, 0, 1, 0.81, 0.23, 0.8); const seat = p.pow.cart > 0;
    // your belongings float along behind you
    for (let i = 0; i < n; i++) { const w = p.weapons[i], a = p.aim + PI + (i - (n - 1) / 2) * min(0.55, 3.8 / n), R = 46 + 8 * this.gs + sin(t * 3 + i) * 3, tx = p.x + cos(a) * R, ty = p.y - 8 + sin(a) * R * 0.85; w.vx0 = (w.vx0 ?? tx) + (tx - (w.vx0 ?? tx)) * 0.25; w.vy0 = (w.vy0 ?? ty) + (ty - (w.vy0 ?? ty)) * 0.25; w.kick = max(0, (w.kick || 0) - 0.09); const k = w.kick, C = RC[w.rar || 0], q = 0.5 + k * 0.2; if (w.held) { r.put('ring', w.vx0, w.vy0, 40, 40, 0, 1, 0.25, 0.5, 0.8); r.spr('i_' + w.w, w.vx0, w.vy0, 0.46, 0.46, 0, 0.55, 0, 0.42, 0.42, 0.5); continue; } r.put('glow', w.vx0, w.vy0, 62, 62, 0, ...C, 0.35, 1); if (w.w !== 'umbrella') r.spr('i_' + w.w, w.vx0 + cos(p.aim) * k * 12, w.vy0 + sin(p.aim) * k * 12, q, q, sin(t * 4 + i) * 0.12, 1, k * 0.5); }
    if (seat) { r.spr('p_cart', p.x, p.y + 12, (p.vx < 0 ? -1 : 1) * 1.9, 1.9, 0, 1); for (let i = 0; i < 2; i++) this.p('streak', p.x - p.vx * 0.05, p.y + rand(-20, 24), -p.vx * 0.3, 0, 0.25, 0.9, 0, [0.6, 1, 0.5], { add: 1, rot: atan2(p.vy, p.vx) }); }
    else for (const q of [-1, 1]) r.spr('foot', p.x + q * 7 * s, p.y + 22 * s - max(0, q * st) * 7 * s, s, s, 0);
    r.spr('porter', p.x, p.y - bob - 4 * s, p.face * s, s * (1 - 0.05 * p.kick), tilt, 1, wh);
  }
}
