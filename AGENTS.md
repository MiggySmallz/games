# Working in this repo

A public monorepo of small browser games, one folder each. Every push to `main` rebuilds and publishes all of them to https://miggysmallz.github.io/games/, so `main` is the live site.

To make a new game, follow [.claude/skills/new-game/SKILL.md](.claude/skills/new-game/SKILL.md).

## What a game folder needs

`.github/build-site.mjs` publishes a top-level folder only if all of this is true:

- Its `package.json` has a `build` script, and that script makes `dist/index.html`.
- `package-lock.json` is committed. The publish step runs `npm ci`, which fails without it.
- `displayName` and `description` are set in `package.json`. They are the game's name and text on the front page.

Two more things give it a proper card on the front page. Without them it gets a plain grey one.

- `cover.webp` in the game's folder: 1280 by 800, under about 150 KB, a real scene from the game with its name on it and no buttons.
- `color` in `package.json`: a dark colour from the game, like `#24479b`. White text goes on top of it.

The page itself is `.github/front-page.mjs`.

One game that fails to build stops the whole site from publishing, so build before you push.

The folder name becomes the address: `lost-luggage` is at `/games/lost-luggage/`.

## Rules

- **Games share nothing.** No shared code or packages between folders. Only change the game you were asked about.
- **Use relative paths** for anything a page loads. Games are served from `/games/<folder>/`, not the root of the site.
- **Start every localStorage key with the folder name.** All the games live on one web address, so they share storage. Don't rename a key once people have saves in it, or read the old one too.
- **`dist/`, `_site/` and `node_modules/` are never committed.** The site is built from source.
- **Everything here is public.** No passwords, keys, email addresses, or paths with someone's user name in them. Blender files can hide folder paths, so check a `.blend` before adding it.
- **Say where borrowed things come from.** Fonts, sounds and models need a licence that allows this, and a line in the game's README.

## Trying a game

In the game's folder: `npm install`, then `npm run dev`. Each game has its own port, listed in `.claude/launch.json`.

Play it in a browser before calling it done, at desktop and phone size, with the console open. If the game has a `bot` script, run that too: it plays by itself and shows crashes and how hard the game is.

## Putting it on GitHub

A push to `main` goes live for everyone within a minute or two. Push when you were asked to publish, update the site or add something to GitHub. If you weren't, ask first.

1. `git pull --ff-only`, so work from another chat isn't lost.
2. `npm run build` in the game's folder, and check it works.
3. Read `git status` and `git diff`. Add only the folders you meant to change, by name: `git add my-game README.md .claude/launch.json`. Another chat may have unfinished work here, so leave anything you don't recognise alone.
4. Commit with a plain message that starts with the game's name, such as `Lost Luggage: calmer floors`. Keep the git name and email already set in this repo. The email is a GitHub no-reply address on purpose.
5. `git push`, then watch it publish: `gh run list -L 1`, then `gh run watch <id> --exit-status`.
6. Open `https://miggysmallz.github.io/games/<folder>/` and check that it is the new version. Adding `?v=2` to the address skips the cached copy.

If publishing fails, the old site stays up. Read the error with `gh run view <id> --log-failed`, fix it and push again. Never force-push.
