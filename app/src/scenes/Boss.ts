// FINAL — 共享心跳 · The Stilled Bell. Five phases that test everything learned tonight:
// 1 fight alone · 2 the breaking tower · 3 protect Dream · 4 one shared heartbeat · 5 the last sync that relights the city.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { ruleCard, EASY } from '../core';
import { makeTextures } from '../textures';
import { Night } from '../night';
import { punch, impact, edgeFlash, slowmo } from '../fx';
import { makeTownTextures } from '../townArt';
import { Kit, plate } from '../art/kit';
import { FRAMES } from '../atlas/bos';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, BX = 960, BY = 300, MAXHP = 1000;
interface Shot { x: number; y: number; vx: number; vy: number; r: number; mine?: boolean; dmg?: number; fire?: boolean; life: number; ref?: boolean; }

export class Boss extends Phaser.Scene {
  constructor() { super('Boss'); }
  kit!: Kit; litPic: Phaser.GameObjects.Image | null = null; face: Phaser.GameObjects.Image | null = null; tok = 0; goalT!: Phaser.GameObjects.Text; legPh = -1; g!: Phaser.GameObjects.Graphics; ui!: Phaser.GameObjects.Graphics; t!: Phaser.GameObjects.Text; big!: Phaser.GameObjects.Text; keys: any; ps!: Phaser.GameObjects.Image; ds!: Phaser.GameObjects.Image; bell!: Phaser.GameObjects.Image; styleB = 'tacit'; syncNeed = 8; tether = 420; night: any; dGlow: any; pGlow: any;
  phase = 0; hp = MAXHP; p = { x: 960, y: 860, fx: 0, fy: -1, hp: 6, inv: 0, dash: 0, dcd: 0, parry: 0, pcd: 0, hold: 0, acd: 0 }; d = { x: 700, y: 900, frozen: false, ice: 0, hp: 6, cd: 0 };
  shared = 0; sharedMax = 12; shots: Shot[] = []; adds: any[] = []; cd = 2; ang = 0; slow = 0; invert = 0; tiles: { x: number; y: number; gone: number }[] = []; hooks = [{ x: 380, y: 620 }, { x: 1540, y: 620 }, { x: 960, y: 560 }]; zip: any = null;
  beatT = 0; period = .86; nextBeat = 0; syncHits = 0; lit = 0; fireG = 0; jointG = 0; busy = true; core = 0; rewound = false; embered = false; glove = 0; flash = 0; prev: Record<string, boolean> = {}; perfect = 0; done = false; tips = new Set<string>();
  gear: any = { sword: 1, shot: 1, bell: 1, rewinds: 0, set: false, fire: 1 }; rewindsUsed = 0;
  lv(k: string) { const G = BT().G; return (G.skillLv || {})[k] || ((G.skills || []).includes(k) ? 1 : 0); }

  create() {
    const bt = BT(); if (!bt.hall && !bt.mode() && bt.sub) bt.sub.set('at', 'Boss'); bt.touchLabels && bt.touchLabels({ jump: '弹反', shoot: '攻击', dash: '冲刺', act: '凤凰', throw: '雪球', finisher: '合击', tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>J</b> 冰霜剑 · <b>K</b> 冲刺 · <b>空格</b> 弹反 · <b>L</b> 雪球 · <b>E</b> 凤凰 · <b>Q</b> 合击'); this.tok = bt.tok(); makeTextures(this); makeTownTextures(this);
    Object.assign(this, { rewindsUsed: 0, phase: 0, hp: MAXHP, shots: [], adds: [], cd: 2, busy: true, syncHits: 0, lit: 0, rewound: false, embered: false, done: false, perfect: 0, usedBeat: {}, shared: 0, glove: 0, core: 0, flash: 0, fireG: 0, jointG: 0, beatT: 0, ang: 0, prev: {}, slamAt: null, drain: 0, pMax: 6, eqv: '' }); this.tips.clear();
    this.p = { x: 960, y: 860, fx: 0, fy: -1, hp: 6, inv: 0, dash: 0, dcd: 0, parry: 0, pcd: 0, hold: 0, acd: 0 }; this.d = { x: 700, y: 900, frozen: false, ice: 0, hp: 6, cd: 0 };
    this.computeGear(true);
    this.tiles = []; for (let y = 520; y < 1040; y += 130) for (let x = 200; x < 1720; x += 190) this.tiles.push({ x, y, gone: 0 });
    this.add.rectangle(0, 0, W, H, 0x120a2a).setOrigin(0);
    this.g = this.add.graphics(); this.bell = this.add.image(BX, BY, 'gear').setScale(1.9).setDepth(5);
    this.ps = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .9).setDepth(20); this.ds = this.add.image(0, 0, 'tDream').setOrigin(.5, .9).setDepth(19); alive(this.ps); alive(this.ds, { still: () => this.d.frozen });
    { const n = this.night = new Night(this, 'night', 30); n.rt.fillColor = 0x9494dc; n.add(BX, BY, 430, 0xffd27a, .3); this.dGlow = n.add(700, 900, 170, 0xff9a4a, .7); this.pGlow = n.add(960, 860, 130, 0x9fd8ff, .2); for (const x of [160, 1760]) n.add(x, 300, 260, 0xffc880, .4);
      this.litPic = this.face = null; this.kit = new Kit(this, ['bbg', 'bbgL', 'bgear', 'bface', 'bos_things'], 'bos_things', FRAMES, () => { // the rendered tower top
        this.add.image(0, 0, 'bbg').setOrigin(0).setDisplaySize(W, H).setDepth(.1).setTint(0x8c88b4); this.litPic = this.add.image(0, 0, 'bbgL').setOrigin(0).setDisplaySize(W, H).setDepth(.2).setVisible(false).setTint(0xa8a4c4); this.add.rectangle(100, 500, 1720, 580, 0x0c0428, .56).setOrigin(0).setDepth(.5); this.g.setDepth(4);
        this.bell.setTexture('bgear').setDisplaySize(608, 608); this.face = this.add.image(BX, BY, 'bface').setDisplaySize(431, 431).setDepth(5.1); n.rt.fillColor = 0xc4c4f0; n.gain = .6; }); }
    this.ui = this.add.graphics().setDepth(50); this.t = this.add.text(40, 30, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#ffe7b0', stroke: '#0a0618', strokeThickness: 6 }).setDepth(51);
    this.goalT = this.add.text(110, 340, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '26px', color: '#ffffff', stroke: '#0a0618', strokeThickness: 6, wordWrap: { width: 820 }, lineSpacing: 6 }).setDepth(52); plate(this.goalT);
    this.big = this.add.text(960, 470, '', { fontFamily: '"Wenkai",serif', fontSize: '64px', color: '#ffe7b0', stroke: '#0a0618', strokeThickness: 8 }).setOrigin(.5).setDepth(52).setAlpha(0);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,E,Q,SPACE', false);
    bt.AU.play(null); this.intro();
  }
  // gear is read here at the start AND again whenever you leave the pause menu after changing equipment or difficulty
  pMax = 6; eqv = ''; elapsed = 0;
  computeGear(first = false) {
    const bt = BT(), has = (k: string) => bt.equipped(k), sch = (x: string) => bt.schoolOn(x), df = bt.diff(), ch = bt.G.cho || {};
    this.gear = { sword: (has('sword3') ? 1.6 : has('sword2') ? 1.3 : 1) * (has('emberCharm') ? .85 : 1) * (has('glassHeart') ? 1.25 : 1) * (sch('ice') ? 1.15 : 1), shot: (has('steady') ? 1.3 : 1) * (has('glassHeart') ? 1.25 : 1), bell: (has('bell') ? 1.2 : 1) * (sch('twin') ? 1.4 : 1), thread: has('twinThread'), ember: (has('frostRing') ? .85 : 1) * (sch('fire') ? 1.25 : 1), rewinds: (this.lv('rewind') ? 1 : 0) + (has('keychain') ? 1 : 0), set: bt.setDone('manc'), fire: (has('scarf') ? 1.25 : 1) * (bt.setDone('manc') ? 1.3 : 1) * (has('emberCharm') ? 1.4 : 1) * (sch('fire') ? 1.25 : 1) };
    this.gear.sword = Math.min(this.gear.sword, 2.0); this.gear.shot = Math.min(this.gear.shot, 2.0); // keep the strongest stacks inside a sane band
    this.styleB = ['tacit', 'rival', 'care'][ch.meet ?? 0] || 'tacit'; this.syncNeed = ch.wish === 1 ? 6 : 8; this.tether = ch.attic === 1 ? 540 : 420;
    const pMax = Math.max(3, 6 + (has('warmer') ? 1 : 0) + (bt.hasItem('candle') ? 1 : 0) - (has('glassHeart') ? 1 : 0) + df.hp);
    const sMax = Math.max(6, 12 + (bt.G.mem?.includes('soup') ? 2 : 0) + this.lv('hp') + (has('warmer') ? 2 : 0) + (bt.hasItem('candle') ? 2 : 0) + (this.styleB === 'care' ? 2 : 0) + df.hp * 2);
    if (first) { this.p.hp = pMax; this.sharedMax = sMax; if (this.gear.set) this.glove = 1; }
    else { if (pMax > this.pMax) this.p.hp += pMax - this.pMax; this.p.hp = Math.max(1, Math.min(this.p.hp, pMax)); if (sMax > this.sharedMax) this.shared = (this.shared || 0) + sMax - this.sharedMax; this.sharedMax = sMax; this.shared = Math.min(this.shared || 0, sMax); bt.UI.toast('装备已生效', '新的装备和难度从现在开始计算'); }
    this.pMax = pMax; this.eqv = bt.eqv();
  }
  banner(s: string) { this.big.setText(s).setAlpha(1).setScale(1.2); this.tweens.add({ targets: this.big, alpha: 0, scale: 1, delay: 1400, duration: 700 }); }
  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('FINAL', '共享心跳', 'One Heartbeat', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|钟楼顶端。停摆的大钟悬在半空，钟面裂成了冰。', '|一道冰墙从地板里升起，把 Dream 隔在了另一边。', 'yao|它想把我们分开！', 'yao|先靠你自己——把它打下来！我就在这边！']); if (!bt.alive(tok)) return;
    await ruleCard('boss', ['最后一战，一共五个阶段，每个阶段上方会写这一段要做什么、用哪些键。', '基本键：方向键 / WASD 走 · J 冰霜剑（按住蓄力）· K 冲刺（贴着子弹擦过会慢动作）· 空格 弹反 · L 扔雪球。', '第一阶段你一个人打；第二阶段地板会碎，看清楚再走；第三阶段先把冻住的 Dream 救出来（靠近她连按 J 砍碎冰）。', '第四、五阶段你们共享一条命、不能离太远：跟着心跳的节拍，在 Dream 身边按 Q 合击，E 让 Dream 放火。', '卡住了按 H 看提示。']); if (!bt.alive(tok)) return;
    bt.AU.play('battle', 1); bt.AU.amb('gears', .2); this.events.once('shutdown', () => bt.AU.amb(null)); this.phase = 1; this.banner('第一阶段 · 独立作战'); this.busy = false;
    bt.hint('<kbd>WASD</kbd> 移动 · <kbd>J</kbd> 冰霜剑（按住蓄力）· <kbd>L</kbd> 雪球 · <kbd>K</kbd> 冲刺（擦弹慢动作）· <kbd>空格</kbd> 弹反', 8);
  }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prev[a]; this.prev[a] = v; return v && !w; }
  // each phase uses different keys: the legend and a goal line change with it
  phaseUI() { const ph = this.phase; const L: any = {1:['<b>↑↓←→</b> 走 · <b>J</b> 冰霜剑（按住蓄力）· <b>L</b> 雪球 · <b>K</b> 冲刺 · <b>空格</b> 弹反','目标：把它打到 75%。靠近按 J 砍，远一点按住 L 扔雪球；红光攻击要来时按空格弹反，或按 K 冲刺躲开。'],2:['<b>↑↓←→</b> 走（空间翻转时会反）· <b>K</b> 靠近铁钩 = 钩索荡过去 · <b>J</b> 冰霜剑 · <b>L</b> 雪球 · <b>空格</b> 弹反','目标：别站在裂开的地砖上。靠近发光的铁钩按 K 荡过去；继续打它到 55%。'],3:['<b>↑↓←→</b> 走 · <b>J</b> 冰霜剑 · <b>L</b> 雪球 · <b>K</b> 冲刺 · <b>空格</b> 弹反','目标：走到被冻住的 Dream 旁边，按 J 把冰敲碎（还要 {ice} 下）；先打掉冲向她的小怪。'],4:['<b>↑↓←→</b> 走 · <b>J</b> 冰霜剑 · <b>L</b> 雪球 · <b>Q</b> 合击（心跳时）· <b>E</b> 凤凰（火满了）· <b>K</b> 冲刺','目标：两人共用一条命，别离 Dream 太远。心跳亮起时按 Q 一起打；火条满了按 E。打到 10%。'],5:['<b>↑↓←→</b> 走（躲弹幕）· <b>空格</b> 跟着心跳按','目标：躲开弹幕，心跳响的时候按空格（还要 {sync} 下）。']};
    if (ph !== this.legPh) { this.legPh = ph; const bt = BT(); if (L[ph] && bt.keyLegend) bt.keyLegend(L[ph][0]); }
    this.goalT.setText(this.busy || this.big.alpha > .15 || !L[ph] ? '' : L[ph][1].replace('{ice}', String(Math.max(0, this.d.ice))).replace('{sync}', String(Math.max(0, this.syncNeed - this.syncHits)))); }
  update(_t: number, dms: number) {
    this.phaseUI && this.goalT && this.phaseUI();
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .04);
    if (!bt.paused() && bt.eqv() !== this.eqv) this.computeGear(false);
    if (!bt.paused() && !this.done) this.elapsed += dt;
    if (this.night) { this.dGlow.glow.setPosition(this.ds.x, this.ds.y - 70); this.pGlow.glow.setPosition(this.ps.x, this.ps.y - 70); this.night.update(); }
    if (!bt.paused() && !this.busy && !bt.UI.active()) this.step(dt);
    this.render(dt);
  }
  step(rdt: number) {
    const bt = BT(), k = this.keys, JD = Phaser.Input.Keyboard.JustDown, p = this.p, d = this.d;
    this.slow -= rdt; const dt = rdt * (this.slow > 0 ? .35 : 1) * (this.resoT() ? .75 : 1);
    p.inv -= rdt; p.dcd -= rdt; p.pcd -= rdt; p.parry -= rdt; p.acd -= rdt; this.invert -= rdt; this.flash -= rdt; this.core -= rdt;
    if (this.lv('shield')) this.glove = Math.min(1, this.glove + rdt / Math.max(6, 13 - this.lv('shield') * 2));
    this.fireG = Math.min(1, this.fireG + rdt / 18 * this.gear.fire);
    // ---- player ----
    let ax = (k.D.isDown || k.RIGHT.isDown || bt.held('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || bt.held('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || bt.held('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || bt.held('up') ? 1 : 0);
    if (this.invert > 0) { ax = -ax; ay = -ay; } const l = Math.hypot(ax, ay) || 1; if (ax || ay) { p.fx = ax / l; p.fy = ay / l; }
    if (this.zip) { const z = this.zip; z.t += rdt * 2.6; p.x = Phaser.Math.Linear(z.x0, z.x1, Math.min(1, z.t)); p.y = Phaser.Math.Linear(z.y0, z.y1, Math.min(1, z.t)); if (z.t >= 1) this.zip = null; }
    else if (p.dash > 0) { p.dash -= rdt; p.x += p.fx * 1300 * rdt; p.y += p.fy * 1300 * rdt; }
    else { p.x += ax / l * 430 * rdt * (ax || ay ? 1 : 0); p.y += ay / l * 430 * rdt * (ax || ay ? 1 : 0); }
    p.x = Phaser.Math.Clamp(p.x, 120, 1800); p.y = Phaser.Math.Clamp(p.y, 500, 1040);
    if ((JD(k.K) || this.edge('dash')) && p.dcd <= 0) {
      const hk = this.phase === 2 && this.hooks.find(h => Math.hypot(h.x - p.x, h.y - p.y) < 520 && Math.hypot(h.x - p.x, h.y - p.y) > 120);
      if (hk) { this.zip = { x0: p.x, y0: p.y, x1: hk.x, y1: hk.y + 60, t: 0 }; p.dcd = .5; p.inv = .5; bt.AU.sfx('shoot', .5); }
      else { p.dash = .18; p.dcd = .5; p.inv = .25; bt.AU.sfx('dash', .5); if (this.shots.some(s => !s.mine && Math.hypot(s.x - p.x, s.y - p.y + 40) < 110)) { this.slow = 1; this.pop('完美闪避', '#bfe8ff'); this.jointG = Math.min(1, this.jointG + .1); } }
    }
    if ((JD(k.SPACE) || this.edge('jump')) && p.pcd <= 0) { if (this.phase === 5) this.syncTap(); else { p.parry = this.lv('parry') ? .32 : .22; p.pcd = .5; bt.AU.sfx('shield', .4); } }
    if (k.J.isDown || bt.held('shoot')) p.hold += rdt; if ((Phaser.Input.Keyboard.JustUp(k.J) || (!bt.held('shoot') && this.prev['_j'] && !k.J.isDown)) && p.acd <= 0) { this.swing(p.hold > .35); p.hold = 0; } else if (!k.J.isDown && !bt.held('shoot')) p.hold = 0; this.prev['_j'] = !!bt.held('shoot');
    if ((k.L.isDown || bt.held('throw')) && p.acd <= 0) { p.acd = .22; const a = Math.atan2(this.target().y - (p.y - 40), this.target().x - p.x); this.shots.push({ x: p.x, y: p.y - 40, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100, r: 12, mine: true, dmg: 4 * this.gear.shot, life: 1.2 }); }
    if ((JD(k.E) || this.edge('act')) && this.fireG >= 1 && !d.frozen && this.phase !== 1) this.phoenix();
    if ((JD(k.Q) || this.edge('finisher')) && this.phase === 4) this.joint();
    // falling through the broken tower
    if (this.phase === 2 && !this.zip && p.dash <= 0) { const tile = this.tiles.find(t => Math.abs(t.x - p.x) < 95 && Math.abs(t.y - p.y) < 65); if (tile && tile.gone > 1) { this.hurt(1, p.x, p.y + 50); p.y = 880; p.x = 960; this.pop('掉下去了！', '#ff8a8a'); } }
    // ---- Dream ----
    if (this.phase >= 4 || (this.phase === 2 && false)) { const tx = p.x - p.fx * 120 - 60, ty = p.y + 30; d.x += (tx - d.x) * Math.min(1, rdt * 3); d.y += (ty - d.y) * Math.min(1, rdt * 3); }
    if (!d.frozen && this.phase >= 2) { d.cd -= rdt; if (d.cd <= 0) { d.cd = .9; const tg = this.target(); const a = Math.atan2(tg.y - (d.y - 40), tg.x - d.x); this.shots.push({ x: d.x, y: d.y - 40, vx: Math.cos(a) * 800, vy: Math.sin(a) * 800, r: 16, mine: true, fire: true, dmg: 5, life: 1.4 }); } }
    // ---- boss & phases ----
    this.bossAI(dt); this.updShots(dt); this.updAdds(dt); this.phaseCheck();
    if (this.phase >= 4) this.heartbeat(rdt);
  }
  resoT() { return this.lv('reso') > 0 && this.phase >= 4; }
  target() { const a = this.adds.find(a => !a.dead && Math.hypot(a.x - this.p.x, a.y - this.p.y) < 500); if (a) return a; return this.phase === 3 && this.d.frozen && Math.hypot(this.d.x - this.p.x, this.d.y - this.p.y) < 260 ? { x: this.d.x, y: this.d.y - 60, ice: true } : { x: BX, y: BY }; }
  swing(heavy: boolean) {
    const p = this.p, bt = BT(); p.acd = heavy ? .45 : .18; const reach = heavy ? 260 : 190; bt.AU.sfx(heavy ? 'swordBig' : 'sword', 1);
    const fx = this.add.circle(p.x + p.fx * 80, p.y - 40 + p.fy * 80, reach * .6, 0xbfe8ff, .35).setDepth(30).setBlendMode(Phaser.BlendModes.ADD); this.tweens.add({ targets: fx, alpha: 0, scale: 1.3, duration: 180, onComplete: () => fx.destroy() });
    for (const a of this.adds) if (!a.dead && Math.hypot(a.x - p.x, a.y - p.y) < reach) { a.hp -= heavy ? 4 : 2; if (a.hp <= 0) { a.dead = true; bt.addKill(160, 40, 80); this.jointG = Math.min(1, this.jointG + .05); } }
    if (this.phase === 3 && this.d.frozen && Math.hypot(this.d.x - p.x, this.d.y - p.y) < reach + 40) { this.d.ice -= heavy ? 3 : 1; this.pop('冰裂了 ' + Math.max(0, this.d.ice), '#bfe8ff'); if (this.d.ice <= 0) this.freeDream(); }
    if (Math.hypot(BX - p.x, BY + 160 - p.y) < reach + 200) { const dm = (heavy ? 30 : 12) * (this.core > 0 ? 2.5 : 1) * this.gear.sword; this.dmg(dm); bt.AU.sfx('clang', heavy ? 1 : .6); if (this.core > 0) this.pop('核心！', '#ffd47a'); }
  }
  dmg(n: number) { if (this.phase === 5) return; n /= BT().diff().foe; if (this.gear.thread) n *= Math.hypot(this.p.x - this.d.x, this.p.y - this.d.y) < 300 ? 1.2 : .85; this.hp -= n; if (this.phase === 3) this.hp = Math.max(this.hp, MAXHP * .36); this.flash = .08; if (this.bell) impact(this, this.bell.x + (Math.random() - .5) * 120, this.bell.y + (Math.random() - .5) * 120, n >= 40 ? 0xffd47a : 0xbfe8ff, n >= 40, 9000); BT().AU.sfx('impact', .4); this.jointG = Math.min(1, this.jointG + n / 600); }
  phoenix() { const bt = BT(); this.fireG = 0; const dm = (this.lv('phoenix') ? 120 : 60) * this.bondMul() * (this.gear.ember || 1) * (this.styleB === 'rival' ? 1.25 : 1); this.dmg(dm); this.shots = this.shots.filter(s => s.mine || Math.hypot(s.x - this.d.x, s.y - this.d.y) > 380); this.adds.forEach(a => { if (Math.hypot(a.x - this.d.x, a.y - this.d.y) < 500) a.dead = true; }); bt.AU.sfx('boom', .9); this.cameras.main.shake(300, .012); punch(this, .05, 160); edgeFlash(this, 0xff8a3a); this.pop(this.lv('phoenix') ? '凤凰突袭！' : 'Dream 的火！', '#ffb060'); bt.bark(this.lv('phoenix') ? '凤凰突袭——！' : '烧！'); }
  bondMul() { return 1 + (BT().G.bond || 0) / 200; }
  joint() {
    const bt = BT(), p = this.p, d = this.d; if (Math.hypot(p.x - d.x, p.y - d.y) > 260) { this.pop('离 Dream 太远了！', '#ff8a8a'); return; }
    const err = Math.abs(this.beatErr()), wide = (this.styleB === 'tacit' ? 1.2 : 1) * (1 + .15 * (BT().G.harmony || 0)); const perfect = err < .09 * wide; if (err > .2 * wide) { this.pop('没对上心跳……', '#c8d0e8'); return; } if (!this.claimBeat('joint')) { this.pop('这一拍已经合击过了', '#c8d0e8'); return; }
    const dm = (perfect ? 70 : 45) * this.bondMul() * this.gear.bell; this.dmg(dm); if (perfect) this.perfect++; bt.AU.sfx(perfect ? 'perfect' : 'joint'); this.cameras.main.shake(200, .01); punch(this, perfect ? .07 : .04, 150); if (perfect) edgeFlash(this, 0xffd47a, 300);
    const beam = this.add.rectangle((p.x + BX) / 2, (p.y + BY) / 2, 30, Math.hypot(p.x - BX, p.y - BY), perfect ? 0xffd47a : 0xbfe8ff, .8).setRotation(Math.atan2(BY - p.y, BX - p.x) + Math.PI / 2).setBlendMode(Phaser.BlendModes.ADD).setDepth(30); this.tweens.add({ targets: beam, alpha: 0, scaleX: 3, duration: 300, onComplete: () => beam.destroy() });
    this.pop(perfect ? '完美合击 -' + Math.round(dm) : '合击 -' + Math.round(dm), perfect ? '#ffd47a' : '#bfe8ff');
  }
  // what the player hears lags the clock by the audio output latency plus their own calibrated offset (标题页「节拍校准」)
  lag() { const bt = BT(), c = bt.AU && bt.AU.c; return Phaser.Math.Clamp((c && c.outputLatency ? c.outputLatency : 0) + (bt.G.lat || 0), -.15, .35); }
  beatNow() { return Math.max(0, this.beatT - this.lag()); }
  beatErr() { const ph = this.beatNow() % this.period; return ph < this.period / 2 ? ph : ph - this.period; }
  beatIdx() { return Math.round(this.beatNow() / this.period); }
  usedBeat: Record<string, number> = {};
  // one scoring action per heartbeat window: mashing can't double-count the same beat
  claimBeat(kind: string) { const i = this.beatIdx(); if (this.usedBeat[kind] === i) return false; this.usedBeat[kind] = i; return true; }
  heartbeat(dt: number) {
    const bt = BT(); const prevPh = this.beatT % this.period; this.beatT += dt; if (this.beatT % this.period < prevPh) { const AU = bt.AU; if (AU.ok && AU.ok()) { bt.INS.kick(AU.c.currentTime + .005, .5); bt.INS.kick(AU.c.currentTime + .16, .3); } }
    // in the shared phase you must stay close: distance drains the shared life
    if (this.phase === 4) { const far = Math.hypot(this.p.x - this.d.x, this.p.y - this.d.y) > this.tether; if (far) { (this as any).drain = ((this as any).drain || 0) + dt; if ((this as any).drain > 1.6) { (this as any).drain = 0; this.loseShared(); this.pop('连接流失', '#ff8a8a'); } } else (this as any).drain = 0; }
  }
  syncTap() {
    const bt = BT(); const err = Math.abs(this.beatErr()); const ok = err < .12 * (1 + .15 * (bt.G.harmony || 0));
    if (ok && !this.claimBeat('sync')) { this.pop('这一拍已经同步过了——等下一下心跳', '#c8d0e8'); return; }
    if (ok) { this.syncHits++; this.lit = Math.min(1, this.syncHits / this.syncNeed); bt.AU.sfx('perfect', .6); this.pop('同步 ' + this.syncHits + ' / ' + this.syncNeed + ' · 城市的一角亮了', '#ffd47a'); this.cameras.main.flash(120, 255, 230, 160); if (this.syncHits >= this.syncNeed) this.finale(); }
    else { bt.AU.sfx('miss', .4); this.pop('没对上……听心跳', '#c8d0e8'); }
  }
  bossAI(dt: number) {
    const bt = BT(); this.cd -= dt; this.ang += dt * (this.phase >= 4 ? 1.4 : .9); this.bell.setRotation(this.ang * .3);
    if (this.phase === 5) { if (this.cd <= 0) { this.cd = .5; const n = 18; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + this.ang; this.shots.push({ x: BX, y: BY, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 12, life: 6 }); } } return; }
    if (this.cd > 0) return;
    const ph = this.phase; const pat = Phaser.Math.Between(0, ph >= 3 ? 4 : 3);
    if (pat === 0) { this.cd = 1.6; const n = ph >= 4 ? 30 : 22; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + this.ang; this.shots.push({ x: BX, y: BY + 60, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, r: 13, life: 6 }); } }
    if (pat === 1) { this.cd = 2; for (let w = 0; w < 3; w++) this.time.delayedCall(w * 200, () => { const a = Math.atan2(this.p.y - BY, this.p.x - BX); for (let i = -2; i <= 2; i++) this.shots.push({ x: BX, y: BY + 60, vx: Math.cos(a + i * .12) * 520, vy: Math.sin(a + i * .12) * 520, r: 13, life: 5, ref: true }); }); }
    if (pat === 2) { this.cd = 2.4; this.core = 2.2; this.pop('钟芯露出来了！靠近打它！', '#ffd47a'); for (let i = 0; i < 2; i++) this.adds.push({ x: BX + (i ? 300 : -300), y: BY + 200, hp: 4, dead: false, slam: 0 }); }
    if (pat === 3) { this.cd = 2.2; (this as any).slamAt = { x: this.p.x, y: this.p.y, t: .9 }; this.pop('它要砸下来了——弹反或闪开！', '#ff8a8a'); }
    if (pat === 4 && ph === 3 && this.d.frozen) { this.cd = 2; for (let i = 0; i < 3; i++) this.adds.push({ x: Phaser.Math.Between(200, 1700), y: 520, hp: 3, dead: false, toDream: true }); bt.bark('它们冲着我来了——！'); }
    if (ph === 2 && Math.random() < .6) { const live = this.tiles.filter(t => t.gone === 0); for (let i = 0; i < 4 && live.length; i++) { const t = live.splice(Phaser.Math.Between(0, live.length - 1), 1)[0]; t.gone = .01; } if (Math.random() < .3) { this.invert = 5; this.banner('空间翻转！方向反了'); bt.AU.sfx('toll', .5); } }
  }
  updShots(dt: number) {
    const p = this.p, bt = BT();
    for (const s of this.shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (s.x < -50 || s.x > W + 50 || s.y < -50 || s.y > H + 50) s.life = 0;
      if (s.mine) { for (const a of this.adds) if (!a.dead && Math.hypot(a.x - s.x, a.y - s.y) < 50) { a.hp -= 2; s.life = 0; if (a.hp <= 0) a.dead = true; } if (s.life > 0 && Math.hypot(s.x - BX, s.y - BY) < 200) { s.life = 0; this.dmg((s.dmg || 3) * (this.core > 0 ? 2 : 1)); } continue; }
      const dd = Math.hypot(s.x - p.x, s.y - (p.y - 40));
      if (p.parry > 0 && dd < 90) { s.mine = true; s.vx *= -1.5; s.vy *= -1.5; s.dmg = this.lv('parry') ? 10 : 6; this.pop('反弹！', '#bfe8ff'); this.jointG = Math.min(1, this.jointG + .04); continue; }
      if (dd < s.r + 22) { s.life = 0; this.hurt(1, s.x, s.y); }
      if (this.phase >= 4 && Math.hypot(s.x - this.d.x, s.y - (this.d.y - 40)) < s.r + 22) { s.life = 0; this.loseShared(); } }
    this.shots = this.shots.filter(s => s.life > 0);
    const sl = (this as any).slamAt; if (sl) { sl.t -= dt; if (sl.t <= 0) { (this as any).slamAt = null; const dd = Math.hypot(sl.x - p.x, sl.y - p.y); this.cameras.main.shake(300, .015); bt.AU.sfx('boom', .6); if (dd < 220) { if (p.parry > 0) { this.pop('完美弹反！钟芯暴露！', '#ffd47a'); punch(this, .07, 160); edgeFlash(this, 0x9fd8ff, 260); this.core = 3; this.dmg(40); this.jointG = Math.min(1, this.jointG + .2); } else this.hurt(2, sl.x, sl.y); } } }
  }
  updAdds(dt: number) {
    for (const a of this.adds) { if (a.dead) continue; const tg = a.toDream && this.d.frozen ? this.d : this.p; const dx = tg.x - a.x, dy = tg.y - a.y, l = Math.hypot(dx, dy) || 1; a.x += dx / l * 200 * dt; a.y += dy / l * 200 * dt;
      if (l < 60) { if (tg === this.d) { a.dead = true; if (EASY) { BT().AU.sfx('shield'); continue; } this.d.hp--; this.pop('Dream 受伤了！', '#ff8a8a'); if (this.d.hp <= 0) { this.d.hp = 6; this.d.ice = 8; this.hp = Math.min(MAXHP, this.hp + 60); BT().bark('……我没事！先打碎这层冰！'); } } else { this.hurt(1, a.x, a.y); a.dead = true; } } }
    this.adds = this.adds.filter(a => !a.dead);
  }
  hurt(n: number, fx: number, fy: number) {
    const bt = BT(), p = this.p; if (p.inv > 0) return; if (EASY) { p.inv = 1; bt.AU.sfx('shield'); return; }
    if (this.phase >= 4) { this.loseShared(); return; }
    if (this.glove >= 1) { this.glove = 0; p.inv = .6; this.pop('余温手套挡下了', '#ffb060'); return; }
    p.hp -= n; p.inv = 1; bt.AU.sfx('hurt'); this.cameras.main.shake(150, .01); edgeFlash(this, 0xff3a3a, 300);
    if (p.hp <= 0) { if (this.rewindsUsed < this.gear.rewinds) { this.rewindsUsed++; p.hp = 4; this.shots = []; this.cameras.main.flash(300, 255, 230, 160); bt.bark('……怀表倒着走了三秒。再来！'); return; } p.hp = this.pMax; this.hp = Math.min(MAXHP, this.hp + 80); this.cameras.main.flash(300, 255, 80, 80); bt.bark(bt.failLine()); }
  }
  loseShared() {
    const bt = BT(); if (this.p.inv > 0) return; if (EASY) { this.p.inv = 1; bt.AU.sfx('shield'); return; } if (this.glove >= 1) { this.glove = 0; this.pop('余温手套挡下了', '#ffb060'); return; }
    this.shared--; this.p.inv = .8; bt.AU.sfx('hurt'); this.cameras.main.shake(150, .01); edgeFlash(this, 0xff5a7a, 340);
    if (this.shared <= 0) { if (this.rewindsUsed < this.gear.rewinds) { this.rewindsUsed++; this.shared = Math.ceil(this.sharedMax / 2); this.shots = []; bt.bark('……怀表倒着走了。这次别松手。'); return; } if (this.lv('ember') && !this.embered) { this.embered = true; this.shared = this.sharedMax; bt.bark('灯在，我就在。起来！'); return; } this.shared = this.sharedMax; this.hp = Math.min(MAXHP * .35, this.hp + 80); bt.bark('……再来一次。我们还在。'); }
  }
  // hint button: lands one beat for you, wherever you stand
  helpStep() { if (this.busy || this.done || BT().UI.active()) return; if (this.phase < 4) { this.shots = []; if (this.phase === 3 && this.d.frozen) { BT().AU.sfx('crumble', .6); this.adds = []; if (--this.d.ice <= 0) this.freeDream(); } else { this.pop('冰霜剑！', '#bfe8ff'); BT().AU.sfx('hit', .6); this.dmg(45); } return; } this.usedBeat = {}; this.beatT = Math.ceil(this.beatT / this.period) * this.period + this.lag(); this.p.x = this.d.x + 90; if (this.phase === 4) this.joint(); else if (this.phase === 5) this.syncTap(); }
  skipGame() { // one phase at a time, so every turn of the last fight is still told
    if (this.busy || this.done) return null;
    return () => { this.shots = []; this.adds = []; if (this.phase === 1) this.hp = MAXHP * .74; else if (this.phase === 2) this.hp = MAXHP * .54; else if (this.phase === 3) { this.d.ice = 0; if (this.d.frozen) this.freeDream(); } else if (this.phase === 4) this.hp = MAXHP * .09; else { this.syncHits = this.syncNeed; this.lit = 1; this.finale(); } };
  }
  async phaseCheck() {
    const bt = BT(), tok = this.tok, f = this.hp / MAXHP;
    if (this.phase === 1 && f < .75) { this.phase = 2; this.busy = true; this.shots = []; await bt.say(['|钟楼开始崩塌，地板一块一块地往下掉。', 'yao|地板要塌了！看到那些铁钩了吗——按 K 用钩索荡过去！', 'yao|小心，空间会翻转，方向会反过来！']); if (!bt.alive(tok)) return; this.banner('第二阶段 · 破碎的钟楼'); this.busy = false; }
    else if (this.phase === 2 && f < .55) { this.phase = 3; this.busy = true; this.shots = []; this.tiles.forEach(t => t.gone = 0); this.d.frozen = true; bt.AU.sfx('frost', 1.2); this.d.ice = 8; this.d.x = 1500; this.d.y = 900; await bt.say(['|冰墙碎了——可一道冰晶把 Dream 整个冻在了里面。', 'yao|……动、动不了……', 'yao|别管我——不，管我！它的小怪冲着我来了！', 'me|先救你，还是先打它？', 'yao|你自己判断！']); if (!bt.alive(tok)) return; this.banner('第三阶段 · 保护 Dream'); this.busy = false; bt.hint('靠近 Dream 用冰霜剑敲碎冰晶 · 拦住冲向她的小怪 · 钟芯露出时也别放过', 8); }
    else if (this.phase === 4 && f < .1) { this.phase = 5; this.busy = true; this.shots = []; this.adds = []; await bt.say(['|大钟发出最后一声刺耳的轰鸣，弹幕像雪崩一样涌来。', 'yao|它在乱跳……像一颗失控的心脏。', 'yao|跟着我们的心跳——每一次对上，就有一盏灯重新亮起来。', ...(this.syncNeed === 6 ? ['yao|……放烟花的时候，你说「我也是」。', 'yao|那个愿望有一半是你的。我们一起把它收回来——应该会快一点。', 'me|六次。', 'yao|六次。'] : ['me|八次。', 'yao|八次。'])]); if (!bt.alive(tok)) return; this.banner('最后一次同步'); this.busy = false; bt.hint(`躲开弹幕 · 在心跳声上按 <kbd>空格</kbd>，一共 ${this.syncNeed} 次`, 10); }
  }
  async freeDream() {
    const bt = BT(), tok = this.tok; this.d.frozen = false; this.busy = true; bt.AU.sfx('iceBig'); bt.AU.amb(null); bt.AU.play(null, 3); /* from here on only the heartbeat keeps time */ bt.bond(3); this.shared = this.sharedMax; this.beatT = 0; this.usedBeat = {};
    await bt.say(['|冰晶碎开。Dream 跌进你怀里，手冰得像雪。', 'yao|……你来了。', 'yao|它的节拍乱了。一座钟自己走，只会越来越乱。', 'me|那就给它两个节拍。', 'yao|从现在起，我们只有一条命了——别离我太远。', 'yao|心跳对上的时候按 Q，我们一起打！']); if (!bt.alive(tok)) return;
    this.phase = 4; this.banner('第四阶段 · 共享心跳'); this.busy = false; bt.hint('两人共享一条生命 · 离太远会流失 · 靠近 Dream、在心跳上按 <kbd>Q</kbd> 合击 · <kbd>E</kbd> ' + (this.lv('phoenix') ? '凤凰突袭' : 'Dream 的火'), 10);
  }
  async finale() {
    const bt = BT(), tok = this.tok; if (this.done) return; this.done = true; this.busy = true; this.shots = []; this.hp = 0; bt.AU.sfx('joint', 1.4); this.cameras.main.flash(900, 255, 255, 255); punch(this, .14, 400); slowmo(this, .3, 900); this.bell.setVisible(false);
    await new Promise(r => this.time.delayedCall(1400, r)); if (!bt.alive(tok)) return; bt.AU.sfx('toll'); bt.AU.play('resolve', 3);
    await bt.cg('relight', '钟声重新响起。整座曼彻斯特的灯，一片一片亮了回来。', 7); if (!bt.alive(tok)) return;
    this.night?.setWeather('dawn');
    if (bt.G.run) { bt.G.run.perf = (bt.G.run.perf || 0) + this.perfect + this.syncHits; }
    await bt.say(['|钟声重新响了起来。一下，又一下，和心跳一样的节奏。', '|窗外，整座曼彻斯特的灯，一片一片地亮了回来。', 'yao|……我们，还活着？', 'me|嗯。两个人都在。']); if (!bt.alive(tok)) return;
    bt.prop('watch:run'); await bt.say(['|Dream 口袋里那块停住的怀表，滴答一声，重新走了起来。', 'yao|……它动了。']); bt.prop(null); if (!bt.alive(tok)) return;
    await bt.say(['me|那你手里的火呢？', 'yao|是在屋顶上拉住你的时候，才开始烫的。……大概是因为，今晚不是一个人了吧。', '|你低头看了看自己的手。指尖那层霜，不知什么时候已经化了。', 'yao|谢谢你今晚陪我把时间修好，搭档。']); if (!bt.alive(tok)) return;
    if (bt.mode() === 'boss') { await bt.fade(1, 1.2); bt.modeDone('boss', { t: this.elapsed }); return; }
    bt.addMem('heart'); bt.bond(10); await bt.fade(1, 1.2); bt.nextCh(9);
  }
  pop(s: string, c: string) { const tx = this.add.text(this.p.x, this.p.y - 160, s, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '36px', fontStyle: '700', color: c, stroke: '#0a0618', strokeThickness: 6 }).setOrigin(.5).setDepth(60); this.tweens.add({ targets: tx, y: tx.y - 70, alpha: 0, duration: 900, onComplete: () => tx.destroy() }); }
  render(dt: number) {
    const g = this.g, p = this.p, d = this.d, t = this.time.now / 1000; g.clear();
    const K = this.kit, on = K.ready; if (on) { K.begin(); this.stage(dt, t); }
    // the city below lights up with each sync
    if (!on) { g.fillStyle(0x0a0618, 1).fillRect(0, 0, W, H); for (let i = 0; i < 24; i++) { const x = i * 82, h = 120 + (i * 53 % 160); g.fillStyle(0x1a1238, 1).fillRect(x, 460 - h, 76, h); for (let wy = 470 - h; wy < 450; wy += 30) for (let wx = x + 8; wx < x + 70; wx += 22) { const on = this.phase < 5 ? (i * wy) % 5 === 0 : (i / 24) < this.lit; g.fillStyle(on ? [0xffd87a, 0xff9ab8, 0x8ad8ff][(wx + wy) % 3] : 0x2a2448, 1).fillRect(wx, wy, 12, 16); } } }
    // floor
    if (!on) g.fillStyle(0x3a2a4a, 1).fillRect(100, 480, 1720, 600); if (!on) for (const tl of this.tiles) { if (this.phase === 2 && tl.gone > 0) { tl.gone += dt; if (tl.gone > 4.5) tl.gone = 0; } const crack = tl.gone > 0 && tl.gone <= 1, gone = tl.gone > 1; g.fillStyle(gone ? 0x0a0618 : crack && Math.floor(t * 12) % 2 ? 0xff8a8a : 0x6a5a8a, 1).fillRoundedRect(tl.x - 90, tl.y - 60, 180, 120, 10); }
    if (this.phase === 2) for (const h of this.hooks) { if (on) K.put('hk' + h.x, 'bhook', h.x, h.y + 40, 100, 6); else g.fillStyle(0x8a9ab8, 1).fillCircle(h.x, h.y, 18); g.lineStyle(3, 0xffd47a, .5 + .3 * Math.sin(t * 6)).strokeCircle(h.x, h.y, 34); }
    if (this.zip) g.lineStyle(5, 0xd8c08a, 1).lineBetween(p.x, p.y - 50, this.zip.x1, this.zip.y1 - 60);
    if (this.phase === 1 && !on) g.fillStyle(0xbfe8ff, .5).fillRect(520, 480, 20, 600);
    const sl = (this as any).slamAt; if (sl) g.lineStyle(6, 0xff5a5a, .6 + .4 * Math.sin(t * 30)).strokeCircle(sl.x, sl.y, 220);
    if (this.core > 0) g.fillStyle(0xffd47a, .35 + .2 * Math.sin(t * 10)).fillCircle(BX, BY + 160, 120);
    for (const a of this.adds) { if (on) { K.put('ad' + this.adds.indexOf(a), 'gwraith', a.x, a.y - 6 + Math.sin(t * 5 + this.adds.indexOf(a)) * 6, 105, 7 + a.y / 2000).setAngle(Math.sin(t * 3 + a.x * .01) * 5); continue; } g.fillStyle(0xdfe8ff, .9).fillEllipse(a.x, a.y - 40, 60, 90).fillStyle(0x3a6cff, 1).fillCircle(a.x - 10, a.y - 55, 5).fillCircle(a.x + 10, a.y - 55, 5); }
    if (on) this.shots.forEach((s, i) => { const c = s.mine ? (s.fire ? 0xff8a3a : 0xd8f0ff) : s.ref ? 0xff6a9a : 0x7aa8ff; K.glow('sg' + i, s.x, s.y, s.r * 5.4, s.r * 5.4, c, .75, 8); }); // a halo; the solid middle below still shows where it hits
    for (const s of this.shots) g.fillStyle(s.mine ? (s.fire ? 0xffa04a : 0xffffff) : s.ref ? 0xff8ab0 : 0x9fc4ff, 1).fillCircle(s.x, s.y, s.r);
    if (this.flash > 0) this.bell.setTint(0xffffff); else this.bell.clearTint(); if (this.face) { this.face.setPosition(this.bell.x, this.bell.y).setVisible(this.bell.visible).setAlpha(this.bell.alpha); this.flash > 0 ? this.face.setTintFill(0xffffff) : this.face.clearTint(); }
    this.ps.setPosition(p.x, p.y).setAlpha(p.inv > 0 && Math.floor(p.inv * 14) % 2 ? .4 : 1).setFlipX(p.fx < 0);
    if (this.phase === 1) { d.x = 330; d.y = 820; } this.ds.setPosition(d.x, d.y).setTint(d.frozen ? 0x9fd8ff : 0xffffff);
    if (d.frozen && on) K.put('shell', 'bshell', d.x, d.y + 14, 100, 21).setAlpha(.92); else if (d.frozen) g.fillStyle(0xbfe8ff, .55).fillRoundedRect(d.x - 70, d.y - 190, 140, 200, 30);
    if (p.parry > 0) g.lineStyle(5, 0xbfe8ff, 1).strokeCircle(p.x, p.y - 40, 60);
    if (this.phase >= 4) g.lineStyle(4, Math.hypot(p.x - d.x, p.y - d.y) > 420 ? 0xff5a5a : 0xff9ab8, .5).lineBetween(p.x, p.y - 50, d.x, d.y - 50);
    if (on) K.end();
    // HUD
    const u = this.ui; u.clear(); u.fillStyle(0x1a1020, 1).fillRect(460, 30, 1000, 22); u.fillStyle(0xff7a6a, 1).fillRect(460, 30, 1000 * Math.max(0, this.hp / MAXHP), 22);
    if (this.phase >= 4) { for (let i = 0; i < this.sharedMax; i++) u.fillStyle(i < this.shared ? 0xff6a7a : 0x3a2a3a, 1).fillCircle(60 + i * 34, 120, 13); const pul = 1 - Math.min(1, Math.abs(this.beatErr()) / .2); u.fillStyle(0xff6a7a, .3 + pul * .7).fillCircle(960, 1000, 26 + pul * 14); }
    else for (let i = 0; i < this.pMax; i++) u.fillStyle(i < p.hp ? 0x7fc8ff : 0x2a2a3a, 1).fillCircle(60 + i * 34, 120, 13);
    u.fillStyle(0x2a1810, 1).fillRect(40, 160, 300, 12); u.fillStyle(this.fireG >= 1 ? 0xffd47a : 0xff8a3a, 1).fillRect(40, 160, 300 * this.fireG, 12);
    if (this.lv('shield')) { u.fillStyle(0x2a1810, 1).fillRect(40, 180, 300, 8); u.fillStyle(0xffb060, 1).fillRect(40, 180, 300 * this.glove, 8); }
    this.t.setText(['', '第一阶段 · 独立作战', '第二阶段 · 破碎的钟楼', '第三阶段 · 保护 Dream', '第四阶段 · 共享心跳（共享生命 ' + this.shared + '）', '最后一次同步 ' + this.syncHits + ' / ' + this.syncNeed][this.phase] + (this.invert > 0 ? '   ⚠ 方向反转' : ''));
  }
  // city, terrace slabs, the ice wall of phase 1: same places and timing as the drawn ones
  stage(dt: number, t: number) {
    const K = this.kit, L = this.litPic!; if (this.phase >= 5) { const w = Math.min(1, this.lit); L.setVisible(w > 0).setCrop(0, 0, L.frame.width * w, L.frame.height * 480 / H); } else L.setVisible(false);
    this.tiles.forEach((tl, i) => { if (this.phase === 2 && tl.gone > 0) { tl.gone += dt; if (tl.gone > 4.5) tl.gone = 0; } const crack = tl.gone > 0 && tl.gone <= 1, gone = tl.gone > 1;
      const im = K.put('tl' + i, gone ? 'bhole' : crack ? 'btilec' : 'btile' + (i * 5 + (i >> 3)) % 3, tl.x + (crack ? Math.sin(t * 60 + i) * 2 : 0), tl.y + 60, 100, 1); if (crack && Math.floor(t * 12) % 2) im.setTint(0xff9a9a); });
    if (this.phase === 1) for (let i = 0; i < 11; i++) { const im = K.put('iw' + i, 'mcrys', 530 + (i % 2 ? 5 : -5), 520 + i * 55, 92, 6 + i * .01); im.setFlipX(i % 2 === 1); }
  }
}
