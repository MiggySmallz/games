// How every boss fights. game.js calls bossAI once a tick for each boss; nothing else needs to know how one works.
// A boss is always in one mode (e.mode) with time left in it (e.mt). go() changes the mode and clears its counters e.c and e.n.
// Every boss has a 'rest', so there is always a moment to hit it safely. They speed up when they are nearly done for.
const TAU = Math.PI * 2;
const { sin, cos, hypot, atan2, min, max, floor, random } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rand = (a, b) => a + random() * (b - a);

// ------------------------------------------------------------ moves that several bosses share
const ring = (g, e, n, v, o = {}, turn = random() * TAU) => { for (let i = 0; i < n; i++) g.bullet(e.x, e.y, turn + (i / n) * TAU, v, { src: e.k, ...o }); };
const fan = (g, e, a, n, step, v, o = {}) => { for (let i = 0; i < n; i++) g.bullet(e.x, e.y, a + (i - (n - 1) / 2) * step, v, { src: e.k, ...o }); };
const spit = (g, e) => g.on('spit', { x: e.x, y: e.y, k: e.k });
// true each time another `gap` seconds have gone by
const every = (e, d, gap) => { if ((e.c -= d) > 0) return false; e.c += gap; return true; };
const pool = (g, e, k, x, y, r, T, d = 0) => { if (g.pools.length < 60) g.pools.push({ k, x: clamp(x, 60, g.W - 60), y: clamp(y, 60, g.H - 60), r, t: T, T, arm: k === 'wet' ? 0 : 0.8, d, src: e.k }); };
// Leap onto the player `times` times, with a ring of bullets at each landing. Returns true when finished.
function jump(g, e, d, fast, { times, n, r, dmg, k }) {
  const p = g.p, T = 0.85 / fast; e.n += d;
  if (!e.air && !e.go) { e.air = 1; e.go = 1; e.sx = e.x; e.sy = e.y; e.tx = clamp(p.x + p.vx * 0.3, 110, g.W - 110); e.ty = clamp(p.y + p.vy * 0.3, 110, g.H - 110); e.n = 0; g.haz.push({ k: 'shadow', x: e.tx, y: e.ty, r, t: T, T }); }
  const f = min(1, e.n / T); e.x = e.sx + (e.tx - e.sx) * f; e.y = e.sy + (e.ty - e.sy) * f; e.z = sin(f * Math.PI) * 260; e.vx = e.vy = 0;
  if (f >= 1 && e.air) { e.air = 0; e.z = 0; g.on('slam', { x: e.x, y: e.y, r: r * 1.17 }); if (hypot(g.p.x - e.x, g.p.y - e.y) < r + 15) g.hurt(dmg, e.k, e.x, e.y); ring(g, e, n, 235, { k, d: 11, r: 9 }); e.w = 0.4 / fast; }
  if (!e.air && (e.w -= d) <= 0) { e.go = 0; return ++e.c >= times; } return false;
}
// Roll about at e.rx, e.ry and bounce off the edges of the space around the player (g.box). Returns true on a bounce.
function roll(g, e) {
  e.vx = e.rx; e.vy = e.ry; const m = e.r + 34, b = g.box; let hit = false;
  if ((e.x < b.x + m && e.rx < 0) || (e.x > b.x + b.w - m && e.rx > 0)) { e.rx *= -1; hit = true; } if ((e.y < b.y + m && e.ry < 0) || (e.y > b.y + b.h - m && e.ry > 0)) { e.ry *= -1; hit = true; }
  if (hit) g.on('slam', { x: e.x, y: e.y, r: 70 }); return hit;
}

// ------------------------------------------------------------ the bosses
// each gets: g the game, e itself, d seconds, k health left 0-1, fast, ux uy the direction to the player, q the distance, go(mode, seconds)
// and returns [vx, vy] to walk, or nothing if it already moved itself
const AI = {
  // ---- Arrivals
  carousel({ g, e, d, k, fast, ux, uy, go }) {
    e.spin = (e.spin || 0) + d * (e.mode === 'spiral' ? 2.4 : 1);
    switch (e.mode) {
      case 'spiral': if (every(e, d, 0.12 / fast)) { const arms = k < 0.5 ? 4 : 3; for (let i = 0; i < arms; i++) { const a = e.spin * 0.62 + (i / arms) * TAU; g.bullet(e.x + cos(a) * e.r, e.y + sin(a) * e.r, a, 205, { k: 'tag', d: 10, src: e.k }); } } if (e.mt <= 0) go('spawn', 1); return [ux * e.sp * 0.25, uy * e.sp * 0.25];
      case 'spawn': if (e.mt < 0.5 && !e.n) { e.n = 1; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, o = g.add(i % 3 ? 'pack' : 'duffel', e.x + cos(a) * 100, e.y + sin(a) * 100); o.kx = cos(a) * 500; o.ky = sin(a) * 500; } spit(g, e); } if (e.mt <= 0) go('aim', 0.8); return [0, 0];
      case 'aim': e.a = atan2(uy, ux); if (e.mt <= 0) { go('roll', 3.4); e.rx = cos(e.a) * 560 * fast; e.ry = sin(e.a) * 560 * fast; } return [0, 0];
      case 'roll': e.spin += d * 6; if (roll(g, e)) ring(g, e, 9, 190, { k: 'tag', d: 9 }); if (e.mt <= 0) go('rest', 1.3); return;
    }
    if (e.mt <= 0) go('spiral', 4.2); return [ux * e.sp, uy * e.sp];
  },
  // leaves puddles you skid on
  cone({ g, e, d, k, fast, ux, uy, go }) {
    switch (e.mode) {
      case 'mop': if (every(e, d, 0.55 / fast)) pool(g, e, 'wet', e.x, e.y + 20, 74, 9); if (e.mt <= 0) go('drip', 2.8); return [ux * e.sp * 1.5, uy * e.sp * 1.5];
      case 'drip': if (every(e, d, 0.5 / fast)) { ring(g, e, k < 0.5 ? 11 : 8, 185, { k: 'drop', d: 9 }, e.n++ * 0.24); spit(g, e); } if (e.mt <= 0) go('aim', 0.7); return [0, 0];
      case 'aim': e.a = atan2(uy, ux); e.line = 1; if (e.mt <= 0) { e.line = 0; go('slide', 1.7); e.rx = cos(e.a) * 600 * fast; e.ry = sin(e.a) * 600 * fast; g.on('charge', { x: e.x, y: e.y }); } return [0, 0];
      case 'slide': if (every(e, d, 0.16)) pool(g, e, 'wet', e.x, e.y + 20, 60, 7); roll(g, e); if (e.mt <= 0) go('rest', 1.3); return;
    }
    if (e.mt <= 0) go('mop', 2.6); return [ux * e.sp * 0.5, uy * e.sp * 0.5];
  },
  // hardly moves, but the snacks land where you stand
  vending({ g, e, d, k, fast, ux, uy, go }) {
    const p = g.p, slow = [ux * e.sp, uy * e.sp];
    switch (e.mode) {
      case 'cans': if (every(e, d, 0.62 / fast)) { fan(g, e, atan2(uy, ux), e.n++ % 2 ? 4 : 5, 0.25, 250, { k: 'can', d: 10, r: 9 }); spit(g, e); } if (e.mt <= 0) go('snacks', 2.6); return slow;
      case 'snacks': if (every(e, d, 0.36 / fast)) { const near = e.n++ % 2 ? 0 : 170; g.haz.push({ k: 'snack', foe: 1, src: e.k, x: clamp(p.x + p.vx * 0.3 + rand(-near, near), 70, g.W - 70), y: clamp(p.y + p.vy * 0.3 + rand(-near, near), 70, g.H - 70), r: 68, t: 1, T: 1, d: 16 }); } if (e.mt <= 0) go('jam', 1.3); return [0, 0];
      case 'jam': if (e.mt < 0.4 && !e.n) { e.n = 1; g.on('slam', { x: e.x, y: e.y, r: 90 }); ring(g, e, k < 0.5 ? 18 : 12, 210, { k: 'can', d: 10, r: 9 }); for (let i = 0; i < 4; i++) { const o = g.add('pack', e.x + rand(-60, 60), e.y + 80); o.ky = 400; } } if (e.mt <= 0) go('rest', 1.5); return [0, 0];
    }
    if (e.mt <= 0) go('cans', 3); return slow;
  },

  // ---- Baggage Hall
  trunk({ g, e, d, k, fast, ux, uy, go }) {
    switch (e.mode) {
      case 'jump': if (jump(g, e, d, fast, { times: 3, n: k < 0.5 ? 14 : 10, r: 120, dmg: 16, k: 'sock' })) go('spit', 2.8); return;
      case 'spit': if (every(e, d, 0.46 / fast)) { fan(g, e, atan2(uy, ux) + sin(e.t * 3) * 0.3, 5, 0.2, 245, { k: 'sock', d: 9, r: 9 }); spit(g, e); } if (e.mt <= 0) { go('rest', 1.4); for (let i = 0; i < 4; i++) g.marks.push({ ...g.edge(200), t: 0.8, T: 0.8, k: i % 2 ? 'crate' : 'roller' }); } return [ux * e.sp * 0.4, uy * e.sp * 0.4];
    }
    if (e.mt <= 0) { go('jump', 99); e.go = 0; } return [ux * e.sp, uy * e.sp];
  },
  // drives wall to wall, and things fall off the back
  tug({ g, e, d, k, fast, ux, uy, go }) {
    switch (e.mode) {
      case 'aim': if (e.mt > 0.25) e.a = atan2(uy, ux); e.line = 1; if (e.mt <= 0) { e.line = 0; const c = e.runs; go('drive', 2.2); e.runs = c; g.on('charge', { x: e.x, y: e.y }); } return [0, 0];
      case 'drive': {
        const v = 740 * fast, m = e.r + 34, b = g.box; e.vx = cos(e.a) * v; e.vy = sin(e.a) * v; if (every(e, d, 0.17 / fast)) g.haz.push({ k: 'cargo', foe: 1, src: e.k, x: e.x, y: e.y, r: 74, t: 0.95, T: 0.95, d: 16 });
        if ((e.x < b.x + m && e.vx < 0) || (e.x > b.x + b.w - m && e.vx > 0) || (e.y < b.y + m && e.vy < 0) || (e.y > b.y + b.h - m && e.vy > 0) || e.mt <= 0) { g.on('slam', { x: e.x, y: e.y, r: 90 }); ring(g, e, k < 0.5 ? 14 : 9, 215, { k: 'tag', d: 10 }); e.vx = e.vy = 0; e.runs++; if (e.runs >= (k < 0.5 ? 4 : 3)) go('load', 2.4); else go('aim', 0.8 / fast); } return;
      }
      case 'load': if (!e.n) { e.n = 1; for (let i = 0; i < 3; i++) g.marks.push({ ...g.edge(240), t: 0.9, T: 0.9, k: 'roller' }); } if (every(e, d, 0.6)) { fan(g, e, atan2(uy, ux), 3, 0.3, 240, { k: 'tag', d: 10 }); spit(g, e); } if (e.mt <= 0) go('rest', 1.4); return [ux * e.sp, uy * e.sp];
    }
    if (e.mt <= 0) { e.runs = 0; go('aim', 0.9); } return [ux * e.sp * 0.6, uy * e.sp * 0.6];
  },
  // one shoots while the other charges, then they swap. The last one standing does both, faster
  set1(o) { return AI.set(o, 0); }, set2(o) { return AI.set(o, 1); },
  set({ g, e, d, ux, uy, q, go }, i) {
    const alone = g.enemies.every((o) => o === e || !o.boss || o.dead), v = alone ? 1.35 : 1, role = (floor(g.t / 6) + i) % 2;
    if (e.mode === 'aim') { if (e.mt > 0.15) e.a = atan2(uy, ux); e.line = 1; if (e.mt <= 0) { e.line = 0; go('dash', 0.75); e.rx = cos(e.a) * 700 * v; e.ry = sin(e.a) * 700 * v; g.on('charge', { x: e.x, y: e.y }); } return [0, 0]; }
    if (e.mode === 'dash') { if (roll(g, e)) ring(g, e, 7, 200, { k: 'plane', d: 9 }); if (e.mt <= 0) go('rest', 0.9 / v); return; }
    if (e.mode === 'rest' || e.mode === 'wait') { if (e.mt <= 0) go(role ? 'aim' : 'shoot', role ? 0.7 : 2.4); return [ux * e.sp * 0.4, uy * e.sp * 0.4]; }
    if (every(e, d, 0.85 / v)) { fan(g, e, atan2(uy, ux), alone ? 5 : 3, 0.2, 270, { k: 'plane', d: 10 }); spit(g, e); } if (e.mt <= 0) go('rest', 0.5);
    const near = q < 280 ? -1 : q > 400 ? 1 : 0, side = i ? 1 : -1; return [(ux * near - uy * 0.8 * side) * e.sp, (uy * near + ux * 0.8 * side) * e.sp];
  },

  // ---- Duty Free
  // fills the room with clouds, then sprays what is left of it
  tester({ g, e, d, k, fast, ux, uy, go }) {
    const p = g.p;
    switch (e.mode) {
      case 'mist': if (every(e, d, 0.62 / fast)) { pool(g, e, 'gas', p.x + p.vx * 0.5 + rand(-50, 50), p.y + p.vy * 0.5 + rand(-50, 50), 78, 6, 9); g.on('spit', { x: e.x, y: e.y, k: e.k }); } if (e.mt <= 0) go('spray', 3); return [ux * e.sp, uy * e.sp];
      case 'spray': if (!e.n) { e.n = 1; e.a = atan2(uy, ux); e.dir = random() < 0.5 ? 1 : -1; } if (every(e, d, 0.085 / fast)) g.bullet(e.x, e.y - 30, e.a + sin((3 - e.mt) * 2.6) * 0.75 * e.dir, 300, { k: 'drop', d: 9, src: e.k }); if (e.mt <= 0) go('trap', 1.7); return [0, 0];
      case 'trap': if (!e.n) { e.n = 1; const c = 9, gap = random() * TAU, x = p.x, y = p.y; for (let i = 0; i < c - (k < 0.5 ? 2 : 3); i++) pool(g, e, 'gas', x + cos(gap + (i / c) * TAU) * 190, y + sin(gap + (i / c) * TAU) * 190, 72, 4, 9); } if (e.mt < 0.6 && e.n === 1) { e.n = 2; fan(g, e, atan2(uy, ux), 7, 0.2, 260, { k: 'drop', d: 10 }); spit(g, e); } if (e.mt <= 0) go('rest', 1.4); return [0, 0];
    }
    if (e.mt <= 0) go('mist', 3.2); return [ux * e.sp * 0.6, uy * e.sp * 0.6];
  },
  // a blizzard blows you across the room
  snow({ g, e, d, k, fast, ux, uy, go }) {
    const p = g.p;
    switch (e.mode) {
      case 'shake': e.x += sin(e.t * 70) * 1.6; if (e.mt <= 0) { go('blizzard', 5); e.a = random() * TAU; e.dir = random() < 0.5 ? 1 : -1; } return [0, 0];
      case 'blizzard': {
        e.a += 0.3 * e.dir * d; const s = min(1, (5 - e.mt) * 1.5) * 135; g.wind.x += cos(e.a) * s; g.wind.y += sin(e.a) * s;
        // flakes come from upwind of you, spread across the wind
        if (every(e, d, 0.15 / fast)) { const o = rand(-620, 620); g.bullet(clamp(p.x - cos(e.a) * 620 - sin(e.a) * o, 40, g.W - 40), clamp(p.y - sin(e.a) * 620 + cos(e.a) * o, 40, g.H - 40), e.a + rand(-0.12, 0.12), 225, { k: 'snow', d: 9, r: 9, src: e.k }); } if (e.mt <= 0) go('throw', 2.8); return [0, 0];
      }
      case 'throw': if (every(e, d, 0.85 / fast)) { g.bullet(e.x, e.y, atan2(uy, ux), 235, { k: 'snow', d: 14, r: 20, life: 1.5, pop: k < 0.5 ? 12 : 8, src: e.k }); spit(g, e); } if (e.mt <= 0) go('rest', 1.4); return [ux * e.sp, uy * e.sp];
    }
    if (e.mt <= 0) go('shake', 1); return [ux * e.sp, uy * e.sp];
  },
  // the claw follows you, then drops. Then somebody tilts the machine
  claw({ g, e, d, k, fast, ux, uy, go }) {
    const p = g.p;
    switch (e.mode) {
      case 'grab': if (every(e, d, 0.8 / fast)) g.haz.push({ k: 'claw', foe: 1, src: e.k, follow: 1, x: p.x, y: p.y, r: 76, t: 1.15, T: 1.15, d: 20 }); if (e.mt <= 0) go('prizes', 1.6); return [ux * e.sp * 0.4, uy * e.sp * 0.4];
      case 'prizes': if (!e.n) { e.n = 1; for (let i = 0; i < 5; i++) g.marks.push({ ...g.edge(220), t: 0.8 + i * 0.1, T: 0.8, k: ['vanity', 'crate', 'duffel'][i % 3] }); ring(g, e, k < 0.5 ? 20 : 14, 215, { k: 'orb', d: 10 }); spit(g, e); } if (e.mt <= 0) { go('tilt', 3.6); e.dir = random() < 0.5 ? 1 : -1; } return [0, 0];
      case 'tilt': { const b = g.box, s = sin(((3.6 - e.mt) / 3.6) * TAU) * 175 * e.dir; g.wind.x += s; if (every(e, d, 0.17 / fast)) g.bullet(b.x + rand(60, b.w - 60), b.y + 44, Math.PI / 2 + (s / 175) * 0.35, rand(200, 260), { k: 'orb', d: 9, src: e.k }); if (e.mt <= 0) go('rest', 1.4); return [0, 0]; }
    }
    if (e.mt <= 0) go('grab', k < 0.5 ? 4.6 : 3.8); return [ux * e.sp, uy * e.sp];
  },

  // ---- Lost Property
  // comes apart into two smaller ones: see split() below
  teddy({ g, e, d, k, fast, ux, uy, go }) {
    const small = !!e.small, v = small ? 1.15 : 1;
    switch (e.mode) {
      case 'hug': if (e.mt <= 0) go('fluff', small ? 1.4 : 2.4); return [ux * e.sp * 2.1 * fast, uy * e.sp * 2.1 * fast];
      case 'fluff': if (every(e, d, 0.55 / fast)) { ring(g, e, small ? 8 : k < 0.5 ? 16 : 13, 180 * v, { k: 'fluff', d: 10, r: 10 }); spit(g, e); } if (e.mt <= 0) { go('jump', 99); e.go = 0; } return [0, 0];
      case 'jump': if (jump(g, e, d, fast, { times: small ? 1 : 2, n: small ? 6 : 12, r: small ? 88 : 124, dmg: small ? 18 : 24, k: 'fluff' })) go('rest', 1.5); return;
    }
    if (e.mt <= 0) go('hug', 2.4); return [ux * e.sp * 0.5, uy * e.sp * 0.5];
  },
  // plays the floor: stand where the keys are dark
  piano({ g, e, d, k, fast, ux, uy, go }) {
    switch (e.mode) {
      case 'keys': if (every(e, d, 1.15 / fast)) {
        // two safe keys side by side, always within a few steps of you
        const b = g.box, down = e.n++ % 2 && k < 0.6, c = down ? 8 : 11, L = (down ? b.h : b.w) / c, here = floor((down ? g.p.y - b.y : g.p.x - b.x) / L), s = clamp(here + (random() < 0.5 ? -2 : 1) + ((random() * 2) | 0), 0, c - 2);
        for (let i = 0; i < c; i++) if (i < s || i > s + 1) g.haz.push({ k: 'strip', foe: 1, src: e.k, x: b.x + (down ? b.w / 2 : (i + 0.5) * L), y: b.y + (down ? (i + 0.5) * L : b.h / 2), w: down ? b.w : L - 6, h: down ? L - 6 : b.h, r: 0, t: 1.05 / fast ** 0.5, T: 1.05 / fast ** 0.5, d: 17 }); g.on('note', { n: s }); } if (e.mt <= 0) go('scales', 3.2); return [0, 0];
      case 'scales': if (every(e, d, 0.13 / fast)) { const a = e.n++ * 0.21; for (const s of [1, -1]) g.bullet(e.x, e.y, Math.PI / 2 + a * s, 215, { k: 'note', d: 10, r: 9, src: e.k }); } if (e.mt <= 0) go('rest', 1.6); return [0, 0];
    }
    if (e.mt <= 0) go('keys', 5.6); return [ux * e.sp, uy * e.sp];
  },
  // breathes in, breathes out, then drives about on a wet floor
  cleaner({ g, e, d, k, fast, ux, uy, go }) {
    switch (e.mode) {
      case 'suck': { const s = min(1, (3.4 - e.mt) * 1.4) * 170; g.wind.x -= ux * s; g.wind.y -= uy * s; if (every(e, d, 0.16 / fast)) { const a = random() * TAU, R = 560; g.bullet(clamp(e.x + cos(a) * R, 40, g.W - 40), clamp(e.y + sin(a) * R, 40, g.H - 40), 0, 0, { k: 'sock', d: 10, r: 9, src: e.k, to: e, v: 235 }); } if (e.mt <= 0) go('blow', 2.4); return [0, 0]; }
      case 'blow': g.wind.x += ux * 120; g.wind.y += uy * 120; if (every(e, d, 0.4 / fast)) { ring(g, e, k < 0.5 ? 15 : 12, 240, { k: 'sock', d: 10, r: 9 }); spit(g, e); } if (e.mt <= 0) go('aim', 0.7); return [0, 0];
      case 'aim': e.a = atan2(uy, ux); e.line = 1; if (e.mt <= 0) { e.line = 0; go('polish', 3); e.rx = cos(e.a) * 470 * fast; e.ry = sin(e.a) * 470 * fast; g.on('charge', { x: e.x, y: e.y }); } return [0, 0];
      case 'polish': if (every(e, d, 0.2)) pool(g, e, 'wet', e.x, e.y + 20, 66, 7); if (roll(g, e)) ring(g, e, 8, 200, { k: 'sock', d: 10, r: 9 }); if (e.mt <= 0) go('rest', 1.5); return;
    }
    if (e.mt <= 0) go('suck', 3.4); return [ux * e.sp, uy * e.sp];
  },

  // ---- Departures
  // whole rows of bullets with one way through
  board({ g, e, d, k, fast, ux, uy, go }) {
    switch (e.mode) {
      case 'rows': if (every(e, d, 1.45 / fast)) {
        const b = g.box, side = (e.side = ((e.side ?? 0) + 1 + ((random() * 2) | 0)) % 4), across = side < 2, len = across ? b.h : b.w, at = clamp((across ? g.p.y - b.y : g.p.x - b.x) + rand(-260, 260), 150, len - 150), n = floor((len - 80) / 46);
        for (let i = 0; i <= n; i++) { const u = 40 + (i / n) * (len - 80); if (Math.abs(u - at) < 92) continue; g.bullet(b.x + (across ? (side ? b.w - 40 : 40) : u), b.y + (across ? u : side === 2 ? 40 : b.h - 40), [0, Math.PI, Math.PI / 2, -Math.PI / 2][side], 215, { k: 'tag', d: 11, life: 8, src: e.k }); } g.on('flip', { x: e.x, y: e.y }); } if (e.mt <= 0) go('call', 2.8); return [0, 0];
      case 'call': if (!e.n) { e.n = 1; g.on('say', { n: 'Priority boarding', d: 'Here they all come' }); const b = g.box, left = random() < 0.5; for (let i = 0; i < 12; i++) g.marks.push({ x: b.x + (left ? 60 : b.w - 60), y: b.y + rand(80, b.h - 80), t: 0.9 + i * 0.05, T: 0.9, k: i % 4 ? 'pack' : 'roller' }); } if (every(e, d, 0.7 / fast)) { fan(g, e, atan2(uy, ux), 5, 0.16, 290, { k: 'plane', d: 11 }); spit(g, e); } if (e.mt <= 0) go('rest', 1.7); return [ux * e.sp, uy * e.sp];
    }
    if (e.mt <= 0) go('rows', k < 0.5 ? 7 : 5.8); { const b = g.box; return [(b.x + b.w / 2 - e.x) * 0.5, (b.y + 230 - e.y) * 0.5]; }
  },
  // a slow radar beam, and aeroplanes. Its own planes hurt it too
  tower({ g, e, d, k, fast, ux, uy, q, go }) {
    switch (e.mode) {
      case 'radar':
        if (!e.n) { e.n = 1; e.c = 0.8; const c = k < 0.5 ? 2 : 1, dir = random() < 0.5 ? 1 : -1, o = atan2(uy, ux) + Math.PI / c; for (let i = 0; i < c; i++) g.rays.push({ e, a: o + (i / c) * TAU, va: 0.75 * dir * fast, warn: 1, t: 7, L: 1500, w: 14 }); }
        if (every(e, d, 2.5 / fast)) g.haz.push({ k: 'plane', src: e.k, x: 0, y: clamp(g.p.y + rand(-50, 50), 170, g.H - 170), t: 1.9, T: 1.9, dir: random() < 0.5 ? 1 : -1, hits: [], d: 34, own: 0.03 }); if (e.mt <= 0) go('beacon', 3.4); return [0, 0];
      case 'beacon': if (every(e, d, 0.8 / fast)) { const c = 24, gap = (random() * c) | 0; for (let i = 0; i < c; i++) if ((i - gap + c) % c > 4) g.bullet(e.x, e.y, (i / c) * TAU, 210, { k: 'orb', d: 11, src: e.k }); spit(g, e); } if (e.mt <= 0) go('rest', 1.7); return [ux * e.sp, uy * e.sp];
    }
    if (e.mt <= 0) go('radar', 7); { const s = max(0, q - 360) * 0.6; return [ux * s, uy * s]; }
  },
  // always last. Takes your best weapon off you
  customs({ g, e, d, k, fast, ux, uy, go }) {
    const p = g.p;
    if (k < e.thr && p.weapons.length > 1 && !e.held) { e.thr -= 0.34; const w = p.weapons.reduce((a, b) => (b.lv > a.lv ? b : a)); w.held = true; g.minions = g.minions.filter((m) => m.w !== w); e.held = w; e.back = e.hp - e.max * 0.13; g.on('confiscate', { w, x: e.x, y: e.y }); }
    if (e.held && e.hp < e.back) g.release(e);
    switch (e.mode) {
      case 'scan': if (!e.n) { e.n = 1; const c = k < 0.5 ? 3 : 2, dir = random() < 0.5 ? 1 : -1, o = atan2(uy, ux) + Math.PI / c; for (let i = 0; i < c; i++) g.rays.push({ e, a: o + (i / c) * TAU, va: 0.62 * dir * fast, warn: 1, t: 4.4, L: 1300, w: 15 }); } if (e.mt <= 0) go('stamp', 3.6); return [0, 0];
      case 'stamp': if (every(e, d, 0.42 / fast)) g.haz.push({ k: 'stamp', foe: 1, src: e.k, x: p.x + p.vx * 0.45 + rand(-40, 40), y: p.y + p.vy * 0.45 + rand(-40, 40), r: 80, t: 0.85, T: 0.85, d: 20 }); if (e.mt <= 0) go('rings', 3.2); return [ux * e.sp, uy * e.sp];
      case 'rings': if (every(e, d, 0.72 / fast)) { const c = 26, gap = (random() * c) | 0; for (let i = 0; i < c; i++) if ((i - gap + c) % c > 3) g.bullet(e.x, e.y, (i / c) * TAU, 205, { k: 'tag', d: 11, src: e.k }); spit(g, e); } if (e.mt <= 0) go('rest', 1.2); return [ux * e.sp * 0.3, uy * e.sp * 0.3];
    }
    if (e.mt <= 0) go('scan', 4.6); return [ux * e.sp, uy * e.sp];
  },
};

// modes where a boss has its mouth shut
const SHUT = new Set(['wait', 'rest', 'jump', 'roll', 'slide', 'drive', 'dash', 'hug']);
export function bossAI(g, e, d, ux, uy, q) {
  const k = e.hp / e.max; e.mt -= d;
  const go = (m, t) => { e.mode = m; e.mt = t; e.c = 0; e.n = 0; e.open = !SHUT.has(m); g.on('bossMode', { m, x: e.x, y: e.y }); };
  const v = AI[e.k]({ g, e, d, k, fast: k < 0.4 ? 1.35 : 1, ux, uy, q, go });
  // run away from one and it comes after you
  if (v && q > 640) { const s = min(420, (q - 640) * 1.5); v[0] += ux * s; v[1] += uy * s; }
  if (v) { e.vx += (v[0] - e.vx) * min(1, d * 4); e.vy += (v[1] - e.vy) * min(1, d * 4); }
}

// Called when a boss arrives. Some share their health out between several bodies; e.spare is health still to come.
export function bossStart(g, e) {
  Object.assign(e, { mode: 'wait', mt: 1.2, thr: 0.67, c: 0, n: 0 });
  if (e.k === 'set1' || e.k === 'set2') e.hp /= 2;
  if (e.k === 'teddy') { e.spare = e.hp * 0.5; e.hp *= 0.5; }
}
// Called when a boss dies. The big teddy leaves two small ones behind.
export function split(g, e) {
  if (!e.spare) return; const hp = e.spare / 2; e.spare = 0;
  for (const s of [-1, 1]) { const o = g.add('teddy', e.x + s * 70, e.y); Object.assign(o, { small: 1, spare: 0, hp, max: hp, r: 50, sc: 0.64, kx: s * 420, mt: s > 0 ? 0.8 : 2.2 }); }
}
