// 圣诞树下的密码礼物盒（0408）：打开以后的惊喜。盒子抖一抖、盖子飞开、光冲出来，
// 然后是手写的生日卡，再一起吹灭一根蜡烛：火星飞上天，连成 Dream 的星座——白羊座。
import Phaser from 'phaser';
import { celebrate } from './fx';
import { vfx } from './vfx';

const BT = () => (window as any).BT;
const D = 30000, CX = 960, CY = 690; // CX, CY: the middle of the box's rim
const F = (sz: number, c: string) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: sz + 'px', color: c, stroke: '#0a0618', strokeThickness: 6 });
const ARIES = [[-190, 40], [-20, -30], [130, 10], [190, 150]]; // the same hook as in stars.ts

export async function giftSurprise(sc: Phaser.Scene, coins: number): Promise<void> {
  const bt = BT(), tok = bt.tok(), cam = sc.cameras.main, alive = () => bt.alive(tok) && sc.scene.isActive();
  const all: Phaser.GameObjects.GameObject[] = [];
  const put = <T extends any>(o: T, d = 0): T => { (o as any).setScrollFactor(0).setDepth(D + d); all.push(o as any); return o; };
  const wait = (ms: number) => new Promise<void>(r => sc.time.delayedCall(ms, () => r()));
  const tween = (c: any) => new Promise<void>(r => sc.tweens.add({ ...c, onComplete: () => r() }));
  // a fresh key press or a click (keys still held from the dialogue before don't count)
  const press = () => new Promise<void>(res => { const kb = sc.input.keyboard!; const off = () => { kb.off('keydown', k); sc.input.off('pointerdown', go); sc.events.off('shutdown', go); };
    const go = () => { if (sc.scene.isActive() && bt.paused()) return; off(); res(); }, k = (e: KeyboardEvent) => { if (!e.repeat && ['Space', 'KeyE', 'KeyJ', 'Enter'].includes(e.code)) go(); };
    kb.on('keydown', k); sc.input.on('pointerdown', go); sc.events.once('shutdown', go); });
  const fx = (k: any, x: number, y: number, s = 1) => vfx(sc, k, cam.scrollX + x, cam.scrollY + y, s, D + 40);

  const dark = put(sc.add.rectangle(0, 0, 1920, 1080, 0x060a20).setOrigin(0).setAlpha(0));
  const beam = put(sc.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setAlpha(0), 1);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .23, w = .07; beam.fillStyle([0xffd47a, 0xfff0c0, 0xff9ab0][i % 3], .2).fillTriangle(CX, CY, CX + Math.sin(a - w) * 1000, CY - Math.cos(a - w) * 1000, CX + Math.sin(a + w) * 1000, CY - Math.cos(a + w) * 1000); }
  const glow = put(sc.add.image(CX, CY, 'kGlow').setTint(0xffc060).setBlendMode(Phaser.BlendModes.ADD).setScale(5).setAlpha(0), 1);
  const box = put(sc.add.graphics(), 3), lid = put(sc.add.graphics(), 12); // the card and the candle rise between the two
  box.fillStyle(0x000000, .35).fillEllipse(CX, CY + 262, 460, 50); box.fillStyle(0xc02838, 1).fillRoundedRect(CX - 190, CY, 380, 260, 14); box.fillStyle(0x8f1a2a, 1).fillRect(CX - 190, CY, 380, 26);
  box.fillStyle(0xffd23a, 1).fillRect(CX - 30, CY, 60, 260); box.fillStyle(0xffe88a, 1).fillRect(CX - 30, CY, 12, 260); for (const [x, y] of [[-130, 90], [-90, 190], [110, 80], [140, 180]]) box.fillStyle(0xffffff, .5).fillCircle(CX + x, CY + y, 9);
  lid.fillStyle(0xd8303a, 1).fillRoundedRect(-212, -34, 424, 68, 12); lid.fillStyle(0xffd23a, 1).fillRect(-30, -34, 60, 68); lid.fillEllipse(-56, -62, 104, 58).fillEllipse(56, -62, 104, 58); lid.fillStyle(0xd89a1a, 1).fillEllipse(-56, -60, 52, 24).fillEllipse(56, -60, 52, 24); lid.fillStyle(0xffe88a, 1).fillCircle(0, -52, 22);
  lid.setPosition(CX, CY - 10); box.setAlpha(0); lid.setAlpha(0);
  const tip = put(sc.add.text(CX, 1020, '', F(30, '#ffe7b0')).setOrigin(.5).setAlpha(0), 50);
  const ask = (s: string) => { tip.setText(s); sc.tweens.killTweensOf(tip); tip.setAlpha(0); sc.tweens.add({ targets: tip, alpha: 1, duration: 300 }); };
  const hush = () => { sc.tweens.killTweensOf(tip); tip.setAlpha(0); };
  try {
    // 1. something inside wants out
    sc.tweens.add({ targets: [box, lid], alpha: 1, duration: 350 }); await tween({ targets: dark, alpha: .9, duration: 450 }); if (!alive()) return;
    for (let i = 0; i < 3; i++) { bt.AU.sfx('tick', 2 + i); glow.setAlpha(.12 + i * .14); await tween({ targets: lid, y: CY - 22 - i * 10, angle: i % 2 ? -4 - i : 4 + i, duration: 85, yoyo: true, repeat: 1 }); await wait(230 - i * 60); if (!alive()) return; }
    // 2. the lid flies off
    bt.AU.sfx('whoosh', 1.4); bt.AU.sfx('win', .9); cam.shake(200, .006); sc.tweens.add({ targets: lid, x: CX + 760, y: -260, angle: 420, duration: 950, ease: 'Quad.out' });
    beam.setAlpha(1); sc.tweens.add({ targets: beam, alpha: .5, duration: 900 }); glow.setAlpha(.8); fx('spark', CX, CY - 40, 3); fx('heart', CX, CY - 80, 1.6); celebrate(sc, true, D + 45);
    // 3. the card
    const card = put(sc.add.container(CX, CY + 120).setScale(.3).setAngle(-14), 2);
    const paper = sc.add.graphics(); paper.fillStyle(0x000000, .3).fillRoundedRect(-392, -212, 800, 440, 16); paper.fillStyle(0xfff6e0, 1).fillRoundedRect(-400, -220, 800, 440, 16); paper.lineStyle(3, 0xd8a86a, 1).strokeRoundedRect(-384, -204, 768, 408, 10);
    const hand = (y: number, s: string, sz: number, c = '#5a3420') => sc.add.text(0, y, s, { fontFamily: '"Wenkai",serif', fontSize: sz + 'px', color: c, align: 'center', lineSpacing: 12, wordWrap: { width: 700, useAdvancedWrap: true } }).setOrigin(.5);
    card.add([paper, hand(-140, '04 . 08', 62, '#c0303a'), hand(12, '被你猜到了。这一天是我的生日。\n那我就勉强承认，你是很懂我的朋友了。', 34), hand(146, '—— Dream', 32, '#8a5a3a')]);
    await tween({ targets: card, y: 400, scale: 1, angle: -2, duration: 800, ease: 'Back.out' }); if (!alive()) return; card.setDepth(D + 20); bt.AU.sfx('page', 1);
    ask('空格 / 点一下 · 盒子里还有东西'); await press(); if (!alive()) return; hush();
    // 4. a candle to blow out
    bt.AU.sfx('page', .8); sc.tweens.add({ targets: card, x: 330, y: 330, scale: .5, angle: -9, duration: 550, ease: 'Cubic.out' });
    const cake = put(sc.add.graphics().setPosition(CX, CY + 160), 2); cake.fillStyle(0xfff0dc, 1).fillRoundedRect(-120, -70, 240, 110, 18); cake.fillStyle(0xff9ab0, 1).fillRoundedRect(-126, -90, 252, 46, 20); for (let i = 0; i < 5; i++) cake.fillCircle(-96 + i * 48, -48, 19 - (i % 2) * 5);
    cake.fillStyle(0xe8303a, 1).fillCircle(-78, -98, 16).fillCircle(78, -98, 16); cake.fillStyle(0xffffff, 1).fillRect(-9, -180, 18, 94); cake.fillStyle(0x5ac0f0, 1); for (let i = 0; i < 4; i++) cake.fillRect(-9, -174 + i * 23, 18, 10); cake.lineStyle(3, 0x3a2a20, 1).lineBetween(0, -180, 0, -192);
    await tween({ targets: cake, y: CY - 10, duration: 700, ease: 'Back.out' }); if (!alive()) return; cake.setDepth(D + 4);
    const fy = CY - 222, halo = put(sc.add.image(CX, fy, 'kGlow').setTint(0xffb050).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6), 5), flame = put(sc.add.graphics().setPosition(CX, fy + 18), 6);
    flame.fillStyle(0xff8a2a, 1).fillEllipse(0, -18, 24, 46); flame.fillStyle(0xffe07a, 1).fillEllipse(0, -11, 13, 28); sc.tweens.add({ targets: flame, scaleX: .82, scaleY: 1.14, duration: 130, yoyo: true, repeat: -1 }); sc.tweens.add({ targets: halo, alpha: .6, duration: 220, yoyo: true, repeat: -1 });
    sc.tweens.add({ targets: beam, alpha: .12, duration: 600 }); bt.AU.sfx('ding', 1); ask('许个愿，按空格 / 点一下吹灭蜡烛'); await press(); if (!alive()) return; hush();
    // 5. the sparks fly up and join into Aries
    sc.tweens.killTweensOf([flame, halo]); flame.destroy(); halo.destroy(); bt.AU.sfx('whoosh', 1); fx('steam', CX, fy, .6); sc.tweens.add({ targets: [beam, glow], alpha: 0, duration: 400 });
    const line = put(sc.add.graphics(), 24), at = ARIES.map(([x, y]) => [CX + x * 1.3, 230 + y * 1.3]);
    await Promise.all(at.map(([x, y], i) => { const s = put(sc.add.image(CX, fy, 'kGlow').setTint(0xffe7b0).setBlendMode(Phaser.BlendModes.ADD).setScale(.25), 25), c = put(sc.add.circle(CX, fy, 8, 0xfff8e0), 26);
      return tween({ targets: [s, c], x, y, delay: 250 + i * 220, duration: 850, ease: 'Cubic.out' }).then(() => { if (!alive()) return; bt.AU.sfx('bubble', [0, 4, 7, 12][i]); fx('spark', x, y, 1.6); s.setScale(.6); if (i) line.lineStyle(4, 0xffe7b0, .85).lineBetween(at[i - 1][0], at[i - 1][1], x, y); }); })); if (!alive()) return;
    bt.AU.sfx('perfect', .9); const nm = put(sc.add.text(CX - 20, 150, '白羊座', F(38, '#ffe7b0')).setOrigin(.5).setAlpha(0), 26); sc.tweens.add({ targets: nm, alpha: 1, duration: 500 }); await wait(700); if (!alive()) return;
    // 6. what you take home
    const got = [['✦', '手写的生日卡', '收进回忆册'], ['✦', '没点完的生日蜡烛', '最终战最大生命 +1'], ...(coins ? [['✦', '金币 +' + coins, '路上用得着']] : [])];
    got.forEach(([, a, b], i) => { const x = CX + (i - (got.length - 1) / 2) * 480; const p = put(sc.add.container(x, 1180), 30), r = sc.add.graphics(); r.fillStyle(0x16224a, .96).fillRoundedRect(-220, -62, 440, 124, 18); r.lineStyle(4, 0xffd47a, 1).strokeRoundedRect(-220, -62, 440, 124, 18);
      const t1 = sc.add.text(0, -22, a, F(32, '#ffe7b0')).setOrigin(.5), t2 = sc.add.text(0, 26, b, F(23, '#c8dcff')).setOrigin(.5); for (const t of [t1, t2]) if (t.width > 410) t.setScale(410 / t.width); p.add([r, t1, t2]);
      sc.tweens.add({ targets: p, y: 890, delay: i * 200, duration: 500, ease: 'Back.out', onStart: () => bt.AU.sfx('pickup', .7) }); });
    await wait(500 + got.length * 200); if (!alive()) return; ask('空格 / 点一下 · 收下'); await press();
  } finally { if (sc.scene.isActive()) { hush(); await tween({ targets: all.filter(o => o.active), alpha: 0, duration: 350 }); } all.forEach(o => { sc.tweens.killTweensOf(o); o.destroy(); }); }
}
