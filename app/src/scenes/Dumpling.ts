// 冬至 · 饺子 · the quiet stop between the festival's games and its fireworks: a short telling of the winter solstice, then the two of you
// fold a few dumplings, boil them the old way (cold water three times) and eat. Nothing is timed and nothing can go wrong.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { pics } from '../art/kit';
import { makeTownTextures } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CX = 960, TY = 470; // TY: the middle of the work surface
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#2a120c', strokeThickness: 5, align: 'center', ...x });
const FILL: { n: string; c: number[]; say: string; bits?: 'leaf' | 'ring' }[] = [
  { n: '荠菜猪肉', c: [0x4f8a42, 0xe8b0a0, 0x7fb05a], bits: 'leaf', say: '荠菜猪肉！我最喜欢的。大冬天的，咬一口就是春天。' },
  { n: '猪肉大葱', c: [0xe8a898, 0xf0c0b0, 0xd8907e], bits: 'ring', say: '猪肉大葱！和荠菜的并列第一。一咬一口汤汁，小心烫。' },
  { n: '白菜猪肉', c: [0xf0d8b8, 0xb8d890, 0xe8b0a0], say: '白菜猪肉。清清甜甜的，冬天的白菜最好吃。' },
  { n: '韭菜鸡蛋', c: [0xffd860, 0x4a9a3a, 0xffe890], say: '韭菜鸡蛋，好香！说好了，吃完谁也别嫌弃谁。' },
  { n: '番茄鸡蛋', c: [0xf0604a, 0xffd860, 0xff8a6a], say: '番茄鸡蛋也能包饺子？……能。我投一票。' },
];
const NF = FILL.length, GAP = 272, X0 = CX - GAP * (NF - 1) / 2; // the row of plates
type Dump = { p: number[]; mine: boolean; coin?: boolean }; // p: where along the edge each pleat was pinched, 0–1
export class Dumpling extends Phaser.Scene {
  constructor() { super('Dumpling'); }
  from = ''; mode: 'story' | 'fill' | 'fold' | 'boil' | 'eat' = 'story'; page = 0; t = 0; k = 0; sel = 0; fill = 0; pleats: number[] = []; fold = 1; tray: Dump[] = []; pot = 0; pours = 0; boiling = false; splash = 0; left = 0; coin = 0; finished = false; warm = 0;
  g!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; title!: Phaser.GameObjects.Text; tags: Phaser.GameObjects.Text[] = []; keys: any; go: ((x: number, y: number) => void) | null = null; born = 0;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; makeTownTextures(this);
    const bg = this.add.graphics(); bg.fillGradientStyle(0x141a3e, 0x141a3e, 0x4a2430, 0x4a2430, 1).fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) bg.fillStyle(0xffffff, .15 + Math.random() * .4).fillCircle(Math.random() * W, Math.random() * 420, 1 + Math.random() * 2);
    bg.fillStyle(0x8a1f24, 1).fillRect(0, 0, W, 54); for (let i = 0; i < 24; i++) bg.fillStyle(i % 2 ? 0xb82a2e : 0xf0c070, 1).fillTriangle(i * 80, 54, i * 80 + 80, 54, i * 80 + 40, 100); // the stall's awning
    for (const x of [230, 1690]) { this.add.image(x, 215, 'kGlow').setTint(0xff8a4a).setBlendMode(Phaser.BlendModes.ADD).setScale(2.6).setAlpha(.5); bg.lineStyle(4, 0xf0c070, 1).lineBetween(x, 54, x, 160); bg.fillStyle(0xd0342a, 1).fillEllipse(x, 215, 128, 110); bg.fillStyle(0xff7a4a, .5).fillEllipse(x, 215, 62, 104); bg.fillStyle(0xf0c070, 1).fillRect(x - 32, 156, 64, 12).fillRect(x - 32, 262, 64, 12); bg.lineStyle(4, 0xd0342a, 1); for (const d of [-12, 0, 12]) bg.lineBetween(x + d, 274, x + d, 320); }
    bg.fillStyle(0x7a4a30, 1).fillRect(0, 700, W, 380); bg.fillStyle(0x9a6442, 1).fillRect(0, 700, W, 16); for (let i = 0; i < 6; i++) bg.fillStyle(0x6a3e28, .6).fillRect(0, 760 + i * 58, W, 3);
    const me = bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'; const two = [this.add.image(210, 850, me).setOrigin(.5, 1).setScale(1.9), this.add.image(1710, 850, 'tDream').setOrigin(.5, 1).setScale(1.9).setFlipX(true)]; two.forEach(q => alive(q, { hop: true, walk: false }));
    // the rendered stall: the two of them stand behind the counter
    pics(this, ['dump'], full => { full('dump', .1); two.forEach(p => p.setDepth(.2).setScale(2.3).setY(850)); const h = this.textures.get('dump').getSourceImage().height, y = Math.round(h * .636); full('dump', .3).setCrop(0, y, 9999, h - y); });
    this.g = this.add.graphics().setDepth(2);
    this.title = this.add.text(CX, 118, '', F(44, '#ffe7b0')).setOrigin(.5, 0).setDepth(5);
    this.cap = this.add.text(CX, 838, '', F(34, '#fff4dc', { lineSpacing: 8, strokeThickness: 0, backgroundColor: '#2a120cd8', padding: { x: 28, y: 14 }, wordWrap: { width: 1240, useAdvancedWrap: true } })).setOrigin(.5, 0).setDepth(7);
    this.hint = this.add.text(CX, 1030, '', F(26, '#ffe7b0', { fontFamily: '"Fredoka","Kuaile",sans-serif' })).setOrigin(.5).setDepth(7);
    this.tags = FILL.map((_, i) => this.add.text(X0 + i * GAP, TY + 112, '', F((window as any).__EN ? 25 : 30, '#fff4dc', { wordWrap: { width: GAP - 40 } })).setOrigin(.5).setDepth(5));
    this.keys = this.input.keyboard!.addKeys('LEFT,RIGHT,A,D,SPACE,ENTER', false);
    this.input.on('pointerdown', (p: any) => this.press(p.x, p.y));
    bt.AU.play('ending', 2); this.run();
  }
  // Space or a tap. x is -1 for a key.
  press(x = -1, y = -1) { const bt = BT(); if (this.finished || (bt.paused && bt.paused()) || this.time.now - this.born < 260) return; const f = this.go; if (f) { this.born = this.time.now; f(x, y); } }
  tap() { return new Promise<void>(r => { this.go = () => { this.go = null; r(); }; }); }
  hold(s: number) { return new Promise<void>(r => this.time.delayedCall(s * 1000, () => r())); }
  keysFor(label: string, legend: string) { const bt = BT(); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: [label, 'Space'] }); bt.keyLegend && bt.keyLegend(legend); }
  async lines(L: string[]) { this.keysFor('继续', '<b>空格</b> / 点击 继续'); this.hint.setText('空格 / 点一下 · 继续'); for (const l of L) { this.cap.setText(l); BT().AU.sfx('blip', 520); await this.tap(); } this.hint.setText(''); }
  async run() {
    // --- the solstice ---
    this.title.setText('冬至');
    await this.lines(['老板：先擦手。包饺子之前，我给你们讲讲冬至。']);
    this.page = 1; await this.lines(['老板：冬至是一年里夜最长的一天。古人盯着影子看，大约三千年前就把这一天量出来了。', '老板：从第二天起，白天就一点一点变长。所以老话说「冬至一阳生」——最黑的时候，光已经在往回走了。']);
    this.page = 2; await this.lines(['老板：传说东汉有位医生叫张仲景。那年冬天，他看见穷人的耳朵都冻坏了。', '老板：他把羊肉和驱寒的药材包进面皮，捏成耳朵的样子，煮给大家吃。这就是饺子。', 'Dream：难怪饺子长得像耳朵！']);
    this.page = 3; await this.lines(['老板：很多北方人家冬至会吃饺子，南方不少地方吃汤圆，也有好多人家这天就照常吃饭。怎么过都行，有人陪着就好。', '老板：今晚你们就跟我坐这张桌子。来，面皮拿着。']);
    this.page = 0;
    // --- three of yours, three of hers ---
    this.title.setText('包饺子');
    for (let i = 0; i < 3; i++) { await this.pick(i); await this.pinch(i); }
    // --- boil ---
    await this.boil();
    await this.eat();
    this.finish();
  }
  async pick(i: number) {
    this.mode = 'fill'; this.pleats = []; this.fold = 1; this.cap.setText(i ? ['', '再来一个。这次包什么馅？', '最后一个了。包什么馅？'][i] : '先选馅。放心，没有香菜。'); this.hint.setText('← → 选 · 空格 / 点一下 决定');
    this.keysFor('就这个', '<b>←→</b> 选馅 · <b>空格</b> / 点击 决定'); this.tags.forEach((t, j) => t.setText(FILL[j].n));
    await new Promise<void>(r => { this.go = (x, y) => { if (x >= 0) { const j = Math.floor((x - X0) / GAP + .5); if (j < 0 || j >= NF || y < TY - 170 || y > TY + 190) { if (!BT().coarse || y < 700) return; } else this.sel = j; } this.go = null; r(); }; });
    this.fill = this.sel; this.tags.forEach(t => t.setText('')); BT().AU.sfx('pickup', .5); this.mode = 'fold'; this.cap.setText('Dream：' + FILL[this.fill].say); this.hint.setText('');
    await this.hold(1.5);
    if (i === 1) { this.coin = 1; BT().AU.sfx('ding', .6); await this.lines(['老板递过来一枚洗干净的硬币：「包一个进去。谁吃到，来年谁有好运。」', 'Dream：包好以后不许做记号哦。']); this.coin = 0; }
  }
  // the finger glides along the open edge; every tap pinches a pleat where it is. Five close the dumpling, wherever they are.
  async pinch(i: number) {
    const bt = BT(); this.keysFor('捏', '<b>空格</b> / 点击 捏一个褶'); this.cap.setText('把面皮对折，沿着边捏 5 个褶。'); this.tweens.add({ targets: this, fold: -1, duration: 900, ease: 'Sine.easeInOut' }); await this.hold(1);
    this.k = 0; await new Promise<void>(r => { this.go = () => { let p = this.finger(); for (const q of [0, .07, -.07, .14, -.14, .21, -.21]) { const c = Phaser.Math.Clamp(p + q, .04, .96); if (!this.pleats.some(o => Math.abs(o - c) < .06)) { p = c; break; } } this.pleats.push(p); bt.AU.sfx('bubble', this.pleats.length * 2); if (this.pleats.length >= 5) { this.go = null; r(); } }; });
    this.hint.setText(''); const s = [...this.pleats].sort((a, b) => a - b), gaps = s.slice(1).map((v, j) => v - s[j]), sd = Math.max(...gaps) - Math.min(...gaps); const fine = sd < .13 && s[4] - s[0] > .5;
    bt.AU.sfx('sparkle', .6); await this.hold(.4);
    const say = fine ? ['这个好看！褶子匀匀的，像店里卖的。', '……你是不是偷偷练过？', '完美。这个归我。'][i] : ['有点歪。歪得挺可爱的。', '这个……像一只在听歌的耳朵。', '抽象派。没露馅就是好饺子。'][i];
    this.cap.setText('Dream：' + say); this.tray.push({ p: [...this.pleats], mine: true, coin: i === 1 }, { p: [.14, .32, .5, .68, .86], mine: false }); this.mode = 'story'; this.pleats = [];
    this.keysFor('继续', '<b>空格</b> / 点击 继续'); this.hint.setText('空格 / 点一下 · 继续'); await this.tap();
  }
  amb = -1; // pot level the boiling sound was last set to; -1 when it is off
  finger() { return .5 - .46 * Math.cos(this.k * 1.5); }
  async boil() {
    const bt = BT(); this.mode = 'boil'; this.title.setText('煮饺子'); this.pot = 0; this.pours = 0; bt.AU.sfx('sizzle'); const was = bt.AU._amb; this.amb = 0; bt.AU.amb && bt.AU.amb('boil', .03); this.events.once('shutdown', () => { if (bt.AU.amb && bt.AU._amb === 'boil') bt.AU.amb(null); });
    await this.lines(['老板：水滚了就点一次凉水。滚三次，点三次，皮才不破，馅才熟。']);
    for (let i = 0; i < 3; i++) { this.boiling = true; this.cap.setText(['等水滚起来……', '再等它滚起来……', '最后一次……'][i]); await new Promise<void>(r => { const ev = this.time.addEvent({ delay: 60, loop: true, callback: () => { if (this.pot >= 1) { ev.remove(); r(); } } }); });
      this.keysFor('点凉水', '<b>空格</b> / 点击 点一次凉水'); this.cap.setText('水滚了！'); this.hint.setText('空格 / 点一下 · 点一次凉水'); await this.tap(); this.pours++; this.splash = 1; this.boiling = false; bt.AU.sfx('serve', .8); this.hint.setText(''); this.cap.setText(['第一次。', '第二次。', '第三次。你看，它们都浮起来了。'][i]); this.tweens.add({ targets: this, pot: .1, duration: 500 }); await this.hold(1.1); }
    this.amb = -1; bt.AU.amb && bt.AU.amb(was || null, .2); bt.AU.sfx('ding', .8); await this.hold(.6);
  }
  async eat() {
    const bt = BT(); this.mode = 'eat'; this.title.setText('趁热吃'); this.left = 6; bt.AU.sfx('serve', 1);
    const bite = async (L: string[]) => { this.left--; bt.AU.sfx('pop', .5); await this.lines(L); };
    await this.lines(['Dream：……好烫。等一下，先让我闻一会儿。']);
    await bite(['Dream：好吃！自己包的就是不一样。']);
    await bite(['Dream：冬至那天我在 lab 啃三明治，啃完才想起来那天是冬至。', 'Dream：今天这一碗，比三明治强一百倍。']);
    this.left--; this.coin = 1; bt.AU.sfx('ding', 1); this.warm = 1; await this.lines(['咯。你咬到了一个硬硬的东西。', 'Dream：硬币！是你吃到的！来年的好运都归你了。', '你：分你一半。', 'Dream：……硬币怎么分啊。那就一起用。']); this.coin = 0;
    await bite(['Dream：以前觉得，饺子就是一种吃的。', 'Dream：出来以后才知道，有人给你留一口热的，是多大的事。']);
    await bite(['Dream：国内已经是早上了。同一个太阳，先照过那边，再照到我们这儿。', '她给碗拍了张照片，发了条朋友圈：「在曼城，自己包的。」']);
    await bite(['老板：明年冬天，不管你们在哪儿，记得吃口热的。', '老板：忘了也没事，来我这儿，锅一直热着。']);
  }
  helpStep() { if (this.mode === 'fold' && this.go && this.fold > -1 && !this.coin) return; this.press(); }
  finish() { if (this.finished) return; this.finished = true; const bt = BT(); bt.touchKeys && bt.touchKeys(null); (window as any).__noClock = false; bt.addFood && bt.addFood('饺子'); if (this.from) { this.game.events.emit('overlay-done', { played: true }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const bt = BT(); if (this.finished || (bt.paused && bt.paused())) return; const dt = Math.min(dms / 1000, .05), K = this.keys, JD = Phaser.Input.Keyboard.JustDown; this.t += dt; this.k += dt; this.splash = Math.max(0, this.splash - dt * 1.6);
    if (JD(K.SPACE) || JD(K.ENTER)) this.press();
    if (this.mode === 'fill') { const d = (JD(K.RIGHT) || JD(K.D) ? 1 : 0) - (JD(K.LEFT) || JD(K.A) ? 1 : 0); if (d) { this.sel = (this.sel + d + NF) % NF; bt.AU.sfx('blip', 700 + this.sel * 80); } }
    if (this.boiling) this.pot = Math.min(1, this.pot + dt / 2.2);
    if (this.amb >= 0 && Math.abs(this.pot - this.amb) > .08 && bt.AU.amb) { this.amb = this.pot; bt.AU.amb('boil', .03 + .4 * this.pot * this.pot); } // louder as it comes to the boil, hushed by each splash of cold water
    if (this.mode === 'fold' && this.go && this.fold <= -1) this.hint.setText('空格 / 点一下 · 捏一个褶（' + this.pleats.length + ' / 5）');
    this.paint();
  }
  // ---- drawing ----
  dumpling(x: number, y: number, s: number, p: number[], g = this.g) {
    const rim = (u: number) => { const a = Math.PI * (1 - u); let r = 1; for (const q of p) r -= .1 * Math.exp(-Math.pow((u - q) / .035, 2)); return { x: x + Math.cos(a) * s * (1.02 - (1 - r) * .3), y: y - Math.sin(a) * s * .74 * r }; };
    const P: { x: number; y: number }[] = []; for (let i = 0; i <= 60; i++) P.push(rim(i / 60)); for (let i = 1; i < 30; i++) { const a = Math.PI * i / 30; P.push({ x: x + Math.cos(a) * s, y: y + Math.sin(a) * s * .3 }); }
    g.fillStyle(0x000000, .22).fillEllipse(x, y + s * .27, s * 2.1, s * .3); g.fillStyle(0xfff3dc, 1).fillPoints(P as any, true, true); g.fillStyle(0xeed7b0, .75).fillEllipse(x, y + s * .1, s * 1.7, s * .34); g.fillStyle(0xfff9ec, .9).fillEllipse(x - s * .1, y - s * .16, s * 1.15, s * .46);
    g.lineStyle(Math.max(1.5, s * .022), 0xc9a878, .9).strokePoints(P as any, true, true); g.lineStyle(Math.max(1.5, s * .03), 0xd2b184, .95); for (const q of p) { const a = rim(q), dx = x - a.x, dy = y - s * .1 - a.y; g.lineBetween(a.x, a.y, a.x + dx * .3, a.y + dy * .34); }
  }
  coinAt(x: number, y: number, r: number) { const g = this.g; g.fillStyle(0xffd47a, .25 + .1 * Math.sin(this.t * 5)).fillCircle(x, y, r * 1.8); g.fillStyle(0xc8922a, 1).fillCircle(x, y + 3, r); g.fillStyle(0xffd86a, 1).fillCircle(x, y, r); g.lineStyle(3, 0xb8801f, 1).strokeCircle(x, y, r * .78); g.fillStyle(0xb8801f, 1).fillRect(x - r * .24, y - r * .24, r * .48, r * .48); }
  steam(x: number, y: number, w: number, n = 6) { const g = this.g; for (let i = 0; i < n; i++) { const q = (this.t * .28 + i / n) % 1; g.fillStyle(0xffffff, .16 * Math.sin(q * Math.PI)).fillCircle(x + (i / (n - 1) - .5) * w + Math.sin(this.t * 1.3 + i * 2) * 14, y - q * 170, 20 + q * 34); } }
  paint() {
    const g = this.g; g.clear();
    if (this.page) { this.story(g); return; }
    const m = this.mode;
    if (m === 'fill') for (let j = 0; j < NF; j++) { const x = X0 + j * GAP, on = j === this.sel, y = TY - (on ? 10 + Math.sin(this.t * 4) * 3 : 0); g.fillStyle(0x2a120c, .72).fillRoundedRect(x - 125, y - 150, 250, 320, 24); g.lineStyle(on ? 7 : 3, on ? 0xffd47a : 0x9a6a4a, 1).strokeRoundedRect(x - 125, y - 150, 250, 320, 24); g.fillStyle(0xe8eef8, 1).fillEllipse(x, y + 12, 206, 114); g.fillStyle(0xb8c8e0, 1).fillEllipse(x, y + 4, 178, 88); this.heap(x, y - 6, 74, j); }
    if (m === 'fold') { const r = 215, y = TY + 80; g.fillStyle(0x000000, .2).fillEllipse(CX, y + 16, r * 2.3, 120);
      if (this.fold > -1) { const half = (up: number) => { const P: any[] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40; P.push({ x: CX + Math.cos(a) * r, y: y - Math.sin(a) * r * .74 * up }); } return P; };
        g.fillStyle(0xfff3dc, 1).fillPoints(half(1), true, true); if (this.fold > 0) { g.fillStyle(0xfff8ea, 1).fillPoints(half(-this.fold), true, true); g.lineStyle(4, 0xd9bd90, 1).strokePoints(half(1), false, false).strokePoints(half(-this.fold), false, false); this.heap(CX, y - 8, 88, this.fill); if (this.coin) this.coinAt(CX, y - 50, 26); } else { this.heap(CX, y - 8, 88, this.fill); g.fillStyle(0xfff8ea, 1).fillPoints(half(-this.fold), true, true); g.lineStyle(4, 0xd9bd90, 1).strokePoints(half(1), false, false).strokePoints(half(-this.fold), false, false); } }
      else { this.dumpling(CX, y, r, this.pleats); if (this.go) { const u = this.finger(), a = Math.PI * (1 - u), fx = CX + Math.cos(a) * r * 1.02, fy = y - Math.sin(a) * r * .74; g.fillStyle(0xffd47a, .3).fillCircle(fx, fy, 34 + Math.sin(this.t * 6) * 4); g.fillStyle(0xffd47a, .95).fillCircle(fx, fy, 13); } } }
    if (m === 'story' || m === 'fill' || m === 'fold') { if (this.tray.length) { const y = 742; g.fillStyle(0xc89a62, 1).fillRoundedRect(CX - 420, y - 26, 840, 84, 20); g.fillStyle(0xe0b67c, 1).fillRoundedRect(CX - 408, y - 26, 816, 66, 16); this.tray.forEach((d, i) => this.dumpling(CX - 325 + i * 130, y + 10, 52, d.p)); } }
    if (m === 'boil') { const y = TY + 40, lv = y - 60 - this.pot * 30; g.fillStyle(0xff8a3a, .5 + .2 * Math.sin(this.t * 9)).fillEllipse(CX, y + 215, 420, 60); this.steam(CX, y - 90, 460, 8);
      g.fillStyle(0x4a5468, 1).fillRoundedRect(CX - 330, y - 70, 660, 270, 60); g.fillStyle(0x38404f, 1).fillRoundedRect(CX - 400, y - 20, 80, 36, 14).fillRoundedRect(CX + 320, y - 20, 80, 36, 14); g.fillStyle(0x6a758c, 1).fillEllipse(CX, y - 66, 660, 150); g.fillStyle(0xdfe6e8, 1).fillEllipse(CX, lv + 4, 600, 122);
      const up = this.pours / 3; this.tray.forEach((d, i) => { const a = i / 6 * 6.28 + this.t * (.15 + this.pot * .25), x = CX + Math.cos(a) * 190, yy = lv + Math.sin(a) * 32 + 12 + (1 - up) * 10; this.dumpling(x, yy, 56 + up * 6, d.p); g.fillStyle(0xdfe6e8, .72 * (1 - up)).fillEllipse(x, yy, 134, 88); });
      for (let i = 0; i < 26; i++) { const q = (this.t * (1.2 + i % 3 * .4) + i * .37) % 1, a = i * 2.4; g.fillStyle(0xffffff, this.pot * .75 * (1 - q)).fillCircle(CX + Math.cos(a) * (60 + i * 8.4), lv + Math.sin(a) * 44, 5 + q * 15); }
      if (this.splash > 0) { const q = this.splash; g.fillStyle(0x8ad0ff, .8 * q).fillRect(CX - 9, lv - 210 + (1 - q) * 80, 18, 190); for (let i = 0; i < 8; i++) g.fillStyle(0xbfe8ff, q).fillCircle(CX + (i - 3.5) * 26 * (2 - q), lv - 30 - Math.sin(q * 3.1) * 50, 6); } }
    if (m === 'eat') { const y = TY + 70; g.fillStyle(0x000000, .22).fillEllipse(CX, y + 134, 620, 60); this.steam(CX, y - 80, 380, 6); g.fillStyle(0xe8eef8, 1).fillEllipse(CX, y + 40, 600, 220); g.fillStyle(0xc23a34, 1).fillEllipse(CX, y + 8, 600, 176); g.fillStyle(0xfafcff, 1).fillEllipse(CX, y, 588, 164); g.fillStyle(0xe2e8f0, 1).fillEllipse(CX, y + 6, 520, 130);
      const at = [[-150, -8], [0, -26], [150, -8], [-90, 32], [60, 34], [0, 6]]; for (let i = 0; i < this.left; i++) { const [dx, dy] = at[i]; this.dumpling(CX + dx, y + dy, 72, (this.tray[i] || { p: [.2, .35, .5, .65, .8] }).p); }
      g.fillStyle(0x5a2a1a, 1).fillEllipse(CX + 410, y + 60, 150, 70); g.fillStyle(0x2a120c, 1).fillEllipse(CX + 410, y + 54, 118, 48); g.lineStyle(10, 0xd8a868, 1).lineBetween(CX - 470, y + 96, CX - 330, y - 40).lineBetween(CX - 440, y + 104, CX - 296, y - 26);
      if (this.coin) this.coinAt(CX, y - 160 + Math.sin(this.t * 3) * 6, 46); }
  }
  heap(x: number, y: number, r: number, j: number) { const g = this.g, c = FILL[j].c; for (let i = 0; i < 26; i++) { const a = i * 2.39996, q = Math.sqrt(i / 26); g.fillStyle(c[i % 3], 1).fillCircle(x + Math.cos(a) * r * q, y + Math.sin(a) * r * .42 * q - (1 - q) * r * .3, r * .2); }
    const b = FILL[j].bits; if (b) for (let i = 0; i < 9; i++) { const a = i * 2.39996 + .8, q = Math.sqrt((i + .5) / 9) * .88, px = x + Math.cos(a) * r * q, py = y + Math.sin(a) * r * .42 * q - (1 - q) * r * .3;
      if (b === 'ring') { g.fillStyle(0xf6fbe6, 1).fillEllipse(px, py, r * .3, r * .22); g.lineStyle(Math.max(2, r * .045), i % 2 ? 0x8fc060 : 0xc4dc94, 1).strokeEllipse(px, py, r * .3, r * .22).strokeEllipse(px, py, r * .14, r * .1); } // sliced spring onion
      else { const c = Math.cos(a * 1.7), n = Math.sin(a * 1.7) * .6, L = r * .2; g.lineStyle(Math.max(2, r * .05), i % 2 ? 0x2f6a30 : 0xa4d078, 1).lineBetween(px - c * L, py - n * L, px + c * L, py + n * L); for (const k of [-.4, .2]) g.lineBetween(px + c * L * k, py + n * L * k, px + c * L * (k + .4) - n * L * .6, py + n * L * (k + .4) + c * L * .5); } } } // chopped shepherd's purse
  story(g: Phaser.GameObjects.Graphics) {
    const x = CX - 520, y = 200, w = 1040, h = 500; g.fillStyle(0xf6ead0, 1).fillRoundedRect(x, y, w, h, 18); g.lineStyle(5, 0xb8402e, 1).strokeRoundedRect(x + 12, y + 12, w - 24, h - 24, 12);
    if (this.page === 1) { const gy = y + 370; g.fillStyle(0xe8d4a8, 1).fillRect(x + 24, gy, w - 48, 100); g.lineStyle(4, 0x8a5a34, 1).lineBetween(x + 24, gy, x + w - 24, gy);
      // the sun's path at midsummer (faint) and at the solstice, a gnomon and its long shadow
      const arc = (rh: number, a: number) => { g.lineStyle(4, 0xb8402e, a); for (let i = 0; i < 40; i += 2) { const p = (q: number) => ({ x: CX - 380 * Math.cos(Math.PI * q), y: gy - rh * Math.sin(Math.PI * q) }); const A = p(i / 40), B = p((i + 1) / 40); g.lineBetween(A.x, A.y, B.x, B.y); } }; arc(310, .28); const low = 105 + 18 * Math.sin(this.t * .5); arc(low, .9);
      const q = .5 + .42 * Math.sin(this.t * .45), sx = CX - 380 * Math.cos(Math.PI * q), sy = gy - low * Math.sin(Math.PI * q); g.fillStyle(0xffb04a, .3).fillCircle(sx, sy, 50); g.fillStyle(0xe8603a, 1).fillCircle(sx, sy, 30);
      const L = Phaser.Math.Clamp((CX - sx) * .85, -330, 330); g.fillStyle(0x5a4028, .5).fillTriangle(CX - 10, gy + 6, CX + 10, gy + 6, CX + L, gy + 52); g.fillStyle(0x5a3a24, 1).fillRect(CX - 7, gy - 120, 14, 126); }
    if (this.page === 2) { const y0 = y + 270, s = 1 + Math.sin(this.t * 2) * .012; // an ear, and what looks like one
      g.fillStyle(0xf0b894, 1).fillEllipse(CX - 270, y0 - 20, 190, 270).fillEllipse(CX - 285, y0 + 70, 120, 120); g.lineStyle(12, 0xc8805c, 1).beginPath(); g.arc(CX - 266, y0 - 40, 66, Math.PI * .95, Math.PI * 2.35); g.strokePath(); g.beginPath(); g.arc(CX - 282, y0 + 6, 34, Math.PI * 1.1, Math.PI * 2.6); g.strokePath();
      g.fillStyle(0xb8402e, 1).fillRect(CX - 78, y0 - 22, 84, 12).fillRect(CX - 78, y0 + 8, 84, 12); this.dumpling(CX + 250, y0 + 50, 190 * s, [.14, .32, .5, .68, .86]); }
    if (this.page === 3) { const y0 = y + 280; for (const [bx, k] of [[CX - 250, 0], [CX + 250, 1]]) { g.fillStyle(0x000000, .15).fillEllipse(bx, y0 + 118, 330, 40); g.fillStyle(k ? 0x3a78b8 : 0xc23a34, 1).beginPath(); g.arc(bx, y0, 180, 0, Math.PI); g.fillPath(); g.fillRect(bx - 60, y0 + 100, 120, 26); g.fillStyle(0xfafcff, 1).fillEllipse(bx, y0, 360, 104); g.fillStyle(k ? 0xf4e6cc : 0xe8ecec, 1).fillEllipse(bx, y0 + 4, 316, 80);
        if (k) for (const [dx, dy] of [[-80, 0], [-22, -14], [40, -10], [92, 4], [-50, 22], [12, 20], [66, 26]]) { g.fillStyle(0xd8d0c0, 1).fillCircle(bx + dx, y0 + dy + 3, 29); g.fillStyle(0xfffefa, 1).fillCircle(bx + dx, y0 + dy, 28); g.fillStyle(0xffffff, 1).fillCircle(bx + dx - 8, y0 + dy - 9, 8); }
        else for (const [dx, dy] of [[-88, 6], [0, -10], [88, 6], [-42, 30], [46, 30]]) this.dumpling(bx + dx, y0 + dy, 50, [.2, .35, .5, .65, .8]); this.steam(bx, y0 - 40, 180, 5); } }
  }
}
