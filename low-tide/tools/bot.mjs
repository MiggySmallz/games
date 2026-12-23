// A test player. It walks about, farms, mixes, sells and dodges wardens through the same controls you use,
// and prints how each day went. Usage: npm run bot -- [days] [seed]
import * as game from '../src/game.js';
import { CROPS, INGREDIENTS, mixEffects } from '../src/data/plants.js';
import { PEOPLE, CUSTOMERS, WORKERS } from '../src/data/people.js';
import { PROPERTY, UPGRADES } from '../src/data/progress.js';
import { SHOPS, ITEMS } from '../src/data/items.js';

const days = +(process.argv[2] || 14), seed = +(process.argv[3] || 1), DT = 1 / 20, SHOW = !process.env.QUIET;
const g = game.newGame(seed), s = g.s, p = s.player, tally = { sold: 0, asked: 0, caught: 0, stuck: 0, ticks: 0, ms: 0, worst: 0 };
const T = (n) => Math.floor(n) + 0.5, find = (f) => s.bag.findIndex((c) => c && f(c)), count = (id) => game.countItem(s.bag, id);
const lines = [];

function* wait(minutes) { const to = s.min + minutes; while (s.min < to) yield {}; }
function* go(map, x, y, near = 0.35, sneak = false) {
  x = T(x); y = T(y);
  for (let tries = 0; p.map !== map && tries < 6; tries++) { // through whichever door leads there
    const d = game.MAPS[p.map].doors.find((q) => q.to === map) || game.MAPS[p.map].doors.find((q) => q.to === 'world' || q.to === 'house');
    if (!d) return false; const from = p.map; yield* path(d.x, d.y, 0.9, sneak);
    for (let i = 0; i < 60 && p.map === from; i++) { const dx = d.x + 0.5 - p.x, dy = d.y + 0.5 - p.y, l = Math.hypot(dx, dy) || 1; yield { ax: dx / l, ay: dy / l }; }
    yield {};
  }
  return p.map === map && (yield* path(x, y, near, sneak));
}
function* path(x, y, near, sneak) {
  const map = p.map; x = T(x); y = T(y);
  for (let round = 0; round < 12; round++) {
    const way = game.findPath(map, p.x, p.y, x, y, g); if (!way) return false;
    for (const q of way) {
      if (outLate() && (g.rt.look = (g.rt.look || 0) + 1) % 2 === 0) { const was = p.x + p.y; yield* dodge(); if (Math.abs(p.x + p.y - was) > 0.5) break; }
      let best = 1e9, slow = 0;
      for (;;) {
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < 0.16) break;
        if (d < best - 0.01) { best = d; slow = 0; } else if (++slow > 30) break;
        const k = Math.min(1, d / 0.25); yield { ax: dx / d * k, ay: dy / d * k, sneak }; if (p.map !== map) return false;
      }
      if (slow > 30) break;
    }
    if (Math.hypot(p.x - x, p.y - y) < near + 0.9) return true;
  }
  tally.stuck++; if (SHOW) lines.push(`  stuck going to ${map} ${x},${y} from ${p.x.toFixed(1)},${p.y.toFixed(1)}`); return false;
}
// Wardens: keep out of the way of torches, hide if there's somewhere close, throw chips if chased.
const minutesTo = (x, y) => game.pathLength('world', p.x, p.y, x, y, g) / 4.6 * game.MIN_PER_SEC;
const outLate = () => p.map === 'world' && game.curfew(g) && !game.safeHere(g);
function* dodge() {
  if (!outLate()) return; const close = s.wardens.filter((w) => game.dist(w, p) < 9).sort((a, b) => game.dist(a, p) - game.dist(b, p))[0]; if (!close) return;
  if (s.chase.on && game.dist(close, p) < 4 && count('chips') && !g.rt.threw) { g.rt.threw = s.min; game.throwChips(g, close.x, close.y); }
  if (s.min - (g.rt.threw || 0) > 30) g.rt.threw = 0;
  if (game.canSee(g, 'world', close.x, close.y, p.x, p.y)) return;
  const spot = game.MAPS.world.props.map((q, i) => [Math.hypot(q.x + 0.5 - p.x, q.y + 0.5 - p.y), i, q]).filter(([d, i]) => d < 5 && game.canHide(g, i)).sort((a, b) => a[0] - b[0])[0]; if (!spot) return;
  const [, i, q] = spot, way = game.findPath('world', p.x, p.y, q.x + 0.5, q.y + 0.5, g) || [];
  for (const k of way) for (let n = 0; n < 20 && Math.hypot(k.x - p.x, k.y - p.y) > 0.16; n++) { const d = Math.hypot(k.x - p.x, k.y - p.y); yield { ax: (k.x - p.x) / d, ay: (k.y - p.y) / d, sneak: !s.chase.on }; }
  if (!game.hide(g, i).ok) return; tally.hid = (tally.hid || 0) + 1; const until = s.min + 60;
  while (s.min < until && s.wardens.some((w) => game.dist(w, p) < 7.5)) yield {}; if (p.hidden != null) game.unhide(g);
}
const holdItem = (id) => { const i = find((c) => c.item === id); if (i < 0) return false; if (i >= game.HOTBAR) { [s.bag[7], s.bag[i]] = [s.bag[i], s.bag[7]]; s.held = 7; } else s.held = i; return true; };
function* use(x, y) { yield { act: true, target: { x, y } }; for (let i = 0; i < 5; i++) yield {}; }

const plot = []; for (let y = 14; y < 19; y++) for (let x = 7; x < 14; x++) plot.push([x, y]); // the walled garden
const size = () => Math.min(plot.length, 8 + s.day * 2);
function* tend() {
  for (const [x, y] of plot.slice(0, size())) {
    const key = 'world:' + x + ',' + y; let c = s.soil[key]?.crop; if (p.energy < 4 || !game.isYours(g, 'world', x, y)) continue;
    const seed = find((q) => ITEMS[q.item]?.kind === 'seed' && CROPS[ITEMS[q.item].plants].seasons.includes(game.season(g)));
    if (!c && seed < 0) continue; if (c && s.soil[key].wet && game.cropStage(c) < 4) continue;
    if (!(yield* go('world', x, y, 0.8))) continue;
    if (c && (game.cropStage(c) === 4 || c.dead)) { holdItem('hoe'); yield* use(x, y); c = s.soil[key]?.crop; }
    if (!c) {
      if (!s.soil[key]) { holdItem('hoe'); yield* use(x, y); }
      const b = Object.keys(CROPS).filter((k) => count('seed_' + k) && CROPS[k].seasons.includes(game.season(g))).sort((a, b) => (CROPS[b].value || 0) - (CROPS[a].value || 0))[0];
      if (b && holdItem('seed_' + b)) yield* use(x, y);
    }
    if (s.soil[key]?.crop && !s.soil[key].wet) { holdItem('can'); yield* use(x, y); }
  }
}
function buy(shop, id, n) { const r = game.buy(g, shop, id, n); return r.ok; }
function* shopAt(shop, list) {
  if (!list.length || !game.shopOpen(g, shop)) return; const k = s.people[SHOPS[shop].keeper], spot = game.MAPS.world.spots[shop]; if (!(yield* go('world', k.x || spot.x, (k.y || spot.y) + 1, 1))) return;
  if (SHOPS[shop].buys) s.bag.forEach((c, i) => { if (c && SHOPS[shop].buys.includes(ITEMS[c.item]?.kind)) game.sell(g, i, c.n); });
  for (const [id, n] of list) if (n > 0) for (let k = n; k > 0; k = Math.floor(k / 2)) if (buy(shop, id, k)) break;
}
const goods = () => s.bag.map((c, i) => [c, i]).filter(([c]) => game.isProduct(c));
function* sellTo(id) { // the best thing in the bag for them, at a fair price
  const o = game.dealInfo(g, id).order, best = goods().filter(([c]) => !o || (c.n >= o.n && (!o.want || c.fx.includes(o.want)))).map(([c, i]) => [game.score(id, c), i]).sort((a, b) => b[0] - a[0])[0]; if (!best) return;
  const st = s.bag[best[1]], n = Math.min(st.n, o ? o.n : 2); if (o && n < o.n) return;
  const r = game.makeDeal(g, id, best[1], n, Math.round(game.fairPrice(g, id, st, n))); tally.asked++; if (r.accepted) tally.sold++; yield* wait(5);
}
function* reach(id) { for (let i = 0; i < 4; i++) { const q = s.people[id]; if (q.away || q.map !== 'world') return false; yield* go('world', q.x, q.y, 1.2, game.curfew(g)); if (game.dist(q, p) < 2.4) return true; } return false; }
function mix() {
  for (const o of s.objs) if (o.type === 'barrel') {
    game.collectMix(g, o.id); if (o.job) continue;
    const top = goods().filter(([c]) => c.n >= 4 && c.fx.length < 4).sort((a, b) => b[0].n - a[0].n)[0]; if (!top) continue;
    const ing = Object.keys(INGREDIENTS).filter((k) => count(k)).map((k) => [game.unitValue({ ...top[0], fx: mixEffects(top[0].fx, k) }), k]).sort((a, b) => b[0] - a[0])[0];
    if (ing) game.startMix(g, o.id, top[1], ing[1], Math.min(top[0].n, 20, count(ing[1]) * 2));
  }
}
function* manage() {
  for (const id of ['stand', 'chipvan', 'arcade', 'hotel']) if (s.owned[id] && s.cash > 80) game.launder(g, id, Math.min(s.cash - 60, game.launderLeft(g, id)));
  for (const id of Object.keys(PROPERTY)) if (!s.owned[id] && s.bank > PROPERTY[id].price * 1.1) game.buyProperty(g, id);
  for (const role of ['farmhand', 'dealer', 'mixer', 'lookout']) if (s.workers.filter((w) => w.role === role).length < 1 && s.cash > WORKERS[role].fee * 1.6) game.hire(g, role);
  for (const w of s.workers) if (w.role === 'dealer') { game.collectDealer(g, w.id); for (const id of CUSTOMERS.filter((k) => s.people[k].customer && !s.people[k].dealer).slice(3)) game.assignCustomer(g, w.id, id); const big = goods().find(([c]) => c.n > 14); if (big) game.stockDealer(g, w.id, big[1], 6); }
}
function* day() {
  s.flags.letter = true; yield* go('world', 22.5, 19);
  if (!s.objs.some((o) => o.type === 'barrel') && count('barrel')) { yield* go('world', 16, 20); for (const [x, y] of [[16, 21], [17, 21], [15, 21], [16, 19], [17, 26], [18, 26]]) { if (s.objs.some((o) => o.type === 'barrel')) break; yield* go('world', x, y + 1); holdItem('barrel'); yield* use(x, y); } }
  yield* tend(); mix(); yield* manage();
  if (s.min < 545) yield* wait(545 - s.min); // the shops open at 8:00 and 9:00
  yield* shopAt('grocer', [['jar', goods().length ? 6 : 0], ['seed_potato', s.day < 10 ? 4 : 0], ['tea', 1]]);
  yield* shopAt('sweets', [['chips', 1 - count('chips')], ...['custard', 'sherbet', 'mustard', 'humbugs', 'icecream', 'yeast', 'seafoam', 'stardust'].filter((k) => !count(k)).map((k) => [k, s.cash + s.bank > 150 ? 8 : 0])]);
  if (!s.objs.some((o) => o.type === 'barrel') && !count('barrel') && s.cash + s.bank > 130) yield* shopAt('hardware', [['barrel', 1]]);
  for (const u of ['can2', 'coat', 'bike', 'boots', 'can3']) if (s.bank + s.cash > UPGRADES[u].price * 3) buy('hardware', u, 1);
  let seeded = false;
  while (s.min < 1500) {
    for (const o of s.orders) if (o.state === 'new' && (o.from < 1230 || s.day > 8) && goods().some(([c]) => c.n >= o.n && (!o.want || c.fx.includes(o.want)))) game.acceptOrder(g, o.id);
    const due = s.orders.find((o) => o.state === 'accepted' && s.min >= o.from - 20 && s.min < o.to && o.day === s.day && goods().some(([c]) => c.n >= o.n && (!o.want || c.fx.includes(o.want))));
    if (due) { const at = game.MAPS.world.spots[due.spot]; yield* go('world', at.x, at.y, 1.5, game.curfew(g)); if (yield* reach(due.who)) yield* sellTo(due.who); yield* wait(6); continue; }
    const fresh = goods().length && s.min < 1230 && CUSTOMERS.find((k) => PEOPLE[k].rank <= game.rankOf(g) && !s.people[k].away && s.people[k].sampled !== s.day && !s.people[k].customer && !s.people[k].skip);
    if (fresh) { if (yield* reach(fresh)) { game.talk(g, fresh); const b = goods().map(([c, i]) => [game.score(fresh, c), i]).sort((a, b) => b[0] - a[0])[0]; if (b) game.offerSample(g, fresh, b[1]); s.people[fresh].sampled = s.day; } else s.people[fresh].sampled = s.day; continue; }
    if (!seeded && s.min >= 1145) { seeded = true; const r = game.rankOf(g), k = Object.keys(CROPS).filter((c) => CROPS[c].banned && CROPS[c].rank <= r && CROPS[c].seasons.includes(game.season(g))).sort((a, b) => CROPS[b].value - CROPS[a].value); if (count('seed_' + k[0]) < 10) yield* shopAt('smuggler', [[('seed_' + k[0]), Math.min(size(), Math.floor((s.cash + s.bank) * 0.5 / ITEMS['seed_' + k[0]].price))]]); continue; }
    if (s.min + minutesTo(22.5, 19) > 1235 && !s.orders.some((o) => o.state === 'accepted' && o.to > s.min && o.day === s.day && goods().some(([c]) => c.n >= o.n))) break;
    if (s.min > 1000 && s.min < 1140 && !s.orders.some((o) => o.state === 'new' || o.state === 'accepted')) { yield* tend(); mix(); }
    yield* wait(15);
  }
  yield* go('world', 22.5, 19, 0.5, true); mix(); yield* go('house', 4, 4, 1.5);
}
const seen = {}, t00 = performance.now(), LIMIT = +(process.env.LIMIT || 55) * 1000;
for (let d = 0; d < days; d++) {
  const run = day(), before = { cash: s.cash, bank: s.bank, sold: tally.sold }; let done = false;
  while (!g.rt.endDay && !done) {
    const n = run.next(); done = n.done; if (performance.now() - t00 > LIMIT) { console.log('out of time on day ' + s.day); process.exit(2); } const t = performance.now(); game.hint(g); game.tick(g, n.value || {}, DT); const ms = performance.now() - t; tally.ms += ms; tally.ticks++; tally.worst = Math.max(tally.worst, ms);
    for (const e of g.ev.splice(0)) { seen[e.t] = (seen[e.t] || 0) + 1; if (e.t === 'caught') tally.caught++; if (e.t === 'open') throw new Error('unexpected panel ' + JSON.stringify(e)); if (e.t === 'rank' && SHOW) lines.push('  rank ' + e.rank); if (e.t === 'quest' && e.done) lines.push('  goal: ' + e.id); if (e.t === 'discover') game.nameProduct(g, e.key, game.suggestName(g, e.stack)); }
    for (const [k, v] of Object.entries({ cash: s.cash, bank: s.bank, x: p.x, y: p.y, energy: p.energy, suspicion: s.suspicion })) if (!Number.isFinite(v) || v < 0) throw new Error(`${k} went wrong: ${v}`);
  }
  const how = g.rt.endDay || 'bed', at = game.clock(s.min), sum = game.sleep(g, how); g.ev.length = 0;
  g.s = game.loadGame(game.saveGame(g)).s; if (JSON.stringify(g.s) !== JSON.stringify(s)) throw new Error('the save changed when loaded'); g.s = s;
  if (SHOW) { console.log(`day ${sum.day} ${how} ${at}  cash £${s.cash} bank £${s.bank}  xp ${s.xp} rank ${game.rankOf(g)}  customers ${s.stats.customers}  deals ${tally.sold - before.sold}  recipes ${s.stats.recipes}  suspicion ${s.suspicion.toFixed(0)}  ${s.weather}`); for (const l of lines.splice(0)) console.log(l); }
}
console.log(`${days} days: ${tally.sold}/${tally.asked} deals agreed, caught ${tally.caught}, hid ${tally.hid || 0}, stuck ${tally.stuck}, escapes ${s.stats.escapes}, ${(tally.ms / tally.ticks).toFixed(3)} ms a tick (worst ${tally.worst.toFixed(1)})`);
if (process.env.EVENTS) console.log(seen);
