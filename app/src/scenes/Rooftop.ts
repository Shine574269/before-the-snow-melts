// CHAPTER 02 — 屋顶狂奔 · a three-lane endless-runner chase across the Northern Quarter roofs,
// with the blizzard right behind you. ←→ change lane, ↑ jump (Dream gives a second jump), ↓ slide, E Dream burns an ice wall.
import Phaser from 'phaser';
import { makeTownTextures } from '../townArt';
import { RoofArt } from '../art/roofArt';
import { calm } from '../art/kit';
import { ruleCard, EASY, byDiff } from '../core';

const BT = () => (window as any).BT;
const HOR = 400, GY = 930, LW = 340, CAM = 9;
type Kind = 'chimney' | 'sign' | 'wall' | 'gap' | 'flake' | 'shard' | 'item' | 'aflake' | 'astar';
type Pw = 'magnet' | 'boots' | 'x2' | 'fly' | 'shield';
interface Ob { z: number; lane: number; k: Kind; len: number; done?: boolean; melted?: boolean; pw?: Pw }
// power-ups on the roofs
const PW: Record<Pw, { n: string; d: string; t: number; c: number }> = {
  magnet: { n: '雪花磁铁', d: '三条道上的金色雪花都会飞过来', t: 9, c: 0xff5a6a }, boots: { n: '弹簧靴', d: '跳得特别高，冰墙也能跳过去', t: 9, c: 0x6ad86a },
  x2: { n: '双倍雪花', d: '每片雪花算两片', t: 12, c: 0xffd23a }, fly: { n: 'Dream 的暖风', d: '手心的火把你们托起来，飞一小段', t: 5, c: 0xff9a3a }, shield: { n: '暖宝宝护盾', d: '下一次撞到东西不算数', t: 0, c: 0x6ac8ff } };
const SECTIONS = 5, SECLEN = 420;
const TIPS: Record<string, string> = { chimney: '烟囱！按空格跳过去，或者 ←→ 换到旁边的道。', sign: '低垂的招牌：跳不过去，按 ↓ 滑铲从下面钻过去。', wall: '冰墙挡住了整条道！换道，或者按 E 让 Dream 烧开它。', gap: '屋顶断开了——三条道都是空的，只能跳！' };

export class Rooftop extends Phaser.Scene {
  constructor() { super('Rooftop'); }
  art!: RoofArt; tok = 0; g!: Phaser.GameObjects.Graphics; keys: any; busy = true; ended = false; attic = false;
  obs: Ob[] = []; dist = 0; sec = 0; speed = 14; lane = 0; lx = 0; h = 0; vy = 0; air = 0; jumps = 0; jumpBuf = 0; safeLand = 0; hudT = 0; slide = 0; stumbleT = 0; chase = 0; chaseT = 0; inv = 0; fireCd = 0;
  flakes = 0; shardN = 0; ffx: { x: number; y: number; t: number; n: number }[] = []; pw: Record<string, number> = {}; shield = false; items: Phaser.GameObjects.Text[] = []; tips = new Set<string>(); prevHeld: Record<string, boolean> = {}; hud: any = {}; me: any; dr: any; fails = 0; tm = 0;
  create() {
    const bt = BT(); this.tok = bt.tok(); makeTownTextures(this);
    bt.touchLabels && bt.touchLabels({ jump: '跳', shoot: null, dash: '滑铲', act: 'Dream 烧冰', throw: null, finisher: null, tactic: null, swap: null, swappos: null });
    Object.assign(this, { busy: true, ended: false, attic: false, obs: [], dist: 0, sec: 0, speed: 22, lane: 0, lx: 0, h: 0, vy: 0, air: 0, jumps: 0, jumpBuf: 0, safeLand: 0, hudT: 0, slide: 0, stumbleT: 0, chase: 0, chaseT: 0, inv: 0, fireCd: 0, flakes: 0, shardN: 0, fails: 0, tm: 0, pw: {}, shield: false }); this.tips.clear();
    this.add.graphics().setDepth(-50).fillGradientStyle(0x1a1a5a, 0x1a1a5a, 0x7a5aa8, 0x7a5aa8, 1).fillRect(0, 0, 1920, HOR + 40);
    { const sky = this.add.graphics().setDepth(-49); for (let i = 0; i < 90; i++) sky.fillStyle(0xffffff, Math.random() * .8).fillCircle(Math.random() * 1920, Math.random() * (HOR - 60), Math.random() * 2 + .4);
      for (let x = -40; x < 1960; x += 70 + (x * 13 % 50)) { const hh = 60 + (x * 31 % 150); sky.fillStyle(0x2e2668, 1).fillRect(x, HOR - hh, 64, hh + 40); for (let wy = HOR - hh + 12; wy < HOR; wy += 22) for (let wx = x + 8; wx < x + 58; wx += 16) if ((wx * wy) % 5 < 2) sky.fillStyle([0xffd87a, 0xff9ab8, 0x8ad8ff][(wx + wy) % 3], .8).fillRect(wx, wy, 6, 8); } }
    { const sk = this.children.list.find((o: any) => o.depth === -49 && o.type === 'Graphics') as Phaser.GameObjects.Graphics | undefined; if (sk) { if (this.textures.exists('roofSky')) this.textures.remove('roofSky'); sk.generateTexture('roofSky', 1920, HOR + 40); sk.destroy(); this.add.image(0, 0, 'roofSky').setOrigin(0).setDepth(-49); } }
    this.art = new RoofArt(this); this.g = this.add.graphics().setDepth(0);
    this.dr = this.add.image(0, 0, 'tDream').setOrigin(.5, 1).setDepth(40);
    this.me = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, 1).setDepth(41);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,K,E,Q,J', false);
    { const M: Record<string, string> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'down', KeyS: 'down', KeyK: 'down', KeyE: 'fire' };
      this.input.keyboard!.on('keydown', (e: KeyboardEvent) => { const a = M[e.code]; if (a && !e.repeat) this.press[a] = true; }); }
    const st = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#1a1030', strokeThickness: 6 });
    this.hud.t = this.add.text(40, 26, '', st(26)).setDepth(100).setLineSpacing(6); this.hud.pop = this.add.text(960, 560, '', st(58, '#ffe7b0')).setOrigin(.5).setDepth(100).setAlpha(0);
    this.hud.tip = this.add.text(960, 470, '', { ...st(32, '#ffffff'), align: 'center', backgroundColor: '#1a1030cc', padding: { x: 18, y: 10 } }).setOrigin(.5).setDepth(100).setAlpha(0);
    for (let i = 0; i < 8; i++) this.items.push(this.add.text(0, 0, '', st(22)).setOrigin(.5).setDepth(60).setVisible(false));
    this.hud.pw = this.add.text(40, 130, '', st(24, '#ffe7b0')).setDepth(100).setLineSpacing(4);
    bt.AU.play('battle', 1); bt.AU.wind(.35); this.intro();
  }
  async intro() {
    const bt = BT(), tok = this.tok;
    if (bt.hall?.at) { await bt.fade(0, .5); if (!bt.alive(tok)) return; await this.musicBox(); if (bt.alive(tok)) bt.hall.end(); return; }
    const c0 = bt.sub ? (bt.sub.get('roofSec') | 0) : 0;
    if (c0 > 0) { this.speed = 24 + c0 * 4; await bt.fade(0, .8); if (!bt.alive(tok)) return; this.legend(); this.startSection(Math.min(SECTIONS - 1, c0)); bt.bark('从第 ' + (this.sec + 1) + ' 段接着跑！'); return; }
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 02', '屋顶狂奔', 'Run Through the Night', 2.6); if (!bt.alive(tok)) return;
    await bt.stage([['rf1', ['|你们翻上了市集背后的屋顶。身后，一堵白色的暴风雪墙正吞掉一条又一条街。', 'yao|老板没追上来……但那个追上来了！', '|你伸手扶住屋檐，指尖碰到的雪一下子凝成了冰。']], ['rf2', ['|Dream 拉住你的手——她的手心烫得吓人。', 'yao|……你的手好冰。我的怎么这么烫？', 'me|先别管了。跑！']]]); if (!bt.alive(tok)) return;
    await ruleCard('roof3', ['自动往前跑，屋顶上有三条道。按 ← → 换道。', '烟囱：按 ↑（或空格）跳过去。空中再按一次，Dream 会托你一下（二段跳）。', '低垂的招牌：跳不过去，按 ↓（或 K）滑铲钻过去。', '冰墙挡住整条道：换道，或者按 E 让 Dream 一把火烧开（要等一会儿才能再用）。屋顶断开的地方只能跳。', '路上的金色雪花可以收集。还会有道具：雪花磁铁、弹簧靴、双倍雪花、Dream 的暖风（飞一小段）、暖宝宝护盾。碰到就能用。', byDiff('撞到东西会踉跄一下，暴风雪就追近一步；短时间里撞三次就会被追上，从这一段开头重来。一共 5 段，越跑越快。', '撞到东西会踉跄一下，暴风雪就追近一步；短时间里撞两次就会被追上，从这一段开头重来。一共 5 段，越跑越快。', '撞到东西会踉跄一下，暴风雪就追近一步；短时间里撞两次就会被追上，从这一段开头重来。一共 5 段，越跑越快。')]); if (!bt.alive(tok)) return;
    this.legend(); this.startSection(0);
  }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>←→</b> 换道 · <b>空格</b> / <b>↑</b> 跳（空中再按 = 二段跳）· <b>↓</b> 滑铲 · <b>E</b> Dream 烧冰墙'); }
  // each section is a fixed, always-passable run of rows; the first one introduces one obstacle at a time
  startSection(s: number) {
    const bt = BT(); this.sec = s; if (bt.sub) bt.sub.set('roofSec', s); this.obs = []; this.dist = 0; this.lane = 0; this.lx = 0; this.h = 0; this.vy = 0; this.slide = 0; this.chase = 0; this.stumbleT = 0; this.inv = 1.5;
    const rnd = new Phaser.Math.RandomDataGenerator(['roof' + s + this.fails]);
    let z = 40; const add = (lane: number, k: Kind, len = 1.2) => this.obs.push({ z, lane, k, len });
    const flakes = (lane: number, n: number) => { for (let i = 0; i < n; i++) this.obs.push({ z: z + 2 + i * 2.4, lane, k: 'flake', len: .5 }); };
    if (s === 0) {
      const script: [Kind, number][] = [['chimney', 0], ['chimney', -1], ['sign', 0], ['sign', 1], ['wall', 0], ['chimney', 1], ['gap', 0], ['sign', -1], ['wall', 1], ['chimney', 0]];
      for (const [k, l] of script) { if (k === 'gap') { add(0, 'gap', 4); flakes(0, 3); } else { add(l, k); flakes(l === 0 ? 1 : 0, 4); } z += 30; }
    } else {
      const last = s >= SECTIONS - 1, fill = (last ? .68 : Math.min(.66, .4 + s * .08)) + byDiff(-.12, 0, .05); if (last && !EASY) this.speed = Math.max(this.speed, byDiff(26, 31, 37));
      while (z < SECLEN - 20) {
        if (rnd.frac() < .14) { z += 14; add(0, 'gap', 3.5 + s * .4); flakes(rnd.pick([-1, 0, 1]), 3); z += 30 - s; continue; }
        const free = rnd.pick([-1, 0, 1]); const kinds: Kind[] = ['chimney', 'sign', 'wall'];
        for (const l of [-1, 0, 1]) if (l !== free && rnd.frac() < fill) add(l, rnd.pick(kinds));
        if (rnd.frac() < .5) add(free, rnd.pick(['chimney', 'sign'] as Kind[])); else flakes(free, 4);
        z += (last ? 20 : Math.max(19, 27 - s * 2)) + rnd.frac() * 5;
      }
    }
    // star shards: one per section (two in the last), on a lane that takes a jump to reach
    const sh = this.obs.filter(o => o.k === 'chimney'); for (let i = 0; i < (s === SECTIONS - 1 ? 2 : 1) && sh.length; i++) { const o = sh[Math.floor(sh.length * (.3 + i * .4))]; this.obs.push({ z: o.z, lane: o.lane, k: 'shard', len: .5 }); }
    { const goal = (s === 0 ? z : SECLEN); const kinds: Pw[] = s === 0 ? ['magnet', 'shield'] : (['magnet', 'boots', 'x2', 'fly', 'shield'] as Pw[]).sort(() => rnd.frac() - .5).slice(0, 3 + Math.min(1, s - 1));
      kinds.forEach((pw, i) => { const zz = 50 + (goal - 90) * (i + .5) / kinds.length; let best = 0, bl = 0; for (const l of [-1, 0, 1]) { const clear = Math.min(...this.obs.filter(o => o.lane === l || o.k === 'gap').map(o => Math.abs(o.z - zz)), 99); if (clear > best) { best = clear; bl = l; } } this.obs.push({ z: zz, lane: bl, k: 'item', len: .5, pw }); }); }
    this.obs.sort((a, b) => a.z - b.z); (this as any).goal = (s === 0 ? z : SECLEN) + 10; this.busy = false;
    this.pop('第 ' + (s + 1) + ' / ' + SECTIONS + ' 段' + (EASY ? ' · 无敌' : ''));
  }
  pop(t: string, c = '#ffe7b0') { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1400, delay: 500 }); }
  tip(k: string) { if (this.tips.has(k) || !TIPS[k]) return; this.tips.add(k); const t = this.hud.tip; t.setText(TIPS[k]).setAlpha(1); this.tweens.killTweensOf(t); this.tweens.add({ targets: t, alpha: 0, duration: 800, delay: 2600 }); }
  press: Record<string, boolean> = {};
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  update(_t: number, dms: number) { const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05); this.tm += dt; if (!bt.paused() && !this.busy && !bt.UI.active()) this.step(dt); else this.press = {}; this.draw(); }
  step(dt: number) {
    const bt = BT(), P = this.press; this.press = {}; // presses since the last frame, so a quick tap between two frames still counts
    const ed = (a: string) => this.edge(a), T = ['left', 'right', 'jump', 'up', 'down', 'dash', 'act'].reduce((o, a) => (o[a] = ed(a), o), {} as Record<string, boolean>); // touch buttons
    const left = P.left || T.left, right = P.right || T.right, jump = P.jump || T.jump || T.up, down = P.down || T.down || T.dash, fire = P.fire || T.act;
    if (left) this.lane = Math.max(-1, this.lane - 1); if (right) this.lane = Math.min(1, this.lane + 1);
    this.lx += Phaser.Math.Clamp(this.lane - this.lx, -dt * 9, dt * 9);
    if (jump && !(this.pw.fly > 0)) { if (this.h <= 0.001) { this.vy = this.pw.boots > 0 ? 13.5 : 9.2; this.jumps = 1; this.slide = 0; bt.AU.sfx('jump', .5); } else if (this.jumps === 1) { this.vy = 8; this.jumps = 2; bt.AU.sfx('jump', .7); bt.AU.sfx('whoosh', .4); } }
    if (jump && !(this.pw.fly > 0) && this.h > 0.001 && this.jumps !== 1) this.jumpBuf = .24; this.jumpBuf = Math.max(0, (this.jumpBuf || 0) - dt);
    if (down) { if (this.h > .05) this.vy = Math.min(this.vy, -12); this.slide = .65; bt.AU.sfx('dash', .4); }
    for (const k2 in this.pw) { const was = this.pw[k2]; this.pw[k2] -= dt; if (was > 0 && this.pw[k2] <= 0) { if (k2 === 'fly') { this.inv = 1.2; this.vy = 0; this.safeLand = 1.6; this.jumps = 1; } this.pop(PW[k2 as Pw].n + ' 结束了', '#c8d4f0'); } }
    if (this.pw.fly > 0) { this.h += (2.5 - this.h) * Math.min(1, dt * 4); this.vy = 0; this.slide = 0; }
    else { this.vy -= 26 * dt; this.h = Math.max(0, this.h + this.vy * dt); if (this.h === 0) { this.vy = 0; this.jumps = 0; if (this.jumpBuf > 0) { this.jumpBuf = 0; this.vy = this.pw.boots > 0 ? 13.5 : 9.2; this.jumps = 1; bt.AU.sfx('jump', .5); } } } this.slide = Math.max(0, this.slide - dt);
    this.fireCd -= dt; this.inv -= dt; this.safeLand = Math.max(0, (this.safeLand || 0) - dt); this.stumbleT -= dt; this.chaseT -= dt; if (this.chaseT <= 0) this.chase = 0;
    if (fire) { if (this.fireCd > 0) bt.bark('手还没热起来……（' + Math.ceil(this.fireCd) + ' 秒）'); else { const w = this.obs.find(o => o.k === 'wall' && !o.melted && o.z > 0 && o.z < 40 && o.lane === this.lane); this.fireCd = 6; if (w) { w.melted = true; bt.AU.sfx('boom', .4); this.cameras.main.flash(120, 255, 170, 90); bt.bark('Dream：烧开了！'); } else bt.bark('Dream：……前面这条道上没有冰墙呀？'); } }
    // it never stops speeding up (only a catch slows you back down a little)
    const v = this.speed * (this.stumbleT > 0 ? .55 : 1) * (this.pw.fly > 0 ? 1.15 : 1); this.dist += v * dt; this.speed = Math.min(EASY ? 26 : this.sec >= SECTIONS - 1 ? byDiff(34, 44, 48) : byDiff(31, 40, 45), this.speed + dt * (this.sec >= SECTIONS - 1 ? .35 : .28) * byDiff(.7, 1, 2));
    const myLane = Math.round(this.lx);
    for (const o of this.obs) { const pz = o.z; o.z -= v * dt; if (o.done) continue;
      if (o.k !== 'flake' && o.k !== 'shard' && o.k !== 'item' && o.k !== 'aflake' && o.k !== 'astar' && pz > 0 && pz < 30) this.tip(o.k);
      if ((o.k === 'flake' ? !(this.pw.fly > 0) : o.k === 'aflake' && this.pw.fly > 0) && this.pw.magnet > 0 && o.z <= 1.5) { o.done = true; const n = this.pw.x2 > 0 ? 2 : 1; this.flakes += n; this.flakeFx(n); bt.AU.sfx('blip', 1200 + (this.flakes % 5) * 100); if (this.flakes % 5 === 0) this.pop('雪花 +' + n + '（磁铁）', '#ffb0c0'); continue; }
      if (o.k === 'gap') { if (o.z <= 0 && o.z + o.len > 0 && this.h < .05 && this.safeLand > 0) { o.done = true; this.vy = 7; this.jumps = 1; this.pop('Dream 拉了你一把！', '#ffb070'); continue; }
        if (o.z <= 0 && o.z + o.len > 0 && this.h < .05) { o.done = true; if (this.shield || EASY) { this.shield = false; this.vy = 12; this.inv = 1; bt.AU.sfx('shield'); this.pop('护盾把你弹了起来！', '#9fe0ff'); continue; } this.caught('掉下去了——屋顶断开的地方要跳！'); return; } if (o.z + o.len <= 0) o.done = true; continue; }
      if (pz > 0 && o.z <= 0) { o.done = true; if (o.lane !== myLane) continue;
        if (o.k === 'item') { if (this.h < 2.6 && !(this.pw.fly > 0)) this.grab(o.pw!); continue; }
        if (o.k === 'aflake' || o.k === 'astar') { if (this.h > 1.9) { const n = (o.k === 'astar' ? 5 : 2) * (this.pw.x2 > 0 ? 2 : 1); this.flakes += n; this.flakeFx(n); bt.AU.sfx(o.k === 'astar' ? 'sparkle' : 'blip', o.k === 'astar' ? 1 : 1500 + (this.flakes % 5) * 120); if (o.k === 'astar') this.pop('夜空里的星星雪花 +' + n, '#ffe7b0'); } continue; }
        if (o.k === 'flake') { if (this.h < 1.2 && !(this.pw.fly > 0)) { this.flakes += this.pw.x2 > 0 ? 2 : 1; this.flakeFx(this.pw.x2 > 0 ? 2 : 1); bt.AU.sfx('blip', 1200 + (this.flakes % 5) * 100); } continue; }
        if (o.k === 'shard') { if (this.h > .5) { this.shardN++; bt.coins(10); bt.AU.sfx('pickup', .8); this.pop('星星碎片 ' + this.shardN + ' / 5', '#ffe7b0'); } continue; }
        const ok = this.pw.fly > 0 || (o.k === 'chimney' ? this.h > .4 || (this.vy > 0 && this.h > .05) /* already jumping: a slightly late jump clears it too */ : o.k === 'sign' ? this.slide > 0 : !!o.melted || this.h > 2.2);
        if (!ok && this.inv <= 0) { if (this.shield) { this.shield = false; this.inv = 1; bt.AU.sfx('shield'); this.cameras.main.flash(150, 160, 220, 255); this.pop('暖宝宝护盾挡住了！', '#9fe0ff'); } else this.stumble(o.k); } } }
    this.obs = this.obs.filter(o => o.z + o.len > -5);
    if (this.dist >= (this as any).goal) this.sectionDone();
  }
  flakeFx(n: number) { const p = this.P(this.lx, this.h + .9, 0); this.ffx.push({ x: p.x, y: p.y, t: 0, n }); if (this.ffx.length > 24) this.ffx.shift(); }
  grab(pw: Pw) { const bt = BT(), d = PW[pw]; bt.AU.sfx('pickup', 1); if (pw === 'shield') this.shield = true; else this.pw[pw] = d.t; if (pw === 'fly') { this.inv = d.t + 1; const span = this.speed * 1.15 * d.t; let lane = this.lane; for (let z = 8; z < span - 4; z += 3) { if (Math.random() < .12) lane = Phaser.Math.Clamp(lane + (Math.random() < .5 ? -1 : 1), -1, 1); this.obs.push({ z, lane, k: (Math.round(z) % 21 === 0 || Math.random() < .05) ? 'astar' : 'aflake', len: .5 }); } this.obs.sort((a, b) => a.z - b.z); } this.pop(d.n + '！', '#' + d.c.toString(16).padStart(6, '0'));
    if (!this.tips.has('pw' + pw)) { this.tips.add('pw' + pw); const t = this.hud.tip; t.setText(d.n + '：' + d.d).setAlpha(1); this.tweens.killTweensOf(t); this.tweens.add({ targets: t, alpha: 0, duration: 800, delay: 2200 }); } }
  stumble(k: Kind) { const bt = BT(); if (EASY) { this.inv = .8; bt.AU.sfx('shield'); this.cameras.main.flash(120, 160, 220, 255); this.pop('无敌！撞穿了', '#9fe0ff'); return; } this.inv = .8; bt.AU.sfx('hurt'); this.cameras.main.shake(180, .008);
    this.chase++; this.chaseT = byDiff(6, 7, 10); this.stumbleT = 1;
    if (this.chase >= (EASY ? 4 : byDiff(3, 2, 2))) { this.caught(k === 'wall' ? '又撞上冰墙了——暴风雪追上来了！' : byDiff('连着撞了三次——暴风雪追上来了！', '连着撞了两次——暴风雪追上来了！', '连着撞了两次——暴风雪追上来了！')); return; }
    bt.bark(k === 'chimney' ? '撞到烟囱了！暴风雪追近了——下次早点按 ↑。' : k === 'sign' ? '撞到招牌了！暴风雪追近了——下次按 ↓ 钻过去。' : '撞到冰墙了！暴风雪追近了——换道或按 E。'); }
  async caught(why: string) { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; this.fails++; bt.fail && bt.fail(); bt.AU.sfx('crash'); this.cameras.main.flash(400, 255, 255, 255);
    await bt.say(['|' + why, 'yao|没事，这一段再来一次！']); if (!bt.alive(tok)) return; await bt.fade(1, .25); if (!bt.alive(tok)) return; this.speed = Math.max(20, this.speed - 4); this.pw = {}; this.shield = false; this.startSection(this.sec); await bt.fade(0, .25); }
  skipBox: (() => void) | null = null; boxStep: (() => void) | null = null;
  helpOk() { return !!this.boxStep; }
  helpStep() { this.boxStep?.(); }
  skipGame() { if (this.skipBox) return this.skipBox; return this.busy || this.ended || this.attic ? null : () => { this.sec = this.sec <= 1 ? 1 : SECTIONS - 1; this.sectionDone(); }; } // the attic scene is always kept
  async sectionDone() { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.AU.sfx('perfect', .5);
    if (this.sec === 1) { await bt.fade(1, .4); if (!bt.alive(tok)) return; await bt.fade(0, .3); await this.atticScene(); if (!bt.alive(tok)) return; }
    if (this.sec + 1 >= SECTIONS) { this.finish(); return; }
    this.startSection(this.sec + 1); }
  // the music box: a ring closes onto the box; tap as it lands to turn the comb one note further through Silent Night
  musicBox(): Promise<void> {
    const bt = BT(), W2 = 1920, H2 = 1080, cx = W2 / 2, cy = 560;
    const P = bt.carolParse(bt.CAROLS.silent.mel), notes: number[] = P.notes.slice(0, 12).map((n: any) => n.m), need = notes.length;
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(30000), g = this.add.graphics(); c.add(this.add.rectangle(0, 0, W2, H2, 0x1a1016, .92).setOrigin(0)); c.add(g);
    const title = this.add.text(cx, 150, '阁楼 · 修八音盒', { fontFamily: '"Wenkai","Kuaile",serif', fontSize: '52px', color: '#ffe7b0' }).setOrigin(.5); c.add(title);
    const info = this.add.text(cx, 900, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffffff', align: 'center' }).setOrigin(.5); c.add(info);
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['拧一下', 'KeyJ'] }); // phone: one button for this, not the chase's
    let ok = 0, miss = 0, t = 0, period = 1.2, flash = 0, judge = '', jt = 0, cd = 0; const prevMus = bt.AU.cur; bt.AU.play('', .2); /* stops a recorded tune too */ if (bt.AU.c) { const g = bt.AU.mus.gain, t = bt.AU.c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.6, t, .05); } bt.AU.cur = 'musicbox'; bt.AU.arr = null; // quiet the room so you hear the box
    return new Promise(res => {
      const tap = () => { if (cd > 0) return; const ph = (t % period) / period, d = Math.min(ph, 1 - ph);
        if (d < .2) { if (bt.AU.ok && bt.AU.ok()) bt.INS.box(bt.AU.c.currentTime + .01, bt.mf(notes[ok]), .2); ok++; flash = 1; judge = d < .08 ? '完美' : '好'; jt = .5; period = Math.max(.85, period * .97); t = 0; cd = .18;
          if (ok >= need) { finish(); } }
        else { miss++; cd = .25; bt.AU.sfx('miss', .5); judge = ['慢一点……一下一下来。', '诶，拧过头了。', '没事，再来。'][miss % 3]; jt = .9; } };
      const kd = (e: KeyboardEvent) => { if (['KeyJ'].includes(e.code) && !e.repeat) { e.preventDefault && e.preventDefault(); tap(); } };
      const pd = () => tap();
      const up = (_: number, dms: number) => { const dt = Math.min(.05, dms / 1000); t += dt; cd -= dt; flash = Math.max(0, flash - dt * 3); jt -= dt; const ph = (t % period) / period;
        g.clear(); g.fillStyle(0xffc86a, .12 + flash * .3).fillCircle(cx, cy, 260);
        // the box: wooden case, brass comb and cylinder, crank
        g.fillStyle(0x5a3a26, 1).fillRoundedRect(cx - 170, cy - 40, 340, 150, 16); g.fillStyle(0x7a5038, 1).fillRoundedRect(cx - 170, cy - 110, 340, 80, 16); g.fillStyle(0xc9903c, 1).fillRoundedRect(cx - 120, cy - 20, 240, 40, 10);
        for (let i = 0; i < 12; i++) g.fillStyle(i < ok ? 0xffe07a : 0xa8783a, 1).fillRect(cx - 110 + i * 19, cy + 30, 12, 50 - i * 2); g.lineStyle(10, 0xd8b04a, 1).lineBetween(cx + 170, cy + 30, cx + 230, cy + 30 + Math.sin(t * 4) * 0); g.fillStyle(0xd8b04a, 1).fillCircle(cx + 236, cy + 30, 14);
        // the closing ring and the target
        const r = 60 + (1 - ph) * 240; g.lineStyle(28, 0xfff3c4, .16).strokeCircle(cx, cy, 70); g.lineStyle(10, 0xffd47a, .3 + .7 * ph).strokeCircle(cx, cy, r); g.lineStyle(6, ph > .8 ? 0x9affb0 : 0xfff3c4, .9).strokeCircle(cx, cy, 60);
        for (let i = 0; i < need; i++) g.fillStyle(i < ok ? 0xffd47a : 0x3a2a30, 1).fillCircle(cx - (need - 1) * 18 + i * 36, 260, 12);
        info.setText((jt > 0 ? judge + '\n' : '\n') + '对上 ' + ok + ' / ' + need + ' 个音 · 光圈收到中间那一圈时按 J（或点一下）'); };
      const finish = () => { bt.touchKeys && bt.touchKeys(null); this.skipBox = null; this.boxStep = null; this.input.keyboard!.off('keydown', kd); this.input.off('pointerdown', pd); this.events.off('update', up); bt.AU.sfx('perfect', .6); this.time.delayedCall(700, () => { c.destroy(); bt.AU.cur = ''; if (prevMus) bt.AU.play(prevMus, 1); if (miss === 0) bt.addAch && bt.addAch('musicbox0'); res(); }); };
      this.boxStep = () => { cd = 0; t = 0; tap(); };
      this.skipBox = () => { miss = 1; ok = need; finish(); };
      this.input.keyboard!.on('keydown', kd); this.input.on('pointerdown', pd); this.events.on('update', up);
    });
  }
  async atticScene() {
    const bt = BT(), tok = this.tok; this.attic = true; bt.AU.sfx('creak');
    await bt.say(['|一扇半开的天窗。你们钻进了一间堆满旧物的阁楼，暴风雪被关在了外面。', 'yao|……先喘口气。外面风太大，得等一会儿才能走。', '|角落里有个落满灰的八音盒，发条断了一半。', 'yao|我们把它修好吧，有点声音就没那么怕了。', 'yao|我来上发条，你帮我按着节拍——它的齿轮卡住了。']); if (!bt.alive(tok)) return;
    await bt.say(['|她拧着发条，你扶着八音盒，一下、一下。', '|（光圈收到八音盒正中的那一刻，按 J，或者点一下。对上一下，就响一个音。）']); if (!bt.alive(tok)) return;
    await this.musicBox(); if (!bt.alive(tok)) return;
    await bt.say(['yao|……响了。是《平安夜》。', 'yao|前几天冬至，我忙着赶报告，过完了才想起来。', 'yao|有句老话说：「冬至不端饺子碗，冻掉耳朵没人管」。', 'yao|九月来了以后就没回过家。']); if (!bt.alive(tok)) return;
    bt.prop('beam:two'); await bt.say(['|阁楼角落有一本旧书，书签夹在一页插图上：两座摆钟挂在同一根木梁上。', 'yao|惠更斯，1665 年。挂在同一根梁上的两座钟，过一夜会自己对上节拍。耦合振子。', 'me|那一座钟自己走呢？']); if (!bt.alive(tok)) return;
    bt.prop('beam:one'); await bt.say(['yao|有一点扰动就会越走越偏……最后停下来。']); bt.prop(null); if (!bt.alive(tok)) return;
    await bt.stage([['at', ['|她把一只手套塞给你。「借你的。到站再还。」']]]); if (!bt.alive(tok)) return;
    await bt.say(['|窗外的风声越来越近。', 'yao|它快追上来了。走之前……只来得及再做一件事。']); if (!bt.alive(tok)) return;
    { const c2 = await bt.choose(['用手机把八音盒的旋律录下来', '把书上那页「两座钟」拍下来', '先把天窗钉牢，拖住风雪']); if (!bt.alive(tok)) return; bt.G.cho = bt.G.cho || {}; bt.G.cho.attic = c2; bt.save();
      await bt.say([['yao|录好了。……以后想家的时候可以听。', 'yao|拍它干嘛？……算了，你就爱存资料是吧。', 'yao|钉牢了！这下它至少得绕一会儿。'][c2]]); if (!bt.alive(tok)) return; }
    bt.addClue('huygens'); bt.addMem('musicbox'); bt.about('home'); this.attic = false; bt.bark('它又追上来了——走！');
  }
  async finish() {
    const bt = BT(), tok = this.tok; this.ended = true; this.busy = true; bt.addMem('bell'); bt.bond(2); if (this.shardN >= 5) bt.addAch('roofshard');
    await bt.stage([['rn', ['|' + 'Northern Quarter 的屋顶上，雪是横着飞的。整座城在脚下亮着。'], 'roof']]); if (!bt.alive(tok)) return;
    await bt.say(['|最后一个屋顶的尽头挂着一串小铃铛。Dream 顺手摘了下来。', 'yao|一路捡了 ' + this.flakes + ' 片雪花、' + this.shardN + ' 块星星碎片。……可以啊，有点东西。', 'yao|前面就是 Deansgate。下面停着一架雪橇——']); if (!bt.alive(tok)) return; await bt.fade(1, .5); bt.nextCh(3);
  }
  // ----- drawing: a road-style projection, the camera just behind and above you -----
  P(lx: number, h: number, z: number) { const s = CAM / (z + CAM); return { x: 960 + lx * LW * s, y: HOR + (GY - HOR) * s - h * 260 * s, s }; }
  icon(g: Phaser.GameObjects.Graphics, pw: Pw, x: number, y: number, r: number, c: number) {
    if (pw === 'magnet') { g.lineStyle(r * .45, c, 1); g.beginPath(); g.arc(x, y - r * .1, r * .7, Math.PI, 0, true); g.strokePath(); g.fillStyle(0xdfe8ff, 1).fillRect(x - r * .92, y - r * .1, r * .45, r * .5).fillRect(x + r * .47, y - r * .1, r * .45, r * .5); }
    else if (pw === 'boots') { g.fillStyle(c, 1).fillRoundedRect(x - r * .6, y - r * .8, r * .7, r * 1.1, r * .2).fillRoundedRect(x - r * .6, y + r * .1, r * 1.3, r * .4, r * .15); g.lineStyle(r * .15, 0xdfe8ff, 1); for (let i = 0; i < 3; i++) g.lineBetween(x - r * .5 + i * r * .4, y + r * .6, x - r * .3 + i * r * .4, y + r * .9); }
    else if (pw === 'x2') { g.fillStyle(c, 1).fillCircle(x - r * .35, y, r * .5); g.lineStyle(r * .22, 0x1a1030, 1).lineBetween(x + r * .1, y - r * .4, x + r * .8, y + r * .4).lineBetween(x + r * .8, y - r * .4, x + r * .1, y + r * .4); }
    else if (pw === 'fly') { g.fillStyle(c, 1).fillTriangle(x, y - r, x - r * .6, y + r * .3, x + r * .6, y + r * .3); g.fillCircle(x, y + r * .25, r * .6); g.fillStyle(0xffe27a, 1).fillCircle(x, y + r * .3, r * .3); }
    else { g.fillStyle(c, 1).fillRoundedRect(x - r * .6, y - r * .8, r * 1.2, r * 1.6, r * .3); g.fillStyle(0xffffff, .8).fillRect(x - r * .35, y - r * .3, r * .7, r * .15).fillRect(x - r * .35, y, r * .7, r * .15); }
  }
  draw() {
    const g = this.g; g.clear(); const t = this.tm; if (this.art.ready) { g.setDepth(30); this.drawArt(g, t); return; }
    // roof surface: three lanes, tiles scrolling towards you
    const far = this.P(0, 0, 70); g.fillStyle(0x3a3060, 1).fillRect(0, HOR, 1920, 1080 - HOR);
    const quad = (z0: number, z1: number, col: number, a = 1, w = 1.6) => { const a0 = this.P(-w, 0, z0), b0 = this.P(w, 0, z0), a1 = this.P(-w, 0, z1), b1 = this.P(w, 0, z1); g.fillStyle(col, a).fillPoints([{ x: a0.x, y: a0.y }, { x: b0.x, y: b0.y }, { x: b1.x, y: b1.y }, { x: a1.x, y: a1.y }], true); };
    quad(-1, 70, 0x6a5a8a); void far;
    const off = (this.dist % 4); for (let z = -off; z < 70; z += 4) quad(z, z + 2, 0x5a4a7a, .8);
    g.lineStyle(3, 0xd8d0ff, .35); for (const l of [-.5, .5]) { const a = this.P(l, 0, -1), b = this.P(l, 0, 70); g.lineBetween(a.x, a.y, b.x, b.y); }
    // roof edges with snow
    for (const sd of [-1, 1]) { const a = this.P(sd * 1.6, 0, -1), b = this.P(sd * 1.6, 0, 70); g.lineStyle(10, 0xf4f8ff, .9).lineBetween(a.x, a.y, b.x, b.y); }
    // obstacles, far to near
    const sorted = this.obs.filter(o => o.z > -2 && o.z < 70).sort((a, b) => b.z - a.z);
    for (const o of sorted) {
      if (o.k === 'gap') { quad(Math.max(-1, o.z), o.z + o.len, 0x0a0820); for (let i = 0; i < 6; i++) { const p = this.P(-1.4 + i * .56, -2, o.z + o.len * .6); g.fillStyle(0xffd87a, .5).fillCircle(p.x, p.y, 6 * p.s); } continue; }
      const box = (x0: number, x1: number, h0: number, h1: number, z0: number, z1: number, front: number, top: number, a = 1) => {
        const A = this.P(x0, h1, z0), B = this.P(x1, h1, z0), C = this.P(x1, h0, z0), D = this.P(x0, h0, z0), A2 = this.P(x0, h1, z1), B2 = this.P(x1, h1, z1);
        g.fillStyle(top, a).fillPoints([{ x: A.x, y: A.y }, { x: B.x, y: B.y }, { x: B2.x, y: B2.y }, { x: A2.x, y: A2.y }], true); g.fillStyle(front, a).fillRect(D.x, A.y, C.x - D.x, D.y - A.y); return { A, C, D }; };
      const L = o.lane, x0 = L - .42, x1 = L + .42;
      if (o.k === 'chimney') { const r = box(x0 + .08, x1 - .08, 0, .5, o.z, o.z + .9, 0xa84a3a, 0xd8d8e8); g.lineStyle(Math.max(1, 3 * r.A.y / 900), 0x7a3428, .8); for (let i = 1; i < 3; i++) { const y = r.A.y + (r.D.y - r.A.y) * i / 3; g.lineBetween(r.D.x, y, r.C.x, y); } }
      else if (o.k === 'sign') { const top = this.P(L, 1.7, o.z), bot = this.P(L, .75, o.z), s = top.s; g.lineStyle(Math.max(2, 8 * s), 0x3a3a4a, 1).lineBetween(this.P(x0, 0, o.z).x, this.P(x0, 0, o.z).y, this.P(x0, 1.8, o.z).x, this.P(x0, 1.8, o.z).y).lineBetween(this.P(x1, 0, o.z).x, this.P(x1, 0, o.z).y, this.P(x1, 1.8, o.z).x, this.P(x1, 1.8, o.z).y);
        g.fillStyle(0xff4a6a, 1).fillRoundedRect(this.P(x0, 0, o.z).x, top.y, this.P(x1, 0, o.z).x - this.P(x0, 0, o.z).x, bot.y - top.y, 10 * s); g.fillStyle(0xffe7b0, 1).fillRect(this.P(x0 + .12, 0, o.z).x, top.y + (bot.y - top.y) * .35, (this.P(x1, 0, o.z).x - this.P(x0, 0, o.z).x) * .7, (bot.y - top.y) * .3); }
      else if (o.k === 'wall') { if (!o.melted) { box(x0, x1, 0, 2.1, o.z, o.z + .5, 0x9fd8f8, 0xd8f2ff, .85); const p = this.P(L, 1.6, o.z); g.fillStyle(0xffffff, .7).fillCircle(p.x - 20 * p.s, p.y, 10 * p.s); } }
      else if (o.k === 'flake') { const mg = this.pw.magnet > 0 ? Math.pow(Phaser.Math.Clamp(1 - o.z / 28, 0, 1), 1.6) : 0; const p = this.P(L + (this.lx - L) * mg, .5 + (this.h + .7 - .5) * mg + Math.sin(t * 4 + o.z) * .05, o.z * (1 - mg * .35)); if (mg > 0) { const me = this.P(this.lx, this.h + .7, 0); g.lineStyle(Math.max(1, 3 * p.s), 0xff8a9a, .25 + mg * .5).lineBetween(p.x, p.y, p.x + (me.x - p.x) * .25, p.y + (me.y - p.y) * .25); } const r = 20 * p.s; g.fillStyle(0xffd23a, .22 + .1 * Math.sin(t * 6 + o.z)).fillCircle(p.x, p.y, r * 1.6); g.lineStyle(Math.max(1.5, 6 * p.s), 0xffc83a, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t; g.lineBetween(p.x - Math.cos(a) * r, p.y - Math.sin(a) * r, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } g.lineStyle(Math.max(1, 2.5 * p.s), 0xfff6c8, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t; g.lineBetween(p.x - Math.cos(a) * r * .8, p.y - Math.sin(a) * r * .8, p.x + Math.cos(a) * r * .8, p.y + Math.sin(a) * r * .8); } g.fillStyle(0xffffff, 1).fillCircle(p.x, p.y, 4 * p.s); }
      else if (o.k === 'aflake' || o.k === 'astar') { const p = this.P(L, 2.6 + Math.sin(t * 3 + o.z) * .1, o.z), r = (o.k === 'astar' ? 34 : 22) * p.s, c = o.k === 'astar' ? 0xffe27a : 0xbfe8ff; g.fillStyle(c, .25).fillCircle(p.x, p.y, r * 1.7); if (o.k === 'astar') { g.fillStyle(c, 1).fillTriangle(p.x, p.y - r, p.x - r * .6, p.y + r * .2, p.x + r * .6, p.y + r * .2).fillTriangle(p.x, p.y + r * .7, p.x - r * .7, p.y - r * .3, p.x + r * .7, p.y - r * .3); } else { g.lineStyle(Math.max(1.5, 5 * p.s), c, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t; g.lineBetween(p.x - Math.cos(a) * r, p.y - Math.sin(a) * r, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } } }
      else if (o.k === 'item') { const d = PW[o.pw!], p = this.P(L, .9 + Math.sin(t * 3 + o.z) * .12, o.z), r = 34 * p.s; g.fillStyle(d.c, .25).fillCircle(p.x, p.y, r * 1.7); g.fillStyle(0x1a1030, .85).fillCircle(p.x, p.y, r); g.lineStyle(Math.max(2, 5 * p.s), d.c, 1).strokeCircle(p.x, p.y, r); this.icon(g, o.pw!, p.x, p.y, r * .62, d.c); }
      else if (o.k === 'shard') { const p = this.P(L, 1.25, o.z), r = 26 * p.s; g.fillStyle(0xffe7b0, .3).fillCircle(p.x, p.y, r * 1.6); g.fillStyle(0xffe7b0, 1).fillTriangle(p.x, p.y - r, p.x - r * .6, p.y, p.x + r * .6, p.y).fillTriangle(p.x, p.y + r, p.x - r * .6, p.y, p.x + r * .6, p.y); }
    }
    // you and Dream (she runs half a step behind, in the next lane)
    // you and Dream run side by side in the same lane, hand in hand: she jumps and slides with you
    const me = this.P(this.lx - .2, this.h, 0), dp = this.P(this.lx + .22, this.h, .15), sx = this.slide > 0 ? 1.25 : 1, sy = this.slide > 0 ? .55 : 1;
    g.fillStyle(0x000000, .25).fillEllipse(this.P(this.lx, 0, 0).x, this.P(this.lx, 0, 0).y, 170, 28);
    g.lineStyle(5, 0xffd0d8, .9).lineBetween(me.x + 22, me.y - 70 * sy, dp.x - 20 * dp.s, dp.y - 70 * sy * dp.s);
    this.me.setPosition(me.x, me.y).setScale(sx, sy).setAlpha(this.inv > 0 && Math.floor(t * 12) % 2 === 0 ? .5 : 1).setAngle(this.stumbleT > 0 ? Math.sin(t * 30) * 8 : 0);
    this.dr.setPosition(dp.x, dp.y).setScale(dp.s * sx, dp.s * sy).setAlpha(this.me.alpha).setAngle(this.me.angle).setDepth(40);
    if (this.pw.magnet > 0) { const me = this.P(this.lx, this.h + .7, 0); for (let i = 0; i < 3; i++) { const r = ((t * 140 + i * 60) % 180); g.lineStyle(4, 0xff5a6a, .5 * (1 - r / 180)).strokeCircle(me.x, me.y, 60 + r); } this.icon(g, 'magnet', me.x, me.y - 150, 26, 0xff5a6a); }
    this.drawSparks(g);
    if (this.shield) { g.lineStyle(5, 0x9fe0ff, .5 + .3 * Math.sin(t * 6)).strokeEllipse(this.P(this.lx, this.h + .36, 0).x, this.P(this.lx, this.h + .36, 0).y, 250, 210); }
    if (this.pw.fly > 0) for (let i = 0; i < 6; i++) { const p = this.P(this.lx, this.h - .2, 0); g.fillStyle([0xff9a3a, 0xffd23a][i % 2], .6).fillCircle(p.x - 50 + i * 20, p.y + 20 + ((t * 300 + i * 40) % 80), 10 - (t * 10 + i) % 8); }
    // the blizzard right behind you: closer after each stumble
    const close = this.chase > 0 ? 1 : 0, edge = 1080 - (close ? 130 : 50) - Math.sin(t * 2) * 10;
    g.fillStyle(0xf4f8ff, close ? .55 : .35).fillRect(0, edge, 1920, 1080 - edge); for (let i = 0; i < 24; i++) g.fillStyle(0xffffff, .5).fillCircle((i * 97 + t * 300) % 1960 - 20, edge + Math.sin(t * 3 + i) * 20, 30 + (i % 4) * 10);
    this.drawHud(g);
  }
  drawSparks(g: Phaser.GameObjects.Graphics) {
    { const hx = 520, hy = 44; this.ffx = this.ffx.filter(f => (f.t += 1 / 60) < .75); for (const f of this.ffx) { const k = f.t / .75;
        if (k < .3) { const r = 20 + k * 200; g.lineStyle(4, 0xffd23a, 1 - k / .3).strokeCircle(f.x, f.y, r); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + k * 4; g.lineStyle(3, 0xdff4ff, 1 - k / .3).lineBetween(f.x + Math.cos(a) * r * .4, f.y + Math.sin(a) * r * .4, f.x + Math.cos(a) * r * .8, f.y + Math.sin(a) * r * .8); } }
        const u = Math.min(1, k * 1.4), e = u * u * (3 - 2 * u), x = f.x + (hx - f.x) * e, y = f.y + (hy - f.y) * e - Math.sin(u * Math.PI) * 120; g.fillStyle(0xffd23a, .35).fillCircle(x, y, 22 - u * 10); g.lineStyle(4, 0xffc83a, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + k * 6; g.lineBetween(x - Math.cos(a) * 14, y - Math.sin(a) * 14, x + Math.cos(a) * 14, y + Math.sin(a) * 14); }
        if (f.n > 1 && k < .5) g.fillStyle(0xffd23a, 1 - k * 2).fillCircle(f.x + 40, f.y - 60 - k * 80, 10); } }
  }
  // the same scene with rendered things (art/roofArt.ts)
  drawArt(g: Phaser.GameObjects.Graphics, t: number) {
    const K = this.art.kit, U = 130, far = (z: number) => Phaser.Math.Clamp((72 - z) / 14, 0, 1); K.begin(); this.art.street(this.dist, this.obs.filter(o => o.k === 'gap' && o.z + o.len > -6 && o.z < 72)); let n = 0;
    for (const o of this.obs) { if (o.z <= -2.5 || o.z >= 72 || o.k === 'gap') continue; const L = o.lane, d = 20 - o.z * .2, id = (k: string) => k + (o as any).id, a = far(o.z); (o as any).id ??= ++this.obId; n++;
      if (o.k === 'chimney' || o.k === 'sign' || (o.k === 'wall' && !o.melted)) { const p = this.P(L, 0, o.z); K.put(id('o'), o.k === 'wall' ? 'icewall' : o.k, p.x, p.y, U * p.s, d).setAlpha(o.z < -.5 ? Math.max(0, 1 + (o.z + .5) / 2) : a); if (o.k === 'chimney' && !calm()) for (let i = 0; i < 2; i++) { const u = (t * .5 + i * .5 + o.z % 1 * 0) % 1, q = this.P(L + (i - .5) * .3, .7 + u * .9, o.z + .4); K.glow(id('m' + i), q.x + u * 26 * p.s, q.y, (60 + u * 120) * p.s, (50 + u * 90) * p.s, 0xd8dcf4, .32 * (1 - u) * a, d + .05, false); } }
      else if (o.k === 'wall') { const p = this.P(L, 0, o.z); for (let i = 0; i < 4; i++) { const u = (t * .9 + i * .25) % 1; K.glow(id('v' + i), p.x + (i - 1.5) * 60 * p.s, p.y - u * 260 * p.s, 150 * p.s, 120 * p.s, 0xe8f2ff, .4 * (1 - u), d, false); } K.glow(id('w'), p.x, p.y, 330 * p.s, 60 * p.s, 0x9fdcff, .4, d, false); }
      else if (o.k === 'flake') { const mg = this.pw.magnet > 0 ? Math.pow(Phaser.Math.Clamp(1 - o.z / 28, 0, 1), 1.6) : 0, p = this.P(L + (this.lx - L) * mg, .5 + (this.h + .7 - .5) * mg + Math.sin(t * 4 + o.z) * .05, o.z * (1 - mg * .35)); K.glow(id('g'), p.x, p.y, 120 * p.s, 120 * p.s, 0xffb030, .5 * a, d - .01); const im = K.put(id('o'), 'gold', p.x, p.y, 62 * p.s, d).setAlpha(a).setOrigin(.5); im.setRotation(t * 1.4 + o.z); }
      else if (o.k === 'aflake' || o.k === 'astar') { const p = this.P(L, 2.6 + Math.sin(t * 3 + o.z) * .1, o.z), st = o.k === 'astar'; K.glow(id('g'), p.x, p.y, (st ? 170 : 120) * p.s, (st ? 170 : 120) * p.s, st ? 0xffc050 : 0x6ab8ff, .5 * a, d - .01); K.put(id('o'), st ? 'star' : 'flake', p.x, p.y, (st ? 84 : 62) * p.s, d).setAlpha(a).setOrigin(.5).setRotation(st ? Math.sin(t * 3 + o.z) * .3 : t * 1.4 + o.z); }
      else if (o.k === 'item') { const p = this.P(L, .9 + Math.sin(t * 3 + o.z) * .12, o.z); K.glow(id('g'), p.x, p.y, 210 * p.s, 210 * p.s, PW[o.pw!].c, .5 * a, d - .01); K.put(id('o'), 'pw' + o.pw, p.x, p.y, 96 * p.s, d).setAlpha(a).setOrigin(.5).setRotation(Math.sin(t * 2.2 + o.z) * .1); }
      else if (o.k === 'shard') { const p = this.P(L, 1.25, o.z); K.glow(id('g'), p.x, p.y, 170 * p.s, 170 * p.s, 0xffd070, .6 * a, d - .01); K.put(id('o'), 'star', p.x, p.y, 74 * p.s, d).setAlpha(a).setOrigin(.5).setScale(74 * p.s / 102 * Math.cos(t * 2.4) || .01, 74 * p.s / 102); } }
    // the two of you, hand in hand
    const f = this.h > .05 ? 'j' : this.slide > 0 ? 's' : Math.floor(this.dist * .55) % 2 ? 'a' : 'b', f2 = f === 'a' ? 'b' : f === 'b' ? 'a' : f, bob = f === 'a' || f === 'b' ? Math.abs(Math.sin(this.dist * .55 * Math.PI)) * 9 : 0, me = this.P(this.lx - .2, this.h, 0), dp = this.P(this.lx + .2, this.h, .15), al = this.inv > 0 && Math.floor(t * 12) % 2 === 0 ? .55 : 1, an = this.stumbleT > 0 ? Math.sin(t * 30) * .14 : (this.lane - this.lx) * .16, gd = this.P(this.lx, 0, 0), S = 108;
    K.glow('sh', gd.x, gd.y, 330 - Math.min(150, this.h * 60), 60, 0x120c30, .7, 19.9, false);
    K.put('me', 'run_me' + (BT().G.gender === 'f' ? '_f' : '') + '_' + f, me.x, me.y - bob + 4, S, 21.2).setAlpha(al).setRotation(an); K.put('dr', 'run_dr_' + f2, dp.x, dp.y - bob + 4, S, 21.1).setAlpha(al).setRotation(an); this.me.setVisible(false); this.dr.setVisible(false);
    if (this.pw.magnet > 0) { const c = this.P(this.lx, this.h + .7, 0); for (let i = 0; i < 3; i++) { const r = ((t * 140 + i * 60) % 180); g.lineStyle(4, 0xff5a6a, .5 * (1 - r / 180)).strokeCircle(c.x, c.y, 60 + r); } K.put('mg', 'pwmagnet', c.x, c.y - 210, 60, 24).setOrigin(.5); }
    if (this.shield) { const c = this.P(this.lx, this.h + .42, 0); K.glow('sd', c.x, c.y, 420, 340, 0x5ac0ff, .28 + .1 * Math.sin(t * 6), 22); g.lineStyle(4, 0x9fe0ff, .5 + .3 * Math.sin(t * 6)).strokeEllipse(c.x, c.y, 300, 250); }
    if (this.pw.fly > 0) for (let i = 0; i < 9; i++) { const c = this.P(this.lx, this.h, 0), u = (t * 1.6 + i / 9) % 1; K.glow('fl' + i, c.x - 70 + (i * 53 % 140), c.y + u * 130, 90 * (1 - u) + 20, 110 * (1 - u) + 20, i % 2 ? 0xff7a2a : 0xffc04a, .8 * (1 - u), 19.95); }
    // snow rushing past, and the blizzard right behind you: closer after each stumble
    if (!calm()) for (let i = 0; i < 34; i++) { const z = 60 - ((this.dist * 1.1 + t * 6 + i * 17.3) % 64), q = this.P(((i * 73) % 100 / 50 - 1) * 4.2, ((i * 37) % 100) / 32 - .1, z); K.glow('sn' + i, q.x, q.y, 16 * q.s + 3, 16 * q.s + 3, 0xffffff, .75 * Math.min(1, (60 - z) / 12), 23, false); }
    const close = this.chase > 0 ? 1 : 0, edge = 1080 - close * 120 + 30; for (let i = 0; i < 16; i++) K.glow('bz' + i, ((i * 131 + t * 190) % 2300) - 190, edge + (i % 3) * 26 + Math.sin(t * 2 + i) * 16, 520, 260 + (i % 4) * 40, 0xeaf0ff, close ? .85 : .6, 25, false);
    K.end(); this.drawSparks(g); this.drawHud(g);
  }
  obId = 0;
  drawHud(g: Phaser.GameObjects.Graphics) {
    this.hudT -= 1 / 60; const hudNow = this.hudT <= 0; if (hudNow) this.hudT = .2;
    if (hudNow) { const L2: string[] = []; for (const k2 in this.pw) if (this.pw[k2] > 0) L2.push(PW[k2 as Pw].n + ' ' + Math.ceil(this.pw[k2]) + ' 秒'); if (this.shield) L2.push('暖宝宝护盾 ✓'); this.hud.pw.setText(L2.join('    ')); }
    // hud (top left, clear of the key legend)
    const goal = (this as any).goal || SECLEN, pct = Math.min(1, this.dist / goal);
    if (hudNow) this.hud.t.setText(`第 ${this.sec + 1} / ${SECTIONS} 段  ${Math.round(pct * 100)}%    速度 ×${(this.speed / 22).toFixed(1)}    雪花 ${this.flakes}    星星碎片 ${this.shardN} / 5\nDream 烧冰：${this.fireCd > 0 ? Math.ceil(this.fireCd) + ' 秒' : '可用（E）'}${this.chase ? '    暴风雪追近了！别再撞了' : ''}`);
    g.fillStyle(0x1a1030, .7).fillRect(40, 104, 460, 12); g.fillStyle(0xffd47a, 1).fillRect(40, 104, 460 * pct, 12);
  }
}
