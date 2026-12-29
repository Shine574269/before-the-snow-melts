// The festival's three deep mini-games: a tactical snowball match, a spatial co-op kitchen, a full rhythm concert.
import { FRAMES as STAGE } from '../atlas/concert';
import { alive } from '../art/alive';
import { EASY } from '../core';
import Phaser from 'phaser';
import { Kit, plate, calm } from '../art/kit';
import { MiniArt } from '../art/miniArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
// dark text gets a light outline (a dark outline on dark text turned small labels into blots)
const lum = (c: string) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; };
const font = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: lum(c) < .45 ? '#fffaf0' : '#1a1a3a', strokeThickness: lum(c) < .45 ? 5 : 6 });
export interface Game { update(dt: number): void; }
type Done = (res: any) => void;
const FEST_TL = { jump: null, shoot: null, dash: null, act: '互动', throw: null, finisher: null, tactic: null, swap: null, swappos: null };
const TL = (m: any, leg?: string) => { const bt = BT(); if (bt && bt.touchLabels) bt.touchLabels(m); if (bt && bt.keyLegend) bt.keyLegend(leg || '<b>↑↓←→</b> 走 · <b>E</b> 互动 · <b>空格</b> 确认'); };
const edgeOf = (store: Record<string, boolean>) => (a: string) => { const v = !!BT().held(a); const w = !!store[a]; store[a] = v; return v && !w; };

// =============== SNOWBALL MATCH: best of three, charge / lob / spread, walls, ammo, adaptive Dream ===============
export class Snowball implements Game {
  art!: MiniArt; iceG: Phaser.GameObjects.Graphics | null = null;
  emptyT = 0; s: Phaser.Scene; done: Done; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; me: any; dr: any; balls: any[] = []; walls: any[] = []; piles: any[] = []; round = 1; wins = [0, 0]; hits = [0, 0]; hold = 0; slow = 0; pause = 0; usage = { quick: 0, charge: 0, lob: 0, spread: 0, wall: 0 }; finished = false; ps: Phaser.GameObjects.Image; ds: Phaser.GameObjects.Image; prev: Record<string, boolean> = {}; edge = edgeOf(this.prev); ice = false;
  constructor(s: Phaser.Scene, gender: string, done: Done) {
    TL({ shoot: '扔雪球', dash: '翻滚', throw: '高抛', finisher: '散射', act: null, tactic: null, swap: null, swappos: null }, '<b>↑↓←→</b> 走 · <b>J</b> 扔雪球（按住蓄力）· <b>K</b> 翻滚 · <b>L</b> 高抛（自动砸向她要跑到的位置，能越过雪墙）· <b>Q</b> 散射 · 按住 <b>E</b> 补雪球'); this.s = s; this.done = done; this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(30000);
    this.c.add(s.add.rectangle(0, 0, W, H, 0xeef4ff).setOrigin(0));
    this.art = new MiniArt(s, ['top_snow'], a => { a.snow(0, 0, W, H).setTileScale(.9).setDepth(0); a.shade(0x3a4c9c, .16);
      const q = this.iceG = s.add.graphics(); a.back.add(q); q.fillStyle(0xe4ecff, 1).fillRoundedRect(44, 86, 1832, 930, 90); q.fillStyle(0x7fb4ea, 1).fillRoundedRect(56, 100, 1808, 904, 80); q.fillStyle(0x9ccdf6, .55).fillRoundedRect(80, 124, 1760, 840, 70);
      for (let i = 0; i < 46; i++) { const x = 130 + (i * 397) % 1600, y = 140 + (i * 229) % 800, l = 40 + (i * 53) % 130; q.lineStyle(2 + i % 3, 0xffffff, .16 + (i % 4) * .07).lineBetween(x, y, x + l, y - l * .42); }
      const m = s.add.graphics(); a.back.add(m); for (let y = 96; y < H - 70; y += 44) m.fillStyle(0xd0508a, .5).fillRoundedRect(W / 2 - 4, y, 8, 26, 4);
      for (let i = 0; i < 17; i++) a.still('mfir', 24 + i * 118, 92 + (i % 3) * 7, 56 + (i * 5 % 4) * 5).setFlipX(i % 2 > 0); for (const p of this.piles) a.still('spilex', p.x, p.y + 22, 84);
      a.back.each((o: any) => { o.under = true; }); a.back.add([this.ps, this.ds]); a.kit.into = a.back; }, this.c);
    this.g = s.add.graphics();
    this.ps = s.add.image(0, 0, (gender === 'f' ? 'tMeF' : gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .9).setScale(1.4); this.ds = s.add.image(0, 0, 'tDream').setOrigin(.5, .9).setScale(1.4); this.c.add([this.g, this.ps, this.ds]); alive(this.ps); alive(this.ds);
    this.t = s.add.text(W / 2, 20, '', font(28, '#ffffff')).setOrigin(.5, 0); plate(this.t); this.c.add(this.t);
    { const tip = s.add.text(W / 2, 1030, 'WASD 移动 · 点按 J 快投 · 按住 J 蓄力（更快更痛，但会发光被看穿）· L 弧线投（越过雪墙）· Q 散射（耗 2 个）· K 翻滚闪避 · 站在雪堆上按住 E 补雪球', font(24, '#ffffff')).setOrigin(.5); plate(tip); if (tip.width > 1860) tip.setFontSize(Math.floor(24 * 1860 / tip.width)); this.c.add(tip); } // the English line is longer than the screen
    this.setup();
  }
  setup() {
    const r = this.round; this.ice = r === 3; this.hits = [0, 0]; this.balls = [];
    this.me = { x: 300, y: 540, ammo: 6, roll: 0, rcd: 0, inv: 0 }; this.dr = { x: 1620, y: 540, ammo: 6, cd: 1.2, tx: 1620, ty: 540, inv: 0, mode: 'duel', dodge: 0, vx: 0, vy: 0 }; this.me.vx = 0; this.me.vy = 0;
    const L: number[][][] = [[[620, 360], [620, 720], [1300, 360], [1300, 720]], [[760, 540], [1160, 540], [960, 300], [960, 780], [500, 200], [1420, 880]], [[700, 450], [1220, 630], [960, 200], [960, 880]]];
    this.walls = L[r - 1].map(([x, y]) => ({ x, y, hp: 3 }));
    this.piles = [[180, 160], [180, 920], [960, 540], [1740, 160], [1740, 920]].map(([x, y]) => ({ x, y }));
    this.pause = 1.6; BT().bark(['第一局！场地很简单——热热身。', '第二局，墙变多了。', '决胜局！地面结冰了，小心打滑！'][r - 1]);
  }
  blockedBy(x: number, y: number) { return this.walls.find(w => w.hp > 0 && Math.abs(w.x - x) < 70 && Math.abs(w.y - y) < 40); }
  move(o: any, ax: number, ay: number, sp: number, dt: number) {
    if (this.ice) { o.vx += ax * sp * 3 * dt; o.vy += ay * sp * 3 * dt; o.vx *= .985; o.vy *= .985; } else { o.vx = ax * sp; o.vy = ay * sp; }
    const nx = Phaser.Math.Clamp(o.x + o.vx * dt, 80, W - 80), ny = Phaser.Math.Clamp(o.y + o.vy * dt, 110, H - 90);
    if (!this.blockedBy(nx, o.y)) o.x = nx; else o.vx = 0; if (!this.blockedBy(o.x, ny)) o.y = ny; else o.vy = 0;
  }
  throw(from: any, who: number, tx: number, ty: number, kind: string) {
    const a = Math.atan2(ty - from.y, tx - from.x); const sp = kind === 'charge' ? 1350 : kind === 'lob' ? 0 : 820;
    if (kind === 'lob') { this.balls.push({ x: from.x, y: from.y - 40, sx: from.x, sy: from.y, tx, ty, t: 0, T: .9, who, kind, dmg: 1 }); return; }
    const n = kind === 'spread' ? 3 : 1; for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * .22; this.balls.push({ x: from.x, y: from.y - 40, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, who, kind, dmg: kind === 'charge' ? 2 : 1, life: 1.6 }); }
    BT().AU.sfx('shoot', .4);
  }
  update(dt: number) {
    if (this.finished) return; const k = (this.s as any).keys, bt = BT(), JD = Phaser.Input.Keyboard.JustDown, JU = Phaser.Input.Keyboard.JustUp;
    if (this.pause > 0) { this.pause -= dt; this.draw(); return; }
    const sdt = dt * (this.slow > 0 ? .35 : 1); this.slow -= dt;
    const me = this.me, dr = this.dr; me.inv -= dt; dr.inv -= dt; me.rcd -= dt; me.roll -= dt;
    me.regen = (me.regen || 0) + dt; if (me.regen > 1.3) { me.regen = 0; if (me.ammo < 6) me.ammo++; }
    const empty = () => { if ((this.emptyT || 0) > 0) return; this.emptyT = 1.2; bt.AU.sfx('miss'); this.pop(me.x, me.y - 170, '没雪球了！等一下会自己补，或在雪堆旁按住 E'); };
    this.emptyT = (this.emptyT || 0) - dt;
    const ax = (k.D.isDown || k.RIGHT.isDown || bt.held('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || bt.held('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || bt.held('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || bt.held('up') ? 1 : 0); const l = Math.hypot(ax, ay) || 1;
    if ((JD(k.K) || this.edge('dash')) && me.rcd <= 0) { me.roll = .28; me.rcd = .45; me.inv = .3; if (this.balls.some(b => b.who === 1 && Math.hypot(b.x - me.x, b.y - me.y + 40) < 110)) { this.slow = 1; bt.AU.sfx('perfect', .5); this.pop(me.x, me.y - 160, '完美闪避'); } }
    this.move(me, ax / l, ay / l, me.roll > 0 ? 900 : this.hold > 0 ? 220 : 380, dt);
    const near = this.piles.find(p => Math.hypot(p.x - me.x, p.y - me.y) < 70);
    if (near && (k.E.isDown || bt.held('act'))) { me.fill = (me.fill || 0) + dt; if (me.fill > .45 && me.ammo < 6) { me.fill = 0; me.ammo++; bt.AU.sfx('blip', 800); } } else me.fill = 0;
    const tgt = { x: dr.x, y: dr.y - 40 };
    if (k.J.isDown || bt.held('shoot')) this.hold += dt;
    const rel = JU(k.J) || (!bt.held('shoot') && this.prev['_j'] && !k.J.isDown);
    if (rel && me.ammo <= 0) { empty(); this.hold = 0; } else if (rel && me.ammo > 0) { const kind = this.hold > .45 ? 'charge' : 'quick'; this.usage[kind as 'quick']++; me.ammo--; this.throw(me, 0, tgt.x, tgt.y, kind); this.hold = 0; } else if (!k.J.isDown && !bt.held('shoot')) this.hold = 0;
    this.prev['_j'] = !!bt.held('shoot');
    const lob = JD(k.L) || this.edge('throw'); if (lob && me.ammo <= 0) empty(); else if (lob && me.ammo > 0) { me.ammo--; this.usage.lob++; this.throw(me, 0, dr.x + dr.vx * .6, dr.y + dr.vy * .6, 'lob'); }
    const spr = JD(k.Q) || this.edge('finisher'); if (spr && me.ammo < 2) empty(); else if (spr && me.ammo >= 2) { me.ammo -= 2; this.usage.spread++; this.throw(me, 0, tgt.x, tgt.y, 'spread'); }
    if (this.blockedBy(me.x + 90, me.y) || this.blockedBy(me.x - 90, me.y)) this.usage.wall += dt;
    this.dream(sdt);
    for (const b of this.balls) {
      if (b.kind === 'lob') { b.t += sdt; const u = Math.min(1, b.t / b.T); b.x = b.sx + (b.tx - b.sx) * u; b.y = b.sy - 40 + (b.ty - b.sy) * u - Math.sin(u * Math.PI) * 300; b.h = Math.sin(u * Math.PI) * 300; if (u >= 1) { b.dead = true; this.check(b, b.tx, b.ty, 70); } continue; }
      b.x += b.vx * sdt; b.y += b.vy * sdt; b.life -= sdt; if (b.life <= 0 || b.x < 0 || b.x > W || b.y < 80 || b.y > H) b.dead = true;
      const w = this.walls.find(w => w.hp > 0 && Math.abs(w.x - b.x) < 70 && Math.abs(w.y - b.y - 20) < 40); if (w) { w.hp -= b.dmg; b.dead = true; bt.AU.sfx('crumble', .4); continue; }
      if (!b.dead) this.check(b, b.x, b.y + 40, 46);
    }
    this.balls = this.balls.filter(b => !b.dead);
    if (this.hits[0] >= 3 || this.hits[1] >= 3) this.endRound(this.hits[0] >= 3 ? 0 : 1);
    this.draw();
  }
  check(b: any, x: number, y: number, r: number) {
    const bt = BT(); const victim = b.who === 0 ? this.dr : this.me; const vi = b.who === 0 ? 1 : 0;
    if (victim.inv > 0) return; if (Math.hypot(victim.x - x, victim.y - y) < r) { if (EASY && !vi) { b.dead = true; victim.inv = .7; bt.AU.sfx('shield', .7); this.pop(victim.x, victim.y - 170, '无敌！没受伤'); return; } b.dead = true; this.hits[b.who] += b.dmg >= 2 ? 1 : 1; victim.inv = .7; bt.AU.sfx(vi ? 'hit' : 'hurt', .5);
      this.pop(victim.x, victim.y - 170, b.kind === 'charge' ? '蓄力命中！' : b.kind === 'lob' ? '从天而降！' : '命中！');
      if (vi) bt.bark(Phaser.Utils.Array.GetRandom(['喂！', '嘶——冰到脖子里了！', '好，这球我记住了。'])); else bt.bark(Phaser.Utils.Array.GetRandom(['哈！吃我一球！', '不是吧，这都躲不开？', '你行不行啊？'])); }
  }
  help() { if (this.finished || this.pause > 0 || this.dr.inv > 0) return; const d = this.dr; this.hits[0]++; d.inv = .7; BT().AU.sfx('hit', .5); this.pop(d.x, d.y - 170, '命中！'); } // guest edition's hint button: a sure hit
  dream(dt: number) {
    const d = this.dr, me = this.me, bt = BT(); d.cd -= dt; d.dodge -= dt;
    // she reads your habits: charges get dodged, wall-camping gets lobbed, lobs make her keep moving
    const u = this.usage, total = u.quick + u.charge + u.lob + u.spread + 1;
    const lobber = u.wall > 4 || u.lob / total > .35; const charger = u.charge / total > .35;
    if (charger && this.hold > .3 && d.dodge <= 0) { d.dodge = 1; d.tx = d.x + Phaser.Math.Between(-200, 200); d.ty = Phaser.Math.Clamp(d.y + (Math.random() < .5 ? -260 : 260), 140, 940); if (!(this as any)._readCharge) { (this as any)._readCharge = 1; bt.bark('你一蓄力我就看到了——发光的！'); } }
    const incoming = this.balls.find(b => b.who === 0 && b.kind !== 'lob' && Math.hypot(b.x - d.x, b.y - d.y) < 260); if (incoming && d.dodge <= 0 && Math.random() < .5) { d.dodge = .6; d.ty = Phaser.Math.Clamp(d.y + (incoming.vy > 0 ? -220 : 220), 140, 940); }
    if (Math.hypot(d.tx - d.x, d.ty - d.y) < 30) { const cover = this.walls.filter(w => w.hp > 0 && w.x > 900).sort(() => Math.random() - .5)[0]; const roam = lobber || !cover; d.tx = roam ? Phaser.Math.Between(1100, 1760) : cover.x + 110; d.ty = roam ? Phaser.Math.Between(160, 920) : cover.y; }
    const dx = d.tx - d.x, dy = d.ty - d.y, l = Math.hypot(dx, dy) || 1; this.move(d, dx / l, dy / l, d.dodge > 0 ? 560 : 340, dt);
    if (d.ammo <= 0) { const p = this.piles.filter(p => p.x > 900)[0]; d.tx = p.x; d.ty = p.y; if (Math.hypot(p.x - d.x, p.y - d.y) < 70) { d.refill = (d.refill || 0) + dt; if (d.refill > .5) { d.refill = 0; d.ammo += 2; } } return; }
    if (d.cd <= 0) { d.cd = Phaser.Math.FloatBetween(.9, 1.6) * (this.round === 3 ? .8 : 1); d.ammo--;
      const behindWall = this.walls.some(w => w.hp > 0 && w.x > me.x && w.x < me.x + 200 && Math.abs(w.y - me.y) < 80);
      if (lobber || behindWall) this.throw(d, 1, me.x + me.vx * .5, me.y + me.vy * .5, 'lob'); else if (Math.random() < .25) this.throw(d, 1, me.x, me.y - 40, 'spread'); else this.throw(d, 1, me.x + me.vx * .25, me.y - 40 + me.vy * .25, Math.random() < .3 ? 'charge' : 'quick'); }
  }
  endRound(w: number) {
    const bt = BT(); this.wins[w]++; this.pause = 2.4; this.balls = [];
    if (this.wins[0] === 2 || this.wins[1] === 2 || this.round === 3) { this.finished = true; TL(FEST_TL); BT().AU.cur = ''; BT().AU.play('fest', 1); const win = this.wins[0] > this.wins[1];
      this.s.time.delayedCall(1200, () => { this.c.destroy(); this.done({ win, score: this.wins[0] * 400 + (win ? 600 : 0), usage: this.usage }); }); bt.bark(win ? '……我输了？可以啊，有点东西。' : '赢啦！热可可，大杯，谢谢。'); return; }
    bt.bark(w === 0 ? '这局算你的。下一局我认真了。' : '这局我的！你的套路我看穿了。'); this.round++; this.s.time.delayedCall(1600, () => this.setup());
  }
  pop(x: number, y: number, t: string) { const tx = this.s.add.text(x, y, t, font(36, '#ff5a6a')).setOrigin(.5); this.c.add(tx); this.s.tweens.add({ targets: tx, y: y - 60, alpha: 0, duration: 900, onComplete: () => tx.destroy() }); }
  draw() {
    const g = this.g, art = this.art, on = art.ready; g.clear(); if (on) { this.iceG!.setVisible(this.ice); art.kit.begin(); this.walls.forEach((w, i) => { if (w.hp > 0) art.kit.put('w' + i, 'sw' + Math.min(3, w.hp) + 'x', w.x, w.y + 36, 100); }); }
    else { g.fillStyle(this.ice ? 0xcfe8ff : 0xf8fbff, 1).fillRect(0, 80, W, H - 80); g.lineStyle(4, 0xd8a8c8, 1).lineBetween(W / 2, 90, W / 2, H - 70);
    for (const p of this.piles) { g.fillStyle(0xffffff, 1).fillEllipse(p.x, p.y, 120, 60); g.fillStyle(0xc8d8f8, 1).fillEllipse(p.x + 10, p.y + 14, 90, 22); }
    for (const w of this.walls) if (w.hp > 0) { g.fillStyle(0xffffff, 1).fillRoundedRect(w.x - 70, w.y - 50, 140, 70 + w.hp * 8, 22); g.fillStyle(0xb8c8ec, 1).fillRoundedRect(w.x - 70, w.y + 10 + w.hp * 8, 140, 12, 6); } }
    for (const b of this.balls) { if (b.kind === 'lob') g.fillStyle(0x8a9ac8, .4).fillEllipse(b.tx, b.ty, 70 * (1 - (b.h || 0) / 400), 24); const r = b.kind === 'charge' ? 18 : 13; if (on) { if (b.kind === 'charge') g.fillStyle(0x7fd4ff, .35).fillCircle(b.x, b.y, 30); g.fillStyle(0x5a6aa8, 1).fillCircle(b.x, b.y, r + 2); g.fillStyle(b.kind === 'charge' ? 0xb8e8ff : 0xdfe6fa, 1).fillCircle(b.x, b.y, r); g.fillStyle(0xffffff, 1).fillCircle(b.x - r * .22, b.y - r * .25, r * .62); continue; }
      g.fillStyle(b.kind === 'charge' ? 0x9fe0ff : 0xffffff, 1).fillCircle(b.x, b.y, r); g.lineStyle(2, 0x8a9ac8, 1).strokeCircle(b.x, b.y, r); }
    if (this.hold > .45) g.fillStyle(0x9fe0ff, .5 + .3 * Math.sin(this.s.time.now / 50)).fillCircle(this.me.x, this.me.y - 60, 46);
    this.ps.setPosition(this.me.x, this.me.y).setAlpha(this.me.inv > 0 ? .5 : 1).setFlipX(false); this.ds.setPosition(this.dr.x, this.dr.y).setAlpha(this.dr.inv > 0 ? .5 : 1).setFlipX(true);
    if (on) { art.kit.end(); const z = (o: any) => o.under ? -1 : o === this.ps || o === this.ds ? o.y : o.y + 4; art.back.list.sort((a, b) => z(a) - z(b)); } // whoever stands behind a wall is hidden by it
    for (let i = 0; i < 6; i++) g.fillStyle(i < this.me.ammo ? 0xffffff : 0x3a4466, 1).fillCircle(60 + i * 34, 130, 12).lineStyle(2, 0x8a9ac8, 1).strokeCircle(60 + i * 34, 130, 12);
    this.t.setText(`第 ${this.round} 局${this.ice ? '（冰面）' : ''}   ·   本局 ${this.hits[0]} : ${this.hits[1]}（先中 3 次）   ·   总比分 ${this.wins[0]} : ${this.wins[1]}`);
  }
}

// =============== CO-OP KITCHEN: move between stations, chop, cook with heat, wash, restock, give Dream orders ===============
const ING: Record<string, { n: string; c: number; chop?: boolean }> = { noodle: { n: '面', c: 0xffe6a8 }, meat: { n: '肉', c: 0xe88a7a, chop: true }, veg: { n: '菜', c: 0x7ad87a, chop: true }, chili: { n: '辣椒', c: 0xff3a2a }, broth: { n: '汤底', c: 0xc89a5a }, milk: { n: '牛奶', c: 0xf4f4ff }, cocoa: { n: '可可', c: 0x7a4a2a } };
// little pictures of the food instead of coloured squares (about 56px at s = 1)
function food(g: Phaser.GameObjects.Graphics, k: string, x: number, y: number, s = 1, chopped = false) {
  const R = (cx: number, cy: number, w: number, h: number, r: number) => g.fillRoundedRect(x + (cx - w / 2) * s, y + (cy - h / 2) * s, w * s, h * s, r * s);
  const E = (cx: number, cy: number, w: number, h: number) => g.fillEllipse(x + cx * s, y + cy * s, w * s, h * s);
  if (k === 'noodle') { g.fillStyle(0xf3d98a, 1); R(0, 0, 46, 32, 10); g.lineStyle(2 * s, 0xd2b058, 1); for (let i = -1; i <= 1; i++) g.lineBetween(x - 20 * s, y + i * 8 * s, x + 20 * s, y + i * 8 * s + 2 * s); g.fillStyle(0xc84a3a, 1); R(0, 0, 8, 34, 2); }
  else if (k === 'meat') { if (chopped) { g.fillStyle(0xe0706a, 1); R(-14, 4, 16, 16, 4); R(6, -6, 16, 16, 4); R(12, 12, 16, 14, 4); g.fillStyle(0xffd8d0, 1); R(-14, 0, 12, 4, 2); R(6, -10, 12, 4, 2); }
    else { g.fillStyle(0xfaf6ee, 1); E(22, -6, 12, 12); E(22, 6, 12, 12); R(16, 0, 14, 8, 2); g.fillStyle(0xe0706a, 1); E(-4, 0, 44, 32); g.fillStyle(0xffd8d0, 1); E(-6, -2, 28, 7); g.fillStyle(0xc85a54, 1); E(-4, 10, 30, 6); } }
  else if (k === 'veg') { if (chopped) { g.fillStyle(0x4aa84a, 1); R(-14, -6, 14, 12, 3); R(4, -10, 14, 12, 3); R(-4, 8, 14, 12, 3); g.fillStyle(0xe8f8d8, 1); R(14, 6, 12, 10, 3); }
    else { g.fillStyle(0x3a9a3a, 1); E(-11, -6, 20, 30); E(11, -6, 20, 30); g.fillStyle(0x5ac05a, 1); E(0, -10, 20, 32); g.fillStyle(0xe8f8d8, 1); E(0, 12, 20, 22); } }
  else if (k === 'chili') { g.fillStyle(0xe8302a, 1); E(0, -2, 20, 26); g.fillTriangle(x - 9 * s, y + 2 * s, x + 9 * s, y + 2 * s, x + 6 * s, y + 24 * s); g.fillStyle(0xff7a6a, 1); E(-4, -6, 5, 12); g.fillStyle(0x3a8a3a, 1); R(0, -16, 14, 6, 3); R(3, -21, 4, 8, 2); }
  else if (k === 'broth') { g.fillStyle(0xf4f4f8, 1); E(0, 4, 48, 34); g.fillStyle(0xc8843a, 1); E(0, -4, 40, 12); g.lineStyle(2 * s, 0xb8c0d8, 1); g.strokeEllipse(x, y - 4 * s, 44 * s, 15 * s); g.lineStyle(2 * s, 0xffffff, .8); g.lineBetween(x - 6 * s, y - 14 * s, x - 3 * s, y - 24 * s); g.lineBetween(x + 6 * s, y - 14 * s, x + 9 * s, y - 24 * s); }
  else if (k === 'milk') { g.fillStyle(0xffffff, 1); R(0, 6, 28, 32, 3); g.fillStyle(0x5a9ae8, 1); g.fillTriangle(x - 14 * s, y - 10 * s, x + 14 * s, y - 10 * s, x, y - 22 * s); R(0, 8, 28, 8, 1); g.lineStyle(2 * s, 0xa8b8d8, 1); g.strokeRect(x - 14 * s, y - 10 * s, 28 * s, 32 * s); }
  else if (k === 'cocoa') { g.fillStyle(0x7a4a2a, 1); R(0, 4, 34, 36, 6); g.fillStyle(0x5a321a, 1); R(0, -15, 36, 8, 3); g.fillStyle(0xfbe8c8, 1); R(0, 4, 26, 16, 3); g.fillStyle(0x7a4a2a, 1); E(0, 4, 10, 10); }
  else { g.fillStyle(0xc89a5a, 1); R(0, 0, 40, 34, 8); }
}
function plateArt(g: Phaser.GameObjects.Graphics, dish: string | null, x: number, y: number, s = 1) {
  if (dish === '热可可') { g.fillStyle(0xffffff, 1); g.fillRoundedRect(x - 18 * s, y - 20 * s, 36 * s, 38 * s, 8 * s); g.lineStyle(5 * s, 0xffffff, 1); g.strokeCircle(x + 20 * s, y, 9 * s); g.fillStyle(0x6a3a1a, 1); g.fillEllipse(x, y - 17 * s, 30 * s, 8 * s); g.fillStyle(0xfff4e0, 1); g.fillCircle(x - 5 * s, y - 20 * s, 5 * s); g.fillCircle(x + 5 * s, y - 21 * s, 4 * s); g.lineStyle(2 * s, 0xc8c8d8, 1); g.strokeRoundedRect(x - 18 * s, y - 20 * s, 36 * s, 38 * s, 8 * s); return; }
  g.fillStyle(0xffffff, 1); g.fillEllipse(x, y + 8 * s, 64 * s, 28 * s); g.lineStyle(2 * s, 0xc8c8d8, 1); g.strokeEllipse(x, y + 8 * s, 64 * s, 28 * s); g.strokeEllipse(x, y + 8 * s, 44 * s, 18 * s);
  if (!dish) return;
  if (dish === '焦掉的东西') { g.fillStyle(0x2a1a1a, 1); g.fillEllipse(x, y, 40 * s, 20 * s); return; }
  const r = [...REC, SPICY].find(r => r.n === dish); if (!r) { g.fillStyle(0x7a4aa8, 1); g.fillEllipse(x, y, 40 * s, 20 * s); return; }
  const it = r.need.map((n: string) => n.replace('*', '')); it.forEach((n: string, i: number) => food(g, n, x + (i - (it.length - 1) / 2) * 16 * s, y - 2 * s, .42 * s, true));
}
// in the order they come onto the menu: two to start, one more after every two dishes served
const REC = [
  { n: '热牛奶', need: ['milk'], t: 4 }, { n: '热可可', need: ['milk', 'cocoa'], t: 5 }, { n: '饺子', need: ['noodle', 'meat*'], t: 8 },
  { n: '番茄鸡蛋面', need: ['noodle', 'veg*'], t: 7 }, { n: '约克郡布丁', need: ['noodle', 'milk'], t: 9 }, { n: '牛肉汤', need: ['broth', 'meat*'], t: 8 },
  { n: '酸甜苦辣汤', need: ['broth', 'veg*', 'chili'], t: 8 },
];
const SPICY = { n: '变态辣拉面', need: ['noodle', 'meat*', 'chili', 'chili', 'chili'], t: 11 };
export class Kitchen implements Game {
  s: Phaser.Scene; done: Done; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; tl: Phaser.GameObjects.Text[] = []; ps: Phaser.GameObjects.Image; ds: Phaser.GameObjects.Image;
  me = { x: 960, y: 640, hold: null as any, work: 0 }; dr = { x: 700, y: 700, work: 0, tx: 700, ty: 700 }; unl = 2; heard = ''; heardT = 0; rec: any = null; listening = false; micOk = true; btns: { x: number; y: number; w: number; h: number; c: () => void }[] = []; zones: Phaser.GameObjects.Zone[] = []; ck: any = {}; time = 150; served = 0; burnt = 0; failed = 0; orders: any[] = []; nextT = 1; stock: Record<string, number> = { noodle: 6, meat: 4, veg: 4, chili: 4, broth: 5, milk: 4, cocoa: 4 };
  board: any = null; pots = [{ x: 1180, y: 300, items: [] as string[], t: 0, heat: 2, fire: 0, done: false, burnt: false, cook: 0 }, { x: 1420, y: 300, items: [] as string[], t: 0, heat: 2, fire: 0, done: false, burnt: false, cook: 0 }];
  plates = { clean: 3, dirty: 0 }; event = ''; evT = 0; evNext = 35; finished = false; helped = 0; spicyOn = false; kp: { x: number; y: number; vx: number; vy: number; t: number; c: number; r: number; k: number }[] = []; lt = 0; kpop: Phaser.GameObjects.Text[] = []; kpi = 0; lastProg = 0; pmx = 0; pmy = 0; dmx = 0; dmy = 0; prev: Record<string, boolean> = {}; edge = edgeOf(this.prev);
  ST = { crates: { x: 300, y: 300 }, board: { x: 730, y: 300 }, sink: { x: 1700, y: 720 }, pass: { x: 960, y: 960 }, door: { x: 160, y: 900 }, plates: { x: 1700, y: 940 } };
  tut = false; need = 6; extra = 0; counters = [560, 760, 1160, 1360].map(x => ({ x, y: 640, item: null as any }));
  constructor(s: Phaser.Scene, gender: string, done: Done, tutorial = false) {
    BT().AU.play('cook', .8); this.tut = tutorial; this.need = tutorial ? 2 : 7; if (tutorial) { this.time = 70; this.evNext = 9999; this.stock = { noodle: 4, meat: 2, veg: 4, chili: 4, broth: 6, milk: 4, cocoa: 4 }; }
    TL({ act: '拿 / 放 / 出餐', tactic: null, jump: null, shoot: '按住：切 / 洗', dash: null, throw: null, finisher: null, swap: null, swappos: null }, '你自己（左边的锅）：<b>WASD</b> 走 · <b>E</b> 拿 / 放 / 出餐 · 按住 <b>J</b> 切 / 洗 · 指挥 Dream（右边的锅）：点右边的按钮，或按 <b>1</b>-<b>7</b> 拿食材、<b>Q</b> <b>F</b> <b>R</b> <b>T</b> <b>G</b> <b>N</b> <b>X</b> <b>B</b> <b>Z</b> <b>C</b>'); this.s = s; this.done = done; this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(30000);
    this.c.add(s.add.rectangle(0, 0, W, H, 0xfff2dc).setOrigin(0)); this.g = s.add.graphics(); this.c.add(this.g);
    for (let i = 0; i < 120; i++) { const tx = s.add.text(0, 0, '', font(24)).setOrigin(.5); this.tl.push(tx); this.c.add(tx); }
    this.ps = s.add.image(0, 0, (gender === 'f' ? 'tMeF' : gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .9).setScale(1.4); this.ds = s.add.image(0, 0, 'tDream').setOrigin(.5, .9).setScale(1.4); this.c.add([this.ps, this.ds]);
    this.t = s.add.text(W / 2, 1036, '', font(24, '#3a2a1a')).setOrigin(.5).setStroke('#ffffff', 6); this.c.add(this.t);
    BT().bark(this.tut ? '教学：左上食材架拿东西 → 要切的先放砧板按住 J 切 → 放进锅 → 拿干净盘子盛出来 → 送到出餐口。' : '我听你指挥！点右边的按钮（或按按钮上标的键）叫我干活。右边那口锅是我的，左边那口归你。菜单一开始只有两道，做得多了会上新菜。');
    { const kb = s.input.keyboard!; this.ck = kb.addKeys('ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,Q,F,R,T,G,X,B,Z,N,C,BACKSPACE', false); }
    this.micOk = false; // no voice in this kitchen: Dream takes orders from the buttons and their keys
  }
  kfx(x: number, y: number, c: number, n: number, k = 0, sp = 260) { for (let i = 0; i < n; i++) { const a = k === 1 ? -Math.PI / 2 + (Math.random() - .5) * .8 : Math.random() * Math.PI * 2, v = sp * (.4 + Math.random() * .8); this.kp.push({ x: x + (Math.random() - .5) * 30, y, vx: Math.cos(a) * v * (k === 1 ? .25 : 1), vy: Math.sin(a) * v - (k === 0 ? 160 : 0), t: k === 1 ? 1.1 + Math.random() * .6 : .6 + Math.random() * .4, c, r: k === 1 ? 10 + Math.random() * 10 : 4 + Math.random() * 6, k }); } }
  kpopText(x: number, y: number, txt: string, col = '#ffffff') { if (!this.kpop.length) for (let i = 0; i < 6; i++) { const t = this.s.add.text(0, 0, '', font(34, '#ffffff')).setOrigin(.5).setStroke('#3a1a10', 8).setVisible(false); this.kpop.push(t); this.c.add(t); }
    const t = this.kpop[this.kpi++ % this.kpop.length]; this.s.tweens.killTweensOf(t); t.setPosition(x, y).setText(txt).setColor(col).setAlpha(1).setScale(.4).setVisible(true); this.s.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.Out' }); this.s.tweens.add({ targets: t, y: y - 70, alpha: 0, delay: 600, duration: 600, onComplete: () => t.setVisible(false) }); }
  atShelf() { return this.me.x > 90 && this.me.x < 630 && Math.abs(this.me.y - 300) < 190; }
  near(p: { x: number; y: number }, r = 110) { return Math.hypot(p.x - this.me.x, p.y - this.me.y) < r; }
  update(dt: number) {
    if (this.finished) return; const k = (this.s as any).keys, bt = BT(), JD = Phaser.Input.Keyboard.JustDown; const me = this.me;
    this.time -= dt; this.nextT -= dt; this.evNext -= dt; this.evT -= dt;
    if (this.evNext <= 0 && !this.event) { this.event = Phaser.Utils.Array.GetRandom(['停电', '客人涌入', '失火']); this.evT = 8; this.evNext = 30; bt.bark({ 停电: '停电了！炉子全灭了——', 客人涌入: '一大波客人涌进来了！', 失火: '着火了着火了！去那口锅按住 J 灭火！' }[this.event]); if (this.event === '失火') this.pots[Phaser.Math.Between(0, 1)].fire = 1; if (this.event === '客人涌入') { this.nextT = 0; for (let i = 0; i < 2; i++) this.addOrder(); } }
    if (this.evT <= 0) this.event = '';
    if (this.nextT <= 0 && this.orders.length < 4) { this.nextT = this.event === '客人涌入' ? 4 : Phaser.Math.FloatBetween(8, 13); this.addOrder(); }
    for (const o of this.orders) { o.t -= dt; if (o.t <= 0) { o.gone = true; this.failed++; bt.AU.sfx('miss', .5); } } this.orders = this.orders.filter(o => !o.gone);
    if (!this.tut && !this.spicyOn && this.served >= 4 && this.burnt === 0) { this.spicyOn = true; this.orders.push({ r: SPICY, t: 50, max: 50 }); bt.bark('隐藏菜单解锁了——零失误做满四单才有！有人点了「变态辣拉面」！'); }
    // movement
    const ax = (k.D.isDown || k.RIGHT.isDown || bt.held('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || bt.held('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || bt.held('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || bt.held('up') ? 1 : 0); const l = Math.hypot(ax, ay) || 1;
    const atStove = this.pots.find(p => this.near(p, 120));
    if (!(atStove && (k.UP.isDown || k.DOWN.isDown))) { me.x = Phaser.Math.Clamp(me.x + ax / l * 520 * dt, 120, 1800); me.y = Phaser.Math.Clamp(me.y + ay / l * 520 * dt, 220, 1000); }
    if (atStove) { const eu = this.edge('up'), ed = this.edge('down'); if (JD(k.UP) || JD(k.W) || eu) atStove.heat = Math.min(3, atStove.heat + 1); if (JD(k.DOWN) || JD(k.S) || ed) atStove.heat = Math.max(1, atStove.heat - 1); }
    // Dream's orders
    // Dream's orders by keyboard: a separate set of keys from your own (yours: WASD/arrows, E, J)
    { const c = this.ck, ING_K = Object.keys(ING); ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'].forEach((n, i) => { if (c[n] && JD(c[n])) this.order({ k: 'fetch', ing: ING_K[i] }, '拿' + ING[ING_K[i]].n); });
      if (JD(c.Q)) this.order({ k: 'chop' }, '切'); if (JD(c.F)) this.order({ k: 'pot' }, '下锅'); if (JD(c.R)) this.order({ k: 'heat', lv: 3 }, '开大火'); if (JD(c.T)) this.order({ k: 'plate' }, '盛菜');
      if (JD(c.G)) this.order({ k: 'serve' }, '出餐'); if (JD(c.X)) this.order({ k: 'wash' }, '洗盘子'); if (JD(c.B)) this.order({ k: 'restock' }, '补货'); if (JD(c.Z)) this.order({ k: 'fire' }, '灭火'); if (c.N && JD(c.N)) this.order({ k: 'dump' }, '倒掉');
      if (JD(c.C)) this.makeFirst(); if (JD(c.BACKSPACE)) this.cancel(); }
    // interact (tap) / hold (chop, wash, restock, extinguish)
    { const pt = this.s.input.activePointer; if (pt.isDown && !this.pdown) { const b = this.btns.find(q => pt.x >= q.x && pt.x <= q.x + q.w && pt.y >= q.y && pt.y <= q.y + q.h); if (b) b.c(); } this.pdown = pt.isDown; }
    const tap = JD(k.E) || this.edge('act'); const hold = k.J.isDown || bt.held('shoot'); // E = take / put / serve; hold J = chop / wash / restock / put out a fire
    if (tap) this.use();
    if (hold) { me.work += dt; this.holdWork(dt); } else me.work = 0;
    this.cook(dt); this.dream(dt);
    // the round only ends once the target is served; running out of time just adds a minute
    if (this.served >= this.need && !this.finished) { bt.bark('够了够了——目标完成！收工！'); bt.AU.sfx('perfect', .6); this.finish(); return; }
    if (this.time <= 0) { this.extra++; this.time = 60; bt.bark('时间到了，可还差 ' + (this.need - this.served) + ' 份——老板说再给我们一分钟！'); bt.AU.sfx('gate'); }
    this.draw();
  }
  addOrder() { const r = this.tut ? (this.served % 2 ? REC[1] : REC[0]) : Phaser.Utils.Array.GetRandom(REC.slice(0, this.unl)); this.orders.push({ r, t: 50, max: 50 }); }
  unlock() { if (this.tut || this.unl >= REC.length || this.served % 2) return; const r = REC[this.unl++]; BT().AU.sfx('sparkle', 1); this.kpopText(960, 300, '新菜上线：' + r.n, '#ffd47a'); BT().bark('新菜上线：「' + r.n + '」= ' + r.need.map((n: string) => (n.includes('*') ? '切好的' : '') + ING[n.replace('*', '')].n).join(' + ') + '。'); }
  use() {
    const me = this.me, bt = BT(), h = me.hold;
    if (this.atShelf() && !h) { const keys = Object.keys(ING); const idx = Math.round(Phaser.Math.Clamp((me.x - 179) / 66, 0, keys.length - 1)); const ing = keys[idx]; if (this.stock[ing] > 0) { this.stock[ing]--; me.hold = { ing, chopped: false }; bt.AU.sfx('blip', 900); } else bt.bark(ING[ing].n + '没了！去后门（左下）按住 J 补货！'); return; }
    if (this.near(this.ST.board) ) { if (h && h.ing && ING[h.ing].chop && !h.chopped && !this.board) { this.board = { ...h, prog: 0 }; me.hold = null; return; } if (!h && this.board && this.board.chopped) { me.hold = this.board; this.board = null; return; } }
    const pot = this.pots.find(p => this.near(p, 120));
    if (pot) { if (h && h.ing && !pot.done && !pot.burnt) { if (ING[h.ing].chop && !h.chopped) { bt.bark('先切！'); return; } pot.items.push(h.ing + (h.chopped ? '*' : '')); pot.cook = 0; me.hold = null; bt.AU.sfx('blip', 600); bt.AU.sfx('sizzle', 1); return; }
      if (h && h.plate && !h.dish && (pot.done || pot.burnt)) { h.dish = pot.burnt ? '焦掉的东西' : this.match(pot.items); pot.items = []; pot.done = false; pot.burnt = false; pot.cook = 0; return; }
      if (!h && pot.burnt) { pot.items = []; pot.burnt = false; pot.cook = 0; bt.bark('倒掉了。'); return; } }
    if (this.near(this.ST.plates) && !h && this.plates.clean > 0) { this.plates.clean--; me.hold = { plate: true, dish: null }; return; }
    if (this.near(this.ST.pass, 140) && h && h.plate && h.dish) { const i = this.orders.findIndex(o => o.r.n === h.dish); if (i >= 0) { const o = this.orders.splice(i, 1)[0]; this.served++; this.unlock(); bt.addFood(o.r.n); bt.addKill(160, 40, o.r === SPICY ? 500 : 150); bt.AU.sfx('serve', 1); this.kfx(this.ST.pass.x, this.ST.pass.y - 20, 0xffd23a, 22, 0, 420); this.kfx(this.ST.pass.x, this.ST.pass.y - 20, 0xffffff, 10, 3, 300); this.kpopText(this.ST.pass.x, this.ST.pass.y - 80, '出餐！+' + (o.r === SPICY ? 500 : 150), '#ffe066'); this.s.cameras.main.shake(90, .003); if (o.r === SPICY) { bt.addAch('spicy'); bt.bark('这才叫辣！……水，给我水。'); } else bt.bark(Phaser.Utils.Array.GetRandom(['出餐！好评！', '又一份！', '你上辈子是不是开饭馆的？'])); } else { this.failed++; bt.AU.sfx('miss'); bt.bark(h.dish === '焦掉的东西' ? '……这个不能端出去吧。' : '没人点这个！'); } this.plates.dirty++; me.hold = null; return; }
    if (h && !h.plate && this.atShelf()) { this.stock[h.ing]++; me.hold = null; return; }
    const ctr = this.counters.filter(c => this.near(c, 100)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
    if (ctr) { if (h && !ctr.item) { ctr.item = h; me.hold = null; bt.AU.sfx('blip', 700); } else if (!h && ctr.item) { me.hold = ctr.item; ctr.item = null; bt.AU.sfx('blip', 900); } else if (h && h.plate && !h.dish && ctr.item && !ctr.item.plate) { bt.bark('盘子要拿到煮好的锅前面盛。'); } }
  }
  holdWork(dt: number) {
    const me = this.me, bt = BT();
    if (this.near(this.ST.board) && this.board && !this.board.chopped) { { const q = this.board.prog; this.board.prog += dt; if (Math.floor(q / .22) !== Math.floor(this.board.prog / .22)) bt.AU.sfx('chop', .8); } if (this.board.prog > 1.2) { this.board.chopped = true; bt.AU.sfx('ding', .6); } }
    if (this.near(this.ST.sink) && this.plates.dirty > 0 && me.work > 1) { me.work = 0; this.plates.dirty--; this.plates.clean++; bt.AU.sfx('pop', .8); }
    if (this.near(this.ST.door) && me.work > 2) { me.work = 0; for (const k in this.stock) this.stock[k] = Math.max(this.stock[k], 4); bt.AU.sfx('gate'); bt.bark('补货完成！'); }
    const pot = this.pots.find(p => this.near(p, 120)); if (pot && pot.fire > 0 && me.work > 1.4) { pot.fire = 0; me.work = 0; pot.items = []; pot.cook = 0; bt.bark('……呼。灭了。'); }
  }
  match(items: string[]) { const key = (a: string[]) => a.slice().sort().join(','); for (const r of [...REC, SPICY]) if (key(r.need) === key(items)) return r.n; return '黑暗料理'; }
  cook(dt: number) {
    for (const p of this.pots) { if (!p.items.length || p.done && !p.burnt && false) continue; if (this.event === '停电' || p.fire > 0) continue; if (p.burnt) continue;
      const r = [...REC, SPICY].find(r => r.n === this.match(p.items)); const need = r ? r.t : 6; const rate = [0, .5, 1, 1.7][p.heat];
      p.cook += dt * rate; if (!p.done && p.cook >= need) { p.done = true; BT().AU.sfx('ding', .9); }
      if (p.done && !(p as any).dingT) { (p as any).dingT = 1; this.kfx(p.x, p.y - 20, 0x9affb0, 14, 3, 260); this.kpopText(p.x, p.y - 140, '熟了 ✓ 快盛！', '#9affb0'); } if (!p.done) (p as any).dingT = 0;
      if (p.done && p.cook >= need + (p.heat === 3 ? 3 : p.heat === 2 ? 7 : 14)) { p.burnt = true; this.kfx(p.x, p.y - 20, 0x2a2020, 14, 1, 200); p.done = false; this.burnt++; BT().bark('糊了！火太大了——'); } }
  }
  // ---- Dream works for you: tell her what to do (voice, buttons or keys) and she does it, step by step ----
  recHold = false; pdown = false; early = ''; earlyT: any = 0; dAnimK = '';
  initVoice() { const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!SR || (window as any).claude) { this.micOk = false; return; }
    try { const r = new SR(); r.lang = (window as any).__EN ? 'en-GB' : 'zh-CN'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 3;
      r.onresult = (e: any) => { const last = e.results[e.results.length - 1]; if (!last) return; const raw = last[0].transcript, fin = last.isFinal; this.heard = raw; this.heardT = 4; { const dd: any = this.dr; dd.emo = '👂'; dd.emoT = Math.max(dd.emoT || 0, .5); }
        // low latency: don't wait for Chrome to close the sentence. The live text is acted on as soon as the new part holds a whole command
        // (a dish, an ingredient with a verb, or a one-word job), or when it stops changing; whatever was already acted on is not repeated.
        const nz = (x: string) => x.replace(/[\s，。！？、,.!?]/g, ''), cur = nz(raw); if (this.early && !cur.startsWith(this.early.slice(0, Math.max(1, this.early.length - 1)))) this.early = '';
        const fresh = cur.slice(this.early.length); clearTimeout(this.earlyT);
        if (fin) { this.early = ''; if (fresh.length) this.hear(fresh); return; } if (!fresh.length) return;
        const ing = /牛奶|奶|可可|辣椒|汤底|高汤|肉|面|番茄|蔬菜|青菜|菜|milk|cocoa|chili|broth|meat|noodle|veg|tomato/.test(fresh), verb = /拿|取|热|煮|放|下锅|加|切|get|grab|heat|put|add|chop/.test(fresh);
        const whole = (ing && verb) || /热可可|热牛奶|饺子|番茄鸡蛋面|布丁|牛肉汤|酸甜苦辣|拉面|出餐|上菜|端出去|洗盘子|洗碗|补货|灭火|着火|倒掉|盛菜|装盘|起锅|停|等等|算了|快点|第一单|这单|serve|wash|restock|stop|wait/.test(fresh);
        this.earlyT = setTimeout(() => { if (this.finished) return; this.early = cur; this.hear(fresh); }, whole ? 120 : 600); };
      r.onerror = (e: any) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.micOk = false; BT().bark('麦克风没打开——点右边的指令也一样，我都听得懂。'); } this.listening = false; };
      r.onend = () => { this.listening = false; if (!this.finished && this.micOk && this.s.scene.isActive()) this.s.time.delayedCall(250, () => { if (!this.finished && this.micOk && !this.listening) this.listen(true); }); }; this.rec = r; } catch (e) { this.micOk = false; } }
  listen(on: boolean) { if (!this.rec || !this.micOk) { if (on) BT().bark('这里用不了语音（要用电脑上的 Chrome 打开 GitHub 那个链接）。点右边的指令也行。'); return; }
    try { if (on && !this.listening) { if (!(window as any).__micTold) { (window as any).__micTold = true; BT().bark('第一次会问你能不能用麦克风。说的话由 Chrome 自带的语音识别转成文字（Chrome 会把声音发给 Google 处理），游戏本身不录音、不保存。'); } this.rec.start(); this.listening = true; this.recHold = false; this.heard = ''; } else if (!on && this.listening) { this.rec.stop(); this.recHold = false; } } catch (e) { } }
  // understand what was meant, not just fixed commands: "客人要热可可" makes hot cocoa, "左边那锅好了" plates it,
  // "盘子不够了" washes, "火太大了" turns it down, "你看着办" lets her pick the most useful job. Praise and scolding get an answer too.
  hear(text: string) {
    const d: any = this.dr, t0 = text.toLowerCase().replace(/\s+/g, ''); let any = false, talked = false;
    const R = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    // how you said it
    const praise = /真?棒|厉害|好样|干得好|干得漂亮|不错|太好了|好厉害|谢谢|谢啦|辛苦|爱你|聪明|可爱|优秀|完美|牛|赞|nice|good|great|thanks|thank|love|awesome|welldone|perfect|amazing/.test(t0);
    const blame = /(?<!慢)慢(?!慢|点|一点)|笨|蠢|慢死|太慢|好慢|怎么搞|搞什么|搞错|弄错|错了|又糊|差劲|捣乱|气死|烦死|不对|别闹|你行不行|靠谱点|bad|stupid|slow|wrong|terrible|useless|idiot/.test(t0);
    if (praise && !blame) { d.mood = Math.min(3, (d.mood || 0) + 1); d.emo = '❤'; d.emoT = 1.8; talked = true; this.dsay(R(['嘿嘿，那当然～', '被夸了！我要再快一点！', '你也很厉害啊，主厨。', '记下了：今天又被夸了一次。', '（得意地转了一圈锅铲）', '不客气～跟你一起做饭很开心。'])); BT().AU.sfx('sparkle', .6); }
    if (blame) { d.mood = Math.max(-3, (d.mood || 0) - 1); d.emo = d.mood <= -2 ? '😤' : '💦'; d.emoT = 1.8; talked = true; this.dsay(d.mood <= -2 ? R(['再凶我就罢工了……（嘴上这么说，还是乖乖去干活了）', '哼！……好啦，我认真做。']) : R(['……好啦好啦，我认真一点。', '明明是你指挥的嘛！……不过我会注意的。', '对不起嘛，下一锅一定不糊。', '（委屈地瘪了瘪嘴，然后加快了动作）'])); d.hurry = 5; }
    if (/快|赶紧|抓紧|麻利|hurry|quick|faster|asap/.test(t0)) { d.hurry = 7; talked = true; if (!praise && !blame) this.dsay(R(['冲冲冲！', '收到，加速！', '我跑起来了！'])); }
    if (/你好|嗨|哈喽|^hi|hello|hey/.test(t0) && t0.length < 8) { talked = true; this.dsay(R(['嗨，主厨！今天想做什么？', '我在呢～', '你好呀，要我做什么？'])); }
    if (/累不累|累吗|累了|tired/.test(t0)) { talked = true; this.dsay(R(['不累！做完这单再喝热可可。', '有一点……不过跟你一起就还好。'])); }
    { const CH: [RegExp, string[]][] = [
        [/你是谁|你叫什么|名字|whoareyou|yourname/, ['我是 Dream 呀，今晚你的副厨。', '叫我 Dream 就行～']],
        [/喜欢吃|爱吃|最喜欢|favorite|favourite/, ['我最喜欢辣椒炒肉！不过今晚先做客人的。', '热可可！多放可可粉的那种。']],
        [/饿|好香|好吃|偷吃|hungry|smellsgood|yummy/, ['好香……我能偷吃一口吗？', '做完这单我们也吃一碗吧！']],
        [/对不起|抱歉|sorry/, ['没关系啦～', '哎呀，不用道歉，我们继续！']],
        [/加油|冲啊|comeon|letsgo|yougotthis/, ['加油加油！', '一起冲！']],
        [/唱|歌|sing|song/, ['（哼起了一段跑调的圣诞旋律）', '等收工了我给你唱！']],
        [/圣诞|christmas|xmas/, ['圣诞快乐，主厨！', '在厨房过圣诞节，也挺好的。']],
        [/雪|冷|曼城|曼彻斯特|snow|cold|manchester/, ['外面雪好大……厨房里暖和多了。', '曼城的冬天好冷，还好有灶台。']],
        [/哈哈|嘿嘿|好笑|lol|haha/, ['笑什么嘛～（自己也笑了）', '嘿嘿。']],
        [/困|晚安|想睡|sleepy|goodnight/, ['再坚持一下，做完去看烟花！', '别睡别睡，客人还在等！']],
        [/作业|论文|考试|ddl|deadline|报告|homework|exam|essay/, ['今晚不许想作业！', '先做饭，deadline 明天再说……吧？']],
        [/机器人|robot|ros|代码|code|debug/, ['要是有个机器人帮我们洗碗就好了。', '这厨房要是能写个自动化脚本……']],
        [/好玩|开心|fun|happy/, ['我也觉得！', '跟你一起做饭很开心～']],
        [/你在干嘛|在干什么|whatareyoudoing/, ['在干活呀！你要我换别的事吗？', '在忙着呢，你说下一步做什么？']]];
      for (const [re, L] of CH) if (re.test(t0)) { talked = true; this.dsay(R(L)); break; } }
    // what you want done (several things in one sentence are fine)
    const parts = t0.split(/然后|再来|再|接着|之后|顺便|，|,|。|；|and|then/).filter(Boolean);
    const ingOf = (x: string) => { const M: [RegExp, string][] = [[/牛奶|奶|milk/, 'milk'], [/可可粉|可可|cocoa|chocolate/, 'cocoa'], [/辣椒|chili|pepper/, 'chili'], [/汤底|高汤|broth|stock/, 'broth'], [/肉|meat|beef|pork/, 'meat'], [/面粉|面条|面团|面|noodle|flour|dough/, 'noodle'], [/番茄|蔬菜|青菜|菜|veg|tomato/, 'veg']]; for (const [re, k] of M) if (re.test(x)) return k; return ''; };
    const dishOf = (x: string) => { const A: [RegExp, string][] = [[/热可可|可可饮|hotcocoa|hotchocolate/, '热可可'], [/热牛奶|热奶|hotmilk|warmmilk/, '热牛奶'], [/饺子|dumpling/, '饺子'], [/番茄鸡蛋面|番茄面|鸡蛋面|tomato.*noodle/, '番茄鸡蛋面'], [/布丁|pudding/, '约克郡布丁'], [/牛肉汤|beefsoup/, '牛肉汤'], [/酸甜苦辣|辣汤|spicysoup|sweet.*sour/, '酸甜苦辣汤'], [/变态辣|拉面|ramen/, '变态辣拉面']];
      for (const [re, n] of A) if (re.test(x)) { const r = [...REC, SPICY].find(q => q.n === n); if (r && (REC.slice(0, this.unl).includes(r) || (r === SPICY && this.spicyOn) || this.tut)) return r; if (r) return { off: r }; } return null; };
    // which pot: left / right, number one / two, first / second, "the other one", or by what is in it ("牛奶那锅", "煮可可的锅")
    const side = (x: string) => { if (/左|一号|1号|第一|头一个|left|firstpot|potone/.test(x)) return 0; if (/右|二号|2号|第二|right|secondpot|pottwo/.test(x)) return 1;
      if (/另一|另外|别的锅|other/.test(x)) { const last = d.lastPot ?? 0; return 1 - last; }
      if (/锅/.test(x)) { const ing = ingOf(x), dish: any = dishOf(x); const i = this.pots.findIndex(q => q.items.length && ((ing && q.items.some((it: string) => it.replace('*', '') === ing)) || (dish && !dish.off && this.match(q.items) === dish.n))); if (i >= 0) return i; }
      return undefined; };
    for (const x of parts) {
      const ing = ingOf(x), dish: any = dishOf(x), sd = side(x);
      if (/等一下|等等|先别|停下|停|算了|取消|别做了|wait|stop|holdon|cancel/.test(x)) { this.cancel(); any = true; continue; }
      if (/着火|火灾|灭火|起火|fire!|onfire|extinguish/.test(x)) { this.order({ k: 'fire' }, '灭火'); any = true; continue; }
      if (/火太大|火大了|小火|调小|关小|关火|保温|turndown|lowheat/.test(x)) { this.order({ k: 'heat', p: sd, lv: 1 }, '调小火'); any = true; continue; }
      if (/盘子|碗|dish|plate/.test(x) && /洗|不够|没了|没有|脏|用完|wash|dirty|outof|nomore/.test(x)) { this.order({ k: 'wash' }, '洗盘子'); any = true; continue; }
      if (/洗|wash/.test(x)) { this.order({ k: 'wash' }, '洗盘子'); any = true; continue; }
      if (/补货|进货|没货|不够了|没了|用完|快没|restock|runout|runningout/.test(x)) { this.order({ k: 'restock' }, '补货'); any = true; continue; }
      if (/盛|装盘|起锅|倒出来|倒盘子|倒到盘|倒碗里|plateit|dishup/.test(x) && !/倒掉|倒了吧/.test(x)) { this.order({ k: 'plate', p: sd }, '盛菜'); any = true; continue; }
      if (/出餐|上菜|端出去|端上|端过去|端走|送过去|送餐|送出去|serve|takeitout|deliver/.test(x)) { this.order({ k: 'serve' }, '出餐'); any = true; continue; }
      if (/倒菜|倒进|倒入|倒到锅|倒锅里|放进锅|下锅/.test(x)) { const ing2 = ing === 'veg' && !/蔬菜|青菜|番茄|veg|tomato/.test(x) ? '' : ing; if (ing2 && !(d.carry && d.carry.ing === ing2)) this.order({ k: 'fetch', ing: ing2 }, '拿' + ING[ing2].n); this.order({ k: 'pot', p: sd }, '下锅'); any = true; continue; }
      if (/倒掉|倒了吧|倒了|把锅倒|糊了|焦了|清锅|清空|清掉|扔了|扔掉|dump|burnt|empty|throwitaway/.test(x)) { this.order({ k: 'dump', p: sd }, '倒掉'); any = true; continue; }
      if (dish && dish.off) { this.dsay('「' + dish.off.n + '」还没上菜单呢，客人点了再做吧。'); any = true; continue; }
      if (dish) { this.make(dish); any = true; continue; }
      if (/出餐|上菜|端出去|端上|端过去|端走|送过去|送餐|送出去|serve|takeitout|deliver/.test(x)) { this.order({ k: 'serve' }, '出餐'); any = true; continue; }
      if (/盛|装盘|起锅|好了|熟了|plate|ready|done/.test(x) && !ing) { this.order({ k: 'plate', p: sd }, '盛菜'); any = true; continue; }
      if (/热|加热|煮|开火|大火|烧|heat|warm|boil|cook/.test(x)) { if (ing) { this.order({ k: 'fetch', ing }, '拿' + ING[ing].n); this.order({ k: 'pot', p: sd }, '下锅'); } this.order({ k: 'heat', p: sd, lv: 3 }, '开大火'); any = true; continue; }
      if (/切|剁|chop|cut|slice|dice/.test(x)) { if (ing && !(d.carry && d.carry.ing === ing)) this.order({ k: 'fetch', ing }, '拿' + ING[ing].n); this.order({ k: 'chop' }, '切'); any = true; continue; }
      if (/放|下锅|倒进|加进|加点|丢进|扔进|锅里|put|add|into|throwin/.test(x)) { if (ing && !(d.carry && d.carry.ing === ing)) this.order({ k: 'fetch', ing }, '拿' + ING[ing].n); this.order({ k: 'pot', p: sd }, '下锅'); any = true; continue; }
      if (/第一单|这单|那单|客人点|订单|上面那个|order/.test(x)) { this.makeFirst(); any = true; continue; }
      if (ing) { this.order({ k: 'fetch', ing }, '拿' + ING[ing].n); any = true; continue; }
      if (/帮我|帮忙|帮一下|你看着办|随便|你来|自由发挥|做点什么|干活|别闲着|动起来|help|whatever|yourcall|dosomething|getbusy/.test(x)) { this.auto(); any = true; continue; }
    }
    if (!any && !talked) { const q = /吗|呢|什么|怎么|为什么|哪|谁|几|\?|？|what|why|how|where|who/.test(t0), sh = text.length > 14 ? text.slice(0, 14) + '…' : text;
      this.dsay(q ? R(['这个嘛……等忙完再告诉你！', '「' + sh + '」？让我想想……先把这单做完！', '嗯？你问我呀……我也不知道诶。']) : R(['「' + sh + '」——嗯嗯，我听着呢！', '（点点头）然后呢？要我做什么就直接说～', '哈哈，「' + sh + '」？', '嗯！（手上没停）'])); d.emo = '💬'; d.emoT = 1.2; }
  }
  // "you decide": the most useful job right now
  auto(quiet = false) { const d: any = this.dr; const say = (t: string) => { if (!quiet) this.dsay(t); };
    if (this.pots.some(p => p.fire > 0)) { this.order({ k: 'fire' }, '灭火'); return say('先灭火！'); }
    if ([this.pots[1]].some(p => p.burnt)) { this.order({ k: 'dump' }, '倒掉'); return say('有一锅糊了，我先倒掉。'); }
    if (this.counters.some(c => c.item && c.item.plate && c.item.dish) || (d.carry && d.carry.plate && d.carry.dish)) { this.order({ k: 'serve' }, '出餐'); return say('台面上有做好的，我端出去！'); }
    if ([this.pots[1]].some(p => p.done) && this.plates.clean > 0) { this.order({ k: 'plate' }, '盛菜'); this.order({ k: 'serve' }, '出餐'); return say('锅里好了，我盛出来送过去。'); }
    if (this.plates.clean === 0 && this.plates.dirty > 0) { this.order({ k: 'wash' }, '洗盘子'); return say('没干净盘子了，我去洗。'); }
    const key = (a: string[]) => a.slice().sort().join(','); const cooking = [this.pots[1]].filter(p => p.items.length).map(p => key(p.items));
    const o = this.orders.find(q => !cooking.includes(key(q.r.need)) && ![this.pots[1]].some(p => p.items.length && p.items.every((i: string) => q.r.need.includes(i))));
    if (o && [this.pots[1]].some(p => !p.items.length && !p.burnt)) { this.make(o.r); return; }
    if (this.plates.dirty > 0) { this.order({ k: 'wash' }, '洗盘子'); return say('我去把脏盘子洗了。'); }
    if (Object.values(this.stock).some(v => v <= 1)) { this.order({ k: 'restock' }, '补货'); return say('有食材快没了，我去补货。'); }
    say('现在没什么要做的，我在旁边待命～'); }
  order(st: any, label: string) { const d: any = this.dr; d.q = d.q || []; st.label = label; if (['pot', 'heat', 'plate', 'dump'].includes(st.k)) { st.p = 1; st.mk = false; } /* Dream only ever works her own pot (the right one) */ d.q.push(st); BT().AU.sfx('blip', 1200); if (!d.cur) this.dsay('好，' + label + '！'); }
  cancel() { const d: any = this.dr; d.q = []; d.cur = null; this.dsay('好，先停下。'); }
  make(r: any) { const d: any = this.dr; d.mk = -1; for (const n of r.need) { const raw = n.replace('*', ''); this.order({ k: 'fetch', ing: raw, quiet: true }, '拿' + ING[raw].n); if (n.includes('*')) this.order({ k: 'chop', quiet: true }, '切' + ING[raw].n); this.order({ k: 'pot', mk: true, quiet: true }, '下锅'); }
    this.order({ k: 'heat', mk: true, lv: 3, quiet: true }, '开大火'); this.dsay('「' + r.n + '」交给我：' + r.need.map((n: string) => (n.includes('*') ? '切好的' : '') + ING[n.replace('*', '')].n).join(' + ') + '，煮好你来盛！'); }
  makeFirst() { const o = this.orders[0]; if (!o) { this.dsay('现在没有单子。'); return; } this.make(o.r); }
  dsay(t: string) { const d: any = this.dr; d.say = t; d.sayT = 3.2; }
  dream(dt: number) {
    const d: any = this.dr; d.q = d.q || []; const goTo = (x: number, y: number) => { d.tx = x; d.ty = y; }; const at = () => Math.hypot(d.x - d.tx, d.y - d.ty) < 40;
    const nm = (k: string) => ING[k].n; const freeCtr = () => this.counters.filter(c => !c.item).sort((a, b) => Math.abs(a.x - 960) - Math.abs(b.x - 960))[0];
    const done = (t?: string) => { if (t && !d.cur.quiet) this.dsay(t); else if (t && !d.q.length) this.dsay(t); this.helped++; d.cur = null; d.work = 0; };
    const fail = (t: string) => { this.dsay(t); d.cur = null; d.q = []; d.work = 0; BT().AU.sfx('uiErr', .5); };
    d.sayT = (d.sayT || 0) - dt; d.prog = -1;
    if (!d.cur && d.q.length) { d.cur = d.q.shift(); d.work = 0; }
    const c = d.cur;
    if (!c) { goTo(960, 560); }
    else if (c.k === 'fetch') {
      if (d.carry && !(d.carry.ing === c.ing && !d.carry.plate)) { const f = freeCtr(); if (!f) return fail('台面满了，我手里的东西放不下。'); goTo(f.x, f.y + 70); if (at()) { f.item = d.carry; d.carry = null; } }
      else if (d.carry) done();
      else { const idx = Object.keys(ING).indexOf(c.ing); goTo(179 + idx * 66, 400); if (at()) { if (this.stock[c.ing] <= 0) return fail(nm(c.ing) + '没货了！要不要叫我「补货」？'); this.stock[c.ing]--; d.carry = { ing: c.ing, chopped: false }; done('拿到' + nm(c.ing) + '了。'); } } }
    else if (c.k === 'chop') {
      const B = this.ST.board;
      if (!d.carry) { if (this.board && this.board.chopped) { goTo(B.x + 60, B.y + 80); if (at()) { d.carry = this.board; this.board = null; done('切好了，我拿着。'); } } else if (this.board) { goTo(B.x + 60, B.y + 80); if (at()) { this.board.prog += dt * .9; d.prog = this.board.prog / 1.2; if (this.board.prog > 1.2) { this.board.chopped = true; BT().AU.sfx('ding', .6); } } } else fail('我手里没有要切的东西——先叫我拿肉或者菜。'); }
      else if (!ING[d.carry.ing] || !ING[d.carry.ing].chop) fail(d.carry.plate ? '我端着盘子呢。' : nm(d.carry.ing) + '不用切，可以直接下锅。');
      else if (d.carry.chopped) done('已经切好了。');
      else { goTo(B.x + 60, B.y + 80); if (at()) { if (this.board && this.board !== d.chop) { d.prog = 0; return; } if (!this.board) { this.board = { ...d.carry, prog: 0 }; d.chop = this.board; }
          const q = this.board.prog; this.board.prog += dt * .9; d.prog = this.board.prog / 1.2; if (Math.floor(q / .22) !== Math.floor(this.board.prog / .22)) BT().AU.sfx('chop', .6);
          if (this.board.prog > 1.2) { d.carry = { ing: this.board.ing, chopped: true }; this.board = null; d.chop = null; BT().AU.sfx('ding', .6); done(nm(d.carry.ing) + '切好了。'); } } } }
    else if (c.k === 'pot') {
      if (!d.carry || d.carry.plate) return fail('我手里没有能下锅的东西。');
      if (ING[d.carry.ing].chop && !d.carry.chopped) { d.q.unshift({ ...c }); d.cur = { k: 'chop', label: '切', quiet: true }; return; }
      const item = d.carry.ing + (d.carry.chopped ? '*' : ''), need = this.orders[0] ? this.orders[0].r.need : [];
      const ok = (p: any) => !p.burnt && !p.done && !p.fire;
      let p: any = c.mk && d.mk >= 0 ? this.pots[d.mk] : c.p !== undefined ? this.pots[c.p] : (this.pots.find(q => ok(q) && q.items.length && [...q.items, item].every((i: string) => need.includes(i))) || this.pots.find(q => ok(q) && !q.items.length) || this.pots.find(q => ok(q)));
      if (!p || !ok(p)) return fail(p && p.burnt ? '我的锅糊了——先叫我「倒掉」。' : p && p.done ? '我锅里的菜已经好了——先叫我「盛菜」。' : '我的锅占着——先叫我「盛菜」或「倒掉」。');
      if (c.mk && d.mk < 0) d.mk = this.pots.indexOf(p);
      goTo(p.x, p.y + 110); if (at()) { d.lastPot = this.pots.indexOf(p); p.items.push(item); p.cook = 0; d.carry = null; BT().AU.sfx('sizzle', .8); done(nm(item.replace('*', '')) + '放进我的锅了。'); } }
    else if (c.k === 'heat') {
      const p: any = c.mk && d.mk >= 0 ? this.pots[d.mk] : c.p !== undefined ? this.pots[c.p] : (this.pots.find(q => q.items.length && !q.done && !q.burnt) || this.pots[0]);
      goTo(p.x, p.y + 110); if (at()) { p.heat = c.lv; done('我的锅' + (c.lv >= 3 ? '开大火了，熟了我叫你。' : '调成小火了。')); if (c.lv >= 3) d.watch = this.pots.indexOf(p); } }
    else if (c.k === 'plate') {
      const ready: any = c.p !== undefined ? (this.pots[c.p].done ? this.pots[c.p] : null) : this.pots.find(q => q.done);
      if (!d.carry || !d.carry.plate) { if (d.carry) { const f = freeCtr(); if (!f) return fail('台面满了。'); goTo(f.x, f.y + 70); if (at()) { f.item = d.carry; d.carry = null; } return; }
        if (!ready) { const cooking = [this.pots[1]].find(q => q.items.length && !q.burnt); if (!cooking) return fail(this.pots[1].burnt ? '锅糊了，没东西可盛——叫我「倒掉」。' : '锅里还没有煮好的菜。'); goTo(cooking.x, cooking.y + 110); d.prog = 0; if (!d.waitSaid) { d.waitSaid = true; this.dsay('还没熟——我在锅边等着，一熟就盛！'); } return; }
        d.waitSaid = false; if (this.plates.clean <= 0) { if (this.plates.dirty > 0) { this.dsay('没干净盘子了，我先洗一个！'); d.q = [{ k: 'wash', label: '洗盘子' }, c, ...(d.q || [])]; d.cur = null; return; } return fail('一个盘子都没有了……'); } goTo(this.ST.plates.x - 80, this.ST.plates.y - 40); if (at()) { this.plates.clean--; d.carry = { plate: true, dish: null }; } }
      else if (!d.carry.dish) { if (!ready) { const cooking = [this.pots[1]].find(q => q.items.length && !q.burnt); if (!cooking) return fail('锅里还没有煮好的菜。'); goTo(cooking.x, cooking.y + 110); return; }
        goTo(ready.x, ready.y + 110); if (at()) { d.carry.dish = this.match(ready.items); ready.items = []; ready.done = false; ready.cook = 0; done('「' + d.carry.dish + '」盛好了。叫我「出餐」，或者你来端。'); } }
      else done(); }
    else if (c.k === 'serve') {
      if (!d.carry || !d.carry.plate || !d.carry.dish) { const ctr = this.counters.find(q => q.item && q.item.plate && q.item.dish); if (!ctr) { if (this.pots.some(q => q.done)) { d.q.unshift({ ...c }); d.cur = { k: 'plate', label: '盛菜', quiet: true }; return; } return fail('还没有盛好的菜可以端。'); }
        if (d.carry) { const f = freeCtr(); if (!f) return fail('台面满了。'); goTo(f.x, f.y + 70); if (at()) { f.item = d.carry; d.carry = null; } return; }
        goTo(ctr.x, ctr.y + 70); if (at()) { d.carry = ctr.item; ctr.item = null; } }
      else { goTo(this.ST.pass.x + 120, this.ST.pass.y - 70); if (at()) { const dish = d.carry.dish; d.carry = null; this.serve(dish, true); done(); } } }
    else if (c.k === 'dump') { const b = c.p !== undefined ? this.pots[c.p] : (this.pots.find(q => q.burnt) || this.pots.find(q => q.items.length && !q.done)); if (!b || !b.items.length) return done('锅是空的。'); goTo(b.x, b.y + 110); if (at()) { b.items = []; b.burnt = false; b.done = false; b.cook = 0; done((b === this.pots[0] ? '左' : '右') + '锅倒掉了。'); } }
    else if (c.k === 'wash') { if (this.plates.dirty <= 0) { goTo(this.ST.sink.x - 80, this.ST.sink.y + 60); if (at()) { d.work += dt; d.prog = d.work / .8; if (d.work > .8) { d.work = 0; done('盘子都是干净的，我顺手擦了一遍～'); } } return; } goTo(this.ST.sink.x - 80, this.ST.sink.y + 60); if (at()) { d.work += dt; d.prog = d.work / 1.4; if (d.work > 1.4) { d.work = 0; this.plates.dirty--; this.plates.clean++; BT().AU.sfx('pop', .7); if (this.plates.dirty <= 0) done('盘子洗完了（干净的有 ' + this.plates.clean + ' 个）。'); } } }
    else if (c.k === 'restock') { goTo(this.ST.door.x + 80, this.ST.door.y); if (at()) { d.work += dt; d.prog = d.work / 2; if (d.work > 2) { for (const k in this.stock) this.stock[k] = Math.max(this.stock[k], 4); done('补好货了。'); } } }
    else if (c.k === 'fire') { const f = this.pots.find(q => q.fire > 0); if (!f) return done('没着火呀。'); goTo(f.x, f.y + 110); if (at()) { d.work += dt; d.prog = d.work / 2; if (d.work > 2) { f.fire = 0; f.items = []; f.cook = 0; done('火灭了！'); } } }
    else d.cur = null;
    // she keeps an eye on the pot she turned up: tells you when it is done
    if (d.watch !== undefined && d.watch >= 0) { const p = this.pots[d.watch]; if (p.done) { p.heat = 1; this.dsay('我的锅好了，调成小火保温了！叫我「盛菜」，或者你拿盘子来盛。'); d.watch = -1; } else if (!p.items.length) d.watch = -1; }
    d.hurry = Math.max(0, (d.hurry || 0) - dt); d.emoT = Math.max(0, (d.emoT || 0) - dt); const spd = 540 * (1 + (d.hurry > 0 ? .35 : 0) + (d.mood || 0) * .04);
    const dx = d.tx - d.x, dy = d.ty - d.y, l = Math.hypot(dx, dy); if (l > 5) { d.x += dx / l * Math.min(l, spd * dt); d.y += dy / l * Math.min(l, spd * dt); }
  }
  // a dish reaches the pass (from you or from Dream)
  serve(dish: string, byDream = false) { const bt = BT(); const i = this.orders.findIndex(o => o.r.n === dish);
    if (i >= 0) { const o = this.orders.splice(i, 1)[0]; this.served++; this.unlock(); bt.addFood(o.r.n); bt.addKill(160, 40, o.r === SPICY ? 500 : 150); bt.AU.sfx('serve', 1); this.kfx(this.ST.pass.x, this.ST.pass.y - 20, 0xffd23a, 22, 0, 420); this.kpopText(this.ST.pass.x, this.ST.pass.y - 80, '出餐！+' + (o.r === SPICY ? 500 : 150), '#ffe066'); this.s.cameras.main.shake(90, .003); if (byDream) this.dsay('「' + dish + '」送出去了！'); }
    else { this.failed++; bt.AU.sfx('miss'); this.dsay(dish === '焦掉的东西' ? '……这个不能端出去吧。' : '没人点「' + dish + '」！'); }
    this.plates.dirty++; }
  finish() { try { this.rec && this.rec.abort(); } catch (e) { } this.finished = true; TL(FEST_TL); if (this.helped) BT().bark('收工！这局我帮了 ' + this.helped + ' 次手～'); this.s.time.delayedCall(600, () => { this.c.destroy(); this.done({ served: this.served, burnt: this.burnt, failed: this.failed, score: this.served * 150 - this.failed * 50 }); }); }
  nextStep(): string {
    if (this.finished || !this.orders.length) return ''; const me = this.me, h = me.hold, r = this.orders[0].r, need: string[] = r.need, nm = (n: string) => (n.includes('*') ? '切好的' : '') + ING[n.replace('*', '')].n;
    if (h && h.plate && h.dish) return h.dish === r.n || this.orders.some(o => o.r.n === h.dish) ? '把「' + h.dish + '」送到下面的出餐口，按 E' : '这盘不是客人点的——放到台面上，或者送去出餐口再说';
    const pot = this.pots.find(p => !p.burnt && p.items.length && p.items.every(i => need.includes(i))) || this.pots.find(p => !p.items.length && !p.burnt);
    if (this.pots.some(p => p.burnt)) return '有锅糊了：站到糊锅旁按 E 把它倒掉';
    if (!pot) return '两口锅都被占了：先把锅里的菜盛出来';
    const missing = need.filter(n => !pot.items.includes(n));
    if (!missing.length) { if (!pot.done) return '「' + r.n + '」在锅里煮着——等锅上出现 ✓'; if (h && h.plate) return '端着空盘子走到锅边，按 E 把「' + r.n + '」盛出来'; if (h) return '先把手里的东西放到台面上，再去右下角拿干净盘子'; return this.plates.clean ? '去右下角拿一个干净盘子（按 E），再去锅边盛' : '没有干净盘子了：去洗碗池按住 J 洗一个'; }
    const m = missing[0], raw = m.replace('*', ''), chop = m.includes('*');
    if (h && !h.plate && h.ing === raw) { if (chop && !h.chopped) return '把' + ING[raw].n + '放到砧板上，按住 J 切'; return '把' + nm(m) + '放进' + (pot === this.pots[0] ? '左边' : '右边') + '那口锅（按 E）'; }
    if (this.board && this.board.ing === raw) return this.board.chopped ? '从砧板上把切好的' + ING[raw].n + '拿起来（按 E）' : '站在砧板前按住 J，把' + ING[raw].n + '切完';
    if (h) return '手里的东西先放到台面上（按 E），空出手来';
    return '「' + r.n + '」还差' + nm(m) + '：去左上的食材架拿' + ING[raw].n + '（站在它下面按 E）';
  }
  draw() {
    const g = this.g, S = this.ST; g.clear(); let ti = 0; const T = (x: number, y: number, s: string, c = '#ffffff') => { const tx = this.tl[ti++]; if (tx) { const dark = lum(c) < .45; tx.setOrigin(.5).setFontSize(24).setAlpha(1).setWordWrapWidth(null as any).setBackgroundColor('').setPadding(0, 0).setPosition(x, y).setText(s).setColor(c).setStroke(dark ? '#fffaf0' : '#1a1a3a', dark ? 5 : 6).setVisible(true); } };
    const t = this.s.time.now / 1000, dt = Math.min(.05, Math.max(0, t - (this.lt || t))); this.lt = t;
    g.fillStyle(0xe8d0a8, 1); for (let y = 200; y < 1020; y += 80) for (let x = (y / 80 % 2) * 80; x < W; x += 160) g.fillRect(x, y, 80, 80);
    // warm string lights along the top of the kitchen
    g.lineStyle(3, 0x5a3a2a, .8); for (let x = 0; x < W; x += 120) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 60, 168); g.lineTo(x + 120, 150); g.strokePath(); }
    for (let i = 0; i < 32; i++) { const x = 30 + i * 60, y = 150 + (i % 2 ? 16 : 6), on = .55 + .45 * Math.sin(t * 3 + i * 1.7); const c = [0xff5a5a, 0xffd23a, 0x6ad8ff, 0x8aff9a][i % 4]; g.fillStyle(c, .18 * on).fillCircle(x, y, 18); g.fillStyle(c, .6 + .4 * on).fillCircle(x, y, 7); }
    g.fillStyle(0x8a5a3a, 1).fillRoundedRect(120, 200, 500, 160, 14); T(370, 186, '食材架（站在下面按 E 拿）', '#3a2a1a'); Object.keys(ING).forEach((k, i) => { g.fillStyle(0xf6e6c8, 1).fillRoundedRect(150 + i * 66, 236, 58, 64, 10); food(g, k, 179 + i * 66, 266, .9); T(179 + i * 66, i % 2 ? 342 : 320, ING[k].n, '#fff2c0'); T(179 + i * 66, 222, '×' + this.stock[k], '#fff2c0'); }); if (this.atShelf() && !this.me.hold) { const ix = Math.round(Phaser.Math.Clamp((this.me.x - 179) / 66, 0, Object.keys(ING).length - 1)); g.lineStyle(6, 0xffe066, 1).strokeRoundedRect(146 + ix * 66, 232, 66, 72, 12); }
    g.fillStyle(0xd8b07a, 1).fillRoundedRect(S.board.x - 90, S.board.y - 60, 180, 120, 16); if (this.board) { food(g, this.board.ing, S.board.x, S.board.y - 6, 1.1, this.board.chopped); g.fillStyle(0x3a2a1a, 1).fillRect(S.board.x - 60, S.board.y + 44, 120, 8); g.fillStyle(0x5aff9a, 1).fillRect(S.board.x - 60, S.board.y + 44, 120 * Math.min(1, this.board.prog / 1.2), 8); }
    T(S.board.x, S.board.y - 86, '砧板', '#3a2a1a');
    for (const p of this.pots) { g.fillStyle(0x3a3a4a, 1).fillRoundedRect(p.x - 100, p.y - 70, 200, 150, 16);
      if (this.event !== '停电') { const hc = [0, 0xffb04a, 0xff7a2a, 0xff3a1a][p.heat]; g.fillStyle(hc, .25).fillCircle(p.x, p.y + 50, 30 + p.heat * 8); for (let f = -1; f <= 1; f++) { const fl = 18 + p.heat * 10 + Math.sin(t * 14 + f * 2 + p.x) * 6; g.fillStyle(hc, .95).fillTriangle(p.x + f * 22 - 12, p.y + 66, p.x + f * 22 + 12, p.y + 66, p.x + f * 22 + Math.sin(t * 9 + f) * 4, p.y + 66 - fl); g.fillStyle(0xffe07a, .9).fillTriangle(p.x + f * 22 - 6, p.y + 66, p.x + f * 22 + 6, p.y + 66, p.x + f * 22, p.y + 66 - fl * .55); } }
      if (p.items.length && !p.burnt && this.event !== '停电' && Math.random() < dt * (2 + p.heat * 3)) this.kfx(p.x, p.y - 30, 0xffffff, 1, 1, 60);
      if (p.burnt && Math.random() < dt * 6) this.kfx(p.x, p.y - 30, 0x3a3030, 1, 1, 70);
      g.fillStyle(p.burnt ? 0x2a1a1a : 0x8a9ab8, 1).fillEllipse(p.x, p.y, 150, 90); if (!p.burnt) { if (p.items.length) g.fillStyle(p.items.some(i => i === 'cocoa') ? 0x7a4a2a : p.items.some(i => i === 'milk') ? 0xf4f0e8 : 0xd8a868, 1).fillEllipse(p.x, p.y, 124, 66); p.items.forEach((it, j) => food(g, it.replace('*', ''), p.x + (j - (p.items.length - 1) / 2) * 30, p.y + Math.sin(t * 6 + j) * 3, .5, it.includes('*'))); if (p.items.length && this.event !== '停电') for (let b = 0; b < 2 + p.heat; b++) { const u = (t * (1 + p.heat * .5) + b * .37) % 1; g.fillStyle(0xffffff, .5 * (1 - u)).fillCircle(p.x - 50 + ((b * 37) % 100), p.y + 18 - u * 30, 3 + u * 5); } if (p.done) g.lineStyle(6, 0x9affb0, .5 + .4 * Math.sin(t * 8)).strokeEllipse(p.x, p.y, 168, 104); } if (p.fire > 0) { g.fillStyle(0xff5a1a, .9).fillTriangle(p.x - 60, p.y, p.x, p.y - 140, p.x + 60, p.y); g.fillStyle(0xffd23a, .9).fillTriangle(p.x - 30, p.y, p.x, p.y - 90, p.x + 30, p.y); }
      T(p.x, p.y - 100, (p === this.pots[0] ? '你的锅 · ' : 'Dream 的锅 · ') + (p.items.length ? p.items.map(i => ING[i.replace('*', '')].n).join('+') : '空锅') + (p.done ? ' ✓' : p.burnt ? ' 焦' : ''), p.done ? '#9affb0' : '#ffffff'); T(p.x, p.y + 104, '火候 ' + ['', '小', '中', '大'][p.heat], '#3a2a1a'); }
    { const pr = this.board ? this.board.prog : 0; if (this.board && pr > this.lastProg + .01 && !this.board.chopped) { if (Math.random() < .5) this.kfx(S.board.x, S.board.y - 10, ING[this.board.ing].c, 2, 0, 220); const ky = S.board.y - 40 - Math.abs(Math.sin(t * 18)) * 40; g.lineStyle(8, 0xc8d0e0, 1).lineBetween(S.board.x + 40, ky, S.board.x + 90, ky - 30); g.lineStyle(10, 0x5a3a2a, 1).lineBetween(S.board.x + 90, ky - 30, S.board.x + 118, ky - 46); } this.lastProg = pr; }
    g.fillStyle(0x9ad8ff, 1).fillRoundedRect(S.sink.x - 90, S.sink.y - 60, 180, 120, 20); if (this.plates.dirty > 0 && ((this.near(S.sink) && this.me.work > 0) || ((this.dr as any).cur && (this.dr as any).cur.k === 'wash' && Math.hypot(this.dr.x - S.sink.x + 80, this.dr.y - S.sink.y - 60) < 50)) && Math.random() < dt * 12) this.kfx(S.sink.x, S.sink.y - 20, 0xe8f8ff, 1, 2, 90); T(S.sink.x, S.sink.y - 86, '洗碗池（脏 ' + this.plates.dirty + '）', '#3a2a1a');
    g.fillStyle(0xd8c8b0, 1).fillRoundedRect(S.plates.x - 70, S.plates.y - 40, 140, 80, 20); for (let i = 0; i < Math.min(4, this.plates.clean); i++) plateArt(g, null, S.plates.x, S.plates.y + 4 - i * 8, 1); T(S.plates.x, S.plates.y - 66, '干净盘子 ' + this.plates.clean, '#3a2a1a');
    g.fillStyle(0x5a8a5a, 1).fillRoundedRect(S.pass.x - 200, S.pass.y - 30, 400, 60, 14); T(S.pass.x, S.pass.y - 56, '出餐口', '#3a2a1a');
    g.fillStyle(0x7a5a3a, 1).fillRoundedRect(S.door.x - 60, S.door.y - 80, 120, 160, 14); T(S.door.x, S.door.y - 104, '后门 · 补货', '#3a2a1a');
    // orders on top
    this.orders.forEach((o, i) => { const x = 220 + i * 380; g.fillStyle(o.r === SPICY ? 0xffd0c8 : 0xffffff, 1).fillRoundedRect(x - 170, 20, 340, 120, 14); g.fillStyle(o.t / o.max < .3 ? 0xff5a4a : 0x5aca7a, 1).fillRect(x - 160, 124, 320 * o.t / o.max, 8); T(x, 52, o.r.n, '#3a2a1a'); o.r.need.forEach((n: string, j: number) => { const cx = x - (o.r.need.length - 1) * 30 + j * 60; g.fillStyle(0xfff4e0, 1).fillRoundedRect(cx - 27, 72, 54, 46, 8); food(g, n.replace('*', ''), cx, 95, .72, n.includes('*')); if (n.includes('*')) T(cx + 22, 112, '切', '#c84a3a'); }); });
    for (const c of this.counters) { g.fillStyle(0x9a7a5a, 1).fillRoundedRect(c.x - 80, c.y - 40, 160, 80, 12); g.fillStyle(0xc8a47a, 1).fillRoundedRect(c.x - 72, c.y - 34, 144, 62, 10); if (c.item) { if (c.item.plate) plateArt(g, c.item.dish, c.x, c.y - 4, .9); else food(g, c.item.ing, c.x, c.y - 4, .9, c.item.chopped); T(c.x, c.y + 56, c.item.plate ? (c.item.dish || '空盘子') : ING[c.item.ing].n + (c.item.chopped ? '(切好)' : ''), '#3a2a1a'); } }
    if (!this.counters.some(c => c.item) && !this.tut) T(960, 700, '中间的台面：按 E 可以把手里的东西先放下', '#8a6a4a');
    { const tip = this.nextStep(); if (tip) { const tx = this.tl[ti]; T(960, 196, '下一步：' + tip, '#ffffff'); if (tx) tx.setBackgroundColor('#2a1a10dd').setPadding(14, 6); } }
    // recipe board: every dish is "everything into one pot → cooked ✓ → plate it → pass"
    { const EN = (window as any).__EN, recs = [...REC.slice(0, this.tut ? 2 : this.unl), ...(this.spicyOn ? [SPICY] : [])]; g.fillStyle(0x3a2a1a, .9).fillRoundedRect(16, 386, 570, 50 + recs.length * 26 + 30, 14);
      { const h = this.tl[ti]; T(32, 404, '菜谱 · 写着「切好的」要先上砧板', '#ffe7b0'); if (h) h.setOrigin(0, .5).setFontSize(20); }
      recs.forEach((r, i) => { const parts = r.need.map((n: string) => (n.includes('*') ? '切好的' : '') + ING[n.replace('*', '')].n); const tx = this.tl[ti]; T(32, 432 + i * 26, r.n + (EN ? ': ' : '：') + parts.join(' + '), '#ffffff'); if (tx) tx.setOrigin(0, .5).setFontSize(18); });
      const last = this.tl[ti]; T(32, 436 + recs.length * 26, '每道菜（包括热可可）都要：食材放进同一口锅 → 煮到 ✓ → 拿干净盘子去锅边盛 → 送到出餐口', '#9affb0'); if (last) last.setOrigin(0, .5).setFontSize(18); }
    // the command panel on the right: say it, click it, or press the key
    { const d: any = this.dr, PX = 1532, PW = 376, ING_K = Object.keys(ING); g.fillStyle(0x2a3a5a, .94).fillRoundedRect(PX, 206, PW, 360, 16);
      { const h = this.tl[ti]; T(PX + PW / 2, 228, '指挥 Dream：点按钮，或按按钮上标的键', this.listening ? '#ff9ad0' : '#ffe7b0'); if (h) h.setFontSize(19); }
      this.btns = []; const B = (x: number, y: number, w: number, hh: number, label: string, key: string, fn: () => void, col = 0x4a5a8a) => { g.fillStyle(col, 1).fillRoundedRect(x, y, w, hh, 10); const tx = this.tl[ti]; T(x + w / 2, y + hh / 2, key ? label + ' [' + key + ']' : label, '#ffffff'); if (tx) tx.setFontSize(17); this.btns.push({ x, y, w, h: hh, c: fn }); };
      { const h = this.tl[ti]; T(PX + 26, 268, '拿', '#ffe7b0'); if (h) h.setFontSize(18); }
      ING_K.forEach((k, i) => { const x = PX + 46 + i * 46; g.fillStyle(0xf6e6c8, 1).fillRoundedRect(x, 248, 42, 40, 8); food(g, k, x + 21, 268, .55); const tx = this.tl[ti]; T(x + 21, 298, (i + 1) + ' ' + ING[k].n, '#c8d0e8'); if (tx) tx.setFontSize(12); this.btns.push({ x, y: 248, w: 42, h: 40, c: () => this.order({ k: 'fetch', ing: k }, '拿' + ING[k].n) }); });
      const CM: [string, string, () => void][] = [['切菜', 'Q', () => this.order({ k: 'chop' }, '切')], ['下锅', 'F', () => this.order({ k: 'pot' }, '下锅')], ['开大火', 'R', () => this.order({ k: 'heat', lv: 3 }, '开大火')], ['盛菜', 'T', () => this.order({ k: 'plate' }, '盛菜')], ['出餐', 'G', () => this.order({ k: 'serve' }, '出餐')], ['倒掉', 'N', () => this.order({ k: 'dump' }, '倒掉')], ['洗盘子', 'X', () => this.order({ k: 'wash' }, '洗盘子')], ['补货', 'B', () => this.order({ k: 'restock' }, '补货')], ['灭火', 'Z', () => this.order({ k: 'fire' }, '灭火')]];
      CM.forEach(([l, key, fn], i) => B(PX + 12 + (i % 3) * 119, 318 + Math.floor(i / 3) * 44, 113, 38, l, key, fn));
      B(PX + 12, 452, 260, 38, '做第一单「' + (this.orders[0] ? this.orders[0].r.n : '—') + '」', 'C', () => this.makeFirst(), 0x5a8a5a); B(PX + 280, 452, 84, 38, '取消', '⌫', () => this.cancel(), 0x8a4a5a);
      const steps = [d.cur, ...(d.q || [])].filter(Boolean).map((q: any) => q.label); { const h = this.tl[ti]; T(PX + PW / 2, 512, steps.length ? '正在：' + steps.slice(0, 4).join(' → ') + (steps.length > 4 ? ' …' : '') : 'Dream 在等你吩咐', steps.length ? '#9affb0' : '#c8d0e8'); if (h) h.setFontSize(17).setWordWrapWidth(PW - 20); }
      if (this.heardT > 0) { this.heardT -= dt; const h = this.tl[ti]; T(PX + PW / 2, 544, '你说：' + this.heard, '#ffd0f0'); if (h) h.setFontSize(16); }
      if (d.emoT > 0) { const tx = this.tl[ti]; T(d.x + 70, d.y - 200 - (1.8 - d.emoT) * 30, d.emo || '❤', '#ff6a8a'); if (tx) tx.setFontSize(44).setAlpha(Math.min(1, d.emoT)); }
      { if (d.carry) { if (d.carry.plate) plateArt(g, d.carry.dish, d.x, d.y - 172, 1); else food(g, d.carry.ing, d.x, d.y - 170, 1, d.carry.chopped); }
        if (d.prog >= 0) { g.fillStyle(0x000000, .5).fillRoundedRect(d.x - 50, d.y - 236, 100, 12, 6); g.fillStyle(0x9affb0, 1).fillRoundedRect(d.x - 50, d.y - 236, 100 * Math.min(1, d.prog), 12, 6); }
        const under = d.x > 1440 && d.y < 700; /* keep clear of the job panel on the right */ if (d.sayT > 0) { const tx = this.tl[ti]; T(Phaser.Math.Clamp(d.x, 300, W - 300), under ? d.y + 46 : d.y - 272, d.say, '#3a2a1a'); if (tx) { tx.setFontSize(22).setWordWrapWidth(560, true).setBackgroundColor('#fffbe8').setPadding(10, 6, 10, 6); } }
        else T(d.x, under ? d.y + 40 : d.y - 262, 'Dream' + (d.cur ? ' · ' + d.cur.label : '') + (d.hurry > 0 ? ' 💨' : ''), '#ffb060'); { const lt = this.tl[ti - 1]; if (lt) lt.setBackgroundColor('#1a1030dd').setPadding(10, 4, 10, 4); } } }
    const me = this.me; { const mv = Math.hypot(me.x - this.pmx, me.y - this.pmy) > .5, dv = Math.hypot(this.dr.x - this.dmx, this.dr.y - this.dmy) > .5; this.pmx = me.x; this.pmy = me.y; this.dmx = this.dr.x; this.dmy = this.dr.y;
      const bob = (m: boolean, ph: number) => m ? Math.abs(Math.sin(t * 11 + ph)) * 10 : Math.sin(t * 2.4 + ph) * 2; const work = me.work > 0 ? Math.sin(t * 22) * 4 : 0;
      this.ps.setPosition(me.x, me.y - bob(mv, 0) + work).setScale(1.4 * (mv ? 1 + Math.abs(Math.sin(t * 11)) * .03 : 1), 1.4 * (mv ? 1 - Math.abs(Math.sin(t * 11)) * .04 : 1 + Math.sin(t * 2.4) * .01)).setAngle(mv ? Math.sin(t * 11) * 3 : 0);
      this.ds.setPosition(this.dr.x, this.dr.y - bob(dv, 1.3) + ((this.dr as any).prog >= 0 ? Math.sin(t * 22) * 4 : 0)).setScale(1.4 * (dv ? 1.02 : 1), 1.4 * (dv ? .97 : 1 + Math.sin(t * 2.4 + 1.3) * .01)).setAngle(dv ? Math.sin(t * 11 + 1.3) * 3 : 0);
      if (mv && Math.random() < dt * 10) this.kfx(me.x, me.y - 4, 0xd8c0a0, 1, 2, 40); if (dv && Math.random() < dt * 10) this.kfx(this.dr.x, this.dr.y - 4, 0xd8c0a0, 1, 2, 40); }
    // Dream acting out the job she is doing: a knife going up and down, a spoon stirring, suds, a crate, an extinguisher, a flicker of flame
    { const d: any = this.dr, k2 = d.cur && d.cur.k, hx = d.x + 46, hy = d.y - 110; this.dAnimK = this.dAnimK || '';
      if (k2 && d.prog >= 0) {
        if (k2 === 'chop') { const a = -.9 + Math.abs(Math.sin(t * 16)) * 1.1, ex = hx + Math.cos(a) * 46, ey = hy + Math.sin(a) * 46; g.lineStyle(7, 0x6a4a2a, 1).lineBetween(hx, hy, hx + Math.cos(a) * 16, hy + Math.sin(a) * 16); g.lineStyle(10, 0xd8e0ea, 1).lineBetween(hx + Math.cos(a) * 16, hy + Math.sin(a) * 16, ex, ey); if (Math.random() < dt * 8) this.kfx(hx + 30, hy + 30, 0x8ad86a, 2, 0, 160); }
        else if (k2 === 'wash') { if (Math.random() < dt * 14) this.kfx(hx, hy + 10, 0xbfe8ff, 1, 2, 60); g.fillStyle(0xffffff, 1).fillEllipse(hx + Math.sin(t * 9) * 10, hy + 6, 40, 12); g.lineStyle(2, 0xbfd8e8, 1).strokeEllipse(hx + Math.sin(t * 9) * 10, hy + 6, 40, 12); }
        else if (k2 === 'restock') { const by = d.y - 190 - Math.abs(Math.sin(t * 6)) * 6; g.fillStyle(0xb07a44, 1).fillRect(d.x - 34, by, 68, 46); g.lineStyle(3, 0x7a5228, 1).strokeRect(d.x - 34, by, 68, 46).lineBetween(d.x - 34, by + 14, d.x + 34, by + 14); }
        else if (k2 === 'fire') { g.fillStyle(0xe8403a, 1).fillRoundedRect(hx - 10, hy - 10, 22, 44, 6); for (let n = 0; n < 3; n++) if (Math.random() < dt * 20) this.kfx(hx + 30, hy, 0xffffff, 1, 0, 300); }
        else if (k2 === 'pot' || k2 === 'heat' || k2 === 'plate') { const a = t * 10; g.lineStyle(6, 0x8a6a4a, 1).lineBetween(hx, hy - 20, hx + Math.cos(a) * 16, hy + 20 + Math.sin(a) * 6); if (Math.random() < dt * 6) this.kfx(hx, hy - 10, 0xffffff, 1, 1, 50); } }
      // a little burst when a quick job is done
      if (this.dAnimK && this.dAnimK !== k2) { const C: any = { pot: 0xffb070, plate: 0xffffff, serve: 0xffe27a, heat: 0xff7a3a, fetch: 0xbfe8ff, dump: 0x8a7a6a }; if (C[this.dAnimK]) this.kfx(d.x + 30, d.y - 150, C[this.dAnimK], 8, 3, 220); }
      this.dAnimK = k2 || ''; }
    if (me.hold) { if (me.hold.plate) plateArt(g, me.hold.dish, me.x, me.y - 172, 1); else food(g, me.hold.ing, me.x, me.y - 170, 1, me.hold.chopped); T(me.x, me.y - 210, me.hold.plate ? (me.hold.dish || '空盘子') : ING[me.hold.ing].n + (me.hold.chopped ? '(切好)' : ''), '#3a2a1a'); }
    this.kp = this.kp.filter(q => (q.t -= dt) > 0); for (const q of this.kp) { if (q.k === 0) q.vy += 900 * dt; else if (q.k === 1) { q.vy = -50 - (1.6 - q.t) * 20; q.r += dt * 14; } else if (q.k === 2) q.vy = -40; q.x += q.vx * dt; q.y += q.vy * dt; const a = q.k === 1 ? Math.min(.5, q.t * .45) : Math.min(1, q.t * 2.5); if (q.k === 2) g.lineStyle(2, q.c, a).strokeCircle(q.x, q.y, q.r); else if (q.k === 3) { g.fillStyle(q.c, a).fillCircle(q.x, q.y, q.r * .6); g.lineStyle(2, q.c, a).lineBetween(q.x - q.r, q.y, q.x + q.r, q.y).lineBetween(q.x, q.y - q.r, q.x, q.y + q.r); } else g.fillStyle(q.c, a).fillCircle(q.x, q.y, q.r); }
    for (; ti < this.tl.length; ti++) this.tl[ti].setVisible(false);
    this.t.setText(`剩余 ${Math.ceil(this.time)} 秒 · 出餐 ${this.served} / ${this.need} · 糊锅 ${this.burnt}${this.event ? ' · ⚠ ' + this.event : ''} · E 拿 / 放 / 出餐 · 按住 J 切 / 洗 / 补货 / 灭火 · 炉前 ↑↓ 调火`);
  }
}

// =============== CONCERT: taps, holds, chords, rolls, tempo changes, three songs, arrangement grows with your play ===============
// the first three are public-domain carols: the notes you hit ARE the melody, so a clean run plays the tune
const SONGS: { n: string; bpm: number[]; diff: string; seed: number; len: number; carol?: string }[] = [
  { n: '《Jingle Bells》', bpm: [104], diff: '简单', seed: 1, len: 64, carol: 'jingle' },
  { n: '《Deck the Halls》', bpm: [112], diff: '普通', seed: 7, len: 64, carol: 'deck' },
  { n: '《Carol of the Bells》', bpm: [138], diff: '困难', seed: 9, len: 60, carol: 'bells' },
  { n: '《两颗心跳》（原创）', bpm: [110, 140, 96], diff: '困难', seed: 13, len: 96 },
];
const MULT: Record<string, number> = Object.fromEntries([['简单', 1], ['普通', 1.25], ['困难', 1.5]]); // pairs, not an object: Chinese object keys are not translated, SONGS' diff is
const CON_MENU = { ...FEST_TL, act: null, jump: '开始' }, CON_PLAY = { ...FEST_TL, act: null, joy: false };
export class Concert implements Game {
  fing: Record<number, number> = {}; onTouch: any = null; offTouch() { for (const ev of ['touchstart', 'touchend', 'touchcancel']) window.removeEventListener(ev, this.onTouch, true); }
  kk: any; capT: Phaser.GameObjects.Text[] = []; carol: any = null;
  s: Phaser.Scene; done: Done; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; j: Phaser.GameObjects.Text; pick = -1; sel = 0; notes: any[] = []; tt = -2; beatT: number[] = []; lastBeat = -1; combo = 0; best = 0; judge = ''; jt = 0; perfect = 0; good = 0; miss = 0; finished = false; holdOn: any[] = [null, null, null, null]; prev: Record<string, boolean> = {}; layer = 0; menu: Phaser.GameObjects.Text; tries = 0; bestRes: any = null; result = false;
  // two voices: the left pair is your cool part (冰), the right pair is Dream's warm part (火); chords always need both
  mprev: Record<string, boolean> = {}; medge = edgeOf(this.mprev); LANE = ['left', 'down', 'up', 'right']; COL = [0x9fd8ff, 0x6aa8ff, 0xffb070, 0xff7a5a]; duet = 0; duetT = -9;
  constructor(s: Phaser.Scene, done: Done) {
    // phones: the screen is split into four columns, one per lane; touches go straight to the judge like key presses do
    this.onTouch = (e: TouchEvent) => { const go = e.type === 'touchstart'; for (const t of Array.from(e.changedTouches)) { if (go) { if (this.pick < 0 || this.finished || this.result || this.lastR < 0 || (e.target as HTMLElement)?.closest?.('button')) continue; const l = Math.min(3, Math.floor(t.clientX / innerWidth * 4)); this.fing[t.identifier] = l; this.kbDown[l] = true; this.hitLane(l, this.songNow()); } else { const l = this.fing[t.identifier]; if (l === undefined) continue; delete this.fing[t.identifier]; if (!Object.values(this.fing).includes(l)) this.kbDown[l] = false; } } };
    for (const ev of ['touchstart', 'touchend', 'touchcancel']) window.addEventListener(ev, this.onTouch, { passive: true, capture: true });
    s.events.once('shutdown', () => this.offTouch());
    TL(CON_MENU, '四个并排的键：<b>D</b> <b>F</b> <b>J</b> <b>K</b>（左手 D F，右手 J K）· 音符落到圈里时按'); this.s = s; this.done = done; this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(30000);
    this.c.add(s.add.rectangle(0, 0, W, H, 0x1a1040).setOrigin(0)); new Kit(s, ['concert', 'concert_things'], 'concert_things', STAGE, () => { if (!this.c.active) return; const me = BT().G.gender === 'f' ? 'me_f' : 'me', put = (n: string) => { const f = STAGE[n]; return s.add.image(f[4] + f[2] / 2, f[5] + f[3], 'concert_things', n).setOrigin(.5, 1); };
      this.duoP = [[me + '1', me + '2'], ['dr1', 'dr2']].map(q => q.map(put)); this.shade = s.add.rectangle(0, 0, W, H, 0x0a0824).setOrigin(0).setAlpha(.66); const f = STAGE.dr1; this.c.addAt([s.add.image(0, 0, 'concert').setOrigin(0).setDisplaySize(W, H), s.add.ellipse(f[4] + f[2] / 2 + 8, f[5] + f[3] - 8, 170, 26, 0x120818, .5), ...this.duoP.flat(), put('mic'), this.shade], 1); }); this.g = s.add.graphics(); this.c.add(this.g);
    this.t = s.add.text(40, 24, '', font(26, '#ffe7b0')).setOrigin(0, 0); this.j = s.add.text(W / 2, 480, '', font(64, '#fff2c0')).setOrigin(.5); this.c.add([this.t, this.j]);
    this.menu = s.add.text(W / 2, 520, '', { ...font(40, '#ffffff'), wordWrap: { width: 1700, useAdvancedWrap: true } }).setOrigin(.5).setAlign('center'); this.c.add(this.menu); this.drawMenu();
    this.kk = s.input.keyboard!.addKeys('D,F,J,K', false); this.onKey = (e: KeyboardEvent) => { if (e.repeat) return; const l = ({ KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 } as any)[e.code]; if (l === undefined || this.pick < 0 || this.finished || this.result || this.lastR < 0) return; this.kbDown[l] = true; this.hitLane(l, this.songNow()); }; this.onKeyUp = (e: KeyboardEvent) => { const l = ({ KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 } as any)[e.code]; if (l !== undefined) this.kbDown[l] = false; }; window.addEventListener('keyup', this.onKeyUp, true); window.addEventListener('keydown', this.onKey, true); this.capT = ['D', 'F', 'J', 'K'].map((L, i) => { const t = s.add.text(660 + i * 200, 905, L, font(44, '#ffffff')).setOrigin(.5).setVisible(false); this.c.add(t); return t; });
  }
  shade: Phaser.GameObjects.Rectangle | null = null; duoP: Phaser.GameObjects.Image[][] = []; swing = 0;
  // the two on the stage: the pianist rocks with the bar and changes hands on the beat, the singer sways and sings; between songs they only breathe
  play() { if (!this.duoP.length) return; const on = this.pick >= 0 && !this.result && !this.finished, b = this.lastBeat, t0 = b >= 0 ? this.beatT[b] : 0, t1 = this.beatT[b + 1] || t0 + .5, u = on && b >= 0 ? Phaser.Math.Clamp((this.tt - t0) / Math.max(.1, t1 - t0), 0, 1) : 0, live = on && b >= 0 && !calm(), t = this.s.time.now / 1000; this.swing += ((live ? 1 : 0) - this.swing) * .08; const sw = Math.sin(live ? (b % 4 + u) / 4 * Math.PI * 2 : t * 1.1), hit = live ? Math.exp(-u * 5) : 0, br = calm() ? 0 : Math.sin(t * 2.2) * .008;
    this.duoP.forEach((q, i) => { const second = live ? (i ? (b >> 2) % 2 === 1 : b % 2 === 1) : false; q.forEach((im, k) => im.setVisible((k === 1) === second).setAngle(calm() ? 0 : sw * (i ? .6 + 2.2 * this.swing : .3 + 1.7 * this.swing)).setScale(1 + hit * .012, 1 + br - hit * (i ? .028 : .02))); }); }
  drawMenu() { this.menu.setText('选一首歌（↑↓ 选择，空格 开始 · 手机：摇杆上下选；弹的时候屏幕从左到右分成四块，对应四条线）\n共 3 次机会，算最高的一次 · 等级看准确率 × 难度：简单最高 A，困难才拿得到 S' + (this.bestRes ? '（目前最高 ' + this.bestRes.score + ' 分 · ' + this.bestRes.song + '）' : '') + ' · 第 ' + (this.tries + 1) + ' / 3 次\n\n' + SONGS.map((s, i) => (i === this.sel ? '▶ ' : '   ') + s.n + '  ·  ' + s.diff + '（分数 ×' + MULT[s.diff] + '）  ·  BPM ' + s.bpm.join('→')).join('\n\n') + '\n\n左边两条是你的冰声部，右边两条是 Dream 的火声部\n和弦 = 冰火和声（两边同时按）· 单击 · 长按 · 连打'); }
  build(song: typeof SONGS[0]) {
    const R = new Phaser.Math.RandomDataGenerator([String(song.seed)]); this.notes = []; this.beatT = []; let t = 2, b = 0;
    if (song.carol) { // chart straight from the melody: lane follows pitch, so rising tunes climb across D F J K
      const bt = BT(), C = bt.CAROLS[song.carol], P = bt.carolParse(C.mel), u = 60 / song.bpm[0] / 2, reps = song.diff === '简单' ? 2 : 2; const lo = Math.min(...P.notes.map((n: any) => n.m)), hi = Math.max(...P.notes.map((n: any) => n.m)), span = Math.max(1, hi - lo + 1);
      this.carol = { C, P, u, lo }; const total = P.len * reps;
      for (let k = 0; k * 2 < total; k++) this.beatT.push(t + k * 2 * u);
      for (let r = 0; r < reps; r++) for (const n of P.notes) { const nt = t + (r * P.len + n.s) * u, lane = Math.min(3, Math.floor((n.m - lo) / span * 4));
        if (song.diff === '简单' && n.d === 1 && n.s % 2 === 1) continue; // easy: skip the quick off-beat notes
        const hold = song.diff !== '简单' && n.d >= 4; this.notes.push({ t: nt, lane, len: hold ? (n.d - 1) * u : 0, m: n.m });
        if (song.diff === '困难' && n.s % (C.bar * 2) === 0) this.notes.push({ t: nt, lane: (lane + 2) % 4, len: 0, chord: true, m: n.m - 12 }); }
      this.notes.sort((a, b) => a.t - b.t); return; }
    this.carol = null;
    const seg = Math.ceil(song.len / song.bpm.length);
    for (let i = 0; i < song.len; i++) { const bpm = song.bpm[Math.min(song.bpm.length - 1, Math.floor(i / seg))]; const spb = 60 / bpm; this.beatT.push(t);
      if (i % 16 !== 15) { const r = R.frac(); const lane = R.between(0, 3);
        if (r < .12 && song.diff !== '简单') this.notes.push({ t, lane, len: spb * 2 }); // hold
        else if (r < .22 && song.diff !== '简单') { this.notes.push({ t, lane, len: 0 }); this.notes.push({ t, lane: (lane + 2) % 4, len: 0, chord: true }); } // chord
        else if (r < .3 && song.diff === '困难') { for (let k = 0; k < 4; k++) this.notes.push({ t: t + k * spb / 4, lane: (lane + k) % 4, len: 0 }); } // roll
        else if (r < .85) this.notes.push({ t, lane, len: 0 });
        if (R.frac() < (song.diff === '简单' ? .1 : .3)) this.notes.push({ t: t + spb / 2, lane: R.between(0, 3), len: 0 }); }
      t += spb; b++; }
    this.notes.sort((a, b) => a.t - b.t);
  }
  update(dt: number) {
    const k = (this.s as any).keys, bt = BT(), JD = Phaser.Input.Keyboard.JustDown; this.play(); if (this.shade) this.shade.alpha += ((this.result || this.pick < 0 ? .66 : .16) - this.shade.alpha) * Math.min(1, dt * 5);
    if (this.result) { if (JD(k.SPACE) || this.medge('jump')) this.retry(); else if ((k.ESC && JD(k.ESC)) || this.medge('act')) this.end(); return; }
    if (this.pick < 0) { this.press = []; this.lastR = -1; const mu = this.medge('up'), md = this.medge('down'), mg = this.medge('jump') || this.medge('act') || this.medge('shoot'); if (JD(k.UP) || JD(k.W) || mu) { this.sel = (this.sel + SONGS.length - 1) % SONGS.length; this.drawMenu(); } if (JD(k.DOWN) || JD(k.S) || md) { this.sel = (this.sel + 1) % SONGS.length; this.drawMenu(); } if (JD(k.SPACE) || mg || this.menuGo) { this.menuGo = false; this.pick = this.sel; bt.touchLabels && bt.touchLabels(CON_PLAY); this.menu.setVisible(false); this.build(SONGS[this.pick]); { const A = bt.AU; A.play('', .1); A.cur = 'concert'; A.arr = null; if (A.c) { const g = A.mus.gain; g.cancelScheduledValues(A.c.currentTime); g.setTargetAtTime(.6, A.c.currentTime, .05); } } this.capT.forEach(t => t.setVisible(true)); bt.bark(bt.quest('busk') === 'done' ? '看——那个弹吉他的也来了！他说要给我们伴奏。' : '你弹旋律，我来和声。打得越准，我加的声部越多。'); } return; }
    if (this.finished) { this.press = []; return; } const nowR = performance.now() / 1000; if (this.lastR < 0) this.lastR = nowR; { const gap = Math.max(0, nowR - this.lastR); this.tt += gap > 2 ? 1 / 60 : gap; /* a long gap means the game was paused or hidden */ } this.lastR = nowR; this.jt -= dt; const lat = bt.G.lat || 0, now = this.tt - lat - this.outLat();
    const AU = bt.AU, INS = bt.INS, mf = bt.mf; const ok = AU.ok && AU.ok();
    // backing track; layers grow with combo
    const bi = this.beatT.findIndex(x => x > this.tt + .12) - 1; if (bi > this.lastBeat && bi >= 0) { this.lastBeat = bi; this.layer = Math.min(3, (this.combo > 40 ? 3 : this.combo > 20 ? 2 : this.combo > 8 ? 1 : 0) + (bt.quest('busk') === 'done' ? 1 : 0));
      if (ok) { const t0 = AU.c.currentTime + Math.max(.005, this.beatT[bi] - this.tt), ch = this.carol ? (() => { const C = this.carol.C, bar = Math.floor(bi * 2 / C.bar) % C.ch.length, c = (BT().CH[C.ch[bar]] || [48, 52, 55]); return [c[0], c[1] + 12, c[2] + 12]; })() : [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]][(bi >> 2) % 4]; const spb = (this.beatT[bi + 1] || this.beatT[bi] + .5) - this.beatT[bi]; INS.kick(t0, .55); if (bi % 2) { INS.clap(t0, .2); INS.snare(t0, .12); } if (bi % 8 === 7) INS.kick(t0 + spb * .75, .35); for (let q = 0; q < 4; q++) INS.hat(t0 + q * spb / 4, q === 2 ? .09 : .04); INS.bass(t0, mf(ch[0] - 12), spb * .45, .15); INS.bass(t0 + spb / 2, mf(ch[0]), spb * .4, .12); if (bi % 4 === 0) INS.piano(t0, mf(ch[0] + 12), .09, 1.6); INS.piano(t0, mf(ch[(bi % 2) + 1] + 12), .06, .8); if (this.layer >= 1 && bi % 2 === 0) INS.piano(t0, mf(ch[1] + 24), .05, 1.2); if (this.layer >= 2) INS.piano(t0, mf(ch[2] + 12), .03, 1); if (this.layer >= 3 && bi % 4 === 0) INS.pad(t0, ch.map((m: number) => mf(m + 12)), 1.6, .02); } }
    const MEL = [72, 74, 76, 79, 81, 84];
    for (let l = 0; l < 4; l++) { const key = this.LANE[l]; const ks = [[this.kk.D], [this.kk.F], [this.kk.J], [this.kk.K]][l]; const down = ks.some((q: any) => q.isDown) || bt.held(key) || bt.held(['act', 'shoot', 'dash', 'jump'][l]); const just = ks.some((q: any) => JD(q)) || (down && !this.prev[key]); this.prev[key] = down;
      const kbJust = ks.some((q: any) => JD(q)); const evs = just && !kbJust && !this.kbDown[l] ? [now] : []; // touch presses (keyboard ones were judged the moment they happened)
      for (const pt of evs) { let best: any = null, bd = 9; for (const n of this.notes) { if (n.hit || n.lane !== l) continue; const d = Math.abs(n.t - pt); if (d < bd) { bd = d; best = n; } }
        if (best && bd < .2) { best.hit = 1; const pf = bd < .08; this.score(pf, best.lane); if (best.chord || this.notes.some(o => o !== best && o.chord && Math.abs(o.t - best.t) < .01)) { if (Math.abs(this.duetT - best.t) < .01) { this.duet++; this.setJ('冰火和声'); } else this.duetT = best.t; } if (best.len > 0) this.holdOn[l] = best; if (ok) { const m = best.m != null ? best.m : MEL[(Math.floor(best.t * 4) + l) % 6]; INS.piano(AU.c.currentTime + .005, mf(m), pf ? .13 : .09, 1.2); if (best.m != null) INS.bell(AU.c.currentTime + .005, mf(m + 12), pf ? .04 : .025); } } }
      const h = this.holdOn[l]; const held = down || this.kbDown[l]; if (h) { if (!held && now < h.t + h.len * .7 - .1) { this.holdOn[l] = null; this.combo = 0; this.miss++; this.setJ('断了'); } else if (now >= h.t + h.len || (!held && now >= h.t + h.len * .7 - .1)) { this.holdOn[l] = null; this.score(true, l); } } }
    this.press = [];
    if (this.auto > 0) this.autoPlay(dt, now);
    for (const n of this.notes) if (!n.hit && now - n.t > .22) { n.hit = 2; this.miss++; this.combo = 0; this.setJ('MISS'); }
    if (this.tt > this.beatT[this.beatT.length - 1] + 2) this.finish();
    this.draw(now);
  }
  fx: { l: number; t: number; pf: boolean }[] = []; jPop = 0;
  // hit feel: a burst on the lane, the key cap pops, a punchy tick, and a little camera kick on a perfect
  hitFx(l: number, pf: boolean) { const t = this.s.time.now / 1000; this.fx.push({ l, t, pf }); this.jPop = t; const cap = this.capT[l]; if (cap) { this.s.tweens.killTweensOf(cap); cap.setScale(1.5); this.s.tweens.add({ targets: cap, scale: 1, duration: 160, ease: 'Back.Out' }); }
    const A = BT().AU, I = BT().INS; if (A.c) { const tt = A.c.currentTime; I.kick(tt, pf ? .32 : .2); I.hat(tt, pf ? .09 : .05); if (pf) I.clap(tt, .07); } if (pf) this.s.cameras.main.shake(70, .0035); }
  score(pf: boolean, lane = -1) { if (lane >= 0) this.hitFx(lane, pf); if (pf) this.perfect++; else this.good++; this.combo++; this.best = Math.max(this.best, this.combo); this.setJ(pf ? 'PERFECT' : 'GOOD'); if (this.combo % 25 === 0) BT().bark(Phaser.Utils.Array.GetRandom(['对上了！', '就是这个节奏！', '台下有人在跟着拍手！'])); }
  setJ(s: string) { this.judge = s; this.jt = .45; }
  finish() {
    this.finished = true; TL(FEST_TL); const tot = this.perfect + this.good + this.miss || 1; const acc = (this.perfect + this.good * .6) / tot;
    { const bt = BT(); bt.G.harmony = Math.max(bt.G.harmony || 0, Math.round(acc * 100) / 100); bt.G.duets = Math.max(bt.G.duets || 0, this.duet); bt.save(); bt.UI.toast('和声 ' + Math.round(acc * 100) + '% · 冰火和声 ×' + this.duet, '这段节奏会留在你们身上：地牢里联合槽蓄能更快，最终战的心跳判定更宽'); } const wAcc = acc * MULT[SONGS[this.pick].diff], grade = wAcc >= 1.25 ? 'S' : wAcc >= 1 ? 'A' : wAcc >= .75 ? 'B' : 'C'; // the grade weighs difficulty: easy tops out at A, S needs hard (≥ 84%) or a perfect normal
    const song = SONGS[this.pick], res = { acc, grade, best: this.best, song: song.n, score: Math.round((Math.round(acc * 2000) + this.best * 10) * MULT[song.diff]) }; this.tries++; const better = !this.bestRes || res.score > this.bestRes.score; if (better) this.bestRes = res;
    this.s.time.delayedCall(800, () => { if (this.tries >= 3) { this.end(); return; } this.result = true; BT().touchLabels && BT().touchLabels({ ...FEST_TL, jump: '再来', act: '下台', joy: false }); this.capT.forEach(t => t.setVisible(false)); this.g.clear(); this.j.setText(''); this.t.setText('');
      this.menu.setVisible(true).setText('第 ' + this.tries + ' / 3 次：' + song.n + ' · ' + song.diff + '\n评价 ' + grade + ' · 准确率 ' + Math.round(acc * 100) + '% · 最大连击 ' + this.best + '\n本次 ' + res.score + ' 分' + (better ? '（新的最高！）' : '') + ' · 最高 ' + this.bestRes.score + ' 分\n\n空格：再挑战一次（可以换一首更难的，困难分数 ×1.5）\nEsc：就用最高的这次，下台'); BT().bark(this.tries === 1 ? '还能再上台两次——要不要试试难一点的？' : '最后一次机会了！'); });
  }
  end() { TL(FEST_TL); this.offTouch(); window.removeEventListener('keydown', this.onKey, true); window.removeEventListener('keyup', this.onKeyUp, true); const r = this.bestRes; this.c.destroy(); this.done(r); }
  onKey: any = null; onKeyUp: any = null; kbDown = [false, false, false, false]; press: { l: number; at: number }[] = []; lastR = -1;
  // what you hear lags what the code schedules by the audio output latency, so judging and drawing use the heard time
  outLat() { const c = BT().AU && BT().AU.c; return Math.min(.3, Math.max(0, c ? (c.outputLatency || c.baseLatency || 0) : 0)); }
  songNow() { return this.tt + Math.max(0, performance.now() / 1000 - this.lastR) - (BT().G.lat || 0) - this.outLat(); }
  // guest edition's hint button: picks the song, then plays the notes for you for a while; on the result page it takes the bow
  auto = 0; menuGo = false;
  help() { if (this.result) this.end(); else if (this.pick < 0) this.menuGo = true; else this.auto = 8; }
  autoPlay(dt: number, now: number) { this.auto -= dt; for (const n of this.notes) if (!n.hit && now >= n.t - .01) { n.hit = 1; this.score(true, n.lane); if (BT().AU.ok && BT().AU.ok()) BT().INS.piano(BT().AU.c.currentTime + .002, BT().mf(n.m != null ? n.m : 76), .11, 1.2); } }
  hitLane(l: number, pt: number) { const bt = BT(), AU = bt.AU, INS = bt.INS, mf = bt.mf, ok = AU.ok && AU.ok(); const MEL = [72, 74, 76, 79, 81, 84];
    let best: any = null, bd = 9; for (const n of this.notes) { if (n.hit || n.lane !== l) continue; const d = Math.abs(n.t - pt); if (d < bd) { bd = d; best = n; } }
    if (best && bd < .2) { best.hit = 1; const pf = bd < .08; this.score(pf, best.lane); if (best.chord || this.notes.some(o => o !== best && o.chord && Math.abs(o.t - best.t) < .01)) { if (Math.abs(this.duetT - best.t) < .01) { this.duet++; this.setJ('冰火和声'); } else this.duetT = best.t; } if (best.len > 0) this.holdOn[l] = best;
      if (ok) { const m = best.m != null ? best.m : MEL[(Math.floor(best.t * 4) + l) % 6]; INS.piano(AU.c.currentTime + .002, mf(m), pf ? .13 : .09, 1.2); if (best.m != null) INS.bell(AU.c.currentTime + .002, mf(m + 12), pf ? .04 : .025); } }
    else if (ok) INS.hat(AU.c.currentTime + .002, .03); }
  retry() { BT().touchLabels && BT().touchLabels(CON_MENU); this.fing = {}; Object.assign(this, { press: [], lastR: -1, result: false, pick: -1, notes: [], tt: -2, beatT: [], lastBeat: -1, combo: 0, best: 0, judge: '', jt: 0, perfect: 0, good: 0, miss: 0, finished: false, holdOn: [null, null, null, null], layer: 0, duet: 0, duetT: -9 }); this.drawMenu(); }
  draw(now: number) {
    const g = this.g; g.clear(); const t = this.s.time.now / 1000;
    for (let i = 0; i < 10; i++) { const a = -1.3 + i * .29 + Math.sin(t * .7 + i) * .1; g.fillStyle(this.COL[i % 4], .08 + this.layer * .03).fillTriangle(960, -20, 960 + Math.cos(a + 1.57) * 1400 - 80, H, 960 + Math.cos(a + 1.57) * 1400 + 80, H); }
    const X = (l: number) => 660 + l * 200, HIT = 810, SPD = 560;
    // over the painted stage the notes run on a dark board, so nothing behind them gets in the way
    if (this.shade) { g.fillStyle(0x0b0926, .74).fillRect(560, 0, 800, H); for (const x of [560, 1360]) g.fillStyle(0xffd890, .5).fillRect(x - 2, 0, 4, H); }
    for (let l = 0; l < 4; l++) { g.fillStyle(0xffffff, .05).fillRect(X(l) - 80, 0, 160, H);
      // the next note in this lane: an approach ring closes onto the circle, and the circle lights up while the note is inside the hit window
      const nx = this.notes.find(n => n.lane === l && !n.hit && n.t - now > -.16 && n.t - now < .7), d = nx ? nx.t - now : 9, inWin = Math.abs(d) < .16;
      if (nx && d > 0) { const u = d / .7; g.lineStyle(4 + (1 - u) * 6, this.COL[l], .25 + (1 - u) * .75).strokeCircle(X(l), HIT, 62 + u * 90); }
      if (inWin) { const k = 1 - Math.abs(d) / .16; g.fillStyle(this.COL[l], .25 + k * .45).fillCircle(X(l), HIT, 62); g.lineStyle(4, 0xffffff, .4 + k * .6).strokeCircle(X(l), HIT, 70 + k * 6); }
      g.lineStyle(inWin ? 9 : 6, inWin ? 0xffffff : this.COL[l], this.prev[this.LANE[l]] || inWin ? 1 : .4).strokeCircle(X(l), HIT, 62); }
    for (const n of this.notes) { if (n.hit === 2 || (n.hit === 1 && !(n.len && this.holdOn[n.lane] === n))) continue; const y = HIT - (n.t - now) * SPD; if (y < -200 || y > H + 50) continue; const x = X(n.lane);
      if (n.len) { const y2 = HIT - (n.t + n.len - now) * SPD; g.fillStyle(this.COL[n.lane], .45).fillRoundedRect(x - 26, y2, 52, Math.max(0, Math.min(HIT, y) - y2), 20); }
      g.fillStyle(this.COL[n.lane], 1).fillEllipse(x, Math.min(y, n.hit ? HIT : y), 110, 44); g.fillStyle(0xffffff, .9).fillEllipse(x, Math.min(y, n.hit ? HIT : y) - 6, 60, 14); if (n.chord) g.lineStyle(4, 0xffffff, 1).strokeEllipse(x, y, 126, 56); }
    this.fx = this.fx.filter(f => t - f.t < .35); for (const f of this.fx) { const u = (t - f.t) / .35, x = X(f.l), c = this.COL[f.l];
      g.fillStyle(0xffffff, (1 - u) * (f.pf ? .55 : .3)).fillRect(x - 80, 0, 160, HIT + 60); g.fillStyle(c, (1 - u) * .9).fillCircle(x, HIT, 62 + u * 30);
      g.lineStyle(8 * (1 - u) + 2, f.pf ? 0xffffff : c, 1 - u).strokeCircle(x, HIT, 70 + u * (f.pf ? 110 : 70));
      if (f.pf) for (let r = 0; r < 10; r++) { const a = r / 10 * Math.PI * 2 + f.l, d0 = 70 + u * 60, d1 = 90 + u * 150; g.lineStyle(5 * (1 - u), 0xfff2c0, 1 - u).lineBetween(x + Math.cos(a) * d0, HIT + Math.sin(a) * d0, x + Math.cos(a) * d1, HIT + Math.sin(a) * d1); } }
    { const pu = Math.max(0, 1 - (t - this.jPop) / .18); this.j.setScale(1 + pu * .5); }
    this.j.setText(this.jt > 0 ? this.judge : '').setColor(this.judge === 'MISS' || this.judge === '断了' ? '#ff8a8a' : this.judge === 'PERFECT' ? '#fff2c0' : '#bfe8ff');
    const tot = this.perfect + this.good + this.miss || 1; this.t.setText(`${SONGS[this.pick].n}\n连击 ${this.combo}   ·   准确率 ${Math.round((this.perfect + this.good * .6) / tot * 100)}%   ·   Dream 的和声 ${'♪'.repeat(this.layer)}`);
  }
}
