---
name: new-game
description: Create a new browser game in this games monorepo and publish it to GitHub and the play site. Use when someone wants to make, start, add or import a game here, or asks how to get a game onto GitHub or the site.
---

# New game

The rules for this repo and the steps for publishing are in `AGENTS.md` at the top of the repo. Read it first. This is how to get from an idea to a playable link.

## 1. Agree on the idea

If the idea is still loose, settle these before building: what you do every second, what makes it fun or funny, how it looks, and how long a session lasts. Offer a few concrete ideas with a recommendation. If the request is already clear, start building.

## 2. Make the folder

Pick a short lowercase name with dashes. It becomes the address, so don't change it later. Below, it is `my-game`.

```
my-game/
  package.json        name, displayName, description, color, scripts
  cover.webp          its picture on the front page, 1280 by 800
  package-lock.json   made by npm install, and committed
  README.md           what it is, the play link, controls, how to work on it
  src/index.html      the page, with <script type="module">/*BUNDLE*/</script> at the end of the body
  src/main.js         where the game starts
  tools/build.mjs     bundles it all into dist/index.html
```

For a JavaScript game, the quickest start is to copy from Lost Luggage:

- `lost-luggage/tools/build.mjs` works as it is. Change only the port number. It puts the whole game in one HTML file, replacing `/*BUNDLE*/` with the code. Load other file types, such as images, sounds or models, by adding them to its `loader` list as `dataurl` or `binary`.
- `lost-luggage/package.json`: change `name`, `displayName`, `description` and `color`, remove the font, and remove the `bot` script until there is one.

Then run `npm install` in the new folder.

Any other engine is fine too, as long as `npm run build` makes `dist/index.html` on a Linux machine with only Node installed. If an engine can't do that, such as Godot or Unity, talk it over before starting, because the publish step would need changing.

## 3. Add it to the repo

- `.claude/launch.json`: a new entry with a port no other game uses.
- `README.md` at the top of the repo: a row in the table.
- The game's own `README.md`.
- `cover.webp`, once the game looks like itself. `AGENTS.md` says what makes a good one.

## 4. Build it

Get something playable early, then improve it by playing. These have mattered in the games so far:

- **Controls must feel instant.** Don't smooth the mouse. A slow-feeling game gets noticed before anything else.
- **Keep the rules apart from the screen.** If the game logic never touches the page, a small script can play hundreds of runs in Node to find crashes and check the difficulty. See `lost-luggage/tools/bot.mjs`.
- **Keep the floor and background calm**, so the things that matter stand out, even when the action is wild.
- **Include sound,** with a volume setting. Browsers only allow sound after the first click or key press. Watch for effects that repeat too often.
- **Make it work on a phone,** or say on the title screen that it needs a keyboard.
- **Offer a way to turn down** screen shake and flashing, if there is any.
- **Pause when the window loses focus.**

## 5. Check it, then publish

Play it in a browser at desktop and phone size and look for console errors. Then run the same build the site uses, from the top of the repo:

```
node .github/build-site.mjs
```

It should list the new game at the end. It builds every game, so it takes a little while.

Then follow "Putting it on GitHub" in `AGENTS.md`, and finish by giving the person the play link.
