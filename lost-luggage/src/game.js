// The rules. No drawing and no sound in here: it only announces what happened through on(type, data),
// so tools/bot.mjs can play thousands of fights without a screen.
import { WEAPONS, PASSIVES, YOU, TUNE, STEP, tunesOf, AFFIX, COMBOS, POWERS, ENEMIES, WAVES, EVENTS, COMBO_TIERS, MODES } from './data.js';
import { DASH_STATS, dashStart, dashTick, dashEnd, dashUpdate } from './dash.js';

export const TAU = Math.PI * 2, DT = 1 / 60;
const { sin, cos, hypot, atan2, min, max, floor, abs, PI, random } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), angDiff = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const CELL = 90, PR = 15;
const pick = (a) => a[(random() * a.length) | 0], rand = (a, b) => a + random() * (b - a);
const weighted = (o) => { let t = 0; for (const k in o) t += o[k]; t *= random(); for (const k in o) if ((t -= o[k]) <= 0) return k; return Object.keys(o)[0]; };

export class Game {
  constructor({ on = () => {}, unlocked = Object.keys(WEAPONS), start = 'marbles', mode = 'mayhem' } = {}) {
    Object.assign(this, { on, unlocked, mode, M: MODES[mode], level: 1, miles: 0, pending: MODES[mode].picks, rich: 0, r: 0, t: 0, phase: 'fight', kills: 0, combo: 0, comboT: 0, bestCombo: 0, tier: 0, hurtBy: '', shake: 0, uid: 1, damage: 0, by: {} });
    this.p = { x: 0, y: 0, vx: 0, vy: 0, hp: 100, inv: 0, dash: 0, dashCd: 0, dx: 1, dy: 0, aim: 0, tx: 1, ty: 0, face: 1, kick: 0, pow: {}, weapons: [], passives: {}, you: {}, dashes: 1, dashMax: 0.95, used: 0 };
    this.stats(); this.take({ w: start, rar: 0, aff: [], lv: 1 }, true); this.next();
  }

  // ------------------------------------------------------------ carrying things
  kgOf(it) { if (!it.w) return 0; const k = WEAPONS[it.w].kg; return it.aff?.includes('feather') ? k / 2 : k; }
  stats() {
    const s = { dmg: 1, rate: 1, size: 1, proj: 0, speed: 1, crit: 0.05, critD: 2, mag: 1, pierce: 0, bounce: 0, leech: 0, hp: 100, kg: 23, luck: 0, burn: 0, boom: 0, armor: 0, revive: 0, miles: 1, regen: 0, dash: 0, ...DASH_STATS }, p = this.p;
    let kg = 0;
    for (const id in p.passives) for (let i = 0; i < p.passives[id]; i++) PASSIVES[id].f(s);
    for (const k in p.you) { if (k === 'armor') s.armor = 1 - (1 - s.armor) * (1 - p.you.armor); else s[k] += p.you[k]; } p.dashMax = 0.95 * (1 - s.dash);
    for (const w of p.weapons) kg += this.kgOf(w);
    this.combos = {}; for (const id in COMBOS) if (COMBOS[id].w.every((k) => p.weapons.some((w) => w.w === k))) this.combos[id] = 1;
    if (this.s && s.hp > this.s.hp) p.hp += s.hp - this.s.hp;
    p.hp = min(p.hp, s.hp); this.s = s; this.kg = Math.round(kg * 10) / 10; return s;
  }
  has(id) { return this.p.weapons.find((w) => w.w === id); }
  fits(it) { return !it.w || !!it.u || this.kg + this.kgOf(it) <= this.s.kg + 0.001; }
  maxed(it) { return it.meal ? false : it.u ? (this.has(it.w)?.up[it.u] || 0) >= TUNE[it.u].cap - 0.001 : it.y ? (this.p.you[it.y] || 0) >= YOU[it.y].cap - 0.001 : it.w ? !!this.has(it.w) : (this.p.passives[it.i] || 0) >= PASSIVES[it.i].max; }
  // one weapon gets a little better
  boost(it) { const w = this.has(it.w); if (!w) return; w.up[it.u] = min(TUNE[it.u].cap, (w.up[it.u] || 0) + it.v); w.lv++; }
  // Everything you take stays with you. Returns false if it would go over the weight limit.
  take(it, quiet) {
    const p = this.p, before = this.combos || {}; if (!this.fits(it)) return false;
    if (it.meal) this.heal(50); else if (it.u) this.boost(it); else if (it.y) p.you[it.y] = min(YOU[it.y].cap, (p.you[it.y] || 0) + it.v);
    else if (it.w) { if (this.has(it.w)) { const t = pick(tunesOf(it.w).filter((u) => !TUNE[u].rare)); this.boost({ w: it.w, u: t, v: TUNE[t].v }); } else p.weapons.push({ w: it.w, rar: it.rar, aff: [...it.aff], lv: 1, up: {}, t: rand(0, 0.4), id: this.uid++ }); }
    else p.passives[it.i] = (p.passives[it.i] || 0) + 1;
    this.stats(); if (!quiet) this.on('take', { it, x: p.x, y: p.y });
    for (const id in this.combos) if (!before[id]) this.on('combo', { id, ...COMBOS[id] }); return true;
  }
  rarity(o = {}) { const luck = this.s.luck + (o.luck || 0) + this.r * 0.05 + (this.per(this.M.luck) || 0), q = random() - luck * 0.09; return max(q < 0.05 ? 3 : q < 0.19 ? 2 : q < 0.48 ? 1 : 0, o.min || 0); }
  // something new: a weapon you don't have, a souvenir or a dash trick. Null if there is nothing left that fits.
  roll(o = {}) {
    const p = this.p, rar = this.rarity(o), souv = (dash) => { const ok = Object.keys(PASSIVES).filter((k) => !!PASSIVES[k].dash === dash && (PASSIVES[k].rare || 0) <= max(rar, 1) && !this.maxed({ i: k })); if (!ok.length) return null; const i = pick(ok); return { i, rar: PASSIVES[i].rare || 0 }; };
    const gun = () => {
      const mine = p.weapons.map((a) => a.w), open = this.unlocked.filter((k) => !mine.includes(k) && this.fits({ w: k })); if (!open.length) return null;
      const mates = Object.values(COMBOS).filter((c) => c.w.filter((k) => mine.includes(k)).length === 1).map((c) => c.w.find((k) => !mine.includes(k))).filter((k) => open.includes(k)), w = random() < 0.3 && mates.length ? pick(mates) : pick(open);
      const keys = Object.keys(AFFIX), aff = []; while (aff.length < rar) { const a = pick(keys); if (!aff.includes(a)) aff.push(a); } return { w, rar, aff, lv: 1 };
    };
    const z = random(), order = z < 0.5 ? [gun, () => souv(true), () => souv(false)] : z < 0.78 ? [() => souv(true), () => souv(false), gun] : [() => souv(false), gun, () => souv(true)]; for (const f of order) { const it = f(); if (it) return it; } return null;
  }
  // a small boost, for one of your weapons or for you
  small(o = {}) {
    const rar = this.rarity(o), p = this.p;
    if (random() < 0.55) { const w = pick(p.weapons), ok = tunesOf(w.w).filter((u) => (TUNE[u].rare || 0) <= rar && !this.maxed({ w: w.w, u })); if (ok.length) { const u = pick(ok), T = TUNE[u]; return { u, w: w.w, rar: T.whole ? max(T.rare, rar) : rar, v: T.whole ? 1 : +(T.v * STEP[rar]).toFixed(3) }; } }
    const ok = Object.keys(YOU).filter((y) => !this.maxed({ y }) && (y !== 'kg' || this.kg > this.s.kg * 0.5)); if (!ok.length) return null; const y = pick(ok); return { y, rar, v: +(YOU[y].v * STEP[rar]).toFixed(3) };
  }

  // ------------------------------------------------------------ air miles and levels
  need() { const l = this.level; return Math.round((2.5 + l * 1.3 + l ** 2 * 0.03) * this.M.miles); }
  earn(n) { this.miles += n; while (this.miles >= this.need()) { this.miles -= this.need(); this.level++; this.pending++; this.on('level', { n: this.level, x: this.p.x, y: this.p.y }); } }
  // Three things to choose from. Mostly small boosts; the longer you go without seeing something new, the likelier it gets.
  offer() {
    const out = [], rich = this.rich > 0, key = (it) => (it.u ? it.w + it.u : it.y ? 'y' + it.y : it.w || it.i || 'meal'), add = (it) => { if (it && !out.some((o) => key(o) === key(it))) out.push(it); };
    if (rich) for (let i = 0; i < 30 && out.length < 3; i++) add(this.roll({ min: 2 }));
    else { const c = this.per(this.M.find) + (this.dry || 0) * 0.025; for (let i = 0; i < 3 && out.length < 2; i++) if (random() < c) add(this.roll({ luck: 0.3 })); this.dry = out.length ? 0 : (this.dry || 0) + 1; }
    for (let i = 0; i < 60 && out.length < 3; i++) add(this.small({ luck: 0.3, min: rich ? 2 : 0 }));
    if (this.p.hp < this.s.hp * 0.4 && !rich && random() < 0.5) out[2] = { meal: 1, rar: 0 }; else if (out.length < 3) add({ meal: 1, rar: 0 });
    return out;
  }
  choose(it) { if (!this.pending) return; this.pending--; this.rich = max(0, this.rich - 1); this.take(it); this.p.inv = max(this.p.inv, 0.6); }

  // ------------------------------------------------------------ rounds
  per(list) { return list[min(this.r, 9) - 1 - (this.r > 9 && this.r % 3 ? 1 : 0)]; }
  hpMul() { const t = this.M.tough; return this.r <= 9 ? t[this.r - 1] : t[7] * 1.6 ** (this.r - 9); }
  next() {
    const p = this.p, r = ++this.r; this.zone = floor((r - 1) / 3) % 3; this.boss = r % 3 === 0;
    Object.assign(this, { W: this.boss ? 1500 : 1750, H: this.boss ? 1060 : 1180, phase: 'fight', time: this.boss ? 0 : 42 + min(r, 9) * 3, len: 42 + min(r, 9) * 3, enemies: [], shots: [], bad: [], lobs: [], zones: [], drops: [], minions: [], marks: [], haz: [], rays: [], beams: [], pillars: [], belts: [], spawnT: 0.4, evT: this.per(this.M.ev) * rand(0.9, 1.2) || 1e9, ev: null, evLeft: 0, caseT: 4, beltK: 1, tilt: 0, tiltA: 0, bossE: null, clearT: 0 });
    this.dashState = null; this.decoy = null; for (const w of p.weapons) w.held = false;
    p.x = this.W / 2; p.y = this.H / 2; p.vx = p.vy = 0; p.inv = 1.2;
    this.cols = Math.ceil(this.W / CELL) + 1; this.rows = Math.ceil(this.H / CELL) + 1; this.grid = Array.from({ length: this.cols * this.rows }, () => []);
    for (let i = 0; i < (this.boss ? 3 : 6); i++) for (let k = 0; k < 20; k++) { const q = { x: rand(170, this.W - 170), y: rand(170, this.H - 170), r: rand(30, 44) }; if (hypot(q.x - p.x, q.y - p.y) > 230 && this.pillars.every((o) => hypot(o.x - q.x, o.y - q.y) > 230)) { this.pillars.push(q); break; } }
    const nb = this.zone === 1 ? 3 : this.boss ? 1 : 2;
    for (let i = 0; i < nb; i++) { const v = i % 2, w = 104, dir = random() < 0.5 ? 1 : -1, slot = (i + 0.7 + random() * 0.6) / (nb + 0.6); this.belts.push(v ? { x: this.W * slot - w / 2, y: 0, w, h: this.H, vx: 0, vy: 95 * dir } : { x: 0, y: this.H * slot - w / 2, w: this.W, h: w, vx: 95 * dir, vy: 0 }); }
    for (let i = 0; i < this.M.first; i++) this.addCase();
    if (this.boss) this.marks.push({ x: this.W / 2, y: 210, t: 2.2, T: 2.2, k: ['carousel', 'trunk', 'customs'][this.zone], big: 1 });
    this.on('round', { r, zone: this.zone, boss: this.boss });
  }
  addCase(x, y, gold) { x ??= rand(90, this.W - 90); y ??= rand(90, this.H - 90); const e = this.add('case', x, y); e.gold = gold || 0; return e; }
  add(k, x, y, elite) {
    const d = ENEMIES[k], m = this.hpMul(), e = { id: this.uid++, k, x: clamp(x, 40, this.W - 40), y: clamp(y, 40, this.H - 40), vx: 0, vy: 0, kx: 0, ky: 0, r: d.r * (elite ? 1.45 : 1), hp: d.hp * m * (elite ? 7 : 1), d: d.d * (1 + 0.14 * (this.r - 1)), sp: d.sp * rand(0.9, 1.1) * (1 + min(0.45, 0.04 * this.r)) * (d.boss ? 1 : this.M.speed), t: random() * 9, cd: rand(0.8, 2), st: 0, flash: 0, burn: 0, bd: 0, chill: 0, frz: 0, show: 0, showT: 0, age: 0, elite: !!elite, boss: !!d.boss, face: 1 };
    if (k === 'case') e.hp = d.hp * (1 + (m - 1) * 0.5); if (d.boss) { e.hp = d.hp * this.M.boss[this.zone] * 6 ** floor((this.r - 1) / 9); this.bossE = e; e.mode = 'wait'; e.mt = 1.2; e.thr = 0.67; }
    e.max = e.hp; this.enemies.push(e); return e;
  }
  spawn(dt) {
    const cap = this.per(this.M.cap), n = this.enemies.length + this.marks.length; this.spawnT -= dt; if (this.spawnT > 0 || n >= cap) return;
    const prog = this.boss ? 0.2 : 1 - this.time / this.len, rate = this.boss ? 0.55 + this.r * 0.05 : (2.2 + this.r * 0.95) * (0.7 + prog * 1.0) * (this.r > 6 ? 1.3 : 1) * this.per(this.M.spawn);
    const tab = WAVES[min(this.r, 9) - 1 - (this.r > 9 && this.r % 3 ? 1 : 0)] || WAVES[7], k = weighted(tab), group = k === 'pack' ? 4 + ((random() * 3) | 0) : k === 'duffel' ? 1 + ((random() * 3) | 0) : 1;
    this.spawnT = group ** 0.75 / rate; const s = this.edge(), elite = !this.boss && group < 4 && this.r >= this.M.elite && random() < 0.008 + this.r * 0.0016;
    for (let i = 0; i < (elite ? 1 : group); i++) this.marks.push({ x: clamp(s.x + rand(-60, 60), 50, this.W - 50), y: clamp(s.y + rand(-60, 60), 50, this.H - 50), t: 0.75 + i * 0.05, T: 0.75, k, elite });
  }
  edge(far = 260) { for (let i = 0; i < 12; i++) { const s = random() < 0.65 ? (random() < 0.5 ? { x: random() < 0.5 ? 60 : this.W - 60, y: rand(60, this.H - 60) } : { x: rand(60, this.W - 60), y: random() < 0.5 ? 60 : this.H - 60 }) : { x: rand(80, this.W - 80), y: rand(80, this.H - 80) }; if (hypot(s.x - this.p.x, s.y - this.p.y) > far) return s; } return { x: 60, y: 60 }; }

  // ------------------------------------------------------------ things that happen to the whole airport
  startEvent(k) {
    this.ev = k; this.evLeft = { turbulence: 8, blackout: 10, belts: 9, plane: 4, golden: 1, stampede: 2, rain: 7 }[k]; this.on('event', { k, ...EVENTS[k] });
    if (k === 'plane') { const y = clamp(this.p.y + rand(-60, 60), 170, this.H - 170); this.haz.push({ k: 'plane', x: 0, y, t: 2.4, T: 2.4, dir: random() < 0.5 ? 1 : -1, hits: [] }); }
    if (k === 'golden') { const s = this.edge(300); this.add('golden', s.x, s.y); }
    if (k === 'stampede') { const v = random() < 0.5, a = random() < 0.5; for (let i = 0; i < 20 + this.r; i++) this.marks.push({ x: v ? (a ? 60 : this.W - 60) : rand(60, this.W - 60), y: v ? rand(60, this.H - 60) : a ? 60 : this.H - 60, t: 1 + random() * 0.9, T: 1, k: 'pack' }); }
    if (k === 'rain') for (let i = 0; i < 26; i++) { const near = random() < 0.4; this.haz.push({ k: 'bag', x: near ? this.p.x + rand(-200, 200) : rand(80, this.W - 80), y: near ? this.p.y + rand(-200, 200) : rand(80, this.H - 80), r: 74, t: 1.1 + i * 0.22, T: 1.1, d: 14, loot: i % 9 === 4 }); }
  }
  events(dt) {
    if (this.ev && (this.evLeft -= dt) <= 0) { this.on('eventEnd', { k: this.ev }); this.ev = null; this.beltK = 1; }
    if (!this.ev && !this.boss && (this.evT -= dt) <= 0 && this.time > 7) { this.evT = this.per(this.M.ev) * rand(0.75, 1.15); const o = Object.keys(EVENTS).filter((k) => k !== this.lastEv && this.r >= this.M.events[k]); this.startEvent((this.lastEv = pick(o))); }
    this.beltK = this.ev === 'belts' ? 4.2 : 1;
    const tt = this.ev === 'turbulence' ? 1 : 0; this.tilt += (tt - this.tilt) * dt * 2; this.tiltA = this.t * 0.9;
  }

  // ------------------------------------------------------------ hurting things
  hit(e, d, o = {}) {
    if (e.dead || e.air) return; const s = this.s, w = o.w, a = o.s?.aff;
    let crit = false; if (!o.dot && random() < s.crit + (a?.lucky ? 0.2 : 0) + (o.s?.crit || 0)) { crit = true; d *= s.critD; }
    if (o.zap && this.combos.coldfront && e.frz > 0) { d *= 3; e.frz = 0; this.on('shatter', { x: e.x, y: e.y, r: e.r }); }
    const real = min(d, e.hp), src = w?.w || o.by || 'other'; this.damage += real; this.by[src] = (this.by[src] || 0) + real; e.hp -= d; e.show += d; e.flash = max(e.flash, o.dot ? 0.03 : 0.08); if (crit) e.crit = true; if (e.showT <= 0) e.showT = o.dot ? 0.28 : 0.07;
    if (o.k) { const m = e.boss ? 0.03 : e.elite ? 0.35 : e.k === 'case' ? 0 : 20 / e.r; e.kx += o.kx * o.k * m; e.ky += o.ky * o.k * m; }
    if (!o.dot) {
      if (o.fire || a?.scorched || (s.burn && random() < s.burn)) { e.burn = 2.4; e.bd = max(e.bd, (o.fire ? 5 : 7) * s.dmg * this.hpMul() ** 0.35); }
      if (o.ice || a?.frozen) { e.chill = 2.2; if (!e.boss && (o.ice || random() < 0.16)) e.frz = max(e.frz, o.ice || 0.8); }
      if (!o.proc && a) {
        const pr = o.weak ? 0.12 : 1; // rapid weapons roll these far less often
        if (a.volatile && random() < 0.26 * pr) this.boom(e.x, e.y, 62, d * 0.45 + 5 * s.dmg, { w, proc: 1, small: 1 });
        if (a.live && random() < 0.26 * pr) this.zap(e.x, e.y, d * 0.4 + 4 * s.dmg, 3, { w, proc: 1, skip: e });
        if (a.thirsty && random() < 0.03 * pr) this.heal(1);
      }
    }
    this.on('hit', { x: e.x, y: e.y, w: w?.w, crit, dot: o.dot, k: e.k, a: o.kx !== undefined ? atan2(o.ky, o.kx) : null });
    if (e.hp <= 0) this.kill(e);
  }
  kill(e) {
    if (e.dead) return; e.dead = true; const s = this.s, D = ENEMIES[e.k], p = this.p; this.on('die', { x: e.x, y: e.y, k: e.k, r: e.r, elite: e.elite, boss: e.boss, vx: e.kx, vy: e.ky });
    if (e.k !== 'case') { this.kills++; this.combo++; this.comboT = 2.6; this.bestCombo = max(this.bestCombo, this.combo); const T = COMBO_TIERS[this.tier]; if (T && this.combo >= T[0]) { this.tier++; this.on('tier', { n: T[1], i: this.tier }); if (this.tier > 1) this.power(e.x, e.y); } }
    let c = D.coin * s.miles * (e.elite ? 6 : 1) * (D.coin < 3 ? 0.3 : 0.7) * (this.p.pow.gold > 0 ? 3 : 1) * (1 + min(1, this.combo / 250)) / (1 + 0.25 * (this.r - 1)) / (this.mode === 'regular' ? 0.6 : 1); c = floor(c + random());
    const big = c > 24 ? 5 : 1; for (let i = 0; i < min(26, c / big); i++) this.dropAt('mile', e.x, e.y, { v: big });
    if (s.boom && random() < s.boom) this.boom(e.x, e.y, 78, 14 * s.dmg * this.hpMul() ** 0.4, { by: 'battery', proc: 1 });
    if (s.leech && random() < s.leech) this.heal(1);
    if (e.k === 'vanity') for (let i = 0; i < 3; i++) { const a = random() * TAU, q = this.add('cube', e.x + cos(a) * 12, e.y + sin(a) * 12); q.kx = cos(a) * 320; q.ky = sin(a) * 320; }
    if (e.k === 'crate') this.haz.push({ k: 'fuse', x: e.x, y: e.y, r: 105, t: 0.45, T: 0.45, d: 18 });
    if (e.k === 'case' || e.elite || e.k === 'golden') { const sure = e.k === 'golden' || (e.gold && random() < 0.5); if (sure || random() < this.M.loot) this.item(e, { min: e.k === 'golden' ? 2 : 0, luck: e.elite ? 0.8 : 0 }); else { const n = Math.ceil(this.need() * (e.elite ? 0.3 : 0.16)), v = Math.ceil(n / 10); for (let i = 0; i < n; i += v) this.dropAt('mile', e.x, e.y, { v }); } if (random() < (e.elite ? 0.6 : 0.22) * this.M.power) this.power(e.x, e.y); }
    else if (!e.boss && random() < 0.011 * this.M.power) this.power(e.x, e.y); else if (!e.boss && random() < 0.007) this.dropAt('heal', e.x, e.y);
    if (e.boss) { this.bossE = null; this.item(e, { min: 3 }); this.dropAt('heal', e.x, e.y); this.dropAt('heal', e.x, e.y); if (e.held) this.release(e); this.pending++; this.rich++; this.on('level', { n: this.level, boss: 1, x: p.x, y: p.y }); this.endRound(); }
  }
  item(e, o) { const it = this.roll(o); if (it) this.dropAt('item', e.x, e.y, { it }); }
  release(e) { e.held.held = false; this.on('returned', { w: e.held, x: e.x, y: e.y }); e.held = null; }
  power(x, y) { let k = pick(Object.keys(POWERS)); if (k === 'sandwich' && this.p.hp > this.s.hp * 0.85) k = 'coffee'; if (k === 'alarm' && random() < 0.6) k = 'triple'; this.dropAt('power', x, y, { p: k }); }
  dropAt(k, x, y, o = {}) { const a = random() * TAU, v = rand(60, 260) * (k === 'mile' ? 1 : 0.8); this.drops.push({ k, x, y, vx: cos(a) * v, vy: sin(a) * v, t: 0, id: this.uid++, ...o }); }
  heal(n) { const p = this.p; if (p.hp >= this.s.hp || p.hp <= 0) return; p.hp = min(this.s.hp, p.hp + n); this.on('heal', { n, x: p.x, y: p.y }); }
  boom(x, y, r, d, o = {}) { if (!o.raw) r *= this.s.size ** 0.6; this.on('boom', { x, y, r, small: o.small, ice: o.ice, c: o.c }); this.near(x, y, r, (e, q) => { const n = q || 1; this.hit(e, d, { ...o, k: o.k ?? 260, kx: (e.x - x) / n, ky: (e.y - y) / n }); }); }
  zap(x, y, d, jumps, o = {}) {
    const pts = [[x, y]], seen = new Set(o.skip ? [o.skip] : []); let R = o.first || 230;
    for (let i = 0; i < jumps; i++) { const e = this.closest(x, y, R, seen); if (!e) break; seen.add(e); x = e.x; y = e.y; pts.push([x, y]); this.hit(e, d, { ...o, zap: 1, k: 40, kx: 0, ky: 0 }); R = 210; }
    if (pts.length > 1) this.on('zap', { pts });
  }
  hurt(d, src, x, y) {
    const p = this.p; if (p.inv > 0 || p.dash > 0 || p.pow.cart > 0 || this.phase !== 'fight') return; if (p.pow.giant > 0) d *= 0.4; d *= (1 - this.s.armor) * (src === 'plane' ? 1 : this.M.bite * (this.boss ? this.M.bossBite : 1));
    p.hp -= d; p.inv = 0.6; this.hurtBy = src; this.combo = floor(this.combo / 2); this.tier = COMBO_TIERS.filter((q) => q[0] <= this.combo).length;
    if (x !== undefined) { const n = hypot(p.x - x, p.y - y) || 1; p.vx += ((p.x - x) / n) * 340; p.vy += ((p.y - y) / n) * 340; }
    this.on('hurt', { d, x: p.x, y: p.y });
    if (p.hp <= 0) { if (this.s.revive > p.used) { p.used++; p.hp = this.s.hp * 0.6; p.inv = 2.5; this.bad.length = 0; this.boom(p.x, p.y, 420, 120 * this.hpMul(), { k: 900, raw: 1 }); this.on('revive', { x: p.x, y: p.y }); } else { p.hp = 0; this.phase = 'dead'; this.on('dead', { by: src, x: p.x, y: p.y }); } }
  }

  // ------------------------------------------------------------ looking things up
  near(x, y, r, f) {
    const R = r + 95, a = clamp(floor((x - R) / CELL), 0, this.cols - 1), b = clamp(floor((x + R) / CELL), 0, this.cols - 1), c = clamp(floor((y - R) / CELL), 0, this.rows - 1), d = clamp(floor((y + R) / CELL), 0, this.rows - 1);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const g = this.grid[j * this.cols + i]; for (let k = 0; k < g.length; k++) { const e = g[k]; if (e.dead || e.air) continue; const q = hypot(e.x - x, e.y - y); if (q < r + e.r && f(e, q) === true) return; } }
  }
  closest(x, y, r, skip, cases) { let b = null, bd = r; const seen = skip instanceof Set ? skip : null; this.near(x, y, r, (e, q) => { if (q < bd && !(seen && seen.has(e)) && (cases || e.k !== 'case')) { b = e; bd = q; } }); return b; }

  // ------------------------------------------------------------ your junk, firing
  calc(w) {
    const s = this.s, W = WEAPONS[w.w], aff = {}; for (const a of w.aff) aff[a] = 1; const pow = this.p.pow;
    const u = w.up, rf = s.rate * (1 + (u.rate || 0)) * (aff.caffeinated ? 1.4 : 1) * (pow.coffee > 0 ? 2 : 1);
    return { aff, d: W.dmg * s.dmg * (1 + (u.dmg || 0)) * (aff.oversized ? 1.25 : 1) * (1 + 0.06 * w.rar), n: s.proj + (u.n || 0) + (aff.twin ? 1 : 0) + (pow.triple > 0 ? 2 : 0), size: s.size * (1 + (u.size || 0)) * (aff.oversized ? 1.5 : 1) * (aff.bouncy ? 1.12 : 1), rf, cd: W.cd / rf, crit: u.crit || 0, pierce: s.pierce + (u.pierce || 0), bounce: s.bounce + (u.bounce || 0) + (aff.bouncy ? 2 : 0), home: aff.haunted ? 5 : 0 };
  }
  shoot(w, s, o) {
    if (this.shots.length > 900) return; const p = this.p, a = o.a ?? p.aim, q = 20;
    this.shots.push({ k: o.k, x: o.x ?? p.x + cos(a) * q, y: o.y ?? p.y - 4 + sin(a) * q, vx: cos(a) * o.v, vy: sin(a) * o.v, r: o.r * (o.fix ? 1 : s.size), r0: o.r * s.size, d: o.d ?? s.d, life: o.life, max: o.life, pierce: (o.pierce || 0) + s.pierce, bounce: (o.bounce || 0) + s.bounce, home: o.home ?? s.home, grow: o.grow || 0, kb: o.kb ?? 90, w, s, hits: [], fire: o.fire, weak: o.weak, rot: a, t: 0, back: o.back, zapT: 0, n: 0 });
  }
  lob(o) { this.lobs.push({ t: 0, x0: o.x, y0: o.y, ...o }); }
  fire(w, s, k = w.w) {
    const p = this.p, A = p.aim, C = this.combos, n = s.n + 1, fan = (c, step) => Array.from({ length: c }, (_, i) => A + (i - (c - 1) / 2) * step);
    switch (k) {
      case 'dryer': for (let i = 0; i < min(4, n); i++) this.shoot(w, s, { k: 'flame', a: A + rand(-0.2, 0.2) * (1 + s.n * 0.35), v: rand(400, 500) * (C.aerosol ? 1.55 : 1), r: 9, fix: 0, grow: 48, life: rand(0.36, 0.46), pierce: 99, kb: 26, fire: 1, weak: 1, home: 0, d: s.d }); break;
      case 'marbles': for (const a of fan(n + 2, 0.13)) this.shoot(w, s, { k: 'marble', a: a + rand(-0.04, 0.04), v: rand(560, 640), r: 7, life: 1.7, bounce: 3, pierce: 1 }); break;
      case 'needles': for (const a of fan(n, 0.09)) this.shoot(w, s, { k: 'needle', a: a + rand(-0.06, 0.06), v: 980, r: 5, life: 0.62, pierce: 0, kb: 45, weak: 1 }); break;
      case 'ducks': for (let i = 0; i < n; i++) if (this.minions.length < 60) { const a = random() * TAU; this.minions.push({ k: 'duck', x: p.x, y: p.y, vx: cos(a) * 160, vy: sin(a) * 160, t: 0, life: 7, w, s }); } break;
      case 'bowling': for (const a of fan(n, 0.22)) this.shoot(w, s, { k: 'bowl', a, v: 500, r: 21, life: 2.1, pierce: 999, bounce: 1, kb: 420 }); break;
      case 'globe': { const r = 165 * s.size; this.on('nova', { x: p.x, y: p.y, r }); this.near(p.x, p.y, r, (e, q) => { this.hit(e, s.d * (1 + s.n * 0.3), { w, s, ice: 1.15, k: 60, kx: (e.x - p.x) / (q || 1), ky: (e.y - p.y) / (q || 1) }); }); break; }
      case 'golf': for (let i = 0; i < min(4, n); i++) { const a = A + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0), r = 128 * s.size; this.on('swing', { x: p.x, y: p.y, a, r }); this.near(p.x, p.y, r, (e, q) => { if (abs(angDiff(atan2(e.y - p.y, e.x - p.x), a)) < 1.35 || q < 30) { this.hit(e, s.d, { w, s, k: 1150, kx: cos(a), ky: sin(a) }); if (!e.boss && !e.dead) e.fly = 0.45; } }); for (const b of this.bad) if (!b.dead && hypot(b.x - p.x, b.y - p.y) < r + 20) { b.dead = true; this.shoot(w, s, { k: 'ball', x: b.x, y: b.y, a, v: 900, r: 8, life: 1, d: s.d * 0.5 }); } if (C.range) for (let j = 0; j < 7; j++) this.shoot(w, s, { k: 'marble', a: a + rand(-0.5, 0.5), v: rand(640, 860), r: 7, life: 1.3, bounce: 3, d: 8 * this.s.dmg }); } break;
      case 'adapter': for (let i = 0; i < min(5, n); i++) { const e = i ? this.closest(p.x + rand(-200, 200), p.y + rand(-200, 200), 330) : this.closest(p.tx, p.ty, 150) || this.closest(p.x, p.y, 370); if (e && hypot(e.x - p.x, e.y - p.y) < 480) { const m = new Set([e]); this.on('zap', { pts: [[p.x, p.y - 8], [e.x, e.y]], own: 1 }); this.hit(e, s.d, { w, s, zap: 1, k: 60, kx: 0, ky: 0 }); this.zap(e.x, e.y, s.d * 0.8, 3 + s.n + floor(w.lv / 2), { w, s, skip: e }); } } break;
      case 'boomerang': for (const a of fan(n, 0.4)) this.shoot(w, s, { k: 'rang', a, v: 720, r: 15, life: 2.2, pierce: 999, back: 1, kb: 80, home: 0 }); break;
      case 'toaster': { const c = (6 + n * 2) * (C.breakfast ? 2 : 1), o = this.t * 1.7; for (let i = 0; i < c; i++) this.shoot(w, s, { k: 'toast', a: o + (i / c) * TAU, x: p.x, y: p.y, v: 430, r: 11, life: 0.95, pierce: 1 }); break; }
      case 'hairspray': for (let i = 0; i < n; i++) this.lob({ k: 'can', w, s, x: p.x, y: p.y, tx: p.tx + (i ? rand(-90, 90) : 0), ty: p.ty + (i ? rand(-90, 90) : 0), T: 0.5 + i * 0.06, r: 92 * s.size, d: s.d, cap: 470 }); break;
      case 'perfume': for (let i = 0; i < min(4, n); i++) this.zones.push({ k: 'gas', x: p.x + (i ? rand(-60, 60) : 0), y: p.y + (i ? rand(-60, 60) : 0), r: 50 * s.size, t: 2.6, T: 2.6, d: s.d, tick: 0, w, s }); if (this.zones.length > 80) this.zones.splice(0, this.zones.length - 80); break;
      case 'fireworks': for (let i = 0; i < n + 1; i++) this.shoot(w, s, { k: 'rocket', a: A + rand(-0.9, 0.9), v: 420, r: 8, life: 2.2, home: 5.5 }); break;
      case 'mic': for (const a of C.karaoke ? Array.from({ length: 6 + n }, (_, i) => A + (i / (6 + n)) * TAU) : fan(n, 0.5)) this.shoot(w, s, { k: 'wave', a, v: 470, r: 20, grow: 75, life: 0.75, pierce: 999, kb: 520, home: 0 }); break;
      case 'clock': { this.on('ring', { x: p.x, y: p.y }); for (const e of this.enemies) if (!e.dead && e.k !== 'case' && hypot(e.x - p.x, e.y - p.y) < 620) { this.hit(e, s.d * (1 + s.n * 0.3), { w, s, k: 0, kx: 0, ky: 0 }); e.frz = max(e.frz, e.boss ? 0.35 : 1.1); } this.bad.length = 0; if (C.breakfast) { const t = this.has('toaster'); if (t) this.fire(t, this.calc(t)); } break; }
      case 'vacuum': for (let i = 0; i < min(4, n); i++) this.lob({ k: 'hole', w, s, x: p.x, y: p.y, tx: p.tx + (i ? rand(-190, 190) : 0), ty: p.ty + (i ? rand(-190, 190) : 0), T: 0.45, r: 190 * s.size, d: s.d, cap: 430 }); break;
      case 'package': for (let i = 0; i < min(5, n); i++) this.surprise(w, s); break;
    }
  }
  surprise(w, s) { const ok = ['marbles', 'ducks', 'bowling', 'globe', 'golf', 'adapter', 'boomerang', 'toaster', 'hairspray', 'fireworks', 'mic', 'vacuum'], k = pick(ok), v = { ...s, d: WEAPONS[k].dmg * this.s.dmg * (1 + (w.up.dmg || 0)), n: 0 }; this.on('surprise', { k, x: this.p.x, y: this.p.y }); this.on('fire', { k, x: this.p.x, y: this.p.y, a: this.p.aim }); this.fire(w, v, k); }

  weapons(dt) {
    const p = this.p; this.beams = []; let cats = 0;
    for (const w of p.weapons) {
      if (w.held) { w.pos = null; continue; } const s = this.calc(w); w.spin = (w.spin || 0) + dt;
      if (w.w === 'umbrella') {
        const c = 2 + s.n, R = 78 + 14 * s.size; w.pos = []; w.ht ||= {}; w.nt = (w.nt || 0) - dt;
        for (let i = 0; i < c; i++) { const a = w.spin * 3.1 * (s.aff.caffeinated ? 1.4 : 1) + (i / c) * TAU, x = p.x + cos(a) * R, y = p.y + sin(a) * R, rr = 25 * s.size; w.pos.push([x, y, a, rr]); this.near(x, y, rr, (e, q) => { if ((w.ht[e.id] || 0) < this.t) { w.ht[e.id] = this.t + 0.38 / s.rf; this.hit(e, s.d, { w, s, k: 380, kx: cos(a), ky: sin(a) }); } }); for (const b of this.bad) if (!b.dead && hypot(b.x - x, b.y - y) < rr + b.r) { b.dead = true; this.on('block', { x: b.x, y: b.y }); } if (this.combos.acupuncture && w.nt <= 0) this.shoot(w, s, { k: 'needle', x, y, a, v: 850, r: 5, life: 0.5, d: 3 * this.s.dmg, weak: 1, kb: 40 }); }
        if (w.nt <= 0) w.nt = 0.13; if (random() < 0.01) w.ht = {}; continue;
      }
      if (w.w === 'disco') {
        const c = (3 + s.n) * (this.combos.karaoke ? 2 : 1), L = 265 * s.size; w.t -= dt; const go = w.t <= 0; if (go) w.t = 0.1 / s.rf;
        for (let i = 0; i < c; i++) { const a = w.spin * 1.35 + (i / c) * TAU, ux = cos(a), uy = sin(a); this.beams.push({ x: p.x, y: p.y - 6, a, L, i }); if (go) this.near(p.x + (ux * L) / 2, p.y + (uy * L) / 2, L / 2, (e) => { const rx = e.x - p.x, ry = e.y - p.y, al = rx * ux + ry * uy; if (al > 0 && al < L + e.r && abs(rx * uy - ry * ux) < e.r + 7) this.hit(e, s.d, { w, s, k: 20, kx: ux, ky: uy, weak: 1 }); }); } continue;
      }
      if (w.w === 'cat') { cats += 1; const want = 1 + s.n + (this.combos.catnip ? 2 : 0); let have = 0; for (const m of this.minions) if (m.k === 'cat' && m.w === w) { m.s = s; if (++have > want) m.life = 0; } if (have < want) this.minions.push({ k: 'cat', x: p.x, y: p.y, vx: 0, vy: 0, t: random(), life: 1e9, w, s, cd: 0, hue: have }); continue; }
      w.t -= dt; if (w.t > 0) continue;
      if (w.w === 'adapter' && !this.closest(p.x, p.y, 380)) { w.t = 0.1; continue; }
      w.t = max(w.t + s.cd, 0); if (w.w === 'clock' && this.combos.breakfast) w.t *= 0.6; this.on('fire', { k: w.w, x: p.x, y: p.y, a: p.aim }); this.fire(w, s); w.kick = 1; p.kick = 1;
    }
  }
  bounceOff(b, r) {
    let h = false; if (b.x < 30 + r) { b.x = 30 + r; b.vx = abs(b.vx); h = true; } else if (b.x > this.W - 30 - r) { b.x = this.W - 30 - r; b.vx = -abs(b.vx); h = true; } if (b.y < 30 + r) { b.y = 30 + r; b.vy = abs(b.vy); h = true; } else if (b.y > this.H - 30 - r) { b.y = this.H - 30 - r; b.vy = -abs(b.vy); h = true; }
    for (const q of this.pillars) { const dx = b.x - q.x, dy = b.y - q.y, d = hypot(dx, dy); if (d < q.r + r) { const nx = dx / (d || 1), ny = dy / (d || 1), v = b.vx * nx + b.vy * ny; b.x = q.x + nx * (q.r + r); b.y = q.y + ny * (q.r + r); if (v < 0) { b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; } h = true; } } return h;
  }
  moveShots(dt) {
    const p = this.p, pop = (b) => { if (b.dead) return; b.dead = true; if (b.k === 'rocket') this.boom(b.x, b.y, 72 * b.s.size, b.d, { w: b.w, s: b.s, c: 1 }); };
    for (const b of this.shots) {
      b.t += dt; b.life -= dt; if (b.life <= 0) { pop(b); continue; }
      if (b.home) { const e = this.closest(b.x, b.y, 330); if (e) { const v = hypot(b.vx, b.vy), a = atan2(b.vy, b.vx), na = a + clamp(angDiff(atan2(e.y - b.y, e.x - b.x), a), -b.home * dt, b.home * dt); b.vx = cos(na) * v; b.vy = sin(na) * v; } }
      if (b.k === 'rocket') { b.vx *= 1 + 1.1 * dt; b.vy *= 1 + 1.1 * dt; }
      if (b.back) { const v = 720; if (b.back === 1) { b.vx *= 1 - 2.6 * dt; b.vy *= 1 - 2.6 * dt; if (b.t > 0.42) { b.back = 2; b.hits.length = 0; } } else { const dx = p.x - b.x, dy = p.y - b.y, q = hypot(dx, dy) || 1, k = min(1, dt * 7); b.vx += ((dx / q) * v - b.vx) * k; b.vy += ((dy / q) * v - b.vy) * k; if (q < 26) { b.dead = true; b.w.t = min(b.w.t, 0.12); continue; } } if (this.combos.livewire && (b.zapT -= dt) <= 0) { b.zapT = 0.16; this.zap(b.x, b.y, 6 * this.s.dmg, 2, { w: b.w, proc: 1, first: 130 }); } }
      if (b.grow) b.r += b.grow * b.s.size * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot = atan2(b.vy, b.vx);
      if (b.k !== 'wave' && !b.back && this.bounceOff(b, b.k === 'flame' ? 4 : b.r * 0.7)) { if (b.k === 'flame') b.life -= 0.1; else if (b.bounce-- <= 0) { pop(b); continue; } else { b.hits.length = 0; this.on('bounce', { x: b.x, y: b.y, k: b.k }); } }
      this.near(b.x, b.y, b.r, (e, q) => {
        if (b.hits.includes(e.id)) return; b.hits.push(e.id); if (b.k === 'rocket') { pop(b); return true; }
        const v = hypot(b.vx, b.vy) || 1; this.hit(e, b.d, { w: b.w, s: b.s, k: b.kb, kx: b.vx / v, ky: b.vy / v, fire: b.fire, weak: b.weak });
        if (b.k === 'bowl') { b.n++; if (b.n === 6) this.on('strike', { x: b.x, y: b.y }); if (this.combos.houseballs && b.n % 2) for (let i = 0; i < 2; i++) this.shoot(b.w, b.s, { k: 'marble', x: b.x, y: b.y, a: random() * TAU, v: 560, r: 7, life: 1.1, bounce: 2, d: 8 * this.s.dmg }); }
        if (b.k === 'flame' && this.combos.aerosol && random() < 0.035) this.boom(e.x, e.y, 66, 13 * this.s.dmg, { proc: 1, small: 1, w: b.w });
        if (b.pierce-- <= 0) { b.dead = true; return true; }
      });
    }
    this.shots = this.shots.filter((b) => !b.dead);
    for (const l of this.lobs) {
      if (l.cap) { const dx = l.tx - l.x0, dy = l.ty - l.y0, q = hypot(dx, dy); if (q > l.cap) { l.tx = l.x0 + (dx / q) * l.cap; l.ty = l.y0 + (dy / q) * l.cap; } l.cap = 0; }
      l.t += dt; const k = min(1, l.t / l.T); l.x = l.x0 + (l.tx - l.x0) * k; l.y = l.y0 + (l.ty - l.y0) * k; l.z = sin(k * PI) * 70; if (k < 1) continue; l.dead = true;
      if (l.k === 'hole') this.zones.push({ k: 'hole', x: l.x, y: l.y, r: l.r, t: 2.1, T: 2.1, d: l.d, tick: 0, w: l.w, s: l.s }); else this.boom(l.x, l.y, l.r, l.d, { w: l.w, s: l.s, k: 420, raw: 1 });
    }
    this.lobs = this.lobs.filter((l) => !l.dead);
    for (const z of this.zones) {
      z.t -= dt; z.tick -= dt;
      if (z.k === 'hole') this.near(z.x, z.y, z.r, (e, q) => { if (e.boss || e.k === 'case') return; const f = (1 - q / (z.r + e.r)) * 1500 + 420; e.kx += ((z.x - e.x) / (q || 1)) * f * dt; e.ky += ((z.y - e.y) / (q || 1)) * f * dt; });
      if (z.tick <= 0) { z.tick = 0.25; if (z.k === 'peel') this.near(z.x, z.y, z.r, (e) => { if (e.k === 'case' || e.boss) return; e.frz = max(e.frz, 1); e.kx += rand(-400, 400); e.ky += rand(-400, 400); this.hit(e, 8 * this.s.dmg, { proc: 1 }); this.on('slip', { x: e.x, y: e.y }); z.uses = (z.uses || 0) + 1; if (z.uses > 3) { z.t = 0; return true; } }); else this.near(z.x, z.y, z.k === 'hole' ? z.r * 0.55 : z.r, (e) => { this.hit(e, z.d * 0.25 * (z.k === 'hole' ? 1.2 : 1), { w: z.w, s: z.s, weak: 1 }); }); }
      if (z.t <= 0 && z.k === 'hole') { this.boom(z.x, z.y, z.r * 0.7, z.d * 1.8, { w: z.w, s: z.s, k: 700, raw: 1 }); if (this.combos.donotopen) for (let i = 0; i < 3; i++) this.surprise(z.w, z.s); }
    }
    this.zones = this.zones.filter((z) => z.t > 0);
  }
  moveMinions(dt) {
    const p = this.p; for (const m of this.minions) {
      m.t += dt; m.life -= dt;
      if (m.k === 'duck') {
        const e = this.closest(m.x, m.y, 420), q = e ? hypot(e.x - m.x, e.y - m.y) : 1; if (e) { m.vx += (((e.x - m.x) / q) * 270 - m.vx) * dt * 5; m.vy += (((e.y - m.y) / q) * 270 - m.vy) * dt * 5; } else { m.vx *= 1 - dt * 3; m.vy *= 1 - dt * 3; }
        if ((e && q < e.r + 16) || m.life <= 0) { m.life = 0; this.boom(m.x, m.y, 74 * m.s.size, m.s.d, { w: m.w, s: m.s }); this.on('quack', { x: m.x, y: m.y }); if (this.combos.duckcover) this.shoot(m.w, m.s, { k: 'rocket', x: m.x, y: m.y, a: random() * TAU, v: 420, r: 8, life: 1.8, home: 6, d: 18 * this.s.dmg }); }
      } else {
        m.cd -= dt; const f = this.combos.catnip ? 1.5 : 1; if (!m.e || m.e.dead || hypot(m.e.x - p.x, m.e.y - p.y) > 520) m.e = this.closest(p.x + rand(-170, 170), p.y + rand(-170, 170), 330);
        const tx = m.e ? m.e.x : p.x + cos(this.t * 0.8 + m.hue * 2) * 70, ty = m.e ? m.e.y : p.y + sin(this.t * 0.8 + m.hue * 2) * 70, q = hypot(tx - m.x, ty - m.y) || 1, v = min(m.e ? 620 * f : 330, q * 7); if (m.cd <= 0 || !m.e) { m.vx += (((tx - m.x) / q) * v - m.vx) * dt * 11; m.vy += (((ty - m.y) / q) * v - m.vy) * dt * 11; }
        if (m.e && m.cd <= 0 && q < m.e.r + 22 * m.s.size) { this.hit(m.e, m.s.d, { w: m.w, s: m.s, k: 220, kx: m.vx / v, ky: m.vy / v }); this.on('scratch', { x: m.e.x, y: m.e.y }); m.cd = 0.3 / f / m.s.rf; const a = random() * TAU; m.vx = cos(a) * 330; m.vy = sin(a) * 330; if (random() < 0.4) m.e = null; if (this.combos.catnip && random() < 0.4) this.zones.push({ k: 'gas', x: m.x, y: m.y, r: 42, t: 1.6, T: 1.6, d: 13 * this.s.dmg, tick: 0, w: m.w, s: m.s }); }
      }
      m.x = clamp(m.x + m.vx * dt, 34, this.W - 34); m.y = clamp(m.y + m.vy * dt, 34, this.H - 34);
    }
    this.minions = this.minions.filter((m) => m.life > 0);
  }

  // ------------------------------------------------------------ them
  bullet(x, y, a, v, o = {}) { if (this.bad.length < 420) this.bad.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, r: o.r || 8, d: (o.d || 9) * (1 + 0.06 * (this.r - 1)), k: o.k || 'orb', life: o.life || 5, src: o.src, t: 0 }); }
  moveEnemies(dt) {
    const p = this.p; for (const g of this.grid) g.length = 0;
    for (const e of this.enemies) { const i = clamp(floor(e.x / CELL), 0, this.cols - 1), j = clamp(floor(e.y / CELL), 0, this.rows - 1); this.grid[j * this.cols + i].push(e); }
    const stop = p.pow.stop > 0;
    for (const e of this.enemies) {
      e.flash -= dt; e.age += dt; if (e.showT > 0 && (e.showT -= dt) <= 0) { this.on('num', { x: e.x, y: e.y - e.r, n: e.show, crit: e.crit }); e.show = 0; e.crit = false; }
      if (e.dead || e.k === 'case') continue;
      if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = 0.3; this.hit(e, e.bd * 0.3, { by: 'fire', dot: 1 }); if (e.dead) continue; } }
      e.x += e.kx * dt; e.y += e.ky * dt; const fr = 1 - min(1, (e.fly > 0 ? 2.2 : 6.5) * dt); e.kx *= fr; e.ky *= fr;
      if (e.fly > 0) { e.fly -= dt; const v = hypot(e.kx, e.ky); if (v > 260) this.near(e.x, e.y, e.r, (o) => { if (o !== e && !(o.fly > 0)) { this.hit(o, 14 * this.s.dmg, { by: 'thrown', proc: 1, k: v * 0.7, kx: e.kx / v, ky: e.ky / v }); o.fly = 0.25; } }); if (this.bounceOff({ get x() { return e.x; }, set x(v) { e.x = v; }, get y() { return e.y; }, set y(v) { e.y = v; }, get vx() { return e.kx; }, set vx(v) { e.kx = v; }, get vy() { return e.ky; }, set vy(v) { e.ky = v; } }, e.r)) this.hit(e, 10 * this.s.dmg, { proc: 1 }); if (e.dead) continue; }
      if (stop) continue; if (e.frz > 0) { e.frz -= dt; continue; }
      const sl = e.chill > 0 ? ((e.chill -= dt), 0.55) : 1, d = dt * sl; e.t += d; e.cd -= d; const T = (!e.boss && e.k !== 'golden' && this.decoy) || p, dx = T.x - e.x, dy = T.y - e.y, q = hypot(dx, dy) || 1, ux = dx / q, uy = dy / q; let vx = ux * e.sp, vy = uy * e.sp; if (abs(dx) > 6) e.face = dx > 0 ? 1 : -1;
      if (e.boss) this.bossAI(e, d, ux, uy, q); else {
        switch (e.k) {
          case 'pack': { const w = sin(e.t * 5 + e.id) * 0.7; vx = (ux * cos(w) - uy * sin(w)) * e.sp; vy = (uy * cos(w) + ux * sin(w)) * e.sp; break; }
          case 'roller': if (e.st === 0) { if (e.cd <= 0 && q < 430) { e.st = 1; e.w = 0.55; e.a = atan2(dy, dx); } } else if (e.st === 1) { vx = -cos(e.a) * 40; vy = -sin(e.a) * 40; if (e.w > 0.2) e.a += clamp(angDiff(atan2(dy, dx), e.a), -3 * d, 3 * d); if ((e.w -= d) <= 0) { e.st = 2; e.w = 0.62; this.on('charge', { x: e.x, y: e.y }); } } else { vx = cos(e.a) * 640; vy = sin(e.a) * 640; if ((e.w -= d) <= 0) { e.st = 0; e.cd = rand(1.4, 2.6); } } break;
          case 'brief': { const g = q < 250 ? -1 : q > 390 ? 1 : 0, o = e.id % 2 ? 1 : -1; vx = (ux * g - uy * 0.7 * o) * e.sp; vy = (uy * g + ux * 0.7 * o) * e.sp; if (e.cd <= 0) { e.cd = rand(1.9, 2.7); e.st = 0.25; const c = e.elite ? 5 : 1; for (let i = 0; i < c; i++) this.bullet(e.x, e.y, atan2(dy, dx) + (i - (c - 1) / 2) * 0.2, 285, { k: 'plane', src: e.k }); this.on('spit', { x: e.x, y: e.y, k: e.k }); } e.st = max(0, e.st - d); break; }
          case 'shell': if (e.cd < 0.45 && q < 520) { vx *= 0.1; vy *= 0.1; e.st = 1; } else e.st = 0; if (e.cd <= 0) { e.cd = rand(2.8, 3.8); if (q < 560) { const c = e.elite ? 9 : 5; for (let i = 0; i < c; i++) this.bullet(e.x, e.y, atan2(dy, dx) + (i - (c - 1) / 2) * 0.24, 225, { k: 'sock', r: 9, d: 10, src: e.k }); this.on('spit', { x: e.x, y: e.y, k: e.k }); } } break;
          case 'crate': if (q < 70 && !e.st) { e.st = 1; this.kill(e); continue; } break;
          case 'golden': { let a = atan2(-uy, -ux) + sin(e.t * 2) * 0.9; const m = 170; if (e.x < m || e.x > this.W - m || e.y < m || e.y > this.H - m) a = atan2(this.H / 2 - e.y, this.W / 2 - e.x) + (e.id % 2 ? 0.8 : -0.8); e.ga = (e.ga ?? a) + clamp(angDiff(a, e.ga ?? a), -4 * d, 4 * d); vx = cos(e.ga) * e.sp; vy = sin(e.ga) * e.sp; e.face = vx > 0 ? 1 : -1; if (e.age > 14) { e.dead = true; this.on('escaped', { x: e.x, y: e.y }); } break; }
        }
      }
      if (!e.boss) { const g = this.grid[clamp(floor(e.y / CELL), 0, this.rows - 1) * this.cols + clamp(floor(e.x / CELL), 0, this.cols - 1)]; for (let i = 0, n = min(g.length, 14); i < n; i++) { const o = g[i]; if (o === e || o.dead) continue; const ax = e.x - o.x, ay = e.y - o.y, z = hypot(ax, ay), m = (e.r + o.r) * 0.86; if (z < m && z > 0.01) { const f = ((m - z) / m) * 260; vx += (ax / z) * f; vy += (ay / z) * f; } } }
      e.vx += (vx - e.vx) * min(1, d * 9); e.vy += (vy - e.vy) * min(1, d * 9); e.x += e.vx * d; e.y += e.vy * d; this.carry(e, d); if (!(e.fly > 0)) this.wall(e, e.r * 0.8);
      if (!e.air) { const R = e.r + PR * (p.pow.giant > 0 ? 2.1 : 1); if (hypot(p.x - e.x, p.y - e.y) < R - 3) { if (p.pow.cart > 0) { this.hit(e, 60 * this.hpMul() ** 0.8 * dt * 9, { by: 'cart', k: 900, kx: -ux, ky: -uy }); e.fly = 0.3; } else if (p.pow.giant > 0) this.hit(e, 45 * this.hpMul() ** 0.8 * dt * 6, { by: 'giant', k: 200, kx: -ux, ky: -uy }); if (e.d) this.hurt(e.d, e.k, e.x, e.y); } }
    }
    this.enemies = this.enemies.filter((e) => !e.dead);
  }
  bossAI(e, d, ux, uy, q) {
    const p = this.p, k = e.hp / e.max, fast = k < 0.4 ? 1.35 : 1; e.mt -= d; const go = (m, t) => { e.mode = m; e.mt = t; e.c = 0; e.n = 0; this.on('bossMode', { m, x: e.x, y: e.y }); }; let vx = ux * e.sp, vy = uy * e.sp;
    if (e.k === 'carousel') {
      e.spin = (e.spin || 0) + d * (e.mode === 'spiral' ? 2.4 : 1);
      if (e.mode === 'spiral') { vx *= 0.25; vy *= 0.25; e.c -= d; if (e.c <= 0) { e.c = 0.12 / fast; const arms = k < 0.5 ? 4 : 3; for (let i = 0; i < arms; i++) { const a = e.spin * 0.62 + (i / arms) * TAU; this.bullet(e.x + cos(a) * e.r, e.y + sin(a) * e.r, a, 205, { k: 'tag', d: 10, src: e.k }); } } if (e.mt <= 0) go('spawn', 1); }
      else if (e.mode === 'spawn') { vx = vy = 0; if (e.mt < 0.5 && !e.n) { e.n = 1; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, o = this.add(i % 3 ? 'pack' : 'duffel', e.x + cos(a) * 100, e.y + sin(a) * 100); o.kx = cos(a) * 500; o.ky = sin(a) * 500; } this.on('spit', { x: e.x, y: e.y, k: e.k }); } if (e.mt <= 0) { go('aim', 0.8); } }
      else if (e.mode === 'aim') { vx = vy = 0; e.a = atan2(uy, ux); if (e.mt <= 0) { go('roll', 3.4); e.rx = cos(e.a) * 560 * fast; e.ry = sin(e.a) * 560 * fast; } }
      else if (e.mode === 'roll') { e.spin += d * 6; e.vx = vx = e.rx; e.vy = vy = e.ry; const m = e.r + 34; let b = 0; if ((e.x < m && e.rx < 0) || (e.x > this.W - m && e.rx > 0)) { e.rx *= -1; b = 1; } if ((e.y < m && e.ry < 0) || (e.y > this.H - m && e.ry > 0)) { e.ry *= -1; b = 1; } if (b) { this.on('slam', { x: e.x, y: e.y, r: 70 }); const o = random() * TAU; for (let i = 0; i < 9; i++) this.bullet(e.x, e.y, o + (i / 9) * TAU, 190, { k: 'tag', d: 9, src: e.k }); } if (e.mt <= 0) go('rest', 1.3); }
      else if (e.mt <= 0) go('spiral', 4.2);
    } else if (e.k === 'trunk') {
      if (e.mode === 'jump') { vx = vy = 0; e.n += d; const T = 0.85 / fast; if (!e.air && !e.go) { e.air = 1; e.go = 1; e.sx = e.x; e.sy = e.y; e.tx = clamp(p.x + p.vx * 0.3, 110, this.W - 110); e.ty = clamp(p.y + p.vy * 0.3, 110, this.H - 110); e.n = 0; this.haz.push({ k: 'shadow', x: e.tx, y: e.ty, r: 128, t: T, T }); } const f = min(1, e.n / T); e.x = e.sx + (e.tx - e.sx) * f; e.y = e.sy + (e.ty - e.sy) * f; e.z = sin(f * PI) * 260; e.vx = e.vy = 0; if (f >= 1 && e.air) { e.air = 0; e.z = 0; this.on('slam', { x: e.x, y: e.y, r: 150 }); if (hypot(p.x - e.x, p.y - e.y) < 128 + PR) this.hurt(26, e.k, e.x, e.y); const c = k < 0.5 ? 20 : 14, o = random(); for (let i = 0; i < c; i++) this.bullet(e.x, e.y, o + (i / c) * TAU, 235, { k: 'sock', d: 11, r: 9, src: e.k }); e.w = 0.4 / fast; } if (!e.air && (e.w -= d) <= 0) { e.go = 0; if (++e.c >= 3) go('spit', 2.8); } }
      else if (e.mode === 'spit') { vx *= 0.4; vy *= 0.4; e.n -= d; if (e.n <= 0) { e.n = 0.46 / fast; const o = atan2(uy, ux) + sin(e.t * 3) * 0.3; for (let i = 0; i < 6; i++) this.bullet(e.x, e.y, o + (i - 2.5) * 0.17, 265, { k: 'sock', d: 11, r: 9, src: e.k }); this.on('spit', { x: e.x, y: e.y, k: e.k }); } if (e.mt <= 0) { go('rest', 1.4); for (let i = 0; i < 4; i++) { const s = this.edge(200); this.marks.push({ ...s, t: 0.8, T: 0.8, k: i % 2 ? 'crate' : 'roller' }); } } }
      else if (e.mt <= 0) { go('jump', 99); e.go = 0; }
    } else {
      if (k < e.thr && p.weapons.length > 1 && !e.held) { e.thr -= 0.34; const w = p.weapons.reduce((a, b) => (b.lv > a.lv ? b : a)); w.held = true; this.minions = this.minions.filter((m) => m.w !== w); e.held = w; e.back = e.hp - e.max * 0.13; this.on('confiscate', { w, x: e.x, y: e.y }); }
      if (e.held && e.hp < e.back) this.release(e);
      if (e.mode === 'scan') { vx = vy = 0; if (!e.n) { e.n = 1; const c = k < 0.5 ? 3 : 2, dir = random() < 0.5 ? 1 : -1, o = atan2(uy, ux) + PI / c; for (let i = 0; i < c; i++) this.rays.push({ e, a: o + (i / c) * TAU, va: 0.62 * dir * fast, warn: 1, t: 4.4, L: 1300, w: 15 }); } if (e.mt <= 0) go('stamp', 3.6); }
      else if (e.mode === 'stamp') { e.c -= d; if (e.c <= 0) { e.c = 0.42 / fast; this.haz.push({ k: 'stamp', x: p.x + p.vx * 0.45 + rand(-40, 40), y: p.y + p.vy * 0.45 + rand(-40, 40), r: 80, t: 0.85, T: 0.85, d: 20 }); } if (e.mt <= 0) go('rings', 3.2); }
      else if (e.mode === 'rings') { vx *= 0.3; vy *= 0.3; e.c -= d; if (e.c <= 0) { e.c = 0.72 / fast; const c = 26, gap = (random() * c) | 0; for (let i = 0; i < c; i++) if ((i - gap + c) % c > 3) this.bullet(e.x, e.y, (i / c) * TAU, 205, { k: 'tag', d: 11, src: e.k }); this.on('spit', { x: e.x, y: e.y, k: e.k }); } if (e.mt <= 0) go('rest', 1.2); }
      else if (e.mt <= 0) go('scan', 4.6);
    }
    if (e.mode !== 'roll' && !(e.mode === 'jump')) { e.vx += (vx - e.vx) * min(1, d * 4); e.vy += (vy - e.vy) * min(1, d * 4); }
  }
  carry(o, dt) {
    for (const b of this.belts) if (o.x > b.x && o.x < b.x + b.w && o.y > b.y && o.y < b.y + b.h) { o.x += b.vx * this.beltK * dt; o.y += b.vy * this.beltK * dt; }
    if (this.tilt > 0.05) { o.x += cos(this.tiltA) * 150 * this.tilt * dt; o.y += sin(this.tiltA * 1.3) * 150 * this.tilt * dt; }
  }
  wall(o, r) { o.x = clamp(o.x, 30 + r, this.W - 30 - r); o.y = clamp(o.y, 30 + r, this.H - 30 - r); for (const q of this.pillars) { const dx = o.x - q.x, dy = o.y - q.y, d = hypot(dx, dy) || 1; if (d < q.r + r) { o.x = q.x + (dx / d) * (q.r + r); o.y = q.y + (dy / d) * (q.r + r); } } }

  hazards(dt) {
    const p = this.p, stop = p.pow.stop > 0;
    if (!stop) for (const b of this.bad) { b.t += dt; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.life <= 0 || b.x < 24 || b.y < 24 || b.x > this.W - 24 || b.y > this.H - 24) b.dead = true; else for (const q of this.pillars) if (hypot(b.x - q.x, b.y - q.y) < q.r) b.dead = true; if (!b.dead && hypot(b.x - p.x, b.y - p.y) < b.r + PR - 4 && p.dash <= 0) { if (p.inv <= 0) { b.dead = true; this.hurt(b.d, b.src, b.x, b.y); } } }
    this.bad = this.bad.filter((b) => !b.dead);
    for (const h of this.haz) {
      h.t -= dt;
      if (h.k === 'plane') { if (h.t <= 0) { h.live = true; if (h.t > -0.05 && !h.snd) { h.snd = 1; this.on('jet', {}); } h.px = (h.dir > 0 ? -300 : this.W + 300) + h.dir * -h.t * 1700; this.near(h.px, h.y, 150, (e) => { if (!h.hits.includes(e.id)) { h.hits.push(e.id); this.hit(e, e.boss ? e.max * 0.12 : e.max * 4, { by: 'plane', k: 1500, kx: h.dir, ky: rand(-0.6, 0.6), proc: 1 }); e.fly = 0.6; } }); if (!h.got && p.dash <= 0 && abs(p.x - h.px) < 270 && abs(p.y - h.y) < 92) { h.got = 1; p.inv = 0; this.hurt(max(95, this.s.hp * 0.9), 'plane', h.px, h.y); } if (h.t < -1.6) h.dead = true; } continue; }
      if (h.t > 0) continue; h.dead = true; if (h.k === 'shadow') continue;
      this.on('boom', { x: h.x, y: h.y, r: h.r, foe: 1, k: h.k }); if (hypot(p.x - h.x, p.y - h.y) < h.r + PR - 6) this.hurt(h.d, h.k === 'fuse' ? 'crate' : h.k === 'stamp' ? 'customs' : 'bag', h.x, h.y);
      if (h.k !== 'stamp') this.near(h.x, h.y, h.r, (e, q) => { this.hit(e, 34 * this.hpMul() ** 0.65, { by: h.k, proc: 1, k: 420, kx: (e.x - h.x) / (q || 1), ky: (e.y - h.y) / (q || 1) }); }); if (h.loot) this.addCase(h.x, h.y, 1);
    }
    this.haz = this.haz.filter((h) => !h.dead);
    for (const r of this.rays) { if (r.e.dead) { r.t = 0; continue; } if (stop) continue; r.t -= dt; if (r.warn > 0) r.warn -= dt; else { r.a += r.va * dt; const dx = p.x - r.e.x, dy = p.y - r.e.y, al = dx * cos(r.a) + dy * sin(r.a); if (al > 0 && abs(dx * sin(r.a) - dy * cos(r.a)) < r.w + PR - 5) this.hurt(16, 'customs'); } } this.rays = this.rays.filter((r) => r.t > 0);
    for (const m of this.marks) if ((m.t -= dt) <= 0) { m.dead = true; this.add(m.k, m.x, m.y, m.elite); this.on('spawn', { x: m.x, y: m.y, k: m.k, elite: m.elite, big: m.big }); } this.marks = this.marks.filter((m) => !m.dead);
  }
  pickups(dt) {
    const p = this.p, R = (this.phase === 'clear' || p.vac > 0 ? 4000 : 105) * this.s.mag; let want = null, wd = 58; p.vac = max(0, (p.vac || 0) - dt);
    for (const c of this.drops) {
      c.t += dt; const dx = p.x - c.x, dy = p.y - c.y, q = hypot(dx, dy) || 1, item = c.k === 'item';
      if (c.t > 0.35 && q < (item ? (this.fits(c.it) ? (R > 999 ? R : 80) : 0) : R)) { const f = min(1500, 500 + 60000 / (q + 20)); c.vx += ((dx / q) * f - c.vx) * min(1, dt * 9); c.vy += ((dy / q) * f - c.vy) * min(1, dt * 9); } else { c.vx *= 1 - min(1, dt * 5); c.vy *= 1 - min(1, dt * 5); this.carry(c, dt); }
      c.x += c.vx * dt; c.y += c.vy * dt; this.wall(c, 12); if (c.t < 0.3) continue;
      if (item) { if (q < 34 && this.fits(c.it)) { c.dead = true; this.take(c.it); } else if (q < wd) { wd = q; want = c; } }
      else if (q < 26) { c.dead = true; if (c.k === 'mile') { this.earn(c.v); this.on('mile', { x: c.x, y: c.y, v: c.v }); } else if (c.k === 'heal') { this.heal(18); this.on('nom', { x: p.x, y: p.y }); } else this.usePower(c.p); }
      else if (c.k === 'mile' && c.t > 40) c.dead = true;
    }
    this.want = want; this.drops = this.drops.filter((c) => !c.dead);
  }
  usePower(k) {
    const p = this.p, P = POWERS[k]; this.on('power', { k, ...P, x: p.x, y: p.y }); if (P.t) p.pow[k] = max(0, p.pow[k] || 0) + P.t;
    if (k === 'alarm') { this.bad.length = 0; this.on('alarm', { x: p.x, y: p.y }); for (const e of [...this.enemies]) if (e.k !== 'case') this.hit(e, e.boss ? 160 * this.hpMul() ** 0.8 : 60 * this.hpMul(), { by: 'alarm', proc: 1, k: 500, kx: (e.x - p.x) / 400, ky: (e.y - p.y) / 400 }); }
    if (k === 'hoover') p.vac = 1.6; if (k === 'sandwich') this.heal(35);
  }

  // ------------------------------------------------------------ one tick. in: { mx, my, tx, ty, dash }
  update(dt, inp) {
    const p = this.p; if (this.phase === 'dead' || this.phase === 'landed') return; this.t += dt;
    if (this.phase === 'clear') { if ((this.clearT -= dt) <= 0) { this.phase = 'landed'; this.heal(this.boss ? 50 : 20); this.on('landed', {}); return; } }
    for (const k in p.pow) if (p.pow[k] > 0) { p.pow[k] -= dt; if (p.pow[k] <= 0) this.on('powerEnd', { k }); }
    p.inv = max(0, p.inv - dt); if (p.dashes < 1 + this.s.skates && (p.dashCd -= dt) <= 0) { p.dashes++; p.dashCd = p.dashMax; } if (this.s.regen && p.hp > 0 && this.phase === 'fight') p.hp = min(this.s.hp, p.hp + this.s.regen * dt); p.kick = max(0, p.kick - dt * 6); p.tx = inp.tx; p.ty = inp.ty; p.aim = atan2(p.ty - p.y, p.tx - p.x); p.face = p.tx > p.x ? 1 : -1;
    let mx = inp.mx, my = inp.my; const m = hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
    const sp = 268 * this.s.speed * (p.pow.cart > 0 ? 1.75 : 1) * (p.pow.giant > 0 ? 1.1 : 1);
    if (inp.dash && p.dashes > 0 && p.dash <= 0) { p.dash = 0.17; if (p.dashes-- > this.s.skates) p.dashCd = p.dashMax; if (m > 0.1) { p.dx = mx / min(1, m); p.dy = my / min(1, m); } else { p.dx = cos(p.aim); p.dy = sin(p.aim); } this.on('dash', { x: p.x, y: p.y, a: atan2(p.dy, p.dx) }); dashStart(this); }
    if (p.dash > 0) { p.dash -= dt; p.vx = p.dx * 960; p.vy = p.dy * 960; if (p.dash <= 0) { p.vx = p.dx * sp; p.vy = p.dy * sp; p.inv = max(p.inv, 0.08); } } else { const k = min(1, dt * 13); p.vx += (mx * sp - p.vx) * k; p.vy += (my * sp - p.vy) * k; }
    const was = p.dash > 0 || p.dashing; p.x += p.vx * dt; p.y += p.vy * dt; if (p.dash <= 0) this.carry(p, dt); this.wall(p, PR);
    if (was) { dashTick(this, dt); p.dashing = p.dash > 0; if (!p.dashing) dashEnd(this); }
    this.moveEnemies(dt); if (this.phase === 'fight') this.weapons(dt); this.moveShots(dt); this.moveMinions(dt); this.hazards(dt); if (this.phase === 'dead') return; dashUpdate(this, dt); this.pickups(dt); this.events(dt);
    if (this.combo && (this.comboT -= dt) <= 0) { if (this.combo > 14) this.on('comboEnd', { n: this.combo }); this.combo = 0; this.tier = 0; }
    if (this.phase === 'fight') {
      if (!this.boss) { this.spawn(dt); if ((this.caseT -= dt) <= 0) { this.caseT = this.M.cases * rand(0.85, 1.2); if (this.enemies.filter((e) => e.k === 'case').length < 6) this.addCase(); } const was = Math.ceil(this.time); this.time -= dt; if (this.time <= 5 && Math.ceil(this.time) !== was && this.time > 0) this.on('tick', { n: Math.ceil(this.time) }); if (this.time <= 0) this.endRound(); }
      else if (this.bossE) { this.spawn(dt); if ((this.caseT -= dt) <= 0) { this.caseT = 13; this.addCase(); } }
    }
  }
  endRound() {
    if (this.phase !== 'fight') return; this.phase = 'clear'; this.clearT = this.boss ? 3.2 : 1.9; this.time = 0; this.ev = null; this.bad.length = 0; this.rays.length = 0; this.haz.length = 0; this.marks.length = 0; this.p.pow = {}; this.on('clear', { boss: this.boss, r: this.r });
    for (const e of [...this.enemies]) if (!e.dead && e.k !== 'case') { e.dead = true; this.on('die', { x: e.x, y: e.y, k: e.k, r: e.r, quiet: 1, vx: 0, vy: 0 }); }
    if (this.r === 9) this.won = true;
  }
}
