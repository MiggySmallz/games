# Lost Luggage

A fast top-down roguelike. You are the night porter at an airport where the suitcases have started to bite. Fight back with whatever was packed inside.

**[Play it](https://miggysmallz.github.io/games/lost-luggage/)**

- Two ways to play. **Regular shift** is busy from the start and builds up. **Mayhem** is everything at once, right away.
- Every flight is three waves of biting luggage, about 40 seconds each and busier every time, and then a boss lands. There are fifteen bosses, from a wet floor sign to air traffic control, in a different order each run. Customs is always last.
- You get one new item per flight: beat the boss and pick one of three. Levelling up only gives small boosts to you or to one of your weapons.
- Items are yours for good. You can't lose or drop them, so choose what goes in your 23 kg bag.
- Dash tricks: leave a banana peel, a trail of fire or a cardboard cutout of yourself, and stack the ones you like.
- Golden suitcases run past several times a flight. They are quick, they don't wait, and catching one is worth at least half a level.
- Healing is scarce. If you want more of it, build for it: cards and souvenirs can make your kills heal you.
- Eleven kinds of ordinary luggage, and they do not all just walk at you: wheelie cases charge, pet carriers leap, toiletry bags leave puddles and tour guides hurry everyone else along.
- 20 weapons, from a hair dryer to a suspicious package. They all fire by themselves.
- 11 pairs of weapons that do something special together, plus souvenirs, and 9 power-ups that last until the flight ends at most.
- Five parts of the airport, and all of them keep going wrong: power cuts, turbulence, a plane through the middle of the hall.
- Your shift is timed. The end of a run shows your time, how many flights you got through and your level, and the menu keeps your fastest win. Menus and level-ups don't count.
- You lose everything when you die, but each run unlocks a new item to find.

| | |
| --- | --- |
| Move | WASD or arrow keys |
| Aim | Mouse |
| Dash | Space or right-click |
| Pick an upgrade | Click, or 1 to 3 |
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

`npm run bot -- 20 0.4` plays 20 Mayhem runs at skill 0.4. Set `MODE=regular` for the other mode. Setting `FUZZ=1` gives it random piles of items to look for crashes.

| File | What it does |
| --- | --- |
| `src/data.js` | Every item, boost, enemy, boss, event and game mode. Start here to add something |
| `src/game.js` | The rules. Knows nothing about the screen |
| `src/bosses.js` | How every boss fights |
| `src/dash.js` | Everything that can happen when you dash |
| `src/art.js` | All the pictures, drawn in code |
| `src/view.js` | Particles, shaking, lights and everything you see in a fight |
| `src/gl.js` | The WebGL renderer |
| `src/audio.js` | All the music and sound, made as you play |
| `src/main.js` | Menus, level-ups, controls and the main loop |

The typeface is Barlow Condensed (SIL Open Font License 1.1).
