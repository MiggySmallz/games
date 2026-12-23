// The words the map and the artist share. sim/map.js lays these out; view/ draws them.

// Ground codes, one per tile.
export const GROUND = ['void', 'grass', 'path', 'cobble', 'sand', 'wetsand', 'sea', 'deep', 'planks', 'farm', 'woodfloor', 'stonefloor', 'bed', 'wall', 'tarmac', 'rockface', 'flowers', 'rug'];
export const GID = Object.fromEntries(GROUND.map((k, i) => [k, i]));
// farm: your land, can be dug. bed: an indoor planting bed, always dug, ignores the seasons.
// sea, deep, wall, rockface and void can't be walked on.

// Fixed things on the map. x,y is the top-left tile of the footprint (w by h, all solid unless solid:false).
// The picture is drawn up from the bottom of the footprint and may be taller: up is how many extra tiles.
// sight: blocks a warden's view. hide: you can hide in it. light: glows at night, radius in tiles.
export const PROPS = {
  farmhouse: { w: 6, h: 4, up: 2, sight: true, light: 3 }, cottage: { w: 5, h: 3, up: 2, sight: true, light: 2.5 },
  townhall: { w: 9, h: 5, up: 3, sight: true, light: 4 }, church: { w: 6, h: 5, up: 5, sight: true, light: 3 },
  shop_grocer: { w: 5, h: 3, up: 2, sight: true, light: 3 }, shop_sweets: { w: 5, h: 3, up: 2, sight: true, light: 3 }, shop_hardware: { w: 5, h: 3, up: 2, sight: true, light: 3 },
  estates: { w: 4, h: 3, up: 2, sight: true, light: 2.5 }, library: { w: 6, h: 4, up: 2, sight: true, light: 3 }, clinic: { w: 5, h: 3, up: 2, sight: true, light: 3 },
  postoffice: { w: 4, h: 3, up: 2, sight: true, light: 2.5 }, station: { w: 6, h: 3, up: 2, sight: true, light: 4 }, pub: { w: 6, h: 3, up: 2, sight: true, light: 4 },
  chippy: { w: 4, h: 3, up: 2, sight: true, light: 4 }, arcade: { w: 8, h: 4, up: 2, sight: true, light: 5 }, bnb: { w: 5, h: 4, up: 3, sight: true, light: 3 },
  hotel: { w: 11, h: 5, up: 5, sight: true, light: 4 }, manor: { w: 8, h: 4, up: 3, sight: true, light: 3 }, boathouse: { w: 6, h: 4, up: 2, sight: true, light: 2.5 },
  lighthouse: { w: 4, h: 4, up: 8, sight: true, light: 10 }, chipvan: { w: 3, h: 2, up: 1, sight: true, light: 3 }, stand: { w: 3, h: 1, up: 1 },
  tree: { w: 1, h: 1, up: 2, sight: true }, pine: { w: 1, h: 1, up: 3, sight: true }, bush: { w: 1, h: 1, hide: true }, bigbush: { w: 2, h: 1, hide: true },
  bin: { w: 1, h: 1, hide: true }, beachhut: { w: 2, h: 2, up: 1, sight: true, hide: true }, rowboat: { w: 3, h: 1, hide: true },
  rock: { w: 1, h: 1 }, bigrock: { w: 2, h: 2, sight: true }, lamppost: { w: 1, h: 1, up: 2, light: 4.5 }, bench: { w: 2, h: 1 }, fountain: { w: 3, h: 3, up: 1 }, statue: { w: 2, h: 2, up: 2, sight: true },
  fence: { w: 1, h: 1 }, wall: { w: 1, h: 1, sight: true }, gate: { w: 1, h: 1, solid: false }, gravestone: { w: 1, h: 1 }, crates: { w: 2, h: 1, up: 1, sight: true }, lobsterpots: { w: 1, h: 1 }, bollard: { w: 1, h: 1 },
  noticeboard: { w: 2, h: 1, up: 1 }, postbox: { w: 1, h: 1, up: 1 }, phonebox: { w: 1, h: 1, up: 2, sight: true, hide: true }, deckchair: { w: 1, h: 1 }, parasol: { w: 1, h: 1, up: 1 }, flowerbed: { w: 2, h: 1 }, signpost: { w: 1, h: 1, up: 1 }, boat: { w: 5, h: 2, up: 2 }, helterskelter: { w: 3, h: 3, up: 5, sight: true, light: 4 }, claw: { w: 1, h: 1, up: 1, light: 2 }, bunting: { w: 5, h: 1, up: 2, solid: false },
  // indoors
  bed_own: { w: 2, h: 2 }, table: { w: 2, h: 1 }, stove: { w: 1, h: 1, up: 1, light: 2 }, dresser: { w: 2, h: 1, up: 1 }, window: { w: 1, h: 1, solid: false }, stairs: { w: 1, h: 1, solid: false }, trapdoor: { w: 1, h: 1, solid: false }, shelf: { w: 2, h: 1, up: 1 }, lantern: { w: 1, h: 1, solid: false, light: 4 }, growlamp: { w: 1, h: 1, solid: false, light: 3 }, shipcrate: { w: 2, h: 2, up: 1 },
};
// Things the player puts down. All 1 by 1.
export const PLACED = { barrel: { solid: true }, bench: { solid: true }, chest: { solid: true }, sprinkler: { solid: true }, bigsprinkler: { solid: true }, hedge: { solid: true, sight: true }, lamp: { solid: true, light: 3.5 }, scarewarden: { solid: true, sight: true } };

// Every place a person can be sent. A spot is a free tile: usually just in front of a door.
export const SPOTS = ['farmgate', 'square', 'grocer', 'sweets', 'hardware', 'estates', 'library', 'clinic', 'postoffice', 'station', 'townhall', 'church', 'churchyard', 'pub', 'chippy', 'arcade', 'bnb', 'manor', 'promenade', 'pier', 'beach', 'huts', 'jetty', 'harbour', 'smuggler', 'lighthouse', 'cliff', 'woods', 'alley', 'cottage1', 'cottage2', 'cottage3', 'cottage4', 'cottage5', 'cottage6', 'cottage7', 'away'];
export const SPOT_NAMES = { farmgate: 'your farm gate', square: 'the town square', churchyard: 'the churchyard', pier: 'the end of the pier', beach: 'the beach', huts: 'the beach huts', jetty: 'the jetty', harbour: 'the harbour', woods: 'the woods', alley: 'the alley behind the arcade', cliff: 'the cliff top', lighthouse: 'the lighthouse', promenade: 'the promenade' };
