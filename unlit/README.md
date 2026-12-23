# Unlit

A quiet Foddian climbing game. A castaway in a barrel, a grapnel on a pole, and a long way to go. Three maps:

- **The Light**: up and around a sea stack to a lighthouse that has gone dark.
- **The Letters**: the morning after. An open coast, from a drowned village to a house on a hill. A river runs through it, and it carries you back.
- **The Relief**: the hardest one. The sea has frozen, and the ship that came for you is stranded on top of the ice. White snow grips and blue ice doesn't, and there is a turning paddle wheel in the way.

**Play:** https://miggysmallz.github.io/games/unlit/

**Build it yourself:** with [Node.js](https://nodejs.org) installed, run these in this folder:

    npm install
    npm run build

Then open `dist/index.html`. It is one self-contained file you can send to anyone. While changing things, `npm run dev` serves it at http://localhost:5178 and rebuilds on every refresh.

**Controls:** move the mouse to swing the hook (drag on touch). Esc or P pauses. Progress saves automatically.

**Timer:** the clock in the corner only runs while you play, and carries on when you come back to a saved climb. Your fastest finish on each map is kept. Hide the clock with "Show timer" on the pause screen.

## Changing things

| To change | Edit | Then run |
|---|---|---|
| Level layout | `src/level.js` (map 1), `src/level2.js` (map 2), `src/level3.js` (map 3) | `npm run level`, rebuild in Blender (below), `npm run bot`, `npm run build` |
| Light, goal, menu text per map | `src/maps.js` | `npm run build` |
| Feel (strength, speed, gravity) | `TUNE` in `src/physics.js` | `npm run bot`, `npm run build` |
| Story text | `src/story.js` | `npm run build` |
| Models and colours | `blender/build_world.py`, `blender/build_world2.py`, `blender/build_world3.py`, `blender/build_castaway.py` (shared parts: `blender/lib.py`) | rebuild in Blender, `npm run build` |

To rebuild the models, open `blender/unlit.blend` in Blender and run this in its Python console. It remakes the .blend and exports `assets/*.glb`:

    exec(open(bpy.path.abspath("//make_all.py"), encoding="utf8").read(), {})

The maps overlap in space, so UNLIT_World2 and UNLIT_World3 are unticked in the Outliner; tick one (and untick UNLIT_World) to look at it.

This replaces the UNLIT_World, UNLIT_World2, UNLIT_World3 and UNLIT_Actors collections, so hand edits to those models in the .blend are lost.

`npm run bot` checks that every jump on the route is possible, using the real game physics. It checks map 1; for another map set the environment variable `MAP=2` or `MAP=3` first. `HOPS` tests your own start and goal pairs (see the top of `tools/bot.mjs`).
