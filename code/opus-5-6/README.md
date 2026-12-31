# Saint Vaire, the Opus 5.6 version

Three flat drawings fold up into a Gothic cathedral you can walk into. Claude Opus 5.6 built this version in Claude Code, in about 10.1 hours. Everything is code: no photos, no image files and no 3D model files.

Live: https://sam1983aing.github.io/saint-vaire/opus-5-6/
The other version and the detail sheet: https://sam1983aing.github.io/saint-vaire/

## Run it

1. Open a terminal in this folder.
2. Type `python3 -m http.server 8000` and leave it open. On Windows it is `py -m http.server 8000`.
3. Go to `http://localhost:8000/` in your browser.

Double-clicking the page won't work, because browsers only run this kind of code from a server. You can also open the folder in Claude Code or Codex and ask it to run the page.

It needs a browser with WebGL 2. The first load takes a few seconds while your computer builds the whole cathedral. I haven't tested it on a real phone.

## The one-file version

Type `npm install` and then `npm run build`. That makes `Cathedral.html`, one file with everything inside, the same page as the live one.

## Change these first

- **Every size of the church** (`src/dims.js`): The single source for the model, the three drawings, the glass and the light.
- **The name carved in the slab** (`src/first.js`): Look for `SAINT` and `VAIRE`.
- **The bricks** (`src/mason.js`): How many, when they land, how they rise, hang and drop.
- **Jump to a moment**: Add `?t=24` at the end of the address to start at 24 seconds, or `?clean` to hide the buttons. Space plays and pauses, the arrows step.

## Where things are

- `index.html` is the page. It loads `src/main.js` and Three.js from `vendor/` through an import map.
- `src/main.js` runs the story: the clock, the camera, the three drawings and the floor reflection.
- `src/dims.js` holds every size of the church. The model, the drawings, the glass and the light all read it.
- `src/model.js` is the cathedral itself, all procedural.
- `src/folds.js` and `src/fold-glsl.js` are the opening: the drawings lifting off as light and the gold wave.
- `src/mason.js` is the bricks, `src/shaders.js` the stone, the floor and the window light.
- `src/town.js`, `src/folk.js` and `src/ground.js` are the town, its people and the ground.
- `src/inside.js`, `src/carve.js`, `src/sculpt.js`, `src/saint.js` and `src/foliage.js` are the inside, the carvings, the statues, the glass saints and the capitals.
- `src/table.js` and `src/first.js` are the stone slab and the first frame with the gold name.
- `build.mjs` makes the one-file version (`Cathedral.html`): it trims Three.js, minifies the code and zips it inside the page.
- `fonts/` holds Instrument Serif and Barlow Condensed, both under the Open Font License.

## Good to know

The code is under the MIT licence, in the `LICENSE` file of the repo (and of the zip). You can use it, change it and build on it, paid work included. Keep that file with it. Three.js in `vendor/` is MIT licensed too. The page never asks another website for anything.

32 files, 2.0 MB.
