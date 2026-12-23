// Proves the climb is possible: every hop between route waypoints is solved from a
// standing start by a Go-Explore style search driving the real game physics.
// Hops are independent, so they run in parallel. usage: node tools/bot.mjs [secondsPerHop] [from] [to]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Sim, DT, TUNE } from '../src/physics.js';
import { LEVEL as LEVEL1 } from '../src/level.js';
import { LEVEL2 } from '../src/level2.js';
import { LEVEL3 } from '../src/level3.js';
const LEVEL = process.env.MAP === '3' ? LEVEL3 : process.env.MAP === '2' ? LEVEL2 : LEVEL1, HOPS = process.env.HOPS && JSON.parse(process.env.HOPS), ROUTE = HOPS ? HOPS.flat() : LEVEL.route;
// MAP=2 or MAP=3 picks another map. HOPS='[[[s,y],[s,y]],...]' tests separate start -> goal pairs instead of the route, e.g. ways out of a hole.

function settle(sim, [s, y]) {
  sim.place(s, y + 0.05);
  for (let i = 0; i < 180; i++) sim.step();
  const off = Math.hypot(sim.s - s, sim.y - y); if (off < 0.35) return off;
  // a wall on the right pushes the hook, so try again holding it out to the left
  sim.place(s, y + 0.05); const o = sim.save(); o.h[0] -= 1.8; o.ha = o.a = Math.PI; o.c = { x: -0.9, y: 0.28 }; o.t = { ...o.c }; sim.load(o);
  for (let i = 0; i < 180; i++) sim.step();
  return Math.hypot(sim.s - s, sim.y - y);
}
function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }

function solve(sim, i, j, budget, seed) {
  const rnd = rng(seed), goal = ROUTE[j];
  settle(sim, ROUTE[i]);
  const cells = new Map(), list = [];
  // remaining distance along the hop, through any 'via' points (moving or slippery places)
  const pts = ROUTE.slice(i, j + 1).filter((q, k, a) => k === 0 || k === a.length - 1 || q[2]), left = pts.map(() => 0);
  for (let k = pts.length - 2; k >= 0; k--) left[k] = left[k + 1] + Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
  const near = () => Math.hypot(sim.s - goal[0], sim.y - goal[1]);
  const dist = () => { if (pts.length === 2) return near(); let b = Infinity; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], dx = pts[k + 1][0] - ax, dy = pts[k + 1][1] - ay, L = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((sim.s - ax) * dx + (sim.y - ay) * dy) / L)); b = Math.min(b, 1.3 * Math.hypot(sim.s - ax - dx * t, sim.y - ay - dy * t) + left[k + 1] + (1 - t) * Math.sqrt(L)); } return b; };
  const push = (parent, act) => {
    const v = sim.barrel.getLinearVelocity();
    const key = `${sim.spinners.some((q) => Math.abs(q.s - ROUTE[i][0]) < q.arm + 10 && Math.abs(q.y - ROUTE[i][1]) < q.arm + 10) ? Math.round(sim.time * 2) % 8 : 0},${Math.round(sim.s / 0.35)},${Math.round(sim.y / 0.35)},${Math.round(v.y / 4)},${Math.round(sim.cmd.x / 1.2)},${Math.round(sim.cmd.y / 1.2)}`;
    if (cells.has(key)) return;
    const c = { st: sim.save(), d: dist(), n: 0, parent, act };
    cells.set(key, c); list.push(c);
  };
  const span = Math.max(9, dist() * 1.25);
  push(null, null);
  const t0 = performance.now(); let tries = 0;
  while (performance.now() - t0 < budget * 1000) {
    // tournament pick: near the goal and rarely visited
    let best = null, bs = Infinity;
    for (let k = 0; k < 7; k++) {
      const c = list[(rnd() * list.length) | 0];
      const sc = c.d + 0.35 * Math.sqrt(c.n);
      if (sc < bs) { bs = sc; best = c; }
    }
    best.n++; tries++;
    sim.load(best.st);
    const act = [], n = 1 + ((rnd() * 3) | 0);
    for (let q = 0; q < n; q++) {
      const a = rnd() * Math.PI * 2, r = 0.4 + rnd() * (TUNE.reach - 0.4);
      act.push([Math.cos(a) * r, Math.sin(a) * r, 8 + ((rnd() * 50) | 0)]);
    }
    let ok = false;
    for (const [x, y, k] of act) {
      sim.setTarget(x, y);
      for (let q = 0; q < k && !ok; q++) {
        sim.step();
        if (q % 4 === 0 && near() < 0.75 && sim.barrel.getLinearVelocity().length() < 2.5) ok = true;
      }
      if (ok) break;
    }
    if (ok) {
      const path = [act]; let c = best;
      while (c.act) { path.unshift(c.act); c = c.parent; }
      return { ok: true, tries, moves: path.length, path };
    }
    if (dist() < span) push(best, act);
  }
  return { ok: false, tries, best: Math.min(...list.map((c) => c.d)) };
}

if (!isMainThread) {
  const sim = new Sim(LEVEL);
  parentPort.on('message', (m) => {
    if (m.kind === 'settle') parentPort.postMessage({ ...m, off: settle(sim, ROUTE[m.i]), at: [sim.s, sim.y] });
    else {
      // restart from scratch when a search gets stuck
      let r, tries = 0; for (let k = 0; k < 4; k++) { r = solve(sim, m.i, m.j, m.budget / 4, m.seed + k * 1009); tries += r.tries; if (r.ok) break; }
      parentPort.postMessage({ ...m, ...r, tries });
    }
  });
} else {
  const budget = +(process.argv[2] || 12), from = +(process.argv[3] || 0), to = Math.min(ROUTE.length - 1, +(process.argv[4] || 999));
  const n = Math.max(2, Math.floor(os.cpus().length * 0.6));
  const workers = Array.from({ length: n }, () => new Worker(fileURLToPath(import.meta.url), { workerData: {} }));
  const runAll = (jobs) => new Promise((done) => {
    const out = []; let next = 0, live = 0;
    const feed = (w) => { if (next < jobs.length) { live++; w.postMessage(jobs[next++]); } else if (!live) done(out); };
    for (const w of workers) { w.removeAllListeners('message'); w.on('message', (r) => { live--; out.push(r); feed(w); }); }
    for (const w of workers) feed(w);
  });
  const t0 = performance.now();
  const st = (await runAll(Array.from({ length: to - from + 1 }, (_, k) => ({ kind: 'settle', i: from + k })).filter((q) => !ROUTE[q.i][2]))).sort((a, b) => a.i - b.i);
  const solid = [];
  for (const r of st) if (r.off < 0.6) solid.push(r.i); else console.log(`  waypoint ${r.i} [${ROUTE[r.i]}] not standable, slid to ${r.at.map((v) => v.toFixed(1))}`);
  const jobs = HOPS ? HOPS.map((_, k) => ({ kind: 'solve', i: k * 2, j: k * 2 + 1, budget, seed: (+process.argv[5] || 77) + k })) : solid.slice(1).map((j, k) => ({ kind: 'solve', i: solid[k], j, budget, seed: (+process.argv[5] || 77) + j }));
  const res = (await runAll(jobs)).sort((a, b) => a.i - b.i);
  for (const r of res) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.i}->${r.j} [${ROUTE[r.i]}]->[${ROUTE[r.j]}] tries ${r.tries}` + (r.ok ? ` moves ${r.moves}` : ` closest ${r.best.toFixed(2)}`));
  console.log(`${res.filter((r) => r.ok).length}/${res.length} hops solved, ${n} workers, ${((performance.now() - t0) / 1000).toFixed(0)}s`);
  process.exit(res.every((r) => r.ok) ? 0 : 1);
}
