# Lost Luggage

A fast top-down roguelike. You are the night porter at an airport where the suitcases have started to bite. Smash them open and fight back with whatever was packed inside.

**[Play it](https://miggysmallz.github.io/games/lost-luggage/)**

- 20 weapons, from a hair dryer to a suspicious package. They all fire by themselves.
- 11 pairs of items that do something special together, 19 souvenirs and 9 power-ups.
- A 23 kg baggage limit. Go over it and you slow down. Throw something heavy and it explodes.
- Nine flights, three bosses, and an airport that keeps going wrong: power cuts, turbulence, a plane through the middle of the hall.
- You lose everything when you die, but each run unlocks a new item to find.

| | |
| --- | --- |
| Move | WASD or arrow keys |
| Aim | Mouse |
| Dash | Space or right-click |
| Take an item that doesn't fit | E |
| Choose an item, then throw it | Mouse wheel or 1 to 9, then Q |
| Pause | Esc or P |

On a phone, drag on the left to move and tap on the right to dash. Aiming is automatic.

Screen shake and bright flashes can be turned down in Settings.

## Working on it

```
npm install
npm run dev          # http://localhost:5179, rebuilt every time you refresh
npm run build        # dist/index.html, the whole game in one file
npm run bot          # a test player, to see how hard the game is
```

`npm run bot -- 20 0.4` plays 20 runs at skill 0.4. Setting `FUZZ=1` gives it random piles of items to look for crashes.

| File | What it does |
| --- | --- |
| `src/data.js` | Every item, enemy, boss and event. Start here to add something |
| `src/game.js` | The rules. Knows nothing about the screen |
| `src/art.js` | All the pictures, drawn in code |
| `src/view.js` | Particles, shaking, lights and everything you see in a fight |
| `src/gl.js` | The WebGL renderer |
| `src/audio.js` | All the music and sound, made as you play |
| `src/main.js` | Menus, shop, controls and the main loop |

The typeface is Barlow Condensed (SIL Open Font License 1.1).
