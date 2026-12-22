// Element effects built from Kenney's CC0 particle sprites (white sprites, tinted per element).
import Phaser from 'phaser';
import { K_IMG } from './kassets';

export function loadKenney(sc: Phaser.Scene) { for (const k in K_IMG) if (!sc.textures.exists(k)) sc.load.image(k, K_IMG[k]); }

const ADD = Phaser.BlendModes.ADD;
type Kind = 'ice' | 'fire' | 'steam' | 'shatter' | 'melt' | 'hit' | 'boom' | 'heart' | 'spark';

function burst(sc: Phaser.Scene, x: number, y: number, key: string, cfg: any, n: number, depth: number) {
  if (!sc.textures.exists(key)) return;
  const e = sc.add.particles(x, y, key, { emitting: false, ...cfg }).setDepth(depth);
  e.explode(n); sc.time.delayedCall((cfg.lifespan?.max ?? cfg.lifespan ?? 800) + 100, () => e.destroy());
}
function pop(sc: Phaser.Scene, x: number, y: number, key: string, tint: number, s0: number, s1: number, ms: number, depth: number, blend = true, rot = 0) {
  if (!sc.textures.exists(key)) return;
  const im = sc.add.image(x, y, key).setTint(tint).setScale(s0).setDepth(depth).setRotation(rot); if (blend) im.setBlendMode(ADD);
  sc.tweens.add({ targets: im, scale: s1, alpha: 0, duration: ms, ease: 'Cubic.out', onComplete: () => im.destroy() });
}

export function vfx(sc: Phaser.Scene, kind: Kind, x: number, y: number, size = 1, depth = 9000) {
  const s = size;
  switch (kind) {
    case 'ice':
      pop(sc, x, y, 'kMagic', 0x9fd8ff, .4 * s, 1.6 * s, 520, depth);
      burst(sc, x, y, 'kSpark', { speed: { min: 120 * s, max: 420 * s }, lifespan: { min: 380, max: 700 }, scale: { start: .5 * s, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xbfe8ff, 0xffffff, 0x9fd8ff], blendMode: ADD, rotate: { min: 0, max: 360 } }, 10, depth);
      break;
    case 'fire':
      pop(sc, x, y, 'kGlow', 0xff8a3a, .8 * s, 2.6 * s, 420, depth);
      burst(sc, x, y, 'kFlame', { speedX: { min: -120 * s, max: 120 * s }, speedY: { min: -380 * s, max: -120 * s }, lifespan: { min: 380, max: 700 }, scale: { start: .7 * s, end: .1 }, alpha: { start: .95, end: 0 }, tint: [0xffd47a, 0xff9a4a, 0xff6a3a], blendMode: ADD }, 9, depth);
      break;
    case 'steam':
      burst(sc, x, y, 'kPuff0', { speedX: { min: -140 * s, max: 140 * s }, speedY: { min: -260 * s, max: -60 * s }, lifespan: { min: 700, max: 1200 }, scale: { start: .5 * s, end: 1.6 * s }, alpha: { start: .7, end: 0 }, rotate: { min: 0, max: 360 } }, 7, depth);
      burst(sc, x, y, 'kPuff1', { speedX: { min: -100 * s, max: 100 * s }, speedY: { min: -200 * s, max: -40 * s }, lifespan: { min: 800, max: 1300 }, scale: { start: .4 * s, end: 1.3 * s }, alpha: { start: .6, end: 0 } }, 5, depth);
      break;
    case 'shatter':
      pop(sc, x, y, 'kStar', 0xe8f8ff, .5 * s, 2 * s, 300, depth);
      burst(sc, x, y, 'kIceHalf', { speed: { min: 260 * s, max: 620 * s }, gravityY: 1400, lifespan: { min: 500, max: 800 }, scale: { start: .45 * s, end: .2 * s }, alpha: { start: 1, end: 0 }, rotate: { min: 0, max: 360 } }, 9, depth);
      burst(sc, x, y, 'kSpark', { speed: { min: 200 * s, max: 520 * s }, lifespan: 450, scale: { start: .5 * s, end: 0 }, tint: 0xffffff, blendMode: ADD }, 8, depth);
      break;
    case 'melt':
      vfx(sc, 'fire', x, y, s * .8, depth); vfx(sc, 'steam', x, y - 20, s, depth);
      break;
    case 'hit':
      pop(sc, x, y, 'kStar', 0xffffff, .35 * s, 1.1 * s, 200, depth);
      pop(sc, x, y, 'kSlash', 0xbfe8ff, .7 * s, 1.2 * s, 220, depth, true, Math.random() * 6.28);
      break;
    case 'boom':
      pop(sc, x, y, 'kExp0', 0xffffff, .8 * s, 2.4 * s, 520, depth, false);
      pop(sc, x, y, 'kFlash0', 0xffffff, .5 * s, 1.8 * s, 300, depth);
      burst(sc, x, y, 'kScorch', { speed: { min: 200 * s, max: 500 * s }, lifespan: 500, scale: { start: .5 * s, end: 0 }, tint: [0xffd47a, 0xff8a3a], blendMode: ADD }, 6, depth);
      break;
    case 'heart':
      burst(sc, x, y, 'kHeart', { speedY: { min: -220, max: -90 }, speedX: { min: -80, max: 80 }, lifespan: 1100, scale: { start: .6 * s, end: .2 }, alpha: { start: 1, end: 0 }, tint: [0xff8ab0, 0xffd47a] }, 6, depth);
      break;
    case 'spark':
      burst(sc, x, y, 'kSpark', { speed: { min: 80, max: 260 }, lifespan: 500, scale: { start: .4 * s, end: 0 }, tint: 0xffe7b0, blendMode: ADD }, 6, depth);
      break;
  }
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
