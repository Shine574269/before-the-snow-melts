// CHAPTER 05 — 列车上的雪球大作战 · a top-down snowball-bomb chapter across three freight cars.
// Drop snowball bombs: they burst in a cross, break ice blocks, freeze snow wraiths. Clear a car and the door opens.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { Kit, calm, plate } from '../art/kit';
import { FRAMES } from '../atlas/tile';
import { requireMini } from './Arcade';
import { makeTownTextures } from '../townArt';
import { ruleCard, EASY, byDiff } from '../core';
let HP = 3, FSP = 1; // hearts and foe speed; set at the start of every car, so a change of difficulty counts from the next car
const level = () => { HP = EASY ? 5 : byDiff(5, 3, 2); FSP = EASY ? .7 : byDiff(.8, 1, 1.2); };

const BT = () => (window as any).BT;
const W = 1920, H = 1080, COLS = 15, ROWS = 9, CS = 92, OX = (W - COLS * CS) / 2, OY = 140;
type Cell = 0 | 1 | 2; // 0 floor · 1 wall / crate · 2 ice block
interface Foe { x: number; y: number; dx: number; dy: number; sp: number; hp: number; kind: 'wraith' | 'fast' | 'armor' | 'boss'; dead?: boolean; hurt: number; t: number }
interface Bomb { c: number; r: number; t: number; range: number; mine: boolean }
interface Blast { c: number; r: number; t: number }
const CARS = [
  { name: '第 1 节车厢 · 熟悉一下', foes: ['wraith', 'wraith', 'wraith'], ice: .45, tip: '放下雪球炸弹就走开！十字范围里的冰块和雪魇都会被炸到——你自己也会。' },
  { name: '第 2 节车厢 · 有快的', foes: ['wraith', 'wraith', 'fast', 'fast'], ice: .55, tip: '亮蓝色的雪魇跑得快，还会追你。把炸弹放在它要经过的路口，等它自己走进去。' },
  { name: '第 3 节车厢 · 冰甲阵', foes: ['armor', 'armor', 'fast', 'fast', 'wraith'], ice: .55, tip: '这节全是硬骨头：冰甲要炸两次，快的会追你。先炸开退路再放炸弹。' },
  { name: '第 4 节车厢 · 首领', foes: ['armor', 'fast', 'fast', 'armor', 'boss'], ice: .6, tip: '戴冰甲的要炸两次；大的那个是首领，要炸三次。炸完它的空隙赶紧躲开！' },
];
const PU = ['bomb', 'fire', 'boot'] as const;

export class TrainDef extends Phaser.Scene {
  constructor() { super('TrainDef'); }
  tok = 0; g!: Phaser.GameObjects.Graphics; keys: any; busy = true; done = false; car = 0;
  map: Cell[][] = []; gifts = new Set<string>(); pups = new Map<string, string>(); foes: Foe[] = []; bombs: Bomb[] = []; blasts: Blast[] = [];
  p = { x: 0, y: 0, face: 1, hp: 3, inv: 0, maxB: 1, range: 2, sp: 330, spr: null as any }; d = { x: 0, y: 0, spr: null as any };
  kit!: Kit; land: Phaser.GameObjects.TileSprite | null = null; firs: { x: number; y: number; k: number }[] = [];
  meltCd = 0; giftN = 0; hud: any = {}; prevHeld: Record<string, boolean> = {}; doorOpen = false; stuckT = 0; tips = new Set<string>(); labels: Phaser.GameObjects.Text[] = [];

  create() {
    const bt = BT(); this.tok = bt.tok(); makeTownTextures(this);
    bt.touchLabels && bt.touchLabels({ jump: '放炸弹', shoot: '放炸弹', dash: null, act: 'Dream 融冰', throw: null, finisher: null, tactic: null, swap: null, swappos: null });
    bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>J</b> 放雪球炸弹 · <b>E</b> Dream 融掉身边的冰块');
    level(); Object.assign(this, { busy: true, done: false, car: 0, foes: [], bombs: [], blasts: [], giftN: 0, doorOpen: false }); this.tips.clear(); this.labels = [];
    this.p = { x: 0, y: 0, face: 1, hp: HP, inv: 0, maxB: 1, range: 2, sp: 330, spr: null }; this.d = { x: 0, y: 0, spr: null };
    this.g = this.add.graphics();
    // the luggage van with its roof off, rolling past snowy fields; crates, ice and wraiths are rendered pictures at the same places
    this.land = null; this.firs = []; this.kit = new Kit(this, ['tcar', 'top_snow', 'tile_things'], 'tile_things', FRAMES, () => { this.land = this.add.tileSprite(0, 0, W, H, 'top_snow').setOrigin(0).setDepth(-90).setTint(0x8c98d8); for (let i = 0; i < 18; i++) { const top = i % 2 === 0; this.firs.push({ x: i * 127, y: top ? 40 + (i * 37) % 70 : 1000 + (i * 53) % 90, k: 48 + (i * 7) % 22 }); } this.add.image(0, 0, 'tcar').setOrigin(0).setDisplaySize(W, H).setDepth(-70); this.g.setDepth(30); });
    this.p.spr = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .9).setScale(.58).setDepth(50);
    this.d.spr = this.add.image(0, 0, 'tDream').setOrigin(.5, .9).setScale(.62).setDepth(49); alive(this.p.spr); alive(this.d.spr, { still: () => !!this.dIce });
    const kb = this.input.keyboard!; this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,E,SPACE,Q', false);
    const st = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 6 });
    this.hud.t = this.add.text(40, 18, '', st(26)).setDepth(100).setLineSpacing(4);
    this.hud.goal = this.add.text(W / 2, OY + ROWS * CS + 28, '', st(28, '#ffe7b0')).setOrigin(.5, 0).setDepth(100).setAlign('center');
    plate(this.hud.t); plate(this.hud.goal);
    this.hud.pop = this.add.text(W / 2, 520, '', st(56, '#ffe7b0')).setOrigin(.5).setDepth(120).setAlpha(0);
    for (let i = 0; i < 12; i++) { const t = this.add.text(0, 0, '', st(22, '#ffffff')).setOrigin(.5).setDepth(90).setVisible(false); this.labels.push(t); }
    bt.AU.play('train', .8); bt.AU.amb && bt.AU.amb('trainIn', .3); this.events.once('shutdown', () => bt.AU.amb && bt.AU.amb(null)); bt.AU.wind(.3); bt.AU.sfx('whistle', .8); bt.AU.sfx('steam', .7); this.intro();
  }
  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 05', '列车上的雪球大作战', 'Snowball Bombers on the Christmas Train', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|你们穿过停摆的城市，在 Victoria 车站后面的货场跳上了一列货运列车。', '|四节车厢里装着今晚要送去 Piccadilly 的圣诞礼物——可是雪魇已经钻进去了，还把礼物冻进了冰块里。', 'yao|它们怕冷又怕火。你的雪球一炸，它们就冻住碎掉。', 'yao|我在车厢门口帮你。冰块太多堵住路了就按 E，我把你身边的冰块全融了。', 'me|一节一节清过去。']);
    if (!bt.alive(tok)) return;
    await ruleCard('trainbomb', ['按 J 或空格，在脚下放一颗雪球炸弹。2 秒后它会往上下左右炸开（十字形）。', '十字范围里的冰块会碎、雪魇会被冻碎——你自己站在里面也会掉一颗心。放完马上躲到旁边的格子里。', '每节车厢有 3 份礼物，藏在发光的冰块里：炸开后走上去捡，每份回 1 颗心；一节的 3 份全捡到，心回满、Dream 的融冰马上能再用。礼物只是帮你，不算分，也不用全捡。', '评分只看「清怪用时」：每节车厢从开始到雪魇全部冻碎的时间，对话和走路不算。', '别的冰块里可能有道具：雪球 = 多放一颗炸弹 · 火苗 = 炸得更远 · 靴子 = 跑得更快。', '一节车厢的雪魇全部清掉，右边的门就会打开，走过去进下一节。心用完就重来这一节。', '浅蓝色的方块是冰块，和墙一样走不过去：用炸弹炸开，或者按 E 让 Dream 融掉你身边一圈的冰块（要等一会儿才能再用）。']); if (!bt.alive(tok)) return;
    if ((bt.G.cho || {}).wish === 2) { this.p.maxB = 2; await bt.say(['me|我刚才查过这趟车的货单——中间那节有一箱备用的雪球。', 'yao|……你烟花底下问我飞机怎么办，原来是真的在想这些。', '|【你的选择】开局就能同时放 2 颗炸弹']); if (!bt.alive(tok)) return; }
    { const c0 = bt.sub ? (bt.sub.get('car') | 0) : 0; this.car = Math.min(CARS.length - 1, c0); if (c0 > 0) bt.bark('从第 ' + (c0 + 1) + ' 节车厢接着来！'); }
    this.loadCar(); if (this.car === 2 && bt.sub && bt.sub.get('door')) { this.busy = false; void this.nextCar(); } // left during the game at the third door: the car behind it is already clear
  }
  overlay(key: string) { return new Promise<any>(r => { this.scene.pause(); this.game.events.once('overlay-done', (o: any) => r(o || {})); this.scene.launch(key, { from: 'TrainDef' }); this.scene.bringToTop(key); }); }
  carT = 0; killT = 0; dIce: { c: number; r: number; t: number; max: number } | null = null; dEvt = false; dBack = 0; // time spent clearing each car of snow wraiths (only the try that cleared it counts)
  loadCar() {
    level(); const bt = BT(), C = CARS[this.car]; this.carT = 0; this.dIce = null; this.dEvt = false; this.killT = this.car === 0 ? 0 : Math.max(this.killT || 0, bt.G.trainKill || 0); if (this.car === 0) bt.G.trainKill = 0; if (bt.sub) bt.sub.set('car', this.car);
    // walls around, crates on every other cell (the classic pillar grid), ice blocks at random, a clear corner to start in
    const rnd = new Phaser.Math.RandomDataGenerator(['train' + this.car + Math.random()]);
    this.map = []; this.gifts.clear(); this.pups.clear();
    for (let r = 0; r < ROWS; r++) { const row: Cell[] = []; for (let c = 0; c < COLS; c++) { let v: Cell = 0; if (r === 0 || c === 0 || r === ROWS - 1 || c === COLS - 1) v = 1; else if (r % 2 === 0 && c % 2 === 0) v = 1; else if (!(r <= 2 && c <= 2) && rnd.frac() < C.ice) v = 2; row.push(v); } this.map.push(row); }
    const ice: string[] = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (this.map[r][c] === 2) ice.push(c + ',' + r);
    rnd.shuffle(ice); ice.slice(0, 3).forEach(k => this.gifts.add(k)); ice.slice(3, 3 + 4 + this.car).forEach((k, i) => this.pups.set(k, PU[i % 3]));
    // foes start far from you, on floor cells
    const free: [number, number][] = []; for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (this.map[r][c] === 0 && c + r > 8) free.push([c, r]);
    rnd.shuffle(free);
    this.foes = C.foes.map((k, i) => { const [c, r] = free[i]; const kind = k as Foe['kind']; return { x: this.cx(c), y: this.cy(r), dx: 0, dy: 0, sp: (kind === 'fast' ? 230 : kind === 'boss' ? 170 : 140) * FSP, hp: kind === 'armor' ? 2 : kind === 'boss' ? 3 : 1, kind, hurt: 0, t: 0 }; });
    // keep the foes' cells and their neighbours clear so they can move at once
    for (const f of this.foes) { const c = this.col(f.x), r = this.row(f.y); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.map[r + b] && this.map[r + b][c + a] === 2) { this.map[r + b][c + a] = 0; this.gifts.delete((c + a) + ',' + (r + b)); this.pups.delete((c + a) + ',' + (r + b)); } }
    // always three gifts per car: refill from other ice blocks if clearing room for the foes took any away
    { const spare: string[] = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const k2 = c + ',' + r; if (this.map[r][c] === 2 && !this.gifts.has(k2) && !this.pups.has(k2)) spare.push(k2); } while (this.gifts.size < 3 && spare.length) this.gifts.add(spare.splice(Math.floor(Math.random() * spare.length), 1)[0]); (this as any).carGot = 0; (this as any).carTot = this.gifts.size; }
    Object.assign(this.p, { x: this.cx(1), y: this.cy(1), hp: HP, inv: 1.5 }); this.d.x = this.cx(0) + 20; this.d.y = this.cy(1);
    this.bombs = []; this.blasts = []; this.doorOpen = false; this.meltCd = 0; this.busy = false;
    this.pop(C.name); this.time.delayedCall(1400, () => { if (BT().alive(this.tok)) BT().bark(C.tip); });
  }
  cx(c: number) { return OX + c * CS + CS / 2; } cy(r: number) { return OY + r * CS + CS / 2; }
  col(x: number) { return Math.floor((x - OX) / CS); } row(y: number) { return Math.floor((y - OY) / CS); }
  solidAt(c: number, r: number, forFoe = false) { if (r < 0 || c < 0 || r >= ROWS || c >= COLS) return true; if (this.dIce && this.dIce.c === c && this.dIce.r === r) return true; if (this.doorOpen && c === COLS - 1 && r === 4) return forFoe; if (this.map[r][c]) return true; return this.bombs.some(b => b.c === c && b.r === r); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  pop(t: string, c = '#ffe7b0') { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1600, delay: 400 }); }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05);
    if (!bt.paused() && !this.busy && !bt.UI.active()) this.step(dt);
    this.draw();
  }
  step(dt: number) {
    if (!this.doorOpen) this.carT += dt;
    if (!this.dEvt && !this.doorOpen && this.car >= 1) { const boss = this.foes.find(f => f.kind === 'boss' && !f.dead); if (boss ? boss.hp <= 2 : this.carT > (this.car === 1 ? 14 : 10)) this.grabDream(!!boss); }
    if (this.dIce) { this.dIce.t -= dt; if (this.dIce.t <= 0) { const bt = BT(); this.dIce = null; this.dBack = 1; this.meltCd = 18; this.pop('Dream 自己挣出来了，可冻得发抖……', '#c8d4f0'); bt.bark('呼……我自己出来了。手冻僵了，融冰要等一会儿。'); this.hurt('没赶上救 Dream，你也冻了一下。'); } }
    const bt = BT(), k = this.keys, p = this.p, JD = Phaser.Input.Keyboard.JustDown;
    const L = k.LEFT.isDown || k.A.isDown || bt.held('left'), R = k.RIGHT.isDown || k.D.isDown || bt.held('right'), U = k.UP.isDown || k.W.isDown || bt.held('up'), Dn = k.DOWN.isDown || k.S.isDown || bt.held('down');
    p.inv -= dt; this.meltCd -= dt;
    // movement: one axis at a time, sliding round corners like the arcade original
    let mx = (R ? 1 : 0) - (L ? 1 : 0), my = (Dn ? 1 : 0) - (U ? 1 : 0); if (mx && my) my = 0;
    const c0 = this.col(p.x), r0 = this.row(p.y), onBomb = (c: number, r: number) => this.bombs.some(b => b.c === c && b.r === r) && c === c0 && r === r0;
    const tryMove = (ax: number, ay: number) => { const sp = p.sp * dt; const ccx = this.cx(c0), ccy = this.cy(r0);
      if (ax) { const off = p.y - ccy; if (Math.abs(off) > 6) { const nr = r0 + Math.sign(off); if (!this.solidAt(c0 + ax, r0) || onBomb(c0 + ax, r0)) { p.y -= Math.sign(off) * Math.min(Math.abs(off), sp); return; } if (!this.solidAt(c0 + ax, nr)) { p.y += Math.sign(off) * Math.min(CS - Math.abs(off), sp); return; } }
        const nx = p.x + ax * sp, nc = this.col(nx + ax * 34); if (nc !== c0 && this.solidAt(nc, r0) && !onBomb(nc, r0)) { p.x = ax > 0 ? Math.min(nx, ccx) : Math.max(nx, ccx); } else p.x = nx; p.face = ax; }
      if (ay) { const off = p.x - ccx; if (Math.abs(off) > 6) { const nc = c0 + Math.sign(off); if (!this.solidAt(c0, r0 + ay) || onBomb(c0, r0 + ay)) { p.x -= Math.sign(off) * Math.min(Math.abs(off), sp); return; } if (!this.solidAt(nc, r0 + ay)) { p.x += Math.sign(off) * Math.min(CS - Math.abs(off), sp); return; } }
        const ny = p.y + ay * sp, nr = this.row(ny + ay * 34); if (nr !== r0 && this.solidAt(c0, nr) && !onBomb(c0, nr)) { p.y = ay > 0 ? Math.min(ny, ccy) : Math.max(ny, ccy); } else p.y = ny; } };
    if (mx || my) { const bx = p.x, by = p.y; tryMove(mx, my); const nc = c0 + mx, nr = r0 + my; if (Math.hypot(p.x - bx, p.y - by) < .5 && this.map[nr] && this.map[nr][nc] === 2) { (this as any).pushT = ((this as any).pushT || 0) + dt; if ((this as any).pushT > .6 && !this.tips.has('icewall')) { this.tips.add('icewall'); bt.bark('这是冰块，走不过去——放个雪球炸弹炸开它，或者按 E 让我融掉。'); } } else (this as any).pushT = 0; }
    // drop a bomb
    if ((JD(k.J) || JD(k.K) || this.edge('shoot') || this.edge('jump'))) { const c = this.col(p.x), r = this.row(p.y); if (this.bombs.filter(b => b.mine).length >= p.maxB) { if (!this.tips.has('maxb')) { this.tips.add('maxb'); bt.bark('一次只能放 ' + p.maxB + ' 颗。等它炸了再放——或者找雪球道具。'); } } else if (!this.bombs.some(b => b.c === c && b.r === r)) { this.bombs.push({ c, r, t: 2, range: p.range, mine: true }); bt.AU.sfx('blip', 500); } }
    // Dream melts the ice blocks round you
    if (JD(k.E) || this.edge('act')) { if (this.dIce) bt.bark('Dream 被冻住了，没法融冰——快去炸开她的冰块！'); else if (this.meltCd > 0) bt.bark('等一下，手还没热起来……（' + Math.ceil(this.meltCd) + ' 秒）'); else { const c = this.col(p.x), r = this.row(p.y); let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (this.map[r + b] && this.map[r + b][c + a] === 2) { this.breakIce(c + a, r + b); n++; } this.meltCd = 12; bt.AU.sfx('boom', .4); this.cameras.main.flash(150, 255, 170, 90); bt.bark(n ? 'Dream：融掉了 ' + n + ' 块！' : 'Dream：……你身边没有冰块啊？'); } }
    // bombs and blasts
    for (const b of this.bombs) b.t -= dt;
    for (const b of this.bombs.filter(b => b.t <= 0)) this.explode(b);
    for (const x of this.blasts) x.t -= dt; this.blasts = this.blasts.filter(x => x.t > 0);
    const inBlast = (c: number, r: number) => this.blasts.some(x => x.c === c && x.r === r && x.t > .08);
    const foeInBlast = (f: any) => { const m = CS * .32; for (const [ox, oy] of [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]]) if (inBlast(this.col(f.x + ox), this.row(f.y + oy))) return true; return false; };
    // foes: walk cell to cell, avoid bombs, fast ones chase you
    for (const f of this.foes) { if (f.dead) continue; f.hurt -= dt; f.t += dt;
      const fc = this.col(f.x), fr = this.row(f.y), tol = f.sp * dt * .6 + .5, atCenter = Math.abs(f.x - this.cx(fc)) < tol && Math.abs(f.y - this.cy(fr)) < tol; // the tolerance follows the step size, so a foe can always leave a cell centre (a fixed 4 px froze them at high frame rates)
      if ((atCenter || (!f.dx && !f.dy)) && !((f as any).dash > 0) && !((f as any).warn > 0)) { f.x = this.cx(fc); f.y = this.cy(fr); const isBoss = f.kind === 'boss'; const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => (isBoss && this.map[fr + b] && this.map[fr + b][fc + a] === 2 && !(this.dIce && this.dIce.c === fc + a && this.dIce.r === fr + b)) || (!this.solidAt(fc + a, fr + b, true) && !inBlast(fc + a, fr + b)));
        if (isBoss) { const F: any = f; if (!(F.warn > 0) && (F.cd ?? 3) <= 0) { const dc = this.col(p.x) - fc, dr = this.row(p.y) - fr; if ((dc === 0 || dr === 0) && Math.abs(dc + dr) <= 6) { const sx = Math.sign(dc), sy = Math.sign(dr); let clear = true; for (let i = 1; i < Math.abs(dc + dr); i++) if (this.map[fr + sy * i]?.[fc + sx * i] === 1 || this.bombs.some(b2 => b2.c === fc + sx * i && b2.r === fr + sy * i)) clear = false; if (clear) { F.warn = .6; F.cdx = sx; F.cdy = sy; this.pop('首领要冲过来了！快躲开那一行 / 列！', '#ff9a9a'); BT().AU.sfx('horn', .4); } } } }
        let pick = opts.find(([a, b]) => a === f.dx && b === f.dy && Math.random() < .65);
        if ((f.kind === 'fast' || f.kind === 'boss') && Math.hypot(p.x - f.x, p.y - f.y) < CS * 4.5) { const best = opts.slice().sort((A, B) => Math.hypot(this.cx(fc + A[0]) - p.x, this.cy(fr + A[1]) - p.y) - Math.hypot(this.cx(fc + B[0]) - p.x, this.cy(fr + B[1]) - p.y))[0]; if (best && Math.random() < .8) pick = best; }
        if (!pick) pick = opts.length ? opts[Math.floor(Math.random() * opts.length)] : [0, 0]; f.dx = pick[0]; f.dy = pick[1]; }
      if (f.kind === 'boss') { const F: any = f; F.cd = (F.cd ?? 3) - dt; if (F.warn > 0) { F.warn -= dt; f.dx = 0; f.dy = 0; if (F.warn <= 0) { F.dash = 1.1; f.dx = F.cdx; f.dy = F.cdy; F.cd = 4 + Math.random() * 2; } } if (F.dash > 0) { F.dash -= dt; f.sp = 420 * FSP; if (F.dash <= 0) { f.sp = 170 * FSP; F.warn = 0; } } }
      const nx = f.x + f.dx * f.sp * dt, ny = f.y + f.dy * f.sp * dt; const nc = this.col(nx + f.dx * 49), nr = this.row(ny + f.dy * 49);
      if (f.kind === 'boss' && (nc !== fc || nr !== fr) && this.map[nr] && this.map[nr][nc] === 2 && !(this.dIce && this.dIce.c === nc && this.dIce.r === nr)) { this.breakIce(nc, nr); bt.AU.sfx('crumble', .6); this.cameras.main.shake(90, .004); }
      if ((nc !== fc || nr !== fr) && this.solidAt(nc, nr, true)) { if (f.kind === 'boss') (f as any).dash = 0; f.x = this.cx(fc); f.y = this.cy(fr); f.dx = f.dy = 0; } else { f.x = nx; f.y = ny; }
      if (foeInBlast(f) && f.hurt <= 0) { f.hp--; f.hurt = .8; bt.AU.sfx('impact', .6); if (f.hp <= 0) { f.dead = true; bt.addKill && bt.addKill(160, 40, f.kind === 'boss' ? 600 : f.kind === 'armor' ? 250 : 120); this.pop(f.kind === 'boss' ? '首领冻碎了！' : '冻碎！', '#bfe8ff'); } else this.pop(f.kind === 'boss' ? '首领还剩 ' + f.hp + ' 下！' : '冰甲碎了！再来一次！', '#9fd8ff'); }
      if (!f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 52) this.hurt(f.kind === 'boss' ? '被首领撞到了！' : '被雪魇碰到了！'); }
    if (inBlast(this.col(p.x), this.row(p.y))) this.hurt('被自己的炸弹炸到了！放完要躲开十字线。');
    // pick ups: gifts and power-ups lie where their ice block was
    const key = this.col(p.x) + ',' + this.row(p.y);
    if (this.gifts.has(key) && this.map[this.row(p.y)][this.col(p.x)] === 0) { this.gifts.delete(key); this.giftN++; const T: any = this; T.carGot++; bt.AU.sfx('pickup', .8); /* gifts help (hearts, Dream's melt) but add no score */
      if (T.carGot >= T.carTot) { p.hp = HP; this.meltCd = 0; bt.AU.sfx('perfect', .7); this.pop('这节的礼物全找回来了！心回满 · Dream 融冰马上能用', '#ffd47a'); bt.bark('三份礼物都在！我手也暖起来了——融冰随时可以用。'); }
      else { if (p.hp < HP) p.hp++; this.pop('找回一份礼物！+1 心' + (p.hp >= HP ? '（已满）' : '') + ' · 这节 ' + T.carGot + ' / ' + T.carTot, '#9affb0'); } }
    const pu = this.pups.get(key); if (pu && this.map[this.row(p.y)][this.col(p.x)] === 0) { this.pups.delete(key); bt.AU.sfx('pickup', 1); if (pu === 'bomb') { p.maxB = Math.min(4, p.maxB + 1); this.pop('可以同时放 ' + p.maxB + ' 颗炸弹了'); } else if (pu === 'fire') { p.range = Math.min(6, p.range + 1); this.pop('炸得更远了（' + p.range + ' 格）'); } else { p.sp = Math.min(470, p.sp + 45); this.pop('跑得更快了'); } }
    // door
    if (!this.doorOpen && this.foes.every(f => f.dead)) { this.doorOpen = true; this.killT += this.carT; bt.G.trainKill = Math.round(this.killT); bt.save && bt.save(); bt.AU.sfx('gate'); this.pop('清完了！用时 ' + this.carT.toFixed(1) + ' 秒 · 门开了，走到右边的门', '#9affb0'); bt.bark('清干净了！走右边那扇门，去下一节。'); }
    if (this.doorOpen && this.col(p.x) >= COLS - 1) this.nextCar();
    // stuck helper: nothing happening for a while
    this.stuckT = (mx || my) ? 0 : this.stuckT + dt; if (this.stuckT > 12 && !this.tips.has('idle' + this.car)) { this.tips.add('idle' + this.car); bt.bark('卡住了就按 H 看提示——或者按 E 让我把身边的冰块融掉。'); }
  }
  explode(b: Bomb) {
    const bt = BT(); this.bombs = this.bombs.filter(x => x !== b); bt.AU.sfx('boom', .5); this.cameras.main.shake(120, .004);
    this.blasts.push({ c: b.c, r: b.r, t: .5 });
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i <= b.range; i++) { const c = b.c + dx * i, r = b.r + dy * i; if (r < 0 || c < 0 || r >= ROWS || c >= COLS) break; const v = this.map[r][c]; if (v === 1) break;
      if (this.dIce && this.dIce.c === c && this.dIce.r === r) { this.blasts.push({ c, r, t: .5 }); this.freeDream(); break; }
      this.blasts.push({ c, r, t: .5 }); if (v === 2) { this.breakIce(c, r); break; } const ob = this.bombs.find(x => x.c === c && x.r === r); if (ob) ob.t = Math.min(ob.t, .08); }
  }
  // Dream in danger: a wraith drags her into the car and freezes her in ice. Blast the block to get her out before the cold gets her.
  grabDream(byBoss: boolean) { const bt = BT(), p = this.p, pc = this.col(p.x), pr = this.row(p.y); const cells: [number, number][] = [];
    for (let r = 1; r < ROWS - 1; r++) for (let c = 2; c < COLS - 1; c++) { if (this.map[r][c] !== 0 || this.bombs.some(b => b.c === c && b.r === r) || Math.abs(c - pc) + Math.abs(r - pr) < 4) continue; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b2]) => this.map[r + b2] && this.map[r + b2][c + a] === 0).length; if (nb >= 1) cells.push([c, r]); }
    if (!cells.length) return; const [c, r] = cells[Math.floor(Math.random() * cells.length)]; this.dEvt = true; this.dIce = { c, r, t: byBoss ? 22 : 26, max: byBoss ? 22 : 26 };
    bt.AU.sfx('shield', 1); bt.AU.sfx('hurt', .6); this.cameras.main.shake(260, .008); this.cameras.main.flash(200, 160, 210, 255);
    this.pop(byBoss ? '首领一把抓走了 Dream，把她冻进了冰里！' : 'Dream 被雪魇拖进车厢、冻进了冰里！', '#9fd8ff'); bt.bark('救我——！在冰块旁边放炸弹，炸开它！（炸到我没事）'); }
  freeDream() { const bt = BT(); if (!this.dIce) return; const left = this.dIce.t; this.dIce = null; this.dBack = 1; this.meltCd = 0; if (this.p.hp < HP) this.p.hp++; bt.bond && bt.bond(2); bt.AU.sfx('perfect', .8); bt.AU.sfx('sparkle', 1);
    this.pop('救出了 Dream！+1 心 · 融冰马上能用', '#ffd47a'); bt.bark(left > 12 ? '……你来得好快。谢谢。我的手已经热起来了！' : '冻、冻死了……不过你来了。好，换我帮你！'); }
  breakIce(c: number, r: number) { this.map[r][c] = 0; const k = c + ',' + r; if (this.gifts.has(k) || this.pups.has(k)) BT().AU.sfx('sparkle', 1); }
  hurt(why: string) { const bt = BT(), p = this.p; if (p.inv > 0) return; if (EASY) { p.inv = 1; bt.AU.sfx('shield'); this.pop('无敌！没受伤', '#9fe0ff'); return; } p.hp--; p.inv = 1.6; bt.AU.sfx('hurt'); this.cameras.main.flash(200, 255, 120, 120); if (p.hp <= 0) { this.lose(why); return; } bt.bark(why + '（还剩 ' + p.hp + ' 颗心）'); }
  async lose(why: string) {
    const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.fail && bt.fail(); await bt.say(['|' + why, 'yao|没事，这节车厢重来一次。这次放完炸弹先想好往哪躲。']); if (!bt.alive(tok)) return;
    const keep = { maxB: this.p.maxB, range: this.p.range, sp: this.p.sp }; this.loadCar(); Object.assign(this.p, keep);
  }
  skipGame() { return this.busy || this.done ? null : () => this.nextCar(); }
  async nextCar() {
    const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; bt.AU.sfx('perfect', .6);
    if (this.car < CARS.length - 1) {
      if (this.car === 0) { await bt.say(['|车厢连接处的门上趴着一个旧式的列车员机器人，眼睛是两个小灯泡。', '|机器人：「哔——防雪魇门锁。雪魇不会答题，请证明你们是人类。题型：脑筋急转弯。」', 'yao|……这辆车是谁设计的。', '|（脑筋急转弯：选一个答案，答得越快分越高。别想太正经。）']); if (!bt.alive(tok)) return; await requireMini(this, 'riddle'); if (!bt.alive(tok)) return; await bt.say(['|机器人：「哔。答对的人类可以通过。答错的人类……也可以通过。」', 'yao|那问这个干嘛！', '|机器人：「哔。肯坐下来答题的，都是人类。雪魇只会撞门。」']); if (!bt.alive(tok)) return; }
      if (this.car === 1) { await bt.say(['|下一道门上，又是那个机器人。它换了一副眼镜。', '|机器人：「哔——第二道门。题型：小学奥数。」', 'me|它是不是升级了。', 'yao|鸡兔同笼！我小学被这个折磨了三年。', '|（圣诞奥数：四选一，答完会讲解，答得越快分越高。）']); if (!bt.alive(tok)) return; await requireMini(this, 'math'); if (!bt.alive(tok)) return; await bt.say(['|机器人：「哔。您的数学老师会为您骄傲。」', 'yao|……我的数学老师从来没为我骄傲过。']); if (!bt.alive(tok)) return; }
      if (this.car === 2 && !bt.hall) { bt.sub && bt.sub.set('door', 1);
        await bt.say(['|第三道门上，还是那个机器人。这回它的肚子翻了下来，是一块棋盘，十行十列。', '|机器人：「哔——第三道门。雪魇更不会下棋。题型：国际跳棋。门锁连着棋盘，两位乘客下完一局，门就开。从哪里开始下，乘客自选。输赢不限。」', 'me|……赶火车的时候，下棋？', 'yao|锁连着棋盘，急也没用。没事，国际跳棋我会下。', 'me|你还会这个？', 'yao|会呀。来，你坐那边。']); if (!bt.alive(tok)) return;
        const r = await this.overlay('Draughts'); if (!bt.alive(tok)) return; bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>J</b> 放雪球炸弹 · <b>E</b> Dream 融掉身边的冰块'); bt.bond(2); bt.about('draughts');
        await bt.say(['|棋盘收了回去，门锁咔哒一声松开了。', r.result === 'win' ? 'yao|输给你了。下学期再来一局。' : r.result === 'lose' ? 'yao|我赢了哦。不服气的话，下学期再来一局。' : 'yao|和棋。这局先记着，下学期接着下。', '|机器人：「哔。本机看得很开心。请通行。」', 'me|……它是不是就想看人下棋。']); if (!bt.alive(tok)) return; }
      await bt.fade(1, .3); if (!bt.alive(tok)) return; this.car++; this.loadCar(); await bt.fade(0, .3); return; }
    this.win();
  }
  hintNow() {
    const p = this.p, c = this.col(p.x), r = this.row(p.y), live = this.foes.filter(f => !f.dead);
    if (this.bombs.length) { const danger = this.bombs.some(b => (b.c === c && Math.abs(b.r - r) <= b.range) || (b.r === r && Math.abs(b.c - c) <= b.range)); if (danger) return '你站在炸弹的十字线上！往旁边拐一格（离开这一行和这一列）。'; }
    if (this.doorOpen) return '雪魇清完了：一直往右走，进右边中间那扇门。';
    const f = live.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!f) return '往右边的门走。';
    const fc = this.col(f.x), fr = this.row(f.y), dir = (Math.abs(fc - c) >= Math.abs(fr - r)) ? (fc > c ? '最近的雪魇在你右边。' : '最近的雪魇在你左边。') : (fr > r ? '最近的雪魇在你下面。' : '最近的雪魇在你上面。');
    const blocked = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => this.map[r + b][c + a] !== 0);
    if (blocked) return '四周都被挡住了，放炸弹也没地方躲：先按 E，让 Dream 融掉你身边的冰块。';
    const esc = this.escapePath(c, r); const AR: Record<string, string> = { '1,0': '→', '-1,0': '←', '0,1': '↓', '0,-1': '↑' };
    if (esc && !this.bombs.length) return dir + '可以就在这里放炸弹（J），然后按 ' + esc.map(([a, b]) => AR[a + ',' + b]).join(' ') + ' 躲开。';
    if (!esc) return dir + '站在这里放炸弹会躲不开——先换个有拐角的位置再放。';
    return dir + '炸开挡路的冰块靠近它，在它会经过的地方放炸弹，然后马上拐进旁边的格子躲开。';
  }
  // if you dropped a bomb on (c, r) now, which way would get you off every cross? (breadth-first, up to 5 steps)
  escapePath(c: number, r: number) { const range = this.p.range, all = [...this.bombs, { c, r, range } as any];
    const unsafe = (x: number, y: number) => all.some((b: any) => { if (b.c === x && b.r === y) return true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i <= b.range; i++) { const cc = b.c + dx * i, rr = b.r + dy * i; if (!this.map[rr] || this.map[rr][cc] !== 0) break; if (cc === x && rr === y) return true; } return false; });
    const seen = new Set([c + ',' + r]); let q: [number, number, number[][]][] = [[c, r, []]];
    while (q.length) { const nq: typeof q = []; for (const [x, y, path] of q) { if (path.length && !unsafe(x, y)) return path; if (path.length >= 5) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || !this.map[ny] || this.map[ny][nx] !== 0 || this.bombs.some(b => b.c === nx && b.r === ny) || this.foes.some(f => !f.dead && this.col(f.x) === nx && this.row(f.y) === ny)) continue; seen.add(k); nq.push([nx, ny, [...path, [dx, dy]]]); } } q = nq; }
    return null;
  }
  async win() {
    const bt = BT(), tok = this.tok; if (bt.giveItem && !(bt.hasItem && bt.hasItem('steady'))) bt.giveItem('steady'); this.done = true; this.busy = true; this.cameras.main.flash(500, 255, 240, 220); bt.bond(5); if (this.giftN >= 12) bt.addAch('steamturret'); if (this.killT > 0 && this.killT <= 150) bt.addAch('trainfast');
    await bt.say(['|首领碎掉的地方，叮当一声掉下一枚黄铜齿轮。上面刻着一只蜜蜂——曼彻斯特的标志。', 'yao|这是……钟楼里的零件？它们是从钟里出来的。', (this.giftN >= 12 ? 'yao|十二份礼物，一份不落。Piccadilly 那边的小朋友，明天早上都能拆到了。' : this.giftN ? 'yao|礼物找回来 ' + this.giftN + ' 份，送到 Piccadilly 能让 ' + this.giftN + ' 个小朋友开心一早上。' : 'yao|礼物一份都没捡到？……算了，人没事就好。'), 'yao|列车马上就要过运河上的那座桥了，过了桥就是——']); if (!bt.alive(tok)) return; bt.addClue('gear');
    bt.AU.sfx('rumble'); this.cameras.main.shake(1200, .02); await bt.stage([['tr', ['yao|……那是什么声音？', '|山坡上的积雪整片滑了下来，直直冲向桥面。', 'me|Dream！抓紧——']]]); if (!bt.alive(tok)) return;
    await bt.fade(1, .4, '#f4f8ff'); bt.nextCh(6);
  }
  // one cell in rendered pictures; false: leave it to the drawn look
  tile(c: number, r: number, v: Cell | undefined, t: number, L: (x: number, y: number, s: string, c?: string) => void) {
    const kit = this.kit, k = c + ',' + r, X = OX + c * CS + CS / 2, Y = OY + r * CS + CS - 5, d = 2 + r - .3;
    if (v === 1) { if (r > 0 && c > 0 && r < ROWS - 1 && c < COLS - 1) kit.put('t' + k, 'tcrate', X, Y, 94, d); return true; }
    const gift = this.gifts.has(k);
    if (v === 2) { kit.put('t' + k, gift ? 'ticeg' : 'tice', X, Y, 94, d); if (gift) kit.glow('tg' + k, X, Y - 46, 190, 170, 0xffc860, .3 + .16 * Math.sin(t * 4), d - .05); return true; }
    if (gift) kit.put('t' + k, 'tgift', X, Y - 12, 96, d);
    const pu = this.pups.get(k); if (pu) { kit.put('p' + k, 'pu' + pu, X, Y - 4 + Math.sin(t * 4) * 3, 84, d); L(X, Y + 9, pu === 'bomb' ? '+炸弹' : pu === 'fire' ? '+威力' : '+速度', '#ffe066'); }
    return true;
  }
  draw() {
    const g = this.g, t = this.time.now / 1000; g.clear(); this.labels.forEach(l => l.setVisible(false)); let li = 0;
    const L = (x: number, y: number, s: string, c = '#ffffff') => { const l = this.labels[li++]; if (l) l.setPosition(x, y).setText(s).setColor(c).setVisible(true); };
    const kit = this.kit, on = kit.ready; if (on) { kit.begin(); const go = calm() ? 0 : t * 260; this.land!.tilePositionX = go; this.firs.forEach((f, i) => kit.put('f' + i, 'mfir', ((f.x - go) % 2300 + 2300) % 2300 - 190, f.y, f.k, -85 + f.y * .005).setTint(0xb8c0f0)); }
    else {
    // night sky and the moving countryside behind the car
    g.fillStyle(0x0d1330, 1).fillRect(0, 0, W, H); g.fillStyle(0x1a2450, 1); for (let i = 0; i < 9; i++) { const x = ((i * 260 - t * 120) % (W + 260) + W + 260) % (W + 260) - 130; g.fillTriangle(x - 160, OY + ROWS * CS + 120, x, OY + ROWS * CS - 30, x + 160, OY + ROWS * CS + 120); }
    // car body
    g.fillStyle(0x5a2a22, 1).fillRoundedRect(OX - 24, OY - 24, COLS * CS + 48, ROWS * CS + 48, 26); }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = OX + c * CS, y = OY + r * CS, v = this.map[r]?.[c];
      if (on && this.tile(c, r, v, t, L)) continue;
      if (v === 1 && (r === 0 || c === 0 || r === ROWS - 1 || c === COLS - 1)) { g.fillStyle(0x7a3a2e, 1).fillRect(x, y, CS, CS); g.fillStyle(0x8e4a3a, 1).fillRect(x + 4, y + 4, CS - 8, CS - 8); if ((r === 0 || r === ROWS - 1) && c % 3 === 1) { g.fillStyle(0xffd890, .35 + .1 * Math.sin(t * 2 + c)).fillRoundedRect(x + 14, y + 24, CS - 28, CS - 48, 8); } continue; }
      g.fillStyle((r + c) % 2 ? 0xb88a5a : 0xc4965f, 1).fillRect(x, y, CS, CS); g.lineStyle(2, 0x9a6e42, .5).lineBetween(x, y + CS / 2, x + CS, y + CS / 2);
      if (v === 1) { g.fillStyle(0x6a4424, 1).fillRoundedRect(x + 6, y + 6, CS - 12, CS - 12, 8); g.fillStyle(0x8a5a30, 1).fillRoundedRect(x + 12, y + 12, CS - 24, CS - 24, 6); g.fillStyle(0xd84a3a, 1).fillRect(x + CS / 2 - 6, y + 8, 12, CS - 16).fillRect(x + 8, y + CS / 2 - 6, CS - 16, 12); g.fillStyle(0xffd23a, 1).fillCircle(x + CS / 2, y + CS / 2, 10); }
      if (v === 2) { const k = c + ',' + r, glow = this.gifts.has(k); g.fillStyle(glow ? 0xfff2a0 : 0xbfe8ff, glow ? .35 + .2 * Math.sin(t * 4) : 0).fillRoundedRect(x + 2, y + 2, CS - 4, CS - 4, 16); g.fillStyle(0x000000, .22).fillRoundedRect(x + 8, y + 14, CS - 12, CS - 12, 14); g.fillStyle(0x5a9ac8, 1).fillRoundedRect(x + 6, y + 14, CS - 12, CS - 14, 14); /* the block's front face: it stands up off the floor */ g.fillStyle(0x9fd8f8, 1).fillRoundedRect(x + 6, y + 2, CS - 12, CS - 20, 14); g.fillStyle(0xd8f2ff, 1).fillRoundedRect(x + 12, y + 7, CS - 40, 14, 7); g.fillStyle(0xffffff, .8).fillCircle(x + CS - 24, y + 20, 5); g.lineStyle(3, 0x3a7ab0, 1).strokeRoundedRect(x + 6, y + 2, CS - 12, CS - 8, 14); g.lineStyle(2, 0xffffff, .6).lineBetween(x + 20, y + CS - 30, x + 34, y + CS - 42); }
      if (v === 0) { const k = c + ',' + r; if (this.gifts.has(k)) { g.fillStyle(0xe84a5a, 1).fillRoundedRect(x + 26, y + 34, 48, 40, 6); g.fillStyle(0xffd23a, 1).fillRect(x + 46, y + 34, 8, 40).fillRect(x + 26, y + 50, 48, 8); g.fillCircle(x + 42, y + 30, 8).fillCircle(x + 58, y + 30, 8); }
        const pu = this.pups.get(k); if (pu) { const X = x + CS / 2, Y = y + CS / 2 + Math.sin(t * 4) * 3; g.fillStyle(0x2a3a6a, 1).fillCircle(X, Y, 36); g.lineStyle(3, 0xffe066, 1).strokeCircle(X, Y, 36);
          if (pu === 'bomb') { g.fillStyle(0xf4faff, 1).fillCircle(X, Y + 4, 18); g.fillStyle(0xffd23a, 1).fillCircle(X + 8, Y - 16, 5); g.fillStyle(0xffffff, 1).fillCircle(X - 6, Y - 2, 5); }
          else if (pu === 'fire') { g.fillStyle(0xff6a2a, 1).fillTriangle(X - 16, Y + 16, X + 16, Y + 16, X, Y - 24); g.fillCircle(X, Y + 8, 16); g.fillStyle(0xffd23a, 1).fillCircle(X, Y + 10, 8); }
          else { g.fillStyle(0x8a5a30, 1).fillRoundedRect(X - 10, Y - 20, 16, 30, 4).fillRoundedRect(X - 10, Y + 4, 30, 12, 5); g.fillStyle(0xffffff, 1).fillRect(X - 10, Y - 20, 16, 6); }
          L(X, Y + 50, pu === 'bomb' ? '+炸弹' : pu === 'fire' ? '+威力' : '+速度', '#ffe066'); } } }
    // door
    { const x = OX + (COLS - 1) * CS, y = OY + 4 * CS; if (on) { kit.put('door', this.doorOpen ? 'tdoor1' : 'tdoor0', x + CS / 2, y + CS - 6, 80, 0); if (this.doorOpen) kit.glow('dg', x + CS / 2, y + CS / 2, 200, 200, 0x8affb0, .4 + .25 * Math.sin(t * 6), 1); L(x + CS / 2, y - 30, this.doorOpen ? '出口 →' : '门（锁着）', this.doorOpen ? '#9affb0' : '#c8a0a0'); }
      else { g.fillStyle(this.doorOpen ? 0x9affb0 : 0x3a2a2a, 1).fillRect(x + 10, y + 4, CS - 20, CS - 8); if (this.doorOpen) { g.fillStyle(0xffffff, .3 + .3 * Math.sin(t * 6)).fillRect(x + 10, y + 4, CS - 20, CS - 8); L(x + CS / 2, y - 18, '出口 →', '#9affb0'); } else L(x + CS / 2, y - 18, '门（锁着）', '#c8a0a0'); } }
    // bombs, fuse spark, danger cross preview
    for (const b of this.bombs) { const x = this.cx(b.c), y = this.cy(b.r), s = 1 + .08 * Math.sin(t * (b.t < .7 ? 30 : 10));
      if (b.t < 1.2) { g.fillStyle(0xff6a6a, .12); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i <= b.range; i++) { const c = b.c + dx * i, r = b.r + dy * i; if (!this.map[r] || this.map[r][c] === 1 || this.map[r][c] === undefined) break; g.fillRect(OX + c * CS + 6, OY + r * CS + 6, CS - 12, CS - 12); if (this.map[r][c] === 2) break; } }
      if (on) { kit.put('b' + b.c + '_' + b.r, 'tbomb', x, y + 32, 88 * s, 2 + b.r); kit.glow('bs' + b.c + '_' + b.r, x + 5, y - 54, 46 + 16 * Math.sin(t * 40), 46 + 16 * Math.sin(t * 40), 0xffc040, 1, 28); continue; }
      g.fillStyle(0x000000, .2).fillEllipse(x, y + 30, 64, 18); g.fillStyle(0xf4faff, 1).fillCircle(x, y, 32 * s); g.fillStyle(0xcfe4f8, 1).fillCircle(x + 8, y + 8, 18 * s); g.fillStyle(0xffffff, 1).fillCircle(x - 10, y - 12, 8); g.fillStyle(0x8a5a30, 1).fillRect(x - 3, y - 46, 6, 16); g.fillStyle(0xffd23a, 1).fillCircle(x, y - 48, 7 + 3 * Math.sin(t * 40)); }
    for (const x of this.blasts) { const a = Math.min(1, x.t / .3); g.fillStyle(0xdff4ff, .85 * a).fillRoundedRect(OX + x.c * CS + 8, OY + x.r * CS + 8, CS - 16, CS - 16, 20); g.fillStyle(0xffffff, a).fillCircle(this.cx(x.c), this.cy(x.r), 22); }
    // foes
    for (const f of this.foes) { if (f.dead) continue; const s = f.kind === 'boss' ? 1.45 : 1, bob = Math.sin(t * 5 + f.x * .01) * 5, x = f.x, y = f.y - 10 + bob, flash = f.hurt > 0 && Math.floor(t * 20) % 2 === 0;
      const col = flash ? 0xffffff : f.kind === 'fast' ? 0x7ad0ff : f.kind === 'armor' ? 0xb0c4e8 : f.kind === 'boss' ? 0x9aa8ff : 0xe8f0ff;
      if (on) { const im = kit.put('w' + this.foes.indexOf(f), f.kind === 'boss' ? 'gboss' : f.kind === 'fast' ? 'gfast' : f.kind === 'armor' && f.hp > 1 ? 'garmor' : 'gwraith', x, f.y + 38 + bob * .6, 84, 2 + (f.y - OY) / CS).setAlpha(.96); if (flash) im.setTintFill(0xffffff); if (f.dx < 0) im.setFlipX(true); else im.setFlipX(false); }
      else { g.fillStyle(0x000000, .18).fillEllipse(x, f.y + 34, 60 * s, 14 * s); g.fillStyle(col, .95).fillCircle(x, y - 6 * s, 34 * s).fillRect(x - 34 * s, y - 6 * s, 68 * s, 34 * s);
      for (let i = 0; i < 4; i++) g.fillTriangle(x - 34 * s + i * 17 * s, y + 28 * s, x - 34 * s + (i + 1) * 17 * s, y + 28 * s, x - 34 * s + (i + .5) * 17 * s, y + (40 + 4 * Math.sin(t * 8 + i)) * s);
      g.fillStyle(0x1a1a3a, 1).fillCircle(x - 12 * s, y - 10 * s, 6 * s).fillCircle(x + 12 * s, y - 10 * s, 6 * s); g.fillStyle(0x1a1a3a, 1).fillEllipse(x, y + 8 * s, 14 * s, 8 * s);
      if (f.kind === 'armor' && f.hp > 1) { g.lineStyle(5, 0x5a8ad8, 1).strokeCircle(x, y - 6, 40); } }
      if (f.kind === 'boss') { if (!on) g.fillStyle(0xffd23a, 1).fillTriangle(x - 30, y - 50, x - 18, y - 76, x - 6, y - 50).fillTriangle(x - 8, y - 52, x, y - 84, x + 8, y - 52).fillTriangle(x + 6, y - 50, x + 18, y - 76, x + 30, y - 50); for (let i = 0; i < 3; i++) g.fillStyle(i < f.hp ? 0xff6a7a : 0x3a2a4a, 1).fillCircle(x - 24 + i * 24, y - 100, 9); } }
    if (on) kit.end();
    // you and Dream (she stays by the door you came in, then hops along)
    const p = this.p; p.spr.setPosition(p.x, p.y + 30).setAlpha(p.inv > 0 && Math.floor(t * 12) % 2 === 0 ? .4 : 1).setFlipX(p.face < 0).setDepth(on ? 2 + (p.y - OY) / CS : 50);
    if (this.dIce) { const X = this.cx(this.dIce.c), Y = this.cy(this.dIce.r), u = this.dIce.t / this.dIce.max; this.d.x = X; this.d.spr.setPosition(X + Math.sin(t * 30) * 2, Y + 30).setTint(0x9fd8ff);
      g.fillStyle(0xbfe8ff, .55).fillRoundedRect(X - CS / 2 + 4, Y - CS / 2 - 30, CS - 8, CS + 26, 14); g.lineStyle(4, 0xffffff, .8).strokeRoundedRect(X - CS / 2 + 4, Y - CS / 2 - 30, CS - 8, CS + 26, 14);
      g.fillStyle(0x1a1030, .7).fillRoundedRect(X - 50, Y - CS / 2 - 52, 100, 12, 6); g.fillStyle(u > .35 ? 0x9affb0 : 0xff6a6a, 1).fillRoundedRect(X - 50, Y - CS / 2 - 52, 100 * u, 12, 6); L(X, Y - CS / 2 - 80, '救 Dream！' + Math.ceil(this.dIce.t) + ' 秒', u > .35 ? '#bfe8ff' : '#ff9a9a'); }
    else { this.d.spr.clearTint(); this.dBack = Math.max(0, this.dBack - 1 / 60); const hx = Math.min(p.x - 80, this.cx(0) + 30); this.d.x += (hx - this.d.x) * (this.dBack > 0 ? .12 : .05); this.d.spr.setPosition(this.d.x, this.cy(1) + 30); } if (on) this.d.spr.setDepth(this.dIce ? 29 : 3.4);
    L(p.x, p.y - 74, '你', '#bfe8ff');
    // hud
    const live = this.foes.filter(f => !f.dead).length;
    this.hud.t.setText(`${CARS[this.car]?.name || ''}    ${'♥'.repeat(Math.max(0, p.hp))}${'♡'.repeat(Math.max(0, HP - p.hp))}    雪魇剩 ${live}    清怪用时 ${(this.killT + (this.doorOpen ? 0 : this.carT)).toFixed(1)} 秒\n礼物 ${(this as any).carGot || 0} / ${(this as any).carTot || 3}（共 ${this.giftN}）· 炸弹 ${p.maxB} · 威力 ${p.range} · Dream 融冰 ${this.meltCd > 0 ? Math.ceil(this.meltCd) + ' 秒' : '可用（E）'}`);
    this.hud.goal.setText(this.busy ? '' : this.doorOpen ? '目标：走进右边的出口' : '目标：用雪球炸弹冻碎全部 ' + this.foes.length + ' 只雪魇（还剩 ' + live + ' 只）· 发光的冰块里有礼物（捡到回心）');
  }
}
