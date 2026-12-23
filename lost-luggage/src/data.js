// Everything you can find, and everything that wants to eat you.
import { DASH_ITEMS } from './dash.js';
export const RARITY = [
  { n: 'Economy', c: '#c3ccd0' }, { n: 'Premium', c: '#5fc0ff' }, { n: 'Business', c: '#cf95ff' }, { n: 'First Class', c: '#ffd34d' },
];

// Affixes: random extras on a found item. Rarity decides how many it has.
export const AFFIX = {
  volatile: { n: 'Volatile', d: 'Hits can explode' },
  frozen: { n: 'Frozen', d: 'Hits chill and freeze' },
  scorched: { n: 'Scorched', d: 'Hits set things on fire' },
  live: { n: 'Badly Wired', d: 'Hits can spark to others' },
  bouncy: { n: 'Bouncy', d: '+2 bounces, bigger area' },
  twin: { n: 'Twin-Pack', d: '+1 of everything it fires' },
  feather: { n: 'Featherweight', d: 'Weighs half as much' },
  haunted: { n: 'Haunted', d: 'Shots chase their target' },
  oversized: { n: 'Oversized', d: '+50% size, +25% damage' },
  caffeinated: { n: 'Caffeinated', d: 'Works 40% faster' },
  thirsty: { n: 'Thirsty', d: 'Hits can heal you' },
  lucky: { n: 'Lucky', d: '+20% critical hits' },
};

export const WEAPONS = {
  dryer: { n: 'Hair Dryer', kg: 2, cd: 0.055, dmg: 2.1, d: 'A short, very hot flamethrower.' },
  marbles: { n: 'Bag of Marbles', kg: 2.5, cd: 0.55, dmg: 8, d: 'They ricochet off everything.' },
  needles: { n: 'Sewing Kit', kg: 1, cd: 0.085, dmg: 2.7, d: 'A fast stream of needles.' },
  ducks: { n: 'Rubber Ducks', kg: 1.5, cd: 0.7, dmg: 26, d: 'They waddle where you aim, then explode.' },
  bowling: { n: 'Bowling Ball', kg: 7, cd: 1.2, dmg: 56, d: 'Rolls straight through a crowd.' },
  globe: { n: 'Snow Globe', kg: 3, cd: 3, dmg: 20, d: 'A blizzard freezes everything near you.' },
  golf: { n: 'Golf Clubs', kg: 9, cd: 1.05, dmg: 40, d: 'A huge swing. Sends bags and bullets flying.' },
  adapter: { n: 'Travel Adapter', kg: 1, cd: 0.8, dmg: 15, d: 'Lightning that jumps between enemies.' },
  boomerang: { n: 'Souvenir Boomerang', kg: 1.5, cd: 0.8, dmg: 18, d: 'Hits on the way out and the way back.' },
  toaster: { n: 'Toaster', kg: 4, cd: 1.15, dmg: 12, d: 'Fires toast in every direction.' },
  umbrella: { n: 'Umbrella', kg: 3, cd: 0, dmg: 15, d: 'Spins around you and blocks bullets.' },
  hairspray: { n: 'Hairspray', kg: 1.5, cd: 1.3, dmg: 34, d: 'Lobs cans that burst where you aim.' },
  perfume: { n: 'Duty-Free Perfume', kg: 1, cd: 0.42, dmg: 13, d: 'Leaves a choking cloud behind you.' },
  disco: { n: 'Disco Ball', kg: 5, cd: 0, dmg: 4.2, d: 'Spinning laser beams.' },
  fireworks: { n: 'Illegal Fireworks', kg: 3.5, cd: 1.35, dmg: 24, d: 'Rockets that find someone to land on.' },
  mic: { n: 'Karaoke Mic', kg: 2, cd: 0.75, dmg: 14, d: 'Sound waves that shove everything back.' },
  clock: { n: 'Alarm Clock', kg: 1.5, cd: 5.5, dmg: 0, d: 'Freezes everything near you for a second. Does no damage.' },
  cat: { n: 'Cat Carrier', kg: 6, cd: 0, dmg: 20, d: 'The cat is out. The cat is angry.' },
  vacuum: { n: 'Travel Vacuum', kg: 4.5, cd: 4, dmg: 26, d: 'Throws a small black hole.' },
  package: { n: 'Suspicious Package', kg: 5, cd: 1.6, dmg: 0, d: 'Nobody knows what it will do next.' },
};
export const STARTERS = ['dryer', 'marbles', 'needles', 'ducks', 'bowling', 'boomerang'];
export const FIRST_UNLOCKED = ['dryer', 'marbles', 'needles', 'ducks', 'bowling', 'globe', 'golf', 'adapter', 'boomerang', 'toaster', 'umbrella', 'hairspray'];

// Carry both and something new happens.
export const COMBOS = {
  aerosol: { w: ['dryer', 'hairspray'], n: 'Aerosol Abuse', d: 'Flames reach further and explode' },
  coldfront: { w: ['globe', 'adapter'], n: 'Cold Front', d: 'Lightning shatters frozen enemies' },
  houseballs: { w: ['bowling', 'marbles'], n: 'Lost Your Marbles', d: 'Bowling balls spill marbles as they hit' },
  range: { w: ['golf', 'marbles'], n: 'Driving Range', d: 'Every swing drives a spray of marbles' },
  duckcover: { w: ['ducks', 'fireworks'], n: 'Duck and Cover', d: 'Ducks launch a rocket when they blow' },
  karaoke: { w: ['disco', 'mic'], n: 'Karaoke Night', d: 'Twice the lasers, sound in all directions' },
  catnip: { w: ['cat', 'perfume'], n: 'Catnip', d: 'Two extra cats, all of them faster' },
  acupuncture: { w: ['umbrella', 'needles'], n: 'Acupuncture', d: 'Umbrellas spit needles as they spin' },
  breakfast: { w: ['clock', 'toaster'], n: 'Breakfast Time', d: 'Double toast, and the alarm rings a bit more' },
  livewire: { w: ['boomerang', 'adapter'], n: 'Live Wire', d: 'Boomerangs throw sparks as they fly' },
  donotopen: { w: ['vacuum', 'package'], n: 'Do Not Open', d: 'Black holes end with three surprises' },
};

// Small boosts. Most level-ups are these: some for you, some for one weapon you carry.
// v is one step, cap is the most it can add up to. The rarity of the offer multiplies the step (STEP).
export const STEP = [1, 1.5, 2, 3];
export const YOU = {
  hp: { n: 'Health', v: 6, cap: 160, icon: 's_hp', t: (v) => `+${v} health` },
  speed: { n: 'Move speed', v: 0.02, cap: 0.45, icon: 's_speed', t: (v) => `+${pct(v)} move speed` },
  dmg: { n: 'Muscle', v: 0.03, cap: 2, icon: 's_dmg', t: (v) => `+${pct(v)} damage with everything` },
  rate: { n: 'Caffeine', v: 0.025, cap: 1.2, icon: 's_rate', t: (v) => `+${pct(v)} attack speed with everything` },
  size: { n: 'Reach', v: 0.025, cap: 0.8, icon: 's_size', t: (v) => `+${pct(v)} size of everything` },
  crit: { n: 'Luck of the draw', v: 0.015, cap: 0.5, icon: 's_crit', t: (v) => `+${pct(v)} chance of a critical hit` },
  critD: { n: 'Cheap shot', v: 0.08, cap: 1.5, icon: 's_critD', t: (v) => `Critical hits do ${pct(v)} more` },
  armor: { n: 'Thick coat', v: 0.02, cap: 0.45, icon: 's_armor', t: (v) => `Take ${pct(v)} less damage` },
  regen: { n: 'Second wind', v: 0.1, cap: 1.5, icon: 's_regen', t: (v) => `Heal ${v} health a second` },
  dash: { n: 'Quick feet', v: 0.03, cap: 0.5, icon: 's_dash', t: (v) => `Dash again ${pct(v)} sooner` },
  mag: { n: 'Long arms', v: 0.12, cap: 2.5, icon: 's_mag', t: (v) => `+${pct(v)} pickup range` },
  miles: { n: 'Frequent flyer', v: 0.04, cap: 0.6, icon: 's_miles', t: (v) => `+${pct(v)} air miles` },
  kg: { n: 'Strong back', v: 0.6, cap: 30, icon: 's_kg', t: (v) => `Carry ${v} kg more` },
  leech: { n: 'Bite back', v: 0.02, cap: 0.25, icon: 's_leech', t: (v) => `+${pct(v)} chance a kill heals you` },
  drops: { n: 'Light fingers', v: 0.08, cap: 1, icon: 's_drops', t: (v) => `+${pct(v)} power-up drops` },
};
export const TUNE = {
  dmg: { n: 'damage', v: 0.09, cap: 3, icon: 's_dmg', t: (v) => `+${pct(v)} damage` },
  rate: { n: 'speed', v: 0.06, cap: 1.2, icon: 's_rate', t: (v) => `Works ${pct(v)} faster` },
  size: { n: 'size', v: 0.05, cap: 1, icon: 's_size', t: (v) => `+${pct(v)} size` },
  crit: { n: 'critical hits', v: 0.03, cap: 0.6, icon: 's_crit', t: (v) => `+${pct(v)} critical hits` },
  n: { n: 'extra', whole: 1, rare: 2, v: 1, cap: 4, icon: 's_n', t: (v) => `+${v} of everything it fires` },
  pierce: { n: 'pierce', whole: 1, rare: 1, v: 1, cap: 4, icon: 's_pierce', t: (v) => `Goes through ${v} more` },
  bounce: { n: 'bounce', whole: 1, rare: 1, v: 1, cap: 4, icon: 's_bounce', t: (v) => `+${v} bounce` },
};
const pct = (v) => Math.round(v * 1000) / 10 + '%', ALL = ['dmg', 'rate', 'size', 'crit', 'n'], SHOTS = [...ALL, 'pierce', 'bounce'];
export const tunesOf = (w) => ({ marbles: SHOTS, needles: SHOTS, bowling: SHOTS, toaster: SHOTS, boomerang: ALL, clock: ['rate'], globe: ['dmg', 'rate', 'size', 'crit']})[w] || ALL;
// The alarm clock only gets this one, in small steps, and nothing else in the game speeds it up: it must never freeze everything all the time.
const RING = { ...TUNE.rate, v: 0.03, cap: 0.3, t: (v) => `Rings ${pct(v)} more often` };
export const tuneOf = (w, u) => (w === 'clock' && u === 'rate' ? RING : TUNE[u]);
// what can be special about a weapon. A clock does no damage, so all it can be is lighter
export const affixesOf = (w) => (w === 'clock' ? ['feather'] : Object.keys(AFFIX));

// Souvenirs do something a stat can't. They weigh nothing and stack up to max.
export const PASSIVES = {
  bogof: { n: 'Two-for-One Voucher', d: '+1 of everything you fire', rare: 2, max: 3, f: (s) => (s.proj += 1) },
  teeth: { n: 'Plastic Fangs', d: 'Kills can heal you', max: 4, f: (s) => (s.leech += 0.05) },
  battery: { n: 'Dodgy Battery', d: 'The dead can explode', max: 4, f: (s) => (s.boom += 0.1) },
  chilli: { n: 'Ghost Chilli', d: 'Any hit can start a fire', max: 4, f: (s) => (s.burn += 0.1) },
  bands: { n: 'Rubber Bands', d: '+1 bounce, +1 pierce', max: 3, f: (s) => { s.bounce++; s.pierce++; } },
  trolley: { n: 'Folding Trolley', d: 'Carry 7 kg more', rare: 1, max: 4, f: (s) => (s.kg += 7) },
  insurance: { n: 'Travel Insurance', d: 'Come back from the dead, once', rare: 2, max: 2, f: (s) => (s.revive += 1) },
  ...DASH_ITEMS,
};

// Power-ups: grab and go.
export const POWERS = {
  coffee: { n: 'Quadruple Espresso', t: 8, c: '#ff9a4d', d: 'Everything fires twice as fast' },
  cart: { n: 'Runaway Trolley', t: 6, c: '#8fe36b', d: 'You cannot be hurt. Run them over' },
  triple: { n: 'Group Booking', t: 8, c: '#5fc0ff', d: 'Two more of every shot' },
  giant: { n: 'Extra Legroom', t: 8, c: '#ff7bc0', d: 'Huge. Stomp on them' },
  stop: { n: 'Flight Delayed', t: 4.5, c: '#b7a4ff', d: 'Time stops for everyone else' },
  gold: { n: 'First Class Upgrade', t: 10, c: '#ffd34d', d: 'Three times the air miles' },
  alarm: { n: 'Fire Alarm', t: 0, c: '#ff5a4d', d: 'Evacuate everybody' },
  hoover: { n: 'Lost and Found', t: 0, c: '#6ff0d8', d: 'All air miles fly to you' },
  sandwich: { n: 'First Aid Kit', t: 0, c: '#5fe08a', d: '+30 health' },
};

export const ENEMIES = {
  duffel: { n: 'a duffel bag', hp: 14, sp: 132, r: 20, d: 10, coin: 1 },
  pack: { n: 'a school backpack', hp: 6, sp: 212, r: 14, d: 7, coin: 1 },
  roller: { n: 'a wheelie case', hp: 27, sp: 100, r: 21, d: 14, coin: 2 },
  brief: { n: 'a briefcase', hp: 20, sp: 105, r: 19, d: 9, coin: 2 },
  vanity: { n: 'a vanity case', hp: 34, sp: 118, r: 23, d: 12, coin: 2 },
  cube: { n: 'a packing cube', hp: 6, sp: 200, r: 11, d: 6, coin: 0 },
  crate: { n: 'something marked FRAGILE', hp: 24, sp: 160, r: 22, d: 10, coin: 2 },
  shell: { n: 'a hard-shell suitcase', hp: 80, sp: 78, r: 29, d: 16, coin: 4 },
  pet: { n: 'a pet carrier', hp: 20, sp: 0, r: 20, d: 12, coin: 2 },
  stuffed: { n: 'an overstuffed holdall', hp: 58, sp: 74, r: 28, d: 15, coin: 3 },
  leaky: { n: 'a leaky toiletry bag', hp: 26, sp: 130, r: 18, d: 8, coin: 2 },
  guide: { n: 'a tour guide', hp: 62, sp: 96, r: 22, d: 10, coin: 5 },
  golden: { n: 'a golden suitcase', hp: 130, sp: 285, r: 22, d: 0, coin: 40 },
  case: { n: 'a suitcase', hp: 16, sp: 0, r: 22, d: 0, coin: 3 },
  // Bosses. hp is only how tough one is next to the others: MODES says how much health each flight's boss has. no: events that would clash with it
  carousel: { n: 'The Carousel', hp: 1, sp: 70, r: 92, d: 20, coin: 60, boss: 'It never stops going round' },
  cone: { n: 'Wet Floor', hp: 1, sp: 92, r: 62, d: 16, coin: 60, boss: 'Caution. It means it' },
  vending: { n: 'The Vending Machine', hp: 1, sp: 42, r: 80, d: 18, coin: 60, boss: 'Exact change only. No refunds' },
  trunk: { n: 'Oversized Item', hp: 0.9, sp: 74, r: 84, d: 19, coin: 90, boss: 'Please collect from the special desk' },
  tug: { n: 'The Baggage Tug', hp: 0.9, sp: 60, r: 70, d: 19, coin: 90, boss: 'Mind your backs' },
  set1: { n: 'The Matching Set', hp: 1.05, sp: 112, r: 54, d: 18, coin: 45, boss: 'Sold as a pair' },
  set2: { n: 'The Matching Set', hp: 1.05, sp: 112, r: 54, d: 18, coin: 45, boss: 'Sold as a pair', second: 1 },
  tester: { n: 'The Tester', hp: 1, sp: 66, r: 68, d: 20, coin: 100, boss: 'Would you like to try our new fragrance?' },
  snow: { n: 'Do Not Shake', hp: 1, sp: 56, r: 80, d: 20, coin: 100, boss: 'Somebody shook it', no: ['turbulence'] },
  claw: { n: 'The Claw Machine', hp: 1, sp: 46, r: 84, d: 20, coin: 100, boss: 'Everyone gets a prize', no: ['turbulence'] },
  teddy: { n: 'Unclaimed Teddy', hp: 1, sp: 78, r: 78, d: 22, coin: 60, boss: 'He waited eleven years for you' },
  piano: { n: 'The Grand Piano', hp: 0.8, sp: 30, r: 88, d: 22, coin: 120, boss: 'It said handle with care', no: ['plane'] },
  cleaner: { n: 'The Night Cleaner', hp: 0.9, sp: 58, r: 80, d: 22, coin: 120, boss: 'Please lift your feet', no: ['turbulence'] },
  board: { n: 'The Departures Board', hp: 0.85, sp: 26, r: 92, d: 24, coin: 140, boss: 'Everything is delayed' },
  tower: { n: 'Air Traffic Control', hp: 1.05, sp: 28, r: 74, d: 24, coin: 140, boss: 'You are not cleared to leave', no: ['plane', 'blackout'] },
  customs: { n: 'Customs', hp: 1.15, sp: 64, r: 88, d: 24, coin: 150, boss: 'Anything to declare?' },
};
// Every flight is a few waves of bags and then a boss. Each part of the airport has three, in a new order every run; Customs is always the last.
export const FLIGHTS = 15;
export const ZONES = ['Arrivals', 'Baggage Hall', 'Duty Free', 'Lost Property', 'Departures'];
export const BOSSES = [['carousel', 'cone', 'vending'], ['trunk', 'tug', 'set1'], ['tester', 'snow', 'claw'], ['teddy', 'piano', 'cleaner'], ['board', 'tower', 'customs']];
// The bags that come at you: the first flight each kind turns up on, how common it is then, and how common it is by the last flight.
// The last wave before a boss is drawn from the next flight's list, so new kinds always turn up a little early.
const MOBS = { duffel: [1, 7, 2], pack: [1, 4, 5], roller: [2, 2, 4], pet: [3, 2, 3], stuffed: [4, 0.9, 2.2], brief: [5, 1, 3], vanity: [5, 1.5, 3], leaky: [6, 1.2, 2], crate: [6, 1.5, 2], guide: [7, 0.6, 1], shell: [8, 1.5, 3] };
export function mobsOn(r) { r = Math.min(r, FLIGHTS); const o = {}; for (const k in MOBS) { const [a, b, c] = MOBS[k]; if (r >= a) o[k] = b + ((c - b) * (r - a)) / (FLIGHTS - a); } return o; }
// Two ways to play the same game. A list of two goes evenly from the first flight to the last; a longer list has one entry per flight.
//   waves: how many before the boss      wave: seconds each one lasts      spawn: how fast they arrive      cap: most on screen at once     tough: how much health they have
//   boss: boss health      guards and guardCap: how fast bags arrive, and the most at once, while you fight the boss
//   ev: seconds between disasters, from flight evFrom       events: the first flight each one can happen in
//   gold: seconds between golden suitcases      pair: how often two come at once      early: how many flights ahead of time each kind of bag turns up
//   first: suitcases to smash at the start      cases: seconds between the ones after that       power: how often power-ups drop
//   bite, bossBite and speed: how hard bags hit, how that changes once the boss is here, and how fast they are       elite: first flight with giant bags
//   luck: how fancy the things you are offered are       miles: air miles per level, lower is faster      picks: free level-ups at the start
export const MODES = {
  regular: {
    n: 'Regular shift', d: 'Busy from the start, and it builds', waves: 3, wave: [38, 46], spawn: [0.95, 1.7], cap: [50, 235], guards: [2, 3.2], guardCap: [30, 110], tough: [1, 1.4, 1.9, 2.4, 3, 3.7, 4.6, 5.7, 7.2, 9.4, 12.4, 16.5, 22, 29, 38], boss: [1050, 2300, 4000, 6100, 8800, 12000, 16500, 21500, 27000, 34500, 43000, 53500, 66000, 81000, 99000],
    ev: [14, 10], evFrom: 1, events: { belts: 1, turbulence: 1, blackout: 2, rain: 3, plane: 4, stampede: 3 }, gold: 25, pair: 0, early: 0, cases: 9, first: 4, luck: [0, 0], bite: [1.1, 1.05], bossBite: [0.38, 0.68], speed: 1.1, power: 0.55, elite: 2, miles: 2.5, picks: 2,
  },
  mayhem: {
    n: 'Mayhem', d: 'Everything at once, right away', waves: 3, wave: [38, 46], spawn: [1.4, 2.2], cap: [75, 290], guards: [2.8, 3.8], guardCap: [45, 130], tough: [0.8, 1.25, 1.85, 2.5, 3.3, 4.4, 5.9, 7.9, 10.5, 14, 18.5, 24.5, 32, 42, 54], boss: [1500, 3000, 5000, 7600, 11000, 15500, 22500, 30500, 40000, 52000, 67000, 85000, 108000, 135000, 168000],
    ev: [9, 7], evFrom: 1, events: { belts: 1, turbulence: 1, blackout: 1, rain: 1, plane: 2, stampede: 1 }, gold: 16, pair: 0.3, early: 3, cases: 6, first: 6, luck: [0.5, 0.5], bite: [0.85, 0.98, 1.1, 1.2, 1.28, 1.34, 1.39, 1.43, 1.46, 1.49, 1.51, 1.53, 1.55, 1.57, 1.6], bossBite: [0.45, 0.85], speed: 1.2, power: 0.8, elite: 1, miles: 2.5, picks: 4,
  },
};
export const EVENTS = {
  turbulence: { n: 'Turbulence', d: 'Please return to your seats' },
  blackout: { n: 'Power cut', d: 'Follow the glow' },
  belts: { n: 'Belt malfunction', d: 'The belts are running very fast' },
  plane: { n: 'Runway now open', d: 'Get off the yellow line. Now' },
  golden: { n: 'Unattended golden suitcase', d: 'Catch it before it gets away' },
  stampede: { n: 'Priority boarding', d: 'Here they all come' },
  rain: { n: 'Overhead lockers have opened', d: 'Watch for falling bags' },
};
export const COMBO_TIERS = [[15, 'Delayed'], [40, 'Diverted'], [80, 'Overbooked'], [140, 'Cancelled'], [220, 'Mayday']];
