// A brand new game. This is the full shape of the save: if a part needs to remember something, it lives here.
import { PEOPLE, CUSTOMERS } from './people.js';

export const SAVE_VERSION = 1;
export function newState(seed = (Date.now() ^ (Math.random() * 1e9)) | 0) {
  return {
    v: SAVE_VERSION, rng: seed, lastId: 0,
    day: 1, min: 360, weather: 'sun', tomorrow: 'sun', // sun rain fog storm
    player: { map: 'house', x: 5.5, y: 4.5, dir: 0, moving: false, sneak: false, energy: 100, maxEnergy: 100, hidden: null, boost: 0, anim: null }, // hidden: prop index in the map, or null. boost: game minutes of extra speed left. anim: {kind,t}
    held: 0, bag: Array(24).fill(null),
    cash: 40, bank: 60, xp: 0, suspicion: 0,
    soil: {},   // 'map:x,y' -> { wet, fert, crop: null | { id, age, thirst, ready } }. age counts watered nights. thirst counts dry nights
    objs: [],   // put down by the player: { id, type, map, x, y, ... }. chest: items[24]. barrel: job null|{ stack, ingredient, left, done }
    forage: [], // { id, item, x, y }, always on the 'world' map
    people: Object.fromEntries(Object.keys(PEOPLE).map((id) => [id, {
      map: 'world', x: 0, y: 0, dir: 0, moving: false, spot: PEOPLE[id].day[0][1],
      met: false, customer: false, fond: 0, talked: 0, sampled: 0, lastDeal: 0, dealer: null, // days, 0 = never. dealer: worker id who looks after them
      fx: [], // [{ id, until }] until = day * 1440 + minute
    }])),
    wardens: [], // { id, x, y, dir, moving, mode, alert, route, ... } see sim/law.js
    chase: { on: false, lost: 0 },
    orders: [],  // { id, who, want (effect id or null), n, price, spot, day, from, to, state: 'new'|'accepted'|'done'|'missed'|'declined' }
    messages: [], // { id, who, text, day, min, order (id or null), read }
    names: {},   // product key -> the name you gave it
    recipes: {}, // product key -> { base, fx, steps: [ingredient ids], day }
    seenTurns: {}, // 'ingredient:effect' -> true once you've watched one effect turn into another
    owned: { stand: true }, // property and upgrades
    laundry: {}, // property id -> { queued, usedToday }
    stand: Array(8).fill(null), // legal veg for sale at your gate
    workers: [], // { id, role, name, hired, items: Array(12), x, y, ... } see sim/empire.js
    shipment: null, // { want, n, minQ, pay, due, loaded, state }
    raid: null,  // { day, min, warned }
    quest: 0, flags: {},
    today: { cash: 0, bank: 0, spent: 0, sold: 0, harvested: 0, laundered: 0, notes: [] },
    stats: { xp: 0, cash: 0, planted: 0, plantedBanned: 0, watered: 0, harvested: 0, harvestedBanned: 0, customers: 0, deals: 0, recipes: 0, bestFx: 0, laundered: 0, escapes: 0, caught: 0, raids: 0, hired: 0, shipments: 0, best: 0 },
  };
}
export { CUSTOMERS };
