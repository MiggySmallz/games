// Things that happen when you dash. Each one stacks up to its max, and every stack makes it stronger.
// game.js calls the four functions below; nothing else needs to know how an effect works.
export const DASH_ITEMS = {
  banana: { n: 'Banana', d: 'Dashing drops a peel. They slip', max: 4, dash: 1, f: (s) => (s.peel += 1) },
  sauce: { n: 'Hot Sauce', d: 'Dashing leaves a trail of fire', max: 4, dash: 1, f: (s) => (s.sauce += 1) },
  socks: { n: 'Nylon Socks', d: 'Dashing shocks everyone nearby', max: 4, dash: 1, f: (s) => (s.socks += 1) },
  elbows: { n: 'Sharp Elbows', d: 'Dash through bags to hurt and shove them', max: 4, dash: 1, f: (s) => (s.elbows += 1) },
  popper: { n: 'Party Popper', d: 'Something explodes where your dash ends', max: 4, dash: 1, f: (s) => (s.popper += 1) },
  icepack: { n: 'Ice Pack', d: 'Dashing freezes whatever was next to you', max: 4, dash: 1, f: (s) => (s.icepack += 1) },
  cutout: { n: 'Cardboard Cutout', d: 'Dashing leaves a fake you for them to chase', max: 3, dash: 1, f: (s) => (s.cutout += 1) },
  bubble: { n: 'Bubble Wrap', d: 'Dashing pops every bullet you pass', max: 3, dash: 1, f: (s) => (s.bubble += 1) },
  skates: { n: 'Roller Skates', d: 'One more dash before you need a rest', max: 2, dash: 1, rare: 1, f: (s) => (s.skates += 1) },
};
export const DASH_STATS = { peel: 0, sauce: 0, socks: 0, elbows: 0, popper: 0, icepack: 0, cutout: 0, bubble: 0, skates: 0 };

const { hypot, max, random } = Math;
const power = (g) => g.s.dmg * g.hpMul() ** 0.6; // keeps up with how tough the bags are
const state = (g) => (g.dashState ||= { fires: [], burnt: new Map(), hits: new Set(), fireAt: 0, restCut: 0 });
const from = (p, e, q) => ({ kx: (e.x - p.x) / (q || 1), ky: (e.y - p.y) / (q || 1) });

function popDecoy(g) {
  const d = g.decoy, n = max(1, g.s.cutout); g.decoy = null; if (!d) return; const r = 110 + 20 * n;
  g.on('decoyPop', { x: d.x, y: d.y, r }); g.boom(d.x, d.y, r, 30 * n * power(g), { by: 'dash', proc: 1, k: 420 });
}
function ignite(g, st) { const p = g.p, n = g.s.sauce, T = 1.6 + 0.4 * n; st.fires.push({ x: p.x, y: p.y + 10, r: 26 + 5 * n, t: T, T }); if (st.fires.length > 90) st.fires.shift(); }

// the tick a dash begins
export function dashStart(g) {
  const p = g.p, s = g.s, st = state(g), x = p.x, y = p.y; st.hits.clear(); st.fireAt = 0; st.on = true;
  if (s.peel) g.zones.push({ k: 'peel', x, y, r: 26 + 8 * s.peel, t: 8, T: 8, tick: 0 });
  if (s.sauce) { ignite(g, st); g.on('dashfire', { x, y, r: 26 + 5 * s.sauce }); }
  if (s.icepack) {
    const r = 100 + 25 * s.icepack; g.on('dashice', { x, y, r });
    g.near(x, y, r, (e, q) => { if (e.k !== 'case') g.hit(e, 6 * s.icepack * power(g), { by: 'dash', proc: 1, ice: 0.7 + 0.3 * s.icepack, k: 60, ...from(p, e, q) }); });
  }
  if (s.socks) {
    const all = []; g.near(x, y, 170 + 30 * s.socks, (e, q) => { if (e.k !== 'case') all.push([q, e]); });
    const near = all.sort((a, b) => a[0] - b[0]).slice(0, 4 + 4 * s.socks);
    if (near.length) { g.on('dashzap', { x, y, r: 170 + 30 * s.socks, pts: near.map(([, e]) => [e.x, e.y]) }); for (const [q, e] of near) g.hit(e, 9 * s.socks * power(g), { by: 'dash', proc: 1, zap: 1, k: 80, ...from(p, e, q) }); }
  }
  if (s.cutout && !g.decoy && st.restCut <= 0) { const T = 1.4 + 0.5 * s.cutout; g.decoy = { x, y, t: T, T, face: p.face }; st.restCut = T + 1.5; g.on('decoy', { x, y }); }
}

// every tick while dashing, after moving
export function dashTick(g, dt) {
  const p = g.p, s = g.s, st = state(g), n = s.elbows;
  g.near(p.x, p.y, 26 + 8 * n, (e) => {
    if (st.hits.has(e.id) || (e.k === 'case' && !n)) return; st.hits.add(e.id);
    // a bump for everyone, a proper hit with Sharp Elbows
    const side = random() < 0.5 ? 0.45 : -0.45, d = 4 * s.dmg * g.hpMul() ** 0.35 + 22 * n * power(g);
    g.on('elbow', { x: e.x, y: e.y, n, r: e.r, a: Math.atan2(p.dy, p.dx) }); g.hit(e, d, { by: 'dash', proc: 1, k: 260 + 320 * n, kx: p.dx - p.dy * side, ky: p.dy + p.dx * side }); if (n && !e.boss && !e.dead && e.k !== 'case') e.fly = 0.3;
  });
  if (s.sauce && (st.fireAt += dt) >= 0.03) { st.fireAt = 0; ignite(g, st); }
  if (s.bubble) { const R = 60 + 30 * s.bubble; for (const b of g.bad) if (!b.dead && hypot(b.x - p.x, b.y - p.y) < R + b.r) { b.dead = true; g.on('bubble', { x: b.x, y: b.y, r: 26 }); } }
}

// the tick it ends
export function dashEnd(g) {
  const p = g.p, n = g.s.popper, st = state(g); st.on = false; if (!n) return; const r = 85 + 20 * n;
  g.on('popper', { x: p.x, y: p.y, r, a: Math.atan2(p.dy, p.dx) }); g.boom(p.x, p.y, r, 26 * n * power(g), { by: 'dash', proc: 1, k: 420 });
}

// every tick, dashing or not
export function dashUpdate(g, dt) {
  const st = g.dashState; if (!st) return; st.restCut -= dt;
  for (const f of st.fires) {
    f.t -= dt; if (f.t <= 0) continue; const n = max(1, g.s.sauce);
    g.near(f.x, f.y, f.r * 0.8, (e) => { if (e.k === 'case' || (st.burnt.get(e.id) || 0) > g.t) return; st.burnt.set(e.id, g.t + 0.3); g.hit(e, 2.2 * n * power(g), { by: 'dash', proc: 1, fire: 1 }); });
  }
  if (st.fires.length) st.fires = st.fires.filter((f) => f.t > 0); else if (st.burnt.size) st.burnt.clear();
  if (g.decoy && (g.decoy.t -= dt) <= 0) popDecoy(g);
}
