// Two kinds of flat picture: the stained glass (one atlas, used by the windows AND by the light they throw),
// and the draughtsman's notes that lie over each rendered drawing.
import { D, REG, ATLAS, BAYS, archY, apex } from './dims.js';
import { saint, tales } from './saint.js';

function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// field, second field, medallion, accent, spark
const PALS = [
  ['#1740c4', '#0c7fd0', '#d8202c', '#ffb21f', '#eaf3ff'],
  ['#c5162c', '#e8472b', '#1a49c9', '#ffc33a', '#ffe9c4'],
  ['#0d8f6e', '#1160c9', '#f0a21a', '#d12a35', '#f4ffd9'],
  ['#5b2ac4', '#b3267f', '#ff9d1e', '#1f7be0', '#ffe3f2'],
  ['#e8911a', '#d12e24', '#1b46bf', '#ffd45e', '#fff3d6'],
];
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function paintGlass() {
  const c = canvas(ATLAS, ATLAS), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, ATLAS, ATLAS);
  const LEAD = '#040405';
  const pane = (r, col, k = 0.32) => { g.fillStyle = shade(col, 1.02 - k * 0.9 + r() * k * 1.3); g.fill(); g.stroke(); };

  // a light: a border of small panes, a lozenge field, a ladder of medallions
  function light(x0, x1, y0, y1, pal, r, S, plain) {
    const w = x1 - x0, b = w * 0.13, cx = (x0 + x1) / 2; g.strokeStyle = LEAD; g.lineWidth = S;
    const q = w * (plain ? 0.3 : 0.17);
    for (let j = -1, y = y0 - q; y < y1 + q; y += q * 0.75, j++) for (let i = -1; i < 9; i++) {
      const x = x0 + i * q + (j & 1 ? q / 2 : 0); g.beginPath(); g.moveTo(x, y - q * 0.75); g.lineTo(x + q / 2, y); g.lineTo(x, y + q * 0.75); g.lineTo(x - q / 2, y); g.closePath();
      pane(r, r() < (plain ? 0 : 0.07) ? pal[4] : r() < 0.3 ? pal[1] : pal[0], 0.5);
    }
    const R = w * 0.34, step = w * 0.98;
    for (let y = y1 - R * 1.4, k = 0; y > y0 + R * 0.4; y -= step, k++) {
      g.lineWidth = S * 1.5; if (plain) { g.beginPath(); g.arc(cx, y, R, 0, 7); pane(r, pal[2], 0.3); } else for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; g.beginPath(); g.moveTo(cx, y); g.arc(cx, y, R, a, a + Math.PI / 10); g.closePath(); pane(r, i & 1 ? pal[3] : pal[2], 0.4); } g.lineWidth = S;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (k & 1) * Math.PI / 8; g.beginPath(); g.moveTo(cx, y); g.arc(cx, y, R * 0.84, a, a + Math.PI / 4); g.closePath(); pane(r, i & 1 ? pal[1] : pal[0], 0.55); g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.6, R * 0.13, 0, 7); pane(r, i & 1 ? pal[4] : pal[3], 0.4); }
      g.beginPath(); g.arc(cx, y, R * 0.36, 0, 7); pane(r, pal[4], 0.1); g.beginPath(); g.arc(cx, y, R * 0.2, 0, 7); pane(r, pal[2], 0.3);
    }
    for (const sx of [x0, x1 - b]) for (let y = y0, k = 0; y < y1; y += b * 1.5, k++) { g.beginPath(); g.rect(sx, y, b, b * 1.5); pane(r, k & 1 ? pal[2] : pal[3], 0.4); }
  }
  function archPath(x, y, w, h, o, k = 1, dx = 0, ow = o.w, spring = o.spring) {      // in window metres, onto the region
    const A = apex(o), sx = (u) => x + (u / o.w + 0.5) * w, sy = (v) => y + (A - v) / (A - o.sill) * h;
    g.moveTo(sx(dx - ow / 2), sy(o.sill)); for (let i = 0; i <= 24; i++) { const u = -ow / 2 + (i / 24) * ow; g.lineTo(sx(dx + u), sy(spring + archY(u, ow, k))); } g.lineTo(sx(dx + ow / 2), sy(o.sill)); g.closePath();
  }
  function twoLight([x, y, w, h], o, pal, seed) {
    const r = rng(seed), A = apex(o), sy = (v) => y + (A - v) / (A - o.sill) * h, ppm = h / (A - o.sill);
    g.save(); g.beginPath(); archPath(x, y, w, h, o, o.k); g.clip();
    g.fillStyle = shade(pal[0], 0.7); g.fillRect(x, y, w, h);
    // the spandrels: little scraps
    g.strokeStyle = LEAD; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const px = x + r() * w, py = y + r() * h * 0.45, s = w * 0.09; g.beginPath(); g.moveTo(px, py - s); g.lineTo(px + s, py); g.lineTo(px, py + s); g.lineTo(px - s, py); g.closePath(); pane(r, r() < 0.5 ? pal[0] : pal[1], 0.5); }
    const spr = o.spring - o.w * 0.22;
    for (const s of [-1, 1]) {
      g.save(); g.beginPath(); archPath(x, y, w, h, o, 0.95, s * o.w / 4, o.w / 2, spr); g.clip(); light(s < 0 ? x : x + w / 2, s < 0 ? x + w / 2 : x + w, sy(apex({ w: o.w / 2, spring: spr, k: 0.95 })), y + h, pal, r, 2.2); g.restore();
      g.strokeStyle = '#000'; g.lineWidth = 0.2 * ppm; g.beginPath(); archPath(x, y, w, h, o, 0.95, s * o.w / 4, o.w / 2, spr); g.stroke();
    }
    const cr = o.w * 0.2, cy = sy(apex({ w: o.w / 2, spring: spr, k: 0.95 }) + cr * 0.62), cx = x + w / 2, rx = cr / o.w * w, ry = cr * ppm;
    g.save(); g.translate(cx, cy); g.scale(rx, ry); g.lineWidth = 0.05; g.strokeStyle = LEAD; g.beginPath(); g.arc(0, 0, 1, 0, 7); pane(r, pal[3], 0.1);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.32, 0, 7); pane(r, i & 1 ? pal[2] : pal[0], 0.2); } g.beginPath(); g.arc(0, 0, 0.3, 0, 7); pane(r, pal[4], 0.1);
    g.restore(); g.strokeStyle = '#000'; g.lineWidth = 0.18 * ppm; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
    g.restore();
  }
  for (let i = 0; i < 4; i++) { twoLight(REG.cler(i), D.cler, PALS[i], 11 + i); twoLight(REG.aisle(i), D.aisle, PALS[i], 31 + i); }
  for (let i = 0; i < 5; i++) {
    const [x, y, w, h] = REG.lancet(i), o = D.lancet, r = rng(51 + i), pal = PALS[[3, 0, 4, 0, 1][i]];
    g.save(); g.beginPath(); archPath(x, y, w, h, o, o.k); g.clip(); light(x, x + w, y, y + h, pal, r, 1.4, 1);
    g.fillStyle = '#000'; g.fillRect(x + w / 2 - 3.5, y, 7, h); for (const v of [9.8, 13.4, 17]) g.fillRect(x, y + (apex(o) - v) / (apex(o) - o.sill) * h - 2.5, w, 5); g.restore();
  }
  function rose([x, y, w], n, pal, seed) {
    const r = rng(seed); g.save(); g.translate(x + w / 2, y + w / 2); const R = w / 2; g.beginPath(); g.arc(0, 0, R * 0.995, 0, 7); g.clip(); g.strokeStyle = LEAD; g.lineWidth = w / 260;
    const ring = (r0, r1, m, off, f) => { for (let i = 0; i < m; i++) { const a = (i + off) / m * Math.PI * 2, b = a + Math.PI * 2 / m; g.beginPath(); g.arc(0, 0, R * r1, a, b); g.arc(0, 0, R * r0, b, a, true); g.closePath(); pane(r, f(i), 0.42); } };
    ring(0.9, 1, n * 4, 0, (i) => pal[i & 1 ? 1 : 0]); ring(0.76, 0.9, n * 2, 0, (i) => pal[i & 1 ? 0 : 1]);
    ring(0.62, 0.78, n * 2, 0, (i) => pal[i & 1 ? 2 : 3]); ring(0.5, 0.62, n * 2, 0.5, (i) => pal[i & 1 ? 0 : 4]); ring(0.36, 0.5, n * 2, 0, (i) => pal[i & 1 ? 2 : 0]); ring(0.2, 0.36, n, 0, (i) => pal[i & 1 ? 3 : 1]);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, cx = Math.cos(a) * R, cy = Math.sin(a) * R; g.beginPath(); g.arc(cx * 0.89, cy * 0.89, R * 0.085, 0, 7); pane(r, i & 1 ? pal[3] : pal[4], 0.2); g.beginPath(); g.arc(cx * 0.89, cy * 0.89, R * 0.045, 0, 7); pane(r, pal[2], 0.2);
      const b = a + Math.PI / n; g.beginPath(); g.arc(Math.cos(b) * R * 0.52, Math.sin(b) * R * 0.52, R * 0.055, 0, 7); pane(r, pal[4], 0.2); }
    ring(0, 0.2, 8, 0, (i) => pal[i & 1 ? 2 : 3]); g.beginPath(); g.arc(0, 0, R * 0.09, 0, 7); pane(r, pal[4], 0.05);
    g.strokeStyle = '#000'; g.lineWidth = R * 0.034; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2); g.lineTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78); g.stroke(); }
    for (const q of [0.2, 0.62]) { g.beginPath(); g.arc(0, 0, R * q, 0, 7); g.stroke(); } g.restore();
  }
  rose(REG.rose, 16, PALS[0], 71); rose(REG.trose, 12, PALS[3], 72);
  return c;
}

// ---- the notes -------------------------------------------------------------------------------------------------
const INK = '#23201c', SOFT = 'rgba(35,32,28,.55)', RED = '#c8372d';
export function paintNotes(ppm) {
  const S = D.sheet, W = S.x1 - S.x0, L = S.z1 - S.z0, H = S.h;
  const mk = (w, h) => { const c = canvas(Math.round(w * ppm), Math.round(h * ppm)), g = c.getContext('2d'); g.scale(ppm, ppm); g.lineCap = 'butt'; return [c, g]; };
  const line = (g, a, b, c, d, w = 0.045, col = SOFT, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.setLineDash([]); };
  const text = (g, s, x, y, size, { col = INK, f = 'cond', al = 'left', rot = 0, sp = 0.12 } = {}) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.textAlign = al; g.font = f === 'serif' ? `italic 400 ${size * 1.12}px Vaire, Georgia, serif` : `500 ${size}px VaireCond, "Arial Narrow", sans-serif`; if ('letterSpacing' in g) g.letterSpacing = (f === 'serif' ? 0 : size * sp) + 'px'; g.fillText(s, 0, 0); g.restore(); };
  const border = (g, w, h) => { g.strokeStyle = SOFT; g.lineWidth = 0.05; g.strokeRect(1.2, 1.2, w - 2.4, h - 2.4); };
  const bubble = (g, x, y, s, rot = 0) => { g.strokeStyle = SOFT; g.lineWidth = 0.05; g.beginPath(); g.arc(x, y, 0.85, 0, 7); g.stroke(); text(g, s, x, y + 0.36, 1, { al: 'center', col: INK, rot, sp: 0 }); };
  const tick = (g, x, y) => line(g, x - 0.35, y + 0.35, x + 0.35, y - 0.35, 0.08, INK);

  // plan
  const [p, a] = mk(W, L), X = (x) => x - S.x0, Z = (z) => z - S.z0; border(a, W, L);
  line(a, X(0), 2, X(0), L - 3, 0.05, RED, [1.6, 0.4, 0.3, 0.4]);
  // the vault, dotted over the floor
  const cross = (x0, x1, z0, z1) => { const o = [0.28, 0.24]; line(a, X(x0), Z(z0), X(x1), Z(z1), 0.06, SOFT, o); line(a, X(x1), Z(z0), X(x0), Z(z1), 0.06, SOFT, o); line(a, X(x0), Z(z0), X(x1), Z(z0), 0.06, SOFT, o); };
  for (const [q, r] of [...BAYS, [6, 14], [44, 49]]) { cross(-6, 6, q, r); if (r !== 14 && q !== 44) { cross(-11.5, -6, q, r); cross(6, 11.5, q, r); } }
  cross(-17, -6, 6, 14); cross(6, 17, 6, 14);
  for (let i = 1; i < 5; i++) { const q = Math.PI * (1 + i / 5); line(a, X(0), Z(0), X(Math.cos(q) * 5.6), Z(Math.sin(q) * 5.6), 0.06, SOFT, [0.28, 0.24]); }
  [44, 38, 32, 26, 20, 14, 6, 0].forEach((z, i) => { line(a, X(-23), Z(z), X(-14.6), Z(z), 0.04, SOFT, [1, 0.25, 0.2, 0.25]); bubble(a, X(-24), Z(z), String(i + 1)); });
  [-11.5, -6, 6, 11.5].forEach((x, i) => { line(a, X(x), Z(56.5), X(x), Z(53.6), 0.04, SOFT, [1, 0.25, 0.2, 0.25]); bubble(a, X(x), Z(57.4), 'ABCD'[i]); });
  line(a, X(20.5), Z(-6), X(20.5), Z(49)); for (const z of [-6, 6, 14, 49]) { tick(a, X(20.5), Z(z)); line(a, X(18.8), Z(z), X(21.2), Z(z), 0.03); } text(a, '35.0', X(20), Z(32), 1.1, { rot: -Math.PI / 2, al: 'center' }); text(a, '8.0', X(20), Z(10), 1.1, { rot: -Math.PI / 2, al: 'center' }); text(a, '12.0', X(20), Z(0), 1.1, { rot: -Math.PI / 2, al: 'center' });
  text(a, 'Plan', X(-26.5), Z(62.2), 3.6, { f: 'serif' }); text(a, 'CUT AT 4 M', X(-18.6), Z(62), 1.05, { col: SOFT });
  // a scale bar
  for (let i = 0; i < 4; i++) { a.fillStyle = i & 1 ? 'transparent' : INK; a.fillRect(X(-2) + i * 5, Z(61.4), 5, 0.4); a.strokeStyle = INK; a.lineWidth = 0.05; a.strokeRect(X(-2) + i * 5, Z(61.4), 5, 0.4); } text(a, '0', X(-2.2), Z(60.9), 0.95); text(a, '20 M', X(17), Z(60.9), 0.95);

  // elevation
  const [e, b] = mk(W, H), Y = (y) => H - y; border(b, W, H); line(b, 2, Y(0.03), W - 1.2, Y(0.03), 0.12, INK);
  line(b, X(0), Y(0), X(0), Y(60), 0.05, RED, [1.6, 0.4, 0.3, 0.4]);
  for (const [y, s] of [[28.4, 'EAVES  28.4'], [41.4, 'TOWERS  41.4'], [61.6, 'SPIRES  61.6'], [13.6, 'AISLES  13.6']]) { line(b, X(15), Y(y), X(26), Y(y), 0.04, SOFT, [0.9, 0.3]); text(b, s, X(18.2), Y(y + 0.45), 1); }
  text(b, 'West front', X(-26.5), Y(57), 3.6, { f: 'serif' }); text(b, 'ELEVATION', X(-26.3), Y(55), 1.05, { col: SOFT });

  // section
  const [s, c] = mk(L, H); border(c, L, H); line(c, 1.2, Y(0.03), L - 2, Y(0.03), 0.12, INK);
  for (const [y, t] of [[27.4, 'VAULT  27.4'], [36.4, 'RIDGE  36.4'], [13, 'AISLE VAULT  13.0']]) { line(c, Z(53.6), Y(y), Z(64), Y(y), 0.04, SOFT, [0.9, 0.3]); text(c, t, Z(55), Y(y + 0.45), 1); }
  // the angle of the sun, drawn through the clerestory
  text(c, 'Long section', Z(50.4), Y(57), 2.9, { f: 'serif' }); text(c, 'ON THE CENTRE LINE', Z(50.6), Y(55.2), 1.05, { col: SOFT });
  return [p, e, s];
}

// ---- the windows as you see them from inside ------------------------------------------------------------------------
// The drawings and the paper church keep their simple glass. Once you walk in, the side windows show what the choir shows: people.
// Aisles: a saint in each light over a small scene. High windows: pale lattice glass with a band of figures. Transepts: a story in steps
export function paintInside(old) {
  let folk = 0, told = 0;
  const c = canvas(ATLAS, ATLAS), g = c.getContext('2d'); g.drawImage(old, 0, 0); g.lineJoin = 'round'; const LEAD = '#030304';
  const blue = ['#1233b0', '#0a4cc0', '#173a94', '#0a66b4', '#222a90'], red = ['#b01224', '#cc2222', '#8e1029', '#d8401e'], gold = ['#f5a81c', '#e08a16', '#ffcc55'], green = ['#0d7549', '#16906a', '#125a4a'], white = ['#d6c8a0', '#b7c4c8', '#dfc890'], plum = ['#561f90', '#732484', '#432298'], pale = ['#b9bfa8', '#c9c6a6', '#a7b6ae', '#d3cba4', '#9fb0b0'], sky = ['#3f74e0', '#5590ea', '#3463cc'], coral = ['#e2403a', '#ee5a44', '#d23040'], leaf = ['#4aa84e', '#62b85a', '#3a9448'], sun = ['#f5b83a', '#ffca58', '#eaa42c'], lilac = ['#9a62cc', '#aa78d6', '#8650bc'], milk = ['#eadfc0', '#f2e8cc', '#dccfae'], SETS = [[blue, red, green], [red, blue, gold], [green, blue, plum], [plum, red, blue]];
  // a drawing board for one light: u runs from -1 to 1 across it, v upwards from its foot in the same unit
  const board = (X, Y, W, H, r) => { const m = W / 2, sx = (u) => X + (u + 1) * m, sy = (v) => Y + H - v * m, pick = (a) => a[r() * a.length | 0];
    const pane = (P, col, k = 0.45, lw = 1.5) => { g.beginPath(); P.forEach(([u, v], i) => (i ? g.lineTo(sx(u), sy(v)) : g.moveTo(sx(u), sy(v)))); g.closePath(); g.fillStyle = shade(col, 1.04 - k + r() * k * 1.5); g.fill(); g.lineWidth = lw; g.strokeStyle = LEAD; g.stroke(); };
    const wheel = (u, v, R, cols, n = 10, r0 = 0, lw = 1.3) => { for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, b = a + Math.PI * 2 / n, q = (a + b) / 2, P = [[u + Math.cos(a) * r0, v + Math.sin(a) * r0], [u + Math.cos(a) * R, v + Math.sin(a) * R], [u + Math.cos(q) * R, v + Math.sin(q) * R], [u + Math.cos(b) * R, v + Math.sin(b) * R]]; if (r0) P.push([u + Math.cos(b) * r0, v + Math.sin(b) * r0]); pane(P, pick(cols[j % cols.length]), 0.4, lw); } };
    // the ground: uneven scraps, no two alike
    const ground = (v0, v1, a, b, n = 5) => { const h = 2 / n, P = []; for (let i = 0; i <= (v1 - v0) / h + 1; i++) P.push(Array.from({ length: n + 1 }, (_, j) => [(j / n) * 2 - 1 + (r() - 0.5) * h * 0.55 + (i & 1 ? h * 0.3 : 0), v0 + i * h + (r() - 0.5) * h * 0.5])); for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) pane([P[i][j], P[i][j + 1], P[i + 1][j + 1], P[i + 1][j]], pick(r() < 0.07 ? white : r() < 0.18 ? b : a), 0.6, 1.2); };
    const lattice = (v0, v1, n = 5) => { const h = 2 / n; for (let i = -1, v = v0 - h; v < v1 + h; v += h * 0.62, i++) for (let j = -1; j <= n; j++) { const u = -1 + j * h + (i & 1 ? h / 2 : 0); pane([[u, v - h * 0.62], [u + h / 2, v], [u, v + h * 0.62], [u - h / 2, v]], r() < 0.05 ? pick(gold) : pick(pale), 0.38, 1.1); if (r() < 0.5) { g.fillStyle = 'rgba(60,50,30,.55)'; g.beginPath(); g.arc(sx(u), sy(v), m * 0.035, 0, 7); g.fill(); } } };
    const border = (v0, v1, a, b, w = 0.15) => { for (const s of [-1, 1]) for (let v = v0, k = 0; v < v1; v += 0.27, k++) pane([[s, v], [s * (1 - w), v], [s * (1 - w), v + 0.27], [s, v + 0.27]], pick(k % 4 === 3 ? white : k & 1 ? a : b), 0.5, 1.2); };
    const person = (u, v, h, A, B, halo = true) => { if (h > 2) return saint({ g, sx: (x) => sx(u + x), sy, r, v, h, wd: h > 3.6 ? h * 0.215 : h * 0.262, hd: h > 3.6 ? h * 0.076 : h * 0.083, A, B, gold, ring: r() < 0.5 ? red : blue, who: [3, 0, 4, 2, 1][(r(), folk++) % 5], hex: shade }); const w = h * 0.17, e = (q, t) => u + (q - 0.5) * w * 2 * (t < 0.12 ? 1.25 : t < 0.5 ? 1.0 : 0.88) + 0.02 * h * Math.sin(t * 8 + u * 3), n = 3; for (let j = 0; j < n; j++) { let t0 = 0; for (const t1 of [0.36, 0.76]) { pane([[e(j / n, t0), v + t0 * h], [e((j + 1) / n, t0), v + t0 * h], [e((j + 1) / n, t1), v + t1 * h], [e(j / n, t1), v + t1 * h]], pick(t0 < 0.3 || j === (n >> 1) ? A : B), 0.55, 1.1); t0 = t1; } }
      pane([[u - w * 0.95, v + h * 0.76], [u - w * 0.2, v + h * 0.80], [u + w * 0.35, v + h * 0.44], [u - w * 0.8, v + h * 0.30]], pick(B), 0.35, 1.1); pane([[u - w * 0.35, v + h * 0.52], [u + w * 0.45, v + h * 0.55], [u + w * 0.42, v + h * 0.63], [u - w * 0.35, v + h * 0.60]], pick(gold), 0.3, 1); if (halo) wheel(u, v + h * 0.89, h * 0.125, [gold], 9, 0, 1); pane([[u - h * 0.045, v + h * 0.80], [u + h * 0.045, v + h * 0.80], [u + h * 0.060, v + h * 0.90], [u + h * 0.03, v + h * 0.955], [u - h * 0.03, v + h * 0.955], [u - h * 0.060, v + h * 0.90]], '#eec498', 0.2, 1);
      pane([[u - h * 0.060, v + h * 0.895], [u - h * 0.035, v + h * 0.965], [u + h * 0.035, v + h * 0.965], [u + h * 0.060, v + h * 0.895], [u, v + h * 0.930]], '#7a4420', 0.4, 0.8); };
    const scene = (v, R, f, B) => { g.save(); g.beginPath(); g.arc(sx(0), sy(v), R * m, 0, 7); g.clip(); ground(v - R, v + R, f, blue, 4); pane([[-1, v - R], [1, v - R], [1, v - R * 0.62], [-1, v - R * 0.55]], pick(green), 0.3); const n = told++; tales({ g, sx, sy, mx: m, my: m, r, pick, hex: shade, pane, i: n * 3, lw: 0.75, halo: (a, b, q) => wheel(a, b, q, [gold], 9, 0, 0.8), C: { red, green, plum, blue, gold, white } })((n * 3 + (n >> 2)) % 4, v + 0.02); g.restore(); wheel(0, v, R * 1.14, [gold, red], 16, R * 0.98, 1.1); };
    // hand-made glass: streaks, bubbles and a hundred years of dirt
    const age = () => { g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); for (let i = 0; i < W * H / 520; i++) { g.globalAlpha = 0.05 + r() * 0.10; const b = r() < 0.62; g.fillStyle = b ? '#050403' : '#fff6e0'; g.fillRect(X + r() * W, Y + r() * H, 1 + r() * (b ? 8 : 1.4), 2 + r() * 34); } g.restore(); };
    return { pane, wheel, ground, lattice, border, person, scene, age, pick, sx, sy, m, top: H / m }; };
  const shape = ([x, y, w, h], o, k, ow, spring, dx) => { const A = apex(o), sx = (u) => x + (u / o.w + 0.5) * w, sy = (v) => y + (A - v) / (A - o.sill) * h; g.beginPath(); g.moveTo(sx(dx - ow / 2), sy(o.sill)); for (let i = 0; i <= 24; i++) { const u = -ow / 2 + i / 24 * ow; g.lineTo(sx(dx + u), sy(spring + archY(u, ow, k))); } g.lineTo(sx(dx + ow / 2), sy(o.sill)); g.closePath(); };
  const window2 = (R, o, seed, high) => { const [x, y, w, h] = R, r = rng(seed), A = apex(o), sy = (v) => y + (A - v) / (A - o.sill) * h, ppm = h / (A - o.sill), spr = o.spring - o.w * 0.22, sub = { w: o.w / 2, spring: spr, k: 0.95 }, set = SETS[seed % 4]; g.fillStyle = '#000'; g.fillRect(x, y, w, h); g.save(); shape(R, o, o.k, o.w, o.spring, 0); g.clip(); { const b = board(x, y, w, h, r); b.ground(b.top * 0.55, b.top, high ? pale : set[0], high ? gold : set[1], 9); }
    for (const s of [-1, 1]) { g.save(); shape(R, o, 0.95, o.w / 2, spr, s * o.w / 4); g.clip(); const y0 = sy(apex(sub)), b = board(s < 0 ? x : x + w / 2, y0, w / 2, y + h - y0, r), T = b.top; if (high) { b.lattice(0, T); b.border(0, T, set[0], set[1]);      // far up and seen from below: one tall figure in light glass fills nearly the whole height
        const v = 0.62, H = [[sky, coral, leaf], [coral, sky, sun], [leaf, sky, lilac], [lilac, coral, sky]][seed % 4], n = s < 0 ? 0 : 1; b.ground(v, v + 4.2, H[n], H[2], 4); for (const q of [v - 0.10, v + 4.2]) b.pane([[-1, q], [1, q], [1, q + 0.12], [-1, q + 0.12]], b.pick(gold), 0.3); b.person(0, v + 0.12, 3.95, n ? H[2] === sun ? sky : sun : milk, n ? milk : H[1]); }
      else { b.ground(0, T, set[s < 0 ? 0 : 1], set[2], 6); b.scene(1.02, 0.74, set[s < 0 ? 1 : 0], [set[2], gold]); const v = 2.06; b.pane([[-1, v - 0.13], [1, v - 0.13], [1, v], [-1, v]], b.pick(gold), 0.3); if (seed % 4 === 3 && s > 0) b.person(0, v, 3.35, red, gold); else b.person(0, v, 3.35, set[(s < 0 ? 1 : 2)], set[s < 0 ? 2 : 0]); const q = v + 3.35; for (const d of [-1, 1]) { b.pane([[d * 0.72, v], [d * 0.85, v], [d * 0.85, q + 0.1], [d * 0.72, q + 0.1]], b.pick(white), 0.25); b.pane([[d * 0.86, q + 0.08], [d * 0.5, q + 0.08], [0, q + 0.45], [0, q + 0.72]], b.pick(white), 0.3); b.pane([[d * 0.86, q + 0.08], [d * 0.66, q + 0.22], [d * 0.78, q + 0.75]], b.pick(gold), 0.3); } b.pane([[-0.13, q + 0.62], [0.13, q + 0.62], [0, q + 1.15]], b.pick(gold), 0.3); b.border(0, T, set[1], gold); } b.age(); g.restore(); g.strokeStyle = '#000'; g.lineWidth = 0.2 * ppm; shape(R, o, 0.95, o.w / 2, spr, s * o.w / 4); g.stroke(); }
    // the ringed flower over the two lights, and the iron bars
    const cr = o.w * 0.2, cy = sy(apex(sub) + cr * 0.62), b = board(x + w / 2 - cr / o.w * w, cy - cr / o.w * w, 2 * cr / o.w * w, 2 * cr / o.w * w, r); g.save(); g.translate(0, cy); g.scale(1, ppm * o.w / w); g.translate(0, -cy); b.wheel(0, 1, 1, [set[0], set[0], set[2]], 18, 0.6); b.wheel(0, 1, 0.62, [gold, set[1]], 12, 0.26); b.wheel(0, 1, 0.28, [white], 6); g.strokeStyle = '#000'; g.lineWidth = 0.17 * ppm; g.beginPath(); g.arc(x + w / 2, cy, cr / o.w * w, 0, 7); g.stroke(); g.restore(); g.fillStyle = '#000'; for (let v = o.sill + 1.05; v < o.spring; v += 1.05) g.fillRect(x, sy(v) - 1, w, 2); g.restore(); };
  for (let i = 0; i < 4; i++) { window2(REG.cler(i), D.cler, 101 + i, true); window2(REG.aisle(i), D.aisle, 201 + i, false); }
  for (let i = 0; i < 5; i++) { const [x, y, w, h] = REG.lancet(i), o = D.lancet, r = rng(401 + i), set = SETS[(i + 1) % 4], b = board(x, y, w, h, r); g.fillStyle = '#000'; g.fillRect(x, y, w, h); g.save(); shape([x, y, w, h], o, o.k, o.w, o.spring, 0); g.clip(); b.ground(0, b.top, set[0], set[2], 6); for (let v = 0.95, k = 0; v < b.top - 0.6; v += 1.92, k++) { if ((k + i) & 1) b.scene(v, 0.70, set[1], [set[2], gold, white]); else { const q = 0.86; b.pane([[0, v - q], [q, v], [0, v + q], [-q, v]], b.pick(gold), 0.3); g.save(); g.beginPath(); g.moveTo(b.sx(0), b.sy(v - 0.76)); g.lineTo(b.sx(0.76), b.sy(v)); g.lineTo(b.sx(0), b.sy(v + 0.76)); g.lineTo(b.sx(-0.76), b.sy(v)); g.closePath(); g.clip(); b.ground(v - 0.8, v + 0.8, set[1], set[2], 4); b.person(0, v - 0.52, 1.12, set[2], b.pick([white, gold, green])); g.restore(); } } b.border(0, b.top, set[1], gold, 0.13); b.age(); g.fillStyle = '#000'; for (let v = 1.9; v < b.top; v += 1.92) g.fillRect(x, b.sy(v) - 2, w, 4); g.restore(); }
  // the two roses: small scraps of deep blue, beads along the stone ribs, a figure in every round
  const rose = ([X, Y, W], n, seed, A, B) => { const r = rng(seed), b = board(X, Y, W, W, r), T = Math.PI * 2, at = (a, q) => [Math.cos(a) * q, 1 + Math.sin(a) * q], bit = (a0, a1, q0, q1, c, k = 0.6, lw = 1.2) => { const m = (a0 + a1) / 2; b.pane([at(a0, q0), at(a0, q1), at(m, q1), at(a1, q1), at(a1, q0), at(m, q0)], b.pick(c), k, lw); }; folk = 0;
    g.fillStyle = '#000'; g.fillRect(X, Y, W, W); g.save(); g.beginPath(); g.arc(X + W / 2, Y + W / 2, W / 2, 0, 7); g.clip();
    const scraps = (q0, q1, rows, m) => { for (let j = 0; j < rows; j++) { const o = r(), h = (q1 - q0) / rows; for (let i = 0; i < m; i++) bit((i + o) / m * T, (i + 1 + o) / m * T, q0 + j * h, q0 + (j + 1) * h, r() < 0.13 ? B : r() < 0.05 ? gold : A, 0.85); } }; scraps(0.19, 0.40, 3, n * 2); scraps(0.40, 0.62, 3, n * 4); scraps(0.62, 0.80, 3, n * 5); scraps(0.80, 1, 3, n * 7);
    const round = (a, q, s, f, C, D) => { const [u, v] = at(a, q); b.wheel(u, v, s, [gold, red], 16, s * 0.76, 1.2); b.wheel(u, v, s * 0.78, [f], 9, 0, 1); b.person(u, v - s * 0.72, s * 1.42, C, D); };
    for (let i = 0; i < n; i++) { const a = i / n * T, w = T / n, m = a + w / 2, c = i & 1; b.pane([at(a + w * 0.24, 0.27), at(m, 0.21), at(a + w * 0.76, 0.27), at(m, 0.41)], b.pick(c ? red : green), 0.4); b.pane([at(a + w * 0.38, 0.28), at(m, 0.25), at(a + w * 0.62, 0.28), at(m, 0.34)], b.pick(gold), 0.35);
      for (const d of [-1, 1]) for (let j = 0; j < 9; j++) { const q = 0.22 + j * 0.044, k = 0.019 / q, l = 0.036 / q; bit(a + d * k, a + d * l, q, q + 0.044, j % 3 === 2 ? white : j & 1 ? gold : red, 0.5, 1); }
      round(m, 0.515, 0.36 * w * 0.515, c ? red : plum, white, c ? green : gold); round(m, 0.715, 0.36 * w * 0.70, c ? A : red, c ? red : A, white); const [u, v] = at(a, 0.89); b.wheel(u, v, 0.080, [c ? red : gold, c ? gold : red], 14, 0.058, 1.2); b.wheel(u, v, 0.060, [c ? A : green, A], 8, 0.026, 1.1); b.wheel(u, v, 0.027, [gold], 5, 0, 1); }
    b.wheel(0, 1, 0.2, [red, gold], 32, 0.165, 1.2); b.wheel(0, 1, 0.168, [A], 16, 0.05, 1.2); g.save(); g.beginPath(); g.arc(X + W / 2, Y + W / 2, W / 2 * 0.166, 0, 7); g.clip(); saint({ g, sx: b.sx, sy: b.sy, r, v: 0.555, h: 0.590, wd: 0.150, hd: 0.052, A: white, B: red, gold, ring: gold, who: 1, hex: shade }); g.restore(); b.wheel(0, 1, 0.2, [red, gold], 32, 0.165, 1.2);      // in the middle a king down to the waist, big enough to know from the pews
   
    g.strokeStyle = '#000'; g.lineWidth = W * 0.015; for (const q of [0.2, 0.62]) { g.beginPath(); g.arc(X + W / 2, Y + W / 2, W / 2 * q, 0, 7); g.stroke(); } g.restore(); };
  rose(REG.rose, 16, 611, blue, red); rose(REG.trose, 12, 612, [...blue, ...plum], red);
  for (const [x, y, w] of [REG.rose, REG.trose]) { const r = rng(x + w); g.save(); g.beginPath(); g.arc(x + w / 2, y + w / 2, w / 2, 0, 7); g.clip(); for (let i = 0; i < w * 1.6; i++) { g.globalAlpha = 0.04 + r() * 0.12; g.fillStyle = r() < 0.66 ? '#050403' : '#fff6e0'; g.fillRect(x + r() * w, y + r() * w, 1 + r() * w * 0.02, 1 + r() * w * 0.03); } g.restore(); }
  return c;
}
