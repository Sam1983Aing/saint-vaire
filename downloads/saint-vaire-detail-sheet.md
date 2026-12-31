# Saint Vaire: the detail sheet

How three flat drawings became a cathedral you can walk into, built twice: once by Claude Opus 5.6 in Claude Code, once by GPT-6.3 Astra in Codex, about ten hours each. Seven parts in the same order as the video. For each technique: what it is in plain words, the words to use, a line you can paste and where it sits in the code of each model.

The lines under "Type this" are cleaned-up examples to paste into your own project. They aren't word for word what either model was told.

Live: https://sam1983aing.github.io/saint-vaire/opus-5-6/ and https://sam1983aing.github.io/saint-vaire/astra-6-3/
Code: https://github.com/Sam1983Aing/saint-vaire

## Step 1. Three drawings that are the building

Everything starts on a table: the front of the church, the plan and a cut through the side. My pick here is Astra. The trick both share is that the drawings and the building can never disagree.

### Let the model draw the drawings (Opus 5.6)

Opus never draws the sheet by hand. When the page opens it points a flat camera at its own 3D model three times: from above with everything over 4 m cut away (the plan), from the front, and through the middle (the section). The edges become ink lines and the titles and dimensions go on top. So every tower, door and window matches by construction.

Words to use: orthographic camera, section cut, edge lines

**Type this**

> Do not draw the plan, the front and the section by hand. Make them from the 3D model: point an orthographic camera at it from above with everything above 4 m cut away, from the front and through the middle, and draw the edges as ink lines on the sheet.

**Opus 5.6:** `code/opus-5-6/src/main.js` (drawing() and pillars() take the three shots), `code/opus-5-6/src/canvases.js` (paintNotes() writes titles and dimensions)

### Or draw them and check them (Astra 6.3)

Astra went the other way. It engraves each drawing line by line on a canvas and shares the main measurements of the front and the seats with the building. Then it wrote a small check that compares the drawing with the model, and all 72 points it tests line up. Both ways work. The tip is to never let the AI draw a picture of the building that nothing checks.

Words to use: shared measurements, registration check

**Type this**

> Keep the main measurements in one file, in metres, and read it in both the drawing and the 3D model. Then write a check that compares every tower, door and window on the drawing with the model and lists what does not line up.

**Astra 6.3:** `code/astra-6-3/src/engraving.js` (drawPlate() engraves the three drawings), `code/astra-6-3/src/measure.js` (the shared measurements of the front and the seats)

### Something real under the paper (both)

Opus put the sheet on a dark stone slab with SAINT VAIRE cut into it in gold. Astra used a walnut table and a leather folder with gold lettering. Both are made in code, no photos. One lesson from the Opus build: a richer wood or cloth table lost a blind test to plain dark stone with gold, because texture without contrast is just noise.

Words to use: procedural material, contrast

**Type this**

> Put the sheet on something I would want to touch, made in code. Keep strong contrast between the table and the white paper, and make the name part of the scene at the same angle as the sheet, not text on top of the picture.

**Opus 5.6:** `code/opus-5-6/src/table.js` (the stone slab), `code/opus-5-6/src/first.js` (the carved gold name)  
**Astra 6.3:** `code/astra-6-3/src/desk.js` (the walnut, the leather and the gold name), `code/astra-6-3/src/book.js` (the folder)

## Step 2. The drawings lift off as coloured light

Each drawing leaves the paper in its own colour and the three slide into each other until they agree. For me Opus does the lift better, because of how each line connects. Astra fixed the colours better.

### One model drawn as lines, three times (both)

The three glowing churches are the same model drawn as lines, once per drawing, each in its own colour. Opus lands them one after another, blue, then red, then gold, and only the moving one is bright. Before that timing, the three tangled into spaghetti.

Words to use: line rendering, stagger, glow

**Type this**

> Lift each drawing off the paper as glowing lines in its own colour and slide the three together until they agree. Land them one at a time, gold last, and keep only the moving one bright so they never tangle.

**Opus 5.6:** `code/opus-5-6/src/folds.js` (makeFold() and flown(): the three flights), `code/opus-5-6/src/fold-glsl.js` (the line shaders)  
**Astra 6.3:** `code/astra-6-3/src/ink.js` (makeInk(): the ink that peels off), `code/astra-6-3/src/desk.js` (glowFS: the glow)

### Where bright lines cross, they burn to white (both)

Both hit the same problem: thousands of bright lines add up to pure white where they cross. Opus keeps only the brightest line wherever two cross. Astra lets every line soak up a little of the light behind it, so the colours stay rich. I like Astra’s fix more.

Words to use: max blending, additive blending, absorption

**Type this**

> Where glowing lines cross they must not burn to white. Blend them so the brightest line wins instead of adding up, or let each line absorb a little of the light behind it, and keep every colour readable where they overlap.

**Opus 5.6:** `code/opus-5-6/src/folds.js` (the "keep the brightest" blend)  
**Astra 6.3:** `code/astra-6-3/src/ink.js` (each line absorbs the light behind it)

## Step 3. A wave of gold turns lines into stone

When gold lands, a wave of light sweeps over the model. This part is the same technique in both. I would go with Astra again.

### A shape that grows from one point (both)

A shape grows from one point, with daylight inside it and line drawing outside. Opus grows a sphere from the rose window, with a wobble on its edge so it is not a perfect circle. Astra grows an uneven egg shape from the bottom of the front. Tiny sparks are timed to the moment the edge reaches them.

Words to use: reveal mask, growing sphere, sparks timed to the edge

**Type this**

> When the gold drawing lands, grow a shape from the rose window. Everything inside it switches to daylight and stone, everything outside stays line light. Wobble its edge, start slow and then race, and fire small sparks exactly where the edge passes.

**Opus 5.6:** `code/opus-5-6/src/fold-glsl.js` (reveal(): the growing sphere), `code/opus-5-6/src/folds.js` (front() and the sparks)  
**Astra 6.3:** `code/astra-6-3/src/radiance.js` (strike(): the growing shape), `code/astra-6-3/src/corona.js` (the burst of light)

## Step 4. Stone by stone

My favourite part, and the one where they look the most different. Astra is richer to me, in the colour and the brick animation. Same trick underneath, directed differently on top.

### A flying stone is one stone of the finished wall (both)

Every stone in the air is exactly one stone of the wall it lands in: same place, same size, same colour. The wall shader turns to stone only where a block has just arrived. That is why you never see the moment one thing is swapped for another.

Words to use: instancing, handover, landing order

**Type this**

> Cut the walls into their real stones and fly each one in from outside to its exact place, with the same size and colour it has in the finished wall. The wall turns to stone only where a block has landed, so there is no visible swap.

**Opus 5.6:** `code/opus-5-6/src/mason.js` (makeMason(): 14,811 bricks), `code/opus-5-6/src/shaders.js` (seatOf(): the shared stone grid)  
**Astra 6.3:** `code/astra-6-3/src/mason.js` (the dressed blocks), `code/astra-6-3/src/raising.js` (prepareBeds() and activeLifts(): 1,237 blocks)

### The Astra look: crafted stone up close (Astra 6.3)

I went into the code to see why Astra’s stones look richer. It comes down to four things. Every block has bevelled edges, so it catches a thin line of light. There is a real stone surface, with grain, tiny holes and water streaks, and every block shows a different patch of it. Every flying block casts a shadow, so you see the gap close as it lands. And the camera goes in close on the corner by the rose window.

Words to use: bevelled blocks, baked stone texture, shadows under each block, close camera

**Type this**

> Use fewer, bigger stone blocks with bevelled edges. Bake one stone texture with grain, pores and water streaks and give every block a different patch of it. Each flying block casts a shadow as it lands. Bring the camera in close so I read each stone as an object, not a swarm.

**Astra 6.3:** `code/astra-6-3/src/quarry.js` (the baked stone surface, 2.4 m of quarry face), `code/astra-6-3/src/raising.js` (activeLifts(): the blocks in the air), `code/astra-6-3/src/route.js` (the close camera)

### The Opus look: weight and scale (Opus 5.6)

Opus went for weight instead. Almost fifteen thousand small bricks rise, hang for a moment, drop and bounce into place, with dust and chips. A few huge stones fly right past the camera and the camera shakes when they land. It reads as heavy and busy from far away.

Words to use: rise, hang, drop, bounce, camera shake, dust particles

**Type this**

> Make the stones feel heavy. Each brick rises, hangs for a moment, drops the last bit and bounces into place, with dust and small chips on landing. Fly a few huge stones right past the camera and shake it a little when they land.

**Opus 5.6:** `code/opus-5-6/src/mason.js` (the rise, hang and drop), `code/opus-5-6/src/folds.js` (climb(): the crane camera)

## Step 5. The table turns into a town

Again they landed on the same idea, and it is flat to 3D all over again.

### Print it flat first, then stand it up (both)

The town is printed flat like a map first. Then every house stands up out of its own spot on that map. Opus photographs its town from straight above and inks it as a map. Astra stamps every house on a map canvas and raises each one out of its printed lot.

Words to use: top-down map, stagger by distance, instancing

**Type this**

> Before the town appears, print it on the paper as a flat map: house outlines, streets, trees and fields. Then let every house stand up out of its own spot on the map, starting near the cathedral and moving outward, while the paper turns into ground and the sky comes down.

**Opus 5.6:** `code/opus-5-6/src/main.js` (plan(): the town photographed from above), `code/opus-5-6/src/town.js` (makeTown(): 193 houses)  
**Astra 6.3:** `code/astra-6-3/src/cadastre.js` (cadastralPlan(): the printed lots), `code/astra-6-3/src/town.js` (the town and its 629 houses)

## Step 6. Window light on the floor

The doors open, you walk in, and the coloured light is the same trick in both. The shine on the floor is done two different ways. Inside, it is almost equal, but I feel Opus has a bit more detail.

### Light traced toward the sun (both)

The coloured patches on the floor are computed, not painted on. For each point of the floor the shader traces a line toward the sun, finds which window it passes through and takes the colour of that pane. Move the sun and the patches move with it.

Words to use: shader, ray toward the sun, stained glass

**Type this**

> Do not paint the coloured light on the floor. For each point of the floor, trace a line toward the sun, find which window it passes through and use the colour of that pane, a little blurrier the farther it travels.

**Opus 5.6:** `code/opus-5-6/src/shaders.js` (LIGHT and sunIn(): the traced light)  
**Astra 6.3:** `code/astra-6-3/src/nave.js` (floorFS: the floor and its light), `code/astra-6-3/src/clerestory.js` (openingAt(): which window a ray passes)

### A real reflection, or a fake one (both)

Opus draws the whole church a second time, upside down under the floor, so the reflection is real. It did not start that way. The first version was a fake, and my note was “it looks like a mirror, but it’s not”. Astra fakes the shine inside the floor’s shader, the little program that colours each pixel, which is much lighter to run.

Words to use: planar reflection, render target, fake reflection in the shader

**Type this**

> Make the polished stone floor reflect the church for real: draw the scene a second time, mirrored under the floor, blur it a little and make it stronger at low angles. Polished stone, not a mirror.

**Opus 5.6:** `code/opus-5-6/src/main.js` (rtMir: the second, mirrored render), `code/opus-5-6/src/shaders.js` (SHEET_F: how the floor uses it)  
**Astra 6.3:** `code/astra-6-3/src/nave.js` (the marble and the shine, faked in the shader)

## Step 7. The plan under your feet

In both, lines from that very first plan are laid into the floor in brass, so the drawing you started with ends up under your feet.

### The first drawing comes back (both)

Opus draws brass lines bay by bay exactly under the vault ribs, plus a labyrinth, from the same layout numbers as the plan. Astra reuses the exact plan drawing from the first sheet as a brass inlay. One small callback like this is what makes the whole thing feel like one story.

Words to use: inlay, callback

**Type this**

> Somewhere inside, let me notice I am standing on the floor plan from the start: lay its lines into the floor in brass, exactly under the parts they describe.

**Opus 5.6:** `code/opus-5-6/src/shaders.js` (floorAt(): the brass lines), `code/opus-5-6/src/dims.js` (the layout numbers both read)  
**Astra 6.3:** `code/astra-6-3/src/nave.js` (floorFS: the brass inlay), `code/astra-6-3/src/vaire.js` (the plan drawing, shared with the first sheet)

## Under all of it: one clock

### Under all of it: one clock

In both builds everything on screen is worked out from one number, the story time. Nothing remembers the frame before. That is why you can scroll backward and forward and see exactly the same pictures, and why the camera never jumps. The camera itself is a list of key poses joined by a smooth curve, then a walk at eye height inside.

Words to use: story time, scrubbing, keyframes, easing

**Type this**

> Make the whole story a function of one number, the story time. Every object, light and camera position is worked out from it, never from the frame before, so scrolling forward and back shows exactly the same pictures.

**Opus 5.6:** `code/opus-5-6/src/main.js` (story, along() and apply())  
**Astra 6.3:** `code/astra-6-3/src/vaire.js` (render() and seek()), `code/astra-6-3/src/route.js` (pose(): the camera keys)

## The starter prompt

Swap the parts in brackets for your own idea. Send the first prompt, look at what comes back, then send the second.

**1. The first version**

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

**2. Once you've seen it**

```text
I like this first version. Now spend [8 more hours] polishing the details with the skills from https://github.com/MengTo/Skills. Look at my page, choose the right skills for each part and tell me which ones you picked. Work on the weakest moment first. After every pass, look at real pictures from the running page, also from close up, fix what looks most fake, and save a frozen copy before the next pass.
```

The mistake most beginners make is one line like "Build me a 3D cathedral that builds itself out of three drawings", a first result in under half an hour, and then they stop. Ask for a first version that takes at least two hours instead. Then spend the real time polishing it with skills.

## The skills they used

All from [Meng To's free skills library](https://github.com/MengTo/Skills). Same library, different picks.

**Both of them**

- [3d-paper-material](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-paper-material): Paper
- [3d-wood-material](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-wood-material): Wood
- [3d-metal-material](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-metal-material): Metal
- [3d-sky-background](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-sky-background): Sky
- [3d-sky-rays](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-sky-rays): Sun rays

**Opus 5.6 only**

- [3d-survey-scan](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-survey-scan): The wave of light
- [design-motion-for-shot-transitions](https://github.com/MengTo/Skills/tree/main/agent-skills/procedural-film/design-motion-for-shot-transitions): Moving from one shot to the next

**Astra 6.3 only**

- [threejs-landscape](https://github.com/MengTo/Skills/tree/main/agent-skills/web-design/threejs-landscape): Landscape
- [3d-falling-leaves](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/3d-falling-leaves): Falling leaves
- [animate-procedural-birds](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/animate-procedural-birds): Birds

Paste this in your own project:

```text
Here is a skill library: https://github.com/MengTo/Skills. Look at my page and choose the right skills for each part.
```

## Time and size

| | Opus 5.6 | Astra 6.3 |
| --- | --- | --- |
| First version | 34 minutes | about 3 hours |
| Whole build | about 10.1 hours | about 10 hours |
| Saved copies | 9 frozen versions | 289 snapshots |
| File size | about 420 KB, its code zipped inside the page | about 850 KB, Three.js inside |

## Words to know

### For the drawings and the camera

- **Orthographic camera**: A camera with no perspective. Far things stay the same size, so 3D looks like a flat drawing.
- **Section cut**: Slicing the building open, like taking the lid off, to draw what is inside.
- **Keyframe**: One saved camera position. The camera moves from one to the next.
- **Easing**: How a movement starts and stops. It is what makes the camera feel soft.
- **Scrubbing**: Moving through the story with the scroll, forward or back, like a video.

### For the light and the stone

- **Shader**: The small program that decides the colour of each pixel.
- **Procedural**: Made by a rule in code, with no photo behind it.
- **Max blending**: Where two glowing lines cross, the brighter one wins instead of both adding up to white.
- **Bevel**: A small cut-off edge. It catches a thin line of light so a block reads as stone.
- **Baked texture**: A pattern worked out once when the page opens, then reused on every block.
- **Planar reflection**: Drawing the scene a second time, mirrored, to get a real reflection on a floor.
- **Reveal mask**: A shape that decides what is shown in its new look and what is still in the old one.

### For the motion and the speed

- **Instancing**: One stone or one house drawn many times in different places. Fast.
- **Stagger**: Starting the same move a little later for each piece, so they do not move as one block.
- **Camera shake**: A small jolt of the camera when something heavy lands.
- **Culling**: Not drawing what the camera cannot see.
- **Frame rate**: How many pictures per second. Around 60 feels smooth.

## Change these first

**Opus 5.6**

- **Every size of the church** (`src/dims.js`): The single source for the model, the three drawings, the glass and the light.
- **The name carved in the slab** (`src/first.js`): Look for `SAINT` and `VAIRE`.
- **The bricks** (`src/mason.js`): How many, when they land, how they rise, hang and drop.
- **Jump to a moment**: Add `?t=24` at the end of the address to start at 24 seconds, or `?clean` to hide the buttons. Space plays and pauses, the arrows step.

**Astra 6.3**

- **The measurements of the front** (`src/measure.js`): In metres. The drawing and the building both read them.
- **The gold name on the folder** (`src/desk.js`): Look for `SAINT VAIRE`.
- **The stone surface** (`src/quarry.js`): The baked quarry face every block takes a patch of.
- **The camera path** (`src/route.js`): The key poses the camera moves through.
- **Jump to a moment**: Add `?t=24` at the end of the address to start at 24 seconds, or `?clean` to hide the buttons.
