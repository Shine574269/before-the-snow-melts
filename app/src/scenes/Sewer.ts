// CHAPTER 07 — 地下管道 · a side-scrolling platformer in a classic platformer style, through Manchester's frozen
// Victorian sewers towards the Town Hall. Run, jump on snow blobs, hit ? blocks for Dream's mitten (an extra hit) and her
// fire (throw fireballs), reach the scarf flag at the end of each of three levels. All art is drawn here, nothing borrowed.
import Phaser from 'phaser';
import { requireMini } from './Arcade';
import { makeTownTextures } from '../townArt';
import { ruleCard, EASY, byDiff } from '../core';
import { Kit, calm } from '../art/kit';
import { FRAMES } from '../atlas/sew';

const BT = () => (window as any).BT;
const T = 72, ROWS = 15, GRAV = 2600;
let BLOB = 90, STEAM = 1.2; // how fast the snow blobs walk, and how many of every 3 seconds the vents blow; set when a level is loaded, so a change of difficulty counts from the next level
type Tile = '' | '#' | 'B' | '?' | 'M' | 'F' | 'U' | 'P' | 'p' | 'H';
interface Ent { x: number; y: number; vx: number; vy: number; w: number; h: number; k: 'blob' | 'mitten' | 'fire' | 'ball' | 'coin'; dead?: number; g?: boolean; life?: number }
const LEVELS = [
  { name: '7-1 · 下水道入口', ice: false, tip: '踩到雪团怪的头上就能踩扁它；从侧面碰到会受伤。头顶有「?」的方块，从下面顶它！' },
  { name: '7-2 · 结冰的暗河', ice: true, tip: '这一关地面结冰，停下来会滑一段——提前松手。拿到火苗以后按 J 扔火球。' },
  { name: '7-3 · 蒸汽管道', ice: false, tip: '管道里会喷蒸汽（白色的柱子），等它停了再过。' },
  { name: '7-4 · 钟楼地基', ice: true, tip: '最后一关：地面结冰又有蒸汽，提前松手、看准再跳。终点就是市政厅的地基。' },
];
// level maps are generated from a short recipe so every jump is known to be possible (max gap 3 tiles, max step 3 tiles)
function buildLevel(n: number): { map: Tile[][]; blobs: [number, number][]; vents: number[]; len: number; checks: number[] } {
  const W = [150, 170, 190, 210][n], map: Tile[][] = []; for (let r = 0; r < ROWS; r++) { map.push(new Array(W).fill('')); }
  const ground = (c0: number, c1: number) => { for (let c = c0; c < c1; c++) { map[13][c] = '#'; map[14][c] = '#'; } };
  const blobs: [number, number][] = [], vents: number[] = [], checks: number[] = [];
  const R = new Phaser.Math.RandomDataGenerator(['sewer' + n]);
  ground(0, W);
  const pipe = (c: number, h: number) => { for (let r = 13 - h; r < 13; r++) { map[r][c] = r === 13 - h ? 'P' : 'p'; map[r][c + 1] = r === 13 - h ? 'P' : 'p'; } };
  const row = (c: number, r: number, s: string) => { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') map[r][c + i] = s[i] as Tile; };
  const stairs = (c: number, h: number, down = false) => { for (let i = 0; i < h; i++) for (let r = 0; r <= i; r++) map[12 - r][down ? c + h - 1 - i : c + i] = 'H'; };
  const gap = (c: number, w: number) => { for (let k = c; k < c + w; k++) { map[13][k] = ''; map[14][k] = ''; } };
  // a hand-made opening for each level, then sections from a small pool, then the stairs to the flag
  if (n === 0) { row(10, 9, '?'); row(14, 9, 'BMB?B'); row(16, 5, '?'); pipe(24, 2); blobs.push([22, 12]); pipe(32, 3); blobs.push([36, 12], [38, 12]); pipe(42, 3); gap(48, 2); row(54, 9, 'B?B'); row(58, 5, 'BBBBB'); blobs.push([57, 4], [60, 12]); }
  else if (n === 1) { row(8, 9, 'B?BFB'); blobs.push([16, 12], [18, 12]); gap(22, 3); row(28, 9, '?B?'); pipe(34, 3); blobs.push([38, 12]); gap(42, 2); stairs(46, 3); gap(49, 2); stairs(51, 3, true); blobs.push([58, 12], [60, 12]); }
  else { row(8, 9, 'BMB'); pipe(14, 2); vents.push(14); blobs.push([18, 12]); pipe(22, 3); gap(26, 3); row(26, 9, 'BBB'); pipe(32, 2); vents.push(32); row(36, 9, '?F?'); blobs.push([40, 12], [42, 12]); gap(46, 3); stairs(50, 4); gap(54, 3); stairs(57, 4, true); }
  let c = 66; checks.push(c);
  while (c < W - 26) {
    const k = R.between(0, 5);
    if (k === 0) { pipe(c + 2, R.between(2, 3)); blobs.push([c + 6, 12]); if (n >= 2 && R.frac() < .6) vents.push(c + 2); c += 10; }
    else if (k === 1) { gap(c + 2, n >= 3 ? 3 : n === 0 ? 2 : R.between(2, 3)); c += 8; }
    else if (k === 2) { row(c + 1, 9, R.pick(['B?B', '?B?B', 'BB?BB', 'B' + R.pick(['M', 'F']) + 'B'])); blobs.push([c + 3, 12], [c + 5, 12]); c += 9; }
    else if (k === 3) { stairs(c + 1, 3); gap(c + 4, 2); stairs(c + 6, 3, true); c += 11; }
    else if (k === 4) { row(c + 1, 9, 'BBBB'); row(c + 5, 6, 'B?BB'); blobs.push([c + 6, 5], [c + 3, 12]); c += 11; }
    else { for (let i = 0; i < (n >= 3 ? 5 : n === 0 ? 2 : 3); i++) blobs.push([c + 2 + i * 2, 12]); row(c + 3, 9, '?'); c += 9; }
    if (c > W * .5 && checks.length < 2) checks.push(c);
  }
  stairs(W - 22, 8); return { map, blobs, vents, len: W, checks };
}

export class Sewer extends Phaser.Scene {
  constructor() { super('Sewer'); }
  kit!: Kit; wall: Phaser.GameObjects.TileSprite | null = null; tok = 0; g!: Phaser.GameObjects.Graphics; keys: any; busy = true; lv = 0; map: Tile[][] = []; len = 0; ents: Ent[] = []; vents: number[] = []; checks: number[] = []; cp = 0;
  p = { x: 0, y: 0, vx: 0, vy: 0, w: 46, h: 62, g: false, big: false, fire: false, inv: 0, face: 1, jumpHeld: false, coyote: 0, buf: 0, air2: false }; me: any; dr: any; trail: { x: number; y: number }[] = [];
  flakes = 0; deaths = 0; hud: any = {}; tm = 0; prevHeld: Record<string, boolean> = {}; ended = false; ballCd = 0;
  create() {
    const bt = BT(); this.tok = bt.tok(); makeTownTextures(this);
    bt.touchLabels && bt.touchLabels({ jump: '跳', shoot: '火球', dash: null, act: null, throw: null, finisher: null, tactic: null, swap: null, swappos: null });
    Object.assign(this, { busy: true, lv: 0, ents: [], flakes: 0, deaths: 0, tm: 0, ended: false, cp: 0, trail: [] });
    const old: Phaser.GameObjects.Graphics[] = []; this.wall = null;
    old[0] = this.add.graphics().setScrollFactor(0).setDepth(-20).fillGradientStyle(0x10183a, 0x10183a, 0x23305e, 0x23305e, 1).fillRect(0, 0, 1920, 1080);
    { const bg = old[1] = this.add.graphics().setScrollFactor(.3, 0).setDepth(-19); for (let i = 0; i < 60; i++) { const x = i * 160; bg.fillStyle(0x1c2650, 1).fillRect(x, 120, 120, 900); bg.fillStyle(0x2a3666, 1).fillRect(x + 10, 140, 100, 12); for (let y = 200; y < 900; y += 90) bg.fillStyle(0x172044, 1).fillRoundedRect(x + 30, y, 60, 50, 25); } }
    this.g = this.add.graphics().setDepth(0);
    this.kit = new Kit(this, ['sew_things', 'swbg'], 'sew_things', FRAMES, () => { old.forEach(o => o.destroy()); this.wall = this.add.tileSprite(0, 0, 1920, 1080, 'swbg').setOrigin(0).setScrollFactor(0).setDepth(-20).setTileScale(1.2).setTint(0x6e769e);
      this.add.graphics().setScrollFactor(0).setDepth(-15).fillGradientStyle(0x060a22, 0x060a22, 0x02040f, 0x02040f, .55, .55, 1, 1).fillRect(0, 936, 1920, 144); });
    this.dr = this.add.image(0, 0, 'tDream').setOrigin(.5, 1).setDepth(9).setScale(.62);
    this.me = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, 1).setDepth(10);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,J,K,E', false);
    const st = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#0a0f24', strokeThickness: 6 });
    this.hud.t = this.add.text(40, 26, '', st(26)).setScrollFactor(0).setDepth(100).setLineSpacing(6);
    this.hud.pop = this.add.text(960, 420, '', { ...st(54, '#ffe7b0'), align: 'center' }).setOrigin(.5).setScrollFactor(0).setDepth(100).setAlpha(0);
    this.hud.tip = this.add.text(960, 190, '', { ...st(28, '#ffffff'), align: 'center', backgroundColor: '#0a0f24cc', padding: { x: 16, y: 8 }, wordWrap: { width: 1300 } }).setOrigin(.5, 0).setScrollFactor(0).setDepth(100).setAlpha(0);
    this.cameras.main.setBounds(0, 0, 999999, 1080);
    bt.AU.play('mystery', 1); bt.AU.amb && bt.AU.amb('drips', .5); this.events.once('shutdown', () => bt.AU.amb && bt.AU.amb(null)); this.intro();
  }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>←→</b> 跑 · <b>空格</b> 跳（空中再按 = 二段跳）· <b>J</b> 扔火球（拿到火苗后）'); }
  async intro() {
    const bt = BT(), tok = this.tok; const s0 = bt.sub ? (bt.sub.get('sewerLv') | 0) : 0;
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    if (s0 > 0) { this.legend(); this.loadLv(Math.min(LEVELS.length - 1, s0)); bt.bark('从 ' + LEVELS[this.lv].name + ' 接着来！'); return; }
    await bt.card('CHAPTER 07', '地下管道', 'Down the Frozen Pipes', 2.8); if (!bt.alive(tok)) return;
    await bt.stage([['tn', ['|钟楼的正门被冰封死了。Dream 在路边掀开一块铸铁井盖。', 'yao|维多利亚时代的下水道，一直通到市政厅底下。', 'yao|走管道，从地基里钻进去。', 'me|……我们为什么总是在钻洞。', 'yao|因为正门都被冻住了呀。']]]); if (!bt.alive(tok)) return; await bt.say(['|Dream 刚迈下梯子，脚下一滑，「嘶」了一声。', 'yao|……脚踝扭了一下。没事，能走。', 'me|上来。我背你。', 'yao|……就这一段啊。不许说我重。', '|她趴到你背上，两只手搭在你肩膀前面。']); if (!bt.alive(tok)) return;
    await ruleCard('sewer', ['横版闯关，一共 4 小关，走到每一关尽头的红围巾旗杆就过关。', '← → 跑，空格（或 ↑）跳；在空中再按一次可以二段跳（Dream 托你一把）。', '从上面踩雪团怪就能踩扁它；侧面碰到会受伤。掉进坑里会从检查点重来。', '从下面顶「?」方块：会掉雪花、Dream 的手套（变大，多挨一下）或她的火苗（按 J 扔火球）。']); if (!bt.alive(tok)) return;
    this.legend(); this.loadLv(0);
  }
  loadLv(n: number, fromCp = false) {
    BLOB = byDiff(60, 90, 135); STEAM = byDiff(.9, 1.2, 1.5); const bt = BT(); this.lv = n; if (bt.sub) bt.sub.set('sewerLv', n); const L = buildLevel(n); this.map = L.map; this.len = L.len; this.vents = L.vents; this.checks = L.checks;
    if (!fromCp) this.cp = 0;
    this.ents = L.blobs.map(([c, r]) => ({ x: c * T + T / 2, y: (r + 1) * T, vx: -BLOB, vy: 0, w: 56, h: 52, k: 'blob' as const, g: false }));
    const sx = this.cp ? this.checks[this.cp - 1] * T : 2 * T; this.ents = this.ents.filter(e => e.x > sx + 400);
    Object.assign(this.p, { x: sx, y: 13 * T, vx: 0, vy: 0, g: false, inv: 1.2 }); if (EASY || byDiff(true, false, false)) this.p.big = true; /* story starts with Dream's gloves: one hit more */ this.trail = []; this.busy = false;
    this.pop(LEVELS[n].name); this.showTip(LEVELS[n].tip);
  }
  pop(t: string, c = '#ffe7b0') { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1300, delay: 700 }); }
  showTip(t: string) { const p = this.hud.tip; p.setText(t).setAlpha(1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, duration: 900, delay: 4200 }); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  tileAt(c: number, r: number): Tile { if (c < 0) return '#'; if (r < 0 || r >= ROWS || c >= this.len) return ''; return this.map[r][c]; }
  solid(t: Tile) { return t !== ''; }
  update(_t: number, dms: number) { const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .033); this.tm += dt; if (!bt.paused() && !this.busy && !bt.UI.active()) this.step(dt); this.draw(); }
  // axis-separated box movement against the tile grid; returns which sides hit
  move(o: { x: number; y: number; vx: number; vy: number; w: number; h: number }, dt: number, onHead?: (c: number, r: number) => void) {
    let hitX = 0, hitY = 0; o.x += o.vx * dt;
    { const top = Math.floor((o.y - o.h + 2) / T), bot = Math.floor((o.y - 2) / T), cx = Math.floor((o.x + Math.sign(o.vx) * o.w / 2) / T);
      if (o.vx) for (let r = top; r <= bot; r++) if (this.solid(this.tileAt(cx, r))) { o.x = o.vx > 0 ? cx * T - o.w / 2 - .01 : (cx + 1) * T + o.w / 2 + .01; hitX = Math.sign(o.vx); o.vx = 0; break; } }
    o.y += o.vy * dt;
    { const l = Math.floor((o.x - o.w / 2 + 2) / T), rr = Math.floor((o.x + o.w / 2 - 2) / T);
      if (o.vy > 0) { const r = Math.floor(o.y / T); for (let c = l; c <= rr; c++) if (this.solid(this.tileAt(c, r))) { o.y = r * T; o.vy = 0; hitY = 1; break; } }
      else if (o.vy < 0) { const r = Math.floor((o.y - o.h) / T); let best = -1, bd = 999; for (let c = l; c <= rr; c++) if (this.solid(this.tileAt(c, r))) { const d = Math.abs((c + .5) * T - o.x); if (d < bd) { bd = d; best = c; } } if (best >= 0) { o.y = (r + 1) * T + o.h; o.vy = 0; hitY = -1; onHead && onHead(best, r); } } }
    return { hitX, hitY };
  }
  step(dt: number) {
    const bt = BT(), k = this.keys, p = this.p, JD = Phaser.Input.Keyboard.JustDown, ice = LEVELS[this.lv].ice;
    const L = k.LEFT.isDown || k.A.isDown || bt.held('left'), R = k.RIGHT.isDown || k.D.isDown || bt.held('right');
    const jumpDown = JD(k.SPACE) || this.edge('jump'), jumpHeld = k.SPACE.isDown || bt.held('jump');
    const dir = (R ? 1 : 0) - (L ? 1 : 0), max = 470, acc = ice ? 900 : 2400, fr = ice ? 500 : 2800;
    if (dir) { p.vx += dir * acc * dt; p.face = dir; } else { const s = Math.sign(p.vx); p.vx -= s * Math.min(Math.abs(p.vx), fr * dt); }
    p.vx = Phaser.Math.Clamp(p.vx, -max, max);
    p.coyote = p.g ? .1 : p.coyote - dt; p.buf = jumpDown ? .12 : p.buf - dt;
    if (p.g) p.air2 = true;
    if (p.buf > 0 && p.coyote > 0) { p.vy = -1180; p.g = false; p.coyote = 0; p.buf = 0; bt.AU.sfx('jump', .5); }
    else if (jumpDown && !p.g && p.coyote <= 0 && p.air2) { p.vy = -1020; p.air2 = false; p.buf = 0; bt.AU.sfx('jump', .7); bt.AU.sfx('whoosh', .4); (this as any).dj = .35; } // double jump: Dream gives you a push
    p.vy = Math.min(p.vy + GRAV * dt, 1500); p.h = p.big ? 92 : 62;
    (this as any).py0 = p.y; const hit = this.move(p as any, dt, (c, r) => this.bump(c, r)); p.g = hit.hitY === 1;
    if (p.x < this.cameras.main.scrollX + 30) { p.x = this.cameras.main.scrollX + 30; p.vx = Math.max(0, p.vx); }
    p.inv -= dt; this.ballCd -= dt;
    // fireballs
    if (p.fire && (JD(k.J) || this.edge('shoot')) && this.ballCd <= 0 && this.ents.filter(e => e.k === 'ball' && !e.dead).length < 2) { this.ballCd = .25; this.ents.push({ x: p.x + p.face * 30, y: p.y - p.h / 2, vx: p.face * 760, vy: 200, w: 24, h: 24, k: 'ball', life: 2 }); bt.AU.sfx('fire', .5); }
    // things in the level
    for (const e of this.ents) { if (e.dead) { e.dead -= dt; continue; }
      if (e.k === 'blob') { if (Math.abs(e.x - p.x) > 1400) continue; e.vy = Math.min(e.vy + GRAV * dt, 1500); const h = this.move(e as any, dt); if (h.hitX) e.vx = -h.hitX * BLOB; else if (!e.vx) e.vx = -BLOB; if (e.y > ROWS * T + 200) e.dead = .01; }
      else if (e.k === 'mitten') { e.vy = Math.min(e.vy + GRAV * dt, 1500); const h = this.move(e as any, dt); if (h.hitX) e.vx = -h.hitX * 160; }
      else if (e.k === 'ball') { e.vy = Math.min(e.vy + GRAV * dt, 1500); const h = this.move(e as any, dt); if (h.hitY === 1) e.vy = -520; if (h.hitX) e.life = 0; e.life! -= dt; if (e.life! <= 0) e.dead = .2;
        for (const b of this.ents) if (b.k === 'blob' && !b.dead && Math.abs(b.x - e.x) < 44 && Math.abs(b.y - b.h / 2 - e.y) < 44) { b.dead = .4; e.dead = .1; this.flakes += 2; bt.AU.sfx('impact', .5); } }
      else if (e.k === 'coin') { e.y += e.vy * dt; e.vy += GRAV * dt; e.life! -= dt; if (e.life! <= 0) e.dead = .01; }
      // contact with you
      if (e.k === 'blob' && !e.dead && Math.abs(e.x - p.x) < (e.w + p.w) / 2 - 4 && p.y > e.y - e.h && p.y - p.h < e.y) { const top = e.y - e.h, py0 = (this as any).py0 ?? p.y, side = Math.abs(e.x - p.x) > (e.w + p.w) / 2 - 16;
        if (p.vy >= 0 && (py0 <= top + 26 || p.y - top < e.h * .5)) { e.dead = .5; p.vy = jumpHeld ? -900 : -620; p.air2 = true; this.flakes++; bt.AU.sfx('bounce', 1); bt.AU.sfx('thud', .6); }
        else if (!side || p.y - top > 14) this.hurt(); }
      if ((e.k === 'mitten' || e.k === 'fire') && !e.dead && Math.abs(e.x - p.x) < 50 && Math.abs(e.y - e.h / 2 - (p.y - p.h / 2)) < 70) { e.dead = .01; bt.AU.sfx('pickup', 1); if (e.k === 'mitten') { p.big = true; this.pop('Dream 的手套：多挨一下！'); } else { p.big = true; p.fire = true; this.pop('Dream 的火苗：按 J 扔火球！', '#ffb070'); } }
    }
    this.ents = this.ents.filter(e => !(e.dead !== undefined && e.dead <= 0 && e.dead !== 0) || (e.dead === undefined));
    // steam vents on pipe tops (7-3): on for STEAM seconds in every 3
    for (const c of this.vents) { const on = ((this.tm + c * .37) % 3) < STEAM; if (!on) continue; let top = 12; while (top > 0 && this.tileAt(c, top) !== 'P') top--; const yTop = top * T; if (p.x > c * T && p.x < (c + 2) * T && p.y <= yTop + 4 && p.y > yTop - 4 * T) this.hurt('被蒸汽烫到了！等白色的蒸汽停下再跳上去。'); }
    // checkpoints, pits, the flag
    for (let i = this.cp; i < this.checks.length; i++) if (p.x > this.checks[i] * T) { this.cp = i + 1; bt.AU.sfx('ding', .7); this.pop('检查点 ✓', '#9affb0'); }
    if (p.y > ROWS * T + 120) { if (EASY) { p.y = ROWS * T + 100; p.vy = -1700; p.air2 = true; bt.AU.sfx('bounce', 1); this.pop('Dream 把你抛了上来！', '#ffb070'); } else this.die('掉进坑里了！'); }
    if (p.x > (this.len - 12) * T) this.levelDone();
    // camera and Dream following your trail a moment behind
    const cam = this.cameras.main; cam.scrollX = Phaser.Math.Clamp(Math.max(cam.scrollX, p.x - 760), 0, this.len * T - 1920);
    this.trail.push({ x: p.x, y: p.y }); if (this.trail.length > 14) this.trail.shift();
  }
  bump(c: number, r: number) {
    const bt = BT(), t = this.map[r][c], p = this.p;
    if (t === '?' || t === 'M' || t === 'F') { this.map[r][c] = 'U'; bt.AU.sfx('pickup', .6);
      if (t === '?') { this.flakes++; this.ents.push({ x: (c + .5) * T, y: r * T, vx: 0, vy: -700, w: 30, h: 30, k: 'coin', life: .5 }); }
      else { const k = t === 'M' || (t === 'F' && !p.big) ? 'mitten' : 'fire'; this.ents.push({ x: (c + .5) * T, y: r * T, vx: k === 'mitten' ? 160 : 0, vy: -300, w: 50, h: 50, k }); } }
    else if (t === 'B') { if (p.big) { this.map[r][c] = ''; bt.AU.sfx('break', .5); this.cameras.main.shake(60, .002); } else bt.AU.sfx('hit', .3); }
    // a blob standing on the bumped block gets knocked off
    for (const e of this.ents) if (e.k === 'blob' && !e.dead && Math.abs(e.x - (c + .5) * T) < 60 && Math.abs(e.y - r * T) < 6) { e.dead = .5; this.flakes++; }
  }
  hurt(why = '') { const p = this.p, bt = BT(); if (p.inv > 0) return; if (EASY) { p.inv = 1; bt.AU.sfx('shield'); this.pop('无敌！没受伤', '#9fe0ff'); return; } if (p.big) { p.big = false; p.fire = false; p.inv = 1.6; bt.AU.sfx('hurt'); this.pop('手套掉了！', '#ff9a8a'); return; } this.die(why || '被雪团怪碰到了！'); }
  async die(why: string) { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; this.deaths++; bt.fail && bt.fail(); bt.AU.sfx('crash'); this.cameras.main.flash(300, 255, 255, 255);
    await bt.say(['|' + why, 'yao|没事，从检查点再来！']); if (!bt.alive(tok)) return; this.p.big = false; this.p.fire = false; await bt.fade(1, .2); if (!bt.alive(tok)) return; this.cameras.main.scrollX = Math.max(0, (this.cp ? this.checks[this.cp - 1] * T : 0) - 600); this.loadLv(this.lv, true); await bt.fade(0, .2); }
  skipGame() { return this.busy || this.ended ? null : () => { if (this.lv > 0) this.lv = LEVELS.length - 1; this.levelDone(); }; } // level 1 leads to the river crossing
  async levelDone() { const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.AU.sfx('perfect', .6); this.pop(LEVELS[this.lv].name + ' 过关！', '#9affb0');
    await new Promise(r => this.time.delayedCall(1200, r)); if (!bt.alive(tok)) return;
    if (this.lv === 0) { await bt.say(['|管道尽头是一条结了半边冰的地下河，水面上漂着一排装礼物的木箱。', 'yao|这不是列车上那些礼物吗？雪崩把它们冲到这儿来了。', 'yao|跳过去。一个一个踩着箱子跳——我在你背上，别晃。', '|（跳礼盒：按住空格（或鼠标）蓄力，松开起跳，落在下一个箱子上；落在正中间加分。跳完 6 关就到对岸。）']); if (!bt.alive(tok)) return; await requireMini(this, 'hop'); if (!bt.alive(tok)) return; await bt.say(['yao|……到岸了。你刚才那一下差点把我甩进河里。', 'me|是你在背上乱动。']); if (!bt.alive(tok)) return; }
    if (this.lv < LEVELS.length - 1) { await bt.fade(1, .3); if (!bt.alive(tok)) return; this.cameras.main.scrollX = 0; this.loadLv(this.lv + 1); await bt.fade(0, .3); return; }
    this.finish(); }
  async finish() {
    const bt = BT(), tok = this.tok; this.ended = true; bt.bond(3); bt.coins(20 + this.flakes); if (this.deaths === 0) bt.addAch('sewer0');
    await bt.say(['|管道的尽头是一扇铸铁小门。门后，是市政厅地下的旧锅炉房。', '|墙角的木箱里有一卷用油布包着的图纸，边角已经脆了。']); if (!bt.alive(tok)) return;
    bt.prop('plan'); await bt.say(['|「曼彻斯特市政厅 · 钟楼机械结构 · 1877」', '|钟芯旁边画着两个并排的摆锤。页边有一行褪色的铅笔字：Two beats keep time.']); bt.prop(null); if (!bt.alive(tok)) return; await bt.stage([['tnb', ['yao|……两个心跳，才能让时间走下去。', 'yao|原来不是传说。是设计图。']]]); if (!bt.alive(tok)) return;
    await bt.say(['yao|一路捡了 ' + this.flakes + ' 片雪花。上面就是钟楼了——先穿过那条镜子长廊。']); if (!bt.alive(tok)) return;
    bt.addClue('blueprint'); await bt.fade(1, .6); bt.nextCh(8);
  }
  draw() {
    const g = this.g, cam = this.cameras.main, t = this.tm; g.clear();
    const c0 = Math.max(0, Math.floor(cam.scrollX / T) - 1), c1 = Math.min(this.len, c0 + 30), K = this.kit, on = K.ready; if (on) { K.begin(); this.wall!.tilePositionX = cam.scrollX * .3 / 1.2; this.tilesArt(c0, c1, t); }
    if (!on) for (let c = c0; c < c1; c++) for (let r = 0; r < ROWS; r++) { const v = this.map[r]?.[c]; if (!v) continue; const x = c * T, y = r * T;
      if (v === '#') { g.fillStyle(0x3a4a7a, 1).fillRect(x, y, T, T); g.fillStyle(0x4a5c90, 1).fillRect(x + 3, y + 3, T / 2 - 4, T / 2 - 4).fillRect(x + T / 2 + 1, y + T / 2 + 1, T / 2 - 4, T / 2 - 4); if (r === 13 || this.map[r - 1]?.[c] === '') { g.fillStyle(LEVELS[this.lv].ice ? 0xbfe8ff : 0xeef4ff, 1).fillRect(x, y, T, 12); } }
      else if (v === 'B') { g.fillStyle(0x8a4a3a, 1).fillRect(x, y, T, T); g.lineStyle(3, 0x5a2a22, 1); g.lineBetween(x, y + T / 2, x + T, y + T / 2); g.lineBetween(x + T / 2, y, x + T / 2, y + T / 2); g.lineBetween(x + T / 4, y + T / 2, x + T / 4, y + T); g.lineBetween(x + T * .75, y + T / 2, x + T * .75, y + T); g.fillStyle(0xeef4ff, 1).fillRect(x, y, T, 6); }
      else if (v === '?' || v === 'M' || v === 'F') { const pulse = .85 + .15 * Math.sin(t * 5); g.fillStyle(0xe8a83a, 1).fillRoundedRect(x + 2, y + 2, T - 4, T - 4, 8); g.fillStyle(0xffd86a, pulse).fillRoundedRect(x + 8, y + 8, T - 16, T - 16, 6); g.lineStyle(7, 0x8a5a1a, 1); g.beginPath(); g.arc(x + T / 2, y + 28, 11, Math.PI * 1.05, Math.PI * 2.25); g.strokePath(); g.lineBetween(x + T / 2 + 4, y + 36, x + T / 2, y + 46); g.fillStyle(0x8a5a1a, 1).fillCircle(x + T / 2, y + 56, 4.5); }
      else if (v === 'U') { g.fillStyle(0x6a5a4a, 1).fillRoundedRect(x + 2, y + 2, T - 4, T - 4, 8); g.fillStyle(0x4a3e34, 1).fillCircle(x + 12, y + 12, 3).fillCircle(x + T - 12, y + 12, 3).fillCircle(x + 12, y + T - 12, 3).fillCircle(x + T - 12, y + T - 12, 3); }
      else if (v === 'P' || v === 'p') { const isP = (q: Tile) => q === 'P' || q === 'p'; const left = isP(this.map[r][c + 1]) && !(isP(this.map[r][c - 1]) && !isP(this.map[r][c - 2] as Tile)); const lip = v === 'P';
        g.fillStyle(0xb07a3a, 1).fillRect(lip ? x : left ? x + 8 : x, y, lip ? T : T - 8, T); if (left) g.fillStyle(0xd8a05a, 1).fillRect(x + (lip ? 6 : 14), y, 14, T); else g.fillStyle(0x8a5a2a, 1).fillRect(x + T - (lip ? 18 : 26), y, 10, T);
        if (lip) { g.fillStyle(0x8a5a2a, 1).fillRect(x, y + T - 14, T, 6); g.fillStyle(0xeef4ff, 1).fillRect(x, y, T, 8); } }
      else if (v === 'H') { g.fillStyle(0x5a6a9a, 1).fillRect(x, y, T, T); g.lineStyle(2, 0x3a4a7a, 1).strokeRect(x + 2, y + 2, T - 4, T - 4); g.fillStyle(0xeef4ff, .9).fillRect(x, y, T, 6); }
    }
    // steam
    for (const c of this.vents) { const ph = (this.tm + c * .37) % 3; let top = 12; while (top > 0 && this.tileAt(c, top) !== 'P') top--; const x = c * T, y = top * T; if (on) { if (x > cam.scrollX - 200 && x < cam.scrollX + 2000) { if (ph < STEAM) { const a = Math.min(1, ph * 4, (STEAM - ph) * 4); for (let i = 0; i < 7; i++) { const w = 92 + i * 13; K.glow('v' + c + '_' + i, x + T + Math.sin(t * 8 + i) * (6 + i * 2), y - i * 44 - 14, w * 1.5, w * 1.5, 0xeaf2ff, .85 * a, 2, false); } } else if (ph > 2.6) K.glow('v' + c + '_0', x + T, y - 10, 70, 50, 0xeaf2ff, .5, 2, false); } } else if (ph < STEAM) { const a = Math.min(1, ph * 4, (STEAM - ph) * 4); for (let i = 0; i < 6; i++) g.fillStyle(0xffffff, .55 * a).fillCircle(x + T + Math.sin(t * 8 + i) * 18, y - i * 50 - 20, 34 + i * 4); } else if (ph > 2.6) { g.fillStyle(0xffffff, .3).fillCircle(x + T, y - 10, 14); } }
    // the scarf flag at the end
    { const fx = (this.len - 12) * T; if (on) { K.put('pole', 'spole', fx + 5, 13 * T + 4, 100, -2); const f = K.put('scarf', 'sscarf', fx + 8, 3 * T + 92, 100, -2.1).setOrigin(.02, 1); f.setRotation(calm() ? 0 : Math.sin(t * 2.6) * .05).setScale(f.scaleX, f.scaleY * (calm() ? 1 : 1 + Math.sin(t * 4) * .08)); K.glow('goal', fx + 5, 3 * T, 260, 260, 0xffd27a, .4, -2.2); } else { g.fillStyle(0xdfe8ff, 1).fillRect(fx, 3 * T, 10, 10 * T); g.fillStyle(0xffd23a, 1).fillCircle(fx + 5, 3 * T, 14); const w = Math.sin(t * 4) * 10; g.fillStyle(0xe8303a, 1).fillTriangle(fx + 10, 3 * T + 20, fx + 130, 3 * T + 50 + w, fx + 10, 3 * T + 90); g.fillStyle(0xffffff, 1).fillRect(fx + 30, 3 * T + 40, 50, 6); } }
    for (const c of this.checks) { const x = c * T; if (on) { K.put('ck' + c, 'scheck', x + 4, 13 * T + 4, 100, -2); K.glow('cg' + c, x + 4, 13 * T - 120, 260, 260, 0x8affb0, .35, -2.1); } else g.fillStyle(0x9affb0, .5).fillRect(x, 11 * T, 6, 2 * T); }
    // entities
    for (const e of this.ents) { const sq = e.dead !== undefined && e.dead > 0; if (sq && e.k !== 'blob') continue; if (on) { this.entArt(e, sq, t); continue; }
      if (e.k === 'blob') { const y = e.y, x = e.x, s = sq ? .35 : 1; g.fillStyle(0x000000, .2).fillEllipse(x, y, 60, 12); g.fillStyle(0xf4f8ff, 1).fillEllipse(x, y - 26 * s, 62, 52 * s); g.fillStyle(0xd8e4f4, 1).fillEllipse(x + 8, y - 18 * s, 40, 26 * s);
        if (!sq) { const f = e.vx > 0 ? 1 : -1; g.fillStyle(0x1a1a3a, 1).fillCircle(x + f * 4 - 10, y - 32, 5).fillCircle(x + f * 4 + 10, y - 32, 5); g.lineStyle(4, 0x1a1a3a, 1).lineBetween(x - 18, y - 44, x - 4, y - 38).lineBetween(x + 18, y - 44, x + 4, y - 38); const st = Math.sin(t * 12 + x) * 5; g.fillStyle(0x6a7aa8, 1).fillEllipse(x - 14 + st, y - 2, 18, 10).fillEllipse(x + 14 - st, y - 2, 18, 10); } }
      else if (e.k === 'mitten') { const x = e.x, y = e.y; g.fillStyle(0xe8303a, 1).fillRoundedRect(x - 20, y - 44, 36, 40, 12).fillRoundedRect(x + 8, y - 36, 16, 20, 8); g.fillStyle(0xffffff, 1).fillRect(x - 22, y - 10, 40, 10); }
      else if (e.k === 'fire') { const x = e.x, y = e.y, f = Math.sin(t * 10) * 4; g.fillStyle(0xff6a2a, 1).fillTriangle(x - 20, y - 4, x + 20, y - 4, x + f, y - 56); g.fillCircle(x, y - 16, 20); g.fillStyle(0xffd23a, 1).fillCircle(x, y - 14, 10); }
      else if (e.k === 'ball') { g.fillStyle(0xff8a2a, 1).fillCircle(e.x, e.y - 12, 13); g.fillStyle(0xffe07a, 1).fillCircle(e.x - 3, e.y - 15, 6); }
      else if (e.k === 'coin') { const r = 16, a = t * 6; g.lineStyle(4, 0xffffff, 1); for (let i = 0; i < 3; i++) { const q = a + i * Math.PI / 3; g.lineBetween(e.x - Math.cos(q) * r, e.y - Math.sin(q) * r, e.x + Math.cos(q) * r, e.y + Math.sin(q) * r); } }
    }
    if (on) K.end();
    // you and Dream
    const p = this.p, sc = p.big ? .78 : .58, run = Math.abs(p.vx) > 40 && p.g ? Math.sin(t * 18) * 3 : 0;
    { const T2: any = this; if (T2.dj > 0) { T2.dj -= 1 / 60; const k = 1 - T2.dj / .35; g.lineStyle(5, 0xffb070, 1 - k).strokeEllipse(p.x, p.y + 6, 60 + k * 90, 16 + k * 20); g.fillStyle(0xffe0b0, .6 * (1 - k)); for (let i = 0; i < 6; i++) g.fillCircle(p.x - 50 + i * 20, p.y + 10 + k * 30, 6); } }
    this.me.setPosition(p.x, p.y + run * 0).setScale(sc).setFlipX(p.face < 0).setAngle(p.g ? run : -6 * p.face).setAlpha(p.inv > 0 && Math.floor(t * 12) % 2 === 0 ? .4 : 1).setTint(p.fire ? 0xffd8c0 : 0xffffff);
    { const bob = p.g ? Math.abs(run) * 1.2 : -4; this.dr.setPosition(p.x - p.face * 14, p.y - p.h * (p.big ? .62 : .5) + bob).setScale(sc * .92).setFlipX(p.face < 0).setAngle(p.g ? -run * .6 : -8 * p.face).setAlpha(this.me.alpha); } // piggyback: Dream rides on your back, so there is only one body to judge
    this.hud.t.setText(`${LEVELS[this.lv]?.name || ''}    雪花 ${this.flakes}\n状态：${p.fire ? 'Dream 的火苗（J 扔火球）' : p.big ? 'Dream 的手套（多挨一下）' : '普通'}${this.cp ? '    检查点 ' + this.cp : ''}`);
  }
  // the rendered look: the same tiles and creatures, on the same cells
  private slot = new WeakMap<Ent, number>(); private slots = 0;
  tilesArt(c0: number, c1: number, t: number) {
    const K = this.kit, ice = LEVELS[this.lv].ice, solid = (r: number, c: number) => this.map[r]?.[c];
    for (let c = c0; c < c1; c++) for (let r = 0; r < ROWS; r++) { const v = this.map[r][c]; if (!v) continue; const x = c * T + T / 2, y = r * T + T, id = 't' + (c % 34) + '_' + r;
      if (v === '#') { if (r === 13) K.put(id, (ice ? 'sgi' : 'sgr') + (c * 7 + (c >> 2)) % 3, x, 15 * T, 100, -1); }
      else if (v === 'H') K.put(id, solid(r - 1, c) === 'H' ? 'shb' : 'shbs', x, y, 100, -1.5 + r * .01);
      else if (v === 'B') K.put(id, 'sbr', x, y, 100, -1.5);
      else if (v === '?' || v === 'M' || v === 'F') { K.put(id, 'sqb', x, y, 100, -1.5); K.glow('q' + id, x, y - T / 2, 170, 170, 0xffc050, .26 + .14 * Math.sin(t * 5), -1.6); }
      else if (v === 'U') K.put(id, 'squ', x, y, 100, -1.5);
      else if (v === 'P') { const L = c > 0 && solid(r, c - 1) === 'P' && !(solid(r, c - 2) === 'P'); if (!L) K.put(id, r <= 10 ? 'sp3' : 'sp2', x + T / 2, 13 * T, 100, -2); } }
  }
  entArt(e: Ent, sq: boolean, t: number) {
    const K = this.kit; if (e.x < this.cameras.main.scrollX - 120 || e.x > this.cameras.main.scrollX + 2040) return; let n = this.slot.get(e); if (n === undefined) this.slot.set(e, n = this.slots++ % 90); const id = 'e' + n;
    if (e.k === 'blob') { const w = Math.sin(t * 12 + e.x * .05), im = K.put(id, 'sblob', e.x, e.y + 2, 100, 1).setFlipX(e.vx < 0); if (sq) im.setScale(im.scaleX * 1.15, im.scaleY * .35); else im.setScale(im.scaleX * (1 + w * .03), im.scaleY * (1 - w * .03)).setRotation(w * .05); }
    else if (e.k === 'mitten') { K.glow('g' + id, e.x, e.y - 28, 130, 130, 0xffb0b0, .4, .9); K.put(id, 'smit', e.x, e.y, 92, 1).setFlipX(false); }
    else if (e.k === 'fire') { K.glow('g' + id, e.x, e.y - 28, 170, 170, 0xff9a3a, .6, .9); const im = K.put(id, 'sflame', e.x, e.y, 92, 1).setFlipX(false); im.setScale(im.scaleX, im.scaleY * (1 + Math.sin(t * 10) * .06)); }
    else if (e.k === 'ball') { K.glow('g' + id, e.x, e.y - 12, 110, 110, 0xff7a2a, .9, 1); K.glow('h' + id, e.x, e.y - 12, 44, 44, 0xffe8a0, 1, 1.1); }
    else { K.glow('g' + id, e.x, e.y, 90, 90, 0xbfe8ff, .5, .9); K.put(id, 'sflake', e.x, e.y, 84, 1).setFlipX(false).setOrigin(.5, .5).setRotation(calm() ? 0 : t * 1.6); }
  }
}
