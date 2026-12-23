// Ranks, buildings, orders by sea, and the story. All prices here are clean money from the bank unless they say cash.
export const RANKS = [
  { name: 'Nobody in Particular', xp: 0 }, { name: 'Dabbler', xp: 80 }, { name: 'Beachcomber', xp: 260 }, { name: 'Shifty Neighbour', xp: 600 },
  { name: 'Smuggler', xp: 1200 }, { name: 'Wrecker', xp: 2300 }, { name: 'Harbour Boss', xp: 4000 }, { name: 'Kingpin', xp: 6800 },
  { name: 'Queen Tide', xp: 11000 }, { name: 'Legend of Mizzle Bay', xp: 20000 },
];

// launder: loose cash it can turn into clean money per day. income: clean money it earns by itself.
export const PROPERTY = {
  stand: { name: 'Vegetable stand', start: true, launder: 200, text: 'At your gate. Stock it with legal veg, and slip some loose cash through the till.' },
  cellar: { name: 'The cellar', price: 500, rank: 1, text: 'Hidden under your kitchen: 12 planting beds that ignore the seasons, and raids never find it.' },
  chipvan: { name: 'Chip van', price: 1600, rank: 3, launder: 500, income: 40, text: 'Parked on the promenade. Nobody counts chips.' },
  boathouse: { name: 'Boathouse', price: 5000, rank: 4, text: 'Storage by the harbour, and a boat to send big orders out to sea.' },
  arcade: { name: 'Half the arcade', price: 12000, rank: 5, launder: 1500, income: 150, text: 'Big Colin wants a partner who doesn\'t ask about the claw.' },
  lighthouse: { name: 'The old lighthouse', price: 20000, rank: 6, text: 'A glasshouse at the top: 24 beds that ignore the seasons and grow better produce.' },
  hotel: { name: 'The Grand Hotel', price: 45000, rank: 7, launder: 6000, income: 600, text: 'Ninety rooms, no guests, excellent accounts.' },
};
// Bought from the same places but for you, not the town.
export const UPGRADES = {
  can2: { name: 'Copper watering can', price: 300, rank: 1, shop: 'hardware', text: 'Waters 3 tiles in a row.' },
  hoe2: { name: 'Copper hoe', price: 300, rank: 1, shop: 'hardware', text: 'Digs 3 tiles in a row.' },
  can3: { name: 'Brass watering can', price: 1800, rank: 4, needs: 'can2', shop: 'hardware', text: 'Waters a 3 by 3 square.' },
  coat: { name: 'Grey coat', price: 600, rank: 2, shop: 'hardware', text: 'Wardens take longer to notice you.' },
  boots: { name: 'Quiet boots', price: 900, rank: 3, shop: 'hardware', text: 'Sneaking is nearly as fast as walking.' },
  bike: { name: 'Gran\'s bicycle', price: 1500, rank: 3, shop: 'hardware', text: 'You move faster outdoors.' },
};

export const RAID_AT = 80; // suspicion at or above this when you go to bed brings a raid the next day

// The story, in order. need is checked by sim/quests.js. text is what to do now.
export const QUESTS = [
  { id: 'letter', title: 'Gran\'s letter', text: 'Read the letter on the kitchen table.', need: { flag: 'letter' }, xp: 5 },
  { id: 'plant', title: 'Gran\'s other garden', text: 'Dig 6 patches of soil on your land and plant the giggleroot seeds.', need: { stat: 'plantedBanned', n: 6 }, xp: 10 },
  { id: 'water', title: 'Thirsty work', text: 'Water your seeds, then go to bed when you\'re ready.', need: { stat: 'watered', n: 6 }, xp: 10 },
  { id: 'harvest', title: 'It\'s laughing at you', text: 'Harvest some giggleroot. Water it each day until it\'s ready.', need: { stat: 'harvestedBanned', n: 6 }, xp: 15 },
  { id: 'sample', title: 'A free taste', text: 'Offer a sample to Norbert, on the jetty by the harbour.', need: { stat: 'customers', n: 1 }, xp: 15 },
  { id: 'deal', title: 'Open for business', text: 'Wait for a text, accept the order, and meet them with the goods.', need: { stat: 'deals', n: 1 }, xp: 20 },
  { id: 'barnacle', title: 'Auntie Barnacle', text: 'Buy more seeds from Auntie Barnacle on the old jetty, after 19:00. Curfew starts at 21:00.', need: { flag: 'metBarnacle' }, xp: 15 },
  { id: 'mix', title: 'Something new', text: 'Buy a mixing barrel and an ingredient, and invent your first mix.', need: { stat: 'recipes', n: 1 }, xp: 25, gift: { item: 'jar', n: 10 } },
  { id: 'five', title: 'Word gets around', text: 'Win over 4 customers.', need: { stat: 'customers', n: 4 }, xp: 40 },
  { id: 'launder', title: 'Clean hands', text: 'Put £100 of loose cash through your vegetable stand.', need: { stat: 'laundered', n: 100 }, xp: 40 },
  { id: 'cellar', title: 'Under the kitchen', text: 'Buy the cellar from Desmond at the estate agent\'s.', need: { owned: 'cellar' }, xp: 60 },
  { id: 'escape', title: 'Slippery', text: 'Escape from a warden who is chasing you. Hiding spots and thrown chips help.', need: { stat: 'escapes', n: 1 }, xp: 50 },
  { id: 'pro', title: 'Fancy', text: 'Make a mix with 3 effects.', need: { stat: 'bestFx', n: 3 }, xp: 80 },
  { id: 'hire', title: 'Help wanted', text: 'Hire someone. Use the Empire page on your phone.', need: { stat: 'hired', n: 1 }, xp: 100 },
  { id: 'van', title: 'Would you like cash with that?', text: 'Buy the chip van.', need: { owned: 'chipvan' }, xp: 150 },
  { id: 'boat', title: 'Out to sea', text: 'Buy the boathouse and send your first shipment.', need: { stat: 'shipments', n: 1 }, xp: 300 },
  { id: 'dozen', title: 'The whole bay', text: 'Win over 12 customers.', need: { stat: 'customers', n: 12 }, xp: 500 },
  { id: 'light', title: 'Lights on', text: 'Buy the old lighthouse.', need: { owned: 'lighthouse' }, xp: 700 },
  { id: 'pip', title: 'Inside job', text: 'Win over Trainee Warden Pip.', need: { customer: 'pip' }, xp: 700 },
  { id: 'hotel', title: 'Room service', text: 'Buy the Grand Hotel.', need: { owned: 'hotel' }, xp: 1200 },
  { id: 'mayor', title: 'The last frown', text: 'Make Mayor Stern smile. She likes only the best.', need: { customer: 'prudence' }, xp: 3000 },
  { id: 'after', title: 'High tide', text: 'You run Mizzle Bay. Keep going for as long as you like.', need: { never: true }, xp: 0 },
];

export const LETTER = `My dear,

If you're reading this, I've retired somewhere warm and told everyone I'm dead. The farm is yours.

The council banned fun four years ago. They call our plants Unreasonable Produce. I call it Tuesday.

There's a tin of giggleroot seeds in your bag. Plant them away from the lane, where the wardens can't see, and put something tall in front. Norbert on the jetty was always my best customer.

Don't get caught. If you do get caught, you never met me.

Gran`;
