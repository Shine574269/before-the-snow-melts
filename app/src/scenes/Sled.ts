// CHAPTER 03 (second half) — 失控的雪橇 · pseudo-3D sled race in five stages.
// Steering runs through a PID controller the player tunes before the start.
import Phaser from 'phaser';
import { makeSledTextures } from '../textures';
import { DuoHud, ruleCard } from '../core';
import { makeTownTextures } from '../townArt';
import { Kitchen } from './festGames';
import { Shop } from '../shop';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, SEG = 200, ROAD = 2200, DRAW = 220, CAM_H = 1100, FOV = 100, DEPTH = 1 / Math.tan((FOV / 2) * Math.PI / 180);
const MAXV = SEG * 60, PLAYER_Z = CAM_H * DEPTH;
interface Spr { k: string; off: number; w: number; hit?: boolean; near?: boolean; done?: boolean; }
interface Seg { i: number; y1: number; y2: number; curve: number; stage: number; spr: Spr[]; gap?: boolean; ev?: string; ice?: boolean; slush?: number; frozen?: boolean; }
interface P { x: number; y: number; z: number; sx: number; sy: number; sw: number; sc: number; }
const GOALS = ['躲开石头和雪人——撞上会被挡住停下 · 擦边而过能加速 · 左边岔路是近道', '冰面很滑，转弯会往外甩 · 转弯时按住 K 漂移，松开就加速 · Dream 落水时用 ↑↓ 把绳子保持在绿色区', '洞里有整面的冰墙 · 屏幕提示时按 E，让 Dream 提前把墙烧开', '雪崩从后面追来 · 别松 ↑ · 按 J 把灰色泥雪冻成冰路', '冲上跳台飞过峡谷 · 空中用 ↑↓ 让雪橇保持水平再落地'];
const SLED_KEYS = ['<b>←→</b> 转向 · <b>↑</b> 加速 · <b>↓</b> 刹车', '<b>←→</b> 转向 · <b>↑</b> 加速 · <b>↓</b> 刹车 · 转弯时按住 <b>K</b> 漂移', '<b>←→</b> 转向 · <b>↑</b> 加速 · <b>E</b> Dream 烧冰墙', '<b>←→</b> 转向 · <b>↑</b> 加速 · <b>J</b> 冻住泥雪', '<b>←→</b> 转向 · <b>↑</b> 加速 · 空中 <b>↑↓</b> 放平雪橇'];
const SLED_RULES = [
  ['一共 5 段，每段只多一个新玩法。这一段只要躲开石头和雪人。', '按住 ↑ 往前滑，←→ 转向。撞上会停一下，从旁边绕过去就行。', '路两边的雪地会让你变慢，尽量待在路上。'],
  ['冰面很滑：转弯时雪橇会往外甩，要提前转。', '转弯时可以按住 K 漂移，松开会加速——不用也能过。', '中途 Dream 会掉进冰窟窿：用 ↑↓ 把绳子上的标记保持在绿色区，把她拉上来。'],
  ['冰墙会挡住整条路。', '看到「按 E」的提示就按 E，Dream 会把墙烧开。忘了也没事，被挡住一会儿她会自己动手。'],
  ['雪崩在后面追，而且越来越快——一直按住 ↑，别停。', '灰色的泥雪会把雪橇拖得很慢：快到泥雪时按 J，把前面的路冻成冰。'],
  ['路上有跳台，冲上去就会自动飞过峡谷，速度不够也会帮你补上。', '在空中用 ↑↓ 把雪橇放平，落地会加速；放不平只是慢一点，不会掉下去。'],
];
const STAGES = [
  { name: '森林竞速', en: 'Forest Run', snow: [0xe8eefb, 0xd8e2f4], road: [0xc8d4ec, 0xbcc8e2], rumble: [0x8a6a4a, 0xeef4ff], fog: 0x6a7ab0, grip: 1 },
  { name: '冰湖漂移', en: 'Frozen Lake', snow: [0xdff0ff, 0xcfe4fa], road: [0x9fd0f4, 0x92c4ec], rumble: [0xe8f8ff, 0x7ab8e8], fog: 0x5a8ac8, grip: .45 },
  { name: '冰洞追逐', en: 'Ice Cave', snow: [0x2a3a6a, 0x243460], road: [0x5a7ab0, 0x5272a8], rumble: [0x9fd8ff, 0x3a5a9a], fog: 0x0a1028, grip: .8 },
  { name: '雪崩逃亡', en: 'Avalanche', snow: [0xeef2fa, 0xe0e8f6], road: [0x8a9ac0, 0x8090b8], rumble: [0xff7a5a, 0xeef4ff], fog: 0x9aa8cc, grip: .9 },
  { name: '峡谷飞跃', en: 'Canyon Leap', snow: [0xd8dcec, 0xc8cee2], road: [0xb8c4dc, 0xaab6d2], rumble: [0x6a5a7a, 0xeef4ff], fog: 0x8a7ab0, grip: 1 },
];

export class Sled extends Phaser.Scene {
  constructor() { super('Sled'); }
  segs: Seg[] = []; trackLen = 0; pos = 0; speed = 0; px = 0; tok = 0; g!: Phaser.GameObjects.Graphics; pool: Phaser.GameObjects.Image[] = []; keys: any; hud: any = {};
  slushN = 0; frozeIds = new Set<number>(); duo: any; pid = { kp: 2.4, ki: .4, kd: .9 }; yaw = 0; eInt = 0; ePrev = 0; integ = 1; drift = 0; driftOn = false; boost = 0; boostT = 0; air = 0; airMax = 0; pitch = 0; raceT = 0; stage = 0; avaZ = 0; meltG = 1; busy = true; tuning = false; cp = 0; rescue: any = null; shake = 0; nearN = 0; landN = 0; crashT = 0; sled!: Phaser.GameObjects.Image; sky!: Phaser.GameObjects.Image; mtn!: Phaser.GameObjects.TileSprite; flash = 0; said = new Set<string>(); stageStart: number[] = [];

  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: null, shoot: null, dash: '漂移', act: '融冰', throw: '冰路', finisher: null, tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend(SLED_KEYS[0]); this.tok = bt.tok(); makeSledTextures(this); makeTownTextures(this);
    Object.assign(this, { crashes: 0, pos: 0, speed: 0, px: 0, yaw: 0, eInt: 0, integ: 1, drift: 0, boost: 0, air: 0, raceT: 0, stage: 0, meltG: 1, busy: true, cp: 0, rescue: null, nearN: 0, landN: 0 });
    this.said.clear(); this.pool = [];
    if (bt.G.pid) Object.assign(this.pid, bt.G.pid);
    this.sky = this.add.image(0, 0, 'sSky').setOrigin(0).setDepth(-30);
    this.mtn = this.add.tileSprite(0, 420, W, 520, 'sMtn').setOrigin(0).setDepth(-20);
    this.g = this.add.graphics().setDepth(-10);
    this.add.rectangle(0, 0, W, H, 0x8a96d8).setOrigin(0).setDepth(8500).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.sled = this.add.image(W / 2, H - 40, 'sSled').setOrigin(.5, 1).setDepth(9000).setScale(1.05);
    this.build();
    const kb = this.input.keyboard!; this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,K,SHIFT,E,SPACE,ENTER,J,ONE,TWO,THREE', false);
    this.makeHud(); this.duo = new DuoHud(this, '冰路', '融冰墙', 4, 6, 1640, 900); this.duo.setVisible(false); bt.AU.play('meet', 1); bt.AU.wind(.15);
    if (bt.mode() === 'sledtt') { this.busy = true; this.time.delayedCall(300, () => { bt.fade(0, .5); this.go(); }); } else this.cook();
  }

  // ---------- track ----------
  build() {
    const segs: Seg[] = []; let y = 0; this.stageStart = [];
    const add = (n: number, curve: number, hill: number, stage: number, f?: (s: Seg, k: number) => void) => { const y0 = y; for (let k = 0; k < n; k++) { const t = k / n; const ny = y0 + hill * (1 - Math.cos(t * Math.PI)) / 2; const s: Seg = { i: segs.length, y1: y, y2: ny, curve, stage, spr: [] }; y = ny; segs.push(s); f && f(s, k); } };
    const R = new Phaser.Math.RandomDataGenerator(['sled408']);
    const trees = (s: Seg, dens = .35) => { if (s.i % 3 === 0 && R.frac() < dens) s.spr.push({ k: 'sPine', off: (R.frac() < .5 ? -1 : 1) * R.realInRange(1.25, 3.4), w: 1100 }); };
    const obst = (s: Seg, p: number, kinds = ['sRock', 'sSnowman']) => { if (s.i % 9 === 0 && R.frac() < p * .65) s.spr.push({ k: R.pick(kinds), off: R.realInRange(-.75, .75), w: 520, hit: true }); };
    // 0 forest: curves, a shortcut on the left
    this.stageStart.push(0);
    add(120, 0, 0, 0, s => trees(s, .6)); add(300, 2.2, 1500, 0, s => { trees(s, .6); obst(s, .3); }); add(250, -3, -3000, 0, s => { trees(s, .6); obst(s, .35); });
    add(60, 0, 0, 0, (s, k) => { trees(s, .5); if (k === 5) { s.spr.push({ k: 'sSign', off: -1.25, w: 700 }); s.ev = 'forkSign'; } if (k === 50) s.ev = 'fork'; if (k > 10 && k < 48 && k % 6 === 0) s.spr.push({ k: 'sRock', off: -.7, w: 480, hit: true }); });
    add(320, -2.6, 2000, 0, s => { trees(s, .6); obst(s, .4); }); add(260, 3.2, -2400, 0, s => { trees(s, .6); obst(s, .45); });
    { let id = 0; for (let i = 140; i < segs.length; i += 230) { id++; for (let j = 0; j < 36; j++) if (segs[i + j]) segs[i + j].slush = id; } this.slushN = id; }
    // 1 frozen lake: wide sweeping drifts, low grip, Dream falls through
    this.stageStart.push(segs.length);
    add(500, 3.8, 0, 1, (s, k) => { s.ice = true; if (s.i % 14 === 0 && R.frac() < .5) s.spr.push({ k: 'sIce', off: R.realInRange(-.8, .8), w: 700, hit: true }); if (k === 300) s.ev = 'rescue'; if (k === 80) s.ev = 'aries'; });
    add(420, -4.2, 0, 1, s => { s.ice = true; if (s.i % 14 === 0 && R.frac() < .5) s.spr.push({ k: 'sIce', off: R.realInRange(-.8, .8), w: 700, hit: true }); });
    // 2 ice cave: narrow, ice walls only Dream can melt
    this.stageStart.push(segs.length);
    add(900, 0, 0, 2, (s, k) => { s.curve = Math.sin(k / 70) * 3.5; if (k % 150 === 100) { s.spr.push({ k: 'sIce', off: 0, w: 2400, hit: true }); s.ev = 'wall'; } if (s.i % 7 === 0) s.spr.push({ k: 'sIce', off: R.pick([-1.35, 1.35]) * R.realInRange(1, 1.5), w: 900 }); obst(s, .25, ['sRock']); });
    // 3 avalanche: straight-ish downhill, the snow wall chases you — wet snow patches you can freeze into a fast lane
    this.stageStart.push(segs.length);
    add(900, 0, -9000, 3, (s, k) => { s.curve = Math.sin(k / 90) * 2.2; trees(s, .45); obst(s, .5); if (k % 180 > 120 && k % 180 < 160) s.slush = 100 + Math.floor(k / 180); });
    // 4 canyon: ramps and gaps; land level to keep speed
    this.stageStart.push(segs.length);
    for (let j = 0; j < 4; j++) {
      add(180, j % 2 ? 2 : -2, 600, 4, (s, k) => { trees(s, .25); if (k < 90) obst(s, .3, ['sRock']); if (k === 170) s.spr.push({ k: 'sRamp', off: 0, w: 1800, hit: false }); if (k === 172) s.ev = 'ramp'; });
      add(40, 0, -400, 4, (s, k) => { s.gap = true; if (j === 3 && k === 20) s.ev = 'photo'; });
    }
    add(200, 0, 0, 4, (s, k) => { trees(s, .3); if (k === 150) s.ev = 'finish'; });
    this.segs = segs; this.trackLen = segs.length * SEG;
  }
  segAt(z: number) { return this.segs[Math.floor(z / SEG) % this.segs.length]; }

  // ---------- the soup kitchen: the cooking tutorial and the first sign of Dream's fire ----------
  mini: any = null;
  async cook() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .6); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 03', '失控的雪橇', 'Faster Than the Wind', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|Deansgate 的尽头，路边的热汤摊没人看着，炉子冻得点不着火。', 'yao|我来。', '|Dream 拢起双手凑到炉口。她的手心里亮起一小团橘色的火——炉子「噗」地一声着了。', 'me|……你刚才是怎么做到的？', 'yao|我外婆说，心里有火的人不会被冻住。', 'yao|……别问。我自己也不知道。今晚之前它从来没这样过。', 'yao|既然炉子着了——做碗汤再走。酸甜苦辣都要有，不放香菜。']); if (!bt.alive(tok)) return;
    bt.addClue('fire');
    await bt.say(['|你们用摊子上剩下的东西煮了一锅汤：辣椒是她倒的，糖是你加的，醋是不小心碰翻的。']); if (!bt.alive(tok)) return;
    bt.addMem('soup');
    await bt.say(['yao|酸是我想家，甜是今晚，苦是赶不上车，辣是——我就是爱吃辣。', 'yao|好了，吃饱了。……那边停着一架雪橇。就是它！', 'me|这东西有刹车吗？', 'yao|设计图上应该是有的。放心，我们俩加起来学过一整学期的控制理论。', 'yao|出发前，先把转向的控制参数调一下。']); if (!bt.alive(tok)) return;
    bt.AU.play('sled', 1); bt.AU.wind(.35); Object.assign(this.pid, { kp: 2.6, ki: .4, kd: 1 }); this.go();
  }
  // ---------- PID tuning ----------
  tune() {
    const bt = BT(); this.tuning = true; const cont = this.add.container(0, 0).setDepth(20000); let sel = 0;
    cont.add(this.add.rectangle(0, 0, W, H, 0x050a18, .9).setOrigin(0));
    const T = (x: number, y: number, s: string, size: number, col = '#ffe7b0') => this.add.text(x, y, s, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: size + 'px', color: col });
    cont.add(T(W / 2, 90, '出发前：调一下雪橇的转向控制器', 52).setOrigin(.5));
    cont.add(T(W / 2, 160, '↑↓ 选择 · ←→ 调整 · 空格 出发    右边是转向的阶跃响应：和实验室里一样，Kp 管快慢，Kd 管晃不晃，Ki 管冰面上慢慢偏掉的那一点', 26, '#b8c6e8').setOrigin(.5));
    const names = [['Kp', '比例 · 转向灵敏度', 'kp', .4, 6], ['Ki', '积分 · 修正偏移（冰面更稳）', 'ki', 0, 2], ['Kd', '微分 · 阻尼，防止来回摆', 'kd', 0, 3]] as const;
    const rows = names.map((n, i) => { const y = 320 + i * 150; const t = T(160, y, '', 34, '#ffffff'); const bar = this.add.rectangle(160, y + 70, 560, 14, 0x2a3450).setOrigin(0, .5); const fill = this.add.rectangle(160, y + 70, 0, 14, 0xffd47a).setOrigin(0, .5); cont.add([t, bar, fill]); return { t, fill }; });
    const plot = this.add.graphics(); cont.add(plot); const note = T(1000, 860, '', 28, '#ffe7b0'); cont.add(note);
    const presets = T(160, 800, '预设（按 1 / 2 / 3，或直接点）：', 26, '#9fd8ff'); cont.add(presets);
    const PRE = [['稳健', { kp: 1.6, ki: .5, kd: 1.4 }], ['灵敏', { kp: 4.2, ki: .2, kd: .7 }], ['Dream 推荐', { kp: 2.6, ki: .4, kd: 1 }]] as const;
    PRE.forEach(([n, v], i) => { const b = T(160 + i * 200, 850, n, 30, '#ffffff').setPadding(14, 6, 14, 6).setBackgroundColor('#22314e').setInteractive({ useHandCursor: true }); b.on('pointerdown', () => { Object.assign(this.pid, v); bt.AU.sfx('uiSelect'); draw(); }); cont.add(b); });
    const goBtn = T(W / 2, 980, '出发 ▶', 36, '#3a2008').setOrigin(.5).setPadding(30, 10, 30, 10).setBackgroundColor('#ffd47a').setInteractive({ useHandCursor: true }); cont.add(goBtn);
    const draw = () => {
      names.forEach((n, i) => { const v = (this.pid as any)[n[2]]; rows[i].t.setText((i === sel ? '▶ ' : '   ') + n[0] + ' = ' + v.toFixed(2) + '    ' + n[1]).setColor(i === sel ? '#ffe7b0' : '#c8d0e8'); rows[i].fill.width = 560 * (v - n[3]) / (n[4] - n[3]); });
      // simulate the same plant the sled uses
      plot.clear(); plot.fillStyle(0x0a1028, 1).fillRect(980, 300, 780, 520); plot.lineStyle(2, 0x3a4a7a, 1).strokeRect(980, 300, 780, 520); plot.lineStyle(2, 0xffd47a, .6).lineBetween(980, 460, 1760, 460);
      let w = 0, I = 0, ep = 1, over = 0, settle = 0; plot.lineStyle(5, 0x8fd8ff, 1); plot.beginPath();
      for (let k = 0; k <= 240; k++) { const dt = 1 / 60; const e = 1 - w; I += e * dt; const d = (e - ep) / dt; ep = e; w += (this.pid.kp * e + this.pid.ki * I + this.pid.kd * d * .05) * dt * 3.2 - w * .4 * dt; over = Math.max(over, w - 1); if (Math.abs(1 - w) > .05) settle = k; const x = 980 + k / 240 * 780, y = 780 - Math.max(-.2, Math.min(1.8, w)) * 320; k ? plot.lineTo(x, y) : plot.moveTo(x, y); }
      plot.strokePath();
      const fast = settle < 60, wobbly = over > .25;
      note.setText(`超调 ${(over * 100).toFixed(0)}%   ·   稳定时间 ${(settle / 60).toFixed(2)} 秒\n` + (wobbly ? 'Dream：Kd 太小会来回晃……控制课第三周讲过。' : !fast ? 'Dream：太迟钝了，弯道会冲出去。Kp 加一点？' : 'Dream：这个手感可以。漂移靠你了。'));
    };
    draw();
    const kb = this.input.keyboard!;
    const onKey = (e: KeyboardEvent) => {
      const n = names[sel]; const step = (n[4] - n[3]) / 40;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') sel = (sel + 2) % 3; else if (e.code === 'ArrowDown' || e.code === 'KeyS') sel = (sel + 1) % 3;
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') (this.pid as any)[n[2]] = Math.max(n[3], (this.pid as any)[n[2]] - step);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') (this.pid as any)[n[2]] = Math.min(n[4], (this.pid as any)[n[2]] + step);
      else if (e.code === 'Digit1') Object.assign(this.pid, { kp: 1.6, ki: .5, kd: 1.4 }); else if (e.code === 'Digit2') Object.assign(this.pid, { kp: 4.2, ki: .2, kd: .7 }); else if (e.code === 'Digit3') Object.assign(this.pid, { kp: 2.6, ki: .4, kd: 1 });
      else if (e.code === 'Space') { kb.off('keydown', onKey); cont.destroy(); this.tuning = false; bt.G.pid = { ...this.pid }; bt.save(); this.go(); return; }
      draw();
    };
    kb.on('keydown', onKey);
    goBtn.on('pointerdown', () => onKey({ code: 'Space' } as any));
    // touch: the joystick and the action buttons drive the same controls (it used to be keyboard-only, so phones got stuck here)
    const map: [string, string][] = [['up', 'ArrowUp'], ['down', 'ArrowDown'], ['left', 'ArrowLeft'], ['right', 'ArrowRight'], ['jump', 'Space'], ['tactic', 'Digit3']]; let rep = 0;
    const poll = this.time.addEvent({ delay: 30, loop: true, callback: () => { if (!this.tuning) { poll.remove(); return; } for (const [a, code] of map) { if (this.edge(a)) { onKey({ code } as any); if (!this.tuning) { poll.remove(); return; } rep = .35; } } const h = BT().held('left') ? 'ArrowLeft' : BT().held('right') ? 'ArrowRight' : ''; if (h) { rep -= .03; if (rep <= 0) { rep = .08; onKey({ code: h } as any); } } } });
  }
  up = { v: 1, g: 1, c: 1 };
  async garage() {
    const bt = BT(); bt.fade(0, .4);
    await new Promise<void>(res => { this.mini = new Shop(this, '雪橇改装铺', '「冰路要快，冰湖要稳，峡谷要扛得住——你选哪样？」', [{ k: 'sledWax', price: 40 }, { k: 'sledEdge', price: 50 }, { k: 'sledFrame', price: 45 }], () => { this.mini = null; res(); }); });
    const h = (k: string) => bt.hasItem(k); this.up = { v: h('sledWax') ? 1.06 : 1, g: h('sledEdge') ? 1.25 : 1, c: h('sledFrame') ? .6 : 1 };
  }
  async go() {
    const bt = BT(), tok = this.tok; await this.garage(); if (!bt.alive(tok)) return;
    const s0 = bt.sub ? (bt.sub.get('sledStage') | 0) : 0;
    if (s0 > 0 && this.stageStart[s0] !== undefined) { this.pos = this.stageStart[s0] * SEG; this.stage = s0; bt.bark('接着滑第 ' + (s0 + 1) + ' 段！'); await this.stageRules(s0); if (!bt.alive(tok)) return; }
    else { await bt.card('STAGE 1', STAGES[0].name, STAGES[0].en, 2.4); if (!bt.alive(tok)) return; await this.stageRules(0); if (!bt.alive(tok)) return; }
    this.duo.setVisible(true); this.busy = false;
  }

  // ---------- update ----------
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05);
    if (this.mini) { if (!bt.paused()) this.mini.update(dt); return; }
    if (!bt.paused() && !this.tuning) this.step(dt, this.busy || bt.UI.active());
    this.render();
  }
  step(dt: number, busy: boolean) {
    const bt = BT(), k = this.keys, st = STAGES[this.stage]; const seg = this.segAt(this.pos + PLAYER_Z);
    this.raceT += busy ? 0 : dt; this.crashT -= dt; this.boostT -= dt; this.flash = Math.max(0, this.flash - dt * 2); this.shake = Math.max(0, this.shake - dt * 3);
    const L = k.LEFT.isDown || k.A.isDown || bt.held('left'), Rr = k.RIGHT.isDown || k.D.isDown || bt.held('right'), U = k.UP.isDown || k.W.isDown || bt.held('up'), D = k.DOWN.isDown || k.S.isDown || bt.held('down'), Dr = k.K.isDown || k.SHIFT.isDown || bt.held('dash');
    const sp = this.speed / MAXV; const grip = (seg.ice || seg.frozen ? .45 : st.grip) * (this.integ < .5 ? .75 : 1) * this.up.g;
    if (!busy) {
      // speed: gravity always pulls the sled; up pushes; down brakes
      const slope = (seg.y1 - seg.y2) / SEG; let acc = MAXV * (.16 + slope * .6) + (U ? MAXV * .22 : 0) - (D ? MAXV * .9 : 0);
      if (Math.abs(this.px) > 1.05 && this.air <= 0) acc -= MAXV * .9 * (sp > .3 ? 1 : 0);
      if (this.boostT > 0) acc += MAXV * .6;
      if (seg.slush && !seg.frozen && this.air <= 0) { this.speed -= this.speed * .9 * dt; this.tip2('slush', '泥雪好重——按 J，冻住前面的路！'); }
      if (seg.frozen && this.air <= 0) this.boostT = Math.max(this.boostT, .25);
      this.speed = Phaser.Math.Clamp(this.speed + acc * dt - this.speed * .08 * dt, 0, MAXV * this.up.v * (this.boostT > 0 ? 1.25 : 1) * (.7 + .3 * this.integ));
      // PID steering: target yaw rate from input, controller drives actual yaw
      const target = ((Rr ? 1 : 0) - (L ? 1 : 0)) * (Dr ? 1.5 : 1);
      const e = target - this.yaw; this.eInt = Phaser.Math.Clamp(this.eInt + e * dt, -1, 1); const de = (e - this.ePrev) / dt; this.ePrev = e;
      const noise = (1 - this.integ) * Math.sin(this.raceT * 23) * .25;
      this.yaw += ((this.pid.kp * e + this.pid.ki * this.eInt + this.pid.kd * de * .05) * dt * 3.2 * grip - this.yaw * (target === 0 ? 2.4 : .4) * dt) + noise * dt;
      const steer = this.yaw * dt * 2.1 * Math.max(.25, sp);
      this.px += steer - seg.curve * sp * dt * .35 * (Dr ? .5 : 1); // outward pull on bends, per second (was per frame, so it depended on the frame rate)
      // drift: hold K while turning at speed
      this.driftOn = Dr && Math.abs(target) > 0 && sp > .45 && this.air <= 0;
      if (this.driftOn) { this.drift = Math.min(1.5, this.drift + dt * (.5 + Math.abs(seg.curve) * .12) * (seg.ice ? 1.4 : 1)); }
      else if (this.drift > .3) { this.boostT = .6 + this.drift; this.addPop(this.drift > 1.2 ? '漂移加速 · 橙' : '漂移加速', this.drift > 1.2 ? '#ffb04a' : '#8fd8ff'); bt.AU.sfx('dash', .7); this.drift = 0; }
      else this.drift = 0;
      // air & landing
      if (this.air > 0) { this.air -= dt; if (U) this.pitch -= dt * 1.6; if (D) this.pitch += dt * 1.6; this.pitch += dt * .5 * Math.sin(this.raceT * 2); if (this.air <= 0) this.land(); }
      if (seg.gap && this.air <= 0) this.fall();
      this.px = Phaser.Math.Clamp(this.px, -2.6, 2.6);
      const prevPos = this.pos; this.pos = (this.pos + this.speed * dt);
      this.meltG = Math.min(1, this.meltG + dt / 6);
      if (Phaser.Input.Keyboard.JustDown(k.E) || this.edge('act')) this.melt();
      if (Phaser.Input.Keyboard.JustDown(k.J) || this.edge('throw')) this.freezeRoad();
      this.duo && this.duo.update(dt); if (this.duo) this.duo.fire.cd = (1 - this.meltG) * this.duo.fire.max;
      this.hitNow = null; this.collide(prevPos, sp);
      if (this.hitNow) { this.stuckT += dt; if (this.stuckT > 1.1) { const h: any = this.hitNow; this.stuckT = 0;
          if (h.k === 'sIce') { h.melted = 1; h.hit = false; h.done = true; this.meltG = 0; bt.AU.sfx('boom', .4); this.flash = .3; this.addPop('Dream：我来！（下次看到冰墙按 E）', '#ffb060'); }
          else { this.px += (this.px > h.off ? .45 : -.45); if (Math.abs(this.px) > 1) this.px = Math.sign(this.px) * .9; this.addPop('往路中间拐！', '#ffe7b0'); } } }
      else this.stuckT = Math.max(0, this.stuckT - dt);
      this.trackEvents(seg);
      if (this.stage === 3) { this.avaZ += MAXV * (.78 + .0035 * (this.raceT - (this as any).avaStart)) * dt; if (this.pos - this.avaZ < SEG * 6) this.caught(); }
      if (this.rescue) this.updRescue(dt);
    }
    this.mtn.tilePositionX += seg.curve * sp * 2.4;
  }
  // OutRun-style solid collisions: check every segment crossed this frame (no tunnelling at low frame rates); an obstacle
  // stops the sled just in front of it and pushes it aside, so you have to steer round it; damage only once per second
  collide(prevPos: number, sp: number) {
    if (this.air > 0) return; const bt = BT(); const N = this.segs.length;
    const a = Math.floor((prevPos + PLAYER_Z) / SEG), b = Math.floor((this.pos + PLAYER_Z) / SEG);
    for (let i = a; i <= b; i++) { const seg = this.segs[((i % N) + N) % N];
      for (const s of seg.spr) {
        if (s.k === 'sRamp') { if (Math.abs(this.px) < .8 && !s.done) { s.done = true; this.launch(); } continue; }
        if ((s as any).melted) continue;
        const solid = s.hit || s.k === 'sPine' || s.k === 'sSign' || s.k === 'sIce';
        if (!solid) continue;
        const hw = s.w / ROAD * (s.k === 'sPine' ? .16 : s.k === 'sIce' && s.w > 2000 ? .5 : .36), d = Math.abs(this.px - s.off);
        if (d < hw + .12) {
          this.pos = Math.max(0, i * SEG - PLAYER_Z - SEG * 1.2); this.speed = Math.min(this.speed, MAXV * .1);
          this.hitNow = s; this.px += (this.px >= s.off ? 1 : -1) * .1; this.yaw *= .3; this.shake = Math.max(this.shake, .5);
          if (this.crashT <= 0) this.crash(s.k === 'sIce' && s.w > 2000 ? .35 : s.k === 'sPine' ? .1 : .15);
          return;
        }
        if (s.hit && !s.near && d < hw + .34 && sp > .5) { s.near = true; this.boostT = Math.max(this.boostT, .7); this.nearN++; this.addPop('擦边！', '#ffe7b0'); bt.AU.sfx('blip', 1500); }
      }
    }
  }
  crashes = 0; hitNow: any = null; stuckT = 0;
  crash(dmg: number) { dmg *= this.up.c; const bt = BT(); this.crashes++; this.crashT = 1; this.speed *= .35; this.integ = Math.max(.15, this.integ - dmg); this.shake = 1; this.flash = .6; bt.AU.sfx('crash'); this.drift = 0; if (Math.random() < .5) bt.bark(Phaser.Utils.Array.GetRandom(['不是吧，这都能撞上？', '雪橇在响……你听到了吗？', '慢点慢点！'])); if (this.integ < .45 && !this.said.has('dmg')) { this.said.add('dmg'); bt.bark('转向有点歪了——雪橇坏了，下一个检查点我来修。'); } }
  launch() { this.speed = Math.max(this.speed, MAXV * .85); const sp = this.speed / MAXV; this.air = 1.7 + sp * .5; this.airMax = this.air; this.pitch = (Math.random() - .5) * .8; BT().AU.sfx('jump'); this.addPop('起飞！↑↓ 调整姿态，落地时保持水平', '#bfe8ff'); }
  land() { const bt = BT(); if (Math.abs(this.pitch) < .28) { this.boostT = 1.4; this.landN++; this.addPop('完美落地！', '#9affb0'); bt.AU.sfx('perfect', .6); } else { this.crash(.12); this.addPop('落地不稳', '#ffb0a0'); } this.pitch = 0; }
  async fall() { const bt = BT(); if (this.crashT > 0) return; this.crashT = 2; bt.AU.sfx('crash'); this.flash = 1; this.addPop('掉进峡谷了……', '#ffb0a0'); bt.bark('速度不够！冲坡要快！'); this.pos = Math.max(0, Math.floor((this.pos + PLAYER_Z) / SEG) - 60) * SEG - PLAYER_Z; this.speed = MAXV * .75; this.px = 0; this.raceT += 3; }
  async caught() { const bt = BT(); bt.fail && bt.fail(); this.flash = 1; this.shake = 1; bt.AU.sfx('rumble'); bt.bark('被雪崩追上了——再来！别松油门！'); this.pos = this.stageStart[3] * SEG; this.avaZ = this.pos - SEG * 120; this.speed = MAXV * .6; (this as any).avaStart = this.raceT; }
  // 冰: harden the next stretch of wet snow into a fast ice lane (less grip — the price of speed)
  prevE: Record<string, boolean> = {};
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevE[a]; this.prevE[a] = v; return v && !w; }
  freezeRoad() { const bt = BT(), duo = this.duo; if (!duo || !duo.ready(duo.ice)) { this.addPop('冰还没凝好……', '#8aa0c8'); return; } duo.use(duo.ice);
    const base = Math.floor((this.pos + PLAYER_Z) / SEG); let n = 0; for (let i = 0; i < 90; i++) { const s = this.segs[(base + i) % this.segs.length]; if (s.slush && !s.frozen) { s.frozen = true; n++; this.frozeIds.add(s.slush); } }
    bt.AU.sfx('block', .5); this.flash = .25; this.addPop(n ? '冰路！' : '前面没有泥雪', n ? '#bfe8ff' : '#8aa0c8'); if (n) bt.bark(this.tipsSaid('icelane') ? '' : '冻住了！冰面快，可是转弯会滑——小心！');
    if (this.frozeIds.size >= this.slushN + 5) bt.addAch('sledice'); }
  tipsSaid(k: string) { const a = this as any; a._ts = a._ts || {}; if (a._ts[k]) return true; a._ts[k] = 1; return false; }
  tip2(k: string, s: string) { if (!this.tipsSaid(k)) BT().bark(s); }
  melt() { const bt = BT(); if (this.meltG < 1) { bt.bark('等一下，手还没热起来……'); return; } this.meltG = 0; bt.AU.sfx('boom', .4); let any = false; const base = Math.floor((this.pos + PLAYER_Z) / SEG); for (let n = 0; n < 70; n++) { const s = this.segs[(base + n) % this.segs.length]; for (const q of s.spr) if (q.k === 'sIce' && q.hit && !q.done) { q.done = true; q.hit = false; (q as any).melted = 1; any = true; } } this.flash = .3; this.addPop(any ? 'Dream：融掉了！' : 'Dream：……前面没冰啊？', '#ffb060'); }
  // Dream's constellation: several star maps appear in the aurora at once; only clicking the right one (Aries) finds it
  showAries() {
    const bt = BT(); if ((bt.G.ach || []).includes('aries')) return; bt.bark('……极光里出来好多星座！我的星座也在里面——你认得出是哪个吗？（点它）');
    const C: { n: string; say: string; p: number[][]; l: number[][]; win?: boolean }[] = [
      { n: '白羊座', say: '', p: [[0, 20], [42, 4], [84, 14], [100, 60]], l: [[0, 1], [1, 2], [2, 3]], win: true },
      { n: '三角座', say: '那是三角座，就在白羊座旁边，长得很像吧？可它只是个三角形。', p: [[0, 50], [70, 0], [96, 56]], l: [[0, 1], [1, 2], [2, 0]] },
      { n: '仙后座', say: '那个像 W 的是仙后座。不是我的。', p: [[0, 10], [28, 50], [56, 18], [84, 56], [112, 12]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { n: '北斗七星', say: '那是北斗七星，大勺子。再找找。', p: [[0, 0], [32, 8], [60, 20], [88, 32], [92, 66], [132, 70], [136, 34]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
      { n: '猎户座', say: '中间三颗排成一排的是猎户座的腰带。我的星座小一点。', p: [[0, 0], [86, 6], [34, 46], [46, 50], [58, 54], [-4, 96], [90, 100]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
    ];
    const slots = Phaser.Utils.Array.Shuffle([[250, 150], [540, 190], [830, 140], [1110, 185], [1380, 150]]);
    const g = this.add.graphics().setScrollFactor(0).setDepth(120); const zones: Phaser.GameObjects.Zone[] = [];
    const st = C.map((c, k) => ({ c, x: slots[k][0], y: slots[k][1], gone: 0, hit: 0 }));
    let t = 0, done = false, miss = 0;
    const draw = () => { g.clear(); for (const o of st) { if (o.gone >= 1) continue; const a = (o.hit ? 1 : .7 + .2 * Math.sin(t * 3 + o.x)) * (1 - o.gone); const col = o.hit ? 0xffe7b0 : 0xcfe6ff;
      g.lineStyle(o.hit ? 4 : 2, col, a * (o.hit ? .9 : .6)); for (const [u, v] of o.c.l) g.lineBetween(o.x + o.c.p[u][0], o.y + o.c.p[u][1], o.x + o.c.p[v][0], o.y + o.c.p[v][1]);
      for (const q of o.c.p) g.fillStyle(o.hit ? 0xffe7b0 : 0xffffff, Math.min(1, a + .25)).fillCircle(o.x + q[0], o.y + q[1], o.hit ? 7 : 4.5); } };
    const end = () => { done = true; this.time.delayedCall(0, () => zones.forEach(z => z.destroy())); this.tweens.add({ targets: st, gone: 1, duration: 900, onComplete: () => { ev.remove(); g.destroy(); } }); };
    st.forEach(o => { const xs = o.c.p.map(q => q[0]), ys = o.c.p.map(q => q[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const z = this.add.zone(o.x + (x0 + x1) / 2, o.y + (y0 + y1) / 2, x1 - x0 + 40, y1 - y0 + 40).setScrollFactor(0).setDepth(121).setInteractive({ useHandCursor: true }); zones.push(z);
      z.on('pointerdown', () => { if (done || o.gone) return; if (o.c.win) { o.hit = 1; bt.AU.sfx('perfect', .6); bt.bark('就是它！四颗星连成一个钩子——白羊座，我的星座。你居然认得。'); bt.addAch('aries'); this.time.delayedCall(2400, end); done = true; zones.forEach(q => q.disableInteractive()); }
        else { miss++; bt.AU.sfx('miss', .5); z.disableInteractive(); this.tweens.add({ targets: o, gone: 1, duration: 500 }); if (miss >= 2) { bt.bark(o.c.say + '……算了，看路吧，星星跑不掉的。'); end(); } else bt.bark(o.c.say); } }); });
    const ev = this.time.addEvent({ delay: 30, loop: true, callback: () => { t += .03; draw(); if (!done && t > 10) { bt.bark('星座散掉了……下次再一起找吧。'); end(); } } });
  }
  trackEvents(seg: Seg) {
    const bt = BT(); if (seg.stage !== this.stage && !this.busy) { this.nextStage(seg.stage); return; }
    if (!seg.ev || this.said.has(seg.ev + seg.i)) return; this.said.add(seg.ev + seg.i);
    if (seg.ev === 'forkSign') bt.bark('左边有条近道！贴着左边走——小心石头！');
    if (seg.ev === 'fork' && this.px < -.5) { this.pos += SEG * 220; this.addPop('抄近道！', '#ffd47a'); bt.AU.sfx('perfect', .5); }
    if (seg.ev === 'aries') this.showAries();
    if (seg.ev === 'wall') bt.bark('前面是冰墙！按 E，我来融！');
    if (seg.ev === 'rescue') this.startRescue();
    if (seg.ev === 'ramp' && !this.said.has('rampTip')) { this.said.add('rampTip'); }
    if (seg.ev === 'photo') { bt.addMem('photo'); bt.bark('……我拍下来了！极光！糊了，但是拍下来了！'); }
    if (seg.ev === 'finish') this.finish();
  }
  // one short rule card per stage: only the new thing this stage adds, and the keys it needs
  async stageRules(n: number) { const bt = BT(); bt.keyLegend && bt.keyLegend(SLED_KEYS[n]); await ruleCard('sled' + n, SLED_RULES[n]); }
  async nextStage(n: number) {
    const bt = BT(), tok = this.tok; this.stage = n; if (bt.sub) bt.sub.set('sledStage', n); this.busy = true; this.integ = Math.min(1, this.integ + .45); bt.AU.sfx('gate');
    const lines = ['', 'yao|雪橇修好一点了。前面是冰湖——地面很滑，漂移会更容易，也更难控制。', 'yao|冰洞里很暗。看到冰墙就按 E，我融开它。', 'yao|后面那是……雪崩！别停！它会越来越快！', 'yao|峡谷！冲上跳台就飞过去，在空中用 ↑↓ 把雪橇放平！'];
    await bt.card('STAGE ' + (n + 1), STAGES[n].name, STAGES[n].en, 2.4); if (!bt.alive(tok)) return;
    await bt.say([lines[n]]); if (!bt.alive(tok)) return; await this.stageRules(n); if (!bt.alive(tok)) return;
    if (n === 3) { this.avaZ = this.pos - SEG * 120; (this as any).avaStart = this.raceT; }
    this.busy = false;
  }
  startRescue() { const bt = BT(); this.rescue = { t: 7, ten: .5, ok: 0, v: 0 }; bt.AU.sfx('crash'); bt.bark('啊——冰裂了！我掉下去了！绳子——拉住绳子！'); bt.hint('Dream 掉进冰湖，被绳子拖在后面：用 <kbd>↑</kbd><kbd>↓</kbd> 把绳子张力保持在绿色区间', 7); }
  updRescue(dt: number) {
    const r = this.rescue, k = this.keys, bt = BT(); r.t -= dt; r.v += ((Math.random() - .5) * 2.4 - (r.ten - .5) * .3) * dt; r.v *= .985; if (k.UP.isDown || k.W.isDown) r.v += dt * .9; if (k.DOWN.isDown || k.S.isDown) r.v -= dt * .9; r.ten = Phaser.Math.Clamp(r.ten + r.v * dt * 2, 0, 1); if (r.ten > .38 && r.ten < .66) r.ok += dt;
    this.speed = Math.min(this.speed, MAXV * .55);
    if (r.ten >= 1 || r.ten <= 0) { r.v *= -.5; this.integ = Math.max(.2, this.integ - .02); }
    if (r.t <= 0) { const good = r.ok > 4; this.rescue = null; this.hud.rope.clear(); bt.hint('', .01);
      if (good) { bt.AU.sfx('pickup'); bt.G.bond = Math.min(100, (bt.G.bond || 0) + 4); bt.save(); this.busy = true; bt.say(['yao|……冷、冷死了！', 'me|抓紧，上来了。', 'yao|你刚才……是不是想都没想就伸手了？', 'me|那不然呢。', 'yao|……谢了。这次换你救我了。']).then(() => { this.busy = false; }); }
      else { this.raceT += 6; bt.say(['yao|……我自己爬上来了。', 'yao|绳子刚才忽紧忽松的，勒得我手疼。', 'me|对不起。', 'yao|没事。下次稳一点。']); } }
  }
  async finish() {
    const bt = BT(), tok = this.tok; this.busy = true; const t = this.raceT;
    if (bt.mode() === 'sledtt') { await bt.fade(1, .6); bt.modeDone('sledtt', { t }); return; } if (this.crashes === 0) bt.addAch('nocrash'); bt.coins(40 + this.landN * 5); const best = bt.G.sledBest || 0; if (!best || t < best) bt.G.sledBest = t; bt.save();
    if (bt.G.run) bt.G.run.pts = (bt.G.run.pts || 0) + this.nearN * 40 + this.landN * 120 + Math.max(0, Math.round(3000 - t * 10));
    await bt.say(['|雪橇冲出峡谷，在雪地上滑出很长很长一段，终于停了。', 'yao|呼……我们刚才……飞起来了吧？', 'yao|用时 ' + t.toFixed(1) + ' 秒。擦边 ' + this.nearN + ' 次，完美落地 ' + this.landN + ' 次。', 'yao|PID 调得不错嘛。期末考要是这么调就好了。', 'yao|走吧，前面是 Castlefield 的运河。']);
    if (!bt.alive(tok)) return;
    await bt.cg('aurora', '曼彻斯特很少能看见极光。今晚它在头顶亮了很久——白羊座在里面。'); if (!bt.alive(tok)) return;
    await bt.say(['|雪橇停在 Deansgate 的尽头。远处，市政厅的钟楼下灯火通明。', 'yao|是圣诞市集！Albert Square 那边还没散！', 'yao|离下一班车还早……去逛逛？', 'me|你已经在往那边走了。', 'yao|——快点跟上！']);
    if (!bt.alive(tok)) return; await bt.fade(1, .5); bt.nextCh(4);
  }

  // ---------- rendering ----------
  project(p: P, cx: number, cy: number, cz: number) { const z = p.z - cz; p.sc = DEPTH / z; p.sx = Math.round(W / 2 + p.sc * (p.x - cx) * W / 2); p.sy = Math.round(H / 2 - p.sc * (p.y - cy) * H / 2); p.sw = Math.round(p.sc * ROAD * W / 2); }
  render() {
    const g = this.g; g.clear(); const base = this.segAt(this.pos); const bp = (this.pos % SEG) / SEG; const st = STAGES[this.stage];
    const pseg = this.segAt(this.pos + PLAYER_Z); const pp = ((this.pos + PLAYER_Z) % SEG) / SEG; const py = Phaser.Math.Linear(pseg.y1, pseg.y2, pp);
    const shx = this.shake * Math.sin(this.raceT * 70) * 14;
    let maxy = H, x = 0, dx = -(base.curve * bp); const fogC = Phaser.Display.Color.IntegerToColor(st.fog);
    const vis: { s: Seg; p1: P; clip: number }[] = [];
    for (let n = 0; n < DRAW; n++) {
      const s = this.segs[(base.i + n) % this.segs.length]; const looped = s.i < base.i; const cz = this.pos - (looped ? this.trackLen : 0);
      const p1: P = { x: 0, y: s.y1, z: s.i * SEG, sx: 0, sy: 0, sw: 0, sc: 0 }, p2: P = { x: 0, y: s.y2, z: (s.i + 1) * SEG, sx: 0, sy: 0, sw: 0, sc: 0 };
      this.project(p1, this.px * ROAD - x, py + CAM_H, cz); this.project(p2, this.px * ROAD - x - dx, py + CAM_H, cz); x += dx; dx += s.curve;
      vis.push({ s, p1, clip: maxy });
      if (p1.z - cz <= DEPTH || p2.sy >= p1.sy || p2.sy >= maxy) continue;
      const fog = 1 - 1 / Math.exp((n / DRAW) * (n / DRAW) * 5); const alt = Math.floor(s.i / 3) % 2;
      const mix = (c: number) => { const a = Phaser.Display.Color.IntegerToColor(c); return Phaser.Display.Color.GetColor(a.red + (fogC.red - a.red) * fog, a.green + (fogC.green - a.green) * fog, a.blue + (fogC.blue - a.blue) * fog); };
      const STc = STAGES[s.stage];
      g.fillStyle(mix(s.gap ? 0x1a1830 : STc.snow[alt]), 1).fillRect(0, p2.sy, W, p1.sy - p2.sy + 1);
      if (!s.gap) {
        const r1 = p1.sw / 8, r2 = p2.sw / 8;
        this.quad(g, p1.sx + shx, p1.sy, p1.sw + r1, p2.sx + shx, p2.sy, p2.sw + r2, mix(STc.rumble[alt]));
        this.quad(g, p1.sx + shx, p1.sy, p1.sw, p2.sx + shx, p2.sy, p2.sw, mix(s.frozen ? (alt ? 0xbfe8ff : 0xa8dcff) : s.slush ? (alt ? 0x8a8478 : 0x7a7468) : STc.road[alt]));
        if (alt) { const l1 = p1.sw / 40, l2 = p2.sw / 40; for (const o of [-.35, .35]) this.quad(g, p1.sx + shx + o * p1.sw, p1.sy, l1, p2.sx + shx + o * p2.sw, p2.sy, l2, mix(s.ice ? 0xe8f8ff : 0xaab8d6)); }
      } else { g.fillStyle(0x0a0818, 1).fillRect(0, p2.sy, W, Math.max(1, p1.sy - p2.sy)); }
      maxy = p1.sy;
    }
    // sprites back to front
    let used = 0;
    for (let n = vis.length - 1; n > 0; n--) { const { s, p1, clip } = vis[n]; if (p1.sc <= 0) continue;
      for (const q of s.spr) { if ((q as any).melted) continue; const im = this.pool[used] || (this.pool[used] = this.add.image(0, 0, q.k).setOrigin(.5, 1)); used++;
        const fr = this.textures.getFrame(q.k); const dw = q.w * p1.sc * W / 2, dh = dw * fr.height / fr.width; const sx = p1.sx + shx + p1.sc * q.off * ROAD * W / 2, sy = p1.sy;
        im.setTexture(q.k).setVisible(true).setPosition(sx, sy).setDisplaySize(dw, dh).setDepth(n === 0 ? 8000 : 8000 - n);
        const cut = sy - clip; if (cut > 0) { const keep = Math.max(0, 1 - cut / dh); im.setCrop(0, 0, fr.width, fr.height * keep); } else im.setCrop(); }
    }
    for (let i = used; i < this.pool.length; i++) this.pool[i].setVisible(false);
    // the sled
    const t = this.raceT; const airY = this.air > 0 ? Math.sin((1 - this.air / this.airMax) * Math.PI) * 220 : 0;
    this.sled.setPosition(W / 2 + shx, H - 30 - airY + Math.sin(t * 30) * (this.speed / MAXV) * 3).setRotation(this.air > 0 ? this.pitch * .6 : this.yaw * .08 + (this.driftOn ? Math.sign(this.yaw) * .12 : 0)).setTint(this.crashT > .6 ? 0xffb0b0 : 0xffffff);
    if (this.driftOn) g.fillStyle(this.drift > 1.2 ? 0xffb04a : 0x8fd8ff, .55).fillCircle(W / 2 - 150 + Math.random() * 20, H - 40, 16 + Math.random() * 10).fillCircle(W / 2 + 150 + Math.random() * 20, H - 40, 16 + Math.random() * 10);
    if (this.boostT > 0) { g.fillStyle(0xffffff, .12); for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283; g.fillRect(W / 2 + Math.cos(a) * 700, H / 2 + Math.sin(a) * 400, 4, 60); } }
    // cave darkness / avalanche whiteness / flash
    if (this.stage === 2) { g.fillStyle(0x02040c, .35).fillRect(0, 0, W, H); }
    if (this.stage === 3) { const close = Phaser.Math.Clamp(1 - (this.pos - this.avaZ) / (SEG * 140), 0, 1); g.fillStyle(0xf4f8ff, close * .65).fillRect(0, H * (1 - close * .5), W, H * close * .5); this.shake = Math.max(this.shake, close * .4); }
    if (this.flash > 0) g.fillStyle(0xffffff, this.flash * .5).fillRect(0, 0, W, H);
    this.drawHud();
  }
  quad(g: Phaser.GameObjects.Graphics, x1: number, y1: number, w1: number, x2: number, y2: number, w2: number, c: number) { g.fillStyle(c, 1); g.beginPath(); g.moveTo(x1 - w1, y1); g.lineTo(x2 - w2, y2); g.lineTo(x2 + w2, y2); g.lineTo(x1 + w1, y1); g.closePath(); g.fillPath(); }
  makeHud() {
    const st = (s: number, c = '#ffe7b0') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#05070f', strokeThickness: 6 });
    this.hud.spd = this.add.text(W - 60, H - 160, '', { ...st(84), fontStyle: '700' }).setOrigin(1, 0).setDepth(9500);
    this.hud.info = this.add.text(60, 40, '', st(30)).setDepth(9500);
    this.hud.bars = this.add.graphics().setDepth(9500); this.hud.rope = this.add.graphics().setDepth(9600);
    this.add.text(430, H - 98, '雪橇耐久', st(24)).setDepth(9500); this.add.text(430, H - 68, '漂移能量', st(24, '#8fd8ff')).setDepth(9500); this.add.text(W - 430, H - 68, 'Dream 融冰 · E', st(24, '#ffb060')).setOrigin(1, 0).setDepth(9500);
    this.hud.pop = this.add.text(W / 2, 300, '', { ...st(54), fontStyle: '700' }).setOrigin(.5).setDepth(9600).setAlpha(0);
  }
  addPop(t: string, c: string) { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.2); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1400, ease: 'Cubic.easeIn' }); }
  drawHud() {
    const h = this.hud; if (!h.spd) return; const st = STAGES[this.stage];
    h.spd.setText(Math.round(this.speed / MAXV * 96) + ' km/h');
    const prog = this.stage < 4 ? (this.pos / SEG - this.stageStart[this.stage]) / ((this.stageStart[this.stage + 1] || this.segs.length) - this.stageStart[this.stage]) : (this.pos / SEG - this.stageStart[4]) / (this.segs.length - this.stageStart[4]);
    h.info.setText(`第 ${this.stage + 1}/5 段 · ${st.name}    ${this.raceT.toFixed(1)} 秒`);
    const b = h.bars; b.clear();
    b.fillStyle(0x1a2240, .8).fillRect(60, 90, 600, 10); b.fillStyle(0xffd47a, 1).fillRect(60, 90, 600 * Phaser.Math.Clamp(prog, 0, 1), 10);
    b.fillStyle(0x1a2240, .8).fillRect(60, H - 90, 360, 16); b.fillStyle(this.integ < .45 ? 0xff7a6a : 0x9affb0, 1).fillRect(60, H - 90, 360 * this.integ, 16);
    b.fillStyle(0x1a2240, .8).fillRect(60, H - 60, 360, 16); b.fillStyle(this.drift > 1.2 ? 0xffb04a : 0x8fd8ff, 1).fillRect(60, H - 60, 240 * this.drift, 16);
    b.fillStyle(0x1a2240, .8).fillRect(W - 420, H - 60, 360, 16); b.fillStyle(this.meltG >= 1 ? 0xffd47a : 0xff8a3a, 1).fillRect(W - 420, H - 60, 360 * this.meltG, 16);
    if (this.stage === 3) { const d = Phaser.Math.Clamp((this.pos - this.avaZ) / (SEG * 200), 0, 1); b.fillStyle(0x1a2240, .8).fillRect(W / 2 - 300, 70, 600, 14); b.fillStyle(d < .3 ? 0xff5a5a : 0xeef4ff, 1).fillRect(W / 2 - 300, 70, 600 * d, 14); }
    const r = this.rescue; h.rope.clear(); if (r) { h.rope.fillStyle(0x0a1028, .85).fillRect(W / 2 - 40, 260, 80, 460); h.rope.fillStyle(0x3a8a5a, .8).fillRect(W / 2 - 40, 260 + 460 * (1 - .66), 80, 460 * .28); h.rope.fillStyle(0xffe7b0, 1).fillRect(W / 2 - 56, 260 + 460 * (1 - r.ten) - 5, 112, 10); }
  }
}
