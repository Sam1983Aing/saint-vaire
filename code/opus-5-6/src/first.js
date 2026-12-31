// The first frame: the unfolded sheet lies flat on a table, between the two words of its name. The clock starts below
// zero: the camera arrives while the name goes into the table, then the page waits. ?first=old leaves all of this out.
import * as THREE from 'three';
import { LOOK, edges } from './table.js';

export const INTRO = 2.6;
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const cam = (x, y, z, az, el, fov, size) => ({ look: V(x, y, z), az: az * Math.PI / 180, el: el * Math.PI / 180, fov, size });

const ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 1.5h6.5v6.5h6.5v6.5h-13zM1.5 8h6.5v6.5"/></svg>';      // the sheet itself, as a mark
const COPY = `<h1 class="vh">Saint Vaire</h1><p>There&rsquo;s a whole cathedral in this sheet of paper.</p><button id="enter">${ICON}Fold it up</button>`;

export function makeFirst({ tall, PHONE, back }) {
  const U = {
    uFar: { value: LOOK.far.clone() }, uAmbC: { value: LOOK.amb.clone() }, uSunC: { value: LOOK.sun.clone() }, uPane: { value: new THREE.Vector2(...LOOK.pane) }, uDrift: { value: 0 },
    uPrint: { value: null }, uWordA: { value: new THREE.Vector4(0, 0, 1, 1) }, uWordB: { value: new THREE.Vector4(0, 0, 1, 1) }, uPrintK: { value: new THREE.Vector2(0, 0) }, uFlat: { value: 1 }, uSweep: { value: 0 }, uMap: { value: null }, uMapB: { value: new THREE.Vector4(0, 0, 1, 1) }, uMapK: { value: 0 },
  };
  const B = document.body; B.classList.add('first'); B.style.setProperty('--on', LOOK.on); B.style.setProperty('--table', LOOK.page); B.style.setProperty('--btn', LOOK.btn[0]); B.style.setProperty('--btn-on', LOOK.btn[1]);
  const hero = document.querySelector('#hero'); hero.innerHTML = COPY; document.querySelector('#end').insertAdjacentHTML('beforeend', '<button id="again">Fold it up again</button>');
  const rest = [...hero.querySelectorAll('p,button')];

  // the name, in the table's own metres so the camera can move over it. Red holds how far each spot is from the edge of its
  // letter, green which letter it is, blue how high up. The front stands between the two words, as tall as they are. On a phone they go above and below the sheet
  function print() {
    const tl = tall(), k = PHONE ? 7 : tl ? 6.4 : 9.6, P = 4.5;
    const words = tl ? [['SAINT', -25, -81, 108, 40, 1.2, 0], ['VAIRE', -42, 108, 112, 38, 1.2, 0]] : [['SAINT', -107.6, -13.5, 75.6, 57, 1.1, 0.62], ['VAIRE', 31, -13.5, 75.6, 57, 1.1, 0.62]];      // x of the left edge, z of the foot, how wide, how tall, air between the letters, how much weight the stems get back
    const W = Math.round((Math.max(...words.map((o) => o[3])) + 2 * P) * k), H = Math.round((Math.max(...words.map((o) => o[4])) + 2 * P) * k), data = new Uint16Array(W * 2 * H * 4), half = THREE.DataUtils.toHalfFloat; let n = 0;
    words.forEach(([word, x0, z0, w, h, air, em], wi) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.font = '400 200px Vaire, Georgia, serif'; g.textBaseline = 'alphabetic';
      const m = [...word].map((ch) => g.measureText(ch)), sy = h * k / g.measureText('I').actualBoundingBoxAscent, ink = m.map((q) => q.actualBoundingBoxLeft + q.actualBoundingBoxRight), sx = (w - air * (word.length - 1) - 2 * em * word.length) * k / ink.reduce((a, b) => a + b, 0), box = []; let x = P * k;
      // narrowing a letter thins its stems and leaves its bars alone. Drawing it a few times side by side gives the stems their weight back
      [...word].forEach((ch, i) => { const s = Math.max(1, Math.ceil(em * 2 * k)); for (let j = 0; j <= s; j++) { g.setTransform(sx, 0, 0, sy, x + m[i].actualBoundingBoxLeft * sx + j / s * em * 2 * k, H - P * k); g.fillText(ch, 0, 0); } const e = x + ink[i] * sx + 2 * em * k; box.push([x, e]); x = e + air * k; });
      const px = g.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3]; const d = edges(a, W, H), order = new Uint16Array(W); for (let i = 0; i < W; i++) { let q = 0; while (q < box.length - 1 && i > (box[q][1] + box[q + 1][0]) / 2) q++; order[i] = half((n + q) / 10); } n += word.length;
      for (let y = 0; y < H; y++) { const up = half(clamp((H - P * k - y) / (h * k))); for (let i = 0; i < W; i++) { const o = (y * W * 2 + wi * W + i) * 4, s = y * W + i; data[o] = half(clamp(d[s] / k, -4, 12)); data[o + 1] = order[i]; data[o + 2] = up; } }
      U[wi ? 'uWordB' : 'uWordA'].value.set(x0 - P, z0 + P - H / k, W / k, H / k);
    });
    const t = new THREE.DataTexture(data, W * 2, H, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; U.uPrint.value?.dispose(); U.uPrint.value = t;
  }

  // the camera: where it comes from, where it waits, and how it joins the approved move
  let was = null;
  function keys(asp, fit, corners, tl) {
    if (was !== tl) { was = tl; print(); }
    const B = tl ? [-0.95, 0.95, -0.72, 0.52] : [-0.38, 0.95, -0.92, 0.94];
    return { from: cam(26, 0, 16, 40, 40, 16, tl ? 250 : 104), at: tl ? cam(27.5, 0, 14 + 9 * ss(0.5, 0.6, asp), -9, 60, 14, Math.max(300, 152 / asp)) : cam(-2.5 - 9 * ss(1.9, 2.3, asp), 0, -11 , -9, 54, 14, Math.max(134, 238 / asp)), mids: [[1.4, fit(corners(1.4), -20, 56, 15, B)], [2.1, fit(corners(2.1), -25, 48, 16, B)], [2.8, fit(corners(2.8), -29, 39, 17, B)]] };
  }
  // t is the page's own clock, D how far the table has turned into the square
  const NEAR = new THREE.Vector2(...LOOK.pane), OPEN = new THREE.Vector2(0.74, 1.12), OUT = new THREE.Vector2(1.03, 1.05), DAY = V(0.95, 0.79, 0.60);
  function apply(t, D) { U.uFlat.value = 1 - ss(0.05, 0.9, t); U.uPrintK.value.set(clamp((t + INTRO - 0.15) / 1.95), 1 - ss(0.35, 1.0, t)); U.uSweep.value = (1 - ss(-INTRO, -0.1, t)); U.uDrift.value = D; U.uMapK.value = U.uMap.value ? Math.max(0, (t - 9.7) * 40) + 95 * Math.max(0, t - 10.8) ** 2 : 0; U.uPane.value.lerpVectors(NEAR, OPEN, D).lerp(OUT, ss(9.9, 12.2, t)); back.value.lerpVectors(LOOK.back, DAY, D); }
  // the words, on the same clock as everything else
  let ink = null;
  function hud(t, dark, D) {
    const gone = 1 - ss(0.0, 0.45, t); hero.style.opacity = gone; hero.classList.toggle('on', t < 0.5); B.classList.toggle('dark', dark); const on = D > 0.55 ? '#2a231b' : LOOK.on; if (on !== ink) B.style.setProperty('--on', ink = on);
    rest.forEach((e, i) => { const k = ss(-0.85 + i * 0.16, -0.2 + i * 0.16, t); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 12}px)`; });
  }
  return { U, keys, apply, hud, print };
}
