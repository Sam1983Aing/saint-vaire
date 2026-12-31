// The opening: every line leaves the paper. Three flat drawings rise off one sheet as three solid models of light,
// blue from the plan, ruby from the front, gold from the section, slide into each other, and are one cathedral.
import * as THREE from 'three';
import { BEND, FLIGHT, FOLDLIB } from './fold-glsl.js';
import { INTRO } from './first.js';
import * as SH from './shaders.js';

// while the stone climbs, the camera rides up the corner of the front like a crane, close enough to feel the blocks, then lets go
const climb = (tl, fit, b, S) => { const c = (x, y, z, az, el, fov, size) => ({ look: V(x, y, z), az: az * Math.PI / 180, el: el * Math.PI / 180, fov, size }), k = tl ? 1.5 : 1, o = tl ? 0 : 1;
  return [[11.75, c(-9 - 6 * o, 9, 50 - 5 * o, -44, 10, 28, 33 * k)], [13.1, c(-7 - 6 * o, 21, 49 - 5 * o, -39, 4, 28, 35 * k)], [14.5, c(-5 - 9 * o, 39, 47 - 5 * o, -31, -2, 30, 58 * k)], [16.2, fit([...b, V(S.x0 + 6, 0, S.z1)], -25, 7, 32, tl ? [-0.92, 0.92, -0.72, 0.58] : [-0.46, 0.76, -0.82, 0.94])]]; };
export const SHIFT = 3.4;              // this opening is so much shorter than the first version's
export const driftAt = (T) => ss(11.2, 16.0, T);      // while the walls go up, the table turns into the square
const LOCK = 4.7, WAVE = 4.80, SWEEP = 1.5, ARRIVE = [3.35, 4.0, LOCK], HP = Math.PI / 2;
// how far the light has got, s seconds after it breaks out of the round window: slow enough over the church to follow it with the eye, then fast over the table
const front = (s) => -4 + 27 * s + 44 * s * s + 2600 * Math.max(s - 0.95, 0) ** 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return 0.55 * t * t * (3 - 2 * t) + 0.45 * t; };

export const COPY = {
  chap: [[0, 'Fold'], [4.6, 'Agree']],
  caps: [[2.5, 4.45, 'Every line leaves the paper', 'Blue from the plan, red from the front, gold from the section.'], [5.85, 7.2, 'They agree', 'Three flat drawings, one cathedral.']],
};

export function makeFold(X) {
  const { S, U, SU, M, scene, body, church, ink, sheets, renderer, fit, tall, PHONE, desk, first } = X, EYE = V(0, 20.6, 49);
  const F = {
    uBendA: { value: new THREE.Vector4(0, 0.6, 0, 0.3) }, uBendB: { value: new THREE.Vector4(0, 0.55, 0, -0.3) }, uCurl: { value: new THREE.Vector2(1, 1) }, uFT: { value: 0 },
    uFSh: { value: null }, uFShM: { value: new THREE.Matrix4() }, uDusk: { value: 0 }, uIris: { value: new THREE.Vector4(1e4, 1, 0, -1) }, uEye: { value: EYE.clone() }, uLamp: { value: 0 }, uRoseK: { value: 1 }, uRoseOff: { value: 0 }, uInkBack: { value: 0 },
    uRoseC: { value: V(0, 0, 0) }, uGlowP: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uGlowC: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uRes: SU.uRes,
  };
  if (first) Object.assign(F, first.U);
  const defs = first ? { FOLD: 1, FIRST: 1 } : { FOLD: 1 }, wear = (m) => { m.defines = { ...(m.defines || {}), ...defs }; Object.assign(m.uniforms, F); m.needsUpdate = true; };
  wear(church.material); wear(desk.material); sheets.forEach((s) => wear(s.material));

  // ---- the paper: thin boxes laid out in the drawing's own measure --------------------------------------------------
  const T = 0.45, dims = [[S.x0, S.x1, S.z0, S.z1], [S.x0, S.x1, 0, S.h], [S.z0, S.z1, 0, S.h]];
  sheets.forEach((s, i) => {
    const [a, b, c, d] = dims[i], g = new THREE.BoxGeometry(1, 1, T, i ? 20 : 30, i ? 56 : 40, 1), p = g.attributes.position, uvw = new Float32Array(p.count * 3), uv = g.attributes.uv;
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) + 0.5, v = p.getY(k) + 0.5; uvw.set([lerp(a, b, u), i ? lerp(c, d, v) : lerp(d, c, v), p.getZ(k) - T / 2], k * 3); uv.setXY(k, u, v); }
    g.setAttribute('aUVW', new THREE.BufferAttribute(uvw, 3)); s.geometry = g; s.position.set(0, 0, 0); s.rotation.set(0, 0, 0); s.updateMatrixWorld();
  });
  // the same roll and the same clock in js, for the camera and the lights
  const th = (s, un, b) => { const x = b.x + b.w * (un - 0.5) * 4 * b.x * (1 - b.x); let e = clamp(x * (1 + b.y) - (1 - s) * b.y); e = e * e * (3 - 2 * e); return HP * e + b.z * s * s + (b.w > 0 ? F.uCurl.value.x : F.uCurl.value.y) * 0.95 * s ** 5 * ss(0.3, 1.05, un); };
  const roll = (v, un, b) => { let x = 0, y = 0; const h = v / 14; for (let i = 0; i < 14; i++) { const t = th((i + 0.5) * h / 66, un, b); x += Math.cos(t) * h; y += Math.sin(t) * h; } const t = th(v / 66, un, b); return [x, y, Math.cos(t), Math.sin(t)]; };
  const flown = (t, i, s) => { const x = clamp((t - s) / (ARRIVE[i] - s)); if (!i) return lerp(x * x * (3 - 2 * x), x * x * x, 0.4); const k = i < 2 ? 0.13 : 0.16; return k * ss(0, 0.5, x) + (1 - k) * x ** (i < 2 ? 5 : 7); };
  const place = (i, u, v, w, o) => { if (!i) return o.set(u, w, v); if (i === 1) { const r = roll(v, (u + 30) / 58, F.uBendA.value); return o.set(u, r[1] + r[2] * w, -11 - r[0] + r[3] * w); } const r = roll(v, (u + 11) / 77, F.uBendB.value); return o.set(28 + r[0] - r[3] * w, r[1] + r[2] * w, u); };

  // ---- the church as a light, closed shell, so each model hides its own far side ---------------------------------------
  // long triangles and long lines are halved until they can follow the bend of the paper
  const LONG = 9, shell = (() => {
    const at = new Map(), P = [], I = []; const id = (x, y, z) => { const k = (Math.round((x + 100) * 400) * 131072 + Math.round((y + 10) * 400)) * 131072 + Math.round((z + 100) * 400); let i = at.get(k); if (i === undefined) { i = P.length / 3; P.push(x, y, z); at.set(k, i); } return i; };
    const tri = (a, b, c) => { const d = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]), m = (i, j) => id((P[i * 3] + P[j * 3]) / 2, (P[i * 3 + 1] + P[j * 3 + 1]) / 2, (P[i * 3 + 2] + P[j * 3 + 2]) / 2); if (a === b || b === c || a === c) return; const ab = d(a, b), bc = d(b, c), ca = d(c, a), x = Math.max(ab, bc, ca); if (x <= LONG) { I.push(a, b, c); return; } if (x === ab) { const q = m(a, b); tri(a, q, c); tri(q, b, c); } else if (x === bc) { const q = m(b, c); tri(a, b, q); tri(a, q, c); } else { const q = m(c, a); tri(a, b, q); tri(q, b, c); } };
    const eat = (g, ox = 0, oz = 0) => { const p = g.attributes.position.array, k = g.attributes.kind.array, ix = g.index && g.index.array, n = ix ? ix.length : p.length / 3; for (let i = 0; i < n; i += 3) { const v = [0, 1, 2].map((j) => (ix ? ix[i + j] : i + j)); if (k[v[0]] === 6) continue; tri(...v.map((j) => id(p[j * 3] + ox, p[j * 3 + 1], p[j * 3 + 2] + oz))); } };
    eat(M.geo); M.doors.forEach((d) => eat(d.geo, d.x, d.z));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); return g;
  })();
  const threads = (L) => { const A = [], cut = (a, b) => { if (a.distanceTo(b) > LONG) { const m = a.clone().lerp(b, 0.5); cut(a, m); cut(m, b); } else A.push(a.x, a.y, a.z, b.x, b.y, b.z); }; for (let i = 0; i < L.length; i += 6) cut(V(L[i], L[i + 1], L[i + 2]), V(L[i + 3], L[i + 4], L[i + 5]));
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.InstancedInterleavedBuffer(new Float32Array(A), 6, 1); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('instanceStart', new THREE.InterleavedBufferAttribute(b, 3, 0)); g.setAttribute('instanceEnd', new THREE.InterleavedBufferAttribute(b, 3, 3)); g.instanceCount = A.length / 6; return g; };
  const pens = M.lines.map(threads);

  // where a point of the church is while its drawing is on the way. SRC 0 plan, 1 front, 2 section, 3 arrived, 4 the ink
  const HUES = [V(0.10, 0.40, 1.50), V(1.50, 0.075, 0.14), V(1.42, 0.70, 0.05), V(1.9, 1.62, 1.22)];
  const PUT = `${BEND}${FLIGHT}varying vec3 vP,vM;
    #if SRC==0
      #define FOOT(p) p.xz
    #elif SRC==1
      #define FOOT(p) p.xy
    #else
      #define FOOT(p) p.zy
    #endif
    #if SRC<3
      float gOf(vec3 p){ return flown(float(SRC),leaves(float(SRC),FOOT(p))); }
    #else
      float gOf(vec3 p){ return 1.; }
    #endif
    vec3 put(vec3 p,float g){ vec3 N; float l=.12*(1.-g);
      #if SRC==0
        return onSheet(0.,p.x,p.z,l+p.y*g,N);
      #elif SRC==1
        return onSheet(1.,p.x,p.y,l+(p.z+11.)*g,N);
      #elif SRC==2
        return onSheet(2.,p.z,p.y,l+(28.-p.x)*g,N);
      #else
        return p;
      #endif
    }`;
  // the plan's model is cut where the plan was cut, and grows up. The section's is cut down the middle, and closes last
  const FRAG = `precision highp float; varying vec3 vP,vM; uniform vec2 uCut; uniform float uK,uHot,uA,uThin; uniform vec3 uHue,uCam; ${SH.NOISE}uniform sampler2D uAtlas; ${FOLDLIB}
    void cut(){
      #if SRC==0
        if(vM.y>uCut.x) discard;
      #elif SRC==2
        if(vM.x<uCut.y) discard;
      #elif SRC==3
        if(reveal(vP)>0.) discard;
      #elif SRC==4
        if(reveal(vP)<0.) discard;
      #endif
    }
    float lip(){
      #if SRC==0
        return exp(-(uCut.x-vM.y)*1.3);
      #elif SRC==2
        return exp(-(vM.x-uCut.y)*1.3);
      #else
        return 0.;
      #endif
    }
    `;
  const MAX = { transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthWrite: false };
  const cuts = [0, 1, 2, 3].map(() => ({ value: new THREE.Vector2(99, -99) })), uK = [0, 1, 2, 3].map(() => ({ value: 0 })), uHot = { value: 0 }, uPxW = { value: 1 };
  const uni = (src, w = 1, a = 1) => ({ ...F, uW: { value: w }, uA: { value: a }, uThin: { value: 1 }, uHue: { value: HUES[src] || V(0, 0, 0) }, uK: uK[src] || { value: 1 }, uCut: cuts[src] || cuts[3], uHot, uPxW, uAtlas: U.uAtlas, uCam: U.uCam });
  const lineMat = (src, w, a, extra = {}) => new THREE.ShaderMaterial({ ...MAX, ...(src === 4 ? { blendEquation: THREE.AddEquation, blendDst: THREE.OneMinusSrcAlphaFactor } : {}), defines: { ...defs, SRC: src, ...extra }, uniforms: uni(src, w, a),
    vertexShader: `attribute vec3 instanceStart,instanceEnd; uniform float uW,uPxW; uniform vec2 uRes; uniform vec3 uCam; varying float vE; ${PUT}
      void main(){ float ga=gOf(instanceStart); vec3 a,b;
        #ifdef STRING
          a=put(instanceStart,0.); b=put(instanceStart,ga); float gb=ga; vM=instanceStart;
        #else
          float gb=gOf(instanceEnd); a=put(instanceStart,ga); b=put(instanceEnd,gb); vM=mix(instanceStart,instanceEnd,position.y);
        #endif
        #if SRC<3
          vE=smoothstep(.0,.03,mix(ga,gb,position.y));
        #else
          vE=1.;
        #endif
        vP=mix(a,b,position.y); const float HAIR=SRC<3?.0045:.0022; a+=(uCam-a)*HAIR; b+=(uCam-b)*HAIR;       // a hair toward the eye, off its own surface
        mat4 PV=projectionMatrix*viewMatrix; vec4 ca=PV*vec4(a,1.),cb=PV*vec4(b,1.); vec2 d=(cb.xy/cb.w-ca.xy/ca.w)*uRes; float l=length(d); d=l>1e-3?d/l:vec2(1.,0.); vec4 c=position.y<.5?ca:cb;
        vec2 off=vec2(-d.y,d.x)*position.x+d*(position.y-.5)*.8; c.xy+=off*uW*uPxW/uRes*c.w; gl_Position=c; if(vE<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `${FRAG}varying float vE; void main(){ cut();
        #if SRC==4
          gl_FragColor=vec4(vec3(.022,.018,.015)*uA,uA);
        #else
          float near_=1.;
        #if SRC==3
          near_=mix(.66,2.5,exp(min(reveal(vP),0.)*.16));
        #endif
          gl_FragColor=vec4(mix(uHue,vec3(1.9,1.62,1.22),uHot)*uK*uA*vE*near_*(1.+.7*lip())*mix(uThin,2.-uThin,smoothstep(40.,43.,vM.y)),0.);
        #endif
      }` });
  const shellMat = (src, depth) => new THREE.ShaderMaterial({ ...(depth ? { transparent: true, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 } : MAX), defines: { ...defs, SRC: src }, uniforms: uni(src),
    vertexShader: `varying float vG; ${PUT} void main(){ vM=position; vG=gOf(position); vP=put(position,vG); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: depth ? `${FRAG}void main(){ cut(); gl_FragColor=vec4(0.); }` : `varying float vG; ${FRAG}void main(){ cut(); vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); float f=abs(dot(N,normalize(uCam-vP)));
        float k=gl_FrontFacing||vM.y<1.?.022+.16*pow(1.-f,3.)+.030*abs(N.y)+.35*lip()*(1.-(SRC==0?abs(N.y):abs(N.x))):.40; gl_FragColor=vec4(mix(uHue,vec3(1.9,1.62,1.22),uHot)*k*uK*smoothstep(.0,.07,vG),0.); }` });
  const add = (geo, mat, o) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = o; m.visible = false; scene.add(m); return m; };
  const group = [0, 1, 2, 3].map((src) => {
    const o = 10 + src * 10, deep = add(shell, shellMat(src, true), o), out = [deep, add(shell, shellMat(src, false), o + 1)];
    // each model starts on clear depth: it hides its own far side and never the other two
    if (src < 3) deep.onBeforeRender = (r) => { r.state.buffers.depth.setMask(true); r.clearDepth(); };
    pens.forEach((g, i) => out.push(add(g, lineMat(src, [PHONE ? 1.05 : 1.5, PHONE ? 0.65 : 0.85][i], [1, PHONE ? 0.32 : 0.42][i]), o + 2)));
    return out;
  });
  const final = pens.map((g, i) => add(g, lineMat(4, (PHONE ? [1.0, 0.55] : [1.55, 0.8])[i], 1), 4));
  // the round window goes with the front: painted glass on the paper, then a lamp on its way to its place in the wall
  const roseG = new THREE.CircleGeometry(4.2, 48), rose = add(roseG, new THREE.ShaderMaterial({ ...MAX, defines: { ...defs, SRC: 1 }, uniforms: uni(1), vertexShader: `varying vec2 vQ; uniform vec3 uCam; ${PUT} void main(){ vQ=position.xy/4.2; vM=position+vec3(0.,20.6,49.5); vP=put(vM,flown(1.,leaves(1.,vec2(0.,20.6)))); vec3 e=vP+(uCam-vP)*.003; gl_Position=projectionMatrix*viewMatrix*vec4(e,1.); }`,
    fragmentShader: `varying vec2 vQ; ${FRAG}void main(){ if(reveal(vP)>0.) discard; vec3 t=roseAt(vQ*.985,clamp(log2(fwidth(vQ.x)*512.),0.,6.)); gl_FragColor=vec4((pow(t,vec3(1.1))*2.5+t*.12)*uA,0.); }` }), 29);
  const sg = (() => { const L = M.lines[0], a = []; for (let i = 0; i < L.length; i += 6 * (PHONE ? 90 : 60)) a.push(...L.slice(i, i + 6)); return threads(a); })();
  const strings = [0, 1, 2].map((src) => add(sg, lineMat(src, 0.6, 0.3, { STRING: 1 }), 13 + src * 10));

  // where the light crosses a line it throws off sparks. Each one knows when its moment is, so they run backwards as well
  const sparks = first && (() => { const L = M.lines[0], N = PHONE ? 600 : 1500, P = new Float32Array(N * 3), R = new Float32Array(N * 4), rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < N; i++) { const k = Math.floor(rnd(i) * L.length / 6) * 6, u = rnd(i + 0.31); for (let j = 0; j < 3; j++) P[i * 3 + j] = lerp(L[k + j], L[k + 3 + j], u); const d = Math.hypot(P[i * 3], P[i * 3 + 1] - 20.6, P[i * 3 + 2] - 49); let a = 0, b = SWEEP; for (let n = 0; n < 18; n++) { const m = (a + b) / 2; if (front(m) < d) a = m; else b = m; } R.set([WAVE + a - 0.08 - 0.30 * rnd(i + 0.13), rnd(i + 0.57), rnd(i + 0.77), rnd(i + 0.93)], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 4));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...F, uPxW, uCam: U.uCam },
      vertexShader: `attribute vec4 aR; uniform float uFT,uPxW; uniform vec2 uRes; varying float vA; void main(){ float life=.35+.65*aR.y,s=(uFT-aR.x)/life; if(s<0.||s>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; } float q=uFT-aR.x; vec3 o=normalize(position-vec3(0.,20.6,34.)+.001),r=(aR.yzw-.5)*vec3(9.,9.,9.); vec3 p=position+(o*(7.+15.*aR.z)+r*1.6+vec3(0.,9.,0.))*(q-.42*q*q)-vec3(0.,11.,0.)*q*q; vA=(1.-s)*(1.-s)*(.5+.9*aR.w); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_PointSize=uPxW*(2.8+5.4*aR.w*aR.w)*(1.-.45*s); }`,
      fragmentShader: `precision highp float; varying float vA; void main(){ float r=length(gl_PointCoord*2.-1.),a=smoothstep(1.,.0,r); gl_FragColor=vec4(vec3(4.6,2.9,1.2)*a*vA,0.); }` })); m.frustumCulled = false; m.renderOrder = 45; m.visible = false; scene.add(m); return m; })();

  // ---- one shadow map for everything made of paper ----------------------------------------------------------------------
  const SM = PHONE ? 1536 : 2560, rt = new THREE.WebGLRenderTarget(SM, SM, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const sun = new THREE.OrthographicCamera(-112, 112, 112, -112, 1, 330), KL = V(-0.4584, 0.6576, 0.5979), mid = V(26, 14, -4); sun.position.copy(mid).addScaledVector(KL, 165); sun.lookAt(mid); sun.updateMatrixWorld(); F.uFShM.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
  const shScene = new THREE.Scene(), dm = (m) => { m.frustumCulled = false; m.matrixAutoUpdate = false; shScene.add(m); return m; };
  const flatF = 'precision highp float; void main(){ gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.); }';
  sheets.forEach((s, i) => dm(new THREE.Mesh(s.geometry, new THREE.ShaderMaterial({ defines: defs, uniforms: { ...F, uSheet: { value: i }, uFlatN: { value: V(0, 1, 0) } }, vertexShader: SH.SHEET_V, fragmentShader: flatF, side: THREE.DoubleSide }))));
  const shChurch = dm(new THREE.Mesh(M.geo, new THREE.ShaderMaterial({ defines: defs, uniforms: { ...F, uAtlas: U.uAtlas }, vertexShader: SH.STONE_V, fragmentShader: `precision highp float; varying vec3 vP; ${SH.NOISE}uniform sampler2D uAtlas; ${FOLDLIB} void main(){ if(reveal(vP)<0.) discard; gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.); }`, side: THREE.DoubleSide })));
  let shKey = '';
  function shadow(key) { if (key === shKey) return; shKey = key; F.uFSh.value = null; renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(shScene, sun); renderer.setRenderTarget(null); F.uFSh.value = rt.texture; }

  // ---- the score ----------------------------------------------------------------------------------------------------------
  function paper(t) {
    const A = F.uBendA.value, B = F.uBendB.value, ring = (a, k, f, d) => (t > a ? k * Math.exp(-(t - a) * d) * Math.sin((t - a) * f) : 0), shake = ring(ARRIVE[0], 0.012, 26, 8) + ring(ARRIVE[1], 0.022, 26, 7) + ring(LOCK, 0.055, 24, 4.2), rest = (1 - ss(0.2, 2.0, t)) * (first ? ss(0, 0.9, t) : 1), lift = first ? ss(0, 1.0, t) : 1;
    A.set(soft(0, 3.0, t), 0.42, shake + ring(3.0, 0.045, 15, 5) + 0.13 * rest, 0.3); B.set(soft(0.1, 3.25, t), 0.36, -shake * 0.8 + ring(3.25, 0.045, 15, 5) + 0.16 * rest, -0.3); F.uCurl.value.set(1.45 * lift * (1 - ss(0.9, 2.6, t)), 1.45 * lift * lerp(1, 0.17, ss(0.9, 2.9, t)) * (1 - ss(5.6, 7.4, t)));
  }
  // the sheet's outline while it bends, so the camera never loses an edge of it
  const corners = (t) => { paper(t); const o = [V(S.x0, 0, S.z1), V(S.x1, 0, S.z1), V(S.x0, 0, S.z0)]; for (const v of [22, 44, 66]) for (const e of [0, 1]) o.push(place(1, e ? S.x1 : S.x0, v, 0, V(0, 0, 0)), place(2, e ? S.z1 : S.z0, v, 0, V(0, 0, 0))); return o; };

  function keys(old) {      // T here is the first version's clock, so the stone and everything after it keep their numbers
    const t0 = SHIFT, tl = tall(), flat = [V(S.x0, 0, S.z1), V(S.x1 + S.h, 0, S.z1), V(S.x0, 0, S.z0 - S.h), V(S.x1 + S.h, 0, S.z0 - S.h)];
    const b = []; for (const x of [-18.5, 18.5]) for (const z of [-8, 53]) b.push(V(x, 0, z), V(x, 38, z)); b.push(V(-9.4, 63.6, 47), V(9.4, 63.6, 47), V(0, 57, 10));
    const A = tl ? [-0.92, 0.92, -0.74, 0.44] : [-0.36, 0.95, -0.88, 0.92], B = tl ? [-0.95, 0.95, -0.72, 0.52] : [-0.38, 0.95, -0.92, 0.94], C = tl ? [-0.86, 0.88, -0.75, 0.49] : [-0.30, 0.80, -0.84, 0.90];
    const E = [-0.955, 0.955, -0.72, 0.52], D = tl ? E : [-0.36, 0.92, -0.86, 0.96], T_ = tl ? [V(S.x0 + 1.5, 56, S.z0)] : [];       // on a phone the front's title stays in the frame
    const mids = [[1.4, fit(corners(1.4), -8, 71, 8, B)], [2.0, fit(corners(2.0), -16, 60, 10, B)], [2.7, fit(corners(2.7), -25, 45, 14, B)], [3.7, fit([...b, ...T_, V(S.x0, 0, S.z1), V(S.x0, 62, S.z0), V(S.x1, 66, S.z0), ...(tl ? [V(S.x1, 60, S.z1), V(S.x1, 0, S.z1)] : [])], -34, 27, 20, D)], [4.75, fit([...b, ...T_, V(S.x0, 0, 60), ...(tl ? [V(S.x1, 60, S.z1), V(S.x1, 0, S.z1)] : [])], tl ? -38 : -40, tl ? 19 : 16, 26, tl ? E : C)], [6.5, tl ? fit([...b, ...T_, V(S.x1, 60, S.z1)], -36, 16, 27, E) : fit([...b, V(S.x1, 57, S.z1 - 3)], -37, 14, 27, [-0.32, 0.95, -0.84, 0.95])]];
    const K = first && first.keys(X.asp(), fit, corners, tl);
    // the crane takes over only once the light has swept the table: until then the camera follows the approved path
    const start = [...(K ? [[t0 - INTRO, K.from], [t0, K.at], [t0 + 0.12, K.at]] : [[0, fit(flat, 0, 90, 4, A)], [t0 + 0.3, fit(flat, 0, 90, 4, A)]]), ...(K ? [...K.mids, ...mids.slice(3)] : mids).map(([t, k]) => [t + t0, k])], keys = [...start, ...climb(tl, fit, b, S), ...old.filter((k) => k[0] > 17)];
    keys.early = [...start, ...(tl ? [[12.4, fit([...b, ...T_, V(S.x0, 0, S.z1)], -36, 13, 26, C)], [15.6, fit([...b, ...T_, V(S.x0 + 6, 0, S.z1)], -26, 9, 31, C)]] : []), ...old.filter((k) => k[0] > (tl ? 17 : 12))]; return keys;
  }

  // only the model that is moving is bright. Blue and red make violet where they agree, then gold turns it white
  const ACT = [(t) => lerp(lerp(1, 0.30, ss(3.1, 3.45, t)), 0.52, ss(3.88, 4.08, t)) + (t > 4 ? 0.35 * Math.exp(-(t - 4) * 9) : 0), (t) => lerp(1, 0.42, ss(3.98, 4.22, t)) + (t > 4 ? 0.35 * Math.exp(-(t - 4) * 9) : 0), (t) => 1 - 0.74 * ss(2.85, 3.25, t) * (1 - ss(3.92, 4.18, t))];
  const LIT = [[0, 0, 22, 34, 1.15], [1, 0, 24, 46, 0.9], [2, 22, 18, 26, 1.3]], GLOW = [V(0.08, 0.27, 1.0), V(0.92, 0.07, 0.11), V(0.85, 0.42, 0.05)];
  function apply(T) {
    const t = T - SHIFT, on = T < 10.42; F.uFT.value = t; if (first) first.apply(t, driftAt(T)); paper(t); SU.uDraw.value = 2; SU.uBox.value = 0; SU.uLit.value = 1; U.uFront.value.set(-99, 99, 99);
    const past = t - LOCK, sec = Math.max(t - WAVE, 0), w = clamp(sec / SWEEP), wave = t >= WAVE ? front(sec) : -1, iris = F.uIris.value;
    // dusk closes in on the round window, and daylight bursts back out of it when it lands in the wall
    if (t < LOCK) { const c = ss(0.05, 1.05, t); iris.set(lerp(175, -46, c), 46, 0, -1); F.uDusk.value = t > 0.05 ? 1 : 0; place(1, 0, 20.6, 0, F.uEye.value); }
    else { F.uEye.value.copy(EYE); F.uDusk.value = w < 1 ? 1 : 0; const r = Math.max(wave, 0); iris.set(t < WAVE ? -30 : r - 7, 14 + r * 0.30, w < 1 ? 1 - w ** 3 : 0, w >= 1 ? 1e4 : wave < 0 ? -1 : r); }
    const gr = flown(t, 1, 0.03); place(1, 0, 20.6, 60.5 * gr, F.uRoseC.value); F.uRoseOff.value = ss(0.004, 0.05, gr) ;
    F.uRoseK.value = 1 - ss(11, 15, T) * 0.9; F.uLamp.value = ss(LOCK + 0.55, LOCK + 2.0, t) * (1 - ss(18, 21, T)); F.uInkBack.value = ss(LOCK + 0.5, LOCK + 1.4, t);
    // the three models, then the one they make
    const flying = t > 0.02 && t < LOCK, landed = t >= LOCK && w < 0.8, hot = ss(LOCK - 0.10, LOCK, t), beat = Math.exp(-Math.max(past, 0) * 5);
    uHot.value = hot; cuts[0].value.x = 4 + 66 * ss(1.1, 3.15, t); cuts[2].value.y = -26 * ss(3.8, 4.55, t); uPxW.value = X.dpr();
    group.forEach((g, i) => { const vis = i < 3 ? flying : landed; g.forEach((m) => (m.visible = vis)); uK[i].value = i < 3 ? lerp(ACT[i](t), 1, hot) : 0.8 + 0.5 * beat; g[3].material.uniforms.uThin.value = i < 3 ? 1 - 0.6 * ss(3.0, 3.6, t) * (1 - hot) : 1; });
    rose.visible = gr > 0.002 && (landed || flying); strings.forEach((m) => { m.visible = flying && t > 1.2; m.material.uniforms.uA.value = 0.3 * ss(1.4, 2.4, t) * (1 - ss(LOCK - 1.1, LOCK - 0.3, t)); });
    LIT.forEach(([i, u, v, d, k], n) => { const g = flown(t, i, [0.8, 0.22, 0.95][i]); place(i, u, v, 5 + d * g, F.uGlowP.value[n]); F.uGlowC.value[n].copy(GLOW[n]).multiplyScalar(k * (0.35 + 0.65 * ACT[i](t)) * ss(0, 0.5, t - [0.65, 0.08, 0.85][i]) * (0.55 + 0.45 * g)).lerp(V(0.56, 0.46, 0.33), hot).multiplyScalar(past > 0 ? 1 + beat : 1); });
    if (sparks) sparks.visible = t > WAVE && t < WAVE + SWEEP + 1; const shown = wave >= 0; body.visible = shown; shChurch.visible = shown; final.forEach((m) => (m.visible = on && shown)); ink.forEach((l) => (l.visible = !on && l.visible));
    shadow(t > LOCK + 2.0 ? 'still' : Math.max(t, 0).toFixed(4));
    return { flash: 0, bloom: ss(0.35, 1.3, t) * (past < 0 ? 0.32 + 0.16 * hot : (0.32 + 0.4 * beat) * (1 - ss(1.1, 1.8, past))), ao: shown ? 0.55 * ss(1.0, 1.9, past) : 0 };
  }
  return { apply, keys, F };
}
