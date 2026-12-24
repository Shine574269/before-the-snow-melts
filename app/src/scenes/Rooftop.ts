// CHAPTER 02 — 屋顶狂奔 · free-route rooftop parkour ahead of an adaptive blizzard.
// Wall jumps, slides, hook swings, air dash, landing boosts and momentum; Dream melts frozen ledges.
import Phaser from 'phaser';
import { makeTownTextures } from '../townArt';
import { Night } from '../night';
import { DuoHud, reaction, ruleCard } from '../core';
import { vfx } from '../vfx';

const BT = () => (window as any).BT;
const H = 1080, LEN = 15000, G = 2300;
type Plat = { x: number; y: number; w: number; t: 'tile' | 'metal' | 'glass' | 'ice'; load?: number; broken?: boolean; life?: number };
type Wall = { x: number; y: number; h: number };
type Hook = { x: number; y: number; sturdy: boolean; broken?: boolean; hold?: number };

export class Rooftop extends Phaser.Scene {
  constructor() { super('Rooftop'); }
  tok = 0; duo: any; shards: { x: number; y: number; got: boolean }[] = []; shardN = 0; stuckT = 0; plats: Plat[] = []; walls: Wall[] = []; hooks: Hook[] = []; pipes: { x: number; y: number }[] = []; slidOk = false; winds: { x0: number; x1: number; f: number }[] = []; iceWalls: { x: number; y: number; melted: boolean }[] = []; cps = [300, 2260, 3400, 4950, 5700, 7700, 9650, 10600, 11600, 12950, 13950]; fails = 0; failCp = -1; assist = 0; dj = 1;
  p: any; d: any; keys: any; g!: Phaser.GameObjects.Graphics; st!: Phaser.GameObjects.Graphics; bw = -900; mom = 1; combo = 0; busy = true; air = 0; dash = 1; rope: Hook | null = null; ang = 0; angV = 0; ropeL = 0; landBuf = 0; perfectN = 0; prevHeld: Record<string, boolean> = {}; hud: any = {}; attic = false; rescueDone = false; dreamHang = false; cp = 0; ended = false; tips = new Set<string>(); avgV = 0;

  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: '跳', shoot: '钩索', dash: '滑铲', act: null, throw: '冰桥', finisher: null, tactic: null, swap: null, swappos: null }); this.tok = bt.tok(); makeTownTextures(this);
    Object.assign(this, { fails: 0, failCp: -1, assist: 0, bw: -900, mom: 1, combo: 0, busy: true, rope: null, perfectN: 0, attic: false, rescueDone: false, dreamHang: false, cp: 0, ended: false, plats: [], walls: [], hooks: [], pipes: [], winds: [], iceWalls: [] }); this.tips.clear();
    this.build();
    this.cameras.main.setBounds(0, -400, LEN, H + 400);
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-50); sky.fillGradientStyle(0x2a2a8a, 0x2a2a8a, 0xc87ab8, 0xc87ab8, 1).fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 120; i++) sky.fillStyle(0xffffff, Math.random()).fillCircle(Math.random() * 1920, Math.random() * 600, Math.random() * 2 + .5);
    const far = this.add.graphics().setScrollFactor(.25, .2).setDepth(-40); for (let x = 0; x < LEN * .3 + 2000; x += 140) { const h = 200 + (x * 37 % 260); far.fillStyle(0x4a3a8a, 1).fillRect(x, 860 - h, 120, h + 300); for (let wy = 860 - h + 20; wy < 860; wy += 46) for (let wx = x + 14; wx < x + 110; wx += 34) if ((wx * wy) % 7 < 4) far.fillStyle([0xffd87a, 0xff9ab8, 0x8ad8ff][(wx + wy) % 3], .9).fillRect(wx, wy, 14, 20); }
    this.st = this.add.graphics().setDepth(0); this.drawStatic();
    if (this.textures.exists('kIcicle')) this.plats.forEach((q, i) => { if (q.life === undefined && q.t !== 'glass' && i % 2 === 0) { for (const ex of [q.x + 14, q.x + q.w - 70]) this.add.image(ex, q.y + 26, i % 4 ? 'kIcicle' : 'kIcicle2').setOrigin(0, 0).setDepth(1).setScale(.8).setAlpha(.9); } }); this.g = this.add.graphics().setDepth(10);
    this.p = { x: 300, y: 700, vx: 0, vy: 0, g: false, face: 1, slide: 0, wall: 0, spr: this.add.image(0, 0, bt.G.gender === 'f' ? 'tMeF' : 'tMe').setOrigin(.5, .95).setDepth(20) };
    this.d = { x: 520, y: 700, spr: this.add.image(0, 0, 'tDream').setOrigin(.5, .95).setDepth(19) };
    this.cameras.main.startFollow(this.p.spr, true, .12, .08, -300, 120);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,K,L,E,J,Q,SHIFT', false);
    const sty = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#1a1030', strokeThickness: 6 });
    this.hud.t = this.add.text(40, 40, '', sty(28)).setScrollFactor(0).setDepth(100); this.hud.pop = this.add.text(960, 260, '', { ...sty(56, '#ffe7b0'), fontStyle: '700' }).setOrigin(.5).setScrollFactor(0).setDepth(100).setAlpha(0); this.hud.g = this.add.graphics().setScrollFactor(0).setDepth(99);
    { const n = new Night(this, 'snow'); n.rt.fillColor = 0x8a8ad0; for (const q of this.plats) for (let x = q.x + 60; x < q.x + q.w - 40; x += 240) n.add(x, q.y + 110, 120, 0xffc070, .3); for (const h of this.hooks) n.add(h.x, h.y, 140, 0xffd47a, .6); }
    this.duo = new DuoHud(this, '冰桥', '托举 · 融冰', 2.4, 3.2); this.shards = [[1200, 520], [3650, 300], [6250, 400], [10150, 560], [14200, 380]].map(([x, y]) => ({ x, y, got: false })); this.shardN = 0; this.stuckT = 0;
    bt.AU.play('run', 1); bt.AU.wind(.35); this.intro();
  }
  build() {
    const P = (x: number, y: number, w: number, t: Plat['t'] = 'tile') => this.plats.push({ x, y, w, t });
    // A · teach: jump, slide under signs, then a first gap that needs Dream's lift (double jump)
    P(0, 860, 1200); P(1350, 860, 700); this.pipes.push({ x: 1700, y: 860 }); P(2200, 820, 600, 'metal'); P(3350, 860, 700); this.pipes.push({ x: 3750, y: 860 });
    // B · step-ups too high for one jump (Dream lift), mixed with slides
    P(4350, 620, 300); P(4900, 620, 450, 'metal'); this.pipes.push({ x: 5150, y: 620 }); P(5650, 700, 500); P(6450, 460, 300, 'tile'); P(7000, 760, 400); this.pipes.push({ x: 7250, y: 760 });
    // C · hooks over the high route, wind and signs on the low route
    P(7650, 860, 300); this.hooks.push({ x: 8150, y: 300, sturdy: true }); this.hooks.push({ x: 8800, y: 260, sturdy: true }); P(9200, 480, 500, 'glass'); // high
    P(7950, 980, 1400, 'tile'); this.pipes.push({ x: 8400, y: 980 }); this.pipes.push({ x: 8900, y: 980 }); // low (slow, signs)
    this.winds.push({ x0: 8000, x1: 9400, f: -340 }); P(9600, 860, 900); this.pipes.push({ x: 9950, y: 860 }); this.iceWalls.push({ x: 10300, y: 860, melted: false });
    // attic at 10700; D · finale chase: wider gaps, a lift, a hook or a lift over the last gap, Dream rescue
    P(10500, 860, 700); P(11550, 720, 350, 'metal'); P(12200, 520, 300); P(12900, 700, 300, 'glass');
    this.hooks.push({ x: 13550, y: 330, sturdy: true }); P(13900, 860, 1100); this.pipes.push({ x: 14250, y: 860 });
  }
  drawStatic() {
    const g = this.st; g.clear();
    for (const p of this.plats) { const col = { tile: 0xb8483a, metal: 0x6a7aa8, glass: 0x8ad8ff, ice: 0xbfe8ff }[p.t];
      if (p.life !== undefined) { if (!(p as any).spr) { if (this.textures.exists('kIceHalf')) { (p as any).spr = this.add.tileSprite(p.x, p.y - 4, p.w, 36, 'kIceHalf').setOrigin(0, 0).setDepth(6).setTileScale(.52); } else g.fillStyle(0xbfe8ff, .85).fillRoundedRect(p.x, p.y, p.w, 26, 10); } for (let x = p.x + 20; x < p.x + p.w; x += 60) g.fillStyle(0xe8f8ff, .9).fillTriangle(x - 10, p.y + 26, x + 10, p.y + 26, x, p.y + 60); continue; }
      g.fillStyle(0x3a2a4a, 1).fillRect(p.x + 10, p.y + 30, p.w - 20, H - p.y + 300); for (let wy = p.y + 80; wy < H + 200; wy += 90) for (let wx = p.x + 40; wx < p.x + p.w - 60; wx += 120) g.fillStyle(0xffd87a, .85).fillRoundedRect(wx, wy, 50, 60, 8);
      g.fillStyle(col, p.t === 'glass' ? .8 : 1).fillRect(p.x, p.y, p.w, 34); if (p.t === 'tile') for (let x = p.x; x < p.x + p.w; x += 30) g.fillStyle(0x9a3a2e, 1).fillRect(x, p.y + 18, 26, 6);
      g.fillStyle(0xffffff, 1).fillRoundedRect(p.x - 6, p.y - 12, p.w + 12, 18, 9); for (let x = p.x + 10; x < p.x + p.w; x += 26) g.fillStyle([0xff4a5a, 0xffd23a, 0x3ac8ff, 0x9aff7a][(x / 26 | 0) % 4], 1).fillCircle(x, p.y + 40 + Math.sin(x * .05) * 4, 5); }
    for (const w of this.walls) { g.fillStyle(0x8a3a2e, 1).fillRect(w.x - 40, w.y, 80, w.h); for (let y = w.y; y < w.y + w.h; y += 24) g.fillStyle(0x6a2a22, 1).fillRect(w.x - 40, y, 80, 3); g.fillStyle(0xffffff, 1).fillRoundedRect(w.x - 46, w.y - 10, 92, 16, 8); }
    for (const p of this.pipes) { g.fillStyle(0x2a3048, 1).fillRect(p.x - 34, p.y - 1400, 8, 1160).fillRect(p.x + 26, p.y - 1400, 8, 1160); g.fillStyle(0x3a2a5a, 1).fillRoundedRect(p.x - 70, p.y - 250, 140, 160, 16); g.lineStyle(5, 0xff6a9a, 1).strokeRoundedRect(p.x - 62, p.y - 242, 124, 144, 12); g.fillStyle(0xffd23a, 1).fillTriangle(p.x - 26, p.y - 150, p.x + 26, p.y - 150, p.x, p.y - 118); g.fillStyle(0x9aff7a, 1).fillRect(p.x - 30, p.y - 210, 60, 12).fillRect(p.x - 6, p.y - 230, 12, 52); g.fillStyle(0xffd23a, .9); for (let i = -2; i <= 2; i++) g.fillCircle(p.x + i * 24, p.y - 84, 4); }
    for (const w of this.winds) for (let x = w.x0; x < w.x1; x += 160) g.lineStyle(3, 0xffffff, .25).lineBetween(x, 300 + (x % 300), x - 80, 300 + (x % 300));
  }
  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 02', '屋顶狂奔', 'Run Through the Night', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|你们翻上了市集背后的屋顶。身后，一堵白色的暴风雪墙正吞掉一条又一条街。', 'yao|老板没追上来……但那个追上来了！', 'yao|跑！跑得越漂亮，它追得越紧——跑得磕磕绊绊，它也不会放过我们！', '|你伸手扶住屋檐，指尖碰到的雪一下子凝成了冰。', '|Dream 拉住你的手——她的手心烫得吓人。', 'yao|……你的手好冰。我的怎么这么烫？', 'me|先别管了。冰和火——也许正好够用。']); if (!bt.alive(tok)) return;
    await ruleCard('roof', ['你的冰能在脚下造路，Dream 的火能融冰、能把你托上高处。', '这一章会自动往前跑：你只管按 空格 跳，空中再按一次，Dream 会托你二段跳。看到低垂的招牌：跳不过去，在它前面按 ↓ 或 K 滑铲钻过去（空中按 K 是向前冲刺）。', '按 Q 在脚下凝出冰桥（冰上跑得更快），按住 J 用钩索荡过去——都是可选的捷径。冰墙 Dream 会自己烧开。', '冰桥 + 火焰 = 蒸汽：在冰桥上按 E，蒸汽会把你托得比平时更高。', '屋顶上藏着 5 块星星碎片，有的只有冰火一起用才够得着。']); if (!bt.alive(tok)) return;
    bt.hint('自动往前跑 · <kbd>空格</kbd> 跳（空中再按 = 二段跳）· <kbd>↓</kbd>/<kbd>K</kbd> 滑铲钻招牌（空中 K = 冲刺）· <kbd>→</kbd> 加速 <kbd>←</kbd> 减速 · 可选：按住 <kbd>J</kbd> 钩索 · <kbd>Q</kbd> 冰桥', 12); bt.keyLegend && bt.keyLegend('自动奔跑 · <b>空格</b> 跳 / 二段跳 · <b>↓</b>/<b>K</b> 滑铲（空中冲刺）· <b>→</b> 加速 · <b>←</b> 减速 · <b>J</b> 钩索 · <b>Q</b> 冰桥');
    this.busy = false;
  }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  pop(t: string, c = '#ffe7b0') { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.15); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1100 }); }
  ground(x: number, y: number, prevY: number) { for (const p of this.plats) { if (p.broken) continue; if (x > p.x - 10 && x < p.x + p.w + 10 && prevY <= p.y + 2 && y >= p.y) return p; } for (const w of this.iceWalls) if (!w.melted && Math.abs(x - w.x) < 60 && y > w.y - 300 && y < w.y) return null; return null; }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .033);
    if (!bt.paused() && !this.busy && !bt.UI.active() && !this.attic) this.step(dt);
    this.render();
  }
  step(dt: number) {
    const p = this.p, k = this.keys, bt = BT(), JD = Phaser.Input.Keyboard.JustDown;
    const L = k.LEFT.isDown || k.A.isDown || bt.held('left'), R = k.RIGHT.isDown || k.D.isDown || bt.held('right'), D = k.DOWN.isDown || k.S.isDown || bt.held('down');
    // keys match the legend shown at the top: Space jump · K/Shift dash · hold J hook · Q ice bridge · E Dream
    const jump = JD(k.SPACE) || JD(k.UP) || JD(k.W) || this.edge('jump'), dashK = JD(k.K) || JD(k.SHIFT) || this.edge('dash'), hookHeld = k.J.isDown || bt.held('shoot');
    // auto-runner (Canabalt-style): always running right; → a little faster, ← brakes
    const ax = L ? .5 : R ? 1.15 : 1; p.face = 1;
    this.duoStep(dt, JD(k.Q) || JD(k.L) || this.edge('throw'), JD(k.E) || this.edge('act'));
    if (D) this.landBuf = .15; this.landBuf -= dt;
    // rope swing
    if (this.rope) { const h = this.rope; this.angV += (-G / this.ropeL) * Math.sin(this.ang) * dt + ax * 2.4 * dt; this.angV *= .998; this.ang += this.angV * dt; p.x = h.x + Math.sin(this.ang) * this.ropeL; p.y = h.y + Math.cos(this.ang) * this.ropeL;
      if (!h.sturdy) { h.hold = (h.hold || 0) + dt; if (h.hold > .55) { h.broken = true; this.rope = null; bt.AU.sfx('crumble'); this.pop('冰凌断了！', '#bfe8ff'); bt.bark('那个是冰做的——要选铁管！'); } }
      if (this.rope && (!hookHeld || jump)) { p.vx = Math.cos(this.ang) * this.angV * this.ropeL; p.vy = -Math.sin(this.ang) * this.angV * this.ropeL - (jump ? 400 : 0); this.rope = null; this.mom = Math.min(1.7, this.mom + .08); this.pop('摆荡！'); }
      if (this.rope) { this.after(dt); return; } }
    if (p.g && hookHeld && !this.rope && this.hooks.some(h => !h.broken && Math.hypot(h.x - p.x, h.y - p.y) < 520 && h.y < p.y - 100)) { p.vy = -700; p.g = false; p.y -= 4; }
    if (!p.g && hookHeld && !this.rope) { const h = this.hooks.filter(h => !h.broken && Math.hypot(h.x - p.x, h.y - p.y) < 520 && h.y < p.y).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (h) { this.rope = h; this.ropeL = Math.hypot(p.x - h.x, p.y - h.y); this.ang = Math.atan2(p.x - h.x, p.y - h.y); this.angV = p.vx / this.ropeL; bt.AU.sfx('shoot', .5); } }
    const plat = p.g ? this.plats.find(q => !q.broken && p.x > q.x - 10 && p.x < q.x + q.w + 10 && Math.abs(p.y - q.y) < 3) : null;
    const fric = plat?.t === 'metal' ? .25 : plat?.t === 'ice' ? .1 : 1;
    const maxV = 560 * this.mom; const wind = this.winds.find(w => p.x > w.x0 && p.x < w.x1);
    if (p.slide > 0) { p.slide -= dt; p.vx *= (1 - .3 * dt); }
    else if (p.g) p.vx += (ax * maxV - p.vx) * Math.min(1, dt * 8 * fric); else p.vx += (ax * maxV - p.vx) * Math.min(1, dt * 3);
    if (wind) p.vx += wind.f * dt * (p.y < 700 ? 1.4 : .5);
    if (p.g && D && p.slide <= 0) { p.slide = .55; p.vx *= 1.12; bt.AU.sfx('dash', .4); }
    // walls
    p.wall = 0; for (const w of this.walls) if (Math.abs(p.x - w.x) < 52 && p.y > w.y && p.y - 60 < w.y + w.h) { if (p.y > w.y + 8) { p.wall = p.x < w.x ? 1 : -1; p.x = w.x - p.wall * 52; if (p.vx * p.wall > 0) p.vx = 0; } }
    if (jump) { if (p.g) { p.vy = -900; p.g = false; bt.AU.sfx('jump'); } else if (this.dj > 0) { this.dj = 0; p.vy = -900; this.dash = 1; reaction(this, p.x, p.y - 40, 'Dream 托举', '#ffb060', 30); bt.AU.sfx('dash', .5); } }
    if (!p.g && dashK && this.dash > 0) { this.dash = 0; p.vx = p.face * 1100; p.vy = Math.min(p.vy, -80); bt.AU.sfx('dash', .6); }
    else if (p.g && dashK && p.slide <= 0) { p.slide = .55; p.vx = Math.max(p.vx, 640); bt.AU.sfx('dash', .5); }
    if (!p.g && p.wall && p.vy > 0) p.vy = Math.min(p.vy, 260);
    p.vy += G * dt; const prevY = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    const land = p.vy >= 0 ? this.ground(p.x, p.y, prevY) : null;
    if (land) { if (!p.g) { if (this.landBuf > 0 && p.vy > 400) { this.mom = Math.min(1.7, this.mom + .1); this.combo++; this.perfectN++; this.pop('完美落地 ×' + this.combo); bt.AU.sfx('perfect', .4); } else if (p.vy > 1300) { this.mom = Math.max(1, this.mom - .15); this.combo = 0; } } p.y = land.y; p.vy = 0; p.g = true; this.dash = 1; this.dj = 1;
      if (land.t === 'glass') { land.load = (land.load || 0) + dt; if (land.load > .7) { land.broken = true; bt.AU.sfx('crash'); this.pop('玻璃天窗碎了！', '#8ad8ff'); this.drawStatic(); this.tip('glass', '玻璃顶不能久站！'); } } }
    else p.g = false;
    // ice wall blocks the way until Dream melts it
    for (const w of this.iceWalls) if (!w.melted && p.x > w.x - 380) { w.melted = true; bt.AU.sfx('boom', .5); this.cameras.main.flash(200, 255, 170, 90); reaction(this, w.x, w.y - 200, '融化', '#ffb060'); bt.bark('冰墙交给我——'); }
    for (const w of this.iceWalls) if (!w.melted) { if (p.x > w.x - 60 && p.x < w.x + 20 && p.y > w.y - 320) { p.x = w.x - 60; p.vx = 0; } if (Math.abs(p.x - w.x) < 160) { this.stuckT += dt; if (this.stuckT > 1.5) { this.stuckT = -6; bt.bark('冰墙！按 E——我来烧开它！'); } } }
    // pipes need a slide
    for (const q of this.pipes) if (Math.abs(p.x - q.x) < 64 && p.y > q.y - 1300 && p.y <= q.y + 2 && p.slide <= 0) { p.x = q.x - 66; p.vx = -260; this.mom = Math.max(1, this.mom - .15); this.combo = 0; bt.AU.sfx('hit', .4); this.cameras.main.shake(120, .004); this.pop('撞到招牌了！按 ↓ 或 K 滑铲', '#ff9a8a'); this.tip('pipe' + q.x, '招牌太高跳不过去——在它前面按 ↓ 或 K 滑铲，从下面钻过去！'); }
    if (p.slide > 0 && this.pipes.some(q => Math.abs(p.x - q.x) < 40 && Math.abs(p.y - q.y) < 4) && !this.slidOk) { this.slidOk = true; this.pop('滑铲通过！', '#9aff7a'); this.mom = Math.min(1.7, this.mom + .08); this.time.delayedCall(500, () => this.slidOk = false); }
    this.after(dt);
  }
  // 冰: a bridge under/ahead of your feet · 火: Dream lifts you, melts ice walls, turns your bridge to steam
  duoStep(dt: number, ice: boolean, fire: boolean) {
    const p = this.p, bt = BT(), duo = this.duo; let redraw = false;
    for (const q of this.plats) if (q.life !== undefined && !q.broken) { q.life -= dt; if (q.life <= 0) { q.broken = true; redraw = true; const sp = (q as any).spr; if (sp) { vfx(this, 'spark', sp.x + q.w / 2, q.y, 1, 30); sp.destroy(); } } }
    if (redraw) { this.plats = this.plats.filter(q => !(q.life !== undefined && q.broken)); this.drawStatic(); }
    if (ice) { if (!duo.ready(duo.ice)) this.pop('冰还没凝好……', '#8aa0c8'); else {
      const y = p.g ? p.y : p.y + 24, w = 440, x0 = p.face > 0 ? p.x - 60 : p.x - w + 60; this.plats.push({ x: x0, y, w, t: 'ice', life: 3.2 }); duo.use(duo.ice); this.drawStatic(); bt.AU.sfx('block', .5); reaction(this, p.x, p.y - 140, '冰桥', '#bfe8ff', 38);
      if (this.dreamHang && !this.rescueDone && Math.abs(p.x - 13350) < 600) { this.rescueDone = true; this.dreamHang = false; bt.bond(5); this.pop('冰桥接住了她！', '#9affb0'); bt.say(['yao|……你在我脚下变出了一座桥？！', 'me|钩索太慢了。', 'yao|……下次能不能先说一声。吓死我了。']); }
      this.tip('icefirst', '冰面滑，但是快——别在上面急刹。'); } }
    if (fire) { if (!duo.ready(duo.fire)) { this.pop('Dream：等我缓一下！', '#c8a080'); return; }
      const wall = this.iceWalls.find(w => !w.melted && Math.abs(w.x - p.x) < 520); const d = this.d; const near = Math.hypot(d.x - p.x, d.y - p.y) < 650;
      if (wall) { wall.melted = true; duo.use(duo.fire, .6); bt.AU.sfx('boom', .5); this.cameras.main.flash(200, 255, 170, 90); reaction(this, wall.x, wall.y - 200, '融化', '#ffb060'); bt.bark('冰墙交给我——'); return; }
      if (!near) { this.pop('Dream 离你太远了', '#c8a080'); return; }
      const bridge = this.plats.find(q => q.life !== undefined && !q.broken && p.x > q.x - 40 && p.x < q.x + q.w + 40 && Math.abs(p.y - q.y) < 200);
      if (bridge) { bridge.broken = true; (bridge as any).spr?.destroy(); this.plats = this.plats.filter(q => q !== bridge); this.drawStatic(); p.vy = -1500; p.g = false; this.dash = 1; reaction(this, p.x, p.y - 60, '蒸汽升腾', '#e8f0ff', 48); bt.AU.sfx('boom', .4); this.tip('steam', '冰 + 火 = 蒸汽！你看，比我自己托你飞得高多了。'); }
      else { p.vy = Math.min(p.vy, -1250); p.g = false; this.dash = 1; reaction(this, p.x, p.y - 60, '火焰托举', '#ffb060', 40); bt.AU.sfx('dash', .6); }
      duo.use(duo.fire); this.mom = Math.min(1.7, this.mom + .04); }
  }
  tip(id: string, s: string) { if (this.tips.has(id)) return; this.tips.add(id); BT().bark(s); }
  after(dt: number) {
    const p = this.p, bt = BT();
    this.mom = Math.max(1, this.mom - dt * .04); this.avgV = this.avgV * .98 + Math.abs(p.vx) * .02; this.duo.update(dt);
    { const plat = p.g ? this.plats.find(q => q.life !== undefined && !q.broken && p.x > q.x && p.x < q.x + q.w && Math.abs(p.y - q.y) < 3) : null; if (plat && Math.abs(p.vx) > 200) this.mom = Math.min(1.7, this.mom + dt * .25); }
    for (const s of this.shards) if (!s.got && Math.hypot(s.x - p.x, s.y - (p.y - 60)) < 80) { s.got = true; this.shardN++; bt.coins(10); bt.AU.sfx('pickup', .7); this.pop('星星碎片 ' + this.shardN + ' / 5', '#ffe7b0'); if (this.shardN >= 5) { bt.addAch('roofshard'); bt.bark('五块全齐了！你是怎么想到那么用冰和火的……'); } }
    // adaptive blizzard: pressure scales with how well you are doing, but always keeps up
    const gap = p.x - this.bw; const sp = 300 + this.avgV * .35 + (gap > 1600 ? 260 : gap < 500 ? -120 : 0);
    if (!this.attic) this.bw += sp * dt * ((BT().G.cho || {}).attic === 2 ? .8 : 1) * (1 - this.assist);
    if (gap < 40) this.caught();
    if (p.y > H + 300) this.fall();
    // checkpoints & events
    for (let i = this.cps.length - 1; i >= 0; i--) if (p.x > this.cps[i] && this.cp < i) { this.cp = i; bt.AU.note && bt.AU.note('bell', 76, .05); }
    if (p.x > 2450) this.tip('dj1', '前面这道缝太宽：起跳后在空中再按一次 空格，让 Dream 托你一把！');
    if (p.x > 4000) this.tip('dj2', '台阶太高，一次跳不上去——跳起来后再按一次 空格（Dream 托举）。');
    if (p.x > 10700 && !this.tips.has('attic')) { this.tips.add('attic'); this.atticScene(); }
    if (p.x > 12750 && !this.rescueDone && !this.dreamHang) { this.dreamHang = true; bt.AU.sfx('crash'); bt.bark('啊——！我滑下去了！挂在檐沟上……钩索！选结实的那个！'); }
    if (this.dreamHang && !this.rescueDone && this.rope && this.rope.sturdy && this.rope.x > 13000) { this.rescueDone = true; this.dreamHang = false; bt.bond(4); this.pop('抓住了！', '#9affb0'); bt.say(['yao|……你荡过来的时候，我真以为你要把我撞下去。', 'me|那你还抓那么紧。', 'yao|废话！……谢了。']); }
    if (this.dreamHang && !this.rescueDone && p.x > 13450) { this.rescueDone = true; this.dreamHang = false; bt.bond(2); this.pop('拉上来了！', '#9affb0'); bt.bark('……谢了。下次能不能早点伸手！'); }
    if (p.x > 14600 && !this.ended) this.finish();
    // Dream runs ahead of you
    const d = this.d; if (this.dreamHang) { d.x = 13350; d.y = 820; } else { const tx = p.x + 220; d.x += (tx - d.x) * Math.min(1, dt * 2.5); const q = this.plats.find(q => d.x > q.x && d.x < q.x + q.w && !q.broken); d.y += ((q ? q.y : p.y) - d.y) * Math.min(1, dt * 6); }
  }
  async caught() { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.AU.sfx('crash'); this.cameras.main.flash(400, 255, 255, 255); await bt.fade(1, .3); if (!bt.alive(tok)) return; this.respawn(); await bt.fade(0, .3); bt.bark(bt.failLine()); await this.afterFail(); }
  async fall() { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.AU.sfx('hurt'); await bt.fade(1, .3); if (!bt.alive(tok)) return; this.respawn(); await bt.fade(0, .3); bt.bark('不是吧，这都能掉下去？'); await this.afterFail(); }
  // nobody should be stuck on a roof: the storm slows down after each fail here, and after three Dream offers to carry you past
  async afterFail() { const bt = BT(), tok = this.tok; if (this.failCp !== this.cp) { this.failCp = this.cp; this.fails = 0; } this.fails++; this.assist = Math.min(.45, this.fails * .12);
    if (this.fails >= 3) { const last = this.cp >= this.cps.length - 1; const c = await bt.choose(['再试一次', last ? '让 Dream 拉我跑完最后一段' : '让 Dream 拉我跳过这一段']); if (!bt.alive(tok)) return;
      if (c === 1) { this.fails = 0; this.assist = 0; if (last) { Object.assign(this.p, { x: 14560, y: 860, vx: 0, vy: 0, g: true }); this.bw = 13000; } else { this.cp++; this.respawn(); } bt.bark('抓紧我的手——走！'); } }
    this.busy = false; }
  respawn() { const x = this.cps[this.cp]; const q = this.plats.find(q => x >= q.x && x <= q.x + q.w) || this.plats[0]; Object.assign(this.p, { x, y: q.y, vx: 0, vy: 0, g: true, slide: 0 }); this.rope = null; this.bw = x - 1200 - this.fails * 250; this.mom = 1; this.combo = 0; this.plats.forEach(q => { q.broken = false; q.load = 0; }); this.hooks.forEach(h => { h.broken = false; h.hold = 0; }); this.drawStatic(); }
  async atticScene() {
    BT().AU.sfx('creak');
    const bt = BT(), tok = this.tok; this.attic = true;
    await bt.say(['|一扇半开的天窗。你们钻进了一间堆满旧物的阁楼，暴风雪被关在了外面。', 'yao|……先喘口气。', '|角落里有个落满灰的八音盒，发条断了一半。', 'yao|我来上发条，你帮我按着节拍——它的齿轮卡住了。']); if (!bt.alive(tok)) return;
    // music box: one key, eight beats — the first lesson in keeping time together
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(200); const gg = this.add.graphics(); c.add([this.add.rectangle(0, 0, 1920, 1080, 0x2a1810, .92).setOrigin(0), gg]); const tx = this.add.text(960, 160, '光点碰到圆圈时按 空格 / J', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '36px', color: '#ffe7b0' }).setOrigin(.5); c.add(tx);
    let hits = 0; const beats = [1.2, 1.9, 2.6, 3.3, 3.65, 4.4, 5.1, 5.8]; let t = 0; const done: boolean[] = beats.map(() => false); const k = this.keys, JD = Phaser.Input.Keyboard.JustDown;
    await new Promise<void>(res => { const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => { t += .016; gg.clear(); gg.fillStyle(0x7a5038, 1).fillRoundedRect(760, 640, 400, 160, 20).fillStyle(0xc9903c, 1).fillRoundedRect(800, 560, 320, 90, 16); gg.lineStyle(6, 0xffe7b0, 1).strokeCircle(960, 420, 60);
      beats.forEach((b, i) => { if (done[i]) return; const d = b - t; if (d > 1.5 || d < -.3) return; gg.fillStyle(0xffd47a, 1).fillCircle(960 + d * 500, 420, 22); if (d < -.2) { done[i] = true; } });
      if (JD(k.SPACE) || JD(k.J) || this.edge('jump')) { const i = beats.findIndex((b, j) => !done[j] && Math.abs(b - t) < .15); if (i >= 0) { done[i] = true; hits++; const AU = bt.AU; if (AU.ok && AU.ok()) bt.INS.box(AU.c.currentTime + .01, bt.mf([79, 76, 72, 76, 79, 84, 79, 76][i]), .14); } }
      if (t > 6.6) { ev.remove(); res(); } } }); });
    c.destroy(); if (!bt.alive(tok)) return;
    await bt.say([hits >= 6 ? 'yao|……响了。是《平安夜》。' : 'yao|有点走调……不过它还是响了。', 'yao|今天是冬至吧。在我们那儿要吃饺子——「冬至不端饺子碗，冻掉耳朵没人管」。', 'yao|九月来了以后就没回过家。', '|阁楼角落有一本旧书，书签夹在一页插图上：两座摆钟挂在同一根木梁上。', 'yao|惠更斯，1665 年。挂在同一根梁上的两座钟，过一夜会自己对上节拍。耦合振子。', 'me|那一座钟自己走呢？', 'yao|有一点扰动就会越走越偏……最后停下来。', '|她把一只红手套塞给你。「借你的。到站再还。」']); if (!bt.alive(tok)) return;
    // only time for one thing before the storm catches up — and each one changes a later lock / fight
    await bt.say(['|窗外的风声越来越近。', 'yao|它快追上来了。走之前……只来得及再做一件事。']); if (!bt.alive(tok)) return;
    { const c2 = await bt.choose(['用手机把八音盒的旋律录下来', '把书上那页「两座钟」拍下来', '先把天窗钉牢，拖住风雪']); if (!bt.alive(tok)) return; bt.G.cho = bt.G.cho || {}; bt.G.cho.attic = c2; bt.save();
      await bt.say([['yao|录好了。……以后想家的时候可以听。', 'yao|拍它干嘛？……算了，你们学机器人的就爱存资料。', 'yao|钉牢了！这下它至少得绕一会儿。'][c2]]); if (!bt.alive(tok)) return; }
    bt.addClue('huygens'); bt.addMem('musicbox'); this.bw = this.p.x - ((bt.G.cho || {}).attic === 2 ? 2200 : 1300); this.attic = false; bt.bark('它又追上来了——走！');
  }
  async finish() {
    const bt = BT(), tok = this.tok; this.ended = true; this.busy = true; bt.addMem('bell'); bt.bond(2);
    await bt.cg('roof', 'Northern Quarter 的屋顶上，雪是横着飞的。整座城在脚下亮着。'); if (!bt.alive(tok)) return;
    await bt.say(['|最后一个屋顶的尽头挂着一串小铃铛。Dream 顺手摘了下来。', 'yao|完美落地 ' + this.perfectN + ' 次。……可以啊，有点东西。', 'yao|前面就是 Deansgate。下面停着一架雪橇——']); if (!bt.alive(tok)) return; await bt.fade(1, .5); bt.nextCh(3);
  }
  render() {
    const g = this.g, p = this.p, t = this.time.now / 1000; g.clear();
    for (const h of this.hooks) { if (h.broken) continue; g.fillStyle(h.sturdy ? 0x5a6a8a : 0xbfe8ff, 1).fillCircle(h.x, h.y, 16); if (!h.sturdy) g.fillStyle(0xe8f8ff, 1).fillTriangle(h.x - 10, h.y + 10, h.x + 10, h.y + 10, h.x, h.y + 70); else g.fillStyle(0x3a4a6a, 1).fillRect(h.x - 50, h.y - 8, 100, 10); if (!p.g && Math.hypot(h.x - p.x, h.y - p.y) < 420) g.lineStyle(3, 0xffd47a, .5 + .3 * Math.sin(t * 8)).strokeCircle(h.x, h.y, 30); }
    for (const w of this.iceWalls as any[]) { if (!w.melted) { if (!w.spr && this.textures.exists('kIce')) w.spr = this.add.tileSprite(w.x - 40, w.y - 320, 80, 320, 'kIce').setOrigin(0, 0).setDepth(9).setTileScale(1.15); if (!w.spr) g.fillStyle(0xbfe8ff, .9).fillRoundedRect(w.x - 40, w.y - 320, 80, 320, 14); } else if (w.spr) { vfx(this, 'melt', w.x, w.y - 160, 1.4, 30); w.spr.destroy(); w.spr = null; } }
    for (const s of this.shards) if (!s.got) { const b = Math.sin(t * 3 + s.x) * 8; g.fillStyle(0xffe7b0, .25).fillCircle(s.x, s.y + b, 34); g.fillStyle(0xffe7b0, 1).fillTriangle(s.x, s.y - 26 + b, s.x - 16, s.y + b, s.x + 16, s.y + b).fillTriangle(s.x, s.y + 26 + b, s.x - 16, s.y + b, s.x + 16, s.y + b); }
    if (this.rope) g.lineStyle(5, 0xd8c08a, 1).lineBetween(this.rope.x, this.rope.y, p.x, p.y - 60);
    // blizzard wall
    g.fillStyle(0xf4f8ff, .92).fillRect(this.bw - 3000, -400, 3000, H + 800); for (let i = 0; i < 30; i++) g.fillStyle(0xffffff, .6).fillCircle(this.bw + Math.sin(t * 3 + i) * 60, (i * 97 + t * 400) % (H + 400) - 200, 30 + (i % 4) * 10);
    p.spr.setPosition(p.x, p.y).setFlipX(p.face < 0).setScale(p.slide > 0 ? 1.3 : 1, p.slide > 0 ? .5 : 1).setAngle(this.rope ? Phaser.Math.RadToDeg(-this.ang) * .5 : 0);
    this.d.spr.setPosition(this.d.x, this.d.y).setAngle(this.dreamHang ? Math.sin(t * 6) * 8 : 0);
    const hg = this.hud.g; hg.clear(); hg.fillStyle(0x1a1030, .7).fillRect(40, 90, 400, 14); hg.fillStyle(0xffd47a, 1).fillRect(40, 90, 400 * (this.mom - 1) / .7, 14);
    const gap = Math.max(0, p.x - this.bw); hg.fillStyle(0x1a1030, .7).fillRect(1480, 40, 400, 14); hg.fillStyle(gap < 500 ? 0xff5a5a : 0xeef4ff, 1).fillRect(1480, 40, 400 * Math.min(1, gap / 2000), 14);
    this.hud.t.setText(`速度动量 ×${this.mom.toFixed(2)}${this.combo > 1 ? '   连续完美 ' + this.combo : ''}${' '.repeat(60)}暴风雪距离`);
  }
}
