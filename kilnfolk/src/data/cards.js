// The six glazes, and every card a creature can know.
export const TYPES = {
  ember: { n: 'Ember', col: '#cf5230', ink: '#7c2413', beats: 'moss' },
  moss: { n: 'Moss', col: '#5f8f3e', ink: '#2f5219', beats: 'brine' },
  brine: { n: 'Brine', col: '#2f78b8', ink: '#143f6b', beats: 'ember' },
  gale: { n: 'Gale', col: '#3fa79a', ink: '#17554d', beats: 'dusk' },
  dusk: { n: 'Dusk', col: '#6d55a3', ink: '#362457', beats: 'slate' },
  slate: { n: 'Slate', col: '#8a7a68', ink: '#463b30', beats: 'gale' },
  plain: { n: 'Plain', col: '#b98a5e', ink: '#5e3f22', beats: null },
};
export const matchup = (atk, def) => TYPES[atk].beats === def ? 1.5 : TYPES[def].beats === atk ? 0.67 : 1;

// hit/guard/heal grow with level. scorch burns each turn, chip = takes more, damp = deals less, hone = hits harder.
export const CARDS = {
  bump: { n: 'Bump', t: 'plain', c: 1, hit: 6 },
  brace: { n: 'Brace', t: 'plain', c: 1, guard: 6 },
  steady: { n: 'Steady On', t: 'plain', c: 1, guard: 4, draw: 1 },
  tilt: { n: 'Full Tilt', t: 'plain', c: 2, hit: 13 },
  polish: { n: 'Polish', t: 'plain', c: 1, hone: 2 },
  patch: { n: 'Patch Up', t: 'plain', c: 2, heal: 10 },
  pennies: { n: 'Loose Change', t: 'plain', c: 1, hit: 2, times: 4 },

  spit: { n: 'Hot Spit', t: 'ember', c: 1, hit: 5, scorch: 2 },
  stoke: { n: 'Stoke', t: 'ember', c: 0, heat: 1 },
  boil: { n: 'Boil Over', t: 'ember', c: 2, hit: 10, scorch: 3 },
  firing: { n: 'Full Firing', t: 'ember', c: 3, hit: 21, scorch: 3 },

  slosh: { n: 'Slosh', t: 'brine', c: 1, hit: 5, damp: 1 },
  rinse: { n: 'Rinse', t: 'brine', c: 1, guard: 5, heal: 2 },
  pour: { n: 'Long Pour', t: 'brine', c: 2, hit: 5, times: 3 },
  main: { n: 'Burst Main', t: 'brine', c: 3, hit: 20, damp: 2 },

  prick: { n: 'Prickle', t: 'moss', c: 1, hit: 3.5, times: 2 },
  mulch: { n: 'Mulch', t: 'moss', c: 1, heal: 4, guard: 3 },
  tangle: { n: 'Tangle', t: 'moss', c: 2, hit: 10, damp: 2 },
  overgrow: { n: 'Overgrow', t: 'moss', c: 3, hit: 17, drain: 1 },

  flick: { n: 'Flick', t: 'gale', c: 0, hit: 3 },
  draught: { n: 'Draught', t: 'gale', c: 1, draw: 2, guard: 2 },
  whistle: { n: 'Shrill Note', t: 'gale', c: 1, hit: 5, chip: 1 },
  squall: { n: 'Squall', t: 'gale', c: 2, hit: 3.5, times: 4 },

  digin: { n: 'Dig In', t: 'slate', c: 1, guard: 8 },
  grit: { n: 'Grit', t: 'slate', c: 1, hit: 4, guard: 4 },
  slab: { n: 'Drop Slab', t: 'slate', c: 2, hit: 14 },
  keystone: { n: 'Keystone', t: 'slate', c: 2, guard: 12, hone: 1 },
  subside: { n: 'Subside', t: 'slate', c: 3, hit: 20, chip: 2 },

  blot: { n: 'Blot', t: 'dusk', c: 1, hit: 4, chip: 2 },
  snuff: { n: 'Snuff', t: 'dusk', c: 1, hit: 4, damp: 2 },
  sip: { n: 'Night Sip', t: 'dusk', c: 2, hit: 9, drain: 1 },
  lights: { n: 'Lights Out', t: 'dusk', c: 3, hit: 19, chip: 1, damp: 1 },

  noon: { n: 'High Noon', t: 'ember', c: 3, hit: 18, scorch: 6 },
  downpour: { n: 'Downpour', t: 'brine', c: 3, hit: 6.5, times: 4 },
  veer: { n: 'Veer', t: 'gale', c: 2, hit: 10, draw: 2 },
  rime: { n: 'First Frost', t: 'dusk', c: 2, hit: 8, guard: 8, damp: 1 },
  seam: { n: 'Golden Seam', t: 'plain', c: 2, heal: 11, guard: 8 },
  allsorts: { n: 'All Sorts', t: 'plain', c: 3, hit: 8, times: 3 },
};
