// A test player. It walks the real maps, plays the real story and fights the real battles, many times over.
// node tools/bot.mjs [runs]
import { MAPS, SHARDS } from '../src/data/maps.js';
import { SCRIPTS } from '../src/data/story.js';
import { SPECIES, ORDER } from '../src/data/species.js';
import { CARDS } from '../src/data/cards.js';
import { Battle } from '../src/sim/battle.js';
import { makeMon, gainXp, maxHp } from '../src/sim/mon.js';
import * as W from '../src/sim/world.js';

const seeded = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const assert = (ok, m) => { if (!ok) throw new Error(m); };

// ---- data checks
for (const [id, s] of Object.entries(SPECIES)) { for (const [, c] of s.cards) assert(CARDS[c], `${id}: no card ${c}`); if (s.evo) assert(SPECIES[s.evo[0]], `${id}: bad evo`); }
for (const m of Object.values(MAPS)) {
  for (const w of m.wilds) assert(SPECIES[w[0]], `${m.id}: bad wild ${w[0]}`);
  for (const n of m.npcs) { assert(n.script ? SCRIPTS[n.script] : n.lines || n.team, `${m.id}/${n.id}: nothing to say`); for (const t of n.team || []) assert(SPECIES[t[0]], n.id); assert(!'TR#~H'.includes(m.g[n.y][n.x]), `${m.id}/${n.id} stands in ${m.g[n.y][n.x]}`); }
  for (const e of m.exits) { const t = MAPS[e.to]; assert(t && !'TR#~H'.includes(t.g[e.ty][e.tx]), `${m.id} -> ${e.to} lands in something solid`); assert(!t.exits.some((q) => e.tx >= q.x && e.ty >= q.y && e.tx < q.x + q.w && e.ty < q.y + q.h), `${m.id} -> ${e.to} lands on an exit`); }
}

function route(s, goal) { // BFS from s to any square where goal(x,y); people are solid, exits are not stepped on unless they are the goal
  const key = (x, y) => y * 100 + x, from = new Map([[key(s.x, s.y), null]]), q = [[s.x, s.y]];
  while (q.length) {
    const [x, y] = q.shift(); if (goal(x, y)) { const out = []; let k = key(x, y); while (from.get(k)) { const [p, d] = from.get(k); out.unshift(d); k = p; } return out; }
    if (W.exitAt(s, x, y)) continue;
    for (const [d, [dx, dy]] of Object.entries(W.DIRS)) { const X = x + dx, Y = y + dy; if (!from.has(key(X, Y)) && W.walkable(s, X, Y)) { from.set(key(X, Y), [key(x, y), d]); q.push([X, Y]); } }
  } return null;
}

export function fight(b, s, stats, wantCatch) {
  b.startTurn(); let turns = 0;
  while (!b.over && turns++ < 80) {
    for (let n = 0; n < 20 && !b.over; n++) {
      if (wantCatch && b.canPress() && b.foe.hp < b.foe.max * .45) { const k = s.items.glazed ? 'glazed' : s.items.tile ? 'tile' : null; if (k) { s.items[k]--; b.press(W.ITEMS[k].mul); continue; } }
      if (b.me.hp < b.me.max * .3 && s.items.slip && b.kind !== 'wild') { s.items.slip--; b.useSlip(); continue; }
      const inc = b.intents.reduce((t, c) => t + (c.hit ? b.blow(c, b.foe, b.me, true) * (c.times || 1) : 0), 0);
      let best = -1, bv = .1;
      b.hand.forEach((h, i) => {
        if (!b.canPlay(i)) return; const c = CARDS[h.c], a = b.us.list[h.o]; let v = 0;
        if (c.hit) { const d = b.blow(c, a, b.foe) * (c.times || 1) - b.them.guard; v += Math.max(0, d); if (d >= b.foe.hp) v += 12; }
        const need = Math.max(0, inc - b.us.guard); if (c.guard) v += Math.min(need, b.amount(c.guard, a)) * .9; if (c.heal) v += Math.min(a.max - a.hp, b.amount(c.heal, a)) * .8;
        if (c.scorch) v += c.scorch * 2; if (c.chip || c.damp) v += 3; if (c.hone) v += 4; if (c.heat) v += 20; if (c.draw) v += 3;
        if (a.hp < inc && a.hp < a.max * .4) v *= .5; v /= Math.max(.7, c.c); if (v > bv) { bv = v; best = i; }
      });
      if (best < 0) break; b.play(best);
    }
    if (!b.over) b.endTurn();
    for (const u of [...b.us.list, ...b.them.list]) assert(u.hp >= 0 && u.hp <= u.max && Number.isFinite(u.hp), 'bad hp');
  }
  stats.turns.push(turns); assert(b.over, 'a battle never ended'); b.settle(); return b.over;
}

async function run(seed) {
  const rng = seeded(seed), s = W.newGame(), stats = { turns: [], losses: {}, wild: 0, log: [], duels: 0 };
  const reward = (b, coins) => { const xp = b.xp(), top = Math.max(...s.team.map((m) => m.lv)); s.coins += coins; for (const m of s.team) gainXp(m, Math.round(xp * (m.lv < top - 2 ? 1.5 : 1))); };
  const lose = (n) => { stats.losses[n] = (stats.losses[n] || 0) + 1; assert(stats.losses[n] < 25, `stuck on ${n} at ${s.team.map((m) => m.sp + m.lv)}`); W.blackout(s); if (stats.losses[n] >= 2) train(); };
  // After losing twice to the same thing, go and practise, as a person would.
  const train = () => { const m = MAPS[{ cinderrow: 'reedwalk', reedwalk: 'reedwalk', slipwater: 'reedwalk', ashfield: 'ashfield', saltmarket: 'ashfield', tideflats: 'tideflats', highshelf: 'tideflats', windstair: 'windstair' }[s.map] || 'underglaze']; for (let i = 0; i < 5; i++) { stats.wild++; W.healAll(s); const w = W.rollWild(m, rng), b = new Battle({ team: s.team, foes: [w], perks: W.perks(s), rng }); if (fight(b, s, stats) === 'won') reward(b, 10); } W.healAll(s); };
  const g = {
    s, shardTotal: SHARDS, say: async () => {}, note: async () => {}, sfx() {}, save() { JSON.parse(JSON.stringify(s)); },
    ask: async (q, o) => q.startsWith('What should') ? Number(rng() < .5) : 0, pick: async () => Math.floor(rng() * 3), set: (k, v = 1) => { s.flags[k] = v; }, give: (i, n) => { s.items[i] += n; },
    join: async (sp, lv) => W.addMon(s, makeMon(sp, lv)), ending: async (e) => { stats.ending = e; },
    duel: async (d) => { stats.duels++; const b = new Battle({ team: s.team, foes: d.team.map(([a, l]) => makeMon(a, l)), kind: d.master ? 'master' : 'duel', perks: W.perks(s), rng }); if (fight(b, s, stats) !== 'won') { lose(d.name); return false; } reward(b, d.coins); return true; },
    legend: async (sp, lv) => { const b = new Battle({ team: s.team, foes: [makeMon(sp, lv)], kind: 'legend', perks: W.perks(s), rng }); const r = fight(b, s, stats, true); if (r === 'lost') { lose(sp); return r; } reward(b, 0); if (r === 'caught') swapIn(b.foe.mon); return r; },
  };
  const swapIn = (m) => { W.addMon(s, m); if (s.box.includes(m)) { const i = s.team.reduce((b, x, k) => x.lv < s.team[b].lv ? k : b, 0); if (s.team[i].lv < m.lv) { s.box.push(s.team[i]); s.box.splice(s.box.indexOf(m), 1); s.team[i] = m; } } };
  const talk = async (n) => { if (n.script) return SCRIPTS[n.script](g); if (n.team && !s.flags['beat_' + n.id]) { if (await g.duel({ name: n.name, team: n.team, coins: n.coins })) { s.flags['beat_' + n.id] = 1; return; } } };
  const tired = () => s.team.some((m) => m.hp < maxHp(m) * .35);
  const slip = () => { for (const m of s.team) while (m.hp < maxHp(m) * .5 && s.items.slip) { s.items.slip--; m.hp = Math.min(maxHp(m), m.hp + Math.round(maxHp(m) * W.slipHeal(s))); } };
  // Take one real step and deal with whatever it sets off. Returns false if thrown back to a kiln.
  const walk = async (d) => {
    const map = s.map, r = W.step(s, d); if (!r.moved) return true;
    if (r.exit) { W.travel(s, r.exit.to, r.exit.tx, r.exit.ty); return true; }
    const e = W.arrive(s, rng);
    if (e.spotted) { await talk(e.spotted); if (s.map !== map || !s.team.some((m) => m.hp > 0)) return false; slip(); }
    if (e.wild) {
      stats.wild++; const w = e.wild, want = (s.team.length < 4 || (!s.caught[w.sp] && rng() < .5)) && s.items.tile + s.items.glazed > 0 && !s.team.some((m) => m.sp === w.sp);
      const b = new Battle({ team: s.team, foes: [w], perks: W.perks(s), rng }), out = fight(b, s, stats, want); if (out === 'lost') { lose('wild ' + map); return false; }
      reward(b, 6 + w.lv * 2); if (out === 'caught') swapIn(w); slip();
    } return true;
  };
  const go = async (goal, what) => { for (let n = 0; n < 60; n++) { const map = s.map, p = route(s, goal); assert(p, `${map}: cannot reach ${what} from ${s.x},${s.y}`); let ok = true; for (const d of p) { const x = s.x, y = s.y; if (!await walk(d)) { ok = false; break; } if (s.map !== map) return true; if (s.x === x && s.y === y) { ok = false; break; } } if (s.map !== map) return false; if (ok) return true; } throw new Error('walked in circles to ' + what); };
  const near = (n) => (x, y) => { for (const [dx, dy] of Object.values(W.DIRS)) { const X = x + dx, Y = y + dy; if (X >= n.x && Y >= n.y && X < n.x + n.w && Y < n.y + n.h) return true; } return false; };
  const shop = () => { while (s.coins >= 45 && s.items.slip < 6) { s.coins -= 45; s.items.slip++; } while (s.coins >= 40 && s.items.tile < 6) { s.coins -= 40; s.items.tile++; } while (s.coins >= 330 && s.items.glazed < 5) { s.coins -= 130; s.items.glazed++; } };
  const legs = [['slipwater', 'reedwalk'], ['reedwalk', 'cinderrow'], ['cinderrow', 'ashfield'], ['ashfield', 'saltmarket'], ['saltmarket', 'tideflats'], ['tideflats', 'highshelf'], ['highshelf', 'windstair'], ['windstair', 'underglaze'], ['underglaze', 'almanac'], ['almanac', null]];
  const done = (n) => s.flags['beat_' + n.id] || (n.hide && s.flags[n.hide]) || (n.script?.startsWith('master') && s.flags['mark' + n.script.slice(-1)]) || (n.id === 'lorne' && s.flags.ending) || (n.id === 'maud' && s.starter);
  let guard = 0;
  for (let li = 0; li < legs.length;) {
    assert(guard++ < 900, `never finished ${s.map}: ${s.team.map((m) => m.sp + m.lv)}`);
    const cur = legs.findIndex((l) => l[0] === s.map); if (cur < li) { const e = MAPS[s.map].exits.find((q) => q.to === legs[cur][1]); await go((x, y) => x === e.x && y === e.y, 'the way back'); continue; } li = cur;
    const m = MAPS[s.map], kiln = m.houses.find((h) => h.kind === 'kiln');
    if (kiln) s.rest = [s.map, kiln.door[0], kiln.door[1] + 1];
    const heal = async () => { if (kiln) { if (await go((x, y) => x === kiln.door[0] && y === kiln.door[1] + 1, 'the kiln') && s.map === m.id) { W.healAll(s); shop(); } } };
    if (s.team.length && (tired() || guard < 3)) await heal(); if (s.map !== m.id) continue;
    const sh = m.shards.find((h) => !s.shards.includes(h.id) && route(s, (x, y) => x === h.x && y === h.y)); if (sh) { await go((x, y) => x === sh.x && y === sh.y, 'a shard'); continue; }
    // Wander the long grass for a bit first, as a person would.
    const goalLv = { reedwalk: 5, ashfield: 11, tideflats: 17, windstair: 23, underglaze: 28 }[m.id];
    if (goalLv && !s.flags['done_' + m.id] && (s.team.length < Math.min(4, 2 + li) || Math.max(...s.team.map((q) => q.lv)) < goalLv) && s.items.tile + s.items.glazed > 0) { const spots = []; m.g.forEach((r, y) => r.forEach((c, x) => { if (c === 'w' && route(s, (a, b) => a === x && b === y)) spots.push([x, y]); })); const [X, Y] = spots[Math.floor(rng() * spots.length)]; if (!await go((x, y) => x === X && y === Y, 'the grass')) continue; if (guard % 40) continue; s.flags['done_' + m.id] = 1; }
    const todo = W.npcsOn(s).filter((n) => (n.team || n.script) && !done(n) && route(s, near(n)))[0];
    if (todo) { if (kiln && todo.script?.startsWith('master')) { await heal(); if (s.map !== m.id) continue; } if (await go(near(todo), todo.id) && s.map === m.id && !done(todo)) { await talk(todo); slip(); if (done(todo) && /master|leg|pim|lorne/.test(todo.script || '')) stats.log.push(`${todo.name.split(' ').pop()}@${s.team.map((q) => q.lv).join('/')}`); } continue; }
    if (!legs[li][1]) break;
    const e = m.exits.find((q) => q.to === legs[li][1]); assert(!e.need || s.flags[e.need], `${m.id}: exit locked with nothing left to do`); await go((x, y) => x === e.x && y === e.y, 'the exit to ' + e.to);
  }
  assert(s.flags.ending, 'no ending'); assert(s.shards.length === SHARDS, `only ${s.shards.length}/${SHARDS} shards reachable`);
  s.map = 'slipwater'; await SCRIPTS.maud(g); assert(s.caught.oddment, 'Oddment never joined');
  stats.s = s; return stats;
}
const runs = +(process.argv[2] || 40), from = +(process.argv[3] || 0), all = [], bad = {}, stop = Date.now() + 50000; let n = 0;
for (let i = 1; i <= runs && Date.now() < stop; i++) { n++; try { all.push(await run((from + i) * 7919)); } catch (e) { bad[e.message] = (bad[e.message] || 0) + 1; if (process.env.TRACE) console.error(e); } }
const avg = (a) => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-', loss = {};
for (const r of all) for (const [k, v] of Object.entries(r.losses)) loss[k] = (loss[k] || 0) + v;
console.log(`${all.length}/${n} stories finished`); if (Object.keys(bad).length) console.log('failures', bad);
if (all.length) {
  console.log(`per story: ${avg(all.map((r) => r.wild))} wild battles, ${avg(all.map((r) => r.duels))} duels, ${avg(all.flatMap((r) => r.turns))} turns each, ${avg(all.map((r) => Object.values(r.losses).reduce((a, b) => a + b, 0)))} losses, ${avg(all.map((r) => Object.keys(r.s.caught).length))}/${ORDER.length} species, ${avg(all.map((r) => r.s.coins))} coins left`);
  console.log('losses per story:', Object.fromEntries(Object.entries(loss).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / all.length).toFixed(2)])));
  console.log('levels:', all[0].log.join('  ')); for (const st of ['tindrel', 'dribblet', 'pottle']) { const r = all.filter((q) => q.s.starter === st); console.log(st, r.length, 'runs,', avg(r.map((q) => Object.values(q.losses).reduce((a, b) => a + b, 0))), 'losses'); }
}
if (Object.keys(bad).length) process.exitCode = 1;
