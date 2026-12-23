// The story, the calendar and the weather.
import { QUESTS } from '../data/progress.js';
import { PEOPLE } from '../data/people.js';
import { GID, PROPS } from '../data/places.js';
import { CROPS } from '../data/plants.js';
import { SEASONS, SEASON_DAYS, addXp, countItem, emit, give, rand, roomFor } from '../core.js';
import { MAPS } from './map.js';

// ---- Story
export const currentQuest = (g) => QUESTS[Math.min(g.s.quest, QUESTS.length - 1)];
// How far along the current quest is, for a progress bar: { have, need } or null when it's all or nothing.
export function questProgress(g) { const n = currentQuest(g).need; return n.stat && n.n > 1 ? { have: Math.min(n.n, Math.floor(g.s.stats[n.stat] || 0)), need: n.n } : null; }
function met(g, need) {
  const s = g.s;
  if (need.flag) return !!s.flags[need.flag];
  if (need.stat) return (s.stats[need.stat] || 0) >= need.n;
  if (need.owned) return !!s.owned[need.owned];
  if (need.customer) return !!s.people[need.customer]?.customer;
  return false;
}
export function questTick(g) {
  const s = g.s;
  if (s.gifts?.length && roomFor(s.bag, s.gifts[0]) >= s.gifts[0].n) give(g, s.gifts.shift());
  for (let q = currentQuest(g); met(g, q.need); q = currentQuest(g)) {
    s.quest++;
    addXp(g, q.xp);
    if (q.gift) (s.gifts ??= []).push({ ...q.gift }); // handed over next tick, or once there's room for it
    emit(g, 'quest', { id: q.id, done: true });
    emit(g, 'quest', { id: currentQuest(g).id, done: false });
  }
}

const spot = (id) => { const p = MAPS.world?.spots[id]; return p ? { map: 'world', x: p.x, y: p.y } : null; };
function person(g, id) { const p = g.s.people[id]; return p.away || !(p.x || p.y) ? spot(p.spot) ?? spot(PEOPLE[id].day[0][1]) : { map: p.map ?? 'world', x: p.x, y: p.y }; }
function prop(map, type) { const p = MAPS[map]?.props.find((q) => q.type === type), d = PROPS[type]; return p ? { map, x: p.x + d.w / 2, y: p.y + d.h - 0.5 } : null; }
const obj = (g, type) => { const o = g.s.objs.find((b) => b.type === type); return o ? { map: o.map, x: o.x + 0.5, y: o.y + 0.5 } : null; };
// A patch of soil that passes the test, nearest to the player.
function soil(g, test) {
  let best = null, bd = 1e9;
  for (const [k, so] of Object.entries(g.s.soil)) if (test(so)) {
    const [map, at] = k.split(':'), [x, y] = at.split(',').map(Number), d = Math.hypot(x - g.s.player.x, y - g.s.player.y) + (map === g.s.player.map ? 0 : 500);
    if (d < bd) { bd = d; best = { map, x: x + 0.5, y: y + 0.5 }; }
  }
  return best;
}
let field = null;
function farmField() { // the middle of the farm ground
  if (field) return field;
  const m = MAPS.world, zone = m.zones.find((z) => /farm/i.test(z.id));
  let n = 0, sx = 0, sy = 0;
  for (const p of eachFarm(m)) { n++; sx += p.x; sy += p.y; }
  if (!n) return (field = zone ? { map: 'world', x: zone.x + zone.w / 2, y: zone.y + zone.h / 2 } : spot('farmgate'));
  const c = { x: sx / n, y: sy / n };
  let best = null, bd = 1e9;
  for (const p of eachFarm(m)) { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; best = p; } }
  return (field = { map: 'world', x: best.x + 0.5, y: best.y + 0.5 });
}
function* eachFarm(m) { for (let i = 0; i < m.ground.length; i++) if (m.ground[i] === GID.farm && !m.solid[i]) yield { x: i % m.w, y: (i / m.w) | 0 }; }

const TARGETS = {
  letter: () => prop('house', 'table'),
  plant: (g) => soil(g, (s) => !s.crop) ?? { map: 'world', x: 10.5, y: 16.5 }, // Gran's walled garden, out of the wardens' sight
  water: (g) => soil(g, (s) => s.crop && !s.wet && !s.crop.ready) ?? prop('house', 'bed_own'),
  harvest: (g) => soil(g, (s) => s.crop?.ready && CROPS[s.crop.id].banned) ?? soil(g, (s) => s.crop && !s.wet) ?? prop('house', 'bed_own'),
  sample: (g) => person(g, 'norbert'),
  deal: (g) => { const o = g.s.orders.find((q) => q.state === 'accepted'); return o ? spot(o.spot) : null; },
  barnacle: (g) => (g.s.min >= 1120 ? spot('smuggler') : null),
  mix: (g) => obj(g, 'barrel') ?? (countItem(g.s.bag, 'barrel') ? farmField() : spot('hardware')),
  five: (g) => { let best = null, bd = 1e9; for (const id in PEOPLE) { const p = g.s.people[id]; if (PEOPLE[id].customer && !p.customer && !p.away && PEOPLE[id].rank <= 1 && p.sampled !== g.s.day) { const t = person(g, id), d = t && Math.hypot(t.x - g.s.player.x, t.y - g.s.player.y); if (t && d < bd) { bd = d; best = t; } } } return best; },
  launder: () => prop('world', 'stand') ?? spot('farmgate'),
  cellar: () => spot('estates'), van: () => spot('estates'), light: () => spot('estates'), hotel: () => spot('estates'),
  pro: (g) => obj(g, 'barrel'),
  boat: (g) => (g.s.owned.boathouse ? prop('boathouse', 'shipcrate') : spot('estates')),
  pip: (g) => person(g, 'pip'), mayor: (g) => person(g, 'prudence'),
};
// Where to go for the current quest, as the middle of a tile. If that's on another map, points at the door that leads there.
export function questTarget(g) {
  const t = TARGETS[currentQuest(g).id]?.(g);
  return t ? towards(g, t) : null;
}
export function towards(g, t) {
  const from = g.s.player.map;
  if (t.map === from) return t;
  const seen = new Set([from]), q = (MAPS[from]?.doors ?? []).map((d) => ({ to: d.to, first: d }));
  for (const n of q) {
    if (n.to === t.map) return { map: from, x: n.first.x + 0.5, y: n.first.y + 0.5, door: true };
    if (seen.has(n.to)) continue;
    seen.add(n.to);
    for (const d of MAPS[n.to]?.doors ?? []) q.push({ to: d.to, first: n.first });
  }
  return null;
}

// ---- Calendar. Days count from 1 within a season, and every season has the same weekdays: 6 and 13 are Saturdays.
// What each effect means, for whoever asks: market: legal veg pays this much more. pies: pies pay this much more.
// pay: every customer pays this much more. demand: this many times the usual texts. night: extra pay after curfew.
// forage: this many times the finds. sale: a shop id, everything in it at saleAt of the price.
// wardens: extra wardens on duty. inspection: the farm inspector is out. fog: it's foggy.
const EVENTS = {
  pie: { name: 'The Pie Contest', text: 'Judging is in the square. Anything baked in a pie sells for a quarter more today.', pies: 1.25 },
  inspection: { name: 'Inspection Day', text: 'The Office of Reasonable Behaviour is checking gardens. Yours is a garden.', inspection: true, wardens: 1 },
  sandcastle: { name: 'Sandcastle Day', text: 'Every bucket in town is on the beach, turning things up. Twice the usual finds. No turrets over 30 cm.', forage: 2 },
  regatta: { name: 'The Regatta', text: 'Three boats and a door. The town is thirsty for entertainment, and will text accordingly.', demand: 1.6, pay: 1.1 },
  fog: { name: 'Fog Week', text: 'You can\'t see the wardens. The wardens can\'t see you. Everybody is very polite to bollards.', fog: true },
  pumpkin: { name: 'Pumpkin Night', text: 'Nobody stays in tonight. Customers pay half as much again after curfew.', night: 1.5 },
  frost: { name: 'The Frost Fair', text: 'Tansy is clearing the shelves. Ingredients are a third off all day.', sale: 'sweets', saleAt: 0.67 },
  calm: { name: 'The Day of Calm', text: 'A public holiday for doing nothing. Extra wardens, desperate customers. They pay a third more.', pay: 1.33, wardens: 2 },
};
const CALENDAR = { spring: { 10: 'pie', 12: 'inspection' }, summer: { 3: 'sandcastle', 8: 'regatta', 12: 'inspection' }, autumn: { 3: 'fog', 4: 'fog', 5: 'fog', 6: 'fog', 7: 'fog', 11: 'pumpkin', 12: 'inspection' }, winter: { 4: 'frost', 10: 'calm', 12: 'inspection' } };
const MARKET = { name: 'Market Saturday', text: 'Stalls in the square. Legal veg sells for half as much again, at the grocer\'s and on your stand.', market: 1.5 };
export function eventOn(day) {
  if (!(day >= 1)) return null;
  day = Math.floor(day);
  const sd = ((day - 1) % SEASON_DAYS) + 1, id = CALENDAR[SEASONS[Math.floor((day - 1) / SEASON_DAYS) % 4]][sd], sat = (day - 1) % 7 === 5;
  if (id && sat) return { id, ...EVENTS[id], market: MARKET.market, text: `${EVENTS[id].text} It's Market Saturday too: legal veg sells for half as much again.` };
  return id ? { id, ...EVENTS[id] } : sat ? { id: 'market', ...MARKET } : null;
}
export const eventToday = (g) => eventOn(g.s.day);

// ---- Weather. Call once the day has moved on: today becomes what was forecast, and tomorrow is rolled.
const SKIES = { spring: [0.52, 0.34, 0.1], summer: [0.68, 0.17, 0.05], autumn: [0.38, 0.34, 0.18], winter: [0.44, 0.26, 0.2] }; // sun, rain, fog, and the rest is storms
export function rollWeather(g) {
  const s = g.s, day = s.day + 1, r = rand(g), [sun, rain, fog] = SKIES[SEASONS[Math.floor((day - 1) / SEASON_DAYS) % 4]];
  s.weather = eventToday(g)?.fog ? 'fog' : s.tomorrow;
  s.tomorrow = eventOn(day)?.fog ? 'fog' : r < sun || day <= 3 ? 'sun' : r < sun + rain || (r >= sun + rain + fog && day < 8) ? 'rain' : r < sun + rain + fog ? 'fog' : 'storm';
  return s.weather;
}
