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
  const g = sc.add.graphics().setDepth(depth).setBlendMode(Phaser.BlendModes.ADD); const o = { r: big ? 30 : 16, a: 1 };
  const ang = Math.random() * Math.PI;
  sc.tweens.add({ targets: o, r: big ? 190 : 90, a: 0, duration: big ? 380 : 220, ease: 'Cubic.out', onUpdate: () => {
    g.clear(); g.lineStyle(big ? 10 : 6, col, o.a).strokeCircle(x, y, o.r);
    const L = o.r * 1.6; g.lineStyle(big ? 8 : 4, 0xffffff, o.a).lineBetween(x - Math.cos(ang) * L, y - Math.sin(ang) * L, x + Math.cos(ang) * L, y + Math.sin(ang) * L);
    for (let i = 0; i < (big ? 10 : 6); i++) { const a = i / (big ? 10 : 6) * 6.283 + ang; g.lineStyle(3, col, o.a).lineBetween(x + Math.cos(a) * o.r * .6, y + Math.sin(a) * o.r * .6, x + Math.cos(a) * o.r * 1.1, y + Math.sin(a) * o.r * 1.1); }
  }, onComplete: () => g.destroy() });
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
