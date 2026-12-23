// A test player. It dodges, shoots at the nearest thing and picks upgrades badly, so its results show how hard the game is.
// usage: node tools/bot.mjs [runs] [skill 0-1]      MODE=regular or mayhem      FUZZ=1 gives it random piles of items to look for crashes.
// LAST=n stops after flight n, and FROM=n starts at flight n (best with FUZZ).      MS=n is the longest one run may take, in milliseconds.
// START=ducks (or any weapon) picks what every run starts with.
// WORKERS=n is how many run at once (default: a bit over half your processor).
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Game, DT } from '../src/game.js';
import { STARTERS, WEAPONS, PASSIVES, AFFIX, POWERS, FIRST_UNLOCKED, FLIGHTS } from '../src/data.js';

function run({ skill, fuzz, all }) {
  let hurt = 0, healed = 0, pows = 0, golds = 0, shown = 0; const ks = Object.keys, log = [], start = process.env.START || STARTERS[(Math.random() * STARTERS.length) | 0], g = new Game({ mode: process.env.MODE || 'mayhem', start, unlocked: all ? ks(WEAPONS) : FIRST_UNLOCKED, on: (k, d) => { if (k === 'hurt') hurt += d.d; if (k === 'heal') healed += d.n; if (k === 'power') pows++; if (k === 'die' && d.k === 'golden' && !d.quiet) golds++; if (k === 'event' && d.k === 'golden') shown++; if (k === 'dead') log.push('killed by ' + d.by); } });
  let mx = 0, my = 0, think = 0, tx = 0, ty = 0, lag = 6 + Math.round((1 - skill) * 18), peakE = 0, peakS = 0, slow = 0, dmg0 = 0, t1 = 0; const rows = [], bys = []; let by0 = {}; const hpAt = [], t0 = performance.now(), tAt = [];
  if (fuzz) { g.p.you.kg = 80; g.stats(); for (let i = 0; i < 60; i++) g.pending++, g.choose(g.offer()[0]); }
  if (fuzz) for (let i = 0; i < 9; i++) g.take({ w: ks(WEAPONS)[(Math.random() * 20) | 0], rar: 3, aff: ks(AFFIX).sort(() => Math.random() - 0.5).slice(0, 3), lv: 1 }), g.take({ i: ks(PASSIVES)[(Math.random() * ks(PASSIVES).length) | 0] });
  if (process.env.FROM) { g.r = process.env.FROM - 1; g.next(); }
  let waveT = 0, waveH = 0, inWave = true; let items = g.p.weapons.length; const count = () => g.p.weapons.length + Object.values(g.p.passives).reduce((a, b) => a + b, 0);
  for (let n = 0; n < 60 * 60 * 110 && g.phase !== 'dead' && g.r <= FLIGHTS + (fuzz ? 3 : 0); n++) {
    if (n % 600 === 0 && performance.now() - t0 > (process.env.MS || 60000)) { log.push('out of time'); break; }
    const p = g.p; if (inWave && !g.wave) { waveT = g.t - t1; waveH = hurt; } inWave = g.wave;
    while (g.pending) { const rich = g.rich > 0, val = (it) => (it.meal ? 9 : it.u ? { dmg: 3, rate: 3, n: 5 }[it.u] || 2 : it.y ? { kg: 1, miles: 1.5, mag: 1, drops: 1.5, leech: 3.4, regen: 3.2, armor: 3.2, hp: p.hp < 60 ? 3 : 2 }[it.y] ?? 2.2 : it.w ? (p.weapons.length < 6 ? 5 : 3) : 3) + it.rar + Math.random() * 1.5; const it = g.offer().sort((a, b) => val(b) - val(a))[0]; g.choose(it); if (!fuzz && count() !== items) { if (!rich) throw new Error('a level-up gave an item'); items = count(); } }
    if (!fuzz && items > g.r + 1) throw new Error(`${items} items on flight ${g.r}`);
    if (g.kg > g.s.kg + 0.01) throw new Error('over the limit: ' + g.kg);
    if (g.phase === 'landed') {
      const by = {}; for (const k in g.by) by[k] = g.by[k] - (by0[k] || 0); by0 = { ...g.by }; bys.push([g.r, by]); rows.push([g.r, g.t - t1, (g.damage - dmg0) / (g.t - t1), hurt, g.level, p.weapons.length, items, g.bossK, waveT, waveH, pows, healed, shown, golds]); pows = healed = shown = golds = 0; t1 = g.t; dmg0 = g.damage; hurt = 0; hpAt.push(Math.round(p.hp)); tAt.push(Math.round(g.t)); if (g.r === (+process.env.LAST || FLIGHTS) && !fuzz) { log.push('WON'); break; }
      g.next(); continue;
    }
    if (n % lag === 0) { // look around: run from what is close, drift toward loot
      let ax = (g.W / 2 - p.x) * 0.001, ay = (g.H / 2 - p.y) * 0.001; const seen = 90 + 170 * skill;
      for (const e of g.enemies) { if (e.k === 'case' || e.k === 'golden') continue; const dx = p.x - e.x, dy = p.y - e.y, q = Math.hypot(dx, dy), m = seen + e.r; if (q < m) { const f = ((m - q) / m) ** 2 * 5; ax += (dx / q) * f - (dy / q) * f * 0.4; ay += (dy / q) * f + (dx / q) * f * 0.4; } }
      for (const b of g.bad) { const dx = p.x - b.x, dy = p.y - b.y, q = Math.hypot(dx, dy); if (q < 60 + 90 * skill) { const s = Math.sign(b.vx * dy - b.vy * dx) || 1, v = Math.hypot(b.vx, b.vy); ax += (-b.vy / v) * s * 2 * skill; ay += (b.vx / v) * s * 2 * skill; } }
      for (const e of g.enemies) { if (!e.boss) continue; const v = Math.hypot(e.vx, e.vy); if (!e.line && v < 350) continue; const a = e.line ? e.a : Math.atan2(e.vy, e.vx), dx = p.x - e.x, dy = p.y - e.y, al = dx * Math.cos(a) + dy * Math.sin(a), off = dy * Math.cos(a) - dx * Math.sin(a); if (al > -20 && al < 900 && Math.abs(off) < e.r + 55) { const s = Math.sign(off || 1) * 6 * skill; ax -= Math.sin(a) * s; ay += Math.cos(a) * s; } } // step out of the way of a charge
      for (const e of g.enemies) { if (!((e.k === 'roller' || e.k === 'pet') && e.st > 0 && e.a !== undefined)) continue; const dx = p.x - e.x, dy = p.y - e.y, al = dx * Math.cos(e.a) + dy * Math.sin(e.a), off = dy * Math.cos(e.a) - dx * Math.sin(e.a); if (al > -20 && al < 430 && Math.abs(off) < e.r + 40) { const s = Math.sign(off || 1) * 4 * skill; ax -= Math.sin(e.a) * s; ay += Math.cos(e.a) * s; } } // and of a wheelie case or a leaping pet carrier
      for (const z of g.pools) if (z.k === 'gas') { const dx = p.x - z.x, dy = p.y - z.y, q = Math.hypot(dx, dy) || 1; if (q < z.r + 30) { ax += (dx / q) * 3 * skill; ay += (dy / q) * 3 * skill; } }
      const dark = g.haz.filter((h) => h.k === 'strip'); if (dark.length) { const v = dark[0].w > dark[0].h, L = v ? dark[0].h : dark[0].w, at = v ? p.y : p.x, max = v ? g.H : g.W; let to = at, bd = 1e9; for (let u = Math.max(40, at - 420); u < Math.min(max - 40, at + 420); u += 20) if (!dark.some((h) => Math.abs((v ? h.y : h.x) - u) < L * 0.5) && Math.abs(u - at) < bd) { bd = Math.abs(u - at); to = u; } if (bd > 8) { if (v) ay += Math.sign(to - at) * 5 * skill; else ax += Math.sign(to - at) * 5 * skill; } }
      for (const h of g.haz) { if (h.k === 'strip') continue; const dy = p.y - h.y, dx = p.x - h.x; if (h.k === 'plane') { if (Math.abs(dy) < 150) ay += Math.sign(dy || 1) * 4 * skill; } else if (Math.hypot(dx, dy) < h.r + 40) { const q = Math.hypot(dx, dy) || 1; ax += (dx / q) * 4 * skill; ay += (dy / q) * 4 * skill; } }
      let best = null, bd = 420; for (const c of g.drops) { const q = Math.hypot(c.x - p.x, c.y - p.y) * (c.k === 'mile' ? 1.4 : 0.7); if (q < bd) { bd = q; best = c; } } if (best) { ax += ((best.x - p.x) / (bd + 1)) * 0.8; ay += ((best.y - p.y) / (bd + 1)) * 0.8; }
      const l = Math.hypot(ax, ay) || 1; mx = ax / Math.max(1, l); my = ay / Math.max(1, l); think = l;
    }
    if (n % lag === 0) { const e = g.closest(p.x, p.y, 520) || g.closest(p.x, p.y, 700, null, true), a = e ? Math.atan2(e.y - p.y, e.x - p.x) + (Math.random() - 0.5) * (1 - skill) : g.t * 2, q = e ? Math.hypot(e.x - p.x, e.y - p.y) : 200; tx = p.x + Math.cos(a) * q; ty = p.y + Math.sin(a) * q; } if (fuzz && n % 240 === 0) g.usePower(ks(POWERS)[(Math.random() * 9) | 0]); if (fuzz) p.hp = g.s.hp;
    const t = performance.now(); g.update(DT, { mx, my, tx, ty, dash: think > 3 && Math.random() < 0.12 * skill,  }); slow = Math.max(slow, performance.now() - t);
    peakE = Math.max(peakE, g.enemies.length); peakS = Math.max(peakS, g.shots.length);
    if (!Number.isFinite(p.x + p.y + p.hp + g.miles) || g.enemies.some((q) => !Number.isFinite(q.x + q.y + q.hp))) throw new Error('NaN at round ' + g.r + ' with ' + p.weapons.map((w) => w.w));
  }
  return { bys, rows, start, r: g.r, boss: g.bossK, died: g.phase === 'dead' ? (g.wave ? 'wave' : 'boss') : '', won: log.includes('WON'), end: log[0] || 'time', kills: g.kills, combo: g.bestCombo, earned: g.level, hpAt, tAt, items: g.p.weapons.map((w) => w.w + w.lv + (w.aff.length ? '+' + w.aff.length : '')), kg: g.kg, dps: Math.round(g.damage / g.t), peakE, peakS, slow: +slow.toFixed(1), msTick: +((performance.now() - t0) / (g.t * 60)).toFixed(3), secs: Math.round(g.t) };
}
if (!isMainThread) parentPort.on('message', (m) => { try { parentPort.postMessage(run(m)); } catch (e) { parentPort.postMessage({ error: e.stack.split('\n').slice(0, 4).join(' | ') }); } });
else {
  const runs = +(process.argv[2] || 40), skill = +(process.argv[3] || 0.8), n = +process.env.WORKERS || Math.max(2, Math.floor(os.cpus().length * 0.6)), out = []; let sent = 0; const t0 = performance.now();
  await new Promise((done) => { for (let i = 0; i < Math.min(n, runs); i++) { const w = new Worker(fileURLToPath(import.meta.url)), go = () => (sent < runs ? (sent++, w.postMessage({ skill, fuzz: !!process.env.FUZZ, all: !!process.env.ALL })) : w.terminate()); w.on('message', (r) => { out.push(r); if (out.length === runs) done(); go(); }); go(); } });
  const bad = out.filter((r) => r.error), ok = out.filter((r) => !r.error), avg = (f) => ok.reduce((s, r) => s + f(r), 0) / (ok.length || 1), count = (f) => { const c = {}; for (const r of ok) { const k = f(r); c[k] = (c[k] || 0) + 1; } return JSON.stringify(c); };
  console.log(`${runs} runs, skill ${skill}: won ${ok.filter((r) => r.won).length}, reached round ${count((r) => r.r)}\ndied in ${count((r) => r.died || 'neither')}, ends ${count((r) => r.end)}\nmean kills ${avg((r) => r.kills).toFixed(0)}, dps ${avg((r) => r.dps).toFixed(0)}, level ${avg((r) => r.earned).toFixed(0)}, best combo ${Math.max(...ok.map((r) => r.combo))}, minutes ${(avg((r) => r.secs) / 60).toFixed(1)}\npeaks: enemies ${Math.max(...ok.map((r) => r.peakE))}, shots ${Math.max(...ok.map((r) => r.peakS))}; ms per tick ${avg((r) => r.msTick).toFixed(3)}, worst ${Math.max(...ok.map((r) => r.slow))}\nreached by starter ${JSON.stringify(Object.fromEntries(STARTERS.map((s) => { const q = ok.filter((r) => r.start === s); return [s, +(q.reduce((a, r) => a + r.r, 0) / (q.length || 1)).toFixed(1)]; })))}`);
  for (let r = 1; r <= FLIGHTS; r++) { const q = ok.flatMap((o) => o.rows.filter((w) => w[0] === r)), m = (i) => { const v = q.map((w) => w[i]).sort((a, b) => a - b); return Math.round(v[v.length >> 1]); }; const tot = {}; let all = 0; for (const o of ok) for (const [n, by] of o.bys) if (n === r) for (const k in by) { tot[k] = (tot[k] || 0) + by[k]; all += by[k]; } const topd = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => k + ' ' + Math.round((v / all) * 100) + '%').join(', ');
    if (q.length) console.log(`  round ${r}: cleared by ${q.length}, seconds ${m(1)}, dps ${m(2)}, health lost ${m(3)} (${m(9)} in the waves), level ${m(4)}, power-ups ${m(10)}, healed ${m(11)}, golden ${m(13)} caught of ${m(12)}, weapons ${m(5)}, items ${m(6)}\n      ${topd}`); }
  const won = ok.filter((r) => r.won); if (won.length) console.log(`a won run takes ${(won.reduce((a, r) => a + r.secs, 0) / won.length / 60).toFixed(1)} minutes`);
  const seen = {}; for (const o of ok) { for (const w of o.rows) { const b = (seen[w[7]] ||= { n: 0, t: 0, h: 0, lost: 0 }); b.n++; b.t += w[1] - w[8]; b.h += w[3] - w[9]; } if (o.died === 'boss') (seen[o.boss] ||= { n: 0, t: 0, h: 0, lost: 0 }).lost++; }
  console.log('bosses: ' + Object.entries(seen).map(([k, b]) => `${k} beaten ${b.n}, lost to ${b.lost}, ${Math.round(b.t / (b.n || 1))}s, ${Math.round(b.h / (b.n || 1))} health`).join('\n        '));
  if (ok.length) { const r = ok.sort((a, b) => b.r - a.r)[0]; console.log('best run', JSON.stringify({ r: r.r, hpAt: r.hpAt, items: r.items, kg: r.kg, dps: r.dps })); }
  for (const b of new Set(bad.map((r) => r.error))) console.log('ERROR', b); console.log(`${bad.length} errors, ${((performance.now() - t0) / 1000).toFixed(0)}s`); process.exit(bad.length ? 1 : 0);
}
