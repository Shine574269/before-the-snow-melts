import Phaser from 'phaser';
import { vfx } from './vfx';
// 打击反馈：镜头推近回弹 + 冲击环 + 斜向刀光 + 屏幕边缘色闪
export function punch(sc: Phaser.Scene, amt = .04, ms = 120) {
  const cam = sc.cameras.main as any; if (cam._z0 === undefined) cam._z0 = cam.zoom;
  if (cam._pt) cam._pt.stop(); cam.setZoom(cam._z0 * (1 + amt));
  cam._pt = sc.tweens.add({ targets: cam, zoom: cam._z0, duration: ms * 2.2, ease: 'Quad.out' });
}
export function impact(sc: Phaser.Scene, x: number, y: number, col = 0xffffff, big = false, depth = 9000) {
  { const warm = ((col >> 16) & 255) > (col & 255) + 40; vfx(sc, big ? (warm ? 'boom' : 'shatter') : 'hit', x, y, big ? .9 : .8, depth + 1); }
  // a shock ring in the attack's colour and one long blade of light across the target
  const ang = Math.random() * Math.PI, ring = sc.add.image(x, y, 'fxRing').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth).setScale(.12), cut = sc.add.image(x, y, 'fxRay').setBlendMode(Phaser.BlendModes.ADD).setDepth(depth + 1).setRotation(ang).setScale(.2, big ? 1.8 : 1), halo = sc.add.image(x, y, 'fxRay').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth).setRotation(ang).setScale(.2, big ? 4 : 2.2).setAlpha(.7);
  sc.tweens.add({ targets: ring, scale: big ? 1.6 : .8, alpha: 0, duration: big ? 420 : 240, ease: 'Cubic.out', onComplete: () => ring.destroy() });
  sc.tweens.add({ targets: [cut, halo], scaleX: big ? 2.6 : 1.2, scaleY: .1, alpha: 0, duration: big ? 360 : 220, ease: 'Cubic.out', onComplete: () => { cut.destroy(); halo.destroy(); } });
}
export function edgeFlash(sc: Phaser.Scene, col = 0xffd27a, ms = 260) {
  const cam = sc.cameras.main; const w = cam.width, h = cam.height;
  const g = sc.add.graphics().setScrollFactor(0).setDepth(9800).setBlendMode(Phaser.BlendModes.ADD);
  for (let i = 0; i < 6; i++) { const t = i * 22; g.lineStyle(26, col, .16 - i * .022).strokeRect(t, t, w - t * 2, h - t * 2); }
  sc.tweens.add({ targets: g, alpha: 0, duration: ms, onComplete: () => g.destroy() });
}
// 慢动作：短暂降低时间流速（只影响 tween/time，用于终结技）
export function slowmo(sc: Phaser.Scene, scale = .35, ms = 380) {
  sc.tweens.timeScale = scale; sc.time.timeScale = scale; setTimeout(() => { sc.tweens.timeScale = 1; sc.time.timeScale = 1; }, ms);
}
// 庆祝：彩纸从屏幕上方洒下 + 金色边闪 + 几簇火花（通关、新纪录、S/A 评价、修好一块电路板）
export function celebrate(sc: Phaser.Scene, big = false, depth = 9700) {
  if (!sc.textures.exists('fxConf')) { const g = sc.make.graphics({ x: 0, y: 0 }, false); g.fillStyle(0xffffff, 1).fillRect(0, 0, 14, 8); g.generateTexture('fxConf', 14, 8); g.destroy(); }
  const cam = sc.cameras.main, w = cam.width, h = cam.height;
  const e = sc.add.particles(0, -20, 'fxConf', {
    x: { min: 0, max: w }, speedY: { min: 220, max: 520 }, speedX: { min: -120, max: 120 }, gravityY: 260,
    rotate: { start: 0, end: 540 }, scaleX: { start: 1, end: .3 }, scaleY: { min: .7, max: 1.3 }, lifespan: { min: 1600, max: 2600 },
    tint: [0xffd47a, 0xff8ab0, 0x9affb0, 0x8ad8ff, 0xdcc8ff, 0xffffff], alpha: { start: 1, end: .2 }, frequency: big ? 12 : 26, quantity: big ? 3 : 2,
  }).setScrollFactor(0).setDepth(depth);
  sc.time.delayedCall(big ? 1300 : 800, () => e.stop()); sc.time.delayedCall(4200, () => e.destroy());
  edgeFlash(sc, 0xffd47a, big ? 520 : 320);
  const n = big ? 5 : 3; for (let i = 0; i < n; i++) sc.time.delayedCall(i * 140, () => vfx(sc, 'spark', cam.scrollX + w * (.2 + .6 * Math.random()), cam.scrollY + h * (.2 + .4 * Math.random()), big ? 2.2 : 1.6, depth + 1));
  if (big) cam.flash(180, 255, 236, 190);
}
