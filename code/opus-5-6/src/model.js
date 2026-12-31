// The cathedral, all procedural. One merged mesh of closed solids plus one set of ink lines.
// kind: 0 limestone, 1 slate, 2 glass, 3 lead and gilding, 4 oak, 5 the dark behind an opening
import * as THREE from 'three';
import { D, PIERS, BAYS, archY, apex, REG, ATLAS } from './dims.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const pos = [], nor = [], uvs = [], kin = [], stems = [], ribs = [], pins = [], tips = [], knobs = []; let ring;
const lines = [[], []];               // heavy pen, fine pen
const UP = V(0, 1, 0);

function push(geo, kind, uvFn) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.attributes.position.array, n = g.attributes.normal.array;
  for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
  for (let i = 0; i < p.length / 3; i++) kin.push(kind);
  if (uvFn) for (let i = 0; i < p.length; i += 3) uvs.push(...uvFn(p[i], p[i + 1], p[i + 2]));
  else for (let i = 0; i < p.length / 3; i++) uvs.push(-1, -1);
  return g;
}
function edges(geo, pen = 1, ang = 30) {
  const e = new THREE.EdgesGeometry(geo, ang).attributes.position.array;
  for (let i = 0; i < e.length; i++) lines[pen].push(e[i]);
}
function solid(geo, kind = 0, pen = 1, ang = 30) { push(geo, kind); if (pen >= 0) edges(geo, pen, ang); }
function curve(pts, pen = 1) { for (let i = 1; i < pts.length; i++) lines[pen].push(...pts[i - 1].toArray(), ...pts[i].toArray()); }

function box(x0, x1, y0, y1, z0, z1, kind = 0, pen = 1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  solid(g, kind, pen);
}
function prism(x, y0, y1, z, r0, r1, n, kind = 0, pen = 1, rot = 0) {
  const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1); g.rotateY(rot); g.translate(x, (y0 + y1) / 2, z);
  push(n <= 8 ? flat(g) : g, kind); if (pen >= 0 && n <= 8) edges(g, pen, 20);
}
const flat = (g) => { const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };
function lathe(x, z, prof, n = 16, kind = 6) {
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), n); g.translate(x, 0, z); push(g, kind);
}
// a moulding: a swept round bar, with its centre line as the drawn line
function tube(pts, r, pen = 1, sides = 7, kind = 6) {
  const P = [], N = [], I = [], n = pts.length; let up = null;
  for (let i = 0; i < n; i++) {
    const t = V(0, 0, 0).subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize();
    if (!up) up = Math.abs(t.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    const a = V(0, 0, 0).crossVectors(t, up).normalize(), b = V(0, 0, 0).crossVectors(a, t).normalize(); up = b;
    for (let j = 0; j <= sides; j++) {
      const q = (j / sides) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q);
      const nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nz = a.z * c + b.z * s;
      N.push(nx, ny, nz); P.push(pts[i].x + nx * r, pts[i].y + ny * r, pts[i].z + nz * r);
    }
  }
  const m = sides + 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = i * m + j, b = a + m; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  push(g, kind); if (pen >= 0) curve(pts, pen);
}

// ---- walls: a flat outline with openings, stood up along a direction ---------------------------------------------
// frame(O, s): u runs along s, v runs up, thickness is centred on the line
function frame(O, s, t) {
  const n = V(0, 0, 0).crossVectors(s, UP);
  return new THREE.Matrix4().makeBasis(s, UP, n).setPosition(O.clone().addScaledVector(n, -t / 2));
}
const at = (O, s, u, v, off = 0) => { const n = V(0, 0, 0).crossVectors(s, UP); return O.clone().addScaledVector(s, u).addScaledVector(UP, v).addScaledVector(n, off); };
function archPts(u0, o, n = 9) {
  const pts = [[u0 - o.w / 2, o.sill]];
  // even steps in angle, so the tip stays smooth
  const R = o.k * o.w, c = R - o.w / 2, a1 = Math.acos(c / R);
  for (let i = 0; i <= n; i++) { const a = (i / n) * a1; pts.push([u0 + c - R * Math.cos(a), o.spring + R * Math.sin(a)]); }
  for (let i = n - 1; i >= 0; i--) { const a = (i / n) * a1; pts.push([u0 - c + R * Math.cos(a), o.spring + R * Math.sin(a)]); }
  pts.push([u0 + o.w / 2, o.sill]);
  return pts;
}
const circ = (u, v, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r]; });
// outline: list of [u, v]. notches: openings that reach the floor. holes: everything else
function wall(O, s, t, u0, u1, top, notches, holes, { pen = 0, kind = 0, base = 0 } = {}) {
  const sh = new THREE.Shape(); sh.moveTo(u0, base);
  for (const [u, o] of notches) { const p = archPts(u, o); if (o.wide) { p[0][0] -= o.wide; p[p.length - 1][0] += o.wide; const y = o.spring - 0.1; p.splice(1, 0, [p[0][0], y], [u - o.w / 2, y]); p.splice(p.length - 1, 0, [u + o.w / 2, y], [p[p.length - 1][0], y]); } for (const [a, b] of p) sh.lineTo(a, b); }
  sh.lineTo(u1, base);
  if (typeof top === 'number') { sh.lineTo(u1, top); sh.lineTo(u0, top); } else for (const [a, b] of top) sh.lineTo(a, b);
  sh.closePath();
  for (const h of holes) { const p = new THREE.Path(); h.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 1 });
  g.applyMatrix4(frame(O, s, t)); solid(g, kind, pen, 32);
}
// a drawn, swept outline on a wall
const run = (O, s, pts, off, r, pen = 1, sides = 7, kind = 6) => tube(pts.map(([u, v]) => at(O, s, u, v, off)), r, pen, sides, kind);

function glass(O, s, pts, reg, bb) {
  const sh = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); sh.closePath();
  const g = new THREE.ShapeGeometry(sh, 1), p = g.attributes.position, m = frame(O, s, 0), uv = [];
  for (let i = 0; i < p.count; i++) {
    const a = (p.getX(i) - bb[0]) / (bb[2] - bb[0]), b = (p.getY(i) - bb[1]) / (bb[3] - bb[1]);
    uv.push((reg[0] + 1 + a * (reg[2] - 2)) / ATLAS, 1 - (reg[1] + 1 + (1 - b) * (reg[3] - 2)) / ATLAS);
  }
  const ix = [...g.index.array]; g.applyMatrix4(m); const f = g.toNonIndexed(); let k = 0;
  push(f, 2, () => { const j = ix[k++]; return [uv[j * 2], uv[j * 2 + 1]]; });
}
const bbox = (u, o) => [u - o.w / 2, o.sill, u + o.w / 2, apex(o)];

// a two-light window with a circle in its head: the stone matches the lead lines painted in glass.js
function window2(O, s, u, o, reg, t, r = 0.11) {
  const P = archPts(u, o, 10); glass(O, s, P, reg, bbox(u, o));
  for (const off of [-t / 2, t / 2]) { run(O, s, P, off, r * 1.5, 1); }
  const q = o.w / 2, sub = { w: q, sill: o.sill, spring: o.spring - o.w * 0.22, k: 0.95 };
  run(O, s, archPts(u - q / 2, sub, 6), 0, r, 1, 6); run(O, s, archPts(u + q / 2, sub, 6), 0, r, 1, 6);
  const cr = o.w * 0.2, cy = apex(sub) + cr * 0.62; run(O, s, circ(u, cy, cr, 24), 0, r, 1, 6);
  run(O, s, [[u - o.w / 2 - 0.15, o.sill], [u + o.w / 2 + 0.15, o.sill]], t / 2, r * 1.5, 1);
  run(O, s, [[u - o.w / 2 - 0.15, o.sill], [u + o.w / 2 + 0.15, o.sill]], -t / 2, r * 1.5, 1);
}
// a rose: petals, two rings, an outer order
function roseWin(O, s, u, v, r, n, reg, t) {
  glass(O, s, circ(u, v, r, 64), reg, [u - r, v - r, u + r, v + r]);
  for (const off of [-t / 2, 0, t / 2]) run(O, s, circ(u, v, r + (off ? 0.12 : 0), 64), off, off ? 0.2 : 0.14, 0, 8);
  run(O, s, circ(u, v, r + 0.55, 64), t / 2, 0.13, 1, 7);
  run(O, s, circ(u, v, r * 0.2, 24), 0, 0.1, 1, 6); run(O, s, circ(u, v, r * 0.62, 48), 0, 0.07, 1, 6);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), b = a + Math.PI / n;
    run(O, s, [[u + c * r * 0.2, v + d * r * 0.2], [u + c * r * 0.78, v + d * r * 0.78]], 0, 0.075, 1, 6);
    // petal heads: a small arch between each pair of spokes, then a roundel
    const pts = []; for (let j = 0; j <= 8; j++) { const q = a + (j / 8) * (Math.PI * 2 / n), bulge = Math.sin((j / 8) * Math.PI) * r * 0.1; pts.push([u + Math.cos(q) * (r * 0.74 + bulge), v + Math.sin(q) * (r * 0.74 + bulge)]); }
    run(O, s, pts, 0, 0.07, 1, 6);
    run(O, s, circ(u + Math.cos(a) * r * 0.89, v + Math.sin(a) * r * 0.89, r * 0.085, 12), 0, 0.055, 1, 5);
  }
}

// ---- piers ------------------------------------------------------------------------------------------------------
function pier(x, z, side, R = 0.72, toVault = true) {
  prism(x, 0, 0.5, z, R + 0.62, R + 0.55, 8, 0, 1, Math.PI / 8); prism(x, 0.5, 0.85, z, R + 0.42, R + 0.2, 8, 0, 1, Math.PI / 8);
  lathe(x, z, [[R, 0.8], [R, 7.5]], 24);
  for (const a of [0, 1, 2, 3]) {
    const q = a * Math.PI / 2, cx = x + Math.cos(q) * R, cz = z + Math.sin(q) * R;
    lathe(cx, cz, [[0.34, 0.8], [0.34, 0.95], [0.25, 1.02], [0.29, 1.12], [0.21, 1.2], [0.2, 7.5]], 12);
    curve([V(cx, 0.85, cz), V(cx, 7.5, cz)], 1);
    const d = q + Math.PI / 4; lathe(x + Math.cos(d) * R * 0.95, z + Math.sin(d) * R * 0.95, [[0.13, 0.8], [0.13, 7.5]], 8);
  }
  // the capital: a bell, two rows of leaves, a square slab
  lathe(x, z, [[R + 0.1, 7.36], [R + 0.24, 7.44], [R + 0.1, 7.54], [R + 0.13, 7.7], [R + 0.26, 8.0], [R + 0.52, 8.2]], 24);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) {
    const q = ((i + row * 0.5) / 12) * Math.PI * 2, r0 = R + 0.12 + row * 0.1, y = 7.56 + row * 0.24, c = Math.cos(q), d = Math.sin(q);
    const from = pos.length; tube([V(x + c * r0, y, z + d * r0), V(x + c * (r0 + 0.1), y + 0.2, z + d * (r0 + 0.1)), V(x + c * (r0 + 0.3), y + 0.3, z + d * (r0 + 0.3)), V(x + c * (r0 + 0.32), y + 0.2, z + d * (r0 + 0.32))], 0.075, -1, 5); stems.push([from, pos.length]);
  }
  prism(x, 8.18, 8.5, z, R + 0.68, R + 0.68, 8, 0, 1, Math.PI / 8);
  if (!toVault) return;
  // three shafts run on up the wall to carry the ribs
  const fx = x - side * 0.5;
  for (const [dx, dz, r] of [[0.1, 0, 0.21], [-0.02, 0.34, 0.14], [-0.02, -0.34, 0.14]]) {
    lathe(fx - side * dx, z + dz, [[r, 8.4], [r, 19.6], [r + 0.05, 19.7], [r + 0.03, 19.8], [r + 0.2, 20.3], [r + 0.2, 20.45]], 12);
    curve([V(fx - side * dx, 8.5, z + dz), V(fx - side * dx, 19.6, z + dz)], 1);
  }
  for (const y of [13.6, 17.1]) lathe(fx - side * 0.08, z, [[0.2, y - 0.1], [0.44, y], [0.2, y + 0.1]], 12);
}

// ---- vaults: two pointed barrels crossing. The stone web is the higher of the two, ribs follow the creases ----------
function vault(x0, x1, z0, z1, spring, crown, rib, n = 22, web = 0.3) {
  const wx = x1 - x0, wz = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = crown - spring;
  const nx = (a) => archY(a * 1.0, 1, 0.8) / archY(0, 1, 0.8);
  const h = (x, z) => spring + H * Math.max(nx((x - cx) / wx), nx((z - cz) / wz)) - 0.25 * (Math.min(Math.abs(x - cx) / wx, Math.abs(z - cz) / wz)) * 1.2;
  const P = [], I = [], m = n + 1;
  for (const up of [0, web]) for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const a = -Math.cos((i / n) * Math.PI) * 0.5 + 0.5, b = -Math.cos((j / n) * Math.PI) * 0.5 + 0.5, x = x0 + a * wx, z = z0 + b * wz; P.push(x, h(x, z) + up, z);
  }
  const o = m * m, quad = (a, b, c, d) => I.push(a, b, c, b, d, c);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * m + j; quad(a, a + m, a + 1, a + m + 1); quad(o + a, o + a + 1, o + a + m, o + a + m + 1); }
  for (let i = 0; i < n; i++) {
    let a = i * m, b = a + m; quad(a, o + a, b, o + b); a = i * m + n; b = a + m; quad(a, b, o + a, o + b);
    quad(i, i + 1, o + i, o + i + 1); quad(n * m + i, o + n * m + i, n * m + i + 1, o + n * m + i + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const f = g.toNonIndexed(); f.computeVertexNormals(); push(f, 0);
  const S = 18, line = (ax, az, bx, bz, r, pen, dy = 0) => {
    const pts = []; for (let i = 0; i <= S; i++) { const t = -Math.cos((i / S) * Math.PI) * 0.5 + 0.5, x = ax + (bx - ax) * t, z = az + (bz - az) * t; pts.push(V(x, h(x, z) - r * 0.45 + dy, z)); }
    const from = pos.length; tube(pts, r, pen, 8); ribs.push([from, pos.length, r]);
  };
  line(x0, z0, x1, z1, rib, 1); line(x0, z1, x1, z0, rib, 1);
  line(cx, z0, cx, z1, rib * 0.6, 1); line(x0, cz, x1, cz, rib * 0.6, 1);
  // tiercerons: from each springing to the ridge
  for (const [sx, sz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    line(sx, sz, cx, (sz + cz) / 2, rib * 0.6, 1); line(sx, sz, (sx + cx) / 2, cz, rib * 0.6, 1);
  }
  const y = h(cx, cz); lathe(cx, cz, [[0, y - rib * 2.6], [rib * 1.6, y - rib * 2.4], [rib * 2.4, y - rib * 1.3], [rib * 2.1, y - rib * 0.2], [0, y]], 14, 3);
  return h;
}
function crossRib(z, w = D.wn, spring = D.vault.spring, H = D.vault.crown - D.vault.spring, r = 0.27, cx = 0) {
  const pts = [], k = 1 / archY(0, 1, 0.8);
  for (let i = 0; i <= 26; i++) { const a = -Math.cos((i / 26) * Math.PI) * 0.5; pts.push(V(cx + a * w * 2, spring + H * archY(a, 1, 0.8) * k - 0.12, z)); }
  tube(pts, r, 1, 10);
}

// a pinnacle with crockets
function pinnacle(x, z, y0, h, w, pen = 1) {
  box(x - w / 2, x + w / 2, y0, y0 + h * 0.34, z - w / 2, z + w / 2, 0, pen);
  box(x - w * 0.62, x + w * 0.62, y0 + h * 0.34, y0 + h * 0.38, z - w * 0.62, z + w * 0.62, 0, pen);
  prism(x, y0 + h * 0.38, y0 + h, z, w * 0.68, 0.03, 4, 0, pen, Math.PI / 4);
  for (let i = 1; i < 5; i++) for (let q = 0; q < 4; q++) {
    const t = i / 5, r = w * 0.68 * (1 - t) + 0.05, a = q * Math.PI / 2 + Math.PI / 4, y = y0 + h * (0.38 + 0.62 * t);
    const g = new THREE.OctahedronGeometry(w * 0.13, 0); g.translate(x + Math.cos(a) * r, y, z + Math.sin(a) * r); const from = pos.length; push(g, 0); knobs.push([from, pos.length]); pins.push([x + Math.cos(a) * (r - 0.05), y - w * 0.10, z + Math.sin(a) * (r - 0.05), -a, w]);
  }
  const g = new THREE.OctahedronGeometry(w * 0.2, 0); g.translate(x, y0 + h, z); const at = pos.length; push(g, 0); knobs.push([at, pos.length]); tips.push([x, y0 + h, z, 0, w]);
}
function gableRoof(ax, x0, x1, y0, y1, a0, a1, kind = 1) {      // ridge along z (ax 0) or x (ax 1)
  const sh = new THREE.Shape(); sh.moveTo(x0, y0); sh.lineTo(x1, y0); sh.lineTo((x0 + x1) / 2, y1); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: a1 - a0, bevelEnabled: false });
  if (ax) { g.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 0, -1), UP, V(1, 0, 0))); g.translate(a0, 0, 0); } else g.translate(0, 0, a0);
  solid(g, kind, 0);
}

export function buildCathedral() {
  const X = V(1, 0, 0), Z = V(0, 0, 1);
  const N = D.wn, A = D.wa;
  const bc = BAYS.map(([a, b]) => (a + b) / 2);

  for (const sd of [-1, 1]) {
    // nave and choir walls, arcade to clerestory
    const O = V(sd * N, 0, 0), mk = (list, u0, u1) => {
      const holes = [];
      for (const c of list) {
        holes.push(archPts(c, D.cler, 10));
        for (let i = 0; i < 4; i++) holes.push(archPts(c + (i - 1.5) * 1.12, D.tri, 5));
      }
      wall(O, Z, 0.95, u0, u1, 28.4, list.map((c) => [c, { ...D.arc, wide: 0.6 }]), holes);
    };
    mk([bc[0]], -0.4, D.c0 + 0.4); mk(bc.slice(1), D.c1 - 0.4, D.zt);
    bc.forEach((c, i) => {
      window2(O, Z, c, D.cler, REG.cler((i + sd + 1) % 4), 0.95);
      for (const off of [-0.5, 0.5]) { run(O, Z, archPts(c, { ...D.arc, sill: 8.4 }, 12), off, 0.17, 0, 8); }
      for (const off of [-0.24, 0.24]) run(O, Z, archPts(c, { ...D.arc, w: D.arc.w - 0.1, sill: 8.4 }, 12), off, 0.13, 1, 8);
      for (const off of [-0.56, 0.56]) run(O, Z, archPts(c, { ...D.arc, w: D.arc.w + 0.75, sill: 8.5 }, 12), off, 0.09, 1, 6);
      for (let j = 0; j < 4; j++) run(O, Z, archPts(c + (j - 1.5) * 1.12, D.tri, 5), sd * 0.48, 0.07, 1, 6);
      for (let j = 0; j < 5; j++) { const p = at(O, Z, c + (j - 2) * 1.12, 0, sd * 0.5); lathe(p.x, p.z, [[0.13, 14.2], [0.075, 14.36], [0.075, 15.5], [0.14, 15.7]], 8); }
      box(sd * (N + 0.5) - 0.06, sd * (N + 0.5) + 0.06, 13.9, 17, c - 2.4, c + 2.4, 5, -1);     // the dark of the triforium passage
    });
    // string courses
    for (const [y, r] of [[13.75, 0.15], [17.1, 0.13], [28.3, 0.3]]) for (const [a, b] of [[0, D.c0], [D.c1, D.zt]]) for (const f of [-1, 1])
      if (!(f === 1 && y < 17)) tube([V(sd * N - sd * f * -0.5, y, a), V(sd * N - sd * f * -0.5, y, b)], r, 1, 8);
    PIERS.forEach((z) => { const c = z === D.c0 || z === D.c1; pier(sd * N, z, sd, c ? 1.02 : 0.72, true); });

    // aisle walls
    const Oa = V(sd * A, 0, 0), hole = (c) => archPts(c, D.aisle, 10);
    wall(Oa, Z, 0.85, 0, D.c0 + 0.3, 13.6, [], [hole(bc[0])]);
    wall(Oa, Z, 0.85, D.c1 - 0.3, D.zt, 13.6, [], bc.slice(1).map(hole));
    { const o = { ...D.aisle, w: 2.6 }, E = V(0, 0, -0.1); wall(E, X, 0.85, sd > 0 ? N - 0.3 : -A - 0.4, sd > 0 ? A + 0.4 : -N + 0.3, 13.6, [], [archPts(sd * 8.9, o, 9)]); window2(E, X, sd * 8.9, o, REG.aisle(0), 0.85, 0.09); }
    bc.forEach((c, i) => window2(Oa, Z, c, D.aisle, REG.aisle((i + sd + 2) % 4), 0.85, 0.09));
    for (const [a, b] of [[0, D.c0], [D.c1, D.zt]]) {
      tube([V(sd * (A + 0.5), 13.5, a), V(sd * (A + 0.5), 13.5, b)], 0.24, 1, 8);
      tube([V(sd * (A - 0.45), 2.4, a), V(sd * (A - 0.45), 2.4, b)], 0.1, 1, 6);
      box(sd > 0 ? A - 0.6 : -A - 0.75, sd > 0 ? A + 0.75 : -A + 0.6, 0, 0.9, a, b);
      // lean-to roof
      const sh = new THREE.Shape(); sh.moveTo(N + 0.45, 13.7); sh.lineTo(A + 0.6, 13.7); sh.lineTo(N + 0.45, 17.0); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: b - a, bevelEnabled: false }); if (sd < 0) { g.scale(-1, 1, 1); const ix = g.attributes.position; for (let i = 0; i < ix.count; i += 3) for (const at2 of ['position', 'normal']) { const t = g.attributes[at2], q = [t.getX(i), t.getY(i), t.getZ(i)]; t.setXYZ(i, t.getX(i + 1), t.getY(i + 1), t.getZ(i + 1)); t.setXYZ(i + 1, ...q); } }
      g.translate(0, 0, a); solid(g, 1, 0);
    }
    // aisle wall shafts, buttresses, fliers
    for (const z of [0, ...PIERS.slice(1, -1)]) {
      lathe(sd * (A - 0.42), z, [[0.3, 0.85], [0.2, 1.1], [0.2, 7.6], [0.24, 7.7], [0.42, 8.2], [0.42, 8.45]], 12);
      curve([V(sd * (A - 0.62), 1, z), V(sd * (A - 0.62), 7.6, z)], 1);
      if (z === D.c0 || z === D.c1) continue;
      const bx = (a, b, y0, y1, w) => box(sd > 0 ? a : -b, sd > 0 ? b : -a, y0, y1, z - w / 2, z + w / 2, 0, 0);
      bx(A + 0.3, A + 3.1, 0, 7.4, 1.15); bx(A + 0.3, A + 2.6, 7.4, 13.4, 1.05); bx(A + 0.3, A + 2.1, 13.4, 19.2, 0.95);
      for (const [xb, y, w] of [[A + 3.1, 7.4, 1.15], [A + 2.6, 13.4, 1.05]]) { const g = new THREE.CylinderGeometry(0.34, 0.34, w, 3); g.rotateX(Math.PI / 2); g.translate(sd * (xb - 0.35), y + 0.05, z); solid(flat(g), 0, 1); }
      pinnacle(sd * (A + 1.2), z, 19.2, 6.4, 1.05, 1);
      // two fliers, one above the other: a straight top and a quarter arch beneath
      for (const [y0, y1, lift] of [[15.6, 21.2, 3.6], [19.0, 24.9, 3.8]]) {
        const s2 = new THREE.Shape(), x0 = N + 0.4, x1 = A + 0.5; s2.moveTo(x1, y0 + 1.1); s2.lineTo(x0, y1 + 0.55);
        s2.lineTo(x0, y1 - 0.35);
        for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; s2.lineTo(x0 + (x1 - x0) * Math.sin(a), y1 - 0.35 - (y1 - 0.35 - y0 + 0.4) * (1 - Math.cos(a))); }
        s2.closePath();
        const g = new THREE.ExtrudeGeometry(s2, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.25); if (sd < 0) g.rotateY(Math.PI); g.translate(0, 0, z); solid(g, 0, 0, 30);
      }
    }
    // eaves: a parapet of little pinnacles over the clerestory
    for (const z of [3, 17, 20, 23, 26, 29, 32, 35, 38, 41]) pinnacle(sd * (N + 0.5), z, 28.3, 2.7, 0.42, 1);

    // transept arm
    const Ot = V(sd * D.xt, 0, 0);
    wall(Ot, Z, 1, D.c0 - 0.3, D.c1 + 0.3, [[D.c1 + 0.3, 28.4], [D.c1 + 0.3, 29], [10, 37.6], [D.c0 - 0.3, 29]], [], [circ(10, D.trose.y, D.trose.r, 48), ...[-2.3, 0, 2.3].map((d) => archPts(10 + d, { w: 1.5, sill: 4.4, spring: 11, k: 1 }, 7))]);
    roseWin(Ot, Z, 10, D.trose.y, D.trose.r, 12, REG.trose, 1);
    [-2.3, 0, 2.3].forEach((d, i) => { const o = { w: 1.5, sill: 4.4, spring: 11, k: 1 }; glass(Ot, Z, archPts(10 + d, o, 7), REG.lancet(i), bbox(10 + d, o)); for (const off of [-0.5, 0.5]) run(Ot, Z, archPts(10 + d, o, 7), off, 0.13, 1); });
    for (const z of [D.c0, D.c1]) {
      wall(V(0, 0, z), X, 0.95, sd > 0 ? N : -D.xt, sd > 0 ? D.xt : -N, 28.4, [[sd * 8.9, { w: 3.6, sill: 0, spring: 8.4, k: 0.82 }]], [archPts(sd * 11.6, { w: 3.4, sill: 17.6, spring: 22.4, k: 0.9 }, 9)]);
      const o = { w: 3.4, sill: 17.6, spring: 22.4, k: 0.9 }; window2(V(0, 0, z), X, sd * 11.6, o, REG.cler(z === D.c0 ? 1 : 3), 0.95);
      for (const off of [-0.5, 0.5]) run(V(0, 0, z), X, archPts(sd * 8.9, { w: 3.6, sill: 0, spring: 8.4, k: 0.82 }, 10), off, 0.16, 1, 8);
      const ex = sd * (D.xt + 0.2);
      box(ex - 1, ex + 1, 0, 14, z - 1, z + 1, 0, 0); box(ex - 0.8, ex + 0.8, 14, 28, z - 0.8, z + 0.8, 0, 0); pinnacle(ex, z, 28, 8.5, 1.35, 0);
    }
    gableRoof(1, -(D.c1 + 0.2), -(D.c0 - 0.2), 28.4, 36.2, sd > 0 ? 0 : -D.xt + 0.3, sd > 0 ? D.xt - 0.3 : 0);
    vault(sd > 0 ? N : -D.xt, sd > 0 ? D.xt : -N, D.c0, D.c1, D.vault.spring, D.vault.crown, 0.17);
    // aisle vaults
    for (const [a, b] of BAYS) {
      vault(sd > 0 ? N : -A, sd > 0 ? A : -N, a, b, D.avault.spring, D.avault.crown, 0.12, 14, 0.25);
    }
    for (const z of PIERS.slice(1, -1)) crossRib(z, 2.75, D.avault.spring, 4.5, 0.17, sd * 8.75);
  }
  // high vaults
  for (const [a, b] of BAYS) vault(-N, N, a, b, D.vault.spring, D.vault.crown, 0.17);
  vault(-N, N, D.c0, D.c1, D.vault.spring, D.vault.crown + 0.3, 0.2); vault(-N, N, D.zt, D.zw, D.vault.spring, D.vault.crown, 0.17);
  for (const z of PIERS) crossRib(z);
  // the four great arches of the crossing are the ribs above, doubled along the transept
  for (const sd of [-1, 1]) { const pts = [], k = 1 / archY(0, 1, 0.8); for (let i = 0; i <= 26; i++) { const a = -Math.cos((i / 26) * Math.PI) * 0.5; pts.push(V(sd * N, 20.4 + 7 * archY(a, 1, 0.8) * k - 0.12, 10 + a * 8)); } tube(pts, 0.3, 1, 10); }

  // ---- the apse: five facets of tall lancets
  const c5 = (i, r = D.ar) => { const a = Math.PI + (i / 5) * Math.PI; return V(Math.cos(a) * r, 0, Math.sin(a) * r); };   // from -x round the back to +x
  for (let i = 0; i < 5; i++) {
    const p = c5(i), q = c5(i + 1), s = q.clone().sub(p).normalize(), L = p.distanceTo(q), O = p.clone();
    const o = D.lancet, low = { w: 1.5, sill: 1.6, spring: 3.6, k: 0.9 };
    wall(O, s, 0.9, -0.16, L + 0.16, 28.4, [], [archPts(L / 2, o, 9)]);
    glass(O, s, archPts(L / 2, o, 9), REG.lancet(i), bbox(L / 2, o));
    for (const off of [-0.45, 0.45]) { run(O, s, archPts(L / 2, o, 9), off, 0.16, 1, 8); run(O, s, archPts(L / 2, { ...o, w: o.w + 0.5 }, 9), off, 0.08, 1, 6); }
    const bars = pos.length; run(O, s, [[L / 2, o.sill], [L / 2, 21.6]], 0, 0.08, 1, 6); for (const y of [9.8, 13.4, 17]) run(O, s, [[L / 2 - 1.15, y], [L / 2 + 1.15, y]], 0, 0.045, 1, 5); knobs.push([bars, pos.length]);      // drawn, then taken away: no stone bar in front of the saints
    for (const u of [L * 0.28, L * 0.72]) run(O, s, archPts(u, low, 6), -0.45, 0.08, 1, 6);
    const e = c5(i, D.ar - 0.55); lathe(e.x, e.z, [[0.3, 0], [0.2, 0.6], [0.2, 19.6], [0.26, 19.7], [0.42, 20.3], [0.42, 20.45]], 12); curve([V(e.x, 0.4, e.z), V(e.x, 19.6, e.z)], 1);
    // ribs to the keystone, and the web between
    const pts = []; for (let j = 0; j <= 16; j++) { const t = j / 16; pts.push(V(e.x * (1 - t), 20.4 + 6.9 * Math.pow(Math.sin(t * Math.PI / 2), 0.8), e.z * (1 - t))); } tube(pts, 0.17, 1, 8);
    if (i > 0) { const b = c5(i, D.ar + 1.5), w = 0.55; prism(b.x, 0, 14, b.z, 1.1, 0.95, 4, 0, 0, -Math.PI / 4 - (Math.PI + (i / 5) * Math.PI)); prism(b.x, 14, 25, b.z, 0.85, 0.75, 4, 0, 0, -Math.PI / 4 - (Math.PI + (i / 5) * Math.PI)); pinnacle(b.x, b.z, 25, 6, w * 1.7, 1); }
  }
  { // the web of the apse and its roof
    const P = [], I = []; const nA = 30, nR = 12;
    for (const up of [0, 0.3]) for (let i = 0; i <= nA; i++) for (let j = 0; j <= nR; j++) {
      const f = i / nA * 5, k = Math.min(Math.floor(f), 4), a = c5(k, D.ar - 0.3), b = c5(k + 1, D.ar - 0.3), m = a.lerp(b, f - k), t = j / nR, lift = Math.sin((f - k) * Math.PI) * 2.4 * (1 - t) ;
      P.push(m.x * (1 - t), 20.4 + 6.9 * Math.pow(Math.sin(t * Math.PI / 2), 0.8) + lift * Math.sin(Math.min(t * 3, 1) * Math.PI / 2) + up + (t === 0 ? lift : 0) * 0, m.z * (1 - t));
    }
    const m = nR + 1, o = (nA + 1) * m; for (let i = 0; i < nA; i++) for (let j = 0; j < nR; j++) { const a = i * m + j; I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m, o + a, o + a + m, o + a + 1, o + a + 1, o + a + m, o + a + m + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const f = g.toNonIndexed(); f.computeVertexNormals(); push(f, 0);
    lathe(0, 0, [[0, 26.6], [0.35, 26.7], [0.5, 27], [0.4, 27.35], [0, 27.5]], 14, 3);
    const R = [], J = []; for (let i = 0; i <= 5; i++) { const p = c5(i, D.ar + 0.9); R.push(p.x, 28.4, p.z); } R.push(0, 36.4, 0, 0, 28.4, 0);
    for (let i = 0; i < 5; i++) J.push(i, 6, i + 1, i, i + 1, 7); J.push(0, 7, 6, 7, 5, 6);
    const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(R, 3)); r.setIndex(J); const rf = r.toNonIndexed(); rf.computeVertexNormals(); solid(rf, 1, 0, 10);
  }
  // main roof, a crest of gilded iron, the fleche
  gableRoof(0, -N - 0.95, N + 0.95, 28.4, 36.4, 0, 48.4);
  for (let z = 1; z < 47; z += 1) if (Math.abs(z - 10) > 1.6) { const g = new THREE.ConeGeometry(0.11, 0.8, 4); g.translate(0, 36.75, z); push(g, 3); }
  prism(0, 34, 40.5, 10, 1.7, 1.45, 8, 1, 1, Math.PI / 8); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; pinnacle(Math.cos(a) * 1.6, 10 + Math.sin(a) * 1.6, 39.4, 2.6, 0.26, 1); }
  prism(0, 40.5, 55, 10, 1.25, 0.03, 8, 1, 1, Math.PI / 8); box(-0.05, 0.05, 55, 57, 9.95, 10.05, 3, 1); box(-0.55, 0.55, 56, 56.12, 9.95, 10.05, 3, 1);

  // ---- the west front
  const W = V(0, 0, D.zw), por = { w: 4.6, sill: 0, spring: 5.8, k: 0.92 }, sp = { w: 2.7, sill: 0, spring: 4.8, k: 0.95 };
  wall(W, X, 1.4, -6.3, 6.3, [[6.3, 29.4], [0, 39.2], [-6.3, 29.4]], [[0, por]], [circ(0, D.rose.y, D.rose.r, 64), ...[-1.1, 1.1].map((d) => archPts(d, { w: 1.1, sill: 29.2, spring: 31.4, k: 1 }, 5))]);
  roseWin(W, X, 0, D.rose.y, D.rose.r, 16, REG.rose, 1.4);
  // the great door: six orders stepping out, a gable over them
  for (let i = 0; i < 6; i++) run(V(0, 0, D.zw + 0.75 + i * 0.27), X, archPts(0, { ...por, w: por.w + 0.15 + i * 0.52 }, 14), 0, 0.17, i % 2, 8);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const u = s * (por.w / 2 + 0.33 + i * 0.26), z = D.zw + 0.88 + i * 0.27; lathe(u, z, [[0.17, 0], [0.17, 0.7], [0.1, 0.8], [0.1, 5.4], [0.2, 5.8]], 10); }
  for (const [u, o, gy] of [[0, por, 14.4], [-9.4, sp, 11.4], [9.4, sp, 11.4]]) {
    const w = o.w / 2 + (u ? 1.5 : 2.0), ay = apex(o), zf = D.zw + (u ? 1.35 : 0.75), dep = 1.75, sh = new THREE.Shape(); sh.moveTo(u - w, 0); const pp = archPts(u, { ...o, w: o.w + (u ? 1.3 : 2.75) }, 12); pp.forEach(([a, b]) => sh.lineTo(a, b)); sh.lineTo(u + w, 0); sh.lineTo(u + w, o.spring + 1.2); sh.lineTo(u, gy); sh.lineTo(u - w, o.spring + 1.2); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: false }); g.translate(0, 0, zf); solid(g, 0, 0, 32);
    run(V(0, 0, zf + dep), X, [[u - w - 0.15, o.spring + 1.1], [u, gy + 0.2], [u + w + 0.15, o.spring + 1.1]], 0, 0.17, 1, 8);
    const from = pos.length; run(V(0, 0, zf + dep), X, circ(u, ay + (gy - ay) * 0.36, u ? 0.42 : 0.62, 20), 0, 0.1, 1, 6); if (!u) ring = [from, pos.length];
    for (const s of [-1, 1]) pinnacle(u + s * (w + 0.1), zf + dep - 0.4, o.spring + 1.0, u ? 3.8 : 5.2, 0.62, 1);
    if (u) { for (let i = 0; i < 4; i++) run(V(0, 0, zf + 0.15 + i * 0.32), X, archPts(u, { ...o, w: o.w + 0.1 + i * 0.36 }, 10), 0, 0.13, 1, 7); }
  }
  // the gallery: a row of small arches across the front, and one under the towers
  for (let i = -6; i <= 6; i++) { const o = { w: 0.78, sill: 14.9, spring: 16.0, k: 0.9 }; run(V(0, 0, D.zw + 0.78), X, archPts(i * 0.92, o, 5), 0, 0.075, 1, 6); }
  for (const y of [14.6, 26.2]) run(V(0, 0, D.zw + 0.8), X, [[-6.3, y], [6.3, y]], 0, 0.2, 1, 8);
  run(V(0, 0, D.zw + 0.75), X, [[-6.3, 29.5], [0, 39.3], [6.3, 29.5]], 0, 0.22, 0, 8); pinnacle(0, D.zw + 0.2, 38.8, 4.4, 0.7, 1);
  for (const s of [-1, 1]) for (let i = 1; i < 10; i++) { const g = new THREE.OctahedronGeometry(0.26, 0); g.translate(s * 6.3 * (1 - i / 10), 29.75 + 9.8 * i / 10, D.zw + 0.75); push(g, 0); }
  // towers
  for (const sd of [-1, 1]) {
    const cx = sd * 9.4, h = 3.2, cz = 47, S = [V(0, 0, cz + h), V(0, 0, cz - h)], stage = (y0, y1, holes, t = 0.9) => {
      for (const O of S) wall(O, X, t, cx - h, cx + h, y1, y0 === 0 && O === S[0] ? [[cx, sp]] : [], holes.map((o) => archPts(cx + o.u, o, 8)), { base: y0 });
      for (const x of [cx - h, cx + h]) wall(V(x, 0, 0), Z, t, cz - h, cz + h, y1, y0 === 0 ? (x * sd < 9 ? [[cz - 0.4, { w: 3.6, sill: 0, spring: 7.4, k: 0.85 }]] : []) : [], (y0 === 0 && x * sd < 9 ? [] : holes).map((o) => archPts(cz + o.u, o, 8)), { base: y0 });
    };
    const w1 = [-1.12, 1.12].map((u) => ({ u, w: 1.5, sill: 17.2, spring: 23, k: 1.05 })), w2 = [-1.15, 1.15].map((u) => ({ u, w: 1.55, sill: 30.4, spring: 37.4, k: 1.05 }));
    stage(0, 14.6, []); stage(14.6, 28.4, w1); stage(28.4, 41.4, w2);
    box(cx - 2.6, cx + 2.6, 14.4, 28.2, cz - 2.6, cz + 2.6, 5, -1); box(cx - 2.6, cx + 2.6, 28.8, 41, cz - 2.6, cz + 2.6, 5, -1);
    for (const O of [S[0]]) { for (const o of [...w1, ...w2]) { for (const e of [0, 0.45]) run(O, X, archPts(cx + o.u, { ...o, w: o.w + e }, 9), -0.45 - (e ? 0.05 : 0), 0.11, 1, 7); } for (const o of w2) for (let y = o.sill + 0.5; y < o.spring + 0.8; y += 0.62) { const g = new THREE.BoxGeometry(1.5, 0.07, 0.5); g.rotateX(0.6); g.translate(cx + o.u, y, cz + h - 0.1); push(g, 1); } for (const [y, n] of [[14.9, 7], [26.3, 7]]) for (let i = 0; i < n; i++) run(O, X, archPts(cx + (i - 3) * 0.84, { w: 0.7, sill: y, spring: y + 0.95, k: 0.95 }, 5), -0.5, 0.075, 1, 6); run(O, X, archPts(cx, { w: 4.6, sill: 17, spring: 22.8, k: 0.72 }, 10), -0.5, 0.13, 1, 7); run(O, X, archPts(cx, { w: 4.6, sill: 30.2, spring: 37, k: 0.72 }, 10), -0.5, 0.13, 1, 7); run(O, X, circ(cx, 25.1, 0.42, 16), -0.5, 0.08, 1, 6); }
    { const O = V(cx + sd * h, 0, 0); for (const o of [...w1, ...w2]) run(O, Z, archPts(cz + o.u, o, 9), sd * -0.45, 0.11, 1, 7); }
    for (const y of [14.6, 28.4, 41.3]) for (const [a, b] of [[V(cx - h - .5, y, cz + h + .5), V(cx + h + .5, y, cz + h + .5)], [V(cx + sd * (h + .5), y, cz - h - .5), V(cx + sd * (h + .5), y, cz + h + .5)], [V(cx - sd * (h + .5), y, cz - h - .5), V(cx - sd * (h + .5), y, cz + h + .5)], [V(cx - h - .5, y, cz - h - .5), V(cx + h + .5, y, cz - h - .5)]]) if (y > 20 || a.x * sd > 9 || b.x * sd > 9) tube([a, b], 0.24, 1, 8);
    // corner buttresses step back as they climb
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const inner = sx === -sd, bx = cx + sx * (h + 0.25), bz = cz + sz * (h + 0.25);
      for (const [y0, y1, w] of [[0, 14.6, 0.95], [14.6, 28.4, 0.8], [28.4, 41.4, 0.66]]) if (!(inner && sz < 0 && y0 < 28)) box(bx - w, bx + w, y0, y1, bz - w, bz + w, 0, 0);
      pinnacle(bx, bz, 41.4, 8.4, 1.25, 1);
      if (sz > 0) for (const [y, w] of [[21.6, 0.8], [35.4, 0.66]]) { const zf = bz + w; const g = new THREE.CylinderGeometry(w * 1.1, w * 1.1, 0.3, 3); g.rotateX(Math.PI / 2); g.scale(1, 1.25, 1); g.translate(bx, y + 2.2, zf); solid(flat(g), 0, 1); run(V(0, 0, zf), X, archPts(bx, { w: w * 1.25, sill: y - 3.4, spring: y + 0.4, k: 0.95 }, 6), 0, 0.085, 1, 6); }
    }
    // the open lantern, then a ribbed spire
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8, b = a + Math.PI / 4, r = 2.75, p = V(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r), q = V(cx + Math.cos(b) * r, 0, cz + Math.sin(b) * r), s = q.clone().sub(p).normalize(), L = p.distanceTo(q), o = { w: 1.15, sill: 41.9, spring: 45, k: 1.05 };
      wall(p, s, 0.35, 0, L, 47.2, [], [archPts(L / 2, o, 6)], { base: 41.4, pen: 1 }); run(p, s, archPts(L / 2, o, 6), 0.2, 0.07, 1, 6);
      lathe(p.x, p.z, [[0.22, 41.4], [0.2, 47.4]], 8); pinnacle(cx + Math.cos(a) * 2.95, cz + Math.sin(a) * 2.95, 47.0, 2.6, 0.34, 1);
      const e = V(cx + Math.cos(a) * 2.45, 47.2, cz + Math.sin(a) * 2.45), tip = V(cx, 61.6, cz); tube([e, e.clone().lerp(tip, 0.5), tip], 0.11, 1, 6);
      for (let j = 1; j < 12; j++) { const c = e.clone().lerp(tip, j / 12.5), g = new THREE.OctahedronGeometry(0.17 - j * 0.006, 0); g.translate(c.x + Math.cos(a) * 0.14, c.y, c.z + Math.sin(a) * 0.14); push(g, 0); }
    }
    prism(cx, 47.2, 61.6, cz, 2.4, 0.03, 8, 0, 1, 0); prism(cx, 47.0, 47.4, cz, 3.0, 2.9, 8, 0, 1, 0);
    box(cx - 0.05, cx + 0.05, 61.4, 63.6, cz - 0.05, cz + 0.05, 3, 1); box(cx - 0.55, cx + 0.55, 62.6, 62.74, cz - 0.05, cz + 0.05, 3, 1);
    // side doors, shut
    box(cx - 1.35, cx + 1.35, 0, 7, cz + h - 0.2, cz + h + 0.02, 4, 1);
  }
  // steps up to the west doors sit inside the drawing, one hand high each
  for (let i = 0; i < 3; i++) box(-13.6 - i * 0.4, 13.6 + i * 0.4, -0.02, 0.36 - i * 0.12, 51.8 + i * 0.4, 52.9 + i * 0.4, 0, 1);
  // the altar, a low step and a plain gilded cross
  box(-4.2, 4.2, 0, 0.18, -3.6, 4.6); box(-3.4, 3.4, 0.18, 0.36, -3.1, 3.6); box(-1.5, 1.5, 0.36, 1.45, -0.4, 0.7); box(-1.65, 1.65, 1.45, 1.58, -0.5, 0.8);
  box(-0.05, 0.05, 1.58, 3.5, 0.1, 0.2, 3, 1); box(-0.5, 0.5, 2.85, 2.95, 0.1, 0.2, 3, 1);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kin, 1));
  const L = lines.map((a) => new Float32Array(a));
  const keys = [V(-9.4, 63.6, 47), V(9.4, 63.6, 47), V(0, 57, 10), V(0, 39.2, 49), V(0, 36.4, 0), V(17, 37.6, 10), V(-17, 37.6, 10), V(6, 28.4, 0), V(12.6, 41.4, 50.2), V(-12.6, 41.4, 50.2), V(12.6, 0, 50.2), V(17, 0, 14)];
  // doors of the great portal, each about its own hinge
  const doors = [-1, 1].map((s) => {
    const o = { w: 4.6, spring: 5.8, k: 0.92 }, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-s * 2.3, 0); for (let i = 0; i <= 10; i++) { const u = 2.3 * (i / 10); sh.lineTo(-s * (2.3 - u), o.spring + archY(u, o.w, o.k)); } sh.lineTo(0, 0);
    const d = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }), n = d.attributes.position.count;
    d.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(4), 1)); return { geo: d, x: s * 2.3, z: D.zw - 0.1, s };
  });
  // the drawings show every leaf of a capital as this bud. Once they are drawn it shrinks to nothing, the leaf itself is carved in foliage.js
  const slim = () => { const p = g.attributes.position, n = g.attributes.normal; for (const [a, b] of stems) for (let i = a; i < b; i++) p.array[i] -= n.array[i] * 0.075;
    for (const [a, b] of [ring, ...knobs]) for (let i = a; i < b; i++) p.array[i] = p.array[a + i % 3];          // the drawn ring over the great door: a carved wheel hangs higher up in its place
    // the ribs are drawn as round bars. In stone they get a profile: a roll in the middle, a deep hollow at each side of it
    const K = g.attributes.kind, at8 = (k) => ((k / 6 | 0) % 8 + [0, 1, 0, 1, 1, 0][k % 6]) % 8;
    for (const [a, b, r] of ribs) { const m = a / 3 + Math.floor((b - a) / 288) * 48; let lo = 0, y = 9; for (let k = 0; k < 48; k++) if (n.array[(m + k) * 3 + 1] < y - 1e-3) { y = n.array[(m + k) * 3 + 1]; lo = at8(k); } for (let k = 0; k < (b - a) / 3; k++) { const j = (at8(k) - lo + 8) % 8, d = j === 0 ? 0.22 : j === 1 || j === 7 ? -0.42 : j === 2 || j === 6 ? 0.10 : 0, v = a + k * 3; for (let q = 0; q < 3; q++) p.array[v + q] += n.array[v + q] * d * r; K.array[a / 3 + k] += d < 0 ? -0.30 : d; } }
    p.needsUpdate = K.needsUpdate = true; };
  return { geo: g, lines: L, keys, doors, slim, pins, tips };
}
