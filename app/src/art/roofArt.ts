// The rendered look of the roof chase (chapter 2). The street and the roof are drawn by one shader with the same projection as Rooftop.P(),
// so everything stands exactly where the game thinks it is. Only looks: lanes, jumps and hits stay in Rooftop.ts.
import Phaser from 'phaser';
import { Kit, mips } from './kit';
import { FRAMES } from '../atlas/roof';

const FRAG = `
precision highp float;
uniform float dist; uniform vec4 ga; uniform vec4 gb; uniform sampler2D iChannel0; uniform sampler2D iChannel1;
varying vec2 fragCoord;
const float HOR = 400., K = 530., LW = 340., CAM = 9.;
const vec3 FOG = vec3(.33, .27, .56);
float fog(float z) { return 1. - exp(-pow(max(z, 0.) / 46., 1.7)); }
bool inGap(float z, vec4 g, out float e) { if (z > g.x && z < g.y) { e = g.y; return true; } if (z > g.z && z < g.w) { e = g.w; return true; } return false; }
void main() {
  float X = fragCoord.x - 960., Y = 1080. - fragCoord.y; vec4 c = vec4(0.);
  // houses on both sides of the street, 3.3 lanes away, feet three units below the roof
  float s = abs(X) / (LW * 3.3), z = CAM / max(s, .001) - CAM;
  if (z < 110.) { float h = (HOR + K * s - Y) / (260. * s); float v = (h + 3.15) / 5.6; float side = X < 0. ? 0. : .43;
    if (v > 0. && v < .985) { vec4 w = texture2D(iChannel0, vec2((z + dist) / 48. * (X < 0. ? -1. : 1.) + side, 1. - v)); float f = fog(z); vec3 lift = vec3(.1, .045, .015) * smoothstep(.45, 0., v); w.rgb *= .66; w.rgb += lift * w.a; c = vec4(mix(w.rgb, FOG * w.a, f * .92), w.a); }
    else if (v <= 0.) { float s2 = (Y - HOR) / (K + 260. * 3.1), z2 = CAM / max(s2, .001) - CAM; c = vec4(mix(vec3(.46, .4, .58), FOG, fog(z2)), 1.); } }
  // behind them: a second row of houses, then the haze over the town
  if (c.a < 1. && Y > HOR - 190.) { vec4 b = vec4(0.); float s3 = abs(X) / (LW * 7.5), z3 = CAM / max(s3, .001) - CAM, v3 = ((HOR + K * s3 - Y) / (260. * s3) + 2.95) / 5.6;
    if (z3 < 90. && v3 > 0. && v3 < .985) { vec4 w = texture2D(iChannel0, vec2((z3 + dist) / 48. * (X < 0. ? -1. : 1.) + .27, 1. - v3)); b = vec4(mix(w.rgb * .6, FOG * w.a, .38 + .6 * fog(z3)), w.a); }
    b = b + vec4(mix(FOG, vec3(.4, .32, .5), clamp((Y - HOR) / 420., 0., 1.)), 1.) * smoothstep(HOR - 30., HOR + 66., Y) * (1. - b.a);
    c = c + b * (1. - c.a); }
  // the roof
  if (Y > HOR + 1.) { s = (Y - HOR) / K; z = CAM / s - CAM; float lx = X / (LW * s);
    if (abs(lx) < 1.72) { float e = 0., f = fog(z); vec3 col;
      if (inGap(z, ga, e) || inGap(z, gb, e)) { // open air: the wall of the next house, its snowy edge on top, dark further down
        float s1 = CAM / (e + CAM), h = (HOR + K * s1 - Y) / (260. * s1), x1 = X / (LW * s1);
        if (abs(x1) < 1.72) { vec2 b = vec2(x1 * 9., h * 22.); b.x += mod(floor(b.y), 2.) * .5; vec2 q = fract(b); float m = step(.06, q.x) * step(.14, q.y); col = mix(vec3(.2, .13, .16), vec3(.42, .18, .15) * (.85 + .3 * fract(sin(dot(floor(b), vec2(12.9, 78.2))) * 43758.5)), m) * exp(h * 1.5); col += vec3(.5, .24, .08) * smoothstep(-.7, -2.4, h) * .5; if (h > -.09) col = vec3(.84, .87, 1.); f = fog(e); }
        else { col = vec3(.12, .09, .2); } }
      else { vec4 t = texture2D(iChannel1, vec2(lx / 3.44 + .5, -(z + dist) / 16.)); col = t.rgb * (1.02 - .1 * abs(lx)); col += vec3(.2, .13, .06) * smoothstep(1.1, 1.7, abs(lx)); }
      c = vec4(mix(col, FOG, f), 1.); } }
  gl_FragColor = c;
}`;
export class RoofArt {
  kit: Kit; private sh!: Phaser.GameObjects.Shader;
  constructor(private s: Phaser.Scene) {
    this.kit = new Kit(s, ['roof_sky', 'roof_wall', 'roof_floor', 'roof_things'], 'roof_things', FRAMES, () => {
      s.add.image(0, 0, 'roof_sky').setOrigin(0).setDepth(-20); mips(s, 'roof_wall'); mips(s, 'roof_floor');
      const b = new Phaser.Display.BaseShader('roofRun', FRAG, undefined, { dist: { type: '1f', value: 0 }, ga: { type: '4f', value: { x: 999, y: 999, z: 999, w: 999 } }, gb: { type: '4f', value: { x: 999, y: 999, z: 999, w: 999 } } });
      this.sh = s.add.shader(b, 0, 0, 1920, 1080, ['roof_wall', 'roof_floor']).setOrigin(0).setDepth(-19);
    });
  }
  get ready() { return this.kit.ready; }
  street(dist: number, gaps: { z: number; len: number }[]) {
    const g = (i: number) => gaps[i] ? [gaps[i].z, gaps[i].z + gaps[i].len] : [999, 999], a = g(0), b = g(1), c = g(2), d = g(3), D = ((dist % 48) + 48) % 48;
    this.sh.setUniform('dist.value', D); this.sh.setUniform('ga.value', { x: a[0], y: a[1], z: b[0], w: b[1] }); this.sh.setUniform('gb.value', { x: c[0], y: c[1], z: d[0], w: d[1] });
  }
}
