# Lost Luggage

A fast top-down roguelike. You are the night porter at an airport where the suitcases have started to bite. Fight back with whatever was packed inside.

**[Play it](https://miggysmallz.github.io/games/lost-luggage/)**

- Two ways to play. **Regular shift** starts quiet and builds up. **Mayhem** is everything at once, right away.
- Level up often by collecting air miles. Most upgrades are small boosts to you or to one of your weapons, and a new item is a rare treat. Items only come from levelling up and beating bosses.
- Items are yours for good. You can't lose or drop them, so choose what goes in your 23 kg bag.
- Dash tricks: leave a banana peel, a trail of fire or a cardboard cutout of yourself, and stack the ones you like.
- 20 weapons, from a hair dryer to a suspicious package. They all fire by themselves.
- 11 pairs of weapons that do something special together, plus souvenirs, and 9 power-ups that last until the flight ends at most.
- Nine flights, three bosses, and an airport that keeps going wrong: power cuts, turbulence, a plane through the middle of the hall.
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
| `src/dash.js` | Everything that can happen when you dash |
| `src/art.js` | All the pictures, drawn in code |
| `src/view.js` | Particles, shaking, lights and everything you see in a fight |
| `src/gl.js` | The WebGL renderer |
| `src/audio.js` | All the music and sound, made as you play |
| `src/main.js` | Menus, level-ups, controls and the main loop |

The typeface is Barlow Condensed (SIL Open Font License 1.1).
