// Everything you can find, and everything that wants to eat you.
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
  ducks: { n: 'Rubber Ducks', kg: 1.5, cd: 0.8, dmg: 24, d: 'They waddle at the enemy, then explode.' },
  bowling: { n: 'Bowling Ball', kg: 7, cd: 1.5, dmg: 42, d: 'Rolls straight through a crowd.' },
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
  clock: { n: 'Alarm Clock', kg: 1.5, cd: 5.5, dmg: 30, d: 'Rings so loudly that everything stops.' },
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
  breakfast: { w: ['clock', 'toaster'], n: 'Breakfast Time', d: 'Double toast, and the alarm fires more' },
  livewire: { w: ['boomerang', 'adapter'], n: 'Live Wire', d: 'Boomerangs throw sparks as they fly' },
  donotopen: { w: ['vacuum', 'package'], n: 'Do Not Open', d: 'Black holes end with three surprises' },
};

// Souvenirs weigh nothing and stack, five of each unless max says otherwise.
export const PASSIVES = {
  shoes: { n: 'Running Shoes', d: '+10% speed', f: (s) => (s.speed += 0.1) },
  espresso: { n: 'Espresso Pot', d: '+14% attack speed', f: (s) => (s.rate += 0.14) },
  protein: { n: 'Protein Powder', d: '+16% damage', f: (s) => (s.dmg += 0.16) },
  glass: { n: 'Magnifying Glass', d: '+16% size of everything', f: (s) => (s.size += 0.16) },
  bogof: { n: 'Two-for-One Voucher', d: '+1 of everything you fire', rare: 2, max: 4, f: (s) => (s.proj += 1) },
  dice: { n: 'Lucky Dice', d: '+10% critical hits', f: (s) => (s.crit += 0.1) },
  shades: { n: 'Sunglasses', d: 'Critical hits do +60% more', f: (s) => (s.critD += 0.6) },
  magnet: { n: 'Fridge Magnet', d: '+60% pickup range', f: (s) => (s.mag += 0.6) },
  pillow: { n: 'Neck Pillow', d: '+25 health', f: (s) => (s.hp += 25) },
  teeth: { n: 'Plastic Fangs', d: 'Kills can heal you', f: (s) => (s.leech += 0.05) },
  battery: { n: 'Dodgy Battery', d: 'The dead can explode', f: (s) => (s.boom += 0.12) },
  chilli: { n: 'Ghost Chilli', d: 'Any hit can start a fire', f: (s) => (s.burn += 0.12) },
  bands: { n: 'Rubber Bands', d: '+1 bounce, +1 pierce', f: (s) => { s.bounce++; s.pierce++; } },
  allowance: { n: 'Extra Allowance', d: 'Carry 3 kg more', max: 99, f: (s) => (s.kg += 3) },
  trolley: { n: 'Folding Trolley', d: 'Carry 7 kg more', rare: 1, f: (s) => (s.kg += 7) },
  coat: { n: 'Big Winter Coat', d: 'Take 14% less damage', f: (s) => (s.armor = 1 - (1 - s.armor) * 0.86) },
  banana: { n: 'Banana', d: 'Dashing drops a peel. They slip.', f: (s) => (s.peel += 1) },
  purse: { n: 'Frequent Flyer Card', d: '+20% air miles', f: (s) => (s.miles += 0.2) },
  clover: { n: 'Pressed Clover', d: 'Better loot', rare: 1, f: (s) => (s.luck += 0.35) },
  meal: { n: 'Airport Meal', d: '+50 health, right now', max: 0, f: () => {} },
  insurance: { n: 'Travel Insurance', d: 'Come back from the dead, once', rare: 2, max: 2, f: (s) => (s.revive += 1) },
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
  hoover: { n: 'Lost and Found', t: 0, c: '#6ff0d8', d: 'All loot flies to you' },
  sandwich: { n: 'Airport Sandwich', t: 0, c: '#ffe9b0', d: '+35 health. Cost you nothing' },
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
  golden: { n: 'a golden suitcase', hp: 130, sp: 285, r: 22, d: 0, coin: 40 },
  case: { n: 'a suitcase', hp: 16, sp: 0, r: 22, d: 0, coin: 3 },
  carousel: { n: 'The Carousel', hp: 17000, sp: 70, r: 92, d: 20, coin: 60, boss: 'It never stops going round' },
  trunk: { n: 'Oversized Item', hp: 90000, sp: 74, r: 84, d: 24, coin: 90, boss: 'Please collect from the special desk' },
  customs: { n: 'Customs', hp: 330000, sp: 64, r: 88, d: 24, coin: 150, boss: 'Anything to declare?' },
};
export const WAVES = [
  { duffel: 10, pack: 3 }, { duffel: 8, pack: 5, roller: 3, brief: 1 }, { duffel: 5, pack: 4 },
  { duffel: 6, pack: 5, roller: 4, brief: 3, crate: 2 }, { duffel: 5, pack: 5, vanity: 4, brief: 3, crate: 3, shell: 1 }, { pack: 5, roller: 3, crate: 1 },
  { duffel: 4, pack: 6, roller: 4, vanity: 4, brief: 3, shell: 3, crate: 3 }, { pack: 7, roller: 5, vanity: 4, brief: 5, shell: 5, crate: 4 }, { pack: 6, brief: 2, roller: 2 },
];
// Two ways to play the same game. Every list has one entry per flight.
//   spawn: how fast bags arrive      cap: most on screen at once     tough: how much health they have    boss: boss health
//   ev: seconds between disasters    cases: seconds between suitcases to smash       power: how often power-ups drop
//   bite and speed: how hard bags hit and how fast they are
//   luck: how fancy the things you find are
//   miles: air miles per level, lower is faster      picks: free level-ups at the start
export const MODES = {
  regular: {
    n: 'Regular shift', d: 'Starts quiet, builds up', spawn: [0.5, 0.56, 0.65, 0.72, 0.8, 0.85, 0.95, 1.05, 1], cap: [28, 42, 60, 80, 105, 120, 150, 190, 180], tough: [1, 1.7, 2.6, 5.5, 13, 14, 38, 85, 65], boss: [0.42, 0.5, 0.75],
    ev: [0, 24, 0, 21, 19, 0, 16, 14, 0], events: { golden: 2, belts: 2, turbulence: 4, blackout: 4, stampede: 5, rain: 5, plane: 7 }, cases: 21, first: 1, luck: [-2, -1.6, -1, -0.6, -0.3, 0, 0, 0, 0], bite: 1, speed: 1, power: 0.5, elite: 3, miles: 1.2, picks: 0,
  },
  mayhem: {
    n: 'Mayhem', d: 'Everything at once, right away', spawn: [2.3, 2, 1.6, 1.7, 1.5, 1.4, 1.3, 1.25, 1.3], cap: [110, 125, 140, 160, 180, 200, 220, 250, 250], tough: [2.3, 6.5, 7, 42, 120, 75, 560, 1700, 600], boss: [2.8, 3.1, 3],
    ev: [8, 8, 0, 8, 8, 0, 7, 7, 0], events: { golden: 1, belts: 1, turbulence: 1, blackout: 1, rain: 1, plane: 1, stampede: 2 }, cases: 8, first: 4, luck: [0, 0, 0, 0, 0, 0, 0, 0, 0], bite: 2, speed: 1.14, power: 1.3, elite: 1, miles: 1.5, picks: 2,
  },
};
export const ZONES = ['Arrivals', 'Baggage Hall', 'Lost Property'];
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
