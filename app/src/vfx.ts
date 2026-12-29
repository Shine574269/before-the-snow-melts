// Element effects built from Kenney's CC0 particle sprites (white sprites, tinted per element).
import Phaser from 'phaser';
import { K_IMG } from './kassets';

export function loadKenney(sc: Phaser.Scene) { for (const k in K_IMG) if (!sc.textures.exists(k)) sc.load.image(k, K_IMG[k]); }

const ADD = Phaser.BlendModes.ADD;
type Kind = 'ice' | 'fire' | 'steam' | 'shatter' | 'melt' | 'hit' | 'boom' | 'heart' | 'spark';

const LITE = matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches; // phones get the same look with fewer pieces
const n_ = (n: number) => Math.max(1, Math.round(LITE ? n * .55 : n));
// drawn sprites: soft light, shock ring, ice shard, ember, long ray, sparkle, snow crystal
export function fxArt(sc: Phaser.Scene) {
  if (sc.textures.exists('fxGlow')) return;
  const cv = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const t = sc.textures.createCanvas(k, w, h)!; f(t.getContext()); t.refresh(); };
  const rad = (g: CanvasRenderingContext2D, r: number, st: [number, number][]) => { const q = g.createRadialGradient(r, r, 0, r, r, r); for (const [o, a] of st) q.addColorStop(o, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); };
  cv('fxGlow', 256, 256, g => rad(g, 128, [[0, 1], [.12, .8], [.35, .28], [.7, .06], [1, 0]]));
  cv('fxEmber', 32, 32, g => rad(g, 16, [[0, 1], [.35, 1], [.6, .35], [1, 0]]));
  cv('fxRing', 256, 256, g => rad(g, 128, [[0, 0], [.68, 0], [.84, .35], [.93, 1], [.97, .5], [1, 0]]));
  cv('fxRay', 256, 24, g => { const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(128, 12, 128, 6, 0, 0, 7); g.fill(); });
  cv('fxTwink', 96, 96, g => { g.translate(48, 48); rad2(g); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(3, -4, 9, 0); g.lineTo(-9, 0); g.quadraticCurveTo(-3, -4, 0, -46); g.fill(); } });
  cv('fxShard', 40, 72, g => { const q = g.createLinearGradient(0, 0, 40, 72); q.addColorStop(0, '#ffffff'); q.addColorStop(.45, '#a8e0ff'); q.addColorStop(1, '#4a9ae8'); g.fillStyle = q; g.beginPath(); g.moveTo(20, 2); g.lineTo(36, 26); g.lineTo(26, 70); g.lineTo(8, 40); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.moveTo(20, 2); g.lineTo(20, 40); g.lineTo(8, 40); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(20, 2); g.lineTo(20, 40); g.lineTo(26, 70); g.moveTo(20, 40); g.lineTo(36, 26); g.stroke(); });
  cv('fxCrystal', 128, 128, g => { g.translate(64, 64); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.shadowColor = '#bfe8ff'; g.shadowBlur = 8; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -56); g.stroke(); g.lineWidth = 3.5; for (const [y, l] of [[-20, 12], [-33, 16], [-45, 9]]) { g.beginPath(); g.moveTo(-l, y - l * .8); g.lineTo(0, y); g.lineTo(l, y - l * .8); g.stroke(); } } });
  function rad2(g: CanvasRenderingContext2D) { const q = g.createRadialGradient(0, 0, 0, 0, 0, 30); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-48, -48, 96, 96); }
}
function burst(sc: Phaser.Scene, x: number, y: number, key: string, cfg: any, n: number, depth: number) {
  if (!sc.textures.exists(key)) return;
  const e = sc.add.particles(x, y, key, { emitting: false, ...cfg }).setDepth(depth);
  e.explode(n_(n)); sc.time.delayedCall((cfg.lifespan?.max ?? cfg.lifespan ?? 800) + 100, () => e.destroy());
}
function pop(sc: Phaser.Scene, x: number, y: number, key: string, tint: number, s0: number, s1: number, ms: number, depth: number, blend = true, rot = 0, a0 = 1, delay = 0) {
  if (!sc.textures.exists(key)) return;
  const im = sc.add.image(x, y, key).setTint(tint).setScale(s0).setDepth(depth).setRotation(rot).setAlpha(delay ? 0 : a0); if (blend) im.setBlendMode(ADD);
  sc.tweens.add({ targets: im, scale: s1, alpha: { from: a0, to: 0 }, duration: ms, delay, ease: 'Cubic.out', onComplete: () => im.destroy() });
  return im;
}
// rays thrown out from a point
function rays(sc: Phaser.Scene, x: number, y: number, tint: number, n: number, len: number, ms: number, depth: number) {
  const o = Math.random() * 6.28; for (let i = 0, k = n_(n); i < k; i++) { const a = o + i / k * 6.283 + (Math.random() - .5) * .3, L = len * (.6 + Math.random() * .6), im = sc.add.image(x + Math.cos(a) * L * .25, y + Math.sin(a) * L * .25, 'fxRay').setTint(tint).setRotation(a).setScale(L / 420, .9).setBlendMode(ADD).setDepth(depth);
    sc.tweens.add({ targets: im, x: x + Math.cos(a) * L, y: y + Math.sin(a) * L, scaleX: L / 700, scaleY: .1, alpha: 0, duration: ms * (.7 + Math.random() * .5), ease: 'Cubic.out', onComplete: () => im.destroy() }); }
}

export function vfx(sc: Phaser.Scene, kind: Kind, x: number, y: number, size = 1, depth = 9000) {
  const s = size; fxArt(sc);
  switch (kind) {
    case 'ice': // a snow crystal opens, cold light, shards grow out and hang for a moment, frost mist
      pop(sc, x, y, 'fxGlow', 0x7fc8ff, .5 * s, 1.5 * s, 620, depth, true, 0, .85);
      pop(sc, x, y, 'fxCrystal', 0xe8f8ff, .3 * s, 1.7 * s, 640, depth + 1, true, Math.random());
      pop(sc, x, y, 'fxRing', 0x9fdcff, .15 * s, 1.15 * s, 460, depth);
      for (let i = 0, k = n_(9); i < k; i++) { const a = i / k * 6.283 + Math.random() * .4, d = (46 + Math.random() * 40) * s, im = sc.add.image(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 'fxShard').setRotation(a + Math.PI / 2).setScale(0).setDepth(depth).setAlpha(.95); const z = (.45 + Math.random() * .45) * s;
        sc.tweens.add({ targets: im, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scaleX: z * .8, scaleY: z, duration: 150, ease: 'Back.out' }); sc.tweens.add({ targets: im, alpha: 0, y: '+=26', delay: 330 + Math.random() * 120, duration: 260, onComplete: () => im.destroy() }); }
      burst(sc, x, y, 'fxTwink', { speed: { min: 60 * s, max: 330 * s }, lifespan: { min: 420, max: 900 }, scale: { start: .42 * s, end: 0 }, tint: [0xbfe8ff, 0xffffff, 0x9fd8ff], blendMode: ADD, rotate: { min: 0, max: 90 }, gravityY: 90 }, 12, depth + 1);
      burst(sc, x, y + 10, 'kPuff0', { speedX: { min: -130 * s, max: 130 * s }, speedY: { min: -40 * s, max: 10 }, lifespan: { min: 600, max: 1000 }, scale: { start: .35 * s, end: 1.1 * s }, alpha: { start: .28, end: 0 }, tint: 0xd8f0ff, rotate: { min: 0, max: 360 } }, 4, depth - 1);
      break;
    case 'fire': // hot core, rising tongues that cool from yellow to red, embers that float away, a breath of smoke
      pop(sc, x, y, 'fxGlow', 0xff7a2a, .6 * s, 2 * s, 620, depth, true, 0, .9);
      pop(sc, x, y, 'fxGlow', 0xfff0c0, .3 * s, .8 * s, 260, depth + 1);
      burst(sc, x, y + 14, 'kFlame', { speedX: { min: -130 * s, max: 130 * s }, speedY: { min: -420 * s, max: -130 * s }, lifespan: { min: 380, max: 760 }, scale: { start: .8 * s, end: .08 }, alpha: { start: .95, end: 0 }, tint: [0xffe08a, 0xffb04a, 0xff7a3a], blendMode: ADD, rotate: { min: -20, max: 20 } }, 13, depth);
      burst(sc, x, y, 'fxEmber', { speedX: { min: -190 * s, max: 190 * s }, speedY: { min: -460 * s, max: -80 * s }, gravityY: -40, lifespan: { min: 700, max: 1500 }, scale: { start: .5 * s, end: 0 }, tint: [0xffd47a, 0xff9a4a, 0xff5a2a], blendMode: ADD }, 16, depth + 1);
      burst(sc, x, y - 30 * s, 'kPuff1', { speedX: { min: -60 * s, max: 60 * s }, speedY: { min: -170 * s, max: -70 * s }, lifespan: { min: 800, max: 1300 }, scale: { start: .3 * s, end: 1.1 * s }, alpha: { start: .2, end: 0 }, tint: 0x4a3a50 }, 3, depth - 1);
      break;
    case 'steam':
      pop(sc, x, y, 'fxGlow', 0xffffff, .5 * s, 1.8 * s, 500, depth, true, 0, .5);
      burst(sc, x, y, 'kPuff0', { speedX: { min: -170 * s, max: 170 * s }, speedY: { min: -290 * s, max: -60 * s }, lifespan: { min: 800, max: 1400 }, scale: { start: .4 * s, end: 1.8 * s }, alpha: { start: .62, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0xffffff, 0xe6f2ff] }, 9, depth);
      burst(sc, x, y, 'kPuff1', { speedX: { min: -120 * s, max: 120 * s }, speedY: { min: -230 * s, max: -40 * s }, lifespan: { min: 900, max: 1500 }, scale: { start: .35 * s, end: 1.5 * s }, alpha: { start: .5, end: 0 } }, 6, depth);
      burst(sc, x, y, 'fxEmber', { speed: { min: 60 * s, max: 260 * s }, gravityY: 500, lifespan: 700, scale: { start: .3 * s, end: .1 }, alpha: { start: .9, end: 0 }, tint: 0xcfeaff }, 8, depth + 1);
      break;
    case 'shatter': // white flash, ring, a spray of tumbling shards that fall, glitter
      pop(sc, x, y, 'fxGlow', 0xdff4ff, .7 * s, 1.9 * s, 340, depth + 1);
      pop(sc, x, y, 'fxRing', 0xbfe8ff, .2 * s, 1.7 * s, 480, depth);
      rays(sc, x, y, 0xd8f4ff, 9, 240 * s, 380, depth);
      burst(sc, x, y, 'fxShard', { speed: { min: 230 * s, max: 760 * s }, gravityY: 1500, lifespan: { min: 520, max: 950 }, scale: { min: .22 * s, max: .8 * s }, alpha: { start: 1, end: .1 }, rotate: { start: 0, end: 540 } }, 17, depth + 1);
      burst(sc, x, y, 'fxTwink', { speed: { min: 120 * s, max: 520 * s }, lifespan: { min: 350, max: 750 }, scale: { start: .4 * s, end: 0 }, tint: [0xffffff, 0xbfe8ff], blendMode: ADD }, 12, depth + 2);
      break;
    case 'melt':
      pop(sc, x, y, 'fxRing', 0xffc88a, .2 * s, 1.5 * s, 560, depth); pop(sc, x, y, 'fxRing', 0x8fd8ff, .1 * s, 1.05 * s, 640, depth, true, 0, 1, 90);
      vfx(sc, 'fire', x, y, s * .85, depth); vfx(sc, 'steam', x, y - 20, s, depth);
      break;
    case 'hit':
      pop(sc, x, y, 'fxGlow', 0xffffff, .22 * s, .75 * s, 170, depth);
      pop(sc, x, y, 'fxTwink', 0xffffff, .8 * s, 2 * s, 200, depth + 1, true, Math.random() * .8);
      pop(sc, x, y, 'kSlash', 0xbfe8ff, .7 * s, 1.25 * s, 230, depth, true, Math.random() * 6.28);
      rays(sc, x, y, 0xfff2d0, 6, 120 * s, 240, depth);
      burst(sc, x, y, 'fxEmber', { speed: { min: 140 * s, max: 460 * s }, lifespan: { min: 160, max: 360 }, scale: { start: .42 * s, end: 0 }, tint: [0xffffff, 0xffe7b0, 0xbfe8ff], blendMode: ADD }, 7, depth + 1);
      break;
    case 'boom': // flash, fireball, two rings, rays, sparks with gravity, smoke that lingers
      pop(sc, x, y, 'fxGlow', 0xfff4d8, 1 * s, 2.8 * s, 260, depth + 2);
      pop(sc, x, y, 'fxGlow', 0xff7a2a, 1 * s, 3 * s, 700, depth, true, 0, .8);
      pop(sc, x, y, 'kExp0', 0xffffff, .7 * s, 2.4 * s, 560, depth, false, Math.random() * 6.28); pop(sc, x, y, 'kFlash0', 0xffe0a8, .5 * s, 1.9 * s, 320, depth + 1, true, Math.random() * 6.28);
      pop(sc, x, y, 'fxRing', 0xffdca0, .2 * s, 2.2 * s, 520, depth + 1); pop(sc, x, y, 'fxRing', 0xff9a5a, .1 * s, 1.5 * s, 620, depth, true, 0, .7, 80);
      rays(sc, x, y, 0xffd890, 12, 330 * s, 460, depth + 1);
      burst(sc, x, y, 'fxEmber', { speed: { min: 220 * s, max: 820 * s }, gravityY: 900, lifespan: { min: 450, max: 1100 }, scale: { start: .65 * s, end: 0 }, tint: [0xfff0c0, 0xffb84a, 0xff6a2a], blendMode: ADD }, 24, depth + 1);
      burst(sc, x, y, 'kPuff1', { speed: { min: 30 * s, max: 150 * s }, lifespan: { min: 900, max: 1600 }, scale: { start: .5 * s, end: 1.9 * s }, alpha: { start: .34, end: 0 }, tint: [0x5a4a58, 0x3a3040], rotate: { min: 0, max: 360 } }, 6, depth - 1);
      break;
    case 'heart':
      pop(sc, x, y, 'fxGlow', 0xff8ab0, .3 * s, 1.1 * s, 700, depth, true, 0, .6);
      burst(sc, x, y, 'kHeart', { speedY: { min: -240, max: -80 }, speedX: { min: -100, max: 100 }, lifespan: { min: 900, max: 1500 }, scale: { start: .6 * s, end: .15 }, alpha: { start: 1, end: 0 }, tint: [0xff8ab0, 0xffb0c8, 0xffd47a], rotate: { min: -24, max: 24 } }, 9, depth);
      burst(sc, x, y, 'fxTwink', { speed: { min: 40, max: 190 }, lifespan: { min: 500, max: 1000 }, scale: { start: .3 * s, end: 0 }, tint: [0xffd8e6, 0xfff0c0], blendMode: ADD }, 7, depth + 1);
      break;
    case 'spark':
      pop(sc, x, y, 'fxGlow', 0xffe0a0, .12 * s, .5 * s, 320, depth, true, 0, .8);
      burst(sc, x, y, 'fxTwink', { speed: { min: 60, max: 280 }, lifespan: { min: 380, max: 760 }, scale: { start: .4 * s, end: 0 }, tint: [0xffe7b0, 0xffffff, 0xffd47a], blendMode: ADD, gravityY: 160 }, 9, depth);
      break;
  }
}
// one firework shell: flash, the shape drawn in glowing stars that leave trails, falling glitter. pts are unit offsets.
export function shell(sc: Phaser.Scene, box: Phaser.GameObjects.Container, x: number, y: number, pts: [number, number][], col: number, k = 1) {
  fxArt(sc); const c2 = Phaser.Display.Color.ValueToColor(col).lighten(35).color;
  const add = (o: any) => { box.add(o); return o; }, gl = add(sc.add.image(x, y, 'fxGlow').setTint(col).setBlendMode(ADD).setScale(.4).setAlpha(.95)), fl = add(sc.add.image(x, y, 'fxGlow').setBlendMode(ADD).setScale(.9 * k)), sky = add(sc.add.image(x, y, 'fxGlow').setTint(col).setBlendMode(ADD).setScale(9 * k).setAlpha(.32));
  sc.tweens.add({ targets: gl, scale: 3.4 * k, alpha: 0, duration: 1300, ease: 'Cubic.out', onComplete: () => gl.destroy() }); sc.tweens.add({ targets: fl, alpha: 0, scale: .3, duration: 260, onComplete: () => fl.destroy() }); sc.tweens.add({ targets: sky, alpha: 0, duration: 900, onComplete: () => sky.destroy() });
  const R = 330 * k, layers = LITE ? [1] : [1, .62];
  for (const m of layers) for (const [dx, dy] of pts) { const L = Math.hypot(dx, dy), tx = x + dx * R * m * (.97 + Math.random() * .06), ty = y + dy * R * m * (.97 + Math.random() * .06), a = Math.atan2(dy, dx);
    const st = add(sc.add.image(x, y, 'fxEmber').setTint(m < 1 ? 0xffffff : c2).setBlendMode(ADD).setScale(.95 * m)), tr = add(sc.add.image(x, y, 'fxRay').setTint(col).setBlendMode(ADD).setOrigin(1, .5).setRotation(a).setScale(.05, .8).setAlpha(.9));
    sc.tweens.add({ targets: [st, tr], x: tx, y: ty, duration: 760, ease: 'Cubic.out' }); sc.tweens.add({ targets: tr, scaleX: { from: L * R * m / 380, to: .2 }, duration: 1500, ease: 'Quad.out' });
    sc.tweens.add({ targets: [st, tr], y: ty + 70 + Math.random() * 60, alpha: 0, delay: 780 + Math.random() * 220, duration: 900 + Math.random() * 500, ease: 'Quad.in', onComplete: () => { st.destroy(); tr.destroy(); } }); }
  const e = sc.add.particles(x, y, 'fxTwink', { emitting: false, speed: { min: 60 * k, max: 420 * k }, gravityY: 130, lifespan: { min: 900, max: 2100 }, scale: { start: .3, end: 0 }, alpha: { values: [0, 1, .2, 1, 0] } as any, tint: [0xffffff, c2, 0xffe9b0], blendMode: ADD }); box.add(e); e.explode(n_(44)); sc.time.delayedCall(2300, () => e.destroy());
}

// pick an effect from the reaction word shown on screen
export function vfxFor(name: string): Kind | null {
  if (/蒸汽/.test(name)) return 'steam';
  if (/融化|融冰|冰火交融|和声/.test(name)) return 'melt';
  if (/碎冰|破碎/.test(name)) return 'shatter';
  if (/冻|冰|霜/.test(name)) return 'ice';
  if (/火|烧|燃|驱散|托举|暖/.test(name)) return 'fire';
  if (/爆|蒸汽爆发/.test(name)) return 'boom';
  return null;
}
