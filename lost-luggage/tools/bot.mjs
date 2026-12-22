// A test player. It dodges, shoots at the nearest thing and picks upgrades badly, so its results show how hard the game is.
// usage: node tools/bot.mjs [runs] [skill 0-1]      MODE=regular or mayhem      FUZZ=1 gives it random piles of items to look for crashes.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Game, DT } from '../src/game.js';
import { STARTERS, WEAPONS, PASSIVES, AFFIX, POWERS, FIRST_UNLOCKED } from '../src/data.js';

function run({ skill, fuzz, all }) {
  let hurt = 0; const ks = Object.keys, log = [], start = STARTERS[(Math.random() * STARTERS.length) | 0], g = new Game({ mode: process.env.MODE || 'mayhem', start, unlocked: all ? ks(WEAPONS) : FIRST_UNLOCKED, on: (k, d) => { if (k === 'hurt') hurt += d.d; if (k === 'dead') log.push('killed by ' + d.by); } });
  let mx = 0, my = 0, think = 0, tx = 0, ty = 0, lag = 6 + Math.round((1 - skill) * 18), peakE = 0, peakS = 0, slow = 0, dmg0 = 0, t1 = 0; const rows = [], bys = []; let by0 = {}; const hpAt = [], t0 = performance.now(), tAt = [];
  if (fuzz) { g.p.you.kg = 80; g.stats(); for (let i = 0; i < 60; i++) g.pending++, g.choose(g.offer()[0]); }
  if (fuzz) for (let i = 0; i < 9; i++) g.take({ w: ks(WEAPONS)[(Math.random() * 20) | 0], rar: 3, aff: ks(AFFIX).sort(() => Math.random() - 0.5).slice(0, 3), lv: 1 }), g.take({ i: ks(PASSIVES)[(Math.random() * ks(PASSIVES).length) | 0] });
  for (let n = 0; n < 60 * 60 * 25 && g.phase !== 'dead' && g.r < (fuzz ? 13 : 10); n++) {
    if (n % 600 === 0 && performance.now() - t0 > (process.env.MS || 14000)) { log.push('out of time'); break; }
    const p = g.p;
    while (g.pending) { const val = (it) => (it.meal ? 9 : it.u ? { dmg: 3, rate: 3, n: 5 }[it.u] || 2 : it.y ? { kg: 1, miles: 1.5, mag: 1, hp: p.hp < 60 ? 3 : 2 }[it.y] ?? 2.2 : it.w ? (p.weapons.length < 6 ? 5 : 3) : 3) + it.rar + Math.random() * 1.5; g.choose(g.offer().sort((a, b) => val(b) - val(a))[0]); }
    if (g.kg > g.s.kg + 0.01) throw new Error('over the limit: ' + g.kg);
    if (g.phase === 'landed') {
      const by = {}; for (const k in g.by) by[k] = g.by[k] - (by0[k] || 0); by0 = { ...g.by }; bys.push([g.r, by]); rows.push([g.r, g.t - t1, (g.damage - dmg0) / (g.t - t1), hurt, g.level, p.weapons.length]); t1 = g.t; dmg0 = g.damage; hurt = 0; hpAt.push(Math.round(p.hp)); tAt.push(Math.round(g.t)); if (g.r === 9 && !fuzz) { log.push('WON'); break; }
      g.next(); continue;
    }
    if (n % lag === 0) { // look around: run from what is close, drift toward loot
      let ax = (g.W / 2 - p.x) * 0.002, ay = (g.H / 2 - p.y) * 0.002; const seen = 90 + 170 * skill;
      for (const e of g.enemies) { if (e.k === 'case' || e.k === 'golden') continue; const dx = p.x - e.x, dy = p.y - e.y, q = Math.hypot(dx, dy), m = seen + e.r; if (q < m) { const f = ((m - q) / m) ** 2 * 5; ax += (dx / q) * f - (dy / q) * f * 0.4; ay += (dy / q) * f + (dx / q) * f * 0.4; } }
      for (const b of g.bad) { const dx = p.x - b.x, dy = p.y - b.y, q = Math.hypot(dx, dy); if (q < 60 + 90 * skill) { const s = Math.sign(b.vx * dy - b.vy * dx) || 1, v = Math.hypot(b.vx, b.vy); ax += (-b.vy / v) * s * 2 * skill; ay += (b.vx / v) * s * 2 * skill; } }
      for (const h of g.haz) { const dy = p.y - h.y, dx = p.x - h.x; if (h.k === 'plane') { if (Math.abs(dy) < 150) ay += Math.sign(dy || 1) * 4 * skill; } else if (Math.hypot(dx, dy) < h.r + 40) { const q = Math.hypot(dx, dy) || 1; ax += (dx / q) * 4 * skill; ay += (dy / q) * 4 * skill; } }
      let best = null, bd = 420; for (const c of g.drops) { const q = Math.hypot(c.x - p.x, c.y - p.y) * (c.k === 'mile' ? 1.4 : 0.7); if (q < bd && (c.k !== 'item' || g.fits(c.it))) { bd = q; best = c; } } if (best) { ax += ((best.x - p.x) / (bd + 1)) * 0.8; ay += ((best.y - p.y) / (bd + 1)) * 0.8; }
      const l = Math.hypot(ax, ay) || 1; mx = ax / Math.max(1, l); my = ay / Math.max(1, l); think = l;
    }
    if (n % lag === 0) { const e = g.closest(p.x, p.y, 520) || g.closest(p.x, p.y, 700, null, true), a = e ? Math.atan2(e.y - p.y, e.x - p.x) + (Math.random() - 0.5) * (1 - skill) : g.t * 2, q = e ? Math.hypot(e.x - p.x, e.y - p.y) : 200; tx = p.x + Math.cos(a) * q; ty = p.y + Math.sin(a) * q; } if (fuzz && n % 240 === 0) g.usePower(ks(POWERS)[(Math.random() * 9) | 0]); if (fuzz) p.hp = g.s.hp;
    const t = performance.now(); g.update(DT, { mx, my, tx, ty, dash: think > 3 && Math.random() < 0.12 * skill,  }); slow = Math.max(slow, performance.now() - t);
    peakE = Math.max(peakE, g.enemies.length); peakS = Math.max(peakS, g.shots.length);
    if (!Number.isFinite(p.x + p.y + p.hp + g.miles) || g.enemies.some((q) => !Number.isFinite(q.x + q.y + q.hp))) throw new Error('NaN at round ' + g.r + ' with ' + p.weapons.map((w) => w.w));
  }
  return { bys, rows, start, r: g.r, won: log.includes('WON'), end: log[0] || 'time', kills: g.kills, combo: g.bestCombo, earned: g.level, hpAt, tAt, items: g.p.weapons.map((w) => w.w + w.lv + (w.aff.length ? '+' + w.aff.length : '')), kg: g.kg, dps: Math.round(g.damage / g.t), peakE, peakS, slow: +slow.toFixed(1), msTick: +((performance.now() - t0) / (g.t * 60)).toFixed(3), secs: Math.round(g.t) };
}
if (!isMainThread) parentPort.on('message', (m) => { try { parentPort.postMessage(run(m)); } catch (e) { parentPort.postMessage({ error: e.stack.split('\n').slice(0, 4).join(' | ') }); } });
else {
  const runs = +(process.argv[2] || 40), skill = +(process.argv[3] || 0.8), n = Math.max(2, Math.floor(os.cpus().length * 0.6)), out = []; let sent = 0; const t0 = performance.now();
  await new Promise((done) => { for (let i = 0; i < Math.min(n, runs); i++) { const w = new Worker(fileURLToPath(import.meta.url)), go = () => (sent < runs ? (sent++, w.postMessage({ skill, fuzz: !!process.env.FUZZ, all: !!process.env.ALL })) : w.terminate()); w.on('message', (r) => { out.push(r); if (out.length === runs) done(); go(); }); go(); } });
  const bad = out.filter((r) => r.error), ok = out.filter((r) => !r.error), avg = (f) => ok.reduce((s, r) => s + f(r), 0) / (ok.length || 1), count = (f) => { const c = {}; for (const r of ok) { const k = f(r); c[k] = (c[k] || 0) + 1; } return JSON.stringify(c); };
  console.log(`${runs} runs, skill ${skill}: won ${ok.filter((r) => r.won).length}, reached round ${count((r) => r.r)}\nends ${count((r) => r.end)}\nmean kills ${avg((r) => r.kills).toFixed(0)}, dps ${avg((r) => r.dps).toFixed(0)}, level ${avg((r) => r.earned).toFixed(0)}, best combo ${Math.max(...ok.map((r) => r.combo))}, minutes ${(avg((r) => r.secs) / 60).toFixed(1)}\npeaks: enemies ${Math.max(...ok.map((r) => r.peakE))}, shots ${Math.max(...ok.map((r) => r.peakS))}; ms per tick ${avg((r) => r.msTick).toFixed(3)}, worst ${Math.max(...ok.map((r) => r.slow))}\nreached by starter ${JSON.stringify(Object.fromEntries(STARTERS.map((s) => { const q = ok.filter((r) => r.start === s); return [s, +(q.reduce((a, r) => a + r.r, 0) / (q.length || 1)).toFixed(1)]; })))}`);
  for (let r = 1; r <= 9; r++) { const q = ok.flatMap((o) => o.rows.filter((w) => w[0] === r)), m = (i) => { const v = q.map((w) => w[i]).sort((a, b) => a - b); return Math.round(v[v.length >> 1]); }; const tot = {}; let all = 0; for (const o of ok) for (const [n, by] of o.bys) if (n === r) for (const k in by) { tot[k] = (tot[k] || 0) + by[k]; all += by[k]; } const topd = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => k + ' ' + Math.round((v / all) * 100) + '%').join(', ');
    if (q.length) console.log(`  round ${r}: cleared by ${q.length}, seconds ${m(1)}, dps ${m(2)}, health lost ${m(3)}, level ${m(4)}, weapons ${m(5)}\n      ${topd}`); }
  if (ok.length) { const r = ok.sort((a, b) => b.r - a.r)[0]; console.log('best run', JSON.stringify({ r: r.r, hpAt: r.hpAt, items: r.items, kg: r.kg, dps: r.dps })); }
  for (const b of new Set(bad.map((r) => r.error))) console.log('ERROR', b); console.log(`${bad.length} errors, ${((performance.now() - t0) / 1000).toFixed(0)}s`); process.exit(bad.length ? 1 : 0);
}
