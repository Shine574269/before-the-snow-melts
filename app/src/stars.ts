// 极光里的星座：同时出现五个星座，认出白羊座（Dream 的星座）就点它。点错两次或超时就散掉。
import Phaser from 'phaser';
const BT = () => (window as any).BT;
type Con = { n: string; say: string; p: number[][]; l: number[][]; win?: boolean };
const CONS: Con[] = [
  { n: '白羊座', say: '', p: [[0, 20], [42, 4], [84, 14], [100, 60]], l: [[0, 1], [1, 2], [2, 3]], win: true },
  { n: '三角座', say: '那是三角座，就在白羊座旁边，长得很像吧？可它只是个三角形。', p: [[0, 50], [70, 0], [96, 56]], l: [[0, 1], [1, 2], [2, 0]] },
  { n: '仙后座', say: '那个像 W 的是仙后座。不是我的。', p: [[0, 10], [28, 50], [56, 18], [84, 56], [112, 12]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { n: '北斗七星', say: '那是北斗七星，大勺子。再找找。', p: [[0, 0], [32, 8], [60, 20], [88, 32], [92, 66], [132, 70], [136, 34]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { n: '猎户座', say: '中间三颗排成一排的是猎户座的腰带。我的星座小一点。', p: [[0, 0], [86, 6], [34, 46], [46, 50], [58, 54], [-4, 96], [90, 100]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
];
// opts.sky: draw a night sky with an aurora behind (for scenes with no sky of their own); opts.scale: bigger shapes; opts.time: seconds before they fade
export function starPick(sc: Phaser.Scene, opts: { sky?: boolean; scale?: number; time?: number; depth?: number } = {}): Promise<boolean> {
  const bt = BT(), cam = sc.cameras.main, W = cam.width, H = cam.height, S = opts.scale || 1, D = opts.depth ?? 120, LIMIT = opts.time ?? 10;
  return new Promise(res => {
    const objs: Phaser.GameObjects.GameObject[] = [];
    let sky: Phaser.GameObjects.Graphics | null = null;
    if (opts.sky) { sky = sc.add.graphics().setScrollFactor(0).setDepth(D - 1); sky.fillGradientStyle(0x02061a, 0x02061a, 0x0b1a3a, 0x0b1a3a, 1).fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) sky.fillStyle(0xffffff, .2 + Math.random() * .5).fillCircle(Math.random() * W, Math.random() * H * .8, Math.random() * 1.6 + .4);
      for (let b = 0; b < 3; b++) { sky.fillStyle([0x3aff9a, 0x4ad8ff, 0x9a7aff][b], .07); for (let x = 0; x < W; x += 6) { const y = H * (.18 + b * .08) + Math.sin(x / 140 + b) * 40; sky.fillRect(x, y, 6, 120 + Math.sin(x / 60 + b * 2) * 50); } }
      sky.setAlpha(0); sc.tweens.add({ targets: sky, alpha: 1, duration: 600 }); objs.push(sky); }
    const cols = 5, gap = W / (cols + 1);
    const slots = Phaser.Utils.Array.Shuffle([0, 1, 2, 3, 4].map(i => [gap * (i + 1) - 60 * S, (opts.sky ? H * .42 : 150) + ((i % 2) ? 40 : -10) * S]));
    const g = sc.add.graphics().setScrollFactor(0).setDepth(D); objs.push(g);
    const st = CONS.map((c, k) => ({ c, x: slots[k][0], y: slots[k][1], gone: 0, hit: 0 }));
    let t = 0, done = false, miss = 0; const zones: Phaser.GameObjects.Zone[] = [];
    const draw = () => { g.clear(); for (const o of st) { if (o.gone >= 1) continue; const a = (o.hit ? 1 : .7 + .2 * Math.sin(t * 3 + o.x)) * (1 - o.gone), col = o.hit ? 0xffe7b0 : 0xcfe6ff;
      g.lineStyle((o.hit ? 4 : 2.5) * S, col, Math.min(1, a * (o.hit ? 1 : .85))); for (const [u, v] of o.c.l) g.lineBetween(o.x + o.c.p[u][0] * S, o.y + o.c.p[u][1] * S, o.x + o.c.p[v][0] * S, o.y + o.c.p[v][1] * S);
      for (const q of o.c.p) g.fillStyle(o.hit ? 0xffe7b0 : 0xffffff, 1).fillCircle(o.x + q[0] * S, o.y + q[1] * S, (o.hit ? 7 : 5.5) * S); } };
    const finish = (won: boolean, wait: number) => { done = true; zones.forEach(z => z.disableInteractive()); sc.time.delayedCall(wait, () => { zones.forEach(z => z.destroy()); sc.tweens.add({ targets: st, gone: 1, duration: 800 }); if (sky) sc.tweens.add({ targets: sky, alpha: 0, duration: 800 }); sc.time.delayedCall(850, () => { ev.remove(); objs.forEach(o => o.destroy()); res(won); }); }); };
    st.forEach(o => { const xs = o.c.p.map(q => q[0] * S), ys = o.c.p.map(q => q[1] * S); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const z = sc.add.zone(o.x + (x0 + x1) / 2, o.y + (y0 + y1) / 2, x1 - x0 + 40 * S, y1 - y0 + 40 * S).setScrollFactor(0).setDepth(D + 1).setInteractive({ useHandCursor: true }); zones.push(z);
      z.on('pointerdown', () => { if (done || o.gone) return;
        if (o.c.win) { o.hit = 1; bt.AU.sfx('perfect', .6); bt.bark('就是它！四颗星连成一个钩子——白羊座，我的星座。你居然认得。'); bt.addAch('aries'); finish(true, 2400); }
        else { miss++; bt.AU.sfx('miss', .5); z.disableInteractive(); sc.tweens.add({ targets: o, gone: 1, duration: 500 }); if (miss >= 2) { bt.bark(o.c.say + '……算了，星星跑不掉的。'); finish(false, 1800); } else bt.bark(o.c.say); } }); });
    const ev = sc.time.addEvent({ delay: 30, loop: true, callback: () => { t += .03; draw(); if (!done && t > LIMIT) { bt.bark('星座散掉了……下次再一起找吧。'); finish(false, 600); } } });
    bt.bark('……极光里出来好多星座！我的星座——白羊座——也在里面，你认得出是哪个吗？（用鼠标点它）');
  });
}
