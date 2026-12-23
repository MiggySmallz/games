// People: talking, samples, orders by text, haggling, and the shops.
//
// Fondness runs 0-100. Extra fields kept on a person: tries and triesDay (haggling today), cross (day they were last let down), eager (text first thing), line (last opening line used).
// Extra fields on an order: unit (what they reckon one is worth), by (reply before this minute), made (day it was sent), told, dream (an effect you haven't made yet).
import { PEOPLE, CUSTOMERS, HANDOVERS } from '../data/people.js';
import { CROPS, EFFECTS, INGREDIENTS, QUALITY, mixEffects } from '../data/plants.js';
import { ITEMS, SHOPS } from '../data/items.js';
import { RANKS, UPGRADES } from '../data/progress.js';
import { SPOT_NAMES } from '../data/places.js';
import { CURFEW, DAY_END, addSuspicion, addXp, canPay, chance, clamp, clock, earnBank, earnCash, emit, give, isProduct, makeProduct, money, newId, pay, pick, rand, rankOf, roomFor, season, takeAt, toast, unitValue } from '../core.js';
import { eventToday } from './quests.js';
import { knownFx, slot } from './craft.js';
import * as L from './lines.js';

// ---- The numbers to tune
const GROWTH = 0.14;        // customers spend this much more for each rank you hold
const NIGHT_PAY = 1.25;     // after curfew
const WALK_UP = 0.8;        // what they pay when they hadn't asked for any
const STEEP = 7.1, SOFTNESS = 1.283; // haggling: about 88% at a fair price, 47% at 30% over, 3% at 80% over
const TRIES = 3;            // refusals before they walk off
const GRACE = 30;           // minutes they'll hang on past the agreed time

const no = (why) => ({ ok: false, why });
const when = (day, min) => day * 2000 + min; // sorts across midnight, since a day runs on to 26:00
const now = (g) => when(g.s.day, g.s.min);
const who = (g, id) => (typeof id === 'string' && Object.hasOwn(PEOPLE, id) ? g.s.people[id] : null);
const whole = (n) => Math.floor(Number(n)) || 0;
const has = (p, fx) => p.fx.some((f) => f.id === fx);
export const RANK_NAME = (r) => `Rank ${r}: ${RANKS[r].name}`;
export const spotAt = (id, min) => PEOPLE[id].day.reduce((s, [m, spot]) => (min >= m ? spot : s), PEOPLE[id].day[0][1]);
export const placeName = (spot) => SPOT_NAMES[spot] ?? L.PLACES[spot] ?? 'the usual spot';

// How someone sounds with a vegetable at work on them.
function speak(g, id, text) {
  const p = g.s.people[id];
  if (has(p, 'honking')) text = text.split(' ').map((w) => (chance(g, 0.22) ? 'honk' + (/[.?,]$/.exec(w)?.[0] ?? '') : w)).join(' ');
  if (has(p, 'giggles') && chance(g, 0.5)) text += ' Hee.';
  return has(p, 'loud') ? text.toUpperCase() : text;
}
const say = (g, id, kind) => speak(g, id, pick(g, L.VOICE[id][kind]));
function fondness(g, id, n) { const p = g.s.people[id]; p.fond = clamp(p.fond + n, 0, 100); }
function message(g, id, text, order = null) {
  const m = { id: newId(g), who: id, text, day: g.s.day, min: g.s.min, order, read: false };
  g.s.messages.push(m);
  if (g.s.messages.length > 80) g.s.messages.shift();
  emit(g, 'message', { id: m.id, who: id });
}

// ---- What they think of it
// 0 to 1.5. About 0.5 for something harmless they have no view on, 0.8 for one thing they like, over 1 for a proper treat.
export function score(id, st) {
  const c = PEOPLE[id];
  if (!c?.customer || !isProduct(st)) return 0;
  const likes = st.fx.filter((f) => c.likes.includes(f)).length, hates = st.fx.filter((f) => c.hates.includes(f)).length, gap = st.q - c.picky;
  return clamp(0.5 + [0, 0.28, 0.5, 0.68][likes] - 0.45 * hates + (gap >= 0 ? gap * 0.07 : gap * 0.22) + 0.02 * (st.fx.length - 1), 0, 1.5);
}
export function applyFx(g, id, fx, minutes = 120) {
  const p = who(g, id);
  if (!p || !Array.isArray(fx)) return;
  const until = g.s.day * 1440 + g.s.min + minutes, list = fx.filter((f) => EFFECTS[f]);
  p.fx = [...p.fx.filter((f) => !list.includes(f.id)), ...list.map((id) => ({ id, until }))].slice(-6);
}

// ---- Talking
const liveOrder = (g, id) => g.s.orders.find((o) => o.who === id && o.state === 'accepted' && o.day === g.s.day && g.s.min <= o.to + GRACE) ?? null;
function sampleBlock(g, id) {
  const c = PEOPLE[id], p = g.s.people[id];
  if (!c.customer) return 'Not their sort of thing.';
  if (p.customer) return 'They already buy from you.';
  if (rankOf(g) < c.rank) return RANK_NAME(c.rank);
  if (p.sampled === g.s.day) return 'One free taste a day.';
  return null;
}
export function talk(g, id) {
  const p = who(g, id), c = PEOPLE[id], s = g.s;
  if (!p) return no('Nobody there.');
  if (p.talked !== s.day) { p.talked = s.day; fondness(g, id, 1); }
  const order = liveOrder(g, id), fx = p.fx.filter((f) => L.UNDER[f.id]), v = L.VOICE[id], chat = L.CHAT, shut = c.shop && !shopOpen(g, c.shop);
  let text;
  if (!p.met && v) text = v.hi[0];
  else if (shut && c.shop !== 'smuggler') text = L.SHUT[c.shop];
  else if (fx.length && chance(g, order ? 0.4 : 0.8)) { const f = pick(g, fx).id; text = pick(g, L.UNDER[f]); return done(f === 'honking' || !has(p, 'loud') ? text : text.toUpperCase()); }
  else if (order) text = pick(g, chat.waiting);
  else if (v && p.cross && s.day - p.cross <= 1 && chance(g, 0.7)) text = pick(g, chat.cross);
  else if (v && s.suspicion >= 55 && chance(g, 0.35)) text = pick(g, chat.hot);
  else if (v && s.min >= CURFEW && chance(g, 0.5)) text = pick(g, chat.night);
  else if (v && p.fond >= 60 && chance(g, 0.3)) text = pick(g, chat.fond);
  else if (v && chance(g, 0.25)) text = pick(g, chance(g, 0.7) ? chat[s.weather] : chat[season(g)]);
  else text = pick(g, [...c.talk, ...(L.KEEPERS[id] ?? [])]);
  text = speak(g, id, text);
  return done(text);
  function done(line) {
    p.met = true;
    if (id === 'barnacle') s.flags.metBarnacle = true;
    const block = sampleBlock(g, id), i = c.customer && p.customer ? dealInfo(g, id) : null;
    return { ok: true, text: line, can: { sample: !block, deal: !!i?.ok && !i.order, order: !!i?.order, shop: !!c.shop && !shut, office: !!c.office }, why: { sample: block, deal: i && !i.ok ? i.why : null } };
  }
}

// ---- Free tastes
export function sampleOdds(g, id, st) {
  const p = who(g, id);
  if (!p || !isProduct(st) || sampleBlock(g, id)) return 0;
  const sc = score(id, st);
  if (id === 'norbert' && !g.s.stats.customers && sc > 0.6) return 1; // your gran's best customer needs no persuading
  return clamp(0.92 * sc - 0.1 - PEOPLE[id].rank * 0.035 + p.fond * 0.004, 0, 0.97);
}
export function offerSample(g, id, bagIndex) {
  const p = who(g, id), c = PEOPLE[id], st = slot(g.s.bag, bagIndex);
  if (!p) return no('Nobody there.');
  const block = sampleBlock(g, id);
  if (block) return { ...no(block), text: p.customer || !c.customer ? undefined : pick(g, rankOf(g) < c.rank ? L.TOO_SOON : L.TWICE) };
  if (!isProduct(st)) return no('They\'d want something banned.');
  const odds = sampleOdds(g, id, st), one = takeAt(g.s.bag, bagIndex, 1), sc = score(id, one), joined = chance(g, odds);
  p.sampled = g.s.day; p.met = true;
  let text = say(g, id, joined ? 'join' : sc < 0.35 ? 'hate' : 'no');
  applyFx(g, id, one.fx);
  if (joined) {
    p.customer = true; p.eager = true; g.s.stats.customers++;
    fondness(g, id, 10); addXp(g, 10 + 8 * c.rank);
    if (g.s.stats.customers <= 4 && g.s.min < 1140) { p.eager = false; (g.s.texts ??= []).push({ who: id, at: g.s.min + 10 + Math.floor(rand(g) * 15) }); } // early on, don't make anyone wait for the first order
    emit(g, 'customer', { id });
  } else {
    fondness(g, id, sc >= 0.5 ? 4 : sc < 0.35 ? -2 : 2); // liking it a bit makes tomorrow's taste an easier sell
    if (sc < 0.4 && chance(g, c.nerve * 0.6)) { addSuspicion(g, 4, 'a bad sample'); text += ' ' + speak(g, id, pick(g, L.NERVES)); }
  }
  return { ok: true, joined, odds, text, fx: one.fx, score: sc };
}

// ---- Orders by text
const spend = (g, id) => PEOPLE[id].budget * (1 + GROWTH * rankOf(g)) * (1 + g.s.people[id].fond / 150);
const nightRate = (g) => NIGHT_PAY * (eventToday(g)?.night ?? 1);
// One unit, to this person, with everything but haggling counted.
function unitTo(g, id, st, { want, late, dream } = {}) {
  const ev = eventToday(g);
  return unitValue(st) * (0.78 + 0.38 * score(id, st)) * (1 + g.s.people[id].fond * 0.0015) * (ev?.pay ?? 1) * (st.wrap === 'pie' ? ev?.pies ?? 1 : 1)
    * (late ? nightRate(g) : 1) * (want ? (st.fx.includes(want) ? (dream ? 1.35 : 1.1) : 0.72) : 1);
}
// Effects someone at this rank could make in up to three mixes, so nobody asks for the impossible.
const reach = [];
function reachable(rank) {
  if (reach[rank]) return reach[rank];
  const out = new Set(), seen = new Set(), ings = Object.keys(INGREDIENTS).filter((i) => ITEMS[i].rank <= rank);
  let layer = Object.values(CROPS).filter((c) => c.banned && c.rank <= rank).map((c) => [c.fx]);
  for (let d = 0; d < 4; d++) {
    const next = [];
    for (const fx of layer) { for (const f of fx) out.add(f); if (d < 3) for (const i of ings) { const o = mixEffects(fx, i), k = [...o].sort().join(); if (!seen.has(k)) { seen.add(k); next.push(o); } } }
    layer = next;
  }
  return (reach[rank] = out);
}
// The thing they have in mind: something you're known to make, that suits them and their purse.
function inMind(g, id, want, purse) {
  const c = PEOPLE[id], known = g.s.seenFx ?? {}, list = [];
  for (const [k, cr] of Object.entries(CROPS)) if (cr.banned && (known[cr.fx] || k === 'giggleroot')) list.push(makeProduct(k, 1, Math.max(1, c.picky)));
  for (const r of Object.values(g.s.recipes)) list.push(makeProduct(r.base, 1, Math.max(1, c.picky), r.fx));
  const fit = want ? list.filter((st) => st.fx.includes(want)) : list;
  let best = null, bw = -1e9;
  for (const st of fit.length ? fit : list) { const u = unitTo(g, id, st), w = score(id, st) + 0.5 * Math.min(1, (u * 2.5) / purse) - Math.max(0, u / purse - 0.8) + rand(g) * 0.35; if (w > bw) { bw = w; best = st; } }
  return best;
}
function makeOrder(g, id) {
  const s = g.s, c = PEOPLE[id], rank = rankOf(g), known = knownFx(g), first = s.stats.deals < 3;
  const can = c.likes.filter((f) => known.has(f)), wish = c.likes.filter((f) => !known.has(f) && reachable(rank).has(f));
  const dream = wish.length > 0 && !first && s.stats.recipes > 0 && chance(g, 0.13), want = dream ? pick(g, wish) : can.length && chance(g, 0.6) ? pick(g, can) : null;
  let day = s.day, from, late = false;
  if (dream) { day += 2; from = 600 + Math.floor(rand(g) * 48) * 10; }
  else if (!first && rank >= 1 && s.day > 4 && chance(g, 0.24)) { late = true; from = CURFEW + 10 + Math.floor(rand(g) * 10) * 10; }
  else { from = Math.ceil((s.min + (first ? 30 : 60) + rand(g) * (first ? 30 : 170)) / 10) * 10; if (from > 1200) { if (s.min > 1100 && !first) { day++; from = 540 + Math.floor(rand(g) * 50) * 10; } else from = Math.min(from, 1330); } }
  const to = Math.min(from + (late ? 170 : 160), DAY_END - 20);
  let spot = spotAt(id, from);
  if (/^(cottage|away|station|manor|townhall)/.test(spot) || (!first && chance(g, 0.5))) spot = pick(g, first ? ['pier', 'beach', 'harbour'] : HANDOVERS);
  const purse = spend(g, id) * (0.7 + rand(g) * 0.45) * (eventToday(g)?.pay ?? 1) * (late ? nightRate(g) : 1), st = inMind(g, id, want, purse), unit = unitTo(g, id, st, { want: dream ? null : want, late }) * (dream ? 1.35 : 1);
  const n = clamp(Math.round(purse / unit), 1, dream ? 3 : 12), price = Math.max(5, Math.round(Math.min(unit * n, purse * 1.5) * 0.94));
  const o = { id: newId(g), who: id, want, n, price, spot, day, from, to, state: 'new', unit, by: from, made: s.day, dream, told: false };
  s.orders.push(o);
  const thing = want ? L.WANT[want] : pick(g, L.SOFT), days = day === s.day ? '' : day === s.day + 1 ? 'tomorrow, ' : ['Mon', 'Tues', 'Wednes', 'Thurs', 'Fri', 'Satur', 'Sun'][(day - 1) % 7] + 'day, ';
  const facts = pick(g, L.ASKS).replace('{n}', n).replace('{thing}', thing).replace('{where}', placeName(spot)).replace('{when}', `${days}${clock(from)} to ${clock(to)}`).replace('{pay}', money(price));
  const fussy = L.FUSSY[c.picky], lines = L.VOICE[id].order, p = s.people[id];
  p.line = p.line == null ? Math.floor(rand(g) * lines.length) : (p.line + 1 + Math.floor(rand(g) * (lines.length - 1))) % lines.length; // never the same opening twice running
  const open = lines[p.line];
  message(g, id, [/[.?)]$/.test(open) ? open : open + '.', facts, fussy ? pick(g, fussy).replace('{q}', QUALITY[c.picky].name) : '', dream ? pick(g, L.NEW_WANT) : late ? pick(g, L.NIGHT_ASKS) : ''].filter(Boolean).join(' '), o.id);
  return o;
}
const busy = (g, id) => g.s.orders.some((o) => o.who === id && (o.state === 'new' || o.state === 'accepted'));

export function tradeTick(g, minutes = 0) {
  const s = g.s, t = now(g);
  for (const o of s.orders) {
    if (o.state === 'new' && t >= when(o.day, o.by ?? o.from)) { o.state = 'declined'; fondness(g, o.who, -1); message(g, o.who, pick(g, L.TOO_SLOW)); }
    if (o.state !== 'accepted') continue;
    if (t > when(o.day, o.to + GRACE)) {
      o.state = 'missed'; fondness(g, o.who, -8); s.people[o.who].cross = s.day;
      message(g, o.who, pick(g, L.VOICE[o.who].late));
      toast(g, `You missed ${PEOPLE[o.who].name}.`, 'bad');
    } else if (!o.told && t >= when(o.day, o.from)) { o.told = true; message(g, o.who, pick(g, L.HERE)); }
  }
  if (!s.texts?.length) return;
  const due = s.texts.filter((x) => s.min >= x.at);
  if (!due.length) return;
  s.texts = s.texts.filter((x) => s.min < x.at);
  for (const { who: id } of due) { const p = s.people[id]; if (p?.customer && !p.dealer && !busy(g, id)) makeOrder(g, id); }
}
// Call in the morning, after the day and weather have moved on. Clears up yesterday and decides who will text today, and when.
export function tradeDay(g) {
  const s = g.s;
  tradeTick(g);
  s.orders = s.orders.filter((o) => o.state === 'new' || o.state === 'accepted' || o.day >= s.day - 1);
  const mine = CUSTOMERS.filter((id) => s.people[id].customer && !s.people[id].dealer && !busy(g, id)), demand = eventToday(g)?.demand ?? 1, plan = [];
  for (const id of mine) {
    const p = s.people[id], keen = 0.42 + p.fond * 0.0035 + rankOf(g) * 0.015 + (s.day - p.lastDeal > 2 ? 0.15 : 0);
    if (p.eager || chance(g, keen * demand)) plan.push({ who: id, at: p.eager ? 370 + Math.floor(rand(g) * 60) : 380 + Math.floor(rand(g) * 740) });
    p.eager = false;
  }
  if (!plan.length && mine.length) plan.push({ who: pick(g, mine), at: 400 + Math.floor(rand(g) * 200) }); // never a whole day of silence
  while (plan.length > 10) plan.splice(Math.floor(rand(g) * plan.length), 1);
  s.texts = plan;
}
export function acceptOrder(g, oid) {
  const o = g.s.orders.find((q) => q.id === oid);
  if (!o) return no('That order is gone.');
  if (o.state !== 'new') return no('Already answered.');
  o.state = 'accepted';
  const text = pick(g, L.YES);
  message(g, o.who, text);
  return { ok: true, text, order: o };
}
export function declineOrder(g, oid) {
  const o = g.s.orders.find((q) => q.id === oid);
  if (!o) return no('That order is gone.');
  if (o.state !== 'new' && o.state !== 'accepted') return no('Already answered.');
  const broke = o.state === 'accepted';
  o.state = 'declined'; // saying no straight away costs nothing. Changing your mind does
  if (broke) fondness(g, o.who, -3);
  const text = pick(g, L.NOPE);
  message(g, o.who, text);
  return { ok: true, text };
}

// ---- Haggling
// { ok, order, max (most they'll take), fair(stack, n), odds(stack, n, price), left (refusals before they walk), fond }
export function dealInfo(g, id) {
  const p = who(g, id);
  if (!p || !PEOPLE[id].customer) return no('Not their sort of thing.');
  if (!p.customer) return no('Offer a free taste first.');
  const order = liveOrder(g, id);
  if (!order && p.dealer) return no('One of your dealers looks after them.');
  if (!order && p.lastDeal === g.s.day) return no('They\'ve had enough for today.');
  return { ok: true, order, max: order ? order.n : p.fond >= 50 ? 3 : 2, left: TRIES - triesOf(g, id), fond: p.fond, fair: (st, n = 1) => fairPrice(g, id, st, n), odds: (st, n, price) => dealOdds(g, id, st, n, price) };
}
const triesOf = (g, id) => { const p = g.s.people[id]; return p.triesDay === g.s.day ? p.tries || 0 : 0; };
export function fairPrice(g, id, st, n = 1) {
  const p = who(g, id);
  n = whole(n);
  if (!p || !PEOPLE[id].customer || !isProduct(st) || n < 1) return 0;
  const o = liveOrder(g, id), late = g.s.min >= CURFEW || o?.from >= CURFEW;
  const unit = unitTo(g, id, st, { want: o?.want, late, dream: o?.dream }) * (o ? 1 : WALK_UP), purse = spend(g, id) * (eventToday(g)?.pay ?? 1) * (late ? nightRate(g) : 1);
  let total = unit * n;
  // Bring what they asked for, near enough as good as they hoped, and it's worth at least what they offered.
  if (o && (!o.want || st.fx.includes(o.want)) && unit >= o.unit * 0.85) total = Math.max(total, (o.price / o.n) * n);
  return Math.max(1, Math.round(Math.min(total, Math.max(purse * (o ? 1.5 : 0.6), o ? (o.price / o.n) * n : 0))));
}
export function dealOdds(g, id, st, n, price) {
  const fair = fairPrice(g, id, st, n), p = who(g, id);
  price = Number(price);
  if (!fair || !(price > 0) || !Number.isFinite(price)) return 0;
  const sc = score(id, st), r = price / fair, soft = SOFTNESS + (sc - 0.8) * 0.2 + (p.fond - 20) * 0.0015 - 0.1 * triesOf(g, id);
  return clamp(1 / (1 + Math.exp(STEEP * (r - soft))), 0, 0.98) * (sc < 0.25 ? 0.6 : 1);
}
export function makeDeal(g, id, bagIndex, n, price) {
  const info = dealInfo(g, id), s = g.s, st = slot(s.bag, bagIndex), c = PEOPLE[id];
  if (!info.ok) return info;
  if (!isProduct(st)) return no('They\'re not here for that.');
  n = whole(n); price = Math.round(Number(price));
  if (n < 1 || n > st.n) return no('You haven\'t got that many.');
  if (n > info.max) return no(info.order ? `They asked for ${info.max}.` : `They'll take ${info.max} at most.`);
  if (!(price > 0) || !Number.isFinite(price)) return no('Name a price.');
  const p = s.people[id], o = info.order, fair = fairPrice(g, id, st, n), r = price / fair, sc = score(id, st);
  g.rt.dealUntil = s.min + 8; // for the wardens: you're visibly doing business until this minute

  if (!chance(g, dealOdds(g, id, st, n, price))) {
    p.tries = triesOf(g, id) + 1; p.triesDay = s.day;
    const silly = r >= 1.6, left = TRIES - p.tries;
    fondness(g, id, silly ? -5 : r > 1.2 ? -2 : -0.5);
    let text = say(g, id, silly ? 'silly' : 'over');
    if (r > 1.35 && chance(g, c.nerve * (silly ? 0.6 : 0.25))) { addSuspicion(g, 5, 'a bad offer'); text += ' ' + speak(g, id, pick(g, L.NERVES)); }
    if (left <= 0) { text = speak(g, id, pick(g, L.WALKED_OFF)); p.lastDeal = s.day; if (o) { o.state = 'declined'; fondness(g, id, -3); } }
    return { ok: true, accepted: false, text, left, tip: 0, xp: 0 };
  }

  const sold = takeAt(s.bag, bagIndex, n), wrong = o?.want && !sold.fx.includes(o.want), short = o && n < o.n;
  const tip = sc >= 0.8 && r <= 1.1 && chance(g, 0.12 + p.fond * 0.003) ? Math.max(1, Math.round(price * (0.06 + rand(g) * 0.12))) : 0, cash = price + tip;
  const xp = Math.round((o ? 6 : 3) + cash * 0.05);
  earnCash(g, cash); addXp(g, xp);
  s.stats.deals++; s.today.sold += n; s.stats.best = Math.max(s.stats.best, cash);
  fondness(g, id, sc < 0.35 ? -4 : (o ? 2 + 4 * sc : 1 + 1.5 * sc) * clamp(1.6 - 0.6 * r, 0.3, 1.2) * (wrong || short ? 0.4 : 1));
  p.lastDeal = s.day; p.tries = 0;
  if (o) o.state = 'done';
  applyFx(g, id, sold.fx);
  if (s.min < CURFEW) addSuspicion(g, { loose: 0.8, jar: 0.5, pie: 0.1 }[sold.wrap], 'selling in daylight');
  const kind = sc < 0.35 ? 'hate' : sc >= 0.95 ? 'love' : 'ok', extra = short ? L.PARTIAL : wrong && sc >= 0.35 ? L.WRONG : sold.q < c.picky ? L.POOR : tip ? L.TIPS : sold.q === 3 && sc >= 0.5 && chance(g, 0.6) ? L.SPLENDID : null;
  const text = extra === L.TIPS ? `${say(g, id, kind)} ${speak(g, id, pick(g, extra))}` : extra ? speak(g, id, pick(g, extra)) : say(g, id, kind);
  emit(g, 'deal', { who: id, cash, tip, n, x: p.x, y: p.y, stack: sold });
  return { ok: true, accepted: true, text, tip, cash, xp, score: sc, fx: sold.fx };
}

// ---- Shops
export function shopOpen(g, shopId) { const sh = Object.hasOwn(SHOPS, shopId ?? '') ? SHOPS[shopId] : null; return !!sh && g.s.min >= sh.opens && g.s.min < sh.closes; }
export function shopStock(g, shopId) {
  const sh = Object.hasOwn(SHOPS, shopId ?? '') ? SHOPS[shopId] : null, rank = rankOf(g), ev = eventToday(g), out = [];
  if (!sh) return out;
  const cut = ev?.sale === shopId ? ev.saleAt : 1, lock = (r) => (rank < r ? RANK_NAME(r) : null);
  for (const id of sh.stock) {
    const it = ITEMS[id], c = it.plants && CROPS[it.plants];
    out.push({ id, item: id, name: it.name, text: it.text, price: Math.max(1, Math.round(it.price * cut)), locked: lock(it.rank || 0), owned: false, note: c && !c.seasons.includes(season(g)) ? `Not outdoors in ${season(g)}` : null });
  }
  for (const [id, u] of Object.entries(UPGRADES)) if (u.shop === shopId) out.push({ id, upgrade: id, name: u.name, text: u.text, price: Math.round(u.price * cut), locked: lock(u.rank) ?? (u.needs && !g.s.owned[u.needs] ? `Needs the ${UPGRADES[u.needs].name.toLowerCase()}` : null), owned: !!g.s.owned[id], note: null });
  return out;
}
export function buy(g, shopId, id, n = 1) {
  const e = shopStock(g, shopId).find((q) => q.id === id), sh = SHOPS[shopId], from = sh?.from ?? 'any';
  if (!e) return no('They don\'t sell that.');
  if (!shopOpen(g, shopId)) return no('They\'re closed.');
  if (e.locked) return no(e.locked);
  if (e.owned) return no('You already have it.');
  n = e.upgrade ? 1 : clamp(whole(n), 0, 99);
  if (n < 1) return no('Choose how many.');
  const cost = e.price * n;
  if (!canPay(g, cost, from)) return no(from === 'cash' ? 'She only takes loose cash.' : 'You can\'t afford that.');
  if (!e.upgrade && roomFor(g.s.bag, { item: id, n }) < n) return no('Your bag is full.');
  pay(g, cost, from);
  if (e.upgrade) g.s.owned[id] = true; else give(g, { item: id, n });
  if (shopId === 'smuggler') g.s.flags.metBarnacle = true;
  emit(g, 'buy', { shop: shopId, id, n, cost });
  return { ok: true, n, cost, text: pick(g, L.SOLD[shopId]) };
}
// What the grocer pays for one, in clean money. Pass g to count Market Saturday.
export function sellPrice(st, g) {
  const it = st && !isProduct(st) ? ITEMS[st.item] : null;
  return it && SHOPS.grocer.buys.includes(it.kind) ? Math.round(unitValue(st) * (it.kind === 'crop' && g ? eventToday(g)?.market ?? 1 : 1)) : 0;
}
export function sell(g, bagIndex, n = 1) {
  const st = slot(g.s.bag, bagIndex), it = st && ITEMS[st.item];
  if (!st) return no('Nothing there.');
  if (!shopOpen(g, 'grocer')) return no('She\'s closed.');
  if (isProduct(st)) { addSuspicion(g, 3, 'showing it to the grocer'); const text = pick(g, L.REFUSED.lines); return { ok: false, why: text, text }; }
  const each = sellPrice(st, g);
  if (!each) { const text = it.kind === 'tool' ? L.REFUSED.tool : L.REFUSED.other; return { ok: false, why: text, text }; }
  n = Math.min(whole(n), st.n);
  if (n < 1) return no('Choose how many.');
  takeAt(g.s.bag, bagIndex, n);
  earnBank(g, each * n);
  emit(g, 'sell', { cash: each * n, n });
  return { ok: true, cash: each * n, n };
}
