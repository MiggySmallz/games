// What grows, what it does to people, and how mixing changes it.

// mult: how much of the plant's base price this effect adds. look: what you see happen to the customer.
export const EFFECTS = {
  dozy:      { name: 'Dozy', mult: 0.04, color: '#8f8fc4', look: 'Yawns and drifts off mid-step.' },
  dizzy:     { name: 'Dizzy', mult: 0.08, color: '#b9d26a', look: 'Walks in wobbly lines with stars overhead.' },
  loud:      { name: 'Very Loud', mult: 0.10, color: '#ff8a3c', look: 'SPEAKS LIKE THIS.' },
  giggles:   { name: 'Giggles', mult: 0.12, color: '#ffd84a', look: 'Cannot stop laughing.' },
  chilly:    { name: 'Chilly', mult: 0.14, color: '#9fe3f5', look: 'Turns blue and grows icicles.' },
  stripy:    { name: 'Stripy', mult: 0.16, color: '#f2f2f2', look: 'Comes out in stripes.' },
  jelly:     { name: 'Jelly Legs', mult: 0.18, color: '#7ee08a', look: 'Wobbles from the waist down.' },
  bubbly:    { name: 'Bubbly', mult: 0.20, color: '#8fd0ff', look: 'Bubbles come out of both ears.' },
  backwards: { name: 'Backwards', mult: 0.20, color: '#c08a5a', look: 'Walks everywhere in reverse.' },
  moustache: { name: 'Instant Moustache', mult: 0.22, color: '#7a4b2a', look: 'Grows a magnificent moustache.' },
  lovestruck:{ name: 'Lovestruck', mult: 0.24, color: '#ff7fa8', look: 'Falls in love with nearby lamp posts.' },
  honking:   { name: 'Honking', mult: 0.26, color: '#ffe9b0', look: 'Can only talk like a goose.' },
  gulls:     { name: 'Gull Magnet', mult: 0.28, color: '#dfe6ea', look: 'Seagulls follow them around.' },
  glowing:   { name: 'Glowing', mult: 0.30, color: '#c6ff5e', look: 'Lights up like a lamp.' },
  musical:   { name: 'Musical', mult: 0.30, color: '#c79bff', look: 'Every step plays a note.' },
  sparkly:   { name: 'Sparkly', mult: 0.32, color: '#fff3a0', look: 'Leaves a trail of glitter.' },
  tiny:      { name: 'Tiny', mult: 0.32, color: '#f7a35c', look: 'Shrinks to half size.' },
  floaty:    { name: 'Floaty', mult: 0.34, color: '#b7c9ff', look: 'Hovers off the ground.' },
  bighead:   { name: 'Big Head', mult: 0.36, color: '#ffb3a0', look: 'Head swells like a balloon.' },
  zoomies:   { name: 'Zoomies', mult: 0.38, color: '#ff5a4d', look: 'Runs everywhere, for no reason.' },
  hotbreath: { name: 'Hot Breath', mult: 0.40, color: '#ff6a2a', look: 'Burps little flames.' },
  rainbow:   { name: 'Rainbow', mult: 0.44, color: '#ff9ae0', look: 'Cycles through every colour.' },
  seethrough:{ name: 'See-Through', mult: 0.48, color: '#cfe8e8', look: 'Fades like a ghost.' },
  golden:    { name: 'Golden', mult: 0.60, color: '#ffc62e', look: 'Turns to solid gold, briefly.' },
};
export const MAX_FX = 6;

export const QUALITY = [
  { name: 'Scruffy', mult: 0.75, color: '#a9a38f' }, { name: 'Decent', mult: 1, color: '#e9e2cf' },
  { name: 'Lovely', mult: 1.25, color: '#7fd1e8' }, { name: 'Prize-winning', mult: 1.6, color: '#ffcf4a' },
];
// How it's wrapped. miss: chance that a warden's search overlooks each stack.
export const WRAPS = {
  loose: { name: 'Loose', mult: 1, miss: 0 },
  jar: { name: 'In a jam jar', mult: 1.12, miss: 0.25, uses: 'jar' },
  pie: { name: 'Baked in a pie', mult: 1.2, miss: 0.75, uses: 'piecase' },
};

// days: nights of growth when watered. regrow: nights until the next crop (0 = one harvest). tall: blocks a warden's view.
// Banned plants have fx (their natural effect) and value; legal ones sell for ITEMS[id].sell.
export const CROPS = {
  potato:     { name: 'Potatoes', days: 3, regrow: 0, seasons: ['spring', 'summer', 'autumn'], yield: [1, 2] },
  cabbage:    { name: 'Cabbage', days: 5, regrow: 0, seasons: ['spring', 'autumn'], yield: [1, 1] },
  strawberry: { name: 'Strawberries', days: 6, regrow: 3, seasons: ['spring', 'summer'], yield: [1, 2] },
  tomato:     { name: 'Tomatoes', days: 6, regrow: 3, seasons: ['summer'], yield: [1, 3] },
  sunflower:  { name: 'Sunflowers', days: 4, regrow: 0, seasons: ['spring', 'summer', 'autumn'], yield: [1, 1], tall: true },
  sweetcorn:  { name: 'Sweetcorn', days: 7, regrow: 4, seasons: ['summer', 'autumn'], yield: [1, 2], tall: true },
  pumpkin:    { name: 'Pumpkins', days: 8, regrow: 0, seasons: ['autumn'], yield: [1, 1] },
  leek:       { name: 'Leeks', days: 4, regrow: 0, seasons: ['autumn', 'winter'], yield: [1, 2] },
  kale:       { name: 'Kale', days: 5, regrow: 3, seasons: ['winter', 'spring'], yield: [1, 2], tall: true },

  giggleroot: { name: 'Giggleroot', banned: true, value: 16, fx: 'giggles', rank: 0, days: 2, regrow: 0, seasons: ['spring', 'summer', 'autumn', 'winter'], yield: [2, 3], color: '#ffd84a', text: 'A carrot that finds everything hilarious.' },
  wobblewort: { name: 'Wobblewort', banned: true, value: 24, fx: 'jelly', rank: 1, days: 3, regrow: 0, seasons: ['spring', 'summer', 'winter'], yield: [2, 3], color: '#7ee08a', text: 'Never quite stands still, even with no wind.' },
  yellcorn:   { name: 'Yellcorn', banned: true, value: 30, fx: 'loud', rank: 2, days: 5, regrow: 2, seasons: ['summer', 'autumn'], yield: [2, 3], tall: true, color: '#ff8a3c', text: 'All ears, and no volume control.' },
  blushberry: { name: 'Blushberry', banned: true, value: 40, fx: 'lovestruck', rank: 3, days: 5, regrow: 2, seasons: ['spring', 'autumn', 'winter'], yield: [2, 3], color: '#ff7fa8', text: 'Goes red when you look at it.' },
  moonmelon:  { name: 'Moonmelon', banned: true, value: 72, fx: 'floaty', rank: 4, days: 6, regrow: 0, seasons: ['spring', 'summer', 'autumn'], yield: [2, 3], color: '#b7c9ff', glow: true, text: 'Tie it down or it will leave.' },
  ghostchard: { name: 'Ghost Chard', banned: true, value: 90, fx: 'seethrough', rank: 5, days: 6, regrow: 3, seasons: ['autumn', 'winter'], yield: [2, 2], color: '#cfe8e8', glow: true, text: 'You are fairly sure you planted some.' },
  bubblekelp: { name: 'Bubble Kelp', banned: true, value: 120, fx: 'bubbly', rank: 6, days: 7, regrow: 3, seasons: ['summer', 'winter', 'spring'], yield: [2, 3], tall: true, color: '#8fd0ff', text: 'Seaweed that came inland to see what the fuss was about.' },
  cometcress: { name: 'Cometcress', banned: true, value: 180, fx: 'sparkly', rank: 7, days: 8, regrow: 0, seasons: ['spring', 'summer', 'autumn', 'winter'], yield: [2, 3], color: '#fff3a0', glow: true, text: 'Fell from the sky. Tastes like Tuesday.' },
};

// Mixing: first each effect listed in turns changes into another, then adds goes on, up to MAX_FX.
// So the order you mix in matters.
export const INGREDIENTS = {
  sherbet:    { adds: 'bubbly', turns: { giggles: 'honking', dozy: 'zoomies', chilly: 'sparkly' } },
  custard:    { adds: 'dozy', turns: { zoomies: 'jelly', loud: 'musical', hotbreath: 'giggles' } },
  mustard:    { adds: 'loud', turns: { dozy: 'hotbreath', lovestruck: 'moustache', bubbly: 'dizzy' } },
  humbugs:    { adds: 'stripy', turns: { rainbow: 'golden', dizzy: 'backwards', loud: 'honking' } },
  chillipowder: { adds: 'hotbreath', turns: { chilly: 'glowing', jelly: 'zoomies', stripy: 'dizzy' } },
  icecream:   { adds: 'chilly', turns: { hotbreath: 'floaty', giggles: 'bighead', bubbly: 'seethrough' } },
  cuttleink:  { adds: 'moustache', turns: { glowing: 'seethrough', sparkly: 'stripy', floaty: 'backwards' } },
  chips:      { adds: 'gulls', turns: { honking: 'loud', tiny: 'bighead', lovestruck: 'giggles' } },
  seafoam:    { adds: 'floaty', turns: { jelly: 'bubbly', bighead: 'tiny', dizzy: 'dozy' } },
  yeast:      { adds: 'bighead', turns: { tiny: 'floaty', moustache: 'gulls', bubbly: 'rainbow' } },
  prunes:     { adds: 'backwards', turns: { bighead: 'jelly', musical: 'hotbreath', floaty: 'tiny' } },
  kazoo:      { adds: 'musical', turns: { giggles: 'dizzy', gulls: 'honking', backwards: 'loud' } },
  glowworm:   { adds: 'glowing', turns: { seethrough: 'rainbow', stripy: 'sparkly', moustache: 'golden' } },
  rosewater:  { adds: 'lovestruck', turns: { honking: 'musical', backwards: 'dizzy', chilly: 'glowing' } },
  thimble:    { adds: 'tiny', turns: { gulls: 'stripy', bighead: 'moustache', seethrough: 'chilly' } },
  stardust:   { adds: 'sparkly', turns: { glowing: 'golden', loud: 'rainbow', dozy: 'seethrough' } },
};
export function mixEffects(fx, ingredient) {
  const { adds, turns } = INGREDIENTS[ingredient], out = [];
  for (const f of fx) { const t = turns[f] && !fx.includes(turns[f]) ? turns[f] : f; if (!out.includes(t)) out.push(t); }
  if (!out.includes(adds) && out.length < MAX_FX) out.push(adds);
  return out;
}
