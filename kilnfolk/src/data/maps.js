// The country, one builder call per place. Letters: . ground , path w wild ~ water b bridge f flowers s sand | solid: T tree R rock # wall H house
import { look } from './people.js';
export const MAPS = {};
const SOLID = 'TR#~H';
export const solid = (c) => SOLID.includes(c);

function make(id, n, w, h, theme, fn) {
  const g = Array.from({ length: h }, () => Array(w).fill('.')), keep = new Set();
  const m = { id, n, w, h, g, theme, houses: [], npcs: [], exits: [], shards: [], wilds: [], ...theme.extra };
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; };
  const rect = (x, y, W, H, c) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) set(x + i, y + j, c); };
  const b = {
    m, set, rect,
    border: (c, d = 1) => { rect(0, 0, w, d, c); rect(0, h - d, w, d, c); rect(0, 0, d, h, c); rect(w - d, 0, d, h, c); },
    path: (pts, W = 2) => { for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [X, Y] = pts[i]; for (;;) { rect(x, y, W, W, ','); if (x === X && y === Y) break; x += Math.sign(X - x); y += Math.sign(Y - y); } } },
    house: (x, y, W, H, kind, label, col) => { rect(x, y, W, H, 'H'); m.houses.push({ x, y, w: W, h: H, kind, label, col, door: [x + (W >> 1), y + H - 1] }); keep.add(`${x + (W >> 1)},${y + H}`); },
    exit: (x, y, W, H, to, tx, ty, need, msg) => { rect(x, y, W, H, ','); m.exits.push({ x, y, w: W, h: H, to, tx, ty, need, msg }); },
    npc: (o) => { m.npcs.push({ dir: 'down', w: 1, h: 1, ...o, look: look[o.look] || o.look }); keep.add(`${o.x},${o.y}`); },
    shard: (x, y) => { m.shards.push({ x, y, id: `${id}-${x}-${y}` }); keep.add(`${x},${y}`); },
    scatter: (c, n2, seed) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n2; i++) { const x = 2 + Math.floor(r() * (w - 4)), y = 2 + Math.floor(r() * (h - 4)); let ok = g[y][x] === '.' && !keep.has(`${x},${y}`); if (solid(c)) for (let j = -1; j < 2 && ok; j++) for (let k = -1; k < 2; k++) { const q = g[y + j]?.[x + k]; if (q && q !== '.' && q !== 'f' || keep.has(`${x + k},${y + j}`)) { ok = false; break; } } if (ok) g[y][x] = c; } },
  };
  fn(b); MAPS[id] = m;
}
const T = {
  meadow: { ground: ['#a9cfa6', '#9fc79e', '#b3d6ac'], path: ['#e2c79c', '#dabd90'], wild: '#5d9a5a', leaf: '#3f8a57', music: 'town' },
  reeds: { ground: ['#9fcbb0', '#95c3a8', '#a9d3b6'], path: ['#dcc9a0', '#d3be93'], wild: '#4c9172', leaf: '#2f7f63', music: 'route' },
  cinder: { ground: ['#dba583', '#d39a78', '#e2af8e'], path: ['#f0d5b0', '#e8caa2'], wild: '#b5683f', leaf: '#a8512c', music: 'town' },
  ash: { ground: ['#e3bc7c', '#dab171', '#e9c68a'], path: ['#f4e0b4', '#ecd5a4'], wild: '#c08a35', leaf: '#b07a2a', music: 'route', weather: 'heat' },
  salt: { ground: ['#b9d3dc', '#aecad5', '#c4dbe2'], path: ['#ece4cf', '#e2d8c0'], wild: '#5b93a8', leaf: '#3f7f8f', music: 'town' },
  tide: { ground: ['#a3bfc9', '#99b6c1', '#adc8d1'], path: ['#dccfae', '#d2c4a1'], wild: '#4a7d92', leaf: '#33687c', music: 'route', weather: 'rain' },
  high: { ground: ['#c6cfb0', '#bcc6a5', '#cfd7bb'], path: ['#e8dfd0', '#ddd3c2'], wild: '#87975a', leaf: '#6c8046', music: 'town' },
  stair: { ground: ['#b7c4a4', '#adbb99', '#c0ccae'], path: ['#ddd4c4', '#d3c9b7'], wild: '#74885a', leaf: '#5a7244', music: 'route', weather: 'wind' },
  under: { ground: ['#565a86', '#4f537d', '#5e628f'], path: ['#8d8bb0', '#8482a7'], wild: '#3a3f6e', leaf: '#8f9fd0', music: 'cave', weather: 'snow', dark: 1 },
  hall: { ground: ['#e6e3da', '#d9d8d2', '#efece4'], path: ['#3a63b0', '#3258a3'], wild: '#5b7fc0', leaf: '#2b4f9a', music: 'cave' },
};

make('slipwater', 'Slipwater', 26, 18, T.meadow, (b) => {
  b.border('T'); b.path([[4, 8], [24, 8]]); b.path([[7, 7], [7, 8]], 1); b.path([[14, 6], [14, 8]], 1); b.path([[21, 6], [21, 8]], 1); b.path([[12, 9], [12, 14]]); b.rect(3, 11, 7, 4, '~'); b.rect(6, 11, 1, 4, 'b');
  b.house(5, 3, 5, 4, 'home', "Maud's Tiles", '#2f5fae'); b.house(12, 3, 4, 3, 'kiln', 'Kiln', '#c9563a'); b.house(19, 3, 4, 3, 'shop', 'Sundries', '#4a8f6a'); b.house(17, 12, 4, 3, 'cottage', '', '#8a6fb0');
  b.exit(25, 8, 1, 2, 'reedwalk', 1, 8, 'starter', 'Aunt Maud would have words if you left without a creature.');
  b.npc({ id: 'maud', name: 'Aunt Maud', look: 'maud', x: 8, y: 8, script: 'maud' });
  b.npc({ id: 'pim0', name: 'Pim', look: 'pim', x: 17, y: 7, script: 'pimTown', hide: 'metPim' });
  b.npc({ id: 'fisher', name: 'Old Barnaby', look: 'fisher', x: 10, y: 13, dir: 'left', lines: ['I dropped my tea in this pond forty years ago.', 'Something in there says thank you, most evenings.'] });
  b.npc({ id: 'kid', name: 'Dot', look: 'kid', x: 16, y: 11, lines: ['Creatures hide in the long grass. You can hear them clink.', 'Get them tired first, then press them into a blank tile.'] });
  b.scatter('f', 30, 11); b.scatter('T', 14, 91);
});
make('reedwalk', 'The Reedwalk', 36, 18, T.reeds, (b) => {
  b.border('T'); b.rect(15, 1, 3, 16, '~'); b.path([[1, 8], [34, 8]]); b.rect(15, 8, 3, 2, 'b');
  b.rect(4, 3, 7, 4, 'w'); b.rect(6, 11, 7, 4, 'w'); b.rect(20, 11, 8, 4, 'w'); b.rect(22, 3, 6, 4, 'w');
  b.exit(0, 8, 1, 2, 'slipwater', 24, 8); b.exit(35, 8, 1, 2, 'cinderrow', 1, 9);
  b.m.wilds = [['whistlet', 2, 5, 4], ['cobbin', 3, 5, 3], ['smudgeon', 3, 5, 3], ['ferncup', 2, 4, 4], ['pennyhog', 5, 6, 1]];
  b.npc({ id: 'r1', name: 'Reedcutter Oona', look: 'reeds', x: 13, y: 7, sight: 3, team: [['cobbin', 3]], coins: 40, before: ['You step lightly for a beginner. Show me the rest.'], after: ['Your cards come from every creature you carry. Bring a mixed shelf.'] });
  b.npc({ id: 'r2', name: 'Walker Tobias', look: 'walker', x: 20, y: 10, dir: 'up', sight: 2, team: [['whistlet', 4], ['cobbin', 4]], coins: 55, before: ['I have walked all day and not one person has asked about my creatures.'], after: ['Whoever played the last card takes the next hit. I learnt that the sore way.'] });
  b.npc({ id: 'pim1', name: 'Pim', look: 'pim', x: 30, y: 7, sight: 3, script: 'pim1', hide: 'pim1' });
  b.shard(33, 14); b.scatter('T', 26, 7); b.scatter('f', 26, 77);
});
make('cinderrow', 'Cinder Row', 26, 20, T.cinder, (b) => {
  b.border('R'); b.path([[1, 9], [22, 9]]); b.path([[12, 1], [12, 16]]); b.path([[5, 7], [5, 9]], 1); b.path([[20, 7], [20, 9]], 1);
  b.house(3, 4, 4, 3, 'kiln', 'Kiln', '#c9563a'); b.house(18, 4, 4, 3, 'shop', 'Sundries', '#4a8f6a'); b.house(4, 13, 6, 4, 'hall', 'Ember Hall', '#b8401f'); b.house(17, 13, 4, 3, 'cottage', '', '#7d6a5a'); b.path([[7, 17], [12, 17]], 1); b.rect(12, 16, 2, 2, ',');
  b.exit(0, 9, 1, 2, 'reedwalk', 34, 8); b.exit(12, 0, 2, 1, 'ashfield', 11, 30, 'mark1', 'The road north is shut until Kilnmaster Odalys says you can take the heat.');
  b.npc({ id: 'm1', name: 'Kilnmaster Odalys', look: 'odalys', x: 9, y: 17, dir: 'right', script: 'master1' });
  b.npc({ id: 'c1', name: 'Stoker Finch', look: 'stoker', x: 14, y: 12, sight: 3, dir: 'left', team: [['charkid', 7], ['cobbin', 6]], coins: 80, before: ['Mind the sparks. Actually, no. Come and fight them.'], after: ['Odalys burns hot. Brine puts Ember out, Ember eats Moss, Moss drinks Brine.'] });
  b.npc({ id: 'c2', name: 'Mrs Ludd', look: 'granny', x: 20, y: 11, lines: ['The sun has been stuck at noon up on Ashfield for three days.', 'My washing dried before I had hung it up.'] });
  b.scatter('R', 12, 5); b.scatter('f', 18, 55);
});
make('ashfield', 'Ashfield', 24, 32, T.ash, (b) => {
  b.border('R'); b.path([[11, 30], [11, 23], [5, 23], [5, 14], [15, 14], [15, 9], [11, 9], [11, 1]]); b.rect(1, 6, 22, 1, 'R'); b.rect(11, 6, 2, 1, ',');
  b.rect(14, 19, 8, 7, 'w'); b.rect(8, 17, 5, 4, 'w'); b.rect(2, 8, 7, 5, 'w'); b.rect(18, 8, 4, 6, 'w');
  b.exit(11, 31, 2, 1, 'cinderrow', 12, 1); b.exit(11, 0, 2, 1, 'saltmarket', 11, 18);
  b.m.wilds = [['charkid', 8, 11, 4], ['cobbin', 8, 11, 2], ['smudgeon', 8, 10, 2], ['tessermouse', 9, 11, 3], ['vasp', 10, 12, 1], ['pennyhog', 9, 11, 1]];
  b.npc({ id: 'a1', name: 'Gleaner Ros', look: 'reeds', x: 13, y: 25, dir: 'left', sight: 3, team: [['charkid', 10], ['ferncup', 10]], coins: 110, before: ['Nothing grows, so I have had a lot of time to practise.'], after: ['It landed up by the ridge. A moth. A moth the size of a barn door.'] });
  b.npc({ id: 'a2', name: 'Surveyor Klaus', look: 'walker', x: 7, y: 18, dir: 'left', sight: 2, team: [['cobbin', 11], ['whistlet', 11], ['smudgeon', 11]], coins: 130, before: ['Hold still. You are standing on my measurement.'], after: ['Every shadow on this field is the same length. I find it upsetting.'] });
  b.npc({ id: 'a3', name: 'Beekeeper Ilse', look: 'granny', x: 14, y: 11, dir: 'right', sight: 2, team: [['vasp', 12], ['tessermouse', 12]], coins: 140, before: ['Those are not bees. I have made my peace with that.'], after: ['Go gently with the big one. It looks lost to me.'] });
  b.npc({ id: 'leg1', name: 'Noonmoth', x: 11, y: 6, w: 2, beast: 'noonmoth', script: 'leg1', hide: 'leg1' });
  b.shard(21, 28); b.scatter('R', 26, 19); b.scatter('f', 20, 29);
});
make('saltmarket', 'Saltmarket', 28, 20, T.salt, (b) => {
  b.border('T'); b.rect(0, 0, 28, 3, '~'); b.rect(8, 1, 2, 3, 'b'); b.rect(18, 1, 2, 3, 'b'); b.path([[11, 18], [11, 9], [25, 9]]); b.path([[4, 9], [11, 9]]); b.path([[8, 4], [8, 9]]); b.path([[18, 4], [18, 9]]);
  b.house(3, 5, 4, 3, 'kiln', 'Kiln', '#c9563a'); b.house(12, 5, 4, 3, 'shop', 'Sundries', '#4a8f6a'); b.house(17, 13, 6, 4, 'hall', 'Brine Hall', '#24609c'); b.house(4, 13, 4, 3, 'cottage', '', '#c08a4a'); b.path([[5, 8], [5, 9]], 1); b.path([[14, 8], [14, 9]], 1); b.path([[12, 17], [20, 17]], 1);
  b.exit(11, 19, 2, 1, 'ashfield', 11, 1); b.exit(27, 9, 1, 2, 'tideflats', 1, 8, 'mark2', 'The causeway is flooded. Kilnmaster Teodor keeps the key to the sluice.');
  b.npc({ id: 'm2', name: 'Kilnmaster Teodor', look: 'teodor', x: 16, y: 17, dir: 'left', script: 'master2' });
  b.npc({ id: 's1', name: 'Netmender Salla', look: 'fisher', x: 20, y: 8, dir: 'left', sight: 3, team: [['saucerab', 14], ['dribblet', 13]], coins: 170, before: ['Boats are stuck in, I am stuck in, and now you are too.'], after: ['Teodor plays the long game. Do not let him pour twice.'] });
  b.npc({ id: 's2', name: 'Fishwife Gert', look: 'granny', x: 9, y: 11, lines: ['A man in a grey coat came through last week with four empty crates.', 'He came back with four empty crates. He looked terrible.'] });
  b.scatter('T', 12, 41); b.scatter('f', 24, 43);
});
make('tideflats', 'The Tideflats', 36, 18, T.tide, (b) => {
  b.border('~'); b.path([[1, 8], [9, 8], [9, 12], [18, 12], [18, 5], [25, 5], [25, 8], [34, 8]]); b.rect(28, 1, 1, 16, 'R'); b.rect(28, 8, 1, 2, ',');
  b.rect(12, 5, 4, 4, '~'); b.rect(21, 9, 3, 6, '~'); b.rect(3, 3, 6, 4, 'w'); b.rect(3, 11, 5, 4, 'w'); b.rect(11, 14, 8, 2, 'w'); b.rect(30, 11, 5, 5, 'w'); b.rect(20, 2, 7, 2, 'w');
  b.exit(0, 8, 1, 2, 'saltmarket', 26, 9); b.exit(35, 8, 1, 2, 'highshelf', 1, 9);
  b.m.wilds = [['saucerab', 14, 17, 4], ['ferncup', 14, 17, 2], ['chimeling', 15, 18, 3], ['wicklet', 15, 18, 3], ['urnest', 16, 18, 1], ['dribblet', 13, 13, 1]];
  b.npc({ id: 't1', name: 'Mudlark Perry', look: 'kid', x: 11, y: 11, sight: 2, team: [['saucerab', 17], ['tessermouse', 17]], coins: 190, before: ['Finders keepers! That includes fights.'], after: ['I found a bit of painted tile with a gold edge. Then I lost it. Keep your eyes down.'] });
  b.npc({ id: 't2', name: 'Lampman Osric', look: 'stoker', x: 17, y: 7, dir: 'right', sight: 3, team: [['wicklet', 18], ['wicklet', 18], ['chimeling', 18]], coins: 220, before: ['Every lamp out, every night. You had better be worth the matches.'], after: ['Thunder without lightning is just something large being unhappy.'] });
  b.npc({ id: 'pim2', name: 'Pim', look: 'pim', x: 26, y: 7, sight: 3, script: 'pim2', hide: 'pim2' });
  b.npc({ id: 'leg2', name: 'Thundercrock', x: 28, y: 8, h: 2, beast: 'thundercrock', script: 'leg2', hide: 'leg2' });
  b.shard(33, 3); b.scatter('R', 16, 61); b.scatter('f', 14, 63);
});
make('highshelf', 'Highshelf', 26, 20, T.high, (b) => {
  b.border('R'); b.path([[1, 9], [22, 9]]); b.path([[12, 1], [12, 16]]); b.path([[5, 7], [5, 9]], 1); b.path([[20, 7], [20, 9]], 1); b.path([[14, 17], [20, 17]], 1); b.rect(12, 16, 2, 2, ',');
  b.house(3, 4, 4, 3, 'kiln', 'Kiln', '#c9563a'); b.house(18, 4, 4, 3, 'shop', 'Sundries', '#4a8f6a'); b.house(16, 13, 6, 4, 'hall', 'Gale Hall', '#2c8577'); b.house(4, 13, 4, 3, 'cottage', '', '#a05a6a');
  b.exit(0, 9, 1, 2, 'tideflats', 34, 8); b.exit(12, 0, 2, 1, 'windstair', 11, 30, 'mark3', 'The wind on the Stair would have you over the edge. See Kilnmaster Wren first.');
  b.npc({ id: 'm3', name: 'Kilnmaster Wren', look: 'wren', x: 17, y: 17, dir: 'left', script: 'master3' });
  b.npc({ id: 'h1', name: 'Kitemaker Jory', look: 'walker', x: 11, y: 13, dir: 'right', sight: 2, team: [['chimeling', 21], ['ocarowl', 21]], coins: 260, before: ['My kites have all gone up and none have come down. Distract me.'], after: ['Slate stops Gale dead. Gale clears Dusk. Dusk swallows Slate.'] });
  b.npc({ id: 'h2', name: 'Father Emlyn', look: 'granny', x: 20, y: 11, lines: ['Under the Stair is the Underglaze, and under that is the Almanac.', 'A floor with the weather baked into it. We have never needed an umbrella since.', 'I did wonder, now and then, what the weather thought about it.'] });
  b.scatter('R', 14, 71); b.scatter('f', 26, 73);
});
make('windstair', 'The Windstair', 24, 32, T.stair, (b) => {
  b.border('R'); b.path([[11, 30], [11, 26], [18, 26], [18, 19], [6, 19], [6, 11], [11, 11], [11, 1]]); b.rect(1, 23, 16, 1, 'R'); b.rect(1, 6, 22, 1, 'R'); b.rect(11, 6, 2, 1, ','); b.rect(10, 15, 13, 1, 'R');
  b.rect(3, 25, 6, 5, 'w'); b.rect(8, 21, 8, 2, 'w'); b.rect(14, 8, 7, 6, 'w'); b.rect(2, 13, 3, 6, 'w');
  b.exit(11, 31, 2, 1, 'highshelf', 12, 1); b.exit(11, 0, 2, 1, 'underglaze', 3, 18);
  b.m.wilds = [['chimeling', 21, 24, 3], ['ocarowl', 21, 24, 2], ['vasp', 21, 24, 3], ['bricklebrock', 21, 24, 2], ['brazibuck', 22, 24, 1], ['tessermouse', 21, 23, 2]];
  b.npc({ id: 'w1', name: 'Climber Beatrix', look: 'walker', x: 17, y: 21, dir: 'right', sight: 2, team: [['bricklebrock', 24], ['vasp', 24]], coins: 300, before: ['Do not look down. Look at me. I am about to beat you.'], after: ['Something with long ears went past me. The wind came after it, panting.'] });
  b.npc({ id: 'w2', name: 'Shepherd Hal', look: 'reeds', x: 8, y: 14, dir: 'left', sight: 2, team: [['brazibuck', 25], ['terrasnail', 25]], coins: 320, before: ['Lost a flock, found a temper.'], after: ['Try your deck by the kiln menu. Four cards to a creature, and you pick which.'] });
  b.npc({ id: 'leg3', name: 'Vanehare', x: 11, y: 6, w: 2, beast: 'vanehare', script: 'leg3', hide: 'leg3' });
  b.shard(21, 29); b.scatter('R', 20, 81); b.scatter('f', 24, 83);
});
make('underglaze', 'The Underglaze', 36, 20, T.under, (b) => {
  b.border('#'); b.path([[3, 18], [3, 12], [12, 12], [12, 5], [18, 5], [18, 9], [34, 9]]); b.rect(16, 11, 1, 8, '#'); b.rect(22, 1, 1, 18, '#'); b.rect(22, 9, 1, 2, ',');
  b.house(5, 14, 4, 3, 'kiln', 'Camp kiln', '#c9563a'); b.house(28, 4, 6, 4, 'hall', 'Dusk Hall', '#4b3a7d'); b.rect(7, 17, 1, 1, ','); b.path([[4, 17], [7, 17]], 1);
  b.rect(3, 3, 6, 6, 'w'); b.rect(10, 14, 5, 4, 'w'); b.rect(18, 12, 3, 5, 'w'); b.rect(25, 13, 8, 4, 'w'); b.rect(15, 2, 6, 2, 'w');
  b.exit(3, 19, 2, 1, 'windstair', 11, 1); b.exit(35, 9, 1, 2, 'almanac', 9, 20, 'mark4', 'The Almanac door has no handle. Isolde of the Dusk Hall knows how it opens.');
  b.m.wilds = [['wicklet', 26, 28, 2], ['candelabat', 27, 29, 2], ['urnest', 26, 29, 3], ['quillmole', 26, 29, 3], ['tesselion', 27, 29, 1], ['bricklebrock', 26, 28, 2]];
  b.npc({ id: 'u1', name: 'Potholer Greta', look: 'stoker', x: 9, y: 11, sight: 2, team: [['quillmole', 28], ['tesselion', 28]], coins: 360, before: ['Oh good, a face. I had begun arguing with the stalactites.'], after: ['It is snowing. Underground. I have decided not to think about it.'] });
  b.npc({ id: 'u2', name: 'Novice Aldo', look: 'monk', x: 17, y: 7, dir: 'right', sight: 2, team: [['urnest', 29], ['candelabat', 29], ['carillume', 29]], coins: 380, before: ['We are meant to be silent down here. I am not very good at it.'], after: ['Keeper Lorne came by with a cart of glaze and wet eyes.'] });
  b.npc({ id: 'leg4', name: 'Rimestag', x: 22, y: 9, h: 2, beast: 'rimestag', script: 'leg4', hide: 'leg4' });
  b.npc({ id: 'pim3', name: 'Pim', look: 'pim', x: 25, y: 8, sight: 3, script: 'pim3', hide: 'pim3' });
  b.npc({ id: 'm4', name: 'Kilnmaster Isolde', look: 'isolde', x: 31, y: 8, script: 'master4' });
  b.shard(2, 10); b.scatter('R', 18, 91);
});
make('almanac', 'The Almanac', 20, 22, T.hall, (b) => {
  b.border('#'); b.path([[9, 20], [9, 6]]); b.rect(4, 5, 12, 8, ','); b.rect(3, 15, 2, 2, 'R'); b.rect(15, 15, 2, 2, 'R');
  b.exit(9, 21, 2, 1, 'underglaze', 34, 9); b.npc({ id: 'lorne', name: 'Keeper Lorne', look: 'lorne', x: 9, y: 7, script: 'lorne' });
});
export const TOWNS = ['slipwater', 'cinderrow', 'saltmarket', 'highshelf', 'underglaze'];
export const SHARDS = Object.values(MAPS).reduce((n, m) => n + m.shards.length, 0);
