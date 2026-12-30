// CHAPTER 04 — 圣诞庆典 · Albert Square at its brightest, right before the clock stops.
import { EASY } from '../core';
import Phaser from 'phaser';
import { shell, fxArt } from '../vfx';
import { playMini } from './Arcade';
import { prop, makeTownTextures, building , autoWalk } from '../townArt';
import { Snowball, Concert, Game } from './festGames';
import { Night } from '../night';
import { TopArt } from '../art/topArt';
import { giftSurprise } from '../giftbox';

const BT = () => (window as any).BT;
const WW = 3200, WH = 1800;
const SHAPES = ['圆', '心', '星', '环', '柳', '雪花'], COLS = [0xff4a6a, 0xffd23a, 0x4ac8ff, 0x9aff7a, 0xc08aff, 0xffffff], CNAME = ['红', '金', '蓝', '绿', '紫', '白'];

const LOOK: Record<string, string> = { snow: 'stSnow', music: 'stMusic', snake: 'stSnake', dance: 'stDance', bump: 'stBump', dump: 'stDump' };

export class Festival extends Phaser.Scene {
  constructor() { super('Festival'); }
  digit: (d: string) => void = () => {}; pad: Phaser.GameObjects.Container | null = null;
  giftLid!: Phaser.GameObjects.Rectangle;
  tok = 0; p: any; d: any; keys: any; solid: { x: number; y: number; w: number; h: number }[] = []; spots: any[] = []; done: Record<string, any> = {}; busy = true; mg: Game | null = null; prompt!: Phaser.GameObjects.Text; obj!: Phaser.GameObjects.Text; bulbs: Phaser.GameObjects.Arc[] = []; crowd: Phaser.GameObjects.Image[] = []; code = ''; lockOn = false; prevHeld: Record<string, boolean> = {}; clockHand!: Phaser.GameObjects.Rectangle; stopped = false;

  create() { { const b = BT(); b.touchLabels && b.touchLabels({ jump: null, shoot: null, dash: null, act: '互动', throw: null, finisher: null, tactic: null, swap: null, swappos: null }); b.keyLegend && b.keyLegend('<b>↑↓←→</b> 走 · <b>E</b> 互动 · 小游戏按键看屏幕上方说明'); }
    const bt = BT(); this.tok = bt.tok(); makeTownTextures(this);
    Object.assign(this, { done: {}, busy: true, mg: null, code: '', lockOn: false, stopped: false, solid: [], spots: [], bulbs: [], crowd: [] });
    this.cameras.main.setBounds(0, 0, WW, WH).setBackgroundColor('#f4f8ff');
    const art = new TopArt(this, ['top_things', 'fest_things'], ['top_snow', 'top_pave', 'top_bank']);
    { const old = [this.add.tileSprite(0, 0, WW, WH, 'tSnow').setOrigin(0).setDepth(-100), this.add.tileSprite(200, 500, WW - 400, 1200, 'tPave').setOrigin(0).setDepth(-90)];
      art.on(() => { old.forEach(o => o.destroy()); art.tile('top_snow', 0, 0, WW, WH, -100); art.tile('top_pave', 200, 500, WW - 400, 1200, -90); art.bank('n', 200, 510, WW - 400); art.bank('s', 200, 1690, WW - 400); art.bank('w', 210, 500, 1200); art.bank('e', WW - 210, 500, 1200); }); }
    building(this, 'fTownHall', 1600, 560, 'stone', '曼彻斯特市政厅'); art.swap(this.add.image(800, 0, 'fTownHall').setOrigin(0).setDepth(560), 'hall', 1600, 548); this.solid.push({ x: 800, y: 0, w: 1600, h: 560 });
    // clock tower
    { const old = [this.add.rectangle(1600, 120, 220, 460, 0xd8b878).setDepth(561).setStrokeStyle(6, 0x8a6a3a), this.add.circle(1600, 40, 80, 0xfff4d8).setDepth(562).setStrokeStyle(8, 0x8a6a3a)]; art.on(() => old.forEach(o => o.destroy())); this.add.text(1600, 430, '曼彻斯特市政厅', { fontFamily: '"Wenkai",serif', fontSize: '26px', color: '#ffe9b8', backgroundColor: '#2a1a1ecc', padding: { x: 14, y: 6 } }).setOrigin(.5).setDepth(562); }
    this.clockHand = this.add.rectangle(1600, 40, 8, 64, 0x2a1a10).setOrigin(.5, 1).setDepth(563);
    // market & stations
    const st = (k: string, x: number, y: number, id: string, label: string) => { art.swap(this.add.image(x, y, k).setOrigin(.5, 1).setDepth(y), LOOK[id], x, y - 12); art.pool(x, y + 40, 330); this.solid.push({ x: x - 120, y: y - 110, w: 240, h: 100 }); this.spots.push({ id, x, y: y + 50, label }); this.add.text(x, y - 290, label, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '34px', color: '#ffffff', backgroundColor: '#d8303acc', padding: { x: 14, y: 6 } }).setOrigin(.5).setDepth(y + 1); };
    st('stGift', 700, 960, 'snow', '雪球对决'); st('stShoot', 2500, 960, 'music', '广场音乐会'); st('stGift', 2950, 1300, 'snake', '雪球蛇'); st('stShoot', 760, 1520, 'dance', '舞台 · 手势舞'); st('stGift', 2350, 1520, 'bump', '碰碰车');
    st('stFood', 1130, 1680, 'dump', '冬至 · 饺子摊');
    art.swap(this.add.image(1900, 1100, 'tXmas').setOrigin(.5, 1).setDepth(1100).setScale(1.3), 'xmas', 1900, 1036, 1.3); art.pool(1900, 1080, 620, 0xffb860, .4); art.pool(1600, 640, 420); for (const x of [1000, 2200]) art.pool(x, 610, 360, 0xffa850, .25); this.solid.push({ x: 1760, y: 980, w: 280, h: 120 }); this.spots.push({ id: 'lock', x: 2020, y: 1150, label: '树下的密码礼物盒' });
    { const old = [this.add.rectangle(2060, 1120, 60, 50, 0xd8303a).setDepth(1121), this.add.rectangle(2060, 1120, 12, 50, 0xffd23a).setDepth(1122)]; this.giftLid = this.add.rectangle(2060, 1096, 68, 12, 0xb02030).setDepth(1123); art.on(() => { old.forEach(o => o.destroy()); art.put('box', 2060, 1145, 1121); const l = this.giftLid; this.giftLid = art.put('lid', 2060, 1106, 1123) as any; this.giftLid.setPosition(l.x, l.y + 10).setAngle(l.angle); l.destroy(); }); }
    for (const [k, x, y, sc] of [['hGiftA', 1790, 1120, .6], ['hGiftB', 1950, 1135, .55], ['hReindeer', 2300, 1240, .8], ['hSnowman', 520, 1250, .85], ['hSnowman2', 2840, 1300, .85], ['hNut', 960, 900, .7], ['hNut', 2240, 900, .7], ['hBench', 1150, 1350, .65], ['hBench', 2050, 1380, .65], ['hLamp', 400, 900, .9], ['hLamp', 2800, 900, .9], ['hGinger', 1440, 1030, .45]] as [string, number, number, number][]) { const im = prop(this, k, x, y, sc, this.solid); if (im && k === 'hBench') art.swap(im, 'bench', x, y - 6); }
    this.spots.push({ id: 'fire', x: 1600, y: 1560, label: '烟花台' }); { const o = this.add.rectangle(1600, 1600, 360, 40, 0x6a4a3a).setDepth(1600); art.on(() => { o.destroy(); art.put('fire', 1600, 1620, 1600); }); }
    for (let i = 0; i < 26; i++) { const x = 300 + Math.random() * 2600, y = 700 + Math.random() * 900; const c = this.add.image(x, y, Phaser.Utils.Array.GetRandom(['nGran', 'nBusk', 'nKid', 'nGuard', 'nChef', 'nProf'])).setOrigin(.5, .92).setDepth(y).setAlpha(0); this.crowd.push(c); }
    for (let i = 0; i < 90; i++) { const x = 220 + i * 31, y = 620 + Math.sin(i * .4) * 30; const l = this.add.circle(x, y, 8, [0xff4a5a, 0xffd23a, 0x3ac8ff, 0x9aff7a][i % 4]).setDepth(5000).setAlpha(.2); this.bulbs.push(l); }
    const g = (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe');
    this.p = { x: 1600, y: 1400, fx: 0, fy: -1, spr: this.add.image(0, 0, g).setOrigin(.5, .92).setScale(1.3) };
    this.d = { x: 1500, y: 1440, spr: this.add.image(0, 0, 'tDream').setOrigin(.5, .92).setScale(1.3) };
    this.cameras.main.startFollow(this.p.spr, true, .12, .12);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,J,K,L,Q,SPACE,ENTER,ESC,ONE,TWO,THREE,R', false);
    const sty = { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#2a2a5a', backgroundColor: '#ffffffd8', padding: { x: 16, y: 10 } };
    this.obj = this.add.text(40, 40, '', sty).setScrollFactor(0).setDepth(9000).setVisible(false); this.prompt = this.add.text(960, 980, '', { ...sty, color: '#ffffff', backgroundColor: '#2a2a5ad8' }).setOrigin(.5).setScrollFactor(0).setDepth(9000).setVisible(false);
    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => { if (!this.lockOn) return; if (/^(Digit|Numpad)\d$/.test(e.code)) this.digit(e.code.slice(-1)); else if (e.code === 'Backspace') this.backspace(); });
    this.digit = (dg: string) => { if (!this.lockOn) return; { if (this.code.length >= 4) return; this.code += dg; BT().AU.sfx('blip', 700 + this.code.length * 100); this.refreshPad(); if (this.code.length === 4) this.time.delayedCall(250, () => this.tryCode()); } };
    { const n = (this as any).night = new Night(this, 'snow'); art.night(n); for (const [x, y] of [[700, 820], [1300, 860], [2500, 820]]) n.add(x, y, 380, 0xffb868, .4); n.add(1900, 800, 560, 0xffc870, .3); n.add(1840, 640, 180, 0xff5a7a, 1); n.add(1960, 760, 180, 0x5ac8ff, 1);
      for (let x = 860; x < 2380; x += 110) for (const y of [330, 450]) if ((x + y) % 3) n.add(x, y, 70, 0xffc070, .3); n.add(1600, 40, 220, 0xfff0c0, 0); n.add(1600, 1580, 300, 0xffb060, .5);
      this.bulbs.forEach((b, i) => { if (i % 6 === 0) n.add(b.x, b.y, 120, [0xff4a5a, 0xffd23a, 0x3ac8ff, 0x9aff7a][i % 4], .8); }); }
    bt.AU.play('fest', 1.2); bt.AU.amb && bt.AU.amb('market', .2); this.events.once('shutdown', () => bt.AU.amb && bt.AU.amb(null)); this.intro();
  }
  async intro() {
    const bt = BT(), tok = this.tok; if (bt.hall?.at) { this.start(bt.hall.at); await bt.fade(0, .5); return; }
    { const f = bt.sub && bt.sub.get('fest'); if (f) { this.done = { ...f }; if (f.lock) this.giftLid.setPosition(2104, 1140).setAngle(68); this.setObj(); await bt.fade(0, .8); if (!bt.alive(tok)) return; this.busy = false; bt.bark('接着逛！玩过的都算数。'); return; } }
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 04', '圣诞庆典', 'Christmas at Albert Square', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|Albert Square。市政厅的钟楼下，圣诞市集正热闹。', 'yao|……哇，比刚才那个市集大多了。来曼城三个月了，天天泡在 lab，还是第一次看见 Albert Square 这么亮。', 'yao|夜车 04:36 才开。在那之前——打雪仗、上台演出、开碰碰车，最后一起放烟花！', 'yao|今天谁也别提 deadline。', '|放烟花的大叔塞过来一张卡片：「集章卡，拿着！五个摊位都盖满章，今晚压轴的烟花就交给你们设计。」', 'yao|压轴的！走，盖章去。']);
    if (!bt.alive(tok)) return; this.busy = false; this.setObj();
  }
  // a scene that plays on top of the square; resolves when it hands back
  overlay(key: string) { return new Promise<void>(r => { this.scene.pause(); this.game.events.once('overlay-done', () => r()); this.scene.launch(key, { from: 'Festival' }); this.scene.bringToTop(key); }); }
  legend() { const b = BT(); b.keyLegend && b.keyLegend('<b>↑↓←→</b> 走 · <b>E</b> 互动 · 小游戏按键看屏幕上方说明'); (window as any).__noClock = false; b.AU && b.AU.play('fest', 1); this.setObj(); }
  // what is already played is kept, so leaving halfway does not mean doing it all again
  keep() { const bt = BT(); if (!bt.hall && bt.sub) bt.sub.set('fest', Object.fromEntries(Object.keys(this.done).filter(k => this.done[k]).map(k => [k, 1]))); }
  setObj() { const n = ['snow', 'music', 'dance', 'bump', 'snake'].filter(k => this.done[k]).length; this.obj.setVisible(true); this.obj.setText(n < 5 ? `◆ 集章卡 ${n}/5：雪球对决 · 广场音乐会 · 舞台手势舞 · 碰碰车 · 雪球蛇` : this.done.dump ? '◆ 去广场南边的烟花台' : '◆ 放烟花前，去西南边的饺子摊吃口热的'); const lit = .2 + n * .13; this.bulbs.forEach(l => l.setAlpha(lit)); this.crowd.forEach((c, i) => c.setAlpha(i < n * 5 ? 1 : 0)); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05); if (bt.paused()) return;
    if (!this.stopped) this.clockHand.rotation += dt * .4;
    this.bulbs.forEach((l, i) => l.setScale(1 + .2 * Math.sin(this.time.now / 300 + i)));
    if (this.mg) { this.mg.update(dt); return; }
    const busy = this.busy || bt.UI.active(); if (!busy) this.move(dt);
    const tx = this.p.x - this.p.fx * 90 - 40, ty = this.p.y - this.p.fy * 60 + 10; this.d.x += (tx - this.d.x) * Math.min(1, dt * 3); this.d.y += (ty - this.d.y) * Math.min(1, dt * 3);
    this.p.spr.setPosition(this.p.x, this.p.y).setDepth(this.p.y).setFlipX(this.p.fx < 0); this.d.spr.setPosition(this.d.x, this.d.y).setDepth(this.d.y);
    { const t = this.time.now / 1000; autoWalk(this.p, this.p.spr, (BT().G.gender === 'f' ? 'tMeF' : BT().G.gender === 'n' ? 'tMeN' : 'tMe'), t); autoWalk(this.d, this.d.spr, 'tDream', t); }
    if (!busy && !this.lockOn) this.interact();
    // on-screen keypad for the gift-box lock (number keys alone left phones with no way to type)
    if (this.lockOn && !this.pad) { this.prompt.setVisible(false); const c = this.pad = this.add.container(0, 0).setDepth(9500); (c as any).noSnow = [1240, 130, 520, 860]; bt.touchLabels && bt.touchLabels({ jump: null, shoot: null, dash: null, act: null, throw: null, finisher: null, tactic: null, swap: null, swappos: null, joy: false, esc: '放弃' }); const F = (sz: number, col = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: sz + 'px', color: col });
      c.add(this.add.rectangle(1500, 560, 520, 860, 0x0c1734, .95).setStrokeStyle(4, 0xffd47a)); c.add(this.add.text(1500, 170, '四位数密码锁', F(30, '#ffe7b0')).setOrigin(.5));
      const disp = this.add.text(1500, 232, '', F(46, '#9affb0')).setOrigin(.5); c.add(disp);
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '💡'];
      keys.forEach((n, i) => { const x = 1380 + (i % 3) * 120, y = 330 + Math.floor(i / 3) * 104; const r = this.add.rectangle(x, y, 100, 86, n === '💡' ? 0x5a4a1a : n === '⌫' ? 0x3a2a3a : 0x22314e).setStrokeStyle(2, 0x5a6a9a).setInteractive({ useHandCursor: true }); const t = this.add.text(x, y, n, F(n.length > 1 ? 36 : 46)).setOrigin(.5);
        r.on('pointerover', () => r.setFillStyle(0x34508a)); r.on('pointerout', () => r.setFillStyle(n === '💡' ? 0x5a4a1a : n === '⌫' ? 0x3a2a3a : 0x22314e)); r.on('pointerdown', () => n === '⌫' ? this.backspace() : n === '💡' ? this.moreHint() : this.digit(n)); c.add([r, t]); });
      const hint = this.add.text(1500, 740, '', { ...F(24, '#ffe7b0'), align: 'center', wordWrap: { width: 484, useAdvancedWrap: true }, lineSpacing: 6 }).setOrigin(.5, 0); c.add(hint);
      if (!bt.coarse) c.add(this.add.text(1500, 960, '点按钮或按数字键 · ⌫ 删除 · 💡 再给一点提示 · Esc 放弃', F(18, '#9aa8c8')).setOrigin(.5));
      (this as any).padDisp = disp; (this as any).padHint = hint; c.setScrollFactor(0); c.list.forEach((o: any) => o.setScrollFactor(0)); /* children need it too, or their click areas follow the camera */ this.refreshPad(); }
    if (!this.lockOn && this.pad) { this.pad.destroy(); this.pad = null; bt.touchLabels && bt.touchLabels({ jump: null, shoot: null, dash: null, act: '互动', throw: null, finisher: null, tactic: null, swap: null, swappos: null }); }
    if (this.lockOn && (Phaser.Input.Keyboard.JustDown(this.keys.ESC) || this.edge('act'))) { this.lockOn = false; this.prompt.setVisible(false); bt.bark('想不出来就算啦。'); }
  }
  move(dt: number) {
    const k = this.keys, h = BT().held; const ax = (k.D.isDown || k.RIGHT.isDown || h('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || h('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || h('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || h('up') ? 1 : 0);
    const l = Math.hypot(ax, ay) || 1; if (ax || ay) { this.p.fx = ax / l; this.p.fy = ay / l; }
    const nx = Phaser.Math.Clamp(this.p.x + ax / l * 460 * dt, 60, WW - 60), ny = Phaser.Math.Clamp(this.p.y + ay / l * 460 * dt, 600, WH - 40);
    const hit = (x: number, y: number) => this.solid.some(b => x + 22 > b.x && x - 22 < b.x + b.w && y > b.y && y - 6 < b.y + b.h);
    if (!hit(nx, this.p.y)) this.p.x = nx; if (!hit(this.p.x, ny)) this.p.y = ny;
  }
  interact() {
    const p = this.p; const s = this.spots.find(q => (Math.hypot(q.x - p.x, q.y - p.y) < 140 || Math.hypot(q.x - p.x, q.y - 240 - p.y) < 150 || (Math.abs(q.x - p.x) < 170 && Math.abs(q.y - 120 - p.y) < 150)) && !(this.done[q.id] && q.id !== 'fire' ));
    const firelock = s?.id === 'fire' && ['snow', 'music', 'dance', 'bump', 'snake'].some(k => !this.done[k]);
    const early = s?.id === 'dump' && ['snow', 'music', 'dance', 'bump', 'snake'].some(k => !this.done[k]), hungry = s?.id === 'fire' && !firelock && !this.done.dump; // dumplings come after the games and before the fireworks
    this.prompt.setVisible(!!s).setText(s ? (early ? '饺子摊 · 水还没开，玩完五个项目再来' : hungry ? '烟花台 · 先去饺子摊吃口热的' : firelock ? '烟花台 · 先把集章卡的五个章盖满' : s.label + '  ·  E') : '');
    if (s && !firelock && !early && !hungry && (Phaser.Input.Keyboard.JustDown(this.keys.E) || this.edge('act'))) this.start(s.id);
  }
  async start(id: string) {
    const bt = BT(), tok = this.tok; this.prompt.setVisible(false); this.busy = true; const g = bt.G.gender;
    if (id === 'snow') { await bt.say(['yao|三局两胜。输了的人请赢的人喝热可可！', 'me|成交。']); if (!bt.alive(tok)) return; this.mg = new Snowball(this, g, r => this.finish('snow', r)); }
    // (the co-op kitchen was removed)
    if (id === 'music') { await bt.say(['yao|乐队键盘手没来……我会弹一点。你呢？', 'me|我会按键盘——D F J K 那种。', 'yao|够了。你弹旋律，我来和声。']); if (!bt.alive(tok)) return; this.mg = new Concert(this, r => this.finish('music', r)); }
    if (id === 'lock') { await bt.say(['|圣诞树下压着一个系红丝带的礼物盒，挂着一把四位数的密码锁。', '|标签上写着：「给猜得出密码的人。提示：不是今天。」字迹……有点眼熟。', 'yao|别看我。我什么都不知道。']); if (!bt.alive(tok)) return; this.lockOn = true; this.code = ''; this.prompt.setVisible(true).setText('🔒  · · · ·   （数字键输入 · Esc 放弃）'); this.busy = false; return; }
    if (id === 'snake') { await bt.say(['|广场东边有个铺满雪的小围栏，一个小孩正推着一串雪球满场跑。', '|摊主：「雪球蛇！一串雪球去吃热可可，越吃越长。撞到墙、撞到自己、撞到雪人就输。」', 'yao|路上那些发光的是道具——磁铁、冰冻、无敌星。捡！', '|（贪吃蛇：方向键转向，吃热可可变长，捡道具，躲雪人。过 6 关算赢。）']); if (!bt.alive(tok)) return; this.busy = false; const r = await playMini(this, 'snake'); if (!bt.alive(tok) || !r.played) return; /* left with Esc: back to the square, come again any time */ if (bt.G.run) bt.G.run.pts = (bt.G.run.pts || 0) + (r.score || 0); this.finish('snake', { score: r.score }); return; }
    if (id === 'dance') { await bt.say(['|广场南边的小舞台上，主持人举着话筒：「下一组！会跟着节拍做手势的上来！」', 'yao|……他在看我们。', 'me|我不会跳舞。', 'yao|我会跳拉丁，不过这一场用不上，比手势就行。张开手、握拳、比耶——跟着节拍来。', '|（这一段要用摄像头：浏览器会问你要不要允许，点「允许」就行，画面只在你的设备上识别、不会上传。用手机的话，先把手机靠着东西横着立好。' + ((window as any).__GUEST ? '没有摄像头的话，点屏幕上方的跳过按钮就行。）' : '没有摄像头就没法继续。）'), 'yao|上！']); if (!bt.alive(tok)) return; (window as any).__noClock = true; this.busy = false; this.scene.pause(); this.game.events.once('arcade-done', (r: any) => { if (r && r.played) this.finish('dance', { score: r.score }); }); this.scene.launch('Arcade', { from: 'Festival', only: 'dance' }); this.scene.bringToTop('Arcade'); return; }
    if (id === 'bump') { await bt.say(['|广场东南角围起了一圈碰碰车场，音箱里放着很吵的圣诞歌。', '|管理员：「两人一队！你们两个——对面是那两个穿雪人和驯鹿玩偶服的。一轮六十秒，撞到对方算分。」', 'yao|我开橙色的。你别撞我，撞他们。', 'me|我尽量。', 'yao|「尽量」？']); if (!bt.alive(tok)) return; (window as any).__noClock = true; this.busy = false; this.scene.pause(); this.game.events.once('arcade-done', (r: any) => { if (r && r.played) this.finish('bump', { score: r.score }); }); this.scene.launch('Arcade', { from: 'Festival', only: 'bump' }); this.scene.bringToTop('Arcade'); return; }
    if (id === 'dump') { await bt.say(['|广场西南角支着一个小摊，一口大锅冒着白气。摊主是唐人街那家中餐馆的老板。', '|老板：前几天冬至，店里太忙，没给你们这些学生包上饺子。今晚补上！', 'yao|……冬至那天，我在 lab 吃的三明治。', '|老板：那更得补。面和馅都在这儿，自己包。不赶时间，包成什么样都算。']); if (!bt.alive(tok)) return; this.busy = false; this.scene.pause(); this.game.events.once('overlay-done', () => { if (bt.alive(tok)) this.finish('dump', {}); }); this.scene.launch('Dumpling', { from: 'Festival' }); this.scene.bringToTop('Dumpling'); return; }
    if (id === 'fire') { this.fireworks(); return; }
    this.obj.setVisible(false);
  }
  async finish(id: string, r: any) {
    const bt = BT(), tok = this.tok; this.mg = null; this.done[id] = r; if (bt.hall) { bt.hall.end({ score: r.score || 0, note: id === 'snow' ? (r.win ? '你赢了！' : '这次是 Dream 赢了。') : r.grade ? '评价 ' + r.grade : '' }); return; }
    { const q = id === 'snow' ? (r.win ? 1 : .55) : id === 'cook' ? Math.min(1, (r.served || 0) / 7) : id === 'music' ? (r.acc || 0) : id === 'snake' ? Math.min(1, (r.score || 0) / 1500) : id === 'bump' ? Math.min(1, Math.max(0, r.score || 0) / 800) : id === 'dance' ? ((window as any).__danceAcc ?? .7) : null; if (q !== null) { const Q = bt.G.festQ = bt.G.festQ || {}; Q[id] = Math.max(Q[id] || 0, q); bt.save(); } } this.obj.setVisible(true); if (bt.G.run) bt.G.run.pts = (bt.G.run.pts || 0) + (r.score || 0); bt.coins(Math.max(5, Math.round((r.score || 0) / 30)));
    if (id === 'dump') { this.legend(); bt.addMem('dumpling'); bt.bond(3); this.busy = true; await bt.say(['yao|手暖了，耳朵也还在。', '|棚子里头还摆着一台古筝，琴尾搭着一块红布。', '|老板：客人多的时候才搬出来。可惜今晚没人会弹。', 'yao|老板，能借我弹一下吗？']); if (!bt.alive(tok)) return; await this.overlay('Guzheng'); if (!bt.alive(tok)) return; bt.about('guzheng'); await bt.say(['me|《刀剑如梦》，说好了。', 'yao|说好了。走吧，去放烟花！']); if (!bt.alive(tok)) return; this.keep(); this.busy = false; this.setObj(); return; }
    if (id === 'snow') { if (r.win) bt.addAch('snowking'); await bt.say(r.win ? ['yao|……我输了？', 'yao|可以啊，有点东西。热可可我请。', 'me|要大杯的。'] : ['yao|赢啦！热可可，大杯，谢谢。', 'me|你是不是一直在偷看我怎么扔？', 'yao|这叫「现学现卖」。']); }
    if (id === 'cook') { await bt.say(r.served >= 6 ? ['yao|老板回来看着收银箱愣了三秒。', 'yao|他说要给我们发工资——我说用两碗汤抵。', 'me|又没放香菜吧。', 'yao|当然。'] : ['yao|老板回来看到厨房的样子，表情很复杂。', 'me|至少没烧起来。', 'yao|烧起来过。']); }
    if (id === 'snake') { bt.addMem && bt.addMem('arcade'); if ((r.score || 0) >= 1500) bt.addAch('snake3'); await bt.say([r.score > 1500 ? 'yao|那个小孩看我们的眼神，像在看神仙。' : 'yao|雪人比我想的多……不过赢了！', '|摊主塞给你们一串奖券，上面印着一只雪球蛇。']); }
    if (id === 'bump') { await bt.say(['|铃声一响，车全停了。你们俩的车头还顶在一起。', 'yao|……最后那一下是你撞的我吧。', 'me|是你先倒车的。', 'yao|队友之间的事，不算。']); }
    if (id === 'dance') { await bt.say(['|音乐停下的那一刻，台下的小孩们也跟着比了一个耶。', 'yao|……我们刚才是不是一直在比同一个手势？', 'me|你一直在看我。', 'yao|是你一直在看我。', '|主持人没让你们下台：「等等！这位姑娘脚底下一直在打拍子，肯定会跳！」', 'yao|……会跳拉丁。', '|主持人冲音响那边打了个响指。圣诞歌停了，换成了恰恰。']); if (!bt.alive(tok)) return; await this.overlay('Latin'); if (!bt.alive(tok)) return; bt.about('latin'); await bt.say(['|小孩们把雪撒得满天都是，喊着再来一个。', 'yao|冷冷冷冷冷。……不过值了。']); }
    if (id === 'music') { if (r.acc >= .9) bt.addAch('maestro'); if (r.acc >= .7) bt.bond(4); await bt.say(r.acc >= .7 ? ['|最后一个和弦落下，广场安静了半秒，然后掌声炸开。评价：' + r.grade, 'yao|……你听到了吗？我们的节奏完全对上了。', 'yao|记住这个感觉。说不定以后用得上。'] : ['|掌声稀稀拉拉，但有个小孩一直在喊 encore。评价：' + r.grade, 'yao|节奏还差一点点。不过——我们配合得比我想的好。']); }
    if (!bt.alive(tok)) return; this.keep(); this.busy = true; const S5 = ['snow', 'music', 'dance', 'bump', 'snake'];
    if (S5.includes(id)) { await bt.stampCard(S5.filter(k => this.done[k] && k !== id), id); if (!bt.alive(tok)) return; } this.busy = false; this.setObj();
    const n = S5.filter(k => this.done[k]).length; if (n === 5) bt.bark(this.done.dump ? '五个章都盖满了！去广场南边，烟花要开始了！' : '五个章都盖满了！……你闻到没有？那边在煮饺子！');
  }
  backspace() { if (!this.lockOn || !this.code.length) return; this.code = this.code.slice(0, -1); BT().AU.sfx('blip', 500); this.refreshPad(); }
  moreHint() { (this as any).hintLv = Math.min(4, ((this as any).hintLv || 0) + 1); BT().AU.sfx('blip', 1100); this.refreshPad(); }
  refreshPad() { const lv = Math.max((this as any).hintLv || 0, Math.min(4, (this as any).tries || 0)); const shown = (this.code + '····').slice(0, 4).split('').join(' ');
    this.prompt.setText('🔒  ' + shown + '   （点密码锁上的数字，或按数字键 · Esc 放弃）'); const d = (this as any).padDisp; if (d) d.setText(shown);
    const H = ['标签上写着「不是今天」，所以不是 1225。\n密码是一个日期，四位数：先月后日。\n比如 8 月 5 日就是 0805。', '和 Dream 有关的日子——她的生日？', '还记得刚才冰湖上的极光吗？她认出了自己的星座：白羊座。', '白羊座的生日在 3 月 21 日到 4 月 19 日之间。', '四月，前十天里的某一天。开头是 04。'];
    const h = (this as any).padHint; if (h) h.setText('💡 ' + H.slice(0, lv + 1).slice(-2).join('\n💡 ')); }
  async tryCode() {
    const bt = BT(), tok = this.tok; const c = this.code; this.code = ''; this.refreshPad();
    if (c === '0408') { this.lockOn = false; this.prompt.setVisible(false); this.done.lock = true; bt.AU.sfx('gate'); bt.addAch('p0408'); this.busy = true; await bt.say(['|咔哒。锁开了。', '|……盒子自己抖了一下。']); if (!bt.alive(tok)) return;
      const first = !bt.quest('box0408'); await giftSurprise(this, first ? 40 : 0); if (!bt.alive(tok)) return;
      this.giftLid.setPosition(2104, 1140).setAngle(68); const w = this.add.image(2060, 1092, 'kGlow').setTint(0xffc060).setBlendMode(Phaser.BlendModes.ADD).setDepth(1120).setScale(.8); this.tweens.add({ targets: w, alpha: .45, duration: 900, yoyo: true, repeat: -1 }); // the box stays open, still glowing
      bt.addMem('bday'); bt.about('bday'); bt.giveItem('candle'); if (first) { bt.quest('box0408', 1); bt.coins(40); bt.bond(3); }
      await bt.say(['yao|……那张卡我是随手放的，真的。不许笑。', 'me|四月八号，我记住了。先提前祝你生日快乐。', 'yao|离四月还早呢。……不过，谢谢。', 'yao|你刚才许了什么愿？——算了，别说，说出来就不灵了。', 'yao|蜡烛你带着。等到最难的时候，再点一次。']); if (bt.alive(tok)) { this.keep(); this.busy = false; } }
    else { bt.AU.sfx('miss'); (this as any).tries = ((this as any).tries || 0) + 1; const t = (this as any).tries; const near: Record<string, string> = { '1225': '圣诞节？标签上都写了「不是今天」。', '2348': '那是我们错过末班车的时间……这个我也记得。不过不是。', '0920': '……九月二十号？你怎么会知道这个日子。不是它。', '0101': '新年？太普通了吧。', '0321': '白羊座没错……但不是第一天。', '0419': '白羊座没错……但不是最后一天。' };
      bt.bark(near[c] || (t === 1 ? '不对哦。' : t === 2 ? '提示：我是白羊座。' : t === 3 ? '再提示：白羊座是春天出生的。' : '……四月的某一天。四位数，月份在前。')); this.refreshPad(); }
  }
  // ---------- fireworks: design six shells, then perform them on the beat, Dream on the right ----------
  fwDesign = false; fwSkip = false;
  helpOk() { return this.fwDesign || this.lockOn || !!(this.mg as any)?.help; }
  helpStep() { if (this.fwDesign) this.fwSkip = true; else if (this.lockOn) { this.code = '0408'.slice(0, '0408'.startsWith(this.code) ? this.code.length + 1 : 1); BT().AU.sfx('blip', 900); this.refreshPad(); if (this.code.length === 4) this.tryCode(); } else (this.mg as any)?.help?.(); }
  skipGame() {
    const m: any = this.mg; if (m) return () => { if (m.end) { m.bestRes = m.bestRes || { acc: .75, grade: 'B', score: 0 }; m.end(); } else { this.mg = null; m.c.destroy(); this.finish('snow', { win: true, score: 0 }); } };
    if (this.fwDesign) return () => { this.fwSkip = true; };
    if (this.busy || this.stopped || this.lockOn) return null;
    return { go: () => { this.start(['snow', 'music', 'dance', 'bump', 'snake', 'dump'].find(k => !this.done[k]) || 'fire'); } };
  }
  async fireworks() {
    const bt = BT(), tok = this.tok;
    await bt.say(['|你们把盖满章的集章卡递过去。放烟花的大叔数了数，咧嘴一笑：「说话算话，今晚压轴这一场交给你们设计。」', 'yao|你设计左边三发，我设计右边三发——最后一起放。', 'yao|按着节拍点火，两边同时炸开会特别好看。']); if (!bt.alive(tok)) return;
    const TLF = (m: any) => bt.touchLabels && bt.touchLabels({ dash: null, act: null, tactic: null, throw: null, finisher: null, swap: null, swappos: null, ...m }); TLF({ jump: null, shoot: null });
    const plan: any[] = []; for (let i = 0; i < 3; i++) plan.push({ shape: 0, col: i, h: .5, side: 0 });
    const dreamPlan = [{ shape: 1, col: 0, h: .6, side: 1 }, { shape: 2, col: 1, h: .45, side: 1 }, { shape: 5, col: 5, h: .7, side: 1 }];
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(30000); const gg = this.add.graphics(); const tx = this.add.text(960, 60, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '32px', color: '#ffe7b0', align: 'center' }).setOrigin(.5, 0);
    const sky = this.add.graphics(); sky.fillGradientStyle(0x050822, 0x050822, 0x2a2464, 0x2a2464, 1).fillRect(0, 0, 1920, 1080); for (let i = 0; i < 150; i++) sky.fillStyle(0xffffff, .12 + Math.random() * .4).fillCircle(Math.random() * 1920, Math.random() * 760, Math.random() * 1.4 + .4);
    const show = this.add.container(0, 0), town = this.add.graphics(); this.skyline(town); c.add([sky, show, town, gg, tx]); fxArt(this);
    const under = this.children.list.filter((o: any) => o !== c && o.visible) as any[]; under.forEach(o => o.setVisible(false)); // the square is fully covered: don't draw it, so the show runs smoothly on phones
    // the design table: every rocket shows its own three rows; the lit row changes with left/right, and everything can simply be clicked or tapped
    let row = 0; const k = this.keys, JD = Phaser.Input.Keyboard.JustDown, NR = 9; // rows 0–8: rocket * 3 + (shape, colour, height); row 9 is the button
    const CX = (i: number) => 230 + i * 320, RY = (f: number) => 560 + f * 72, LAB = ['形状', '颜色', '高度'], HN = ['低', '偏低', '中', '偏高', '高', '最高'];
    const F2 = (n: number, col: string, fs = '') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: n + 'px', color: col, fontStyle: fs, align: 'center' }), T = (x: number, y: number, n: number, col: string, t = '') => { const o = this.add.text(x, y, t, F2(n, col)).setOrigin(.5); c.add(o); return o; };
    T(550, 218, 34, '#ffe7b0', '你的三发'); T(1480, 218, 34, '#ffb0c4', 'Dream 的三发'); const lab: any[] = [], val: any[] = []; for (let r = 0; r < NR; r++) { const x = CX(r / 3 | 0), y = RY(r % 3); lab.push(T(x - 94, y, (window as any).__EN ? 20 : 24, '#b8b4e8', LAB[r % 3])); val.push(T(x + 38, y, 28, '#ffffff')); } const go = T(550, 868, 36, '#3a1a10', '设计好了，放！');
    tx.setText('设计你的三发烟花').setFontSize(44).setY(70); const how = T(960, 158, 28, '#cfd4ff', bt.coarse ? '点 ◀ ▶ 换样子，满意了就点「设计好了，放！」' : '↑↓ 换一行 · ←→ 换样子 · 空格 放烟花 · 也可以直接用鼠标点');
    const lvl = (p: any) => Math.round((p.h - .3) * 10), change = (r: number, d: number) => { const p = plan[r / 3 | 0], f = r % 3; if (f === 0) p.shape = (p.shape + d + SHAPES.length) % SHAPES.length; else if (f === 1) p.col = (p.col + d + COLS.length) % COLS.length; else p.h = .3 + ((lvl(p) + d + 6) % 6) / 10; BT().AU.sfx('blip', 900); };
    const drawD = () => { gg.clear(); gg.fillStyle(0x0c0e34, .6).fillRoundedRect(1130, 256, 700, 530, 24);
      plan.forEach((p, i) => { const x = CX(i), on = (row / 3 | 0) === i && row < NR; gg.fillStyle(on ? 0x2c2c6c : 0x181a48, 1).fillRoundedRect(x - 150, 256, 300, 530, 24); gg.lineStyle(on ? 5 : 2, on ? 0xffd47a : 0x4a4a90, 1).strokeRoundedRect(x - 150, 256, 300, 530, 24); this.preview(gg, x, 418, p, .8);
        for (let f = 0; f < 3; f++) { const r = i * 3 + f, y = RY(f), hot = r === row; gg.fillStyle(hot ? 0xffd47a : 0x26285e, hot ? .28 : .8).fillRoundedRect(x - 136, y - 30, 272, 60, 14); if (hot) gg.lineStyle(4, 0xffd47a, 1).strokeRoundedRect(x - 136, y - 30, 272, 60, 14); const a = hot ? 0xffe39a : 0x8a88d0; gg.fillStyle(a, 1).fillTriangle(x - 36, y - 12, x - 36, y + 12, x - 54, y).fillTriangle(x + 112, y - 12, x + 112, y + 12, x + 130, y); if (f === 1) { gg.fillStyle(COLS[p.col], 1).fillCircle(x - 10, y, 11); } val[r].setText([SHAPES[p.shape], CNAME[p.col], HN[lvl(p)]][f]).setX(x + (f === 1 ? 52 : 38)).setColor(hot ? '#ffe9b8' : '#ffffff'); if (val[r].width > 112) val[r].setScale(112 / val[r].width); else val[r].setScale(1); } });
      dreamPlan.forEach((p, i) => this.preview(gg, 1250 + i * 230, 500, p, .8)); const hot = row === NR; gg.fillStyle(hot ? 0xffe07a : 0xffc860, 1).fillRoundedRect(550 - 190, 868 - 44, 380, 88, 44); if (hot) gg.lineStyle(6, 0xffffff, .9).strokeRoundedRect(550 - 190, 868 - 44, 380, 88, 44); };
    let fin = false; const tap = (p: any) => { if (bt.paused && bt.paused()) return; if (Math.abs(p.x - 550) < 210 && Math.abs(p.y - 868) < 60) { fin = true; return; } for (let r = 0; r < NR; r++) { const x = CX(r / 3 | 0), y = RY(r % 3); if (Math.abs(p.x - x) < 150 && Math.abs(p.y - y) < 36) { row = r; change(r, p.x < x - 20 ? -1 : 1); return; } } }; this.input.on('pointerdown', tap);
    drawD(); this.fwDesign = true; this.fwSkip = false;
    await new Promise<void>(res => { const ev = this.time.addEvent({ delay: 30, loop: true, callback: () => {
      const L = JD(k.LEFT) || JD(k.A) || this.edge('left'), R = JD(k.RIGHT) || JD(k.D) || this.edge('right'), U = JD(k.UP) || JD(k.W) || this.edge('up'), D = JD(k.DOWN) || JD(k.S) || this.edge('down'), J = JD(k.J) || this.edge('shoot');
      if (U) row = (row + NR) % (NR + 1); if (D) row = (row + 1) % (NR + 1); if (row < NR) { if (L) change(row, -1); if (R || J) change(row, 1); }
      drawD(); if (JD(k.SPACE) || this.edge('jump') || fin || this.fwSkip) { this.fwDesign = false; ev.remove(); res(); } } }); });
    this.input.off('pointerdown', tap); [...lab, ...val, go, how].forEach(o => o.destroy()); c.list.filter((o: any) => o.type === 'Text' && o !== tx).forEach((o: any) => o.destroy()); tx.setFontSize(32).setY(60);
    if (!bt.alive(tok)) return;
    bt.G.fireworks = [...plan, ...dreamPlan]; bt.save(); TLF({ jump: null, shoot: '点火' });
    // performance: shells rise on a beat; press J when yours reach their height; Dream's go off by themselves
    const shells = [...plan.map((p, i) => ({ ...p, beat: 2 + i * 4 })), ...dreamPlan.map((p, i) => ({ ...p, beat: 2 + i * 4 }))];
    const spb = .6; let t = -1, good = 0, sync = 0; tx.setText('烟花秀 · 左边是你设计的，右边是 Dream 的');
    await new Promise<void>(res => { const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => {
      t += Math.min(.05, this.game.loop.delta / 1000); gg.clear(); 
      for (const s of shells) { const st = s.beat * spb; if (t < st || (s as any).boom) continue; const u = (t - st) / (spb * 2); const x = s.side ? 1400 + (s.beat % 3) * 80 : 520 - (s.beat % 3) * 80; const y = 980 - u * 900; const ty = 980 - s.h * 900; (s as any).y = y; gg.lineStyle(2, 0xffffff, .4).lineBetween(x - 60, ty, x + 60, ty); gg.fillStyle(0xffe0a0, .25).fillCircle(x, y, 18).fillStyle(0xfff6dc, 1).fillCircle(x, y, 6); if (Math.random() < .8) { const q = this.add.image(x + (Math.random() - .5) * 8, y + 10, 'fxEmber').setTint(0xffc070).setBlendMode('ADD').setScale(.5); show.add(q); this.tweens.add({ targets: q, y: y + 60 + Math.random() * 40, alpha: 0, scale: .1, duration: 600, onComplete: () => q.destroy() }); }
        const fire = () => { (s as any).boom = t; const ok = Math.abs(y - ty) < 70; if (s.side === 0 && ok) good++; shell(this, show, x, y, this.shapePts(s.shape, 40), COLS[s.col], ok ? 1 : .6); BT().AU.sfx('fw', ok ? 1 : .6); const pair = shells.find(o => o !== s && o.beat === s.beat && (o as any).boom && Math.abs((o as any).boom - t) < .25); if (pair) { sync++; tx.setText('同步引爆！×' + sync); BT().AU.sfx('perfect', .6); } };
        if (s.side === 1 && y <= ty) fire(); else if (s.side === 0 && y <= ty) fire(); else if (y < 60) fire(); }
      if (t > (2 + 12) * spb + 3) { ev.remove(); res(); } } }); });
    TLF({ jump: null, shoot: null, act: '互动' }); c.destroy(); under.forEach(o => o.active && o.setVisible(true)); if (!bt.alive(tok)) return; if (bt.hall) { bt.hall.end({ note: '同步引爆 ' + sync + ' 次' }); return; } bt.addMem('firework'); bt.bond(good + sync >= 4 ? 4 : 2);
    bt.AU.sfx('fw', 1); bt.AU.sfx('cheer', 1); await bt.cg('fireworks', '最后一发，是一颗金色的心。'); if (!bt.alive(tok)) return;
    await bt.say(['|最后一发是大叔自己放的。一颗巨大的金色心形，在钟楼上方慢慢散开。', 'yao|……今天是我来曼城以后，最开心的一天。', 'me|才过了半个晚上。', 'yao|那也算。', 'yao|要是时间能停在这一刻就好了。']); if (!bt.alive(tok)) return;
    { const c = await bt.choose(['别乱许愿。圣诞节许的愿会成真的。', '……我也是。', '时间停了，你的飞机怎么办？']); if (!bt.alive(tok)) return; bt.G.cho = bt.G.cho || {}; bt.G.cho.wish = c; bt.save();
      await bt.say([['yao|切，迷信。', 'yao|……嗯。', 'yao|……你真的很会破坏气氛。'][c]]); if (!bt.alive(tok)) return; }
    this.stopped = true; bt.AU.cut(); bt.AU.amb && bt.AU.amb(null); bt.AU.sfx('toll', .8); this.cameras.main.shake(400, .006);
    this.bulbs.forEach((l, i) => this.time.delayedCall(i * 25, () => l.setAlpha(.05)));
    await bt.say(['|——咚。', '|市政厅的钟敲了一下，然后停住了。指针停在一个不是任何整点的位置。', '|广场上的灯，一串一串地暗了下去。', 'yao|……钟停了。你听，连风声都没有了。']); if (!bt.alive(tok)) return;
    await bt.cg('clockstop', '时间停住了。雪从四面八方压过来，雪里有几十双冷光的眼睛。', 5); if (!bt.alive(tok)) return;
    { const n = (this as any).night; if (n) { n.lights.forEach((l: any) => n.off(l)); n.setWeather('blizzard'); } }
    bt.addClue('wish'); bt.AU.sfx('rumble', .8); bt.AU.wind(.3); bt.AU.amb && bt.AU.amb('storm', .4); this.cameras.main.shake(1200, .015); this.cameras.main.flash(600, 230, 240, 255);
    await bt.say(['|下一秒，暴雪从城市的每一个方向压过来。雪里有几十双发着冷光的眼睛。', 'yao|雪魇……刚才那些人、那些灯、那锅汤、那场音乐会……', 'me|我们去把时间拿回来。', 'yao|……嗯。Piccadilly 方向还有一列货运列车在等信号。这次，换我们守护它们了。']); if (!bt.alive(tok)) return;
    await bt.fade(1, .8, '#f4f8ff'); bt.nextCh(5);
  }
  preview(g: Phaser.GameObjects.Graphics, x: number, y: number, p: any, s: number) { const col = COLS[p.col]; const pts = this.shapePts(p.shape, 26); for (const [dx, dy] of pts) g.fillStyle(col, 1).fillCircle(x + dx * 90 * s, y - (p.h - .5) * 200 * s + dy * 90 * s, 5 * s); }
  shapePts(shape: number, n: number): [number, number][] {
    const out: [number, number][] = [];
    if (SHAPES[shape] === '雪花') { for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2; for (let r = .15; r <= .6; r += .15) out.push([Math.cos(an) * r, Math.sin(an) * r]); for (const s2 of [-1, 1]) out.push([Math.cos(an) * .4 + Math.cos(an + s2 * .9) * .15, Math.sin(an) * .4 + Math.sin(an + s2 * .9) * .15]); } return out; }
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; let r = 1, x = Math.cos(a), y = Math.sin(a);
      if (SHAPES[shape] === '心') { x = 16 * Math.sin(a) ** 3 / 16; y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; }
      if (SHAPES[shape] === '星') { r = i % 2 ? .45 : 1; x *= r; y *= r; }
      if (SHAPES[shape] === '环') { x *= 1; y *= .35; }
      if (SHAPES[shape] === '柳') { y = Math.abs(y) * 1.2 + .2; }
      out.push([x, y]); }
    return out;
  }
  // the roofs of Albert Square under the show, windows lit, snow on the ledges
  skyline(g: Phaser.GameObjects.Graphics) { let q = 77; const R = () => (q = (q * 9301 + 49297) % 233280) / 233280; for (const [base, col, hi] of [[1000, 0x1c1a50, 240], [1080, 0x0e0e30, 190]]) for (let x = -20; x < 1920;) { const w = 80 + R() * 120, h = hi * (.5 + R() * .7); g.fillStyle(col, 1).fillRect(x, base - h, w, h + 90); if (R() < .4) g.fillTriangle(x - 6, base - h, x + w / 2, base - h - 60, x + w + 6, base - h); else g.fillStyle(0xdfe8ff, .55).fillRect(x, base - h - 5, w, 6); for (let yy = base - h + 20; yy < base - 12; yy += 30) for (let xx = x + 12; xx < x + w - 16; xx += 24) if (R() < .45) g.fillStyle(R() < .8 ? 0xffd48a : 0xffa870, .85).fillRect(xx, yy, 10, 15); x += w + 3; }
    g.fillStyle(0x15143e, 1).fillRect(905, 640, 110, 440).fillTriangle(895, 642, 960, 470, 1025, 642); g.fillStyle(0xffe9b0, 1).fillCircle(960, 720, 36); g.lineStyle(4, 0x2a2040, 1).lineBetween(960, 720, 960, 694).lineBetween(960, 720, 978, 728); g.fillStyle(0xeaf0ff, 1).fillRect(0, 1058, 1920, 22); }
}
