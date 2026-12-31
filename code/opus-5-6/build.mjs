// node build.mjs  ->  Cathedral.html, one file that opens with a double click (classic script, no modules, no network)
import { deflateSync } from 'node:zlib';
import { readFileSync as rd, writeFileSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
const root = dirname(fileURLToPath(import.meta.url)), R = (f) => resolve(root, f);
let esbuild; for (const p of [R('x.js')]) try { esbuild = createRequire(p)('esbuild'); break; } catch {}
if (!esbuild) throw new Error('esbuild not found: run npm i esbuild in this folder');
// Three.js carries the shader text of every material it knows. This page uses its own shaders, so only the pieces that the
// lines, the plain coloured planes and the clipping need are kept. The rest becomes empty text
function slim(t) {
  const names = new Map([...t.matchAll(/(?:var|const) ([\w$]+) = "((?:[^"\\]|\\.)*)";/g)].map((m) => [m[1], m[2]])), i = t.indexOf('const ShaderChunk = {'), table = new Map([...t.slice(i, t.indexOf('};', i)).matchAll(/\n\t(\w+): ([\w$]+)/g)].map((m) => [m[1], m[2]]));
  const keep = new Set(), add = (k) => { if (keep.has(k) || !table.has(k)) return; keep.add(k); for (const m of (names.get(table.get(k)) || '').matchAll(/#include <(\w+)>/g)) add(m[1]); };
  ['meshbasic_vert', 'meshbasic_frag', 'common', 'color_pars_vertex', 'color_pars_fragment', 'color_vertex', 'color_fragment', 'fog_pars_vertex', 'fog_vertex', 'fog_pars_fragment', 'fog_fragment', 'logdepthbuf_pars_vertex', 'logdepthbuf_vertex', 'logdepthbuf_pars_fragment', 'logdepthbuf_fragment', 'clipping_planes_pars_vertex', 'clipping_planes_vertex', 'clipping_planes_pars_fragment', 'clipping_planes_fragment', 'tonemapping_pars_fragment', 'tonemapping_fragment', 'colorspace_pars_fragment', 'colorspace_fragment', 'project_vertex'].forEach(add);
  // whole parts that never run here: headsets, shadow maps, animation tracks, baked surroundings
  const gut = (head, body) => { const i = t.indexOf('\n' + head), a = t.indexOf('{', i), b = t.indexOf('\n}', a); if (i < 0 || a < 0 || b < 0) throw new Error('not found in three.js: ' + head); t = t.slice(0, a) + body + t.slice(b + 2); };
  gut('class WebXRManager ', '{ constructor() { super(); this.enabled = this.isPresenting = false; } setAnimationLoop() {} dispose() {} updateCamera() {} getCamera() { return null; } getRenderTarget() { return null; } getEnvironmentBlendMode() { return "opaque"; } }');
  gut('class WebXRController ', '{}'); gut('class PMREMGenerator ', '{}'); for (const f of ['_getBlurShader', '_getEquirectMaterial', '_getCubemapMaterial', '_getCommonVertexShader', '_createPlanes']) gut('function ' + f, '{}');
  gut('function WebGLShadowMap', '{ this.enabled = false; this.autoUpdate = true; this.needsUpdate = false; this.type = 1; this.render = function () {}; }');
  gut('function WebGLMorphtargets(', '{ return { update() {} }; }'); for (const f of ['WebGLCubeUVMaps', 'WebGLCubeMaps']) gut('function ' + f + '(', '{ return { get: (x) => x, dispose() {} }; }'); gut('function WebGLUniformsGroups(', '{ return { bind() {}, update() {}, dispose() {} }; }'); gut('class CubeCamera ', '{}');
  gut('class PropertyBinding ', '{}'); gut('class Composite ', '{}'); gut('class KeyframeTrack ', '{}'); gut('class CubicInterpolant ', '{}'); gut('class ObjectLoader ', '{}');
  for (const [k, v] of table) if (!keep.has(k) && names.has(v)) t = t.replace(new RegExp(`((?:var|const) ${v.replace(/\$/g, "\\$")} = )"(?:[^"\\\\]|\\\\.)*";`), '$1"";');
  return t;
}
// the page's own shaders lose their comments and indents
const tight = (t) => t.split('\n').map((l) => l.replace(/(^|[\s;{})])\/\/.*$/, '$1').trim()).filter(Boolean).join('\n');
const out = await esbuild.build({ entryPoints: [R('src/entry.js')], bundle: true, minify: true, format: 'iife', target: 'es2021', write: false, legalComments: 'none', plugins: [{ name: 'local', setup(b) { b.onLoad({ filter: /three\.module\.js$/ }, (x) => ({ contents: slim(rd(x.path, 'utf8')), loader: 'js' })); b.onLoad({ filter: /src\/[\w-]+\.js$/ }, (x) => ({ contents: tight(rd(x.path, 'utf8')), loader: 'js' })); b.onResolve({ filter: /^three$/ }, () => ({ path: R('vendor/three.module.js') })); b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: R('vendor/jsm/' + a.path.slice(13)) })); } }] });
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script'); const CHECK = (await import('node:os')).tmpdir() + '/vaire-check.js'; writeFileSync(CHECK, js); execFileSync('node', ['--check', CHECK]);
// the page carries its own code zipped and opens it on arrival, all browsers since 2023 can. PLAIN=1 node build.mjs leaves it readable
const PLAIN = !!process.env.PLAIN, OPEN = `(async()=>{const z=document.getElementById('z'),b=Uint8Array.from(atob(z.textContent),c=>c.charCodeAt(0)),s=document.createElement('script');z.remove();try{s.textContent=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).text();document.body.append(s)}catch(e){console.error(e);document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;inset:auto 24px 24px;color:#f6eddb;font:18px serif">This page needs a newer browser.</p>')}})()`;
let h = rd(R('index.html'), 'utf8').replace(/<script type="importmap">.*?<\/script>\n?/, '').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${rd(R(f)).toString('base64')})`).replace(/<script type="module"[^>]*><\/script>/, () => PLAIN ? `<script>${js}</script>` : `<script id="z" type="text/plain">${deflateSync(js, { level: 9 }).toString('base64')}</script><script>${OPEN}</script>`);
writeFileSync(R('Cathedral.html'), h); console.log('Cathedral.html', (h.length / 1024).toFixed(0), 'KB');
