// The Office of Reasonable Behaviour: patrols, sight, chases, searches, farm inspections and raids.
//
// The rule that keeps it fair: a warden only ever knows what they have seen or heard. They chase the last place
// they saw you, not where you are, and every bit of alert comes with a reason the player can read (w.why).
import { CURFEW, addSuspicion, addXp, chance, clamp, clock, contrabandIn, curfew, dirTo, dist, emit, hasUpgrade, isProduct, money, newId, pick, rand, randInt, rankOf, takeItem, toast } from '../core.js';
import { WRAPS } from '../data/plants.js';
import { PEOPLE } from '../data/people.js';
import { PROPS } from '../data/places.js';
import { RAID_AT } from '../data/progress.js';
import { FIELDS, MAPS } from './map.js';
import { canSee, findPath, moveBody, solidAt, walk } from './world.js';
import { visibleContraband } from './farm.js';
import { eventToday } from './quests.js';

const PATROL = 2.1, LOOK_IN = 2.7, CHASE = 4.95, HALF_CONE = (75 / 2) * Math.PI / 180, LOSE = 6, CHIP_RANGE = 7, CHIP_HIT = 3, CHIP_TIME = 8;
const NAMES = ['Warden Crumb', 'Warden Bristow', 'Warden Tuttle', 'Warden Stiff', 'Warden Pence', 'Warden Mould'];
// Each beat is a handful of spots. A warden walks to whichever has gone longest without a visit, and changes beat now and then.
const BEATS = {
  town: ['square', 'grocer', 'sweets', 'hardware', 'postoffice', 'townhall', 'library', 'churchyard'],
  front: ['promenade', 'pier', 'chippy', 'arcade', 'alley', 'beach', 'huts'],
  harbour: ['harbour', 'jetty', 'promenade', 'huts', 'smuggler'],
  hill: ['bnb', 'manor', 'clinic', 'pub', 'cliff', 'lighthouse', 'square'],
  lane: ['church', 'churchyard', 'estates', 'station', 'woods', 'farmgate', 'square'],
};
const QUIET = { smuggler: 0.35, farmgate: 0.45, woods: 0.6, lighthouse: 0.6 }; // places they get round to less often
const SHOUTS = { curfew: ['Oi! It\'s past nine!', 'You there! Bed!', 'Curfew! That means you!'], deal: ['I saw that!', 'What did you just hand them?', 'Oi! Unlicensed fun!'], bag: ['A word about that bag.', 'Open the bag, please.'], raid: ['What have you got there?', 'Put that down!'] };

export const lawState = (g) => (g.s.law ??= { seen: {}, visit: null, lastVisit: 0, fuss: 0, noted: {}, calm: 0, slips: 0, bell: 0 });
const now = (g) => g.s.day * 1440 + g.s.min;
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const wrapAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const spot = (name) => MAPS.world.spots[name];
const say = (g, w, text) => emit(g, 'shout', { id: w.id, x: w.x, y: w.y, text });
export function sendMessage(g, who, text, extra) { const m = { id: newId(g), who, text, day: g.s.day, min: g.s.min, order: null, read: false, ...extra }; g.s.messages.push(m); emit(g, 'message', { id: m.id }); return m; }

function faceTo(w, ang, rate, dt) { // turn smoothly, never snap
  const d = wrapAng(ang - w.ang), step = rate * dt;
  w.ang = wrapAng(w.ang + clamp(d, -step, step)); w.dir = dirTo(Math.cos(w.ang), Math.sin(w.ang)); return Math.abs(d) <= step;
}
// Walk somewhere and look where you're going. Returns true on arrival.
function goTo(g, w, tx, ty, speed, dt) {
  const ox = w.x, oy = w.y, there = walk(g, w, Math.floor(tx), Math.floor(ty), speed, dt), dx = w.x - ox, dy = w.y - oy, d = Math.hypot(dx, dy);
  w.moving = d > 1e-4;
  if (w.moving) faceTo(w, Math.atan2(dy, dx) + (speed < 3 ? Math.sin(w.swing = (w.swing || 0) + dt * 1.3) * 0.22 : 0), speed < 3 ? 4.5 : 9, dt);
  w.stuck = !there && d < speed * dt * 0.2 ? (w.stuck || 0) + dt : 0;
  return there;
}

// ---- What wardens can see
export const sightRange = (g) => (g.s.weather === 'fog' ? 3.5 : (curfew(g) || g.s.min > 1170 ? 5.5 : 6.5) * (g.s.weather === 'storm' ? 0.8 : 1));
export const sightCone = HALF_CONE * 2; // radians, for drawing
function inCone(g, w, at, range = sightRange(g), half = HALF_CONE) {
  const d = dist(w, at); if (d > range || g.s.player.map !== 'world' && at === g.s.player) return 0;
  const off = Math.abs(wrapAng(angTo(w, at) - w.ang));
  if (off > half && d > 0.9) return 0;
  if (!canSee(g, 'world', w.x, w.y, at.x, at.y)) return 0;
  return (0.3 + 2.4 * (1 - d / range) ** 2) * (off > half * 0.6 ? 0.7 : 1); // alert per second: about 1.1 s at mid range
}
const seesPlayer = (g, w, chasing) => (g.s.player.hidden != null || g.s.player.map !== 'world' || w.mode === 'distracted' || w.kind === 'inspector' ? 0 : inCone(g, w, g.s.player, sightRange(g) + (chasing ? 2.5 : 0), chasing ? 1.75 : HALF_CONE));

const farmZone = () => MAPS.world.zones.find((z) => z.id === 'farm');
export const onOwnLand = (g, at = g.s.player) => { if ((at.map ?? 'world') !== 'world') return true; const z = farmZone(); return !!z && at.x >= z.x && at.x < z.x + z.w && at.y >= z.y && at.y < z.y + z.h; };
const raiding = (g) => g.s.raid?.state === 'on';
export const safeHere = (g) => (g.s.player.map !== 'world' ? true : onOwnLand(g) && !raiding(g)); // wardens need paperwork to cross your fence
// How much banned produce a warden could notice you hauling. Pies look like pies.
export const showing = (g) => g.s.bag.reduce((t, c) => t + (isProduct(c) ? c.n * (1 - WRAPS[c.wrap].miss) : 0), 0);
const dealing = (g) => (g.rt.dealUntil || 0) > (g.rt.dealUntil > 2000 ? now(g) : g.s.min);

// What you're doing wrong right now, if anything: { key, why, rate }
export function wrongdoing(g) {
  if (safeHere(g) || g.s.player.hidden != null || lawState(g).calm > 0) return null;
  if (dealing(g)) return { key: 'deal', why: 'They saw you selling.', rate: 1.5 };
  if (raiding(g) && onOwnLand(g) && showing(g) > 0) return { key: 'raid', why: 'You\'re carrying goods during a raid.', rate: 1.2 };
  if (curfew(g)) return { key: 'curfew', why: 'You\'re out after curfew.', rate: g.s.min < CURFEW + 10 ? 0.5 : 1 };
  return null;
}
function nosy(g, w) { // by day, once the town is suspicious, some wardens want to look in a full bag. Each one makes up their mind for a while.
  const n = showing(g); if (g.s.suspicion < 30 || n < 6 || curfew(g) || safeHere(g) || lawState(g).calm > 0) return null;
  if (!(w.nosyUntil > now(g))) { w.nosyUntil = now(g) + 100; w.nosy = chance(g, clamp((g.s.suspicion - 20) / 110 + n / 200, 0, 0.8)); }
  return w.nosy ? { key: 'bag', why: 'They want a look in your bag.', rate: 0.65 } : null;
}

// ---- The wardens themselves
export const wardensOn = (g, night = g.s.min >= CURFEW - 20) => { const r = rankOf(g); return (night ? 3 + (r >= 3) + (r >= 6) : 2) + (eventToday(g)?.wardens || 0); };
function addWarden(g, at, beat, extra) {
  const used = g.s.wardens.map((w) => w.name), w = {
    id: newId(g), kind: 'warden', name: NAMES.find((n) => !used.includes(n)) || NAMES[0], map: 'world', x: at.x, y: at.y,
    dir: 0, ang: Math.PI / 2, moving: false, mode: 'patrol', alert: 0, why: '', beat, stops: 0, goal: null, wait: 0, t: 0, seen: null, ...extra,
  };
  g.s.wardens.push(w); return w;
}
function views(g, w) { // the open directions from here, so they look down streets and not at walls
  const out = [];
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; let d = 0; while (d < 6 && canSee(g, 'world', w.x, w.y, w.x + Math.cos(a) * (d + 1), w.y + Math.sin(a) * (d + 1))) d++; if (d > 2) out.push({ a, d: d + rand(g) * 3 }); }
  return out.sort((a, b) => b.d - a.d).slice(0, 3).map((o) => o.a).sort(() => 0);
}
function nextStop(g, w) {
  const L = lawState(g), t = now(g), taken = g.s.wardens.filter((o) => o !== w).map((o) => o.goal);
  if (++w.stops > 5) { // time for a change: take the beat nobody else is on
    const free = Object.keys(BEATS).filter((b) => b !== w.beat && !g.s.wardens.some((o) => o !== w && o.beat === b)); if (free.length) w.beat = pick(g, free); w.stops = 0;
  }
  let best = null, top = -1e9;
  for (const name of BEATS[w.beat]) {
    const s = spot(name); if (!s || taken.includes(name) || name === w.goal) continue;
    const gone = Math.min(400, t - (L.seen[name] ?? t - 240)), v = gone * (QUIET[name] ?? 1) - dist(w, s) * 3 + rand(g) * 90;
    if (v > top) { top = v; best = name; }
  }
  w.goal = best; w.stuck = 0; w.looks = null; w.via = null; if (!best) return; L.seen[best] = t;
  if (findPath('world', w.x, w.y, spot(best).x, spot(best).y, g)?.some((q) => onOwnLand(g, q))) w.via = 'farmgate'; // no short cuts over your land
}
function look(g, w, dt, secs) { // stand and look about. True when done.
  w.moving = false;
  if (!w.looks) { w.looks = views(g, w); w.t = 0; w.gaze = 0; }
  if (!w.looks.length) return (w.t += dt) > 0.8;
  if (faceTo(w, w.looks[w.gaze], 2.4, dt)) { w.t += dt; if (w.t > secs) { w.t = 0; w.gaze++; } }
  return w.gaze >= w.looks.length;
}
function patrol(g, w, dt) {
  if (w.glance > 0) { w.glance -= dt; w.moving = false; faceTo(w, w.glanceAng, 4, dt); return; }
  if (!w.goal) { nextStop(g, w); return; }
  if (w.looks) { if (look(g, w, dt, 0.9)) nextStop(g, w); return; }
  if (w.via) { const s = spot(w.via); if (goTo(g, w, s.x, s.y, PATROL, dt) || w.stuck > 2.5) w.via = null; return; }
  const s = spot(w.goal);
  if (goTo(g, w, s.x, s.y, PATROL, dt)) { lawState(g).seen[w.goal] = now(g); look(g, w, dt, 0.9); } else if (w.stuck > 2.5) nextStop(g, w);
}
const setMode = (w, mode) => { w.mode = mode; w.t = 0; w.looks = null; w.stuck = 0; w.pts = null; };
const backTo = (w) => (w.job ? 'inspect' : 'patrol');

function investigate(g, w, dt) { // '?': stop, turn to look, go and check, look round, give up
  w.t0 = (w.t0 || 0) + dt;
  if (w.t0 < 0.7) { w.moving = false; faceTo(w, angTo(w, w.seen), 5, dt); return; }
  if (!w.looks && !goTo(g, w, w.seen.x, w.seen.y, LOOK_IN, dt) && w.stuck < 0.8 && w.t0 < 14) return;
  if (look(g, w, dt, 0.7)) { setMode(w, backTo(w)); w.seen = null; }
}
function search(g, w, dt) { // poke about near the last place they saw you
  w.left = (w.left ?? 11) - dt;
  if (w.left <= 0 && !g.s.chase.on) { w.left = null; w.seen = null; w.alert = Math.min(w.alert, 0.3); setMode(w, backTo(w)); return; }
  if (w.looks) { if (look(g, w, dt, 0.35)) { w.looks = null; w.pt = null; } return; }
  if (!w.pt) {
    const c = w.seen || w;
    for (let i = 0; i < 8 && !w.pt; i++) { const x = Math.floor(c.x + (rand(g) - 0.5) * 9), y = Math.floor(c.y + (rand(g) - 0.5) * 9); if (!solidAt(g, 'world', x, y) && !(onOwnLand(g, { x, y }) && !raiding(g)) && canSee(g, 'world', c.x, c.y, x + 0.5, y + 0.5)) w.pt = { x, y }; }
    if (!w.pt) { w.looks = views(g, w); w.gaze = 0; w.t = 0; return; }
  }
  if (goTo(g, w, w.pt.x, w.pt.y, 3, dt) || w.stuck > 0.6) { w.looks = views(g, w).slice(0, 2); w.gaze = 0; w.t = 0; }
}
function clearRun(g, a, b) { // could they run straight there?
  const d = dist(a, b), nx = (-(b.y - a.y) / (d || 1)) * 0.3, ny = ((b.x - a.x) / (d || 1)) * 0.3;
  for (let t = 0; t <= d; t += 0.35) { const x = a.x + ((b.x - a.x) * t) / d, y = a.y + ((b.y - a.y) * t) / d; if (solidAt(g, 'world', Math.floor(x + nx), Math.floor(y + ny)) || solidAt(g, 'world', Math.floor(x - nx), Math.floor(y - ny))) return false; }
  return true;
}
function chase(g, w, sees, dt) {
  const p = g.s.player;
  if (sees) { w.seen = { x: p.x, y: p.y }; w.blind = 0; } else if ((w.blind = (w.blind || 0) + dt) < 0.35 && p.hidden == null && p.map === 'world') w.seen = { x: p.x, y: p.y }; // they saw which way you went round the corner
  if (!w.seen) { setMode(w, 'search'); w.left = 6; return; }
  if (onOwnLand(g, w.seen) && !raiding(g)) { // no warrant: they stop at the fence and glare
    w.moving = false; faceTo(w, angTo(w, w.seen), 6, dt); return;
  }
  const speed = CHASE + rankOf(g) * 0.02;
  if (sees && !(w.detour > 0) && clearRun(g, w, p)) {
    const d = dist(w, p), k = Math.min(1, (speed * dt) / (d || 1)), ox = w.x, oy = w.y;
    moveBody(g, 'world', w, (p.x - w.x) * k, (p.y - w.y) * k); w.moving = true; faceTo(w, angTo(w, p), 10, dt);
    if (d > 0.8 && Math.hypot(w.x - ox, w.y - oy) < speed * dt * 0.3) w.detour = 0.7;
  } else {
    w.detour = Math.max(0, (w.detour || 0) - dt);
    if (goTo(g, w, w.seen.x, w.seen.y, speed, dt) && !sees || w.stuck > 1) { setMode(w, 'search'); w.left = 6; }
  }
  if (sees && dist(w, p) < 0.8) caught(g, w);
}
function spotted(g, w, bad) {
  const first = !g.s.chase.on, p = g.s.player;
  w.alert = 1; w.why = bad?.why || w.why || 'They know your face.'; w.seen = { x: p.x, y: p.y }; w.blind = 0; setMode(w, 'chase');
  g.s.chase.on = true; g.s.chase.lost = 0;
  if (!first) return;
  g.s.chase.why = w.why; g.s.chase.key = bad?.key;
  const text = pick(g, SHOUTS[bad?.key] || SHOUTS.curfew); say(g, w, text);
  emit(g, 'spotted', { id: w.id, x: w.x, y: w.y, why: w.why, text });
  if (bad?.key !== 'bag') addSuspicion(g, 3, w.why);
  // The whistle brings anyone close enough to hear it, to where you were seen
  const help = g.s.wardens.filter((o) => o !== w && !o.job && (o.mode === 'patrol' || o.mode === 'curious') && dist(o, w) < 13).sort((a, b) => dist(a, w) - dist(b, w)).slice(0, rankOf(g) < 3 ? 1 : 2);
  for (const o of help) { setMode(o, 'search'); o.left = 9; o.seen = { x: p.x, y: p.y }; o.pt = { x: Math.floor(p.x), y: Math.floor(p.y) }; o.alert = Math.max(o.alert, 0.5); o.why = 'They heard the whistle.'; }
}
function tickWarden(g, w, bad, dt) {
  if (w.mode === 'distracted') {
    w.moving = false; w.t -= dt; w.ang = wrapAng(w.ang + Math.sin(w.t * 7) * dt * 6); w.dir = dirTo(Math.cos(w.ang), Math.sin(w.ang)); w.alert = Math.max(0, w.alert - dt * 0.3);
    if (w.t <= 0) { const s = w.seen; setMode(w, g.s.chase.on || s && !w.job ? 'search' : backTo(w)); w.left = 5; w.pt = null; } return;
  }
  const chasing = w.mode === 'chase' || (g.s.chase.on && w.mode === 'search'), sees = seesPlayer(g, w, chasing), p = g.s.player;
  if (sees && (w.saw > 0 || bad?.key === 'deal')) { if (bad?.key === 'deal') w.saw = 5; } w.saw = Math.max(0, (w.saw || 0) - dt); // someone who watched a sale doesn't forget it in a second
  const why = bad || (sees && !safeHere(g) && w.saw > 0 && lawState(g).calm <= 0 ? { key: 'deal', why: 'They saw you selling.', rate: 1.2 } : null) || (sees ? nosy(g, w) : null);
  if (w.mode === 'chase') { if (sees && !safeHere(g)) g.s.chase.lost = 0; chase(g, w, sees, dt); return; }
  if (sees && why) {
    const slow = (hasUpgrade(g, 'coat') ? 0.65 : 1) * (p.sneak ? 0.75 : 1);
    w.alert = Math.min(1, w.alert + sees * why.rate * slow * (chasing ? 3 : 1) * dt); w.why = why.why; w.seen = { x: p.x, y: p.y }; w.hold = 0.8;
    if (w.alert >= 1) { spotted(g, w, why); return; }
    if (w.alert > 0.18 && (w.mode === 'patrol' || w.mode === 'inspect')) { setMode(w, 'curious'); w.t0 = 0; emit(g, 'noticed', { id: w.id, x: w.x, y: w.y, why: w.why }); }
    if (w.mode === 'curious') { w.looks = null; w.moving = false; faceTo(w, angTo(w, p), 5, dt); if (w.alert > 0.55) moveBody(g, 'world', w, Math.cos(w.ang) * 1.4 * dt, Math.sin(w.ang) * 1.4 * dt), w.moving = true; w.t0 = Math.min(w.t0 || 0, 0.4); return; }
  } else if ((w.hold = (w.hold || 0) - dt) <= 0) w.alert = Math.max(0, w.alert - 0.3 * dt);
  // Footsteps close behind them, unless you sneak. They only turn to look: noise alone never gets you caught.
  if (bad && !sees && p.moving && !p.sneak && p.map === 'world' && dist(w, p) < (p.boost > 0 ? 3 : 2.2) && w.mode === 'patrol') { setMode(w, 'curious'); w.t0 = 0; w.seen = { x: p.x, y: p.y }; w.why = 'They heard footsteps.'; w.alert = Math.max(w.alert, 0.2); emit(g, 'noticed', { id: w.id, x: w.x, y: w.y, why: w.why }); }
  if (w.mode === 'curious') { if (w.seen) investigate(g, w, dt); else setMode(w, backTo(w)); } else if (w.mode === 'search') search(g, w, dt); else if (w.mode === 'inspect') officialWork(g, w, dt); else patrol(g, w, dt);
}
function giggling(g) { // a customer honking in front of a warden gets the town talking
  const L = lawState(g), t = now(g); if (L.fuss >= 8 || L.calm > 0) return;
  for (const w of g.s.wardens) if (w.kind === 'warden' && (w.mode === 'patrol')) for (const id in g.s.people) {
    const p = g.s.people[id]; if (!p.fx?.length || p.away || p.map !== 'world' || L.noted[id] > t || !inCone(g, w, p)) continue;
    L.noted[id] = Math.max(...p.fx.map((f) => f.until ?? t)) + 1; const near = g.s.player.map === 'world' && dist(p, g.s.player) < 6 && !safeHere(g), n = near ? 2.5 : 1.2;
    L.fuss += n; w.glance = 1.6; w.glanceAng = angTo(w, p); emit(g, 'tut', { id: w.id, who: id, x: w.x, y: w.y }); addSuspicion(g, n, `A warden saw ${PEOPLE[id].name} behaving unreasonably.`);
  }
}
function changeShifts(g) {
  const s = g.s, want = wardensOn(g), have = s.wardens.filter((w) => !w.job);
  if (have.length < want) { const free = Object.keys(BEATS).filter((b) => !have.some((w) => w.beat === b)), L = lawState(g); if (!((L.shift || 0) > now(g))) { L.shift = now(g) + 4; addWarden(g, spot('station'), free[0] || 'town'); } }
  const L = lawState(g); if (s.min >= CURFEW && L.bell !== s.day) { L.bell = s.day; emit(g, 'curfew'); }
}
export function lawTick(g, dt) {
  const s = g.s, L = lawState(g), c = s.chase; if (g.rt.endDay) return;
  L.calm = Math.max(0, L.calm - dt);
  changeShifts(g); officialVisits(g);
  const bad = wrongdoing(g);
  if (c.on) c.lost += dt * (safeHere(g) ? 3 : 1); // anyone who can see you sets this back to 0
  for (const w of [...s.wardens]) { tickWarden(g, w, bad, dt); if (g.rt.endDay) return; }
  for (const a of s.wardens) for (const b of s.wardens) if (a.id < b.id) { const d = dist(a, b); if (d < 0.6 && a.mode === 'chase' && b.mode === 'chase') { const k = (0.6 - d) * 2 * dt; moveBody(g, 'world', b, ((b.x - a.x) / (d || 1) || 1) * k * 4, ((b.y - a.y) / (d || 1)) * k * 4); } }
  if ((g.rt.fussAt = (g.rt.fussAt || 0) - dt) <= 0) { g.rt.fussAt = 0.4; giggling(g); }
  if (c.on && c.lost >= LOSE) escaped(g);
}
function escaped(g) {
  const s = g.s, L = lawState(g), sawHome = safeHere(g) && s.wardens.some((w) => w.mode === 'chase' && w.seen && onOwnLand(g, w.seen)), xp = ++L.slips <= 4 ? 20 + rankOf(g) * 5 : 5;
  s.chase.on = false; s.chase.lost = 0; s.stats.escapes++;
  for (const w of s.wardens) if (w.mode === 'chase' || w.mode === 'search') { setMode(w, 'search'); w.left = 5; w.alert = 0.3; if (w.seen && onOwnLand(g, w.seen)) w.seen = null; }
  addXp(g, xp); emit(g, 'escaped', { xp });
  if (sawHome) { addSuspicion(g, 4, 'They saw where you ran.'); toast(g, 'They saw you run home, and wrote it down.', 'bad'); }
}
export const visibility = (g) => (g.s.chase.on ? 1 : g.s.player.map !== 'world' ? 0 : g.s.wardens.reduce((t, w) => (w.kind === 'inspector' || w.mode === 'distracted' ? t : Math.max(t, w.alert)), 0));
// For the HUD: { state: 'calm'|'noticed'|'chase'|'hidden', why, lost: 0..1 how close you are to getting away }
export function lawStatus(g) {
  const hid = g.s.player.hidden != null, w = g.s.wardens.reduce((t, o) => (o.alert > (t?.alert ?? 0.05) && o.mode !== 'distracted' ? o : t), null);
  if (g.s.chase.on) return { state: 'chase', why: g.s.chase.why || '', lost: clamp(g.s.chase.lost / LOSE, 0, 1), hidden: hid };
  if (hid) return { state: 'hidden', why: 'Out of sight.', lost: 0, hidden: true };
  return w && g.s.player.map === 'world' ? { state: 'noticed', why: w.why, lost: 0, hidden: false } : { state: 'calm', why: '', lost: 0, hidden: false };
}

// ---- Hiding and chips
export function canHide(g, index) {
  const p = g.s.player, q = MAPS[p.map].props[index]; if (!q || !PROPS[q.type].hide || p.hidden != null) return false;
  const { w, h } = PROPS[q.type], dx = Math.max(q.x - p.x, 0, p.x - q.x - w), dy = Math.max(q.y - p.y, 0, p.y - q.y - h); return Math.hypot(dx, dy) < 1.3;
}
export function hide(g, index) {
  if (!canHide(g, index)) return { ok: false, why: 'Too far away.' };
  const wary = g.s.chase.on || !!wrongdoing(g);
  if (wary && g.s.wardens.some((w) => seesPlayer(g, w, w.mode === 'chase'))) { const why = 'They can see you. Get out of sight first.'; toast(g, why, 'bad'); return { ok: false, why }; }
  g.s.player.hidden = index; g.s.player.moving = false; emit(g, 'hide', { prop: index }); return { ok: true };
}
export function unhide(g) { if (g.s.player.hidden == null) return { ok: false }; g.s.player.hidden = null; emit(g, 'unhide'); return { ok: true }; }
export function throwChips(g, tx, ty) {
  const p = g.s.player; if (p.map !== 'world') return { ok: false, why: 'No gulls in here.' };
  if (p.hidden != null) return { ok: false, why: 'Climb out first.' };
  const d = Math.hypot(tx - p.x, ty - p.y); if (d > CHIP_RANGE) { tx = p.x + ((tx - p.x) * CHIP_RANGE) / d; ty = p.y + ((ty - p.y) * CHIP_RANGE) / d; }
  if (!takeItem(g.s.bag, 'chips')) return { ok: false, why: 'No chips left.' };
  const at = { x: tx, y: ty }; let hit = 0;
  for (const w of g.s.wardens) {
    const far = dist(w, at);
    if (far < CHIP_HIT) { hit++; if (w.mode === 'inspect') w.seen = null; setMode(w, 'distracted'); w.t = CHIP_TIME; }
    else if (far < 9 && w.mode === 'patrol') { setMode(w, 'curious'); w.t0 = 0; w.seen = at; w.why = 'They heard the gulls.'; } // a near miss still makes a good lure
  }
  emit(g, 'gulls', { x: tx, y: ty, hit }); if (hit) toast(g, hit > 1 ? `The gulls have ${hit} wardens.` : 'The gulls have got them.', 'good'); return { ok: true, hit };
}

// ---- Caught
export function caught(g, w) {
  const s = g.s, L = lawState(g), night = curfew(g), key = s.chase.key, lost = []; let missed = 0, n = 0;
  for (let i = 0; i < s.bag.length; i++) { const c = s.bag[i]; if (!isProduct(c)) continue; if (chance(g, WRAPS[c.wrap].miss)) { missed++; continue; } lost.push(c); n += c.n; s.bag[i] = null; }
  const guilty = n > 0 || night || key === 'deal', fine = guilty ? Math.min(s.cash, Math.max(20, Math.round(s.cash * 0.1))) : 0;
  s.cash -= fine; s.today.spent += fine; s.chase.on = false; s.chase.lost = 0;
  if (guilty) { s.stats.caught++; addSuspicion(g, 5 + (n ? 3 + Math.min(9, n / 4) : 0), n ? 'They found what was in your bag.' : 'You were caught.'); } else addSuspicion(g, -4, 'Your bag was clean.');
  for (const o of s.wardens) { o.alert = 0; o.seen = null; o.saw = 0; o.left = null; o.nosyUntil = now(g) + 240; o.nosy = false; if (o.mode !== 'distracted') setMode(o, backTo(o)); }
  L.calm = 20; // time to walk away with what's left of your dignity
  const text = !guilty ? 'Nothing in your bag. On your way.' : `${n ? `They took ${n} ${n === 1 ? 'item' : 'items'}` : 'They found nothing in your bag'}${fine ? `${n ? ' and' : ', but'} fined you ${money(fine)}` : ''}.${missed ? ' They didn\'t check everything.' : ''}`;
  if (guilty && night) { s.today.notes.push(`Caught by ${w?.name || 'a warden'}. ${text}`); g.rt.endDay = 'caught'; }
  const out = { lost, fine, missed, n, night, guilty, by: w?.name || 'A warden', text }; emit(g, guilty ? 'caught' : 'stopped', out); if (!guilty) toast(g, text, 'good'); return out;
}
// The chance a search takes each stack, for the bag screen
export const searchOdds = (st) => (isProduct(st) ? 1 - WRAPS[st.wrap].miss : 0);

// ---- Inspections and raids: the same sort of visit, one polite and one not
const F = Object.fromEntries(FIELDS.map((f) => [f.id, f]));
// Inspectors are creatures of habit, so you can plan for them: up the track to your front door and back. The more
// suspicious the town is, the further round they go. They never think to look behind the house.
export const inspectionLevel = (g) => (g.s.suspicion >= 65 ? 2 : g.s.suspicion >= 35 ? 1 : 0);
export const ROUTE_TEXT = ['up the track to your front door, and back', 'up the track to your front door, then all the way round the big field', 'round the big field and past the west field too'];
export function inspectionRoute(g, level = inspectionLevel(g)) {
  const f = F.front, w = F.west, d = MAPS.world.doors.find((q) => q.to === 'house'), gate = { x: 34, y: 23 }, door = { x: d.x, y: d.y + 1 }, S = f.y + f.h, E = f.x + f.w;
  const round = [{ x: f.x - 2, y: f.y - 2 }, { x: f.x - 2, y: S }, { x: f.x + (f.w >> 1), y: S }, { x: E, y: S }, { x: E, y: f.y + 4 }], far = [{ x: w.x + w.w - 1, y: w.y - 2 }, { x: w.x + w.w, y: w.y + (w.h >> 1) }, { x: w.x + w.w, y: w.y + w.h }];
  return [gate, door, ...(level > 1 ? far : []), ...(level ? round : []), gate, spot('farmgate')].map((q) => ({ x: Math.floor(q.x), y: Math.floor(q.y) }));
}
function pullUp(g, at) {
  const soil = g.s.soil[at.map + ':' + at.x + ',' + at.y], id = soil?.crop?.id; if (!id) return null;
  soil.crop = null; emit(g, 'pulled', { x: at.x, y: at.y, map: at.map, crop: id }); return id;
}
const seesPlant = (g, w, q) => inCone(g, w, { x: q.x + 0.5, y: q.y + 0.5 }) > 0;
const contrabandList = (g) => visibleContraband(g).filter((q) => (q.map ?? 'world') === 'world');

function inspectorWork(g, w, dt) {
  const v = lawState(g).visit; w.time += dt;
  if (w.pull) { // stop, tut, pull it up, write it down
    w.moving = false; faceTo(w, angTo(w, { x: w.pull.x + 0.5, y: w.pull.y + 0.5 }), 6, dt);
    if ((w.t += dt) > (v.pulled > 6 ? 0.25 : 0.9)) { if (pullUp(g, w.pull)) { v.pulled++; addSuspicion(g, v.pulled === 1 ? 8 : v.pulled <= 12 ? 1.5 : 0, 'An inspector found something growing.'); if (v.pulled === 1) say(g, w, 'And what is this?'); } w.pull = null; w.t = 0; } return;
  }
  if ((w.scan = (w.scan || 0) - dt) <= 0) { w.scan = 0.12; const q = contrabandList(g).filter((c) => seesPlant(g, w, c)).sort((a, b) => dist(w, a) - dist(w, b))[0]; if (q) { w.pull = { x: q.x, y: q.y, map: 'world' }; w.t = 0; return; } }
  if (w.looks) { if (look(g, w, dt, 0.35)) { w.looks = null; w.leg++; } return; }
  const to = w.route[w.leg]; if (!to || w.time > 150) { endVisit(g, w); return; }
  if (goTo(g, w, to.x, to.y, 2.3, dt)) { if (w.leg % 2 === 0 && w.leg < w.route.length - 1) look(g, w, dt, 0.35); else w.leg++; } else if (w.stuck > 1.5) { w.leg++; w.stuck = 0; }
}
function endVisit(g, w) {
  const L = lawState(g), v = L.visit; g.s.wardens = g.s.wardens.filter((o) => o !== w); if (!v) return; L.visit = null; L.lastVisit = g.s.day;
  const clean = !v.pulled, text = clean ? 'The inspector found nothing. "Dull. Excellent."' : `The inspector pulled up ${v.pulled} banned ${v.pulled === 1 ? 'plant' : 'plants'}. Hedges, tall crops and buildings block their view.`;
  if (clean) addSuspicion(g, -12, 'The inspection went well.');
  g.s.today.notes.push(text); toast(g, text, clean ? 'good' : 'bad'); emit(g, 'inspected', { pulled: v.pulled, clean }); if (clean) addXp(g, 15 + rankOf(g) * 5);
}
const goodsOn = (g) => g.s.objs.filter((o) => o.type === 'chest' && o.map !== 'cellar' && contrabandIn(o.items) > 0);
function empty(g, o) { const r = g.s.raid; for (let i = 0; i < o.items.length; i++) if (isProduct(o.items[i])) { r.goods += o.items[i].n; o.items[i] = null; } emit(g, 'searched', { x: o.x, y: o.y, map: o.map }); }
function raiderWork(g, w, dt) {
  const r = g.s.raid, home = MAPS.world.doors.find((d) => d.to === 'house'); w.time += dt; if (!r) { g.s.wardens = g.s.wardens.filter((o) => o !== w); return; }
  if (w.leaving) { const gate = spot('farmgate'); if (goTo(g, w, gate.x, gate.y, 2.6, dt) || w.stuck > 2 || w.time > 170) { g.s.wardens = g.s.wardens.filter((o) => o !== w); if (!g.s.wardens.some((o) => o.job === 'raid')) endRaid(g); } return; }
  if (w.aim) {
    const a = w.aim, near = dist(w, { x: a.x + 0.5, y: a.y + 0.5 }) < 1.6;
    if (!near && !(w.stuck > 1.5)) { goTo(g, w, a.x, a.y, 2.8, dt); w.t = 0; return; }
    w.moving = false; faceTo(w, angTo(w, { x: a.x + 0.5, y: a.y + 0.5 }), 6, dt); if ((w.t += dt) < (a.kind === 'plant' ? 0.45 : 1.4)) return;
    if (a.kind === 'plant') { if (pullUp(g, { x: a.x, y: a.y, map: 'world' })) r.plants++; } else if (a.kind === 'house') { r.indoors = true; for (const o of goodsOn(g)) if (o.map !== 'world') empty(g, o); } else { const o = g.s.objs.find((q) => q.id === a.id); if (o?.items) empty(g, o); }
    w.aim = null; w.stuck = 0; return;
  }
  const aims = g.s.wardens.map((o) => o.aim).filter(Boolean), open = (x, y) => !aims.some((a) => a.x === x && a.y === y), list = [];
  for (const o of goodsOn(g)) if (o.map === 'world' && open(o.x, o.y)) list.push({ kind: 'chest', id: o.id, x: o.x, y: o.y, d: dist(w, o) - 12 });
  for (const q of contrabandList(g)) if (open(q.x, q.y)) list.push({ kind: 'plant', x: q.x, y: q.y, d: dist(w, q) });
  if (!r.indoors && home && !aims.some((a) => a.kind === 'house')) list.push({ kind: 'house', x: home.x, y: home.y, d: dist(w, home) - 4 });
  list.sort((a, b) => a.d - b.d); const a = list[0]; if (!a || w.time > 150) { w.leaving = true; return; }
  w.aim = a; w.t = 0; w.stuck = 0;
}
function endRaid(g) {
  const r = g.s.raid; if (!r) return; // whatever they hadn't got to is taken now, so ending the day early never dodges a raid
  for (const o of goodsOn(g)) empty(g, o); for (const q of contrabandList(g)) if (pullUp(g, { ...q, map: 'world' })) r.plants++;
  g.s.raid = null; g.s.stats.raids++; g.s.wardens = g.s.wardens.filter((w) => w.job !== 'raid');
  const got = r.goods + r.plants, text = got ? `The raid took ${[r.goods && `${r.goods} ${r.goods === 1 ? 'item' : 'items'} from your chests`, r.plants && `${r.plants} ${r.plants === 1 ? 'plant' : 'plants'} from your land`].filter(Boolean).join(' and ')}. ${g.s.owned.cellar ? 'They never found the cellar.' : 'A cellar would have kept it safe.'}` : 'The raid found nothing at all. They apologised to the hedge.';
  const to = got ? 40 : 30; if (g.s.suspicion > to) addSuspicion(g, to - g.s.suspicion, 'The raid is over.'); if (!got) addXp(g, 60);
  g.s.today.notes.push(text); toast(g, text, got ? 'bad' : 'good'); emit(g, 'raided', { goods: r.goods, plants: r.plants });
}
const officialWork = (g, w, dt) => (w.job === 'raid' ? raiderWork(g, w, dt) : w.job === 'visit' ? inspectorWork(g, w, dt) : setMode(w, 'patrol'));
function startVisit(g) {
  const v = lawState(g).visit; v.state = 'on'; v.pulled = 0; const gate = spot('farmgate');
  const w = addWarden(g, gate, null, { kind: 'inspector', name: 'Inspector Drab', mode: 'inspect', job: 'visit', route: inspectionRoute(g, v.level), leg: 0, time: 0 });
  toast(g, 'The inspector is at your gate.', 'info'); emit(g, 'inspection', { x: w.x, y: w.y });
}
function startRaid(g) {
  const r = g.s.raid, gate = spot('farmgate'); Object.assign(r, { state: 'on', goods: 0, plants: 0, indoors: false });
  for (let i = 0; i < 3; i++) addWarden(g, gate, null, { mode: 'inspect', job: 'raid', time: -i * 0.8 });
  toast(g, 'Raid! Wardens are at your gate.', 'bad'); emit(g, 'raid', { x: gate.x, y: gate.y });
}
function officialVisits(g) {
  const s = g.s, L = lawState(g), v = L.visit, r = s.raid;
  if (v && !v.state && v.day === s.day && s.min >= v.min) startVisit(g);
  if (r && !r.state && r.day === s.day && s.min >= r.min) startRaid(g);
  if (r && !r.state && r.day === s.day && !r.warned && s.min >= r.min - 60) { r.warned = true; sendMessage(g, 'norbert', 'Three wardens and a van just turned up your lane. If there\'s anything in your chests, move it now. They\'ll be with you at ten.'); }
  // A lookout hears the plans being made, the evening before
  if (!r && s.suspicion >= RAID_AT && L.tipped !== s.day && s.workers.some((w) => w.role === 'lookout')) { L.tipped = s.day; sendMessage(g, 'lookout', 'They\'re planning a raid. If things haven\'t cooled off by the time you go to bed, they\'ll come at ten tomorrow.', { name: s.workers.find((w) => w.role === 'lookout').name }); }
}
// Play a visit out in one go when the player sleeps through it. Same rules, same route.
function finishVisits(g) {
  const L = lawState(g), s = g.s;
  if (L.visit && (L.visit.state || L.visit.day < s.day)) {
    if (!L.visit.state) startVisit(g); const w = s.wardens.find((o) => o.job === 'visit');
    if (w) { w.mode = 'inspect'; for (let i = 0; i < 4000 && L.visit; i++) inspectorWork(g, w, 0.08); if (L.visit) endVisit(g, w); } else L.visit = null;
  }
  if (s.raid && (s.raid.state || s.raid.day < s.day)) { Object.assign(s.raid, { goods: 0, plants: 0, ...s.raid }); endRaid(g); }
}
export const raidLikely = (g) => g.s.suspicion >= RAID_AT;
export function inspectionOdds(g) {
  const L = lawState(g), s = g.s; if (s.day < 5 || s.day - L.lastVisit < 3) return 0;
  const dummy = s.objs.some((o) => o.type === 'scarewarden' && o.map === 'world'); return clamp((0.07 + s.suspicion * 0.005) * (dummy ? 0.6 : 1), 0, 0.6);
}
// Called when the new day has begun, before anyone moves.
export function lawDay(g) {
  const s = g.s, L = lawState(g); finishVisits(g);
  s.wardens = []; s.chase = { on: false, lost: 0 }; Object.assign(L, { fuss: 0, slips: 0, calm: 0, noted: {}, seen: {}, shift: 0 });
  const beats = ['town', 'front'].map((b) => [b, pick(g, BEATS[b])]); for (const [b, at] of beats) addWarden(g, spot(at) || spot('station'), b);
  const raidOn = s.suspicion >= RAID_AT;
  if (raidOn) {
    s.raid = { day: s.day, min: 600, warned: false };
    if (s.workers.some((w) => w.role === 'lookout')) { s.raid.warned = true; sendMessage(g, 'lookout', 'It\'s on. Ten o\'clock, three of them and a van. Get everything into the cellar, or into a pie.', { name: s.workers.find((w) => w.role === 'lookout').name }); }
    else toast(g, 'The gulls have gone quiet. Something is up.', 'bad');
  }
  g.s.suspicion = Math.max(0, g.s.suspicion - 6); // quietly: a pop-up about it is odd on a morning after you were caught
  const special = eventToday?.(g)?.inspection; // the calendar's own Inspection Day
  if (L.visit && L.visit.day === s.day) { if (raidOn) L.visit = null; else sendMessage(g, 'council', `The inspector will be at your gate at ${clock(L.visit.min)} today. Please have nothing interesting on show.`); }
  else if (special && !raidOn) { L.visit = { day: s.day, min: 540, level: inspectionLevel(g) }; sendMessage(g, 'council', 'It is Inspection Day. We will be at your gate at 09:00. Please have nothing interesting on show.'); }
  else if (!raidOn && chance(g, inspectionOdds(g))) {
    L.visit = { day: s.day + 1, min: 480 + randInt(g, 0, 12) * 10, level: inspectionLevel(g) };
    sendMessage(g, 'council', `The Office of Reasonable Behaviour will inspect your farm tomorrow at ${clock(L.visit.min)}. Our inspector will walk ${ROUTE_TEXT[L.visit.level]}, and can only note what they can see from there.`);
  }
}
