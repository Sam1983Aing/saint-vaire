// Saint Vaire: a sheet of three drawings folds up, agrees on a cathedral, and you walk into it.
// Everything on screen is a function of one number, T (seconds through the story).
import { figure, weld, boxes, hire, rng } from './kit.js';
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { D } from './dims.js';
import { buildCathedral } from './model.js';
import { paintGlass, paintInside, paintNotes } from './canvases.js';
import * as SH from './shaders.js';
import { SHIFT, COPY, makeFold, driftAt } from './folds.js';
import { INTRO, makeFirst } from './first.js';
import { makeMason, riseAt } from './mason.js';
import { carveOutside } from './carve.js';
import { makeTown } from './town.js';
import { makeInside } from './inside.js';

const Q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const ALL = { on: false }, SHOOT = Q.has('shoot'), PHONE = Math.min(innerWidth, innerHeight) < 560, S = D.sheet;
const FOLD = Q.get('fold') !== 'now', SK = FOLD ? SHIFT : 0;      // ?fold=now is the first version's opening, untouched
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const io = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2; };
const mark = (n) => performance.mark(n);

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOOT }); }
catch (e) { document.body.classList.add('nogl'); throw e; }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.localClippingEnabled = true;
renderer.info.autoReset = false;
const camera = new THREE.PerspectiveCamera(30, 1, 1, 4000), scene = new THREE.Scene(), eye = V(0, 0, 0);

// the three big shaders of the first picture take a browser one to three seconds on a first visit. They are handed over right away and cook while the glass and the paper are painted
{ const g = new THREE.PlaneGeometry(1, 1), early = new THREE.Scene(); for (const [vertexShader, fragmentShader, side] of [[SH.SHEET_V, SH.SHEET_F, THREE.DoubleSide], [SH.DESK_V, SH.DESK_F, THREE.BackSide], [SH.QUAD_V, SH.FINAL_F]]) early.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader, fragmentShader, ...(side === undefined ? {} : { side, defines: { FOLD: 1, FIRST: 1 } }) }))); renderer.compile(early, camera); }

// ---- shared uniforms ---------------------------------------------------------------------------------------------
const U = {
  uBack: { value: V(1.25, 0.80, 0.55) }, uFront: { value: V(-99, 99, 99) }, uRise: { value: 0 }, uTime: { value: 0 }, uMode: { value: 0 }, uPx: { value: 0.001 }, uCam: { value: eye }, uSunDir: { value: V(-0.66, 0.52, 0.46).normalize() },
  uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uTown: { value: null }, uTownM: { value: new THREE.Matrix4() }, uTownN: { value: 0 }, uDay: { value: 1 }, uAtlas: { value: null }, uGlow: { value: 0 }, uWash: { value: 0 }, uAmb: { value: 1 }, uWarm: { value: 1 }, uT: { value: 0 }, uNz: { value: (() => { const r = rng(5), d = new Uint8Array(64 ** 3).map(() => r() * 256), t = new THREE.Data3DTexture(d, 64, 64, 64); t.format = THREE.RedFormat; t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })() },
};
const M = buildCathedral(); mark('model');
const glass0 = paintGlass(), atlas = new THREE.CanvasTexture(glass0), atlas2 = new THREE.CanvasTexture(paintInside(glass0));      // the second painting is for the eyes inside
atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8; atlas.minFilter = THREE.LinearMipmapLinearFilter; U.uAtlas.value = atlas; atlas2.colorSpace = THREE.SRGBColorSpace; atlas2.anisotropy = 8; atlas2.minFilter = THREE.LinearMipmapLinearFilter; mark('glass');

const flat = new THREE.ShaderMaterial({ uniforms: { uFront: U.uFront }, vertexShader: SH.PRE_V, fragmentShader: SH.DRAW_F, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 2 });      // made before the ink: things are drawn in the order their materials were made
const stone = new THREE.ShaderMaterial({ uniforms: U, vertexShader: SH.STONE_V, fragmentShader: SH.STONE_F, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 2 });
const body = new THREE.Group(), church = new THREE.Mesh(M.geo, stone); church.frustumCulled = false; body.add(church);
const preMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: SH.PRE_V, fragmentShader: SH.PRE_F, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 2 });
const doors = M.doors.map((d) => { const m = new THREE.Mesh(d.geo, stone); m.position.set(d.x, 0, d.z); m.frustumCulled = false; body.add(m); m.userData.s = d.s; return m; });
scene.add(body);

// ---- ink ---------------------------------------------------------------------------------------------------------
const clip = [new THREE.Plane(V(0, -1, 0), 99), new THREE.Plane(V(0, 0, -1), 99), new THREE.Plane(V(1, 0, 0), 99), new THREE.Plane(V(0, 1, 0), 1)];
const under = new THREE.Plane(V(0, -1, 0), 0);
const lineMat = (color, w, extra = {}) => new LineMaterial({ color, linewidth: w, clipping: true, ...extra });
const PENS = PHONE && FOLD ? [1.0, 0.55] : [1.55, 0.8], fat = M.lines.map((a) => { const g = new LineSegmentsGeometry(); g.setPositions(a); return g; });
const ink = fat.map((g, i) => { const l = new LineSegments2(g, lineMat(0x1a1612, PENS[i], { clippingPlanes: clip })); l.frustumCulled = false; body.add(l); return l; });
ink.forEach((l) => l.material.color.setRGB(0.022, 0.018, 0.015));
const trace = new LineSegments2(fat[0], lineMat(0x1a1612, 0.8, { clippingPlanes: [under], transparent: true, opacity: 0.13, depthWrite: false })); trace.material.color.setRGB(0.05, 0.03, 0.02); trace.frustumCulled = false; scene.add(trace);

// ---- render the three drawings from the model ---------------------------------------------------------------------
const PPM = Math.min(PHONE ? 26 : 40, Math.floor(renderer.capabilities.maxTextureSize / 80));
// seen flat, the leaves of a capital fold into a scribble and a round pillar has no sides at all. The section gets both drawn clean, the way a draughtsman would
function pillars() {
  const g = new THREE.Group(), P = [], L = [], X = 0.6, quad = (z, w, y0, y1) => P.push(X, y0, z + w, X, y1, z + w, X, y1, z - w, X, y0, z + w, X, y1, z - w, X, y0, z - w), seg = (z0, y0, z1, y1) => L.push(X - 0.3, y0, z0, X - 0.3, y1, z1);
  for (const z of [6, 14, 20, 26, 32, 38, 44]) { const big = z < 15, r = big ? 1.02 : 0.72, c = big ? 1.5 : 1.24; quad(z, c + 0.06, 7.36, 8.32); quad(z, r, 0.4, 7.4); quad(z, 0.62, 8.76, 21.4); seg(z - r - 0.34, 0.42, z + r + 0.34, 0.42); seg(z - r - 0.2, 0.92, z + r + 0.2, 0.92); seg(z - r - 0.07, 7.4, z + r + 0.07, 7.4);
    for (const s of [-1, 1]) { seg(z + s * r, 0.92, z + s * r, 7.4); seg(z + s * (r + 0.34), 0.05, z + s * (r + 0.34), 0.42); seg(z + s * (r + 0.27), 0.42, z + s * (r + 0.2), 0.92); seg(z + s * 0.34, 8.78, z + s * 0.34, 21.4); let a = [r, 7.46]; for (let i = 1; i <= 7; i++) { const u = i / 7, b = [r + (c - r) * u ** 2.4, 7.46 + 0.84 * u]; seg(z + s * a[0], a[1], z + s * b[0], b[1]); a = b; } } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })), lg = new LineSegmentsGeometry(); lg.setPositions(L); const l = new LineSegments2(lg, ink[1].material); m.frustumCulled = l.frustumCulled = false; g.add(m, l); return g;
}
function drawing(w, h, place, cut, k, extra) {
  const W = Math.round(w * PPM), H = Math.round(h * PPM), rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 16 });
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 400); place(cam); cam.updateMatrixWorld();
  U.uFront.value.set(...cut); setClip();
  ink.forEach((l, i) => { l.material.resolution.set(W, H); l.material.linewidth = [0.1, 0.055][i] * PPM * k; });
  if (extra) body.add(extra); scene.remove(trace); renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(body, cam); renderer.setRenderTarget(null); if (extra) body.remove(extra);
  scene.add(trace); return rt.texture;
}
function setClip() { const f = U.uFront.value; clip[0].constant = f.y; clip[1].constant = f.z; clip[2].constant = -f.x; }
const cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2, W = S.x1 - S.x0, L = S.z1 - S.z0, H = S.h;
for (const m of [church, ...doors]) m.material = flat;
const DRAW = [
  drawing(W, L, (c) => { c.position.set(cx, 200, cz); c.up.set(0, 0, -1); c.lookAt(cx, 0, cz); }, [-99, 4, 99], 1),
  drawing(W, H, (c) => { c.position.set(cx, H / 2, 200); c.lookAt(cx, H / 2, 0); }, [-99, 99, 99], 1),
  drawing(L, H, (c) => { c.position.set(-200, H / 2, cz); c.lookAt(0, H / 2, cz); }, [0, 99, 99], 1, pillars()),
]; for (const m of [church, ...doors]) m.material = stone; flat.dispose(); M.slim(); mark('drawings');

// ---- the sheet: a floor and two walls on hinges -------------------------------------------------------------------
const NPPM = PHONE ? 16 : 26, notes = [];
const sheetMat = (i, w, h) => new THREE.ShaderMaterial({ vertexShader: SH.SHEET_V, fragmentShader: SH.SHEET_F, side: THREE.DoubleSide, uniforms: { ...U, uInk: { value: DRAW[i] }, uNotes: { value: null }, uMirror: { value: null }, uMirrorOn: { value: 0 }, uSheet: { value: i }, uDraw: SU.uDraw, uBox: SU.uBox, uLit: SU.uLit, uInside: SU.uInside, uRes: SU.uRes, uSize: { value: new THREE.Vector2(w, h) }, uFlatN: { value: V(0, 1, 0) } } });
const SU = { uDraw: { value: 0 }, uBox: { value: 0 }, uLit: { value: 0 }, uInside: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uFold: { value: 0 } };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const floorG = plane(W, L); floorG.rotateX(-Math.PI / 2); floorG.translate(cx, 0, cz);
const floor = new THREE.Mesh(floorG, sheetMat(0, W, L));
const backG = plane(W, H); backG.translate(cx, H / 2, 0); const back = new THREE.Mesh(backG, sheetMat(1, W, H)); back.position.z = S.z0;
const sideG = plane(L, H); sideG.translate(0, H / 2, 0); sideG.rotateY(-Math.PI / 2); sideG.translate(0, 0, cz); const side = new THREE.Mesh(sideG, sheetMat(2, L, H)); side.position.x = S.x1;
const sheets = [floor, back, side]; sheets.forEach((m) => { m.frustumCulled = false; scene.add(m); });
const desk = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: SH.DESK_V, fragmentShader: SH.DESK_F, side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uFold: SU.uFold } })); desk.frustumCulled = false; desk.renderOrder = -10; scene.add(desk);

// ---- the three red fronts and the lines that meet -----------------------------------------------------------------
const RED = new THREE.Color(0.60, 0.045, 0.03);
const dyn = (n, w) => { const g = new LineSegmentsGeometry(), a = new Float32Array(n * 6); g.setPositions(a); const m = lineMat(0xffffff, w, { transparent: true, depthWrite: false }); m.color.copy(RED); const l = new LineSegments2(g, m); l.frustumCulled = false; l.userData.a = a; scene.add(l); return l; };
const frame = dyn(12, 1.6), beams = dyn(M.keys.length * 3, 1.15);
const put = (l) => { const b = l.geometry.attributes.instanceStart.data; b.array.set(l.userData.a); b.needsUpdate = true; };
const fills = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false })); m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; });
const dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { uS: { value: 10 } }, vertexShader: 'attribute float on; varying float o; uniform float uS; void main(){ o=on; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_PointSize=uS*(.4+.6*min(on,1.))*(1.+1.6*smoothstep(1.,0.,on)); }', fragmentShader: 'varying float o; void main(){ float d=length(gl_PointCoord-.5)*2.; float r=smoothstep(1.,.86,d)*smoothstep(.62,.72,d)+smoothstep(.34,.24,d); if(o<=0.||r<.02) discard; gl_FragColor=vec4(.60,.045,.03,r*min(o,1.)); }' }));
dots.geometry.setAttribute('position', new THREE.Float32BufferAttribute(M.keys.flatMap((k) => k.toArray()), 3)); dots.geometry.setAttribute('on', new THREE.Float32BufferAttribute(new Float32Array(M.keys.length), 1)); dots.frustumCulled = false; scene.add(dots);

// ---- blocks climbing out of the plan ------------------------------------------------------------------------------
const mason = makeMason({ M, U, scene, PHONE }); mark('scene');

// ---- carved stone, set once the wall behind it stands
const decoMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: SH.DECO_V, fragmentShader: SH.DECO_F, side: THREE.DoubleSide }), decoSh = new THREE.ShaderMaterial({ uniforms: U, vertexShader: SH.DECO_SH, fragmentShader: SH.DEPTH_F, side: THREE.DoubleSide });
figure.coarse = PHONE ? 1 : 0; const carved = [], town = [], inner = [], helper = hire(globalThis.__code);
// what the first picture doesn't need is set later, piece by piece, while the sheet is resting
const LATE = [() => { const l = carveOutside(decoMat, M, PHONE); l.forEach((m) => { m.visible = false; body.add(m); }); carved.push(...l); mark('carved'); }, () => town.push(...makeTown({ U, scene, PHONE })), () => { inner.push(...makeInside({ U, scene, PHONE })); mark('inside'); }];

// ---- the sun's own view, for the shadows outside ------------------------------------------------------------------
const sunCam = new THREE.OrthographicCamera(-52, 52, 52, -52, 1, 260); { const c = V(0, 22, 22); sunCam.position.copy(c).addScaledVector(U.uSunDir.value, 130); sunCam.lookAt(c); sunCam.updateMatrixWorld(); U.uShadowM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); }
const SMAP = SH.SHADOW, shadowRT = new THREE.WebGLRenderTarget(SMAP, SMAP, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const shadowClip = new THREE.Plane(V(0, -1, 0), 0), shadowMat = new THREE.ShaderMaterial({ vertexShader: '#include <clipping_planes_pars_vertex>\nvoid main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}', fragmentShader: 'precision highp float;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\ngl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.); }', side: THREE.DoubleSide, clipping: true, clippingPlanes: [shadowClip] });
// and its view of the town. Drawn again only while the houses stand up
const TN = PHONE ? 1536 : 3072, townRT = new THREE.WebGLRenderTarget(TN, TN, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), townCam = new THREE.OrthographicCamera(-96, 96, 82, -70, 1, 420); { const c = V(0, 6, 38); townCam.position.copy(c).addScaledVector(U.uSunDir.value, 210); townCam.lookAt(c); townCam.updateMatrixWorld(); townCam.updateProjectionMatrix(); U.uTownM.value.multiplyMatrices(townCam.projectionMatrix, townCam.matrixWorldInverse); }
let townKey = -1; function townShadows(T) { const g = town[0] && town[0].userData.cast, k = Math.min(T, 19.6); if (!g || T < 16.4 || k === townKey) return; townKey = k; U.uTown.value = null; U.uTownN.value = 0; renderer.setRenderTarget(townRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(g, townCam); renderer.setRenderTarget(null); U.uTown.value = townRT.texture; U.uTownN.value = TN; }
// how long after the wall a carved piece may come: the lower ones wait, the ones at the top don't (the same rule as in the shader)
const lateOf = (m) => m.userData.late ??= 0.5 * ss(58, 10, Math.max(...Array.from({ length: m.geometry.attributes.iA.count }, (_, i) => m.geometry.attributes.iA.getY(i))));
// the town from straight above, once: the ground is inked with it before the houses stand up
let mapped = false; function plan() { const g = town[0] && town[0].userData.cast; if (!g) return; mapped = true; const n = PHONE ? 1024 : 2048, rt = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), c = new THREE.OrthographicCamera(-150, 150, 150, -150, 1, 101); c.position.set(0, 90, 30); c.up.set(0, 0, -1); c.lookAt(0, 0, 30); c.updateMatrixWorld();
  const was = U.uT.value; U.uT.value = 60; renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(g, c); renderer.setRenderTarget(null); U.uT.value = was; first.U.uMap.value = rt.texture; first.U.uMapB.value.set(-150, 180, 300, -300); }
let shadowAtY = -1;
function shadows(y) {
  y = Math.min(Math.max(y, 0), 70); const swing = Math.round(io(21.1, 23.8, U.uT.value) * 24) / 24, key = y + Math.min(U.uT.value, 18.6) * 1e3 + swing * 1e6;      // the doors open in 24 steps here, so the light behind them is the same whichever way you got there
  if (Math.abs(key - shadowAtY) < 1e-3) return; shadowAtY = key; shadowClip.constant = y; const vis = ink.map((l) => l.visible); ink.forEach((l) => (l.visible = false));
  body.overrideMaterial = null; const was = church.material; church.material = shadowMat; const turn = doors.map((d) => d.rotation.y); doors.forEach((d) => { d.material = shadowMat; d.rotation.y = d.userData.s * swing * -1.86; }); const cv = carved.map((d) => d.visible); carved.forEach((d) => { d.material = decoSh; d.visible = U.uT.value > Math.max(10.5, d.userData.t + lateOf(d) - 0.01); });      // the carvings always throw their shadow, also when you jumped straight inside
  U.uShadow.value = null; renderer.setRenderTarget(shadowRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(body, sunCam); if (mason.blocks.visible) { const B = mason.blocks.children, m = B[0].material; B.forEach((b) => (b.material = mason.shade)); renderer.render(mason.blocks, sunCam); B.forEach((b) => (b.material = m)); } renderer.setRenderTarget(null);
  church.material = was; doors.forEach((d, i) => { d.material = was; d.rotation.y = turn[i]; }); carved.forEach((d, i) => { d.material = decoMat; d.visible = cv[i]; }); ink.forEach((l, i) => (l.visible = vis[i])); U.uShadow.value = shadowRT.texture;
}

// ---- the picture: colour, contact shade, coloured air, glow -------------------------------------------------------
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const quadScene = new THREE.Scene(); quadScene.add(quad);
const HF = { type: THREE.HalfFloatType, depthBuffer: false }, rtMain = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
const mk = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { ...HF, ...o }), rtAO = mk(), rtAO2 = mk(), rtRay = mk(), rtRay2 = mk(), rtB = mk(), rtB2 = mk(), rtC = mk(), rtC2 = mk(), rtMir = mk({ depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
floor.material.uniforms.uMirror.value = rtMir.texture;
const pm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: SH.QUAD_V, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
const inv = { value: new THREE.Matrix4() }, dep = { value: rtMain.depthTexture };
const mAO = pm(SH.AO_F, { uDepth: dep, uInv: inv, uCam: U.uCam, uTexel: { value: new THREE.Vector2() }, uK: { value: 1 }, uRad: { value: 0.7 } }), mRay = pm(SH.RAY_F, { uDepth: dep, uInv: inv, uCam: U.uCam, uAtlas: U.uAtlas, uGlow: U.uGlow, uTime: U.uTime, uSteps: { value: PHONE ? 22 : 32 } });
const mBlurD = pm(SH.BLURD_F, { uTex: { value: null }, uDir: { value: new THREE.Vector2() }, uDepth: dep, uInv: inv }), mBlur = pm(SH.BLUR_F, { uTex: { value: null }, uDir: { value: new THREE.Vector2() } }), mBright = pm(SH.BRIGHT_F, { uTex: { value: rtMain.texture } });
const mFinal = pm(SH.FINAL_F, { uTex: { value: rtMain.texture }, uAO: { value: rtAO.texture }, uRays: { value: rtRay.texture }, uBloom: { value: rtB.texture }, uBloom2: { value: rtC.texture }, uAOk: { value: 0 }, uRayK: { value: 0 }, uBloomK: { value: 0 }, uIn: { value: 0 }, uTime: U.uTime, uExp: { value: 1 }, uFlash: { value: 0 }, uOut: { value: 0 } });
function pass(mat, rt) { quad.material = mat; renderer.setRenderTarget(rt); renderer.render(quadScene, quadCam); }
function blur(a, b, r = 1, m = mBlur) { for (const [s, d, x, y] of [[a, b, r / a.width, 0], [b, a, 0, r / a.height]]) { m.uniforms.uTex.value = s.texture; m.uniforms.uDir.value.set(x, y); pass(m, d); } }

let DPR = Q.has('dpr') ? +Q.get('dpr') : Math.min(devicePixelRatio || 1, PHONE ? 2 : 1.75), LOW = DPR, CLIMB = DPR, FINE = Q.has('dpr') ? DPR : Math.min(devicePixelRatio || 1, 2), vw = 1, vh = 1, bw = 1, bh = 1;
function resize() { { const a = innerWidth / innerHeight; CAPS[2][0] = 14.55 - SK + (a < 1 ? -0.2 : clamp((1.78 - a) * 2.8, 0, 0.6)); }      // the line waits until the paper has moved out of its way
 
  vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(DPR); renderer.setSize(vw, vh, false); bw = Math.round(vw * DPR); bh = Math.round(vh * DPR);
  rtMain.setSize(bw, bh); const h = [bw >> 1, bh >> 1], q = [bw >> 2, bh >> 2], e = [bw >> 4, bh >> 4]; for (const r of [rtAO, rtAO2]) r.setSize(...h); for (const r of [rtRay, rtRay2]) r.setSize(Math.round(bw / 3), Math.round(bh / 3)); rtMir.setSize(...h); for (const r of [rtB, rtB2]) r.setSize(...q); for (const r of [rtC, rtC2]) r.setSize(...e);
  [...ink, trace, frame, beams].forEach((l) => l.material.resolution.set(bw, bh)); ink.forEach((l, i) => (l.material.linewidth = PENS[i] * DPR)); trace.material.linewidth = 0.8 * DPR; frame.material.linewidth = 1.6 * DPR; beams.material.linewidth = 1.1 * DPR; dots.material.uniforms.uS.value = 15 * DPR;
  SU.uRes.value.set(bw, bh); mAO.uniforms.uTexel.value.set(1 / h[0], 1 / h[1]); camera.aspect = vw / vh; KEYS = null; dirty = true;
}

// ---- the camera -----------------------------------------------------------------------------------------------------
// a key is what it looks at, from which side, how much of the world it holds, and through which lens
let KEYS = null, dirty = true;
const dirOf = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
function pose(cam, k) {
  const el = Math.min(k.el, Math.PI / 2 - 1e-4), d = k.size / Math.tan(k.fov * Math.PI / 360) / 2; cam.fov = k.fov; cam.position.copy(k.look).addScaledVector(dirOf(k.az, el), d);
  cam.up.set(0, 1, 0); if (el > 1.2) cam.up.set(-Math.sin(k.az), 0, -Math.cos(k.az)).lerp(V(0, 1, 0), 1 - (el - 1.2) / (Math.PI / 2 - 1.2)).normalize(); cam.lookAt(k.look);
  cam.near = Math.max(0.06, d - 170); cam.far = d + 420; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function fit(pts, az, el, fov, box) {      // box: left, right, bottom, top of the free part of the frame, in clip units
  const k = { look: V(0, 15, 20), az: az * Math.PI / 180, el: el * Math.PI / 180, fov, size: 120 }, c = new THREE.PerspectiveCamera(fov, vw / vh, 1, 9000), q = V(0, 0, 0), r = V(0, 0, 0), u = V(0, 0, 0);
  for (let i = 0; i < 24; i++) {
    pose(c, k); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { q.copy(p).project(c); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const s = Math.max((x1 - x0) / (box[1] - box[0]), (y1 - y0) / (box[3] - box[2])); r.setFromMatrixColumn(c.matrixWorld, 0); u.setFromMatrixColumn(c.matrixWorld, 1);
    const hh = k.size / 2; k.look.addScaledVector(r, ((x0 + x1) / 2 - (box[0] + box[1]) / 2 * s) * hh * vw / vh).addScaledVector(u, ((y0 + y1) / 2 - (box[2] + box[3]) / 2 * s) * hh); k.size *= lerp(1, s, 0.9);
  } return k;
}
const from = (p, l, fov) => { const d = p.clone().sub(l), n = d.length(); return { look: l, az: Math.atan2(d.x, d.z), el: Math.asin(d.y / n), fov, size: 2 * n * Math.tan(fov * Math.PI / 360) }; };
const walk = (x, y, z, yaw, up, fov, n) => { const az = yaw * Math.PI / 180, el = -up * Math.PI / 180; return { look: V(x, y, z).addScaledVector(dirOf(az, el), -n), az, el, fov, size: 2 * n * Math.tan(fov * Math.PI / 360) }; };      // standing at a point, looking that way
const makeKeys = () => { const k = firstKeys(); return opening ? opening.keys(k) : k; };
function firstKeys() {
  const tall = vw / vh < 0.9, flat = [V(S.x0, 0, S.z1), V(S.x1 + H, 0, S.z1), V(S.x0, 0, S.z0 - H), V(S.x1 + H, 0, S.z0 - H)], bx = [-18.5, 18.5], b = [];
  for (const x of bx) for (const z of [-8, 53]) b.push(V(x, 0, z), V(x, 38, z)); b.push(V(-9.4, 63.6, 47), V(9.4, 63.6, 47), V(0, 57, 10));
  const room = [V(S.x0, 0, S.z1), V(S.x1, 0, S.z1), V(S.x0, 0, S.z0), V(S.x0, H, S.z0), V(S.x1, H, S.z0), V(S.x1, H, S.z1)];
  const bA = tall ? [-0.9, 0.9, -0.72, 0.42] : [-0.34, 0.93, -0.8, 0.86], bB = tall ? [-0.96, 0.96, -0.76, 0.6] : [-0.42, 0.95, -0.82, 0.88], bC = tall ? [-0.92, 0.92, -0.72, 0.58] : [-0.3, 0.86, -0.74, 0.88];
  const F = tall ? 76 : 56;
  const folding = (T) => { const a = (1 - io(2.3, 5.3, T)) * Math.PI / 2, b = (1 - io(2.9, 6.0, T)) * Math.PI / 2, y = H * Math.cos(a), z = S.z0 - H * Math.sin(a), y2 = H * Math.cos(b), x = S.x1 + H * Math.sin(b); return [V(S.x0, 0, S.z1), V(S.x1, 0, S.z1), V(S.x0, 0, S.z0), V(S.x0, y, z), V(S.x1, y, z), V(x, y2, S.z0), V(x, y2, S.z1)]; };
  return [
    [0, fit(flat, 0, 90, 4, bA)], [2.2, fit(flat, 0, 90, 4, bA)],
    [3.3, fit(folding(3.3), -7, 80, 5, bB)], [4.35, fit(folding(4.35), -19, 57, 8, bB)], [6.4, fit(room, -36, 27, 15, bB)], [9.6, fit(room, -40, 23, 18, bB)],
    [12.4, fit([...b, V(S.x0, 0, S.z1)], -36, 13, 26, bC)], [16.4, fit([...b, V(S.x0 + 6, 0, S.z1)], -24, 9, 32, bC)],
    [18.0, fit([...b, V(S.x0 + 14, 0, S.z1)], -20, 5.5, 36, bC)],
    [19.7, fit(b, -15, 2.6, 44, tall ? [-0.94, 0.94, -0.70, 0.66] : [-0.24, 0.66, -0.80, 0.90])],
    [21.5, from(V(-7.5, 3.4, 84), V(tall ? 0 : -2.4, 14, 48), tall ? 62 : 50)],
    [23.0, from(V(-1.0, 2.6, 61), V(0.1, 5.6, 46), tall ? 70 : 54)],
    // in at eye height, down the middle between the chairs, up into the vault, and round to the rose
    [25.2, walk(-0.5, 2.7, 46.5, -3, 6, F, 9)], [28.2, walk(-0.3, 2.5, 40, 0, 9, F, 6)], [31.4, walk(0, 2.2, 31, 0, 9, F, 3)], [34.4, walk(0, 2.1, 21.5, 0, 13, F, 2)],
    [36.7, walk(0, 2.2, 13.6, 7, 28, F + 4, 2)], [38.5, walk(1.6, 2.2, 10.8, 48, 41, F + 7, 2)], [40.0, walk(3.4, 2.2, 10.0, 84, 39, F + 7, 2)], [40.9, walk(3.3, 2.2, 10.0, 94, 38, F + 7, 2)], [43.1, walk(0, 2.5, 9.6, 178, 17, F + 4, 2)], [45.4, walk(0, 2.5, 12.6, 180, 14.5, F, 2)],
  ];
}
// a smooth curve through the keys, one channel at a time (monotone, so nothing swings past its key)
const CH = [(k) => k.look.x, (k) => k.look.y, (k) => k.look.z, (k) => k.az, (k) => k.el, (k) => Math.log(k.size), (k) => Math.log(k.fov)];
function camAt(T) {
  KEYS ||= makeKeys(); if (!KEYS.early || T > 11.3) return along(KEYS, T); const a = along(KEYS.early, T); if (T < 9.6) return a; const b = along(KEYS, T), w = ss(9.6, 11.3, T), l = lerp(a.size, b.size, w); a.look.lerp(b.look, w); return { look: a.look, az: lerp(a.az, b.az, w), el: lerp(a.el, b.el, w), size: l, fov: lerp(a.fov, b.fov, w) };
}
function along(KEYS, T) {
  const n = KEYS.length; T = clamp(T, 0, KEYS[n - 1][0] - 1e-6); let i = 0; while (i < n - 2 && KEYS[i + 1][0] <= T) i++;
  const t0 = KEYS[i][0], h = KEYS[i + 1][0] - t0, u = (T - t0) / h, o = CH.map((c) => {
    const val = (j) => c(KEYS[j][1]), sl = (j) => (val(j + 1) - val(j)) / (KEYS[j + 1][0] - KEYS[j][0]), tan = (j) => { if (j === 0 || j === n - 1) return 0; const a = sl(j - 1), b = sl(j); if (a * b <= 0) return 0; const w1 = 2 * (KEYS[j + 1][0] - KEYS[j][0]) + KEYS[j][0] - KEYS[j - 1][0], w2 = KEYS[j + 1][0] - KEYS[j][0] + 2 * (KEYS[j][0] - KEYS[j - 1][0]); return (w1 + w2) / (w1 / a + w2 / b); };
    const a = val(i), b = val(i + 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * tan(i + 1); });
  return { look: V(o[0], o[1], o[2]), az: o[3], el: o[4], size: Math.exp(o[5]), fov: Math.exp(o[6]) };
}

const first = FOLD && Q.get('first') !== 'old' ? makeFirst({ PHONE, back: U.uBack, tall: () => vw / vh < 0.9 }) : null, par = { x: 0, y: 0, tx: 0, ty: 0 };      // ?first=old shows the slate table from before
const opening = FOLD ? makeFold({ first, asp: () => vw / vh, S, U, SU, M, scene, body, church, ink, sheets, renderer, fit, PHONE, desk, tall: () => vw / vh < 0.9, dpr: () => DPR }) : null; if (opening) { document.body.classList.add('fold'); mark('fold'); }
// the finished church, cut into boxes: only what stands in the frame is drawn, first its depth, then its stone
const parts = [], pres = []; LATE.push(() => { const whole = weld(M.geo); church.geometry = whole; boxes(whole, (x, y, z) => (y > 29 ? 90 : (y > 14.5 ? 45 : 0) + (x < -6.2 ? 0 : x > 6.2 ? 30 : 15)) + clamp(Math.floor((z + 8) / 12), 0, 5)).forEach((g) => { const a = new THREE.Mesh(g, stone), b = new THREE.Mesh(g, preMat); a.renderOrder = 4; b.renderOrder = -9; body.add(a, b); parts.push(a, b); pres.push(b); }); });

// ---- the story ------------------------------------------------------------------------------------------------------
const END = 45.4 - SK, CHAP = [[0, 'Sheet'], [2.4, 'Fold'], [6.2, 'Agree'], [10.4, 'Stone'], [16.2, 'Place'], [24.2, 'Inside']];
const CAPS = [
  [2.9, 6.0, 'One sheet, three drawings', 'The front and the section fold up from the plan.'],
  [6.5, 10.0, 'They have to agree', 'Where all three lines cross, there is a church.'],
  [14.45, 15.85, 'Stone climbs out of the lines', 'Block by block.'],
  [15.95, 17.3, 'The paper becomes the place', 'Walls to sky, plan to ground.'],
  [30.5, 34.6, 'You are standing on the drawing', 'The brass lines in the floor are the vault overhead.'],
];
if (opening) { CHAP.splice(0, 3, ...COPY.chap); CHAP.slice(2).forEach((c) => (c[0] -= SK)); CAPS.splice(0, 2, ...COPY.caps.map((c) => [c[0] + SK, c[1] + SK, c[2], c[3]])); CAPS.forEach((c) => { c[0] -= SK; c[1] -= SK; }); }
const look = { x: 0, y: 0, tx: 0, ty: 0 };
function apply(T, clock) {
  T += SK;
  U.uTime.value = clock; SU.uDraw.value = ss(-1.5, 1.9, T);
  const f1 = io(2.3, 5.3, T), f2 = io(2.9, 6.0, T), fold = (f1 + f2) / 2; back.rotation.x = -(1 - f1) * Math.PI / 2; side.rotation.z = -(1 - f2) * Math.PI / 2; SU.uLit.value = fold; SU.uFold.value = fold;
  const p = ss(6.1, 10.2, T), box = opening ? 0 : ss(6.0, 6.4, T) * (1 - ss(10.0, 10.8, T)), F = U.uFront.value, done = T > 10.3;
  F.set(lerp(S.x1, -20.5, p), lerp(0, 65, p), lerp(S.z0, 55, p)); if (done) F.set(-99, 99, 99); setClip(); SU.uBox.value = box; body.visible = T > 6.0;
  const rise = riseAt(T); U.uRise.value = rise; U.uT.value = T; const full = rise >= 69.9;
  clip[3].constant = -Math.max(rise - 1.4, -1); under.constant = rise - 1.4; trace.visible = rise > 0; mason.blocks.visible = mason.dust.visible = T > 9.2 && T < 17.4; mason.at(T); U.uAtlas.value = T > 16.05 ? atlas2 : atlas; carved.forEach((m) => (m.visible = T > Math.max(10.5, m.userData.t + lateOf(m) - 1.26) && T < 24.7)); ink.forEach((l) => (l.visible = !full)); town.forEach((m, i) => (m.visible = T > 16.5 && (T < 24.7 || (T > 39 && (i < 2 || m.userData.folk))) && !(m.userData.high && T > 21))); inner.forEach((m) => (m.visible = T > 21));
  U.uWash.value = ss(16.0, 19.8, T); back.visible = side.visible = U.uWash.value < 1; U.uGlow.value = ss(21.4, 25.4, T);
  const open = io(21.1, 23.8, T); doors.forEach((d) => (d.rotation.y = d.userData.s * open * -1.86));
  parts.forEach((m) => (m.visible = false)); church.visible = true; if (rise > 0) shadows(rise); if (T > 16.4 && (T < 24.7 || T > 38.9)) townShadows(T); { const on = T > 17.2; church.visible = !on; parts.forEach((m) => (m.visible = on && (T < 25.6 || m.geometry.userData.low < 28.6))); } desk.renderOrder = T > 19.9 ? 6 : -10;
  if (first && !mapped && T > 12 && T < 18) plan();
  const fx_ = opening && opening.apply(T);
  // red
  const fx = F.x, fy = F.y, fz = F.z, ln = frame.userData.a, x1 = S.x1, z0 = S.z0; frame.visible = beams.visible = dots.visible = box > 0.001; fills.forEach((m) => (m.visible = frame.visible));
  if (frame.visible) {
    const c = [[fx, fy, z0], [x1, fy, z0], [x1, fy, fz], [fx, fy, fz], [fx, 0.02, z0], [fx, 0.02, fz], [x1, 0.02, fz]], e = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 3], [5, 6], [6, 2]]; ln.fill(0); e.forEach(([a, b], i) => ln.set([...c[a], ...c[b]], i * 6)); put(frame); frame.material.opacity = 0.9 * box;
    const set = (m, o, u, v) => { m.matrix.makeBasis(V(...u), V(...v), V(0, 0, 0).crossVectors(V(...u), V(...v)).normalize()).setPosition(o[0], o[1], o[2]); m.matrixWorldNeedsUpdate = true; m.material.opacity = 0.045 * box; };
    set(fills[0], [(fx + x1) / 2, fy, (z0 + fz) / 2], [x1 - fx, 0, 0], [0, 0, fz - z0]); set(fills[1], [(fx + x1) / 2, fy / 2, fz], [x1 - fx, 0, 0], [0, fy, 0]); set(fills[2], [fx, fy / 2, (z0 + fz) / 2], [0, 0, fz - z0], [0, fy, 0]);
    const on = dots.geometry.attributes.on; M.keys.forEach((k, i) => { const o = i * 18; beams.userData.a.set([k.x, 0.03, k.z, k.x, Math.min(k.y, fy), k.z, k.x, k.y, z0 + 0.05, k.x, k.y, Math.min(k.z, fz), x1 - 0.05, k.y, k.z, Math.max(k.x, fx), k.y, k.z], o); const late = Math.min((fy - k.y) / 65, (fz - k.z) / 66, (k.x - fx) / 48.5); on.setX(i, late > 0 ? clamp(late / 0.04) * box : 0); }); on.needsUpdate = true; put(beams); beams.material.opacity = 0.75 * box;
  }
  const k = camAt(T); if (first && T > 8 && T < 17.7) { if (aimed !== KEYS) { aimed = KEYS; const c = new THREE.PerspectiveCamera(); mason.aim((t) => { pose(c, camAt(t)); return c; }); } k.el += mason.jolt(T) * 0.0011; } if (first && T < SK + 1) { const w = 1 - ss(SK, SK + 0.9, T); k.az -= par.x * 0.055 * w; k.el += par.y * 0.035 * w; } const inn = ss(23.6, 25.6, T); if (T > 24.2) { const w = ss(24.2, 26.2, T); k.az -= look.x * w; k.el -= look.y * w; }
  if (T > 24.2) { const d0 = camAt(T), c0 = new THREE.PerspectiveCamera(); pose(c0, d0); pose(camera, k); camera.position.copy(c0.position); const dv = dirOf(k.az, k.el).negate(); camera.lookAt(c0.position.clone().add(dv)); camera.updateMatrixWorld(); } else pose(camera, k);
  if (T > 16.4 && T < 22) { camera.near = Math.max(camera.near, 1.2); camera.far += 1100; camera.updateProjectionMatrix(); }          // out in the open you see as far as the woods
  // breath: a hand-held drift, only inside
  if (inn > 0) { camera.position.y += Math.sin(clock * 0.9) * 0.02 * inn; camera.position.x += Math.sin(clock * 0.53) * 0.03 * inn; camera.updateMatrixWorld(); }
  eye.copy(camera.position); U.uPx.value = 2 * Math.tan(camera.fov * Math.PI / 360) / bh; desk.renderOrder = T > 11 ? 60 : -10;      /* ground and sky go last, so they are only worked out where nothing stands in front */ desk.position.copy(eye); desk.scale.setScalar(camera.far * 0.5);
  const M_ = mFinal.uniforms; M_.uIn.value = inn; M_.uAOk.value = Math.max(ss(6, 10, T) * 0.45, ss(11, 15, T) * 0.95); M_.uRayK.value = inn; M_.uBloomK.value = 0.34 * inn; M_.uExp.value = 1.55; M_.uOut.value = ss(16.6, 19.4, T); mAO.uniforms.uRad.value = lerp(1.5, 0.55, inn); if (fx_) { M_.uFlash.value = fx_.flash; M_.uBloomK.value = Math.max(M_.uBloomK.value, fx_.bloom); M_.uAOk.value = Math.max(fx_.ao, ss(11, 15, T) * 0.95); } mAO.uniforms.uK.value = 0.5 / Math.tan(camera.fov * Math.PI / 360) * vh / vw;
  SU.uInside.value = inn; hud(T - SK); if (first) { first.hud(T - SK, T - SK > 0.35 && T - SK < 5.72, driftAt(T)); }
}
let aimed = null;
const mirCam = new THREE.PerspectiveCamera(); mirCam.matrixAutoUpdate = false; mirCam.matrixWorldAutoUpdate = false; const FLIP = new THREE.Matrix4().makeScale(1, -1, 1);
// standing in the square, half of everything is outside the frame or behind the church. It isn't sent to the graphics chip
const FR = new THREE.Frustum(), PV = new THREE.Matrix4(), BX = new THREE.Box3(); let out_ = [];
function unseen(on) {
  if (!on) { for (const m of out_) m.layers.mask = 1; out_ = []; return; } const T = U.uT.value, E = camera.position;
  // while the stones climb you never see the far side: the church itself stands in the way
  if (T > 10.4 && T < 17.4 && first && !ALL.on) { for (const m of carved) { const b = m.geometry.boundingBox; if (m.visible && b && b.min.x > 7 && b.max.y < 25 && b.max.z < 38) { m.layers.mask = 0; out_.push(m); } } return; }
  if (T < 17.4 || T > 24.7 || ALL.on) return; FR.setFromProjectionMatrix(PV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const list of [carved, town]) for (const m of list) { const b = m.geometry.boundingBox; if (!m.visible || !b || !m.frustumCulled) continue; BX.copy(b); if (list === town) BX.expandByScalar(4);
    let v = FR.intersectsBox(BX); if (v && E.z > 56 && BX.max.z < 44) { v = false; for (let i = 0; i < 8 && !v; i++) { const k = (E.z - 50) / (E.z - (i & 1 ? BX.max.z : BX.min.z)); v = Math.abs(E.x + ((i & 2 ? BX.max.x : BX.min.x) - E.x) * k) > 11.8 || E.y + ((i & 4 ? BX.max.y : BX.min.y) - E.y) * k > 26; } }
    if (!v) { m.layers.mask = 0; out_.push(m); } }
}
function render() {
  renderer.info.reset(); const inn = SU.uInside.value, sky = 0xb8a98c; renderer.setClearColor(sky, 1); inv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
  floor.material.uniforms.uMirrorOn.value = 0;
  if (inn > 0.01) {      // the building again, upside down under the floor
    mirCam.projectionMatrix.copy(camera.projectionMatrix); mirCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); mirCam.matrixWorld.multiplyMatrices(FLIP, camera.matrixWorld); mirCam.matrixWorldInverse.copy(mirCam.matrixWorld).invert(); const y = eye.y; eye.y = -y;
    const hide = [...sheets, trace, ...pres, ...inner.filter((m) => m.userData.dim), ...(U.uT.value < 38 ? [...carved, ...town] : town.filter((m) => m.userData.folk))];      // what the polished floor never shows clearly stays out of it
    const was = hide.map((m) => m.visible); hide.forEach((m) => (m.visible = false)); renderer.setRenderTarget(rtMir); renderer.clear(); renderer.render(scene, mirCam); hide.forEach((m, i) => (m.visible = was[i])); eye.y = y; floor.material.uniforms.uMirrorOn.value = 1;
  }
  // from the square only a wedge of the inside can be seen, through the open door. What stands outside that wedge is left out
  const E = camera.position; if (E.z > 50 && U.uT.value > 21) { const k = 1 / (E.z - 49); for (const m of inner) { const b = m.geometry.boundingBox; if (!b) continue; const f = E.z - b.min.z, w = f * k, n = (E.z - Math.min(b.max.z, 49)) * k; m.visible = b.min.x < E.x + Math.max((2.6 - E.x) * w, (2.6 - E.x) * n) && b.max.x > E.x + Math.min((-2.6 - E.x) * w, (-2.6 - E.x) * n) && b.min.y < E.y + Math.max((5 - E.y) * w, (5 - E.y) * n); } }
  unseen(true); renderer.setRenderTarget(rtMain); renderer.clear(); renderer.render(scene, camera); unseen(false);
  if (mFinal.uniforms.uAOk.value > 0) { pass(mAO, rtAO); blur(rtAO, rtAO2, 0.8, mBlurD); }
  if (inn > 0.01) { pass(mRay, rtRay); blur(rtRay, rtRay2, 1.2); }
  if (mFinal.uniforms.uBloomK.value > 0.003) { pass(mBright, rtB); mBlur.uniforms.uTex.value = rtB.texture; mBlur.uniforms.uDir.value.set(1 / rtB.width, 0); pass(mBlur, rtC); blur(rtB, rtB2, 1.3); blur(rtC, rtC2, 1.4); }
  pass(mFinal, null);
}

// ---- the page --------------------------------------------------------------------------------------------------------
const el = { cap: $('#cap'), h: $('#cap h2'), p: $('#cap p'), hero: $('#hero'), end: $('#end'), fill: $('#bar i'), chap: $('#chap'), play: $('#play'), bar: $('#bar') };
CHAP.forEach(([t, n], i) => { const b = document.createElement('button'); b.textContent = n; b.style.left = t / END * 100 + '%'; b.onclick = () => { story.to(t + (i ? 0.05 : 0)); }; el.chap.append(b); });
let capNow = -2;
function hud(T) {
  const i = CAPS.findIndex((c) => T >= c[0] && T < c[1]); if (i !== capNow) { capNow = i; if (i >= 0) { el.h.textContent = CAPS[i][2]; el.p.textContent = CAPS[i][3]; } el.cap.classList.toggle('on', i >= 0); }
  el.hero.classList.toggle('on', T < (opening ? 2.1 : 2.5)); el.end.classList.toggle('on', T > END - 1.6); document.body.classList.toggle('in', T + SK > 21.8); if (opening) { document.body.classList.toggle('fold', T + SK < 18.25); document.body.classList.toggle('moved', T > 1); document.body.classList.toggle('going', T > 0.04); }
  el.fill.style.transform = `scaleX(${T / END})`; let c = 0; CHAP.forEach(([t], j) => { if (T >= t) c = j; }); [...el.chap.children].forEach((b, j) => b.classList.toggle('on', j === c)); el.bar.setAttribute('aria-valuenow', T.toFixed(1));
}
const story = { T: 0, goal: 0, play: false, last: 0,
  to(t, play = this.play) { this.goal = this.T = clamp(t, 0, END); this.set(play); },
  set(p) { this.play = p; this.intro = false; if (p && this.T < 0) this.goal = this.T; if (p && this.goal >= END - 0.01) { this.T = this.goal = 0; } el.play.textContent = p ? 'Pause' : this.goal >= END - 0.01 ? 'Replay' : 'Play'; } };
el.play.onclick = () => story.set(!story.play);
$('#enter').onclick = () => story.set(true);
addEventListener('wheel', (e) => { e.preventDefault(); story.set(false); story.goal = clamp(story.goal + e.deltaY * 0.0042, 0, END); }, { passive: false });
let drag = null; const stage = $('#gl');
stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, g: story.goal, lx: look.tx, ly: look.ty, m: 0 }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.m && Math.hypot(dx, dy) > 6) drag.m = e.pointerType === 'mouse' ? 1 : Math.abs(dy) > Math.abs(dx) ? 2 : 1; if (drag.m === 1) { look.tx = clamp(drag.lx + dx / vw * 2.2, -2.9, 2.9); if (e.pointerType === 'mouse') look.ty = clamp(drag.ly + dy / vh * 1.4, -0.7, 0.8); } else if (drag.m === 2) { story.set(false); story.goal = clamp(drag.g - dy / vh * 9, 0, END); } });
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => (drag = null));
const scrub = (e) => { const r = el.bar.getBoundingClientRect(); story.set(false); story.goal = clamp((e.clientX - r.left) / r.width) * END; };
el.bar.addEventListener('pointerdown', (e) => { el.bar.setPointerCapture(e.pointerId); el.bar.onpointermove = scrub; scrub(e); }); el.bar.addEventListener('pointerup', () => (el.bar.onpointermove = null));
addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON' && e.key === ' ') return; const k = e.key.toLowerCase(); if (k === ' ') { story.set(!story.play); e.preventDefault(); } else if (k === 'r') { look.tx = look.ty = 0; story.to(0, true); } else if (k === 'h') document.body.classList.toggle('clean'); else if (k === 'arrowright' || k === 'arrowdown') { story.set(false); story.goal = clamp(story.goal + 0.8, 0, END); } else if (k === 'arrowleft' || k === 'arrowup') { story.set(false); story.goal = clamp(story.goal - 0.8, 0, END); } });
if (Q.has('clean')) document.body.classList.add('clean');

async function start() {
  resize(); addEventListener('resize', resize);
  try { await Promise.all([document.fonts.load('italic 400 40px Vaire'), document.fonts.load('400 40px Vaire'), document.fonts.load('500 20px VaireCond')]); } catch {}
  paintNotes(NPPM).forEach((c, i) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; sheets[i].material.uniforms.uNotes.value = t; }); mark('notes');
  if (Q.has('t') && !SHOOT) { el.hero.classList.remove('on'); el.h.textContent = 'One moment'; el.p.textContent = 'The statues are still being carved.'; el.cap.classList.add('on'); capNow = -2; }      // a link into the middle has to wait for all of it
  if (SHOOT || !first || Q.has('t')) { mark('helper ' + await helper); while (LATE.length) LATE.shift()(); }
  if (first) { story.T = SHOOT ? 0 : -INTRO; $('#again').onclick = () => story.to(0, false); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { par.tx = e.clientX / vw - 0.5; par.ty = e.clientY / vh - 0.5; } }); }
  shadows(0.01); apply(Math.min(story.T, 0), 0); render(); if (!first || SHOOT) document.body.classList.add('ready'); mark('first');
  window.__v = { ready: true, END, all: ALL, gone: () => out_,  frame: (T, c = T) => { apply(T, c); render(); }, look, story, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, bw, bh, marks: performance.getEntriesByType('mark').map((m) => [m.name, Math.round(m.startTime)]) }), cam: camera, U, setDpr: (d) => { DPR = LOW = FINE = d; resize(); }, renderer, scene, body };
  if (SHOOT) return;
  // draw the big moments once behind the resting sheet, so their shaders are ready before the paper moves
  if (opening) for (const t of [1.4, 4.74, 5.1, 7.4]) { await new Promise(requestAnimationFrame); apply(t, 0); render(); apply(Math.min(story.T, 0), 0); render(); }
  document.body.classList.add('ready'); mark('ready');
  let was = '', set = !LATE.length, rest = 0; if (!set) helper.then((n) => { mark('helper ' + n); for (const t of [8.8, 13.6, 15.5, 18.8, 24.6, 33, 41]) LATE.push(() => { const look0 = [look.x, look.y]; look.x = look.y = 0; apply(t, 0); render(); [look.x, look.y] = look0; was = ''; }); LATE.push(() => { set = true; mark('set'); }); rest = 1; });
  if (Q.has('t')) story.to(+Q.get('t'), false); else { const still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (first) { story.intro = !still; if (still) story.T = 0; } else story.set(!still); }
  let prev = performance.now(), slow = 0, n = 0; was = '';
  const tick = (now) => {
    let dt = Math.min((now - prev) / 1000, 0.05); const raw = now - prev; prev = now;
    // one late piece at a time, only once the sheet lies still. Pressed early: the sheet waits a moment, never longer than 1.5 seconds
    if (rest && LATE.length && !story.intro) { const wait = story.goal > 0 && story.T < 0.02; if (story.goal === 0 && story.T < 0.02 || wait || story.T > 4.4) { LATE.shift()(); prev = performance.now(); if (wait && (rest += (prev - now) / 1000) < 2.5) dt = 0; } }
    if (story.intro) { story.T = Math.min(story.T + dt, 0); if (story.T >= 0) story.intro = false; } else if (story.play) { story.goal = Math.min(story.goal + dt, END); if (story.goal >= END) story.set(false); story.T = story.goal; } else story.T += (story.goal - story.T) * (1 - Math.exp(-dt * 7));
    look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 8)); look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 8));
    par.x += (par.tx - par.x) * (1 - Math.exp(-dt * 3)); par.y += (par.ty - par.y) * (1 - Math.exp(-dt * 3));
    // a sheet that isn't moving doesn't need drawing again
    const is = story.T + SK < 21 ? [story.T.toFixed(4), look.x.toFixed(4), look.y.toFixed(4), first && story.T < 1 ? par.x.toFixed(4) + par.y.toFixed(4) : '', bw, bh].join() : ''; if (is && is === was) { requestAnimationFrame(tick); return; } was = is;
    { const up = story.T >= 4.78 && story.T < 14.2, want = story.T < 4.78 ? FINE : up ? Math.min(LOW, CLIMB) : LOW; if (want !== DPR) { DPR = want; resize(); } }      // the drawing gets every pixel the screen has. It changes over in the frame the light goes off
    apply(story.T, now / 1000); render();
    // if the machine can't hold it, draw fewer pixels, never fewer things
    if (!Q.has('dpr') && document.visibilityState === 'visible') { slow += raw > 19.5 ? 1 : 0; if (story.T > 7 && story.T < 14.2) { if (++n >= 24) { if (slow > 4 && DPR > 1.2) CLIMB = Math.max(1.2, DPR * 0.9); n = slow = 0; } } else if (++n >= 80) { if (slow > 55 && DPR > 1) { const low = Math.max(1, DPR * 0.84); if (DPR === FINE) FINE = low; LOW = Math.min(LOW, low); } n = slow = 0; } }
    requestAnimationFrame(tick);
  }; requestAnimationFrame(tick);
}
start();
