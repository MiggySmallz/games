# Games

Small games, one folder each. Play them at **https://miggysmallz.github.io/games/**

| Game | What it is | Made with |
|---|---|---|
| [Unlit](unlit/) | A quiet, cruel climbing game about a castaway in a barrel and a lighthouse that went dark. | Blender, three.js |
| [Lost Luggage](lost-luggage/) | A fast, loud roguelike. The suitcases bite, and whatever was packed inside is your weapon. | WebGL, esbuild |
| [Low Tide](low-tide/) | A cosy farm with a secret. Grow banned plants by the sea, mix them into something ridiculous, sell them after dark and dodge the wardens. | Canvas, esbuild |
| [Kilnfolk](kilnfolk/) | A creature-catching adventure in a country made of glazed tiles. Every creature is part animal, part crockery, and battles are fought with cards. | Canvas, esbuild |

## Adding a game

Give it its own folder with its own README, and add a row to the table above. Games share nothing, so each can use whatever engine or tools it likes.

Every push to `main` rebuilds the play site. A game shows up there if its folder has a `package.json` with a `build` script that makes `dist/index.html`. Its `displayName` and `description` are the text on the front page, and `cover.webp` is the picture.

The full steps are in [AGENTS.md](AGENTS.md), which AI helpers read by themselves. In Claude Code, `/new-game` walks through making one.
