# Saint Vaire · one cathedral, built twice

Saint Vaire is a Gothic cathedral that doesn't exist. It starts as three flat drawings on a sheet of paper, folds up into stone, and then you walk inside. I gave the same concept to two AI models and let each one work on it for about ten hours. Claude Opus 5.6 built one in Claude Code. GPT-6.3 Astra built the other in Codex. Both are here with their full code, so you can open them side by side and decide which one did it better.

**Both on one page, with the starter prompt:** https://sam1983aing.github.io/saint-vaire/

| | Open it | Readable code | Download |
|---|---|---|---|
| **Opus 5.6** · Claude Code | https://sam1983aing.github.io/saint-vaire/opus-5-6/ | [`code/opus-5-6`](code/opus-5-6) | [zip](downloads/saint-vaire-opus-5-6.zip) |
| **Astra 6.3** · Codex | https://sam1983aing.github.io/saint-vaire/astra-6-3/ | [`code/astra-6-3`](code/astra-6-3) | [zip](downloads/saint-vaire-astra-6-3.zip) |

**The detail sheet:** every technique of both builds in plain words, the words to use, a line you can paste and the file it lives in. [Read it online](https://sam1983aing.github.io/saint-vaire/detail-sheet.html), or get the [PDF](downloads/saint-vaire-detail-sheet.pdf) or the [Markdown](downloads/saint-vaire-detail-sheet.md) for your AI.

[![Opus 5.6's cathedral on the left, Astra 6.3's on the right, both rising above their town](img/share.jpg)](https://sam1983aing.github.io/saint-vaire/)

## The starter prompt

```text
Build a short 3D story that runs in the browser with Three.js: [a Gothic cathedral] that starts as flat drawings and ends with me walking inside it.

The idea: a sheet of paper lies on [a table]. On it are three flat drawings of [the cathedral], the kind an architect makes: the floor plan, the front and a cut along its whole length. Everybody reads it as flat. Then the sheet folds up, each drawing lifts off the paper as coloured light, and the three slide into each other until they turn out to be one building. A wave of light turns the lines into [stone]. The real [cathedral] builds itself [block by block], the paper becomes [the town] around it, and the camera goes through the doors and inside. One shot, no cuts.

What I care about:
- The fold is the hook. If the flat drawing turning into 3D isn't amazing, nobody sees the rest.
- The drawings are the building. Make them from the 3D model, or check them against it, so every door and window matches.
- Every piece that flies in is exactly one piece of the finished [wall], so nothing gets swapped when it lands.
- Everything in code. No image textures, no downloaded models, no photos. One HTML file.
- One clock drives everything, so scrolling plays it forward and back and both directions show the same pictures.

Take at least two hours on this first version. I want the whole story there, from the drawings on the table all the way inside. Rough is fine, nothing missing. Save it as a frozen copy, then show me pictures of every moment before you polish anything.
```

Once you've seen that first version:

```text
I like this first version. Now spend [8 more hours] polishing the details with the skills from https://github.com/MengTo/Skills. Look at my page, choose the right skills for each part and tell me which ones you picked. Work on the weakest moment first. After every pass, look at real pictures from the running page, also from close up, fix what looks most fake, and save a frozen copy before the next pass.
```

## What's inside

- `opus-5-6/index.html` · 423 KB and `astra-6-3/index.html` · 849 KB: the live pages, one HTML file each with everything inside.
- `code/opus-5-6/` and `code/astra-6-3/`: the readable code the live pages are built from, with a README each.
- `downloads/`: both code folders as zips, and the detail sheet as PDF and Markdown.
- `index.html` and `detail-sheet.html`: the hub and the sheet. `img/` the pictures, `fonts/` the page fonts.
- `LICENSE`: MIT, for the code of both builds. `licenses/`: Three.js and the fonts.

There are no photos, no image files and no 3D model files in either cathedral. Everything is made in code with [Three.js](https://threejs.org).

## Run it on your computer

```bash
git clone https://github.com/Sam1983Aing/saint-vaire.git
cd saint-vaire
python3 -m http.server 8000
```

On Windows the last line is `py -m http.server 8000`. Then open http://localhost:8000/ in your browser. To run the readable code instead, open http://localhost:8000/code/opus-5-6/ or http://localhost:8000/code/astra-6-3/dev.html.

## Credits

Both builds use [Three.js](https://github.com/mrdoob/three.js) (MIT licence). The skills both models picked come from [Meng To's free skills library](https://github.com/MengTo/Skills). The Opus version uses two free fonts, [Instrument Serif](https://github.com/Instrument/instrument-serif) and [Barlow Condensed](https://github.com/jpt/barlow). The Astra version uses the Baskerville already on your device. The hub and the sheet are set in [Big Shoulders](https://github.com/xotypeco/big_shoulders), Barlow Condensed, [Archivo](https://github.com/Omnibus-Type/Archivo) and [IBM Plex Mono](https://github.com/IBM/plex). All the fonts are under the SIL Open Font License, and their licence texts are in `licenses/`.

## Licence

The code of both builds is under the MIT licence (see `LICENSE`), so you can reuse it, change it and learn from it, paid work included. Three.js and the fonts keep their own licences, in `licenses/`.

Made by Sam Aing · [X](https://x.com/SammmAing) · [LinkedIn](https://www.linkedin.com/in/samnang-aing-639168341/) · [Threads](https://www.threads.com/@prompting_lab/) · [Instagram](https://www.instagram.com/samnang.aing/)
