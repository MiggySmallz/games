// Everything that can sit in a bag, except banned produce (see makeProduct in core.js).
// price: what a shop charges. sell: what the grocer pays, in clean money. rank: when shops start stocking it.
import { CROPS } from './plants.js';

export const ITEMS = {
  hoe: { name: 'Hoe', kind: 'tool', text: 'Turns grass into soil on your land.' },
  can: { name: 'Watering can', kind: 'tool', text: 'Water your plants every day it doesn\'t rain.' },

  // Ingredients for the mixing barrel
  sherbet: { name: 'Sherbet', kind: 'ingredient', price: 4, rank: 0, text: 'Fizzes at the slightest insult.' },
  custard: { name: 'Custard powder', kind: 'ingredient', price: 3, rank: 0, text: 'Use before it uses you.' },
  mustard: { name: 'Hot mustard', kind: 'ingredient', price: 4, rank: 0, text: 'The label just says "no".' },
  humbugs: { name: 'Humbugs', kind: 'ingredient', price: 5, rank: 1, text: 'Stripy, minty, older than the shop.' },
  icecream: { name: 'Ice cream', kind: 'ingredient', price: 6, rank: 1, text: 'Somehow never melts. Don\'t ask.' },
  chips: { name: 'Bag of chips', kind: 'ingredient', price: 5, rank: 0, throws: true, text: 'Mix it in, or throw it: gulls will mob the nearest warden.' },
  chillipowder: { name: 'Chilli powder', kind: 'ingredient', price: 7, rank: 2, text: 'Seized twice at the border.' },
  cuttleink: { name: 'Cuttlefish ink', kind: 'ingredient', price: 8, rank: 2, text: 'The cuttlefish was glad to be rid of it.' },
  seafoam: { name: 'Bottled sea foam', kind: 'ingredient', price: 10, rank: 3, text: 'Mostly nothing, but it lifts the spirits.' },
  yeast: { name: 'Angry yeast', kind: 'ingredient', price: 11, rank: 3, text: 'It has risen. It will rise again.' },
  prunes: { name: 'Prunes', kind: 'ingredient', price: 9, rank: 3, text: 'They work in reverse.' },
  kazoo: { name: 'Ground kazoo', kind: 'ingredient', price: 13, rank: 4, text: 'Somebody had to stop it.' },
  glowworm: { name: 'Glow-worm jelly', kind: 'ingredient', price: 15, rank: 4, text: 'No worms were bothered.' },
  rosewater: { name: 'Rosewater', kind: 'ingredient', price: 14, rank: 5, text: 'Smells like someone\'s nan in love.' },
  thimble: { name: 'Thimble shavings', kind: 'ingredient', price: 18, rank: 5, text: 'Small things, finely chopped.' },
  stardust: { name: 'Stardust', kind: 'ingredient', price: 28, rank: 6, text: 'Swept up behind the observatory.' },

  // Wrapping, growing and gadgets
  jar: { name: 'Jam jar', kind: 'material', price: 2, rank: 0, text: 'Makes produce worth more, and a little harder to spot.' },
  piecase: { name: 'Pie case', kind: 'material', price: 7, rank: 2, text: 'Nobody searches a pie. Almost nobody.' },
  compost: { name: 'Compost', kind: 'fertiliser', price: 4, rank: 0, boost: 1, text: 'Spread on soil for better produce.' },
  guano: { name: 'Gull guano', kind: 'fertiliser', price: 14, rank: 3, boost: 2, text: 'Premium. Plentiful. Pungent.' },
  sandwich: { name: 'Crab sandwich', kind: 'food', price: 12, rank: 0, energy: 45, text: 'Restores energy.' },
  tea: { name: 'Flask of tea', kind: 'food', price: 6, rank: 0, energy: 20, text: 'Restores a little energy.' },
  rock: { name: 'Stick of rock', kind: 'food', price: 20, rank: 2, energy: 25, speed: 60, text: 'Pure sugar. You move faster for an hour.' },

  // Things to put down on your land or indoors
  barrel: { name: 'Mixing barrel', kind: 'placeable', places: 'barrel', price: 60, rank: 0, text: 'Mixes one ingredient into a batch of banned produce.' },
  bench: { name: 'Packing bench', kind: 'placeable', places: 'bench', price: 40, rank: 0, text: 'Pack produce into jars or pies.' },
  chest: { name: 'Chest', kind: 'placeable', places: 'chest', price: 30, rank: 0, text: 'Holds 24 stacks. Raids check these first, unless they are in the cellar.' },
  sprinkler: { name: 'Sprinkler', kind: 'placeable', places: 'sprinkler', price: 120, rank: 2, text: 'Waters the 8 tiles around it every morning.' },
  bigsprinkler: { name: 'Lawn drencher', kind: 'placeable', places: 'bigsprinkler', price: 600, rank: 5, text: 'Waters 24 tiles around it every morning.' },
  hedge: { name: 'Potted hedge', kind: 'placeable', places: 'hedge', price: 15, rank: 0, text: 'Blocks a warden\'s view of whatever is behind it.' },
  lamp: { name: 'Garden lamp', kind: 'placeable', places: 'lamp', price: 25, rank: 1, text: 'A little light. Plants don\'t mind.' },
  scarewarden: { name: 'Scarewarden', kind: 'placeable', places: 'scarewarden', price: 220, rank: 4, text: 'A dummy inspector. Real wardens see it and assume the farm is covered.' },

  // Found on the beach and in the woods
  shell: { name: 'Seashell', kind: 'forage', sell: 6, text: 'You can hear the council meeting in it.' },
  driftwood: { name: 'Driftwood', kind: 'forage', sell: 9, text: 'Shaped like a disappointed man.' },
  mushroom: { name: 'Mushroom', kind: 'forage', sell: 12, energy: 10, text: 'An ordinary mushroom. Honestly.' },
  seaglass: { name: 'Sea glass', kind: 'forage', sell: 20, text: 'Pretty, and once a bottle of something illegal.' },
};
const legal = { potato: [8, 14], cabbage: [16, 38], strawberry: [30, 22], tomato: [26, 18], sunflower: [10, 24], sweetcorn: [28, 26], pumpkin: [36, 92], leek: [10, 20], kale: [18, 20] };
for (const [id, [price, sell]] of Object.entries(legal)) {
  ITEMS[id] = { name: CROPS[id].name, kind: 'crop', sell, energy: 8, text: 'Perfectly legal. Sell it at the grocer\'s or on your stand.' };
  ITEMS['seed_' + id] = { name: CROPS[id].name + ' seeds', kind: 'seed', plants: id, price, rank: 0, text: '' };
}
const bannedSeeds = { giggleroot: 6, wobblewort: 10, yellcorn: 26, blushberry: 38, moonmelon: 48, ghostchard: 85, bubblekelp: 120, cometcress: 130 };
for (const [id, price] of Object.entries(bannedSeeds)) ITEMS['seed_' + id] = { name: CROPS[id].name + ' seeds', kind: 'seed', plants: id, banned: true, price, rank: CROPS[id].rank, text: CROPS[id].text };
for (const it of Object.values(ITEMS)) if (it.kind === 'seed') {
  const c = CROPS[it.plants];
  it.text = `${it.text ? it.text + ' ' : ''}Ready in ${c.days} days${c.regrow ? `, then every ${c.regrow}` : ''}. Grows in ${c.seasons.length === 4 ? 'any season' : c.seasons.join(' and ')}.${c.tall ? ' Tall enough to hide things behind.' : ''}`;
}

// A shop can set from: 'cash' or 'bank' to take only that. Auntie Barnacle takes either, so losing your cash never strands you.
export const SHOPS = {
  grocer: { name: 'Hobb\'s General Store', keeper: 'hobb', buys: ['crop', 'forage'], opens: 480, closes: 1140, stock: [...Object.keys(legal).map((k) => 'seed_' + k), 'compost', 'tea', 'sandwich', 'rock', 'jar', 'piecase'] },
  sweets: { name: 'Tansy\'s Pantry', keeper: 'tansy', opens: 540, closes: 1200, stock: ['sherbet', 'custard', 'mustard', 'chips', 'humbugs', 'icecream', 'chillipowder', 'cuttleink', 'seafoam', 'yeast', 'prunes', 'kazoo', 'glowworm', 'rosewater', 'thimble', 'stardust'] },
  hardware: { name: 'Fergus Fixings', keeper: 'fergus', opens: 480, closes: 1080, stock: ['hedge', 'barrel', 'bench', 'chest', 'lamp', 'sprinkler', 'scarewarden', 'bigsprinkler', 'guano'] },
  smuggler: { name: 'Auntie Barnacle', keeper: 'barnacle', opens: 1140, closes: 1560, stock: Object.keys(bannedSeeds).map((k) => 'seed_' + k) }, // on the jetty after 19:00
};
