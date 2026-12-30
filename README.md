# Saint Vaire · one cathedral, built twice

Saint Vaire is a Gothic cathedral that doesn't exist. It starts as three flat drawings on a sheet of paper, folds up into stone, and then you walk inside. I gave the same concept to two AI models and let each one work on it for about ten hours. Claude Opus 5.6 built one in Claude Code. GPT-6.3 Astra built the other in Codex. Both are here, so you can open them side by side and decide which one did it better.

| | Open it |
|---|---|
| **Opus 5.6** · Claude Code | https://sam1983aing.github.io/saint-vaire/opus-5-6/ |
| **Astra 6.3** · Codex | https://sam1983aing.github.io/saint-vaire/astra-6-3/ |

**Both on one page:** https://sam1983aing.github.io/saint-vaire/

[![Opus 5.6's cathedral on the left, Astra 6.3's on the right, both rising above their town](img/share.jpg)](https://sam1983aing.github.io/saint-vaire/)

A full breakdown of how both builds work is coming soon on my channel.

## How to watch it

- Press the button on the first screen to fold the drawings up ("Fold it up" on Opus, "Enter" on Astra).
- Scroll to move through the story at your own speed, or let it play.
- Drag to look around once you're inside.

Use a laptop or desktop with a browser that has WebGL 2. The first load takes a few seconds while your computer builds the whole cathedral from code. I haven't tested it on a real phone.

## What's inside

Each version is one HTML file with everything in it: the drawings, the stones, the windows, the town, the sunlight. There are no photos, no image files and no 3D model files. Everything is made in code with [Three.js](https://threejs.org).

- `opus-5-6/index.html` · 423 KB
- `astra-6-3/index.html` · 849 KB
- `index.html` · the page that links both
- `img/` · the preview pictures
- `LICENSE` · MIT, for the code of both builds
- `licenses/` · licences for Three.js and the two fonts

## Run it on your computer

```bash
git clone https://github.com/Sam1983Aing/saint-vaire.git
cd saint-vaire
python3 -m http.server 8000
```

On Windows the last line is `py -m http.server 8000`. Then open http://localhost:8000/ in your browser.

## Credits

Both pages include [Three.js](https://github.com/mrdoob/three.js) (MIT licence). The Opus version uses two free fonts, [Instrument Serif](https://github.com/Instrument/instrument-serif) and [Barlow Condensed](https://github.com/jpt/barlow), both under the SIL Open Font License. The Astra version uses the Baskerville already on your device. Their licence texts are in `licenses/`.

## Licence

The code of both builds is under the MIT licence (see `LICENSE`), so you can reuse it, change it and learn from it. Three.js and the two fonts keep their own licences, in `licenses/`.

Made by Sam Aing · [X](https://x.com/SammmAing) · [LinkedIn](https://www.linkedin.com/in/samnang-aing-639168341/) · [Threads](https://www.threads.com/@prompting_lab/) · [Instagram](https://www.instagram.com/samnang.aing/)
