// The rendered look of the side-view sled ride (chapter 3): layered night city, a snow slope with depth, and rendered things standing on it.
// Pictures come from assets/bg (tools/cg/packhill.py) and arrive while the opening talk runs. Until then, or if they never arrive,
// the scene keeps its drawn look. Nothing here touches the ride itself: heights, pick-ups and hits all stay in HillSled.ts.
import Phaser from 'phaser';
import { HILL_FRAMES } from './hillAtlas';

const FILES = ['sky', 'far', 'near', 'hills', 'snow', 'ice', 'things'];
const T = 1024, STEP = 32, N = T / STEP + 1, DEEP = 1500; // one stretch of slope: width, column spacing, columns, height
const BACK = [0xb0b4d8, 0x74789c, 0x8c94c0]; // how far each backdrop layer steps back: far town, near houses, hills
const dim = (a: number, b: number) => ((a >> 16) * (b >> 16) / 255 << 16) | ((a >> 8 & 255) * (b >> 8 & 255) / 255 << 8) | ((a & 255) * (b & 255) / 255 | 0);
export class HillArt {
  ready = false; private dead = false; private layers: { im: Phaser.GameObjects.Image[]; w: number; k: number; y: number; ky: number }[] = []; private ropes: any[] = []; private pool = new Map<string, Phaser.GameObjects.Image>(); private seen = new Set<string>(); private sky!: Phaser.GameObjects.Image; private shade!: Phaser.GameObjects.Ellipse;
  constructor(private s: Phaser.Scene) {
    s.events.once('shutdown', () => { this.dead = true; this.ready = false; });
    if (location.protocol === 'file:' || s.game.renderer.type !== Phaser.WEBGL) return;
    Promise.all(FILES.map(n => new Promise<void>((ok, no) => { const k = 'hill_' + n; if (s.textures.exists(k)) return ok(); const i = new Image(); i.onload = () => { if (!s.textures.exists(k)) s.textures.addImage(k, i); ok(); }; i.onerror = no; i.src = 'assets/bg/' + k + '.webp'; }))).then(() => { if (!this.dead) this.build(); }).catch(() => { /* keep the drawn look */ });
  }
  private build() {
    const s = this.s, t = s.textures.get('hill_things'); for (const [k, f] of Object.entries(HILL_FRAMES)) if (!t.has(k)) { const fr = t.add(k, 0, f[0], f[1], f[2], f[3]); if (fr) { fr.customPivot = true; fr.pivotX = f[4]; fr.pivotY = f[5]; } }
    this.sky = s.add.image(0, 0, 'hill_sky').setOrigin(0).setDisplaySize(1920, 1080).setScrollFactor(0).setDepth(-9);
    for (const [n, w, h, k, y, ky, d] of [['far', 2880, 800, .07, 20, .05, -8], ['near', 2880, 660, .2, 130, .12, -7], ['hills', 2880, 560, .42, 480, .22, -6]] as [string, number, number, number, number, number, number][])
      this.layers.push({ im: [0, 1].map(() => s.add.image(0, 0, 'hill_' + n).setOrigin(0).setDisplaySize(w + 1, h).setScrollFactor(0).setDepth(d)), w, k, y, ky });
    for (let i = 0; i < 4; i++) { const r: any = s.add.rope(0, 0, 'hill_snow', undefined, Array.from({ length: N }, (_, q) => new Phaser.Math.Vector2(q * STEP, 0)), true); r.setDepth(0); r.updateVertices(); this.ropes.push(r); }
    s.add.rectangle(0, 0, 1920, 1080, 0x26346e, .22).setOrigin(0).setScrollFactor(0).setDepth(-5); // haze: the town stays behind, what matters on the slope stays in front
    this.shade = s.add.ellipse(0, 0, 190, 26, 0x1a2458, .35).setDepth(2.5);
    this.ready = true;
  }
  // backdrop and slope for this frame
  frame(cam: Phaser.Cameras.Scene2D.Camera, h: (x: number) => number, st: number, ice: boolean) {
    this.seen.clear(); const cold = [0xffffff, 0xe6ecff, 0xc6dcff, 0xb4c4f4][st] ?? 0xffffff; this.sky.setTint(cold);
    this.layers.forEach((l, i) => { const x = (((cam.scrollX * l.k + st * (700 + i * 430)) % l.w) + l.w) % l.w; l.im.forEach((im, j) => im.setPosition(j * l.w - x, l.y - cam.scrollY * l.ky).setTint(dim(cold, BACK[i]))); });
    const k0 = Math.floor((cam.scrollX - 40) / T), key = ice ? 'hill_ice' : 'hill_snow';
    this.ropes.forEach((r, i) => { const x0 = (k0 + i) * T; if (x0 > cam.scrollX + 1960) { r.setVisible(false); return; } r.setVisible(true); if (r.texture.key !== key) r.setTexture(key); const v = r.vertices; for (let q = 0; q < N; q++) { const x = x0 + q * STEP, y = h(x) - 12; v[q * 4] = x; v[q * 4 + 1] = y; v[q * 4 + 2] = x; v[q * 4 + 3] = y + DEEP; } r.dirty = false; });
  }
  // a rendered thing standing at (x, y); id keeps the same sprite from frame to frame. size: height of one metre in pixels
  put(id: string, frame: string, x: number, y: number, size: number, depth = -1) {
    let im = this.pool.get(id); if (!im) { im = this.s.add.image(0, 0, 'hill_things', frame); this.pool.set(id, im); } else if (im.frame.name !== frame) im.setFrame(frame);
    const f = HILL_FRAMES[frame]; this.seen.add(id); return im.setOrigin(f[4], f[5]).setScale(size / f[6]).setPosition(x, y).setDepth(depth).setVisible(true).setRotation(0).setAlpha(1);
  }
  // trees, snowmen and lamps along the slope: always the same ones at the same place
  scenery(x0: number, x1: number, h: (x: number) => number, seed: number, clear: (x: number) => boolean) {
    for (let i = Math.floor((x0 - 200) / 210); i * 210 < x1 + 200; i++) { const q = Math.abs(Math.sin(i * 12.9898 + seed * 3.1) * 43758.5453) % 1, q2 = Math.abs(Math.sin(i * 78.233 + seed) * 12543.123) % 1; if (q > .74 || i < 1) continue; const x = i * 210 + (q2 - .5) * 120; if (clear(x)) continue;
      const lamp = i % 7 === 3, k = lamp ? 'lamp' : q < .06 ? 'snowman' : q < .13 ? 'tree3' : q < .45 ? 'tree1' : 'tree2'; this.put('s' + (((i % 40) + 40) % 40), k, x, h(x) + 8, k === 'snowman' ? 74 : lamp ? 96 : 70 + q2 * 62, -1 - q2 * .5).setTint(lamp ? 0xc0c4e0 : 0x98a2d0); }
  }
  shadow(x: number, y: number, ang: number, up: number) { this.shade.setPosition(x, y).setRotation(ang).setScale(Math.max(.35, 1 - up / 900), 1).setAlpha(Math.max(0, 1 - up / 700)); }
  done() { for (const [id, im] of this.pool) if (!this.seen.has(id)) im.setVisible(false); }
}
