// CHAPTER 08 — 钟楼镜廊 · a five-layer mirror puzzle: two agents, one controller.
// Layers: sync · mirrored · take turns · frictionless gravity with portals · a time echo of yourself.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { Kit } from '../art/kit';
import { FRAMES } from '../atlas/tile';
import ALL_LEVELS from '../mirror_levels.json';
const LSUF: Record<string, string> = { '同步': '同步', '镜像': '镜像', '交替': '交替', '重力': '重力', '冰与火': '冰与火', '回声': '回声', '同步进阶': '同步 · 进阶', '镜像进阶': '镜像 · 进阶', '重力进阶': '重力 · 进阶', '同步大师': '同步 · 大师' };
// ten layers, easy to hard: sync, mirror, take turns, sync+, slide, mirror+, ice & fire, echo, slide+, sync master (every layer checked solvable by a search)
// the last layer is the hardest: frictionless with two pairs of portals
const KEEP = [0, 1, 2, 3, 6, 7, 4, 5, 8, 9]; const LNUM = ['第一层', '第二层', '第三层', '第四层', '第五层', '第六层', '第七层', '第八层', '第九层', '第十层'];
// the tips live here, not in the json, so that the English build can translate them (same order as mirror_levels.json)
const TIPS = [
  '你们会朝同一个方向走。撞墙的人原地不动——利用这一点把两个人错开，同时站上各自的光点。',
  '镜子那边，左右是反的：你往左，Dream 往右。',
  '按空格切换你控制谁。站在一边的机关上，会打开另一边的门。',
  '这一层没有摩擦：按一下方向，两个人都会一直滑到撞墙为止。紫色的门会把你传送到另一扇紫色的门。',
  '按空格切换你控制谁。你踩上冰晶，会把 Dream 那边的水冻成路；Dream 踩上火盆，会烧开你这边的冰墙——但也会把她那边的冰路烧回水。想清楚顺序。',
  '按 E 开始录下你的动作，再按 E 时间倒回——过去的你会重复刚才的每一步。三块机关要同时被踩下，门才会开。',
  '还是一起走，但路长得多：先想好让谁撞墙等一下，把两个人慢慢错开。',
  '左右又反过来了，路也更绕：你往左，Dream 往右。',
  '没有摩擦，还有两对传送门。每一下都会滑到底——先在脑子里推几步再动。',
  '最后一层：一起走，最短也要 35 步。两个人要错开好几次——先让一个人贴墙停住，再把另一个推过去。按 Z 撤销，R 重来。',
];
const LEVELS = KEEP.map((i, j) => ({ ...(ALL_LEVELS as any)[i], tip: TIPS[i], name: LNUM[j] + ' · ' + (LSUF[String((ALL_LEVELS as any)[i].name).split(' · ')[1]] || '') }));
import { makeTownTextures } from '../townArt';

const BT = () => (window as any).BT;
const T = 100, GX = [60, 960], GY = 120;
type V = [number, number];
const DIR: Record<string, V> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const LINES = [
  ['yao|这条镜廊……镜子里的我被困住了。', 'yao|我们俩只能一起动：你往哪走，我也往哪走。', 'yao|你被墙挡住的时候，我还能接着走——利用墙把我们错开。'],
  ['yao|第二层的镜子是反的。你往左，我往右。', 'yao|镜子嘛，左右颠倒。别慌。'],
  ['yao|这一层可以分开行动了——按空格切换你控制谁。', 'yao|你那边的机关开我这边的门，我这边的机关开你那边的门。合作愉快。'],
  ['yao|地板没有摩擦了……一动就停不下来。', 'yao|紫色的门是空间折叠，进去会从另一扇出来。', 'yao|想清楚再动——一旦启动，系统就停不下来。'],
  ['yao|这一层……镜子两边的地面不一样。你那边有冰墙，我这边是水。', 'yao|你的冰能把我这边的水冻成路，我的火能把你那边的冰墙烧开。', 'yao|可是火也会把冰路烧回水——顺序很重要。按空格切换控制。'],
  ['yao|这一层，你那边两块、我这边一块，三块橙色机关要同时踩住，中间的门才会开。', 'yao|可你一个人只能踩一块……', 'yao|……有办法。按 E 开始录你的动作，走到一块机关上，再按 E——时间倒回，「过去的你」会把那段路再走一遍，然后一直站在那块机关上。', 'yao|然后你去踩另一块，我站我那块。屏幕下面会一步一步告诉你。'],
  ['yao|又是一起走。但这次的路长多了。', 'yao|别急着冲——让一个人先撞墙停住，另一个才能错开。'],
  ['yao|镜子又反过来了，而且比刚才那层绕得多。', 'yao|左右颠倒……我在心里把地图翻过来了，你也翻一个。'],
  ['yao|又没摩擦了，还多了一对传送门。', 'yao|每一步都会滑到底。先在脑子里推三步，再动手。'],
  ['yao|最后一层。镜子最深的地方。', 'yao|又回到一起走——可这次最短也要三十五步，中间要错开好几回。', 'yao|慢慢来。走错了按 Z 退一步，我们有的是时间。']
];

export class Mirror extends Phaser.Scene {
  constructor() { super('Mirror'); }
  tok = 0; lv = 0; L: any; gl: string[] = []; gr: string[] = []; p: V = [0, 0]; d: V = [0, 0]; ctrl = 0; moves = 0; hist: any[] = []; busy = true; anim = 0; rep = 0; heldDir = ''; prevHeld: Record<string, boolean> = {};
  rec: { on: boolean; start: any; moves: string[] } = { on: false, start: null, moves: [] }; echo: { pos: V; moves: string[]; i: number } | null = null; latched = false;
  g!: Phaser.GameObjects.Graphics; ps!: Phaser.GameObjects.Image; ds!: Phaser.GameObjects.Image; es!: Phaser.GameObjects.Image; hud!: Phaser.GameObjects.Text; keys: any;

  kit!: Kit;
  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: '切换', shoot: null, dash: '撤销', act: '录制', throw: '重来', finisher: null, tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 移动 · <b>Z</b> 撤销 · <b>R</b> 重来'); this.tok = bt.tok(); makeTownTextures(this); this.lv = 0;
    this.add.rectangle(0, 0, 1920, 1080, 0x1a1238).setOrigin(0).setDepth(-10);
    for (let i = 0; i < 40; i++) this.add.circle(Phaser.Math.Between(0, 1920), Phaser.Math.Between(0, 1080), Phaser.Math.Between(1, 3), 0xffe7b0, .5).setDepth(-9);
    this.g = this.add.graphics();
    this.kit = new Kit(this, ['mhall', 'tile_things'], 'tile_things', FRAMES, () => { this.add.image(0, 0, 'mhall').setOrigin(0).setDisplaySize(1920, 1080).setDepth(-8); });
    this.ps = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .85).setScale(.75).setDepth(10);
    this.ds = this.add.image(0, 0, 'tDream').setOrigin(.5, .85).setScale(.75).setDepth(10).setFlipX(true);
    this.es = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .85).setScale(.75).setDepth(9).setAlpha(.45).setTint(0x9fd8ff).setVisible(false); for (const q of [this.ps, this.ds, this.es]) alive(q);
    this.hud = this.add.text(60, 30, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#ffe7b0', align: 'left', wordWrap: { width: 1120 } }).setOrigin(0, 0).setDepth(20);
    this.guideT = this.add.text(960, 1072, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '24px', color: '#bfe8ff', stroke: '#140c2a', strokeThickness: 7, align: 'center' }).setOrigin(.5, 1).setDepth(29);
    this.hintT = this.add.text(960, 1068, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffd47a', stroke: '#140c2a', strokeThickness: 7, align: 'center' }).setOrigin(.5, 1).setDepth(30);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,E,Z,R,K', false);
    bt.AU.play('mirror', 1); this.start();
  }
  async start() {
    const bt = BT(), tok = this.tok; { const at = !bt.hall && bt.sub && bt.sub.get('at'); if (at) { this.scene.start(at); return; } } // past the mirrors already: go on in the part you left
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 08', '钟楼镜廊', 'The Mirror Hall', 2.6); if (!bt.alive(tok)) return;
    { const s0 = bt.sub ? (bt.sub.get('mirror') | 0) : 0; if (s0 > 0) { await bt.say(['yao|上次走到第 ' + (s0 + 1) + ' 层了，接着来。']); if (!bt.alive(tok)) return; this.loadLayer(s0); return; } }
    await bt.say(['|通往钟楼顶端的长廊两侧全是镜子。', 'yao|1948 年，曼大造出了世界上第一台能存储程序的电子计算机。Turing 后来也在这里写过程序。', 'yao|我们今晚只需要让一口钟重新走起来——应该不难吧？']); if (!bt.alive(tok)) return;
    this.loadLayer(0);
  }
  async loadLayer(i: number) {
    const bt = BT(), tok = this.tok; { const T: any = this; T.layT = 0; T.told1 = T.told2 = false; } this.hintOn = false; this.hintSeq = []; this.hintBudget = 0; if (this.hintT) this.hintT.setText(''); this.lv = i; if (bt.sub) bt.sub.set('mirror', i); this.L = (LEVELS as any)[i]; this.gl = this.L.L.slice(); this.gr = this.L.R.slice();
    { const r = this.L.rule, sw = r === 'switch' || r === 'elem', ec = r === 'echo';
      bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 移动' + (sw ? ' · <b>空格</b> 切换角色' : '') + (ec ? ' · <b>E</b> 录制 / 时间倒回' : '') + ' · <b>Z</b> 撤销 · <b>R</b> 重来');
      bt.touchLabels && bt.touchLabels({ jump: sw ? '切换' : null, shoot: null, dash: '撤销', act: ec ? '录制' : null, throw: '重来', finisher: null, tactic: null, swap: null, swappos: null }); }
    this.p = this.find(this.gl, 'P'); this.d = this.find(this.gr, 'P'); this.ctrl = 0; this.moves = 0; this.hist = []; this.echo = null; this.rec = { on: false, start: null, moves: [] }; this.latched = false; this.es.setVisible(false);
    this.busy = true; this.place(true);
    await bt.card('LAYER ' + (i + 1), this.L.name, '', 1.6); if (!bt.alive(tok)) return;
    await bt.say(LINES[KEEP[i]]); if (!bt.alive(tok)) return;
    bt.hint(this.L.tip + '<br><kbd>方向键</kbd> 移动 · <kbd>Z</kbd> 撤销 · <kbd>R</kbd> 重来' + (this.L.rule === 'switch' || this.L.rule === 'elem' ? ' · <kbd>空格</kbd> 切换' : '') + (this.L.rule === 'echo' ? ' · <kbd>E</kbd> 录制 / 回溯' : ''), 12);
    this.busy = false;
  }
  find(g: string[], c: string): V { for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(c); if (x >= 0) return [x, y]; } return [0, 0]; }
  all(g: string[], c: string): V[] { const r: V[] = []; g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === c) r.push([x, y]); })); return r; }
  at(v: V, w: V) { return v[0] === w[0] && v[1] === w[1]; }
  doorOpen(side: 'L' | 'R') {
    if (this.L.rule === 'echo') return this.latched;
    if (side === 'L') return this.all(this.gr, 'a').some(q => this.at(q, this.d));
    return this.all(this.gl, 'b').some(q => this.at(q, this.p));
  }
  blocked(side: 'L' | 'R', x: number, y: number) { const g = side === 'L' ? this.gl : this.gr; const c = g[y]?.[x]; if (!c || c === '#' || c === 'F' || c === 'W') return true; if (c === 'A' && side === 'L') return !this.doorOpen('L'); if (c === 'B' && side === 'R') return !this.doorOpen('R'); if (c === 'D') return !this.doorOpen(side); return false; }
  step(side: 'L' | 'R', v: V, d: V): V {
    let [x, y] = v; const g = side === 'L' ? this.gl : this.gr;
    if (this.L.rule === 'slide') { while (!this.blocked(side, x + d[0], y + d[1])) { x += d[0]; y += d[1]; if (g[y][x] === 'O') { const o = this.all(g, 'O').find(q => q[0] !== x || q[1] !== y); if (o) { [x, y] = o; } break; } } return [x, y]; }
    return this.blocked(side, x + d[0], y + d[1]) ? [x, y] : [x + d[0], y + d[1]];
  }
  act(dir: string, quiet = false) {
    const bt = quiet ? null : BT(); const d = DIR[dir]; if (!quiet) this.hist.push({ gl: this.gl.slice(), gr: this.gr.slice(), p: [...this.p], d: [...this.d], ctrl: this.ctrl, echo: this.echo ? { ...this.echo, pos: [...this.echo.pos] } : null, rec: { ...this.rec, moves: [...this.rec.moves] }, latched: this.latched });
    const r = this.L.rule;
    if (r === 'switch' || r === 'elem') { const p0 = this.p, d0 = this.d; if (this.ctrl === 0) this.p = this.step('L', this.p, d); else this.d = this.step('R', this.d, d);
      if (r === 'elem') { const sw = (g: string[], a: string, b: string) => g.map(row => row.split(a).join(b));
        if (!this.at(p0, this.p) && this.gl[this.p[1]][this.p[0]] === 'c') { this.gr = sw(this.gr, 'W', 'i'); if (bt) { this.cameras.main.flash(160, 160, 220, 255); bt.AU.sfx('block', .6); bt.bark('冻住了！我这边的水变成路了。'); } }
        if (!this.at(d0, this.d) && this.gr[this.d[1]][this.d[0]] === 'h') { this.gl = sw(this.gl, 'F', 'f'); const had = this.gr.some(row => row.includes('i')); this.gr = sw(this.gr, 'i', 'W'); if (bt) { this.cameras.main.flash(160, 255, 170, 90); bt.AU.sfx('boom', .5); bt.bark(had ? '你那边的冰墙烧开了！……可我这边的冰路也化了。' : '你那边的冰墙烧开了！'); } } } }
    else { this.p = this.step('L', this.p, d); this.d = this.step('R', this.d, r === 'mirror' ? [-d[0], d[1]] : d); }
    if (r === 'echo') { if (this.rec.on) this.rec.moves.push(dir); if (this.echo && this.echo.i < this.echo.moves.length) { this.echo.pos = this.step('L', this.echo.pos, DIR[this.echo.moves[this.echo.i]]); this.echo.i++; } this.checkPlates(quiet); }
    this.moves++; if (quiet) return; bt.AU.sfx('blip', 700 + (this.moves % 5) * 80); this.place(false); this.check(); this.stepHint(dir);
  }
  checkPlates(quiet = false) {
    if (this.latched) return; const pl = this.all(this.gl, 'x'), pr = this.all(this.gr, 'x')[0]; const e = this.echo?.pos;
    const onL = pl.filter(q => this.at(q, this.p) || (e && this.at(q, e))).length; const sameSpot = e && this.at(e, this.p);
    if (onL === 2 && !sameSpot && this.at(pr, this.d)) { this.latched = true; if (quiet) return; BT().AU.sfx('gate'); this.cameras.main.flash(300, 255, 230, 160); BT().bark('三块一起——门开了！'); }
  }
  async check() {
    const bt = BT(), tok = this.tok;
    if (this.at(this.p, this.find(this.gl, 'G')) && this.at(this.d, this.find(this.gr, 'G'))) {
      this.busy = true; bt.AU.sfx('perfect'); this.cameras.main.flash(400, 255, 240, 200); bt.bond(2);
      await new Promise(r => this.time.delayedCall(700, r)); if (!bt.alive(tok)) return;
      const praise = ['可以啊，有点东西。', '完美同步！', '我们配合得越来越好了。', '……这都能想到？', '冰和火，顺序对了就都是路。', '过去的你，现在的你，还有我。', '长路也是一步一步错开的。', '反着走也能走到一起。', '滑到底，刚好停在对的地方。', '三十五步……我们真的走出来了。'];
      await bt.say(['yao|' + praise[KEEP[this.lv]] + '（' + this.moves + ' 步）']); if (!bt.alive(tok)) return;
      if (this.lv < (LEVELS as any).length - 1) this.loadLayer(this.lv + 1); else this.finish();
    }
  }
  skipGame() { return this.busy ? null : () => { this.busy = true; this.finish(); }; }
  async finish() {
    const bt = BT(), tok = this.tok;
    await bt.say(['|最后一面镜子碎开，Dream 从镜子那一边跌了出来，正好撞在你身上。', 'yao|……哎哟。']); if (!bt.alive(tok)) return; await bt.stage([['mr', ['yao|你刚才，连我那边的路都替我看了。', 'me|你也一直跟着我的节奏走。', 'yao|这就叫——默契？']]]); if (!bt.alive(tok)) return;
    if (bt.hall) { bt.hall.end(); return; } this.scene.start('Archive');
  }
  toggleRecord(quiet = false) {
    const bt = BT(); if (this.L.rule !== 'echo') return;
    if (quiet) { if (!this.rec.on) { this.rec = { on: true, start: { p: [...this.p], d: [...this.d] }, moves: [] }; this.echo = null; } else { const m = this.rec.moves.slice(); this.p = [...this.rec.start.p] as V; this.d = [...this.rec.start.d] as V; this.echo = { pos: [...this.rec.start.p] as V, moves: m, i: 0 }; this.rec = { on: false, start: null, moves: [] }; } return; }
    if (!this.rec.on) { this.rec = { on: true, start: { p: [...this.p], d: [...this.d] }, moves: [] }; this.echo = null; this.es.setVisible(false); bt.bark('开始录了——走吧。'); bt.AU.sfx('shield'); }
    else { const m = this.rec.moves.slice(); this.p = this.rec.start.p; this.d = this.rec.start.d; this.echo = { pos: [...this.rec.start.p] as V, moves: m, i: 0 }; this.rec.on = false; this.es.setVisible(true); this.cameras.main.flash(250, 160, 220, 255); bt.AU.sfx('toll', .6); bt.bark('时间倒回去了。过去的你会把刚才那 ' + m.length + ' 步再走一遍。'); this.place(false); }
  }
  // ---------- hint: solve the layer from where the player is now (breadth-first over the real move rules) ----------
  snap() { return { gl: this.gl.slice(), gr: this.gr.slice(), p: [...this.p] as V, d: [...this.d] as V, ctrl: this.ctrl, echo: this.echo ? { ...this.echo, pos: [...this.echo.pos] as V, moves: this.echo.moves.slice() } : null, rec: { ...this.rec, moves: this.rec.moves.slice() }, latched: this.latched, moves: this.moves }; }
  restore(o: any) { this.gl = o.gl.slice(); this.gr = o.gr.slice(); this.p = [...o.p] as V; this.d = [...o.d] as V; this.ctrl = o.ctrl; this.echo = o.echo ? { ...o.echo, pos: [...o.echo.pos], moves: o.echo.moves.slice() } : null; this.rec = { ...o.rec, moves: o.rec.moves.slice() }; this.latched = o.latched; this.moves = o.moves; }
  solve(): string[] | null {
    const r = this.L.rule, acts = ['up', 'down', 'left', 'right'].concat(r === 'switch' || r === 'elem' ? ['swap'] : []).concat(r === 'echo' ? ['rec'] : []);
    const gL = this.find(this.L.L, 'G'), gR = this.find(this.L.R, 'G'); const start = this.snap();
    const key = () => (r === 'elem' ? this.gl.join('') + this.gr.join('') : '') + this.p + '|' + this.d + '|' + this.ctrl + '|' + (this.echo ? this.echo.pos + ':' + this.echo.moves.slice(this.echo.i).join('') : '') + '|' + (this.rec.on ? this.rec.start.p + '>' + this.rec.moves.join('') : '') + '|' + this.latched;
    const seen = new Set([key()]); let frontier: [any, string[]][] = [[start, []]]; let found: string[] | null = null; let n = 0;
    while (frontier.length && !found && n < 120000) { const next: [any, string[]][] = [];
      for (const [st, path] of frontier) { for (const a of acts) { this.restore(st);
          if (a === 'swap') this.ctrl = 1 - this.ctrl; else if (a === 'rec') { if (this.rec.on && !this.rec.moves.length) continue; this.toggleRecord(true); } else this.act(a, true);
          if (r === 'echo' && this.rec.on && this.rec.moves.length > 14) continue;
          const k = key(); if (seen.has(k)) continue; seen.add(k); n++;
          if (this.at(this.p, gL) && this.at(this.d, gR)) { found = path.concat(a); break; }
          next.push([this.snap(), path.concat(a)]); }
        if (found) break; }
      frontier = next; }
    this.restore(start); return found;
  }
  // live hint: once H is pressed, the remaining moves stay on screen and are recomputed after every move you make
  hintOn = false; hintSeq: string[] = []; hintBudget = 0; hintT!: Phaser.GameObjects.Text; guideT!: Phaser.GameObjects.Text;
  guide() { if (!this.guideT) return; if (this.busy || this.hintOn) { this.guideT.setText(''); return; }
    const RULE: Record<string, string> = { sync: '你和 Dream 一起动：你往哪走，她也往哪走。两个人都站到圆圈上就过关。', switch: '按空格切换你在操作谁，另一个人站着不动。两个人都站到圆圈上就过关。', elem: '按空格切换操作谁。你踩到冰机关，Dream 那边的水会冻成路；Dream 的火会烧掉你这边的冰墙。' };
    if (this.L.rule !== 'echo') { this.guideT.setText(RULE[this.L.rule] || ''); return; }
    const both = '（这一层你和 Dream 一起动：你往哪走，她也往哪走）\n';
    const t = both + (this.latched ? '第 4 步：门开了！两个人都走到圆圈终点。' : this.echo ? '第 3 步：「过去的你」会重走刚才的路，停在那块机关上。现在你去另一块橙色机关，同时让 Dream 也站上她那边的机关——三块一起踩住，门就开了。' : this.rec.on ? '第 2 步：正在录制……走到左边任意一块橙色机关上，站上去以后再按 E，时间会倒回。' : '第 1 步：左边有两块橙色机关，你一个人踩不全。按 E 开始录制你的动作。');
    this.guideT.setText(t); }
  helpStep() { if (this.busy || BT().UI.active()) return; const seq = this.L.rule === 'echo' ? this.solveEchoFrom() : this.solve(), a = seq && seq[0]; if (a === 'swap') { this.ctrl = 1 - this.ctrl; this.place(false); } else if (a === 'rec') this.toggleRecord(); else if (a && a !== 'reset') this.act(a); else this.undo(); }
  hintNow() { if (this.busy) return null; this.hintOn = true; this.hintBudget += 3; this.recalcHint(); return this.hintSeq.length ? '接下来的 3 步显示在屏幕下方（按你现在的位置算的）。走完还想看，再按 H。' : '从这里没有算出走法，按 R 重来这一层再试。'; }
  recalcHint() { this.hintSeq = (this.L.rule === 'echo' ? this.solveEchoFrom() : this.solve()) || []; this.showHint(); }
  stepHint(a: string) { if (!this.hintOn) return; if (this.hintSeq[0] === a) { this.hintSeq.shift(); this.hintBudget--; if (this.hintBudget <= 0) { this.hintOn = false; this.hintBudget = 0; if (this.hintT) this.hintT.setText('提示的几步走完了。还想看接下来几步就再按 H。'); return; } this.showHint(); } else this.recalcHint(); }
  showHint() { if (!this.hintT) return; if (!this.hintOn) { this.hintT.setText(''); return; }
    const NAME: Record<string, string> = { up: '上', down: '下', left: '左', right: '右', swap: '空格', rec: 'E', reset: 'R' }; const seq = this.hintSeq;
    if (!seq.length) { const won = this.at(this.p, this.find(this.L.L, 'G')) && this.at(this.d, this.find(this.L.R, 'G')); if (won) { this.hintOn = false; this.hintT.setText(''); } else this.hintT.setText('提示：从这里走不通——按 R 重来这一层'); return; }
    const shown = seq.slice(0, Math.max(1, this.hintBudget)); const out: string[] = []; for (let i = 0; i < shown.length && out.length < 9;) { let j = i; while (j < shown.length && shown[j] === shown[i]) j++; out.push(NAME[shown[i]] + (j - i > 1 ? '×' + (j - i) : '')); i = j; }
    this.hintT.setText('提示 · 下一步：【' + out[0] + '】' + (out.length > 1 ? '  然后 ' + out.slice(1).join(' ') : '') + '（离终点还有 ' + seq.length + ' 步）'); }
  // echo layer: record a walk to one plate, rewind, then walk to the other plate while the echo stands on the first
  solveEchoFrom(): string[] | null {
    const start = this.snap(); const X = this.all(this.L.L, 'x'), gL = this.find(this.L.L, 'G'), gR = this.find(this.L.R, 'G');
    const bfs = (from: any, key: () => string, done: () => boolean, cap = 40000): string[] | null => { this.restore(from); if (done()) return []; const seen = new Set([key()]); let fr: [any, string[]][] = [[from, []]]; let n = 0;
      while (fr.length && n < cap) { const nx: [any, string[]][] = []; for (const [st, path] of fr) for (const a of ['up', 'down', 'left', 'right']) { this.restore(st); this.act(a, true); const k = key(); if (seen.has(k)) continue; seen.add(k); n++; if (done()) return path.concat(a); nx.push([this.snap(), path.concat(a)]); } fr = nx; } return null; };
    const toGoal = (from: any) => bfs(from, () => this.p + '|' + this.d, () => this.at(this.p, gL) && this.at(this.d, gR));
    const fromEcho = (from: any) => { const B = bfs(from, () => this.p + '|' + this.d + '|' + Math.min(this.echo ? this.echo.i : 0, 99) + '|' + this.latched, () => this.latched); if (!B) return null; this.restore(from); for (const m of B) this.act(m, true); const C = toGoal(this.snap()); return C ? [...B, ...C] : null; };
    const fromRec = (from: any) => { let best: string[] | null = null; for (const x1 of X) { const A = bfs(from, () => this.p + '|' + this.d, () => this.at(this.p, x1)); if (!A) continue; this.restore(from); for (const m of A) this.act(m, true); if (!this.rec.moves.length) continue; this.toggleRecord(true); const rest = fromEcho(this.snap()); if (rest) { const sol = [...A, 'rec', ...rest]; if (!best || sol.length < best.length) best = sol; } } return best; };
    let sol: string[] | null = null;
    if (this.latched) sol = toGoal(start);
    else if (this.echo) sol = fromEcho(start);
    else if (this.rec.on) sol = fromRec(start);
    else { this.restore(start); this.toggleRecord(true); const r = fromRec(this.snap()); sol = r ? ['rec', ...r] : null; }
    if (!sol) { this.restore(start); this.load2(); const full = this.solveEcho(); sol = full ? ['reset', ...full] : null; }
    this.restore(start); return sol;
  }
  solveEcho(): string[] | null {
    const start = this.snap(); this.load2(); const s0 = this.snap(); const X = this.all(this.L.L, 'x'), gL = this.find(this.L.L, 'G'), gR = this.find(this.L.R, 'G');
    const bfs = (from: any, key: () => string, done: () => boolean, cap = 40000): string[] | null => { this.restore(from); const seen = new Set([key()]); let fr: [any, string[]][] = [[from, []]]; let n = 0;
      while (fr.length && n < cap) { const nx: [any, string[]][] = []; for (const [st, path] of fr) for (const a of ['up', 'down', 'left', 'right']) { this.restore(st); this.act(a, true); const k = key(); if (seen.has(k)) continue; seen.add(k); n++; if (done()) return path.concat(a); nx.push([this.snap(), path.concat(a)]); } fr = nx; } return null; };
    let best: string[] | null = null;
    for (const x1 of X) { this.restore(s0); this.toggleRecord(true); const rec0 = this.snap();
      const A = bfs(rec0, () => this.p + '|' + this.d, () => this.at(this.p, x1)); if (!A) continue;
      this.restore(rec0); for (const m of A) this.act(m, true); this.toggleRecord(true); const ech = this.snap();
      const B = bfs(ech, () => this.p + '|' + this.d + '|' + Math.min(this.echo ? this.echo.i : 0, 99) + '|' + this.latched, () => this.latched); if (!B) continue;
      this.restore(ech); for (const m of B) this.act(m, true); const lat = this.snap();
      const C = bfs(lat, () => this.p + '|' + this.d, () => this.at(this.p, gL) && this.at(this.d, gR)); if (!C) continue;
      const sol = ['rec', ...A, 'rec', ...B, ...C]; if (!best || sol.length < best.length) best = sol; }
    this.restore(start); return best;
  }
  hintMoves() { const echo = this.L.rule === 'echo'; const sol = echo ? this.solveEcho() : this.solve(); if (echo && sol) { const NAME: Record<string, string> = { up: '↑', down: '↓', left: '←', right: '→', rec: 'E' }; const out: string[] = []; for (let i = 0; i < sol.length;) { let j = i; while (j < sol.length && sol[j] === sol[i]) j++; out.push(NAME[sol[i]] + (j - i > 1 ? ' ×' + (j - i) : '')); i = j; } return '先按 R 把这一层重来，然后这样按：' + out.join('  ') + '（第一个 E 开始录，第二个 E 时间倒回）'; }
 if (!sol) return '从这里好像走不通了——按 R 重来这一层，再按一次 H。';
    const NAME: Record<string, string> = { up: '↑', down: '↓', left: '←', right: '→', swap: '空格（切换角色）', rec: 'E（录制 / 回溯）' };
    const out: string[] = []; for (let i = 0; i < sol.length;) { let j = i; while (j < sol.length && sol[j] === sol[i]) j++; out.push(NAME[sol[i]] + (j - i > 1 ? ' ×' + (j - i) : '')); i = j; }
    return '从现在这样走就能过（共 ' + sol.length + ' 步）：' + out.join('  ');
  }
  undo() { const h = this.hist.pop(); if (!h) return; if (h.gl) { this.gl = h.gl; this.gr = h.gr; } this.p = h.p; this.d = h.d; this.ctrl = h.ctrl; this.echo = h.echo; this.rec = h.rec; this.latched = h.latched; this.es.setVisible(!!this.echo); this.moves = Math.max(0, this.moves - 1); this.place(false); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; this.draw();
    if (bt.paused() || this.busy || bt.UI.active()) return; const k = this.keys, JD = Phaser.Input.Keyboard.JustDown;
    { const T: any = this; T.layT = (T.layT || 0) + dms / 1000; if (T.layT > 100 && !T.told1) { T.told1 = true; bt.bark('卡住了？按 H，我告诉你接下来几步怎么走。'); } if (T.layT > 240 && !T.told2) { T.told2 = true; bt.bark('这层实在太绕的话，按 K 可以先跳过（评价会低一点）。'); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 移动 · <b>Z</b> 撤销 · <b>R</b> 重来 · <b>H</b> 提示 · <b>K</b> 跳过这一层'); }
      if (T.told2 && JD(k.K)) { T.layT = 0; T.told1 = T.told2 = false; bt.fail && bt.fail(); bt.AU.sfx('page', .6); bt.bark('先跳过这一层——下一层！'); if (this.lv < (LEVELS as any).length - 1) this.loadLayer(this.lv + 1); else this.finish(); return; } }
    const map: [string, any[]][] = [['up', [k.UP, k.W]], ['down', [k.DOWN, k.S]], ['left', [k.LEFT, k.A]], ['right', [k.RIGHT, k.D]]];
    for (const [dir, ks] of map) { const down = ks.some((q: any) => q.isDown) || bt.held(dir); const just = ks.some((q: any) => JD(q)) || this.edge(dir);
      if (just) { this.act(dir); this.rep = .28; this.heldDir = dir; } else if (down && this.heldDir === dir) { this.rep -= dms / 1000; if (this.rep <= 0) { this.rep = .13; this.act(dir); } } else if (!down && this.heldDir === dir) this.heldDir = ''; }
    if ((JD(k.SPACE) || this.edge('jump')) && (this.L.rule === 'switch' || this.L.rule === 'elem')) { this.ctrl = 1 - this.ctrl; bt.AU.sfx('blip', 1200); this.stepHint('swap'); }
    if (JD(k.E) || this.edge('act')) { const was = this.rec.on || !!this.echo; this.toggleRecord(); if (this.L.rule === 'echo') this.stepHint('rec'); }
    if (JD(k.Z) || this.edge('dash')) { this.undo(); if (this.hintOn) this.recalcHint(); }
    if (JD(k.R) || this.edge('throw')) { this.load2(); this.stepHint('reset'); }
  }
  load2() { this.gl = this.L.L.slice(); this.gr = this.L.R.slice(); this.p = this.find(this.gl, 'P'); this.d = this.find(this.gr, 'P'); this.moves = 0; this.hist = []; this.echo = null; this.rec = { on: false, start: null, moves: [] }; this.latched = false; this.es.setVisible(false); this.ctrl = 0; this.place(true); }
  px(side: number, v: V) { return { x: GX[side] + v[0] * T + T / 2, y: GY + v[1] * T + T / 2 }; }
  place(snap: boolean) {
    const a = this.px(0, this.p), b = this.px(1, this.d); const dur = this.L?.rule === 'slide' ? 220 : 90;
    for (const [spr, q] of [[this.ps, a], [this.ds, b]] as any) { if (snap) spr.setPosition(q.x, q.y + 30); else this.tweens.add({ targets: spr, x: q.x, y: q.y + 30, duration: dur, ease: 'Quad.easeOut' }); }
    if (this.echo) { const e = this.px(0, this.echo.pos); if (snap) this.es.setPosition(e.x, e.y + 30); else this.tweens.add({ targets: this.es, x: e.x, y: e.y + 30, duration: dur }); }
  }
  draw() {
    this.guide();
    const g = this.g; g.clear(); if (!this.L) return; const t = this.time.now / 1000;
    const kit = this.kit, kon = kit.ready; if (kon) kit.begin();
    [this.gl, this.gr].forEach((grid, side) => {
      const ox = GX[side], warm = side === 0;
      if (!kon) { g.fillStyle(warm ? 0x3a2a5a : 0x2a3a6a, 1).fillRoundedRect(ox - 16, GY - 16, 9 * T + 32, 9 * T + 32, 24);
      g.lineStyle(6, warm ? 0xffd47a : 0x9fd8ff, .9).strokeRoundedRect(ox - 16, GY - 16, 9 * T + 32, 9 * T + 32, 24); }
      grid.forEach((row, y) => [...row].forEach((c, x) => {
        const X = ox + x * T, Y = GY + y * T;
        const put = (f: string, dy = 0, d = 1 + y - .2, k = 100) => kit.put(side + '_' + x + '_' + y, f, X + T / 2, Y + T - dy, k, d);
        if (c === '#' && kon) { put(warm ? 'mwL' : 'mwR', 4); return; }
        if (c === '#') { g.fillStyle(warm ? 0x6a4a8a : 0x4a6aa8, 1).fillRoundedRect(X + 3, Y + 3, T - 6, T - 6, 14); g.fillStyle(0xffffff, .18).fillRoundedRect(X + 8, Y + 6, T - 16, 12, 6); return; }
        if (!kon) g.fillStyle((x + y) % 2 ? (warm ? 0xfff0d8 : 0xe0f0ff) : (warm ? 0xffe6c4 : 0xd0e6ff), 1).fillRect(X, Y, T, T);
        if (c === 'G') { g.fillStyle(warm ? 0xffd47a : 0x9fd8ff, .55 + .25 * Math.sin(t * 3)).fillCircle(X + T / 2, Y + T / 2, 36); g.lineStyle(4, 0xffffff, 1).strokeCircle(X + T / 2, Y + T / 2, 36); }
        if (c === 'a' || c === 'b' || c === 'x') { const on = (c === 'b' && this.at([x, y], this.p)) || (c === 'a' && this.at([x, y], this.d)) || (c === 'x' && ((side === 0 && (this.at([x, y], this.p) || (this.echo && this.at([x, y], this.echo.pos)))) || (side === 1 && this.at([x, y], this.d)))); if (kon) put(on ? 'mplate1' : 'mplate0', 0, .2); else g.fillStyle(on ? 0x5affa0 : 0xff8a5a, 1).fillRoundedRect(X + 18, Y + 18, T - 36, T - 36, 10); g.lineStyle(3, 0x3a2a3a, .5).strokeRoundedRect(X + 18, Y + 18, T - 36, T - 36, 10); }
        if (c === 'A' || c === 'B' || c === 'D') { const open = this.doorOpen(c === 'B' ? 'R' : c === 'A' ? 'L' : (side ? 'R' : 'L')); if (!open && kon) put('mdoor', 6); else if (!open) { g.fillStyle(0x9fe0ff, .9).fillRoundedRect(X + 6, Y + 6, T - 12, T - 12, 8); g.lineStyle(3, 0xffffff, .8); for (let i = 0; i < 3; i++) g.lineBetween(X + 20 + i * 25, Y + 10, X + 10 + i * 25, Y + T - 10); } else { g.lineStyle(3, 0x9fe0ff, .5).strokeRoundedRect(X + 6, Y + 6, T - 12, T - 12, 8); } }
        if (c === 'F' && kon) put('tice', 6, 1 + y - .2, 102); else if (c === 'F') { g.fillStyle(0xbfe8ff, .95).fillRoundedRect(X + 6, Y + 6, T - 12, T - 12, 12); g.fillStyle(0xffffff, .7).fillTriangle(X + 20, Y + 20, X + 50, Y + 20, X + 20, Y + 60); }
        if (c === 'f') { g.fillStyle(0xbfe8ff, .25).fillCircle(X + T / 2, Y + T / 2, 30); }
        if (c === 'W') { if (kon) put('mwater', 0, .1); else g.fillStyle(0x3a7ad8, .9).fillRect(X, Y, T, T); g.lineStyle(3, 0x9fd8ff, .8); for (let i = 0; i < 3; i++) g.lineBetween(X + 10, Y + 25 + i * 25 + Math.sin(t * 3 + i) * 4, X + T - 10, Y + 25 + i * 25 + Math.sin(t * 3 + i + 1) * 4); }
        if (c === 'i' && kon) put('mice', 0, .1); else if (c === 'i') { g.fillStyle(0xd8f0ff, 1).fillRect(X, Y, T, T); g.lineStyle(2, 0xffffff, .9).lineBetween(X + 15, Y + 20, X + 60, Y + 70); }
        if (c === 'c' && kon) put('mcrys', 14); else if (c === 'c') { g.fillStyle(0x9fd8ff, .9).fillTriangle(X + T / 2, Y + 14, X + 22, Y + T / 2, X + T - 22, Y + T / 2).fillTriangle(X + T / 2, Y + T - 14, X + 22, Y + T / 2, X + T - 22, Y + T / 2); }
        if (c === 'h') { if (kon) { put('mbraz', 14); kit.glow('hf' + x + '_' + y, X + T / 2, Y + 40, 120, 120, 0xff8a3a, .5 + .15 * Math.sin(t * 9), 1 + y); } else g.fillStyle(0x6a3a2a, 1).fillRoundedRect(X + 22, Y + 56, T - 44, 26, 8); g.fillStyle(0xff9a4a, .9).fillTriangle(X + 30, Y + 58, X + T - 30, Y + 58, X + T / 2, Y + 18 + Math.sin(t * 9) * 5); }
        if (c === 'O') { for (let i = 0; i < 4; i++) { g.lineStyle(5, 0xc08aff, .9 - i * .2).strokeCircle(X + T / 2, Y + T / 2, 12 + i * 9 + Math.sin(t * 4 + i) * 3); } }
        if (c === 'P') { }
      }));
    });
    if (kon) { kit.end(); this.ps.setDepth(1 + (this.ps.y - GY) / T - .35); this.ds.setDepth(1 + (this.ds.y - GY) / T - .35); this.es.setDepth(1 + (this.es.y - GY) / T - .36); }
    // which one is controlled
    if (this.L.rule === 'switch' || this.L.rule === 'elem') { const q = this.ctrl === 0 ? this.px(0, this.p) : this.px(1, this.d); g.lineStyle(5, 0xffffff, .9).strokeCircle(q.x, q.y + 10, 46 + Math.sin(t * 6) * 4); }
    if (this.rec.on) { g.fillStyle(0xff3a4a, .6 + .4 * Math.sin(t * 8)).fillCircle(GX[0] + 30, GY - 60, 14); }
    const ruleName = ({ elem: '冰与火（空格切换 · 当前：' + (this.ctrl ? 'Dream · 火' : '你 · 冰') + '）', sync: '同步', mirror: '镜像（左右相反）', switch: '交替（空格切换 · 当前：' + (this.ctrl ? 'Dream' : '你') + '）', slide: '无摩擦滑行', echo: this.rec.on ? '回声 · 录制中 ' + this.rec.moves.length + ' 步（再按 E 倒回）' : this.echo ? '回声 · 过去的你：第 ' + this.echo.i + '/' + this.echo.moves.length + ' 步' : '回声（按 E 开始录制）' } as any)[this.L.rule];
    this.hud.setText(this.L.name + '   ·   ' + ruleName + '   ·   ' + this.moves + ' 步');
  }
}
