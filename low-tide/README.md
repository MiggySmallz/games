# Low Tide

A cosy farm with a secret. Gran has retired somewhere warm and left you her smallholding in Mizzle Bay, a faded seaside town where the council has outlawed fun. By day you grow cabbages. By night you sell giggleroot.

**[Play it](https://miggysmallz.github.io/games/low-tide/)**

- **Grow.** Nine honest crops, eight banned ones and four seasons. Wardens look over the fence, so plant the good stuff behind something tall.
- **Mix.** 16 ingredients and 24 effects. Effects react with each other, so the order matters. Name whatever you discover.
- **Deal.** 16 townsfolk with their own tastes, budgets and daily routines. Hand out samples, answer texts, haggle, and watch them float home.
- **Hide.** Wardens patrol with torches after the 21:00 curfew. Sneak, duck into a beach hut or throw a bag of chips and let the gulls deal with it.
- **Expand.** Hire farmhands, mixers and dealers, wash your takings through a chip van, and send boatloads out to sea.

There's no ending you have to stop at. The game saves every time you sleep, in your browser.

| | |
| --- | --- |
| Move | WASD or arrow keys |
| Do things | Click, Space or E |
| Sneak | Hold Shift, or C to switch it on and off |
| Choose what to hold | 1 to 8, or the mouse wheel |
| Bag, phone, map, goals | B, P, M, J |
| Pause | Esc |

On a phone, drag on the left to walk and use the buttons on the right.

Screen shake and flashing can be turned off in Settings.

## Working on it

```
npm install
npm run dev          # http://localhost:5180, rebuilt every time you refresh
npm run build        # dist/index.html, the whole game in one file
npm run bot          # a test player that farms, mixes and deals by itself
```

| Where | What it does |
| --- | --- |
| `src/data/` | Plants, effects, ingredients, shops, people, property and the story. Start here to add something |
| `src/sim/` | The rules. Knows nothing about the screen |
| `src/game.js` | Runs the rules in order, and decides what the action button does |
| `src/art/` | All the pictures, drawn in code |
| `src/view/` | The camera, light, weather and particles |
| `src/ui/` | Menus, the phone and touch controls |
| `src/audio.js` | All the music and sound, made as you play |

The typeface is Jersey (SIL Open Font License 1.1).
