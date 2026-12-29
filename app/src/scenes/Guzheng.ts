// 古筝 · after the dumplings: Dream plays a short tune on the owner's guzheng, then hands the strings over to you.
// The piece goes from quiet to storm and back, with the instrument's own techniques: 刮奏 sweeps, 摇指 tremolo, 扫弦 strums (notes in guzhengTune.ts).
// Nothing is timed; a tap near the lit string counts, and any other string simply sounds.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { pics } from '../art/kit';
import { makeTownTextures } from '../townArt';
import { loadGuzheng, pluck } from '../guzhengSound';
import { WIND_AND_SNOW as TUNE, Phrase } from '../guzhengTune';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CX = 960;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#0c1020', strokeThickness: 5, align: 'center', ...x });
// All 21 strings of a guzheng in D: D E F# A B, from D2 up to D6. Index 0 is string 21 (lowest, thickest, farthest from the player),
// index 20 is string 1 (highest, thinnest, nearest). The bridges run aslant: the low strings sound long, the high ones short.
// The right hand plucks at the right, close to the fixed bridge; the A strings (sol) are the green ones: strings 3, 8, 13 and 18.
const STR = [38, 40, 42, 45, 47, 50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86], NS = STR.length, Y0 = 300, DY = 21, XL = 330, XR = 1590, PX = 1440;
const NEAR = 64; // a tap this close to the lit string counts: the strings lie close together, above all on a phone
const yOf = (i: number) => Y0 + i * DY, bridge = (i: number) => 520 + i * 36 - Math.sin(i / (NS - 1) * Math.PI) * 24, ix = (m: number) => STR.indexOf(m), green = (i: number) => STR[i] % 12 === 9;
export class Guzheng extends Phaser.Scene {
  constructor() { super('Guzheng'); }
  from = ''; t = 0; amp: number[] = []; lit = -1; cur = 14; free = false; mood = 0; moodTo = 0; finished = false; born = 0; last = -1; down = false; was = ''; onPluck: ((i: number, exact: boolean) => void) | null = null; onTap: (() => void) | null = null; onKey: (() => void) | null = null; onFull: (() => void) | null = null; onStrum: (() => void) | null = null; flakes: { x: number; y: number; r: number; s: number }[] = []; wind = 0; windTo = 0; shakeAt = 0; shaking = false; full = 0; need = 0; strumN = -1;  q: { at: number; f: () => void }[] = [];
  g!: Phaser.GameObjects.Graphics; far!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; title!: Phaser.GameObjects.Text; leave!: Phaser.GameObjects.Text; keys: any;
  farPic: Phaser.GameObjects.Image | null = null; // the landscape that comes with the tune
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; makeTownTextures(this); this.amp = STR.map(() => 0); loadGuzheng(); this.was = bt.AU.cur || ''; bt.AU.play('', 1.2); bt.AU.amb && bt.AU.amb(null); // the square goes quiet for her
    const bg = this.add.graphics(); bg.fillGradientStyle(0x0c1230, 0x0c1230, 0x2c3658, 0x2c3658, 1).fillRect(0, 0, W, H);
    this.far = this.add.graphics(); this.paintFar(); this.farPic = null; const wd = this.add.graphics().setDepth(1);
    pics(this, ['guz', 'guzfar', 'gz'], full => { full('guz', .1); this.farPic = full('guzfar', .2).setAlpha(0); this.add.image(190, 190, 'gz').setOrigin(0).setDepth(1); wd.setVisible(false); this.far.setVisible(false); });
    const me = bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'; alive(this.add.image(150, 860, me).setOrigin(.5, 1).setScale(1.9).setDepth(3), { walk: false }); alive(this.add.image(1770, 860, 'tDream').setOrigin(.5, 1).setScale(1.9).setFlipX(true).setDepth(3), { walk: false });
    this.wood(wd); this.g = this.add.graphics().setDepth(4);
    this.title = this.add.text(CX, 60, '古筝', F(46, '#ffe7b0')).setOrigin(.5, 0).setDepth(5);
    this.cap = this.add.text(CX, 838, '', F(34, '#fff4dc', { lineSpacing: 8, strokeThickness: 0, backgroundColor: '#0c1020d8', padding: { x: 28, y: 14 }, wordWrap: { width: 1240, useAdvancedWrap: true } })).setOrigin(.5, 0).setDepth(7);
    this.hint = this.add.text(CX, 1030, '', F(26, '#ffe7b0', { fontFamily: '"Fredoka","Kuaile",sans-serif' })).setOrigin(.5).setDepth(7);
    this.leave = this.add.text(1770, 120, '弹够了', F(32, '#3a1a10', { strokeThickness: 0, backgroundColor: '#ffd47a', padding: { x: 24, y: 12 } })).setOrigin(.5).setDepth(9).setVisible(false).setInteractive({ useHandCursor: true }).on('pointerdown', (_p: any, _x: any, _y: any, e: any) => { e && e.stopPropagation(); this.end(); });
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,W,S,LEFT,RIGHT,SPACE,ENTER,J', false);
    this.input.on('pointerdown', (p: any) => { this.down = true; this.last = -1; if (this.onTap) { this.tapOnce(); return; } this.touch(p.x, p.y, true); }); this.input.on('pointermove', (p: any) => { if (this.down && p.isDown) this.touch(p.x, p.y, false); }); this.input.on('pointerup', () => { this.down = false; this.last = -1; });
    this.run();
  }
  get off() { const bt = BT(); return this.finished || (bt.paused && bt.paused()); }
  tapOnce() { if (this.off || this.time.now - this.born < 260) return; const f = this.onTap; if (f) { this.born = this.time.now; this.onTap = null; f(); } }
  // a finger on the strings: a tap plucks the nearest one, a drag plucks every string it crosses
  touch(x: number, y: number, first: boolean) {
    if (this.off || this.shaking) return; // while a string trembles, holding is all that counts
    if (this.onStrum) { if (first && y > Y0 - 60 && y < yOf(NS - 1) + 60) this.onStrum(); return; }
    if (this.off || x < XL - 60 || x > XR + 60 || y < Y0 - 50 || y > yOf(NS - 1) + 50) { this.last = -1; return; }
    const i = Phaser.Math.Clamp(Math.round((y - Y0) / DY), 0, NS - 1); if (first || this.last < 0) { const near = first && this.lit >= 0 && Math.abs(y - yOf(this.lit)) < NEAR; this.hit(near ? this.lit : i); this.last = i; return; }
    while (this.last !== i) { this.last += Math.sign(i - this.last); this.hit(this.last); }
  }
  hit(i: number, v = .5, orn: any = '') { this.ring(STR[i], v, orn); this.cur = i; if (this.onPluck) this.onPluck(i, i === this.lit); }
  // a note, seen and heard
  ring(m: number, v = .5, orn: any = '') { pluck(m, v, 0, orn); const i = ix(m); if (i < 0) return; this.amp[i] = Math.max(this.amp[i], Math.min(1, v * 1.7)); }
  hold(s: number) { return new Promise<void>(r => this.after(s, r)); }
  after(s: number, f: () => void) { this.q.push({ at: this.t + s, f }); } // the scene's own clock, so that a pause also pauses the music
  keysFor(m: any, legend: string) { const bt = BT(); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, ...m }); bt.keyLegend && bt.keyLegend(legend); }
  async lines(L: string[]) { this.keysFor({ jump: ['继续', 'Space'] }, '<b>空格</b> / 点击 继续'); this.hint.setText('空格 / 点一下 · 继续'); for (const l of L) { this.cap.setText(l); BT().AU.sfx('blip', 520); await new Promise<void>(r => { this.onTap = r; }); } this.hint.setText(''); }
  // Dream plays a phrase by herself
  async play(P: Phrase, v = .5, e8 = TUNE.eighth) { let e = 0; for (const [m, d, o] of P.notes) { if (e % 6 === 0) this.bass(P.low[e / 6], v * .8, e8); this.lit = -1; this.ring(m, v, o); await this.hold(d * e8); e += d; } }
  bass(L: number, v: number, e8: number) { if (L) { this.ring(L, v); this.after(e8 * 2, () => this.ring(STR[ix(L) + 3], v * .5)); } }
  sweep(from: number, to: number, v = .3) { const n = Math.abs(to - from), s = Math.sign(to - from); for (let k = 0; k <= n; k++) this.after(k * .028, () => this.ring(STR[from + s * k], v)); return this.hold(n * .028 + .25); }
  // your turn: one lit string at a time, and Dream fills in what lies between
  async follow(P: Phrase, every: (i: number) => boolean) {
    const N = P.notes, e8 = TUNE.eighth, total = N.filter((_, i) => every(i)).length; let e = 0, at = 0;
    for (let k = 0; k < N.length; k++) { const [m, d, o] = N[k]; if (every(k)) { this.lit = ix(m); at++; this.hint.setText('空格 / 点亮着的弦 · ' + at + ' / ' + total); await new Promise<void>(r => { this.onPluck = (_i, ok) => { if (ok) { this.onPluck = null; r(); } }; }); this.lit = -1; } else this.ring(m, .4, o);
      if (e % 6 === 0) this.bass(P.low[e / 6], .36, e8); e += d; await this.hold(k + 1 < N.length && every(k) ? Math.min(.16, d * e8) : d * e8); }
    this.hint.setText('');
  }
  // 刮奏: n sweeps across the strings, by finger or with Space; every one raises the wind
  async sweeps(n: number) {
    for (let i = 0; i < n; i++) { this.hint.setText('空格 / 按住，从上往下（或从下往上）划过所有弦 · ' + (i + 1) + ' / ' + n); const seen = new Set<number>(); let key = false;
      await new Promise<void>(r => { this.onPluck = j => { seen.add(j); if (seen.size >= 11) { this.onPluck = null; r(); } }; this.onKey = () => { if (key) return; key = true; for (let k = 0; k < NS; k++) this.after(k * .026, () => { const j = i % 2 ? NS - 1 - k : k; if (this.onPluck) this.hit(j, .42); else this.ring(STR[j], .42); }); }; });
      this.onKey = null; this.windTo = .25 + .35 * (i + 1) / n; BT().AU.wind(.08 + .1 * (i + 1) / n); this.bass(TUNE.storm.low[i % TUNE.storm.low.length], .5, TUNE.eighth); await this.hold(.7); }
    this.hint.setText('');
  }
  // 摇指: keep the finger (or Space) down on the lit string and it trembles by itself
  async tremolo(m: number, s: number) { this.lit = ix(m); this.shaking = true; this.full = 0; this.need = s; this.hint.setText('按住空格 / 按住亮着的弦不放'); await new Promise<void>(r => { this.onFull = r; }); this.shaking = false; this.lit = -1; this.hint.setText(''); }
  // 扫弦: four big strums, while Dream keeps the storm running underneath
  async strums() {
    let on = true, k = 0; const run = () => { if (!on || this.finished) return; const m = TUNE.whirl[k % TUNE.whirl.length]; this.ring(m, k % 6 ? .24 : .36); k++; this.after(TUNE.fast * .62, run); }; run();
    for (let i = 0; i < TUNE.strum.length; i++) { this.strumN = i; this.hint.setText('空格 / 点一下琴弦 · 扫弦 ' + (i + 1) + ' / ' + TUNE.strum.length); await new Promise<void>(r => { this.onStrum = r; }); this.onStrum = null; TUNE.strum[i].forEach((m, j) => { this.after(j * .018, () => this.ring(m, .6)); this.after(.16 + j * .014, () => this.ring(m, .4)); }); this.cameras.main.shake(160, .003); this.windTo = 1; BT().AU.wind(.26); await this.hold(.55); }
    this.strumN = -1; this.hint.setText(''); on = false;
  }
  async run() {
    const AUw = (v: number) => BT().AU.wind(v);
    await this.lines(['老板：这是古筝，中国的传统乐器。两千多年前的战国时候就有了，因为在秦国很盛行，也叫「秦筝」。', '老板：早先弦没这么多，唐朝多是十三根，现在常见的是二十一根。每根弦下面那个小架子叫「筝码」，左右挪一挪，就能调音。', '老板：右手拨弦，左手按弦，声音能像流水，也能像刀剑。', '你：你会弹？', 'Dream：会呀。其实我最想弹的是《刀剑如梦》。……那首留着，下次弹给你听。', 'Dream：今晚这么大的雪，就弹一段《风雪》吧。先是静的，然后起风，最后又静下来。']);
    this.cap.setText('Dream 把手放在弦上，雪好像也静了一点。'); this.moodTo = .8; this.windTo = .12; this.keysFor({}, '听 Dream 弹'); await this.hold(1); await this.sweep(NS - 1, 0, .26); await this.hold(.3); await this.play(TUNE.calm); await this.hold(.6);
    await this.lines(['你：……你平时怎么不说。', 'Dream：你又没问。来，手给我，该你了。亮哪根，拨哪根，多慢都行。']);
    this.title.setText('一 · 雪落'); this.keysFor({ jump: ['拨弦', 'Space'] }, '<b>空格</b> 拨亮着的弦 · 也可以直接点弦'); this.cap.setText('亮哪根，就拨哪根。'); await this.follow(TUNE.calm, () => true); await this.hold(.5);
    this.title.setText('二 · 起风'); this.cap.setText('Dream：起风了。这个叫刮奏，手指一口气划过所有的弦。'); this.keysFor({ jump: ['刮奏', 'Space'] }, '<b>空格</b> 刮奏 · 或按住划过所有弦'); await this.sweeps(3);
    this.cap.setText('Dream：风越来越急——摇指！按住这根弦，让它一直抖。'); this.keysFor({ jump: ['摇指', 'Space'] }, '按住 <b>空格</b> 摇指 · 或按住亮着的弦'); for (const m of TUNE.shake) { await this.tremolo(m, 1.8); await this.hold(.15); }
    this.title.setText('三 · 狂风'); this.windTo = .9; AUw(.16); BT().AU.amb && BT().AU.amb('storm', .14); this.cap.setText('Dream：扫弦！重重地来，别怕弹坏！'); this.keysFor({ jump: ['扫弦', 'Space'] }, '<b>空格</b> 扫弦 · 或点琴弦'); await this.strums();
    this.windTo = 1; this.cap.setText('Dream：后面交给我！'); this.keysFor({}, '听 Dream 弹'); await this.play(TUNE.storm, .58, TUNE.fast); await this.sweep(NS - 1, 0, .45); await this.sweep(0, NS - 1, .4);
    this.title.setText('四 · 雪停'); this.windTo = .06; this.moodTo = 1; AUw(.02); BT().AU.amb && BT().AU.amb(null); this.cap.setText('……风停了。'); await this.hold(1.6);
    this.cap.setText('Dream：最后这句，我们一起。你弹亮的，我来接。'); this.keysFor({ jump: ['拨弦', 'Space'] }, '<b>空格</b> 拨亮着的弦 · 也可以直接点弦'); let e = 0; const strong = TUNE.end.notes.map(([, d]) => { const s = e % 3 === 0; e += d; return s; }); await this.follow(TUNE.end, i => strong[i]); for (const [k, m] of [47, 54, 59, 66, 71].entries()) this.after(k * .06, () => this.ring(m, .42, k === 4 ? 'shake' : '')); BT().bond && BT().bond(2); await this.hold(2);
    this.title.setText('古筝'); this.free = true; this.leave.setVisible(!BT().coarse); this.cap.setText('旁边吃饺子的客人都放下了筷子鼓掌。\nDream：想再玩一会儿也行，这几根弦随便拨都好听。'); this.hint.setText('↑ ↓ 换弦 · 空格 拨 · 点弦、划弦 · 回车 弹够了'); this.keysFor({ joy: true, jump: ['拨弦', 'Space'], act: ['弹够了', 'Enter'] }, '<b>↑↓</b> 换弦 · <b>空格</b> 拨 · <b>回车</b> 弹够了');
  }
  // guest edition's hint button: whatever the piece is waiting for
  helpStep() { if (this.off) return; if (this.onTap) this.tapOnce(); else if (this.onStrum) this.onStrum(); else if (this.shaking) { this.full = this.need; const f = this.onFull; this.onFull = null; f && f(); } else if (this.onKey) this.onKey(); else if (this.onPluck && this.lit >= 0) this.hit(this.lit); else if (this.free) this.end(); }
  end() { if (this.free && !this.off) this.finish(); }
  finish() { if (this.finished) return; this.finished = true; const bt = BT(); bt.touchKeys && bt.touchKeys(null); (window as any).__noClock = false; bt.AU.wind(0); bt.AU.amb && bt.AU.amb(this.from ? 'market' : null, .2); if (this.was) bt.AU.play(this.was, 1); if (this.from) { this.game.events.emit('overlay-done', { played: true }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    if (this.off) return; const dt = Math.min(dms / 1000, .05), K = this.keys, JD = Phaser.Input.Keyboard.JustDown; this.t += dt;
    const due = this.q.filter(o => o.at <= this.t); if (due.length) { this.q = this.q.filter(o => o.at > this.t); due.sort((a, b) => a.at - b.at).forEach(o => o.f()); }
    const sp = JD(K.SPACE) || JD(K.J), en = JD(K.ENTER);
    if (this.onTap) { if (sp || en) this.tapOnce(); }
    else if (this.free) { const d = (JD(K.DOWN) || JD(K.S) || JD(K.RIGHT) ? 1 : 0) - (JD(K.UP) || JD(K.W) || JD(K.LEFT) ? 1 : 0); if (d) this.hit(Phaser.Math.Clamp(this.cur + d, 0, NS - 1)); if (sp) this.hit(this.cur); if (en) this.end(); }
    else if (this.onStrum) { if (sp) this.onStrum(); }
    else if (this.shaking) { const p = this.input.activePointer, on = K.SPACE.isDown || K.J.isDown || (p.isDown && this.lit >= 0 && Math.abs(p.y - yOf(this.lit)) < NEAR); if (on) { this.full += dt; if (this.t >= this.shakeAt) { this.shakeAt = this.t + .085; this.ring(STR[this.lit], .3 + .22 * Math.min(1, this.full / this.need)); } if (this.full >= this.need && this.onFull) { const f = this.onFull; this.onFull = null; f(); } } }
    else if (sp && this.onKey) this.onKey();
    else if (sp && this.onPluck && this.lit >= 0) this.hit(this.lit);
    for (let i = 0; i < NS; i++) this.amp[i] *= Math.exp(-dt * 2.1); this.mood += (this.moodTo - this.mood) * Math.min(1, dt * .7); this.far.setAlpha(this.mood); this.farPic?.setAlpha(this.mood);
    this.wind += (this.windTo - this.wind) * Math.min(1, dt * 1.4); const want = Math.round(24 + this.wind * 130), w = this.wind; while (this.flakes.length < want) this.flakes.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 6, s: 2 + Math.random() * 4 }); if (this.flakes.length > want) this.flakes.length = want;
    for (const p of this.flakes) { p.r += dt * 2; p.x -= (20 + w * 1500 * (.6 + p.s * .08)) * dt + Math.sin(p.r) * .6; p.y += (46 + p.s * 8 + w * 260) * dt; if (p.y > H) { p.y = -8; p.x = Math.random() * W * 1.3; } if (p.x < -60) { p.x = W + 40; p.y = Math.random() * H; } }
    this.paint();
  }
  // ---- drawing ----
  // a moon, ink mountains and a small boat: what the music looks like. It fades in while she plays
  paintFar() { const g = this.far; g.fillStyle(0xfff0c8, .12).fillCircle(1430, 190, 150); g.fillStyle(0xfff4d8, .95).fillCircle(1430, 190, 92);
    const ridge = (y: number, h: number, c: number, a: number, k: number) => { const P: any[] = [{ x: 0, y: 720 }]; for (let x = 0; x <= W; x += 20) P.push({ x, y: y - h * (.5 + .3 * Math.sin(x * .0031 * k + k) + .2 * Math.sin(x * .0083 * k + k * 3) + .06 * Math.sin(x * .031 + k)) }); P.push({ x: W, y: 720 }); g.fillStyle(c, a).fillPoints(P, true, true); }; ridge(420, 260, 0x5a6c92, .5, 1.3); ridge(520, 230, 0x3c4c74, .7, 2.1); ridge(640, 210, 0x26345a, .85, 3.2);
    for (let i = 0; i < 7; i++) { const x = 40 + i * 34, l = 210 + (i * 67) % 150; g.lineStyle(7, 0x1a2c3c, .9).lineBetween(x, 720, x + 14, 720 - l - 160); for (let j = 1; j < 6; j++) { const yy = 720 - (l + 160) * j / 6, xx = x + 14 * j / 6; g.fillStyle(0x24404a, .9).fillTriangle(xx, yy, xx + 56, yy + 20, xx + 10, yy + 9); g.fillTriangle(xx, yy, xx - 46, yy + 26, xx - 8, yy + 9); } } // bamboo
    g.setAlpha(0); }
  wood(g: Phaser.GameObjects.Graphics) { g.fillStyle(0x0a0e1e, .55).fillRect(0, 760, W, 320); const y = Y0 - 58, h = DY * (NS - 1) + 116; g.fillStyle(0x000000, .35).fillRoundedRect(XL - 74, y + 18, XR - XL + 160, h, 40); g.fillStyle(0x4a2414, 1).fillRoundedRect(XL - 84, y, XR - XL + 168, h, 40); g.fillStyle(0xb8763e, 1).fillRoundedRect(XL - 44, y + 12, XR - XL + 88, h - 24, 18);
    for (let i = 0; i < 22; i++) { g.lineStyle(2, i % 3 ? 0xa4642e : 0xc98a50, .5); g.beginPath(); for (let x = XL - 40; x <= XR + 40; x += 40) { const yy = y + 24 + i * (h - 48) / 21 + Math.sin(x * .006 + i * .8) * 6; x === XL - 40 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.strokePath(); }
    for (const x of [XL - 6, XR + 6]) g.fillStyle(0x2e140a, 1).fillRoundedRect(x - 11, y + 22, 22, h - 44, 8); for (let i = 0; i < 6; i++) g.fillStyle(0xf0dcb0, .9).fillCircle(XR + 62, y + 80 + i * (h - 160) / 5, 5); // inlay
    for (let i = 0; i < NS; i++) { const x = bridge(i), yy = yOf(i); g.fillStyle(0x000000, .22).fillEllipse(x + 4, yy + 6, 28, 8); g.fillStyle(0xf4e6cc, 1).fillTriangle(x - 11, yy + 9, x + 11, yy + 9, x, yy - 9); g.fillStyle(0xc8a878, 1).fillTriangle(x + 2, yy + 9, x + 11, yy + 9, x, yy - 9); } }
  paint() {
    const g = this.g; g.clear();
    { const w = this.wind; for (const p of this.flakes) { const L = w * w * (40 + p.s * 14); if (L > 4) { g.lineStyle(p.s * .8, 0xffffff, .3 + w * .2).lineBetween(p.x, p.y, p.x + L, p.y - L * .2); } else g.fillStyle(0xffffff, .7).fillCircle(p.x, p.y, p.s * .8); } }
    if (this.strumN >= 0) { const q = .5 + .5 * Math.sin(this.t * 7), c = TUNE.strum[this.strumN], y = yOf(ix(c[0])) - 14, h = yOf(ix(c[c.length - 1])) + 14 - y; g.fillStyle(0xffd860, .1 + .1 * q).fillRoundedRect(PX - 110, y, 220, h, 14); g.lineStyle(5, 0xffe890, .5 + .4 * q).strokeRoundedRect(PX - 110, y, 220, h, 14); }
    if (this.shaking && this.lit >= 0) { const y = yOf(this.lit) - 52, u = Math.min(1, this.full / this.need); g.fillStyle(0x0c1020, .8).fillRoundedRect(CX - 160, y, 320, 18, 9); g.fillStyle(0xffd860, 1).fillRoundedRect(CX - 157, y + 3, Math.max(12, 314 * u), 12, 6); }
    for (let i = 0; i < NS; i++) { const y = yOf(i), b = bridge(i), a = this.amp[i], on = i === this.lit || (this.free && i === this.cur), low = 1 - i / (NS - 1), th = 1.5 + low * 3.7;
      if (on) { g.lineStyle(th + 12, 0xffd860, .32 + .14 * Math.sin(this.t * 6)).lineBetween(b, y, XR, y); }
      const col = on ? 0xfff0a0 : green(i) ? 0x4fc88a : 0xf4f0e4; g.lineStyle(th, col, .8).lineBetween(XL, y, b, y - 7);
      g.lineStyle(th, col, 1); if (a < .02) g.lineBetween(b, y - 7, XR, y); else { g.beginPath(); g.moveTo(b, y - 7); const n = 28, ph = Math.sin(this.t * (46 + i * 3)); for (let k = 1; k <= n; k++) { const u = k / n; g.lineTo(b + (XR - b) * u, y - 7 * (1 - u) + Math.sin(Math.PI * u) * ph * a * 9 + Math.sin(Math.PI * 3 * u) * a * 3); } g.strokePath(); g.fillStyle(0xfff0c0, a * .5).fillCircle(PX, y, 10 + a * 16); }
      if (on) { const x = PX, s = 1 + Math.sin(this.t * 5) * .08; g.fillStyle(0xffd860, .28).fillCircle(x, y, 36 * s); g.fillStyle(0xffe890, 1).fillCircle(x, y, 13 * s); g.lineStyle(4, 0xffffff, .9).strokeCircle(x, y, 23 * s); } }
  }
}
