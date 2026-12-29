// The rendered festival stage of chapter 4: night market, clock tower, a crowd that bobs to the music, the wooden floor and soft coloured lamps.
// Used by the cha-cha (Latin.ts) and the gesture dance (gesture.ts). Pictures: assets/bg/stage*.webp (tools/cg/packstage.py).
// Everything goes into one container, so the scene's own drawings stay in front. Until the pictures are there the scenes keep their drawn look.
import Phaser from 'phaser';
import { BULBS, CROWD_Y, CROWD_H } from './stageAtlas';

const FILES = ['stage', 'stage_crowd', 'stage_dream'], EDGE = 584, W = 1920, H = 1080;
export const LAMPS = [237, 600, 960, 1322, 1683], LAMP_Y = 62; // where the lamps hang in the picture
const LAMP_C = [0xff6a8a, 0xffc860, 0x7ac0ff, 0xffc860, 0xff6a8a], ADD = Phaser.BlendModes.ADD;
export class StageArt {
  ready = false; box: Phaser.GameObjects.Container; calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  private crowd: Phaser.GameObjects.Image[] = []; private bulbs: Phaser.GameObjects.Image[] = []; private beam: Phaser.GameObjects.Image[] = []; private pools: Phaser.GameObjects.Image[] = []; private flat: Phaser.GameObjects.Image[] = []; private lady: Phaser.GameObjects.Image | null = null; private dead = false; private step = -1;
  constructor(private s: Phaser.Scene, private dim = 0xffffff, private dancer = false) {
    this.box = s.add.container(0, 0); s.events.once('shutdown', () => { this.dead = true; this.ready = false; });
    if (location.protocol === 'file:' || s.game.renderer.type !== Phaser.WEBGL) return;
    Promise.all(FILES.map(k => new Promise<void>((ok, no) => { if (s.textures.exists(k)) return ok(); const i = new Image(); i.onload = () => { if (!s.textures.exists(k)) s.textures.addImage(k, i); ok(); }; i.onerror = no; i.src = 'assets/bg/' + k + '.webp'; }))).then(() => { if (!this.dead) this.build(); }).catch(() => { /* keep the drawn look */ });
  }
  drop() { this.dead = true; this.ready = false; this.box.destroy(); }
  private soft() { // a lamp's cone and a round glow, painted once
    const T = this.s.textures; if (!T.exists('st_glow')) { const c = T.createCanvas('st_glow', 128, 128)!, g = c.getContext(), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); c.refresh(); }
    if (!T.exists('st_beam')) { const w = 256, h = 512, c = T.createCanvas('st_beam', w, h)!, g = c.getContext(), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, half = .035 + .46 * v, u = Math.abs(x / w - .5) / half, a = u < 1 ? Math.pow(1 - u * u, 1.6) * Math.pow(1 - v, .8) * Math.min(1, v * 14) : 0, i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = a * 255; } g.putImageData(d, 0, 0); c.refresh(); }
  }
  private build() {
    const s = this.s, add = (o: Phaser.GameObjects.Image) => { this.box.add(o); return o; }, part = (key: string, name: string, x: number, y: number, w: number, h: number) => { const t = s.textures.get(key); if (!t.has(name)) t.add(name, 0, x, y, w, h); return name; }; this.soft();
    const kx = s.textures.get('stage').source[0].width / W, piece = (n: string, x: number, y: number, w: number, h: number) => { const im = add(s.add.image(x, y, 'stage', part('stage', n, Math.round(x * kx), Math.round(y * kx), Math.round(w * kx), Math.round(h * kx))).setOrigin(0).setDisplaySize(w, h)); this.flat.push(im); return im; };
    piece('all', 0, 0, W, H);
    for (const [x, y, c] of BULBS) this.bulbs.push(add(s.add.image(x, y, 'st_glow').setTint(c).setBlendMode(ADD).setDisplaySize(74, 74).setAlpha(0)));
    const ct = s.textures.get('stage_crowd').source[0], hh = ct.height / 2; for (const h of [1, 0]) this.crowd[h] = add(s.add.image(-20, CROWD_Y, 'stage_crowd', part('stage_crowd', 'h' + h, 0, Math.round(h * hh), ct.width, Math.floor(hh))).setOrigin(0).setDisplaySize(W + 40, CROWD_H * 1.02));
    piece('floor', 0, EDGE, W, H - EDGE); piece('spL', 0, 402, 180, EDGE - 402); piece('spR', 1741, 402, 179, EDGE - 402); // the floor and the loudspeakers stand in front of the crowd
    this.flat.forEach(i => i.setTint(this.dim)); this.crowd.forEach(i => i.setTint(this.dim));
    for (let i = 0; i < 2; i++) this.pools.push(add(s.add.image(0, 0, 'st_glow').setBlendMode(ADD).setVisible(false)));
    if (this.dancer) { const t = s.textures.get('stage_dream').source[0], w = Math.floor(t.width / 3); for (let i = 0; i < 3; i++) part('stage_dream', 'd' + i, i * w, 0, w, t.height); this.lady = add(s.add.image(0, 0, 'stage_dream', 'd0').setOrigin(.5, 1).setVisible(false)); }
    LAMPS.forEach((x, i) => this.beam.push(add(s.add.image(x, LAMP_Y, 'st_beam').setOrigin(.5, 0).setTint(LAMP_C[i]).setBlendMode(ADD).setDisplaySize(430, 900).setAlpha(.2))));
    this.ready = true;
  }
  // beat: position in the music, in beats; hot: where the lamps look; glow: 0..1 extra light
  frame(t: number, beat: number, hot: number, glow = 0) {
    if (!this.ready) return; const c = this.calm, k = c ? 0 : 1; this.crowd.forEach((im, h) => { const p = Math.abs(Math.sin((beat + h) * Math.PI / 2)); im.y = CROWD_Y + 6 - k * p * 13; im.x = -20 + k * Math.sin(beat * Math.PI / 4 + h * 2) * 5; });
    this.bulbs.forEach((b, i) => b.setAlpha(c ? .15 : Math.max(0, Math.sin(t * (1.3 + i % 5 * .37) + i * 2.4)) * .55));
    this.beam.forEach((b, i) => { const x = hot + (i - 2) * 95 + k * Math.sin(beat * .35 + i * 2.1) * 170; b.rotation = -Math.atan2(x - LAMPS[i], 860 - LAMP_Y); b.setAlpha(.17 + k * .06 * Math.sin(beat * Math.PI / 2 + i) + glow * .22); });
  }
  pool(i: number, x: number, y: number, w: number, h: number, c: number, a: number) { const p = this.pools[i]; if (p) p.setVisible(a > 0).setPosition(x, y).setDisplaySize(w, h).setTint(c).setAlpha(a); }
  // Dream on the podium, one arm up, then the other, then both
  podium(x: number, y: number, h: number, beat: number) { const l = this.lady; if (!l) return; const n = Math.max(0, Math.floor(beat)), f = beat < 0 ? 0 : [0, 1, 0, 2][n % 4], q = this.calm ? 0 : Math.max(0, 1 - (beat - Math.floor(beat)) * 3); if (this.step !== f) { this.step = f; l.setFrame('d' + f); } l.setVisible(true).setPosition(x, y).setScale(h / l.height * (1 + .015 * q), h / l.height * (1 - .03 * q)); }
}
