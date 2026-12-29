// CHAPTER 03, part 1 — 雪坡越野 · a side-view hill-climb sled ride (Hill Climb Racing style) down Deansgate's snowy hills.
// → push (speed up), ← brake / lean back; in the air ←→ tilt the sled. Land roughly level or you flip.
// Warmth runs down as you go: grab hot cocoa to top it up. Three stages, then the frozen lake (IceMaze) to finish the chapter.
import Phaser from 'phaser';
import { makeTownTextures } from '../townArt';
import { ruleCard, EASY, quick, byDiff } from '../core';
import { HillArt } from '../hillArt';

const BT = () => (window as any).BT;
const G = 1500, GROUND = 760;
const STAGES = [
  { name: '第 1 段 · Deansgate 下坡', len: 6000, amp: 70, freq: .9, ice: false, tip: '按住 → 往前推，上坡要一直按着；← 是刹车。慢慢来，第一段很平缓。' },
  { name: '第 2 段 · 城堡区雪丘', len: 9500, amp: 170, freq: 1.3, ice: false, tip: '坡变陡了，冲得快会飞起来。在空中用 ←→ 把雪橇摆平，落地要和坡面差不多平行，不然会翻。' },
  { name: '第 3 段 · 运河边的冰坡', len: 11000, amp: 220, freq: 1.5, ice: true, tip: '冰坡很滑，上坡更难、下坡更快。体温不够了就去撞路上的热可可。' },
  { name: '第 4 段 · 城堡区陡坡', len: 13000, amp: 250, freq: 1.7, ice: true, tip: '最陡的一段：又冰又陡，飞得更高。空中摆平再落地，能空翻就空翻。' },
];
interface Pick { x: number; k: 'cocoa' | 'flake'; y: number; got?: boolean; air?: boolean }

export class HillSled extends Phaser.Scene {
  constructor() { super('HillSled'); }
  art!: HillArt; tok = 0; gr!: Phaser.GameObjects.Graphics; bg!: Phaser.GameObjects.Graphics; keys: any; busy = true; st = 0; seed = 0; picks: Pick[] = []; checks: number[] = []; ramps: number[] = []; big = new Set<number>();
  s = { x: 200, y: 0, vx: 0, vy: 0, ang: 0, av: 0, ground: true, speed: 0, spin: 0 }; fxp: any[] = []; fchain = 0; flastT = -9; tricks = 0; trickPts = 0; warm = 100; flakes = 0; flips = 0; perfect = 0; cp = 0; me: any; dr: any; hud: any = {}; tm = 0; tips = new Set<string>(); prevHeld: Record<string, boolean> = {};
  create() {
    const bt = BT(); this.tok = bt.tok(); makeTownTextures(this);
    bt.touchLabels && bt.touchLabels({ jump: null, shoot: null, dash: null, act: null, throw: null, finisher: null, tactic: null, swap: null, swappos: null });
    Object.assign(this, { busy: true, st: 0, warm: 100, flakes: 0, flips: 0, perfect: 0, cp: 0, tm: 0, tricks: 0, trickPts: 0 }); this.tips.clear();
    this.bg = this.add.graphics().setScrollFactor(0).setDepth(-10); this.gr = this.add.graphics().setDepth(2); this.art = new HillArt(this);
    this.dr = this.add.image(0, 0, 'tDream').setOrigin(.5, .9).setScale(.5).setDepth(5); this.me = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .9).setScale(.5).setDepth(6);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE', false);
    const stl = (z: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: z + 'px', color: c, stroke: '#101830', strokeThickness: 6 });
    this.hud.t = this.add.text(40, 26, '', stl(26)).setScrollFactor(0).setDepth(100).setLineSpacing(6);
    this.hud.pop = this.add.text(960, 360, '', { ...stl(54, '#ffe7b0'), align: 'center' }).setOrigin(.5).setScrollFactor(0).setDepth(100).setAlpha(0);
    this.hud.tip = this.add.text(960, 190, '', { ...stl(28), align: 'center', backgroundColor: '#101830cc', padding: { x: 16, y: 8 }, wordWrap: { width: 1300 } }).setOrigin(.5, 0).setScrollFactor(0).setDepth(100).setAlpha(0);
    bt.AU.play('sled', 1); bt.AU.wind(.35); this.events.once('shutdown', () => bt.AU.amb(null)); this.intro();
  }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('在地上：<b>→</b> 加速　<b>←</b> 刹车 ｜ 在空中：按住 <b>→</b> 往前翻　按住 <b>←</b> 往后翻 ｜ 冲上红白跳台能飞很高，翻满一圈落稳 = 空翻'); }
  async intro() {
    const bt = BT(), tok = this.tok; const s0 = bt.sub ? (bt.sub.get('hillSt') | 0) : 0;
    if (bt.sub && bt.sub.get('iceLv') !== undefined) { this.scene.start('IceMaze', { fromHill: true }); return; }
    await bt.fade(0, .6); if (!bt.alive(tok)) return;
    if (s0 > 0) { this.legend(); this.loadSt(Math.min(STAGES.length - 1, s0)); bt.bark('从' + STAGES[this.st].name + '接着滑！'); return; }
    if (quick()) { this.legend(); this.loadSt(1); return; }
    await bt.card('CHAPTER 03', '雪坡越野', 'Down the Snowy Hills', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|Deansgate 的尽头，积雪已经堆到了二楼窗台，整条街变成了一道一道的雪坡。路边的热汤摊没人看着，炉子冻得点不着火。', 'yao|我来。', '|Dream 拢起双手凑到炉口。她的手心里亮起一小团橘色的火——炉子「噗」地一声着了。', 'me|……你刚才是怎么做到的？', 'yao|我外婆说，心里有火的人不会被冻住。', 'yao|……别问。我自己也不知道。今晚之前它从来没这样过。', 'yao|既然炉子着了——做碗汤再走。酸甜苦辣都要有，不放香菜。']); if (!bt.alive(tok)) return;
    bt.addClue('fire');
    await bt.say(['|你们用摊子上剩下的东西煮了一锅汤：辣椒是她倒的，糖是你加的，醋是不小心碰翻的。']); if (!bt.alive(tok)) return;
    bt.addMem('soup');
    await bt.say(['yao|酸是我想家，甜是今晚，苦是赶不上车，辣是——我就是爱吃辣。', 'yao|好了，吃饱了。……那边停着一架雪橇！', 'me|这东西有刹车吗？', 'yao|有啊——你的脚。坐稳了！']); if (!bt.alive(tok)) return;
    await ruleCard('hill', ['横着看的雪坡越野，一共 4 段。滑到每段的终点旗就过。', '按住 → 往前推（上坡一定要按住），← 刹车。', '冲得快会飞起来：空中用 ←→ 把雪橇摆平，落地时和坡面差不多平行就没事，歪太多会翻车，从检查点重来。', '空翻：在空中按住 ← 或 → 不放，雪橇会一直转；转满一圈、落地时摆平，就算一个空翻——加分、加速、体温回升。转两圈分数更高，但落地歪了一样会翻车。', '红白相间的是跳台：冲上去会被抛得很高，最适合空翻。', '体温会一直往下掉，撞到路上的热可可能补满。雪花顺路捡。']); if (!bt.alive(tok)) return;
    this.legend(); this.loadSt(0);
  }
  // the hills: a few sines, gentle at the start of every stage, flat at the finish
  h(x: number) { const S = STAGES[this.st], k = this.seed, ramp = Math.min(1, x / 900), end = Math.max(0, Math.min(1, (S.len - x) / 600));
    const y = Math.sin(x * .0021 * S.freq + k) * S.amp + Math.sin(x * .0047 * S.freq + k * 2) * S.amp * .45 + Math.sin(x * .0009 + k * 3) * S.amp * .8 - x * .02; return GROUND - y * ramp * end - (x * .02) * (1 - ramp * end) - this.kick(x); }
  kick(x: number) { for (const r of this.ramps) { const B = this.big.has(r), H = B ? 190 : 110, U = B ? 360 : 260, D = B ? 520 : 340; const d = x - (r - U); if (d >= 0 && d <= U) return H * (d / U) * (d / U); if (x > r && x < r + D) { const u = (x - r) / D; return H * (1 - u * u * (3 - 2 * u)); } } return 0; }
  slope(x: number) { return Math.atan2(this.h(x + 6) - this.h(x - 6), 12); }
  loadSt(n: number, fromCp = false) {
    const bt = BT(); this.st = n; if (bt.sub) bt.sub.set('hillSt', n); this.seed = [.6, 2.1, 4.3, 5.7][n]; const S = STAGES[n];
    if (!fromCp) { this.cp = 0; this.picks = []; for (let x = 900; x < S.len - 500; x += 260) { if ((x / 260 | 0) % 11 === 5) this.picks.push({ x, k: 'cocoa', y: 0 }); else if ((x / 260 | 0) % 3 === 0) this.picks.push({ x, k: 'flake', y: 0 }); } }
    this.checks = [S.len * .35, S.len * .7];
    this.ramps = []; this.big.clear(); for (let x = 1700; x < S.len - 1100; x += n === 0 ? 2000 : 1500) if (this.checks.every(c => Math.abs(c - x) > 400)) { this.ramps.push(x); if (n >= 1 && this.ramps.length % 2 === 0) this.big.add(x); }
    // up in the air above every ramp: an arc of snowflakes along the jump, and a hot cocoa at the top of the big ones
    if (!fromCp) { this.picks = this.picks.filter(p => !p.air && !this.ramps.some(r => p.x > r - 360 && p.x < r + 700)); for (const r of this.ramps) { const B = this.big.has(r), sp = B ? 720 : 620, vx = sp * .9, vy = -(B ? 1050 + sp * .5 : 380 + sp * .45), y0 = this.h(r) - 70;
      const T = B ? [.25, .45, .65, .85, 1.05, 1.25, 1.45] : [.2, .35, .5, .65, .8]; T.forEach((t, i) => { const top = B && i === 3; this.picks.push({ x: r + vx * t, y: y0 + vy * t + G * t * t / 2 - 20, k: top ? 'cocoa' : 'flake', air: true }); }); } }
    const x0 = this.cp ? this.checks[this.cp - 1] : 200; this.picks.sort((a, b) => a.x - b.x); Object.assign(this.s, { x: x0, y: this.h(x0) - 4, vx: 0, vy: 0, ang: this.slope(x0), av: 0, ground: true, speed: 60 }); this.warm = Math.max(this.warm, 70);
    this.busy = false; this.pop(quick() ? '无敌 · 怎么落地都不会翻' : S.name); this.showTip(quick() ? '一直按住 → 就行。冲上红白跳台会飞得很高，在空中按 ← 或 → 可以翻跟头。' : S.tip);
  }
  pop(t: string, c = '#ffe7b0') { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1300, delay: 600 }); }
  showTip(t: string) { const p = this.hud.tip; p.setText(t).setAlpha(1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, duration: 900, delay: 4500 }); }
  glideT = 0; // runners on snow: louder with speed, silent in the air and while anyone is talking
  update(_t: number, dms: number) { const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .033); this.tm += dt; if (this.tm > this.glideT) { this.glideT = this.tm + .09; const s = this.s, on = s.ground && !this.busy && !bt.paused() && !bt.UI.active(); bt.AU.amb('slide', on ? .5 * Math.pow(Math.min(1, Math.abs(s.speed) / 1100), 1.3) : 0, .07); } if (!bt.paused() && !this.busy && !bt.UI.active()) this.step(dt); this.draw(); }
  step(dt: number) {
    const bt = BT(), k = this.keys, s = this.s, S = STAGES[this.st];
    const R = k.RIGHT.isDown || k.D.isDown || k.UP.isDown || k.W.isDown || bt.held('right'), L = k.LEFT.isDown || k.A.isDown || k.DOWN.isDown || k.S.isDown || bt.held('left');
    if (s.ground) {
      const a = this.slope(s.x), fr = S.ice ? .02 : .06;
      let acc = G * Math.sin(a) * .8 + /* slope angle is in screen space (y grows downwards), so a > 0 is downhill and gravity speeds you up there */ (R ? 900 + Math.max(0, -Math.sin(a)) * 1300 : 0) - (L ? 1100 * Math.sign(s.speed || 1) : 0) - s.speed * fr * 6; // pushing always beats the steepest climb
      if (L && Math.abs(s.speed) < 40) { s.speed *= .9; acc = 0; }
      s.speed = Phaser.Math.Clamp(s.speed + acc * dt, -500, 1500); const px = s.x; s.x += Math.cos(a) * s.speed * dt; const ny = this.h(s.x);
      { const lip = this.ramps.find(r => px < r && s.x >= r); if (lip !== undefined && s.speed > 200) { const B = this.big.has(lip); s.ground = false; s.vx = Math.cos(a) * s.speed; s.vy = Math.min(Math.sin(a) * s.speed, B ? -(1050 + Math.min(900, s.speed) * .5) : -(380 + s.speed * .45)); if (B) { bt.AU.sfx('horn', .4); this.pop('大跳台！试试空翻两圈', '#ffe27a'); } s.av = 0; s.spin = 0; s.y = ny - 4; bt.AU.sfx('whoosh', 1); if (!this.tips.has('ramp')) { this.tips.add('ramp'); this.showTip('飞起来了！按住 → 或 ← 转一圈，落地前松手摆平'); } return; } }
      // leave the ground off a crest when going fast enough that the hill drops away faster than gravity can pull you down
      const curv = (this.h(s.x + 40) - 2 * ny + this.h(s.x - 40)) / 1600; const need = G * Math.cos(a) / Math.max(1, s.speed * s.speed);
      if (s.speed > 380 && curv > need * 1.05) { s.ground = false; s.vx = Math.cos(a) * s.speed; s.vy = Math.sin(a) * s.speed; s.av = 0; s.spin = 0; s.y = ny - 2; }
      else { s.y = ny; s.ang += (a - s.ang) * Math.min(1, dt * 14); }
    } else {
      s.vy += G * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.av += ((R ? 1 : 0) - (L ? 1 : 0)) * 18 * dt; if (!R && !L) { const ga = this.slope(s.x + s.vx * .2); s.av += Math.atan2(Math.sin(ga - s.ang), Math.cos(ga - s.ang)) * 7 * dt; } s.av *= (1 - dt * .7); s.ang += s.av * dt; s.spin += s.av * dt; // hold a key to keep spinning: a full turn in the air is a flip // a gentle self-levelling when you don't steer
      const gy = this.h(s.x); if (s.y >= gy) { const a = this.slope(s.x), diff = Math.atan2(Math.sin(s.ang - a), Math.cos(s.ang - a));
        if (Math.abs(diff) > (EASY ? 2.2 : byDiff(1.7, 1.25, .95)) && !quick()) { this.flip(); return; }
        s.ground = true; s.y = gy; s.speed = Math.max(80, s.vx * Math.cos(a) + s.vy * Math.sin(a));
        { const n = Math.floor((Math.abs(s.spin) + .7) / (Math.PI * 2)); if (n > 0) { this.tricks += n; const pts = n * n * 100; this.trickPts += pts; this.warm = Math.min(100, this.warm + 12 * n); s.speed += 160 * n; bt.AU.sfx('perfect', .7); this.cameras.main.flash(150, 255, 240, 180); this.pop((s.spin < 0 ? '后空翻' : '前空翻') + (n > 1 ? ' ×' + n : '') + '！+' + pts + ' 分 · 体温 +' + 12 * n, '#ffe27a'); } s.spin = 0; }
        if (Math.abs(diff) < .25) { s.speed += 220; this.perfect++; bt.AU.sfx('perfect', .4); this.pop('漂亮落地！加速', '#9affb0'); bt.AU.sfx('combo', 4); } else bt.AU.sfx('thud', .8); s.ang = a; } }
    // warmth, pick-ups, checkpoints, finish
    this.warm -= dt * (S.ice ? 3.2 : 2.6) * (EASY ? .5 : byDiff(.65, 1, 1.25)); if (quick()) this.warm = Math.max(30, this.warm); if (this.warm <= 0) { this.warm = 0; this.flip('冻僵了——体温见底了。路上的热可可要记得撞！'); return; }
    for (const p of this.picks) if (!p.got && Math.abs(p.x - s.x) < 60 && Math.abs((p.air ? p.y : this.h(p.x) - 70) - (s.y - 40)) < (p.air ? 90 : 110)) { p.got = true; const py = p.air ? p.y : this.h(p.x) - 70; if (p.air) { this.flakes += p.k === 'flake' ? 1 : 0; this.trickPts += 20; }
        if (p.k === 'cocoa') { this.warm = 100; bt.AU.sfx('serve', 1); bt.AU.sfx('ding', .7); this.pop('热可可！体温回满', '#ffb070'); this.cameras.main.flash(220, 255, 170, 90, false);
          for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; this.fxp.push({ x: p.x, y: py, vx: Math.cos(a) * v + s.vx * .6, vy: Math.sin(a) * v - 120, t: .9 + Math.random() * .4, c: [0xffb070, 0xff7a4a, 0xffe0b0, 0xff9ad0][i % 4], r: 6 + Math.random() * 6, heart: i % 3 === 0 }); }
          for (let i = 0; i < 8; i++) this.fxp.push({ x: p.x + (Math.random() - .5) * 40, y: py - 20, vx: s.vx * .5 + (Math.random() - .5) * 40, vy: -80 - Math.random() * 80, t: 1.4, c: 0xffffff, r: 14 + Math.random() * 10, steam: true }); }
        else { this.flakes++; const now = this.tm; this.fchain = now - this.flastT < 1.6 ? this.fchain + 1 : 0; this.flastT = now; bt.AU.sfx('bubble', Math.min(16, this.fchain * 2)); if (this.fchain >= 3 && this.fchain % 3 === 0) { bt.AU.sfx('sparkle', 1); this.pop('雪花连捡 ×' + (this.fchain + 1) + '！', '#bfe8ff'); }
          this.fxp.push({ x: p.x, y: py, vx: s.vx * .8, vy: 0, t: .5, c: 0xbfe8ff, r: 10, ring: true });
          for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, v = 160 + Math.random() * 120; this.fxp.push({ x: p.x, y: py, vx: Math.cos(a) * v + s.vx * .7, vy: Math.sin(a) * v, t: .55 + Math.random() * .3, c: i % 2 ? 0xffffff : 0x9ad8ff, r: 4 + Math.random() * 3 }); } } }
    for (let i = this.cp; i < this.checks.length; i++) if (s.x > this.checks[i]) { this.cp = i + 1; bt.AU.sfx('ding', .7); this.pop('检查点 ✓', '#9affb0'); }
    if (s.x > S.len - 200) this.stageDone();
    if (s.ground && Math.abs(s.speed) < 20 && this.slope(s.x) < -.35 && !R && !this.tips.has('push')) { this.tips.add('push'); this.showTip('上坡要一直按住 → 往前推！'); }
    const cam = this.cameras.main; cam.scrollX = s.x - 560; cam.scrollY = Phaser.Math.Clamp(s.y - 640, -400, 400);
  }
  async flip(why = '翻车了！落地的时候雪橇歪得太厉害。') { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; this.flips++; bt.fail && bt.fail(); bt.AU.sfx('crash'); this.cameras.main.shake(300, .01);
    await bt.say(['|' + why, 'yao|没事，从检查点再来！在空中按 ←→ 摆平。']); if (!bt.alive(tok)) return; await bt.fade(1, .2); if (!bt.alive(tok)) return; this.loadSt(this.st, true); await bt.fade(0, .2); }
  skipGame() { return this.busy ? null : () => { this.st = STAGES.length - 1; this.stageDone(); }; }
  async stageDone() { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.AU.sfx('perfect', .6); this.pop(quick() ? '冲到底了！' : STAGES[this.st].name + ' 完成！', '#9affb0');
    await new Promise(r => this.time.delayedCall(1300, r)); if (!bt.alive(tok)) return;
    if (quick()) { bt.guest.done(); return; }
    if (this.st < STAGES.length - 1) { await bt.fade(1, .3); if (!bt.alive(tok)) return; this.loadSt(this.st + 1); await bt.fade(0, .3); return; }
    bt.coins(15 + this.flakes + Math.round(this.trickPts / 50)); if (this.flips === 0) bt.addAch('nocrash');
    await bt.say(['|雪橇冲下最后一道冰坡，一路滑到了运河边。', 'yao|呼……我们刚才……飞起来了好几次吧？', 'yao|雪花捡了 ' + this.flakes + ' 片，漂亮落地 ' + this.perfect + ' 次。', '|可前面的路被雪埋了，只能横穿 Castlefield 那片冻住的运河湖。']); if (!bt.alive(tok)) return;
    await bt.fade(1, .4); if (!bt.alive(tok)) return; if (bt.sub) bt.sub.set('iceLv', 0); this.scene.start('IceMaze', { fromHill: true }); }
  draw() {
    const g = this.gr, bg = this.bg, cam = this.cameras.main, t = this.tm, S = STAGES[this.st]; g.clear(); bg.clear(); const A = this.art, art = A.ready; if (art) A.frame(cam, x => this.h(x), this.st, S.ice);
    const halo = (x: number, y: number, r: number, c: number, a: number) => { for (let i = 0; i < 6; i++) g.fillStyle(c, a / 5).fillCircle(x, y, r * (1 - i / 6.5)); }; // soft light: pick-ups stand out from the falling snow
    if (!art) {
    bg.fillGradientStyle(0x1a2050, 0x1a2050, 0x6a6ab0, 0x6a6ab0, 1).fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 14; i++) { const x = ((i * 190 - cam.scrollX * .15) % 2100 + 2100) % 2100 - 100, hh = 120 + (i * 53 % 160); bg.fillStyle(0x2a2a68, 1).fillRect(x, 560 - hh, 120, hh + 600); for (let w = 0; w < 6; w++) bg.fillStyle(0xffd87a, .5).fillRect(x + 14 + (w % 3) * 34, 580 - hh + Math.floor(w / 3) * 40, 14, 18); }
    for (let i = 0; i < 9; i++) { const x = ((i * 300 - cam.scrollX * .4) % 2700 + 2700) % 2700 - 200; bg.fillStyle(0x3a3a80, 1).fillTriangle(x - 260, 1080, x, 600 + (i * 37 % 120), x + 260, 1080); bg.fillStyle(0xeef4ff, .7).fillTriangle(x - 60, 680 + (i * 37 % 120), x, 600 + (i * 37 % 120), x + 60, 680 + (i * 37 % 120)); }
    }
    // terrain
    const x0 = cam.scrollX - 40, x1 = cam.scrollX + 1960, pts: { x: number; y: number }[] = [];
    for (let x = x0; x <= x1; x += 24) pts.push({ x, y: this.h(x) });
    if (!art) g.fillStyle(S.ice ? 0x7aa8d8 : 0x5a6a9a, 1).fillPoints([...pts, { x: x1, y: 3000 }, { x: x0, y: 3000 }], true);
    // jump ramps: red and white stripes along the kicker, a little flag on the lip
    for (const r of this.ramps) { if (r < x0 - 300 || r > x1 + 300) continue; const B = this.big.has(r), U = B ? 360 : 260, c2 = B ? 0xffc83a : 0xe8403a; if (art) { const rp: { x: number; y: number }[] = []; for (let i = 0; i <= 20; i++) { const xa = r - U + i * U / 20; rp.push({ x: xa, y: this.h(xa) + 9 }); } g.lineStyle(20, 0x1c2450, .55).strokePoints(rp, false); } for (let i = 0; i < 10; i++) { const xa = r - U + i * U / 10, xb = xa + U / 10; g.lineStyle(B ? 14 : 10, i % 2 ? 0xffffff : c2, 1).lineBetween(xa, this.h(xa), xb, this.h(xb)); }
      if (art) { const n = B ? 'flagG' : 'flagR', im = A.put('r' + r, n, r + 18, this.h(r - 2) + 4, B ? 96 : 64, 1.5); im.setRotation(Math.sin(t * 2.2 + r) * .03); g.lineStyle(3, 0xffffff, .55).lineBetween(r - U * .5, this.h(r - U * .5) - 5, r, this.h(r) - 5); if (B) halo(r + 30, this.h(r - 2) - 132, 70, 0xffe27a, .28 + .12 * Math.sin(t * 5)); continue; }
      const ly = this.h(r - 2), fh = B ? 110 : 70; g.lineStyle(4, 0x3a2a1a, 1).lineBetween(r, ly, r, ly - fh); g.fillStyle(c2, 1).fillTriangle(r, ly - fh, r + 36, ly - fh + 10, r, ly - fh + 20); if (B) { g.fillStyle(0xffe27a, .25 + .15 * Math.sin(this.tm * 5)).fillCircle(r, ly - fh + 10, 34); } }
    if (!art) g.lineStyle(26, S.ice ? 0xc8ecff : 0xf4f8ff, 1).strokePoints(pts, false); g.lineStyle(art ? 4 : 6, 0xffffff, .8).strokePoints(pts.map(p => ({ x: p.x, y: p.y - 10 })), false);
    // trees, checkpoints, finish flag, pick-ups
    if (art) A.scenery(x0, x1, x => this.h(x), this.seed, x => this.ramps.some(q => x > q - 380 && x < q + 90) || this.checks.some(c => Math.abs(c - x) < 120) || Math.abs(x - S.len + 200) < 320);
    else for (let x = Math.floor(x0 / 420) * 420; x < x1; x += 420) { if ((x / 420) % 3 === 1) { const y = this.h(x) + 6; g.fillStyle(0x2a5a4a, 1).fillTriangle(x - 40, y, x, y - 130, x + 40, y); g.fillStyle(0xeef4ff, 1).fillTriangle(x - 18, y - 80, x, y - 130, x + 18, y - 80); } }
    for (const c of this.checks) if (c > x0 && c < x1) { const y = this.h(c); if (art) { const on = this.checks.indexOf(c) < this.cp; A.put('c' + c, 'lantern', c, y + 6, 96, -.5).setTint(on ? 0xffffff : 0xb8c0e0); if (on) halo(c + 48, y - 150, 90, 0xffd890, .3 + .06 * Math.sin(t * 3)); } else g.fillStyle(0x9affb0, .8).fillRect(c, y - 120, 6, 120); }
    { const fx = S.len - 200; if (fx > x0 && fx < x1) { const y = this.h(fx); if (art) A.put('gate', 'gate', fx, Math.max(y, this.h(fx - 156), this.h(fx + 156)) + 10, 92, -.4); else g.fillStyle(0xdfe8ff, 1).fillRect(fx, y - 220, 8, 220); if (!art) g.fillStyle(0xe8303a, 1).fillTriangle(fx + 8, y - 220, fx + 110 + Math.sin(t * 4) * 6, y - 190, fx + 8, y - 160); } }
    for (const p of this.picks) { if (p.got || p.x < x0 || p.x > x1) continue; const y = (p.air ? p.y : this.h(p.x) - 70) + Math.sin(t * 3 + p.x) * 6;
      if (art) { const co = p.k === 'cocoa', id = 'p' + p.x.toFixed(1); halo(p.x, y, co ? 64 : 58, co ? 0xffb060 : 0x5ad0ff, (co ? .4 : .62) + .08 * Math.sin(t * 4 + p.x)); if (!co) g.lineStyle(2.5, 0xc8f2ff, .75).strokeCircle(p.x, y, 34); A.put(id, p.k, p.x, y + (co ? 26 : 0), co ? 76 : 58, 3).setRotation(co ? Math.sin(t * 2 + p.x) * .08 : t * .8); if (!co) A.put(id, 'flake', p.x, y, 58, 3).setOrigin(.5).setRotation(t * .8); else for (let i = 0; i < 2; i++) { const u = (t * .6 + i * .5) % 1; g.fillStyle(0xffffff, .28 * (1 - u)).fillCircle(p.x - 6 + i * 12 + Math.sin(t * 2 + i * 2) * 4, y - 34 - u * 34, 5 + u * 8); } continue; }
      if (p.k === 'cocoa') { g.fillStyle(0xffffff, 1).fillRoundedRect(p.x - 20, y - 24, 40, 46, 8); g.lineStyle(5, 0xffffff, 1).strokeCircle(p.x + 24, y, 10); g.fillStyle(0x6a3a1a, 1).fillEllipse(p.x, y - 20, 32, 8); g.lineStyle(3, 0xffffff, .7).lineBetween(p.x - 6, y - 36, p.x - 2, y - 50).lineBetween(p.x + 6, y - 36, p.x + 10, y - 50); }
      else { g.lineStyle(4, 0xffffff, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t; g.lineBetween(p.x - Math.cos(a) * 16, y - Math.sin(a) * 16, p.x + Math.cos(a) * 16, y + Math.sin(a) * 16); } } }
    // the sled with the two of you on it
    const s = this.s, ca = Math.cos(s.ang), sa = Math.sin(s.ang), P = (dx: number, dy: number) => ({ x: s.x + dx * ca - dy * sa, y: s.y + dx * sa + dy * ca });
    this.me.setVisible(!art); this.dr.setVisible(!art);
    if (art) { const f = BT().G.gender === 'f' ? '_f' : '', gy = this.h(s.x), up = Math.max(0, gy - s.y); A.shadow(s.x, gy - 4, this.slope(s.x), up); A.put('ride', (s.ground ? 'ride' : 'rideAir') + f, s.x, s.y + 3 + (s.ground ? Math.sin(t * 22) * Math.min(1.6, Math.abs(s.speed) / 500) : 0), 100, 5).setRotation(s.ang);
      if (s.ground && Math.abs(s.speed) > 260 && !this.busy) for (let i = 0; i < 2; i++) { const b = P(-70, -4); this.fxp.push({ x: b.x, y: b.y, vx: -s.speed * .1 - Math.random() * 120, vy: -60 - Math.random() * 200 * Math.min(1, s.speed / 900), t: .35 + Math.random() * .3, c: 0xf4f8ff, r: 3 + Math.random() * 6 }); } A.done(); }
    else { const a1 = P(-80, -8), a2 = P(80, -8), b1 = P(-80, -30), b2 = P(80, -30); g.fillStyle(0xb03a2a, 1).fillPoints([b1, b2, a2, a1], true);
    g.lineStyle(6, 0xd8c8a8, 1).lineBetween(P(-90, 0).x, P(-90, 0).y, P(90, 0).x, P(90, 0).y); g.lineBetween(P(90, 0).x, P(90, 0).y, P(104, -22).x, P(104, -22).y);
    const pm = P(28, -26), pd = P(-30, -26); this.me.setPosition(pm.x, pm.y).setRotation(s.ang); this.dr.setPosition(pd.x, pd.y).setRotation(s.ang); }
    // pickup effects: sparkles for snowflakes, a warm burst (hearts and steam) for hot cocoa
    { const dt = 1 / 60; for (const f of this.fxp) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.steam && !f.ring) f.vy += 600 * dt; else if (f.steam) { f.r += 20 * dt; }
        const al = Math.max(0, Math.min(1, f.t * 2));
        if (f.ring) g.lineStyle(4, f.c, al).strokeCircle(f.x, f.y, f.r + (0.5 - f.t) * 160);
        else if (f.steam) g.fillStyle(f.c, al * .35).fillCircle(f.x, f.y, f.r);
        else if (f.heart) { g.fillStyle(f.c, al).fillCircle(f.x - f.r * .45, f.y, f.r * .55).fillCircle(f.x + f.r * .45, f.y, f.r * .55).fillTriangle(f.x - f.r, f.y + f.r * .15, f.x + f.r, f.y + f.r * .15, f.x, f.y + f.r * 1.1); }
        else g.fillStyle(f.c, al).fillCircle(f.x, f.y, f.r * al); }
      this.fxp = this.fxp.filter(f => f.t > 0); }
    this.hud.t.setText(`${quick() ? '城堡区的雪坡' : S.name}    ${Math.min(100, Math.round(s.x / S.len * 100))}%    雪花 ${this.flakes}    空翻 ${this.tricks}（${this.trickPts} 分）\n体温 ${Math.round(this.warm)}${this.warm < 30 ? '  好冷！去撞热可可' : ''}`);
    const bx = 40, by = 106; g.fillStyle(0x101830, .7).fillRect(cam.scrollX + bx, cam.scrollY + by, 420, 14); g.fillStyle(this.warm < 30 ? 0xff6a5a : 0xffb070, 1).fillRect(cam.scrollX + bx, cam.scrollY + by, 420 * this.warm / 100, 14);
  }
}
