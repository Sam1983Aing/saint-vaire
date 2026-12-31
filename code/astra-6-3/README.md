# Saint Vaire, the Astra 6.3 version

Three flat drawings fold up into a Gothic cathedral you can walk into. GPT-6.3 Astra built this version in Codex, in about ten hours. Everything is code: no photos, no image files and no 3D model files.

Live: https://sam1983aing.github.io/saint-vaire/astra-6-3/
The other version and the detail sheet: https://sam1983aing.github.io/saint-vaire/

## Run it

1. Open a terminal in this folder.
2. Type `python3 -m http.server 8000` and leave it open. On Windows it is `py -m http.server 8000`.
3. Go to `http://localhost:8000/dev.html` in your browser.

Double-clicking the page won't work, because browsers only run this kind of code from a server. You can also open the folder in Claude Code or Codex and ask it to run the page.

It needs a browser with WebGL 2. The first load takes a few seconds while your computer builds the whole cathedral. I haven't tested it on a real phone.

## The one-file version

Type `npm install` and then `npm run build`. That makes `index.html`, one file with everything inside, the same page as the live one.

## Change these first

- **The measurements of the front** (`src/measure.js`): In metres. The drawing and the building both read them.
- **The gold name on the folder** (`src/desk.js`): Look for `SAINT VAIRE`.
- **The stone surface** (`src/quarry.js`): The baked quarry face every block takes a patch of.
- **The camera path** (`src/route.js`): The key poses the camera moves through.
- **Jump to a moment**: Add `?t=24` at the end of the address to start at 24 seconds, or `?clean` to hide the buttons.

## Where things are

- `dev.html` runs the readable code in `src/` straight away, with Three.js from `vendor/`.
- `src/start.js` starts everything, `src/vaire.js` runs the story (the clock, `seek()` and `render()`).
- `src/route.js` is the camera path, `src/measure.js` the measurements of the front and the seats.
- `src/engraving.js`, `src/desk.js` and `src/book.js` are the drawings, the walnut table and the folder.
- `src/ink.js`, `src/radiance.js` and `src/corona.js` are the lines lifting off and the wave of light.
- `src/mason.js`, `src/raising.js` and `src/quarry.js` are the blocks, their flights and the baked stone surface.
- `src/cadastre.js`, `src/town.js` and `src/citizens.js` are the printed map, the town and its people.
- `src/nave.js`, `src/clerestory.js` and `src/light.js` are the inside, the high windows and the coloured light.
- `src/shell.html` is the page around the code, `tools/build.mjs` makes the one-file `index.html`.
- The other files are named after what they make (`pipes.js` is the organ, `swifts.js` the birds).

## Good to know

The code is under the MIT licence, in the `LICENSE` file of the repo (and of the zip). You can use it, change it and build on it, paid work included. Keep that file with it. Three.js in `vendor/` is MIT licensed too. The page never asks another website for anything.

99 files, 2.2 MB.
