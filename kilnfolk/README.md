# Kilnfolk

A creature-catching adventure in a country made of glazed tiles, where every creature is part animal, part crockery. Four Weathers have cracked out of the floor of the world. Go and find them, with a teapot.

**[Play it](https://miggysmallz.github.io/games/kilnfolk/)**

- **Catch.** 32 kilnfolk, from Tindrel the teapot wren to Tesselion, a lion made of stolen floor. Tire them out, then press them into a blank tile.
- **Battle with cards.** Each creature you carry adds its own four cards to your hand. Whoever played the last card stands in front and takes the next hit, and you can always see what the other side is about to do.
- **Travel.** Ten places, four Kilnmasters, a rival called Pim, and weather that has gone badly wrong.
- **Find the big ones.** Four Weathers can be caught. A fifth legend has to be mended, from gold-edged shards hidden along the roads.
- **Decide.** The story has two endings, and you can keep walking after either.

The game saves by itself, in your browser. It works with a keyboard, a mouse or a phone.

| | |
| --- | --- |
| Walk | WASD, arrow keys, or tap where you want to go |
| Talk and open | E, Space or Enter, or tap the thing |
| Menu | M or Esc |
| Play a card | 1 to 8, or tap it |
| End your turn | E |

Shaking and moving weather can be turned off in Settings.

## Working on it

```
npm install
npm run dev          # http://localhost:5181, rebuilt every time you refresh
npm run build        # dist/index.html, the whole game in one file
npm run bot          # a test player that walks, fights and finishes the story
```

With `npm run dev` going, http://localhost:5181/sheet shows every creature on one page.

| Where | What it does |
| --- | --- |
| `src/data/` | Creatures, cards, maps, people and the story. Start here to add something |
| `src/sim/` | The rules for battles, levels and walking. Knows nothing about the screen |
| `src/art/` | All the pictures, drawn in code |
| `src/fight.js` | The battle screen |
| `src/ui.js` | Menus, talking, the shop and the kiln |
| `src/main.js` | Runs everything |
| `src/audio.js` | All the music and sound, made as you play |

The creatures, characters, story, art and music are original. The typefaces are Caprasimo and Alegreya Sans (SIL Open Font License 1.1).
