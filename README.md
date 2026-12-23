# Shutter

A first-person horror game that runs in the browser. You came to photograph an empty house. You have a folding instant camera, a few frames of film, and no other light. Each flash shows you the room for a moment. Each print shows you what was really there.

**Play it:** https://nejat15.github.io/Shutter/

Best with headphones, in the dark. The game has bright, sudden flashes; turn on "Softer flashes" on the title screen if you need to.

## Controls

| Key | What it does |
| --- | --- |
| W A S D | walk, Shift to run, hold C to go quietly |
| Click, Space | take a picture |
| Right-click | look through the viewfinder |
| F | hold to look at the print |
| E | use, open, hide |
| Esc, P | pause and carry on |
| Tab, Q | album, and who is left to find |
| [ and ] | mouse sensitivity down and up |

## Building it yourself

You need Node.js 22.

```
npm install
npm run build     # writes dist/index.html, dist/snd and dist/models/pack.js
npm run dev       # writes dist/dev.html with test hooks
```

Then serve the `dist` folder with any static web server, for example `python3 -m http.server -d dist`, and open it in a browser. Opening `index.html` straight from disk will not load the sounds and models.

Every push to `main` rebuilds the game and puts it online through GitHub Pages (`.github/workflows/pages.yml`).

## What is in here

- `src/` the game: `main.js` (game loop, camera, the Tenant), `house.js` and `zones.js` (the house, cellar, upstairs and garden), `sdf.js` (sculpted creature, family and hands), `post.js` (lighting and film look), `textures.js` (baked materials), `audio.js`, `story.js`, `models.js`
- `models/` scanned furniture and props as compressed GLB files
- `snd/` recorded sounds
- `t/` the test scripts used while building it: a bot that plays full runs, reachability checks and render scripts

## Credits

All models and sounds are public domain (CC0). See [CREDITS.md](CREDITS.md) for where each came from. Built with [three.js](https://threejs.org) and [esbuild](https://esbuild.github.io).
