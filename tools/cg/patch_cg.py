import re
p='/home/user/before-the-snow-melts/tools/cg.html';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b,n)
r("import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';","""import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';""")
# materials: normal maps + cloth sheen + image-based light
i=s.index("const M = (c, o = {}) =>");j=s.index("\n",i)
s=s[:i]+r"""// surface detail (CC0 normal maps and Poly Haven HDRIs, both from the npm package @pmndrs/assets; unpacked into ./tex)
const TL = new THREE.TextureLoader(), NT = {}; for (const k of ['0006', '0009', '0010', '0012', '0013', '0014', '0019', '0024', '0025', '0028']) NT['n' + k] = await TL.loadAsync('./tex/n' + k + '.jpg');
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, 256, 256); // knitted stitches
  for (let x = 0; x < 256; x += 32) for (let y = -32; y < 288; y += 21) for (const s of [-1, 1]) { g.save(); g.translate(x + 16 + s * 7, y); g.rotate(s * -.5); const q = g.createLinearGradient(-7, 0, 7, 0); q.addColorStop(0, 'rgb(40,128,200)'); q.addColorStop(.5, 'rgb(128,128,255)'); q.addColorStop(1, 'rgb(216,128,200)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 7, 14, 0, 0, 6.283); g.fill(); g.restore() } NT.knit = new THREE.CanvasTexture(c) }
const nTex = (k, x = 1, y = 1) => { const t = NT[k].clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; t.needsUpdate = true; return t };
const PM = new THREE.PMREMGenerator(r), ENVS = {}; async function setEnv(k, I) { if (!ENVS[k]) { const t = await new EXRLoader().loadAsync('./tex/' + k + '.exr'); t.mapping = THREE.EquirectangularReflectionMapping; ENVS[k] = PM.fromEquirectangular(t).texture } ENV = ENVS[k]; ENVI = I } let ENV = null, ENVI = .4;
const M = (c, o = {}) => { const q = { color: c, roughness: o.rough ?? .85, metalness: o.metal ?? 0, flatShading: o.flat ?? false, emissive: o.em ?? 0x000000, emissiveIntensity: o.ei ?? 1, map: o.map ?? null, emissiveMap: o.emap ?? null, transparent: !!o.tr, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide }; if (o.nm) { q.normalMap = nTex(o.nm, ...(o.nr || [1, 1])); q.normalScale = new THREE.Vector2(o.ns ?? .6, o.ns ?? .6) } if (o.sheen || o.coat) { if (o.sheen) { q.sheen = 1; q.sheenRoughness = .5; q.sheenColor = new THREE.Color(c).lerp(new THREE.Color(0xffffff), .35).multiplyScalar(o.sheen) } if (o.coat) { q.clearcoat = o.coat; q.clearcoatRoughness = .25 } return new THREE.MeshPhysicalMaterial(q) } return new THREE.MeshStandardMaterial(q) };"""+s[j:]
r("root = new THREE.Group(); scene.add(root); }","root = new THREE.Group(); scene.add(root); if (ENV) { scene.environment = ENV; scene.environmentIntensity = ENVI } }")
# characters
r("const coat = M(o.coat, { rough: .9 }), scarf = M(o.scarf, { rough: 1 }), skin = M(SKIN, { rough: .7 }), hair = M(o.hairCol ?? HAIR, { rough: .55 }), boot = M(0x2a2230, { rough: .6 })","const coat = M(o.coat, { rough: .92, nm: 'n0028', nr: [9, 5], ns: .4, sheen: .35 }), scarf = M(o.scarf, { rough: 1, nm: 'knit', nr: [6, 3], ns: .9, sheen: .6 }), skin = M(SKIN, { rough: .55, sheen: .25 }), hair = M(o.hairCol ?? HAIR, { rough: .42, nm: 'n0019', nr: [3, 1], ns: .35, coat: .35 }), boot = M(0x2a2230, { rough: .35, coat: .3 })")
r("const hm = M(0xf7f3f6, { rough: 1 });","const hm = M(0xe9e2e6, { rough: 1, nm: 'knit', nr: [9, 5], ns: 1, sheen: .15 });")
i=s.index("function eye(g, x, y, z)");j=s.index("\n",i)
s=s[:i]+"""function eye(g, x, y, z) { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 24, 18), M(0x1a0e16, { rough: .08, coat: 1 })); e.scale.set(.82, 1.2, .5); e.position.set(x, y, z); g.add(e); const ir = new THREE.Mesh(new THREE.SphereGeometry(.04, 18, 12), M(0x5a3018, { rough: .2, em: 0x3a1a08, ei: .5 })); ir.scale.set(.85, .8, .3); ir.position.set(x, y - .022, z + .02); g.add(ir); for (const [dx, dy, q] of [[.02, .032, .017], [-.016, -.024, .009]]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(q, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(x + dx, y + dy, z + .031); g.add(hl) } const lid = new THREE.Mesh(new THREE.TorusGeometry(.056, .009, 6, 18, 2.2), M(0x1a0e16)); lid.position.set(x, y + .012, z + .012); lid.rotation.z = .47; lid.scale.y = 1.15; g.add(lid); const br = new THREE.Mesh(new THREE.CapsuleGeometry(.009, .06, 4, 8), M(0x3a2418)); br.position.set(x * 1.08, y + .125, z - .012); br.rotation.z = Math.PI / 2 + (x < 0 ? .16 : -.16); g.add(br) }"""+s[j:]
# snow gets a surface
r("new THREE.Mesh(g, M(col, { map: t, rough: .95 }))","new THREE.Mesh(g, M(col, { map: t, rough: .82, nm: 'n0014', nr: [size / 7, size / 7], ns: .45 }))")
# market: a third variant with a clear sky
r("async function marketSet(frozen) {","async function marketSet(mode) { const frozen = mode === true, clear = mode === 'clear';")
r("stars(g, w, h * .7, 260); firework(","stars(g, w, h * .7, 260); if (clear) { clouds(g, w, h, 420, 900, '#a08ae0', 34); return } firework(")
r("M(0xffffff, { map: stoneTex('#6a6480', [6, 6]) })); plaza","M(0xffffff, { map: stoneTex('#6a6480', [6, 6]), nm: 'n0009', nr: [7, 7], ns: .8, rough: .5 })); plaza")
r("stringLights([[-8, 3.5, -2], [0, 6.5, -9]","if (clear) root.traverse(q => { if (q.isDirectionalLight) q.castShadow = false }); stringLights([[-8, 3.5, -2], [0, 6.5, -9]")
# fireworks ap
r("[0, 3.6, -6], [.55, .5, .85], 1.0)","[0, 3.6, -6], [.55, .5, .85], 1.0, { focus: [0, 1.2, 2.5], ap: .22 })")
# render: ambient occlusion, depth of field, bloom, grade
i=s.index("async function shot(");j=s.index("\n}",i)+2
s=s[:i]+r"""const DOF = { uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: .1 }, far: { value: 400 }, focus: { value: 8 }, ap: { value: 1 }, res: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse, tDepth; uniform float near, far, focus, ap; uniform vec2 res;
  float lin(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); } float coc(float d){ float c = (d - focus) / d; float dead = .1; c = sign(c) * max(0., abs(c) - dead); return clamp(c * ap, -.75, 1.); }
  vec3 ok(vec3 c){ return (c.r >= 0. && c.g >= 0. && c.b >= 0. && c.r < 1e4 && c.g < 1e4 && c.b < 1e4) ? c : vec3(0.); } // one bad pixel would become a dark square in the bloom
  void main(){ float d0 = lin(u), c0 = coc(d0); vec3 a = ok(texture2D(tDiffuse, u).rgb); float w = 1.; float R = res.y * .0125; for (int i = 1; i < 96; i++) { float f = float(i), rr = sqrt(f / 96.), an = f * 2.399963; vec2 o = vec2(cos(an), sin(an)) * rr; vec2 q = u + o * R / res; float d = lin(q), c = abs(coc(d)); if (d > d0) c = min(c, abs(c0) * 1.2); float k = smoothstep(rr - .12, rr + .05, c); vec3 t = min(ok(texture2D(tDiffuse, q).rgb), vec3(9.)); a += t * k; w += k; } gl_FragColor = vec4(a / w, 1.); }` };
const GRADE = { uniforms: { tDiffuse: { value: null } }, vertexShader: DOF.vertexShader, fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; void main(){ vec2 d = u - .5; float k = dot(d, d) * .0035; vec3 c = vec3(texture2D(tDiffuse, u + d * k).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - d * k).b); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.08); c += (vec3(-.012, .002, .022) * (1. - smoothstep(0., .45, l)) + vec3(.022, .008, -.016) * smoothstep(.5, 1., l)); c = mix(c, c * c * (3. - 2. * c), .22); gl_FragColor = vec4(c, 1.); }` };
async function shot(fov, pos, look, bloom = [.75, .55, .82], exposure = 1, o = {}) {
  cam = new THREE.PerspectiveCamera(fov, W / H, .1, 400); cam.position.set(...pos); cam.lookAt(...look); r.toneMappingExposure = exposure; cam.updateMatrixWorld();
  // depth without the snow in the air
  const dt = new THREE.WebGLRenderTarget(W, H); dt.depthTexture = new THREE.DepthTexture(W, H, THREE.FloatType); const hid = []; scene.traverse(m => { if (m.isPoints || m.isLine) { if (m.visible) { hid.push(m); m.visible = false } } }); r.setRenderTarget(dt); r.render(scene, cam); r.setRenderTarget(null); hid.forEach(m => m.visible = true);
  const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); comp.setPixelRatio(1); comp.setSize(W, H); comp.addPass(new RenderPass(scene, cam));
  const dof = new ShaderPass(DOF); dof.uniforms.tDepth.value = dt.depthTexture; dof.uniforms.focus.value = new THREE.Vector3(...(o.focus || [0, 1.2, 1])).distanceTo(cam.position); dof.uniforms.ap.value = o.ap ?? .7; dof.uniforms.res.value.set(W, H); comp.addPass(dof);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), ...bloom)); comp.addPass(new OutputPass()); comp.addPass(new ShaderPass(GRADE)); comp.render(); const u = r.domElement.toDataURL('image/png'); comp.dispose(); dt.dispose(); return u;
}"""+s[j:]
new=open('/tmp/work/new_scenes.js').read()
r("window.renderCG = async (k, fem = false) => { FEM = fem; const u = await SC[k](); return u };",new+"""
// which real sky lights each picture (reflections and soft fill)
const LIT = { lab: ['lab', .22], tree: ['night', .55], market: ['night', .5], square: ['night', .5], fireworks: ['night', .45], station: ['night', .5], title: ['night', .5], run: ['night', .5], roof: ['night', .5], sled: ['night', .55], lake: ['night', .6], aurora: ['night', .5], train: ['night', .55], blizzard: ['night', .4], reunion: ['night', .45], clockstop: ['dawn', .3], tunnel: ['night', .5], mirror: ['night', .7], clock: ['hall', .35], relight: ['dawn', .35], dawn: ['sunrise', .3], bridge: ['sunrise', .35] };
window.renderCG = async (k, fem = false) => { FEM = fem; await setEnv(...(LIT[k] || ['night', .4])); const u = await SC[k](); return u };""")
open('/tmp/work/cg/cg.html','w').write(s)
