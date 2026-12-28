// 车窗上的函数 · the train window has fogged up. Dream draws axes on it with a fingertip, and the two of you turn one parameter
// at a time until the curve says something: two waves in step, a six-petal snowflake, and a heart.
import Phaser from 'phaser';
import { texTexture } from '../math';
import { makeTownTextures } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CX = 960, CY = 455;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#1a2448', strokeThickness: 5, align: 'center', ...x });
type Pt = [number, number];
interface Stage { p: string; tex: string; plain: string; min: number; max: number; from: number; goal: number; tol: number; ask: string; after: string[]; }
const STAGES: Stage[] = [
  { p: 'φ', tex: 'y_1=\\sin x\\qquad y_2=\\sin(x+\\varphi)', plain: 'y₁ = sin x     y₂ = sin(x + φ)', min: -Math.PI, max: Math.PI, from: 2.5, goal: 0, tol: .13,
    ask: '两条一样的波，就差一个相位。\n转动 φ，让它们走到一起。', after: ['相位差，零。', '今晚刚开始的时候，我们也总是差半拍。'] },
  { p: 'k', tex: 'r=1+\\tfrac{1}{2}\\cos k\\theta+\\tfrac{1}{4}\\cos 3k\\theta', plain: 'r = 1 + ½cos kθ + ¼cos 3kθ', min: 1, max: 9, from: 2, goal: 6, tol: .14,
    ask: '这个是极坐标。\n外面的雪花有几个角，k 就是几。', after: ['六个角。每一片都是。', '其实没有两片雪花完全一样，可是它们都记得自己有六个角。'] },
  { p: 'k', tex: 'y=|x|^{2/3}+\\tfrac{9}{10}\\sin(kx)\\sqrt{3-x^2}', plain: 'y = |x|^(2/3) + 0.9 sin(kx) √(3 − x²)', min: 0, max: 40, from: 0, goal: 40, tol: 2.5,
    ask: '最后一个。\n先别猜，把 k 慢慢往右推。', after: ['单独看，每一项都很普通。', '加在一起，才是这个形状。'] },
];
export class Graph extends Phaser.Scene {
  constructor() { super('Graph'); }
  from = ''; st = 0; v = 0; t0 = 0; near = 0; draw01 = 0; state: 'draw' | 'play' | 'after' | 'end' = 'draw'; line = 0; g!: Phaser.GameObjects.Graphics; ax!: Phaser.GameObjects.Graphics; sl!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; val!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; form: any = null; keys: any; drag = false; finished = false; lastI = 0; glow = 0; fog!: Phaser.GameObjects.Rectangle; drips: { x: number; y: number; l: number; v: number }[] = []; sun!: Phaser.GameObjects.Image; pts: Phaser.GameObjects.Particles.ParticleEmitter | null = null; idle = 0;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; makeTownTextures(this);
    // sunrise behind the glass, then the fog, then whatever the fingers draw
    const bg = this.add.graphics(); bg.fillGradientStyle(0x3a4a9a, 0x4a5aae, 0xffb08a, 0xffd0a0, 1).fillRect(0, 0, W, H); for (let i = 0; i < 17; i++) { const h = 120 + (i * 83 % 170); bg.fillStyle(0x6a5a98, .55).fillRect(i * 118 - 20, H - 150 - h, 108, h + 150); }
    this.sun = this.add.image(CX, 560, 'kGlow').setTint(0xffd8a0).setBlendMode(Phaser.BlendModes.ADD).setScale(5).setAlpha(.45);
    this.fog = this.add.rectangle(0, 0, W, H, 0x8fa0c8, .5).setOrigin(0);
    const fr = this.add.graphics(); fr.lineStyle(90, 0x24407e, 1).strokeRect(-3, -3, W + 6, H + 6); fr.lineStyle(44, 0x24407e, 1).strokeRoundedRect(34, 34, W - 68, H - 68, 60); fr.lineStyle(6, 0xbfd4ff, .5).strokeRoundedRect(46, 46, W - 92, H - 92, 50);
    for (let i = 0; i < 16; i++) this.drips.push({ x: 90 + Math.random() * (W - 180), y: 60 + Math.random() * 500, l: 20 + Math.random() * 70, v: 3 + Math.random() * 9 });
    this.ax = this.add.graphics(); this.g = this.add.graphics(); this.sl = this.add.graphics().setDepth(6);
    const me = bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'; this.add.image(190, 1040, me).setOrigin(.5, 1).setScale(1.5).setDepth(5); this.add.image(1730, 1040, 'tDream').setOrigin(.5, 1).setScale(1.5).setDepth(5).setFlipX(true);
    this.cap = this.add.text(CX, 768, '', F(34, '#fff4dc', { lineSpacing: 8, backgroundColor: '#16224ab0', padding: { x: 26, y: 10 } })).setOrigin(.5, 0).setDepth(7); this.val = this.add.text(1500, 925, '', F(36, '#ffe7b0')).setOrigin(0, .5).setDepth(7);
    this.hint = this.add.text(CX, 1000, '', F(26, '#e8eeff', { fontFamily: '"Fredoka","Kuaile",sans-serif' })).setOrigin(.5).setDepth(7);
    this.keys = this.input.keyboard!.addKeys('LEFT,RIGHT,A,D,SPACE', false);
    this.input.on('pointerdown', (p: any) => { if (this.state === 'after' || this.state === 'end') { this.next(); return; } if (p.y > 820) { this.drag = true; this.slide(p.x); } });
    this.input.on('pointermove', (p: any) => { if (this.drag && p.isDown) this.slide(p.x); }); this.input.on('pointerup', () => { this.drag = false; });
    this.begin(0); bt.AU.sfx('page', .5);
  }
  get S() { return STAGES[this.st]; }
  readonly X0 = 480; readonly X1 = 1440;
  slide(x: number) { const S = this.S; this.set(S.min + Phaser.Math.Clamp((x - this.X0) / (this.X1 - this.X0), 0, 1) * (S.max - S.min)); }
  set(v: number) { const S = this.S; this.v = Phaser.Math.Clamp(v, S.min, S.max); this.idle = 0; const i = Math.round((this.v - S.min) / (S.max - S.min) * 24); if (i !== this.lastI) { this.lastI = i; const pent = [0, 2, 4, 7, 9]; BT().AU.sfx('blip', 330 * Math.pow(2, (pent[i % 5] + 12 * Math.floor(i / 5) * .5) / 12)); } }
  async begin(i: number) {
    const bt = BT(); this.st = i; const S = this.S; this.v = S.from; this.lastI = Math.round((S.from - S.min) / (S.max - S.min) * 24); this.state = 'draw'; this.draw01 = 0; this.near = 0; this.idle = 0; this.drag = false; this.glow = 0; this.cap.setText('Dream：' + S.ask.split('\n').join('\n')); this.hint.setText('');
    bt.keyLegend && bt.keyLegend('<b>←→</b> / 拖动滑块 转动参数'); bt.touchKeys && bt.touchKeys({ joy: false, esc: null });
    this.form?.destroy(); const tx = this.form = this.add.text(CX, 118, S.plain, F(40, '#fffaf0')).setOrigin(.5).setDepth(7);
    const k = await texTexture(this, S.tex, '#fffaf0', 44); if (k && this.form === tx && this.scene.isActive()) { tx.destroy(); const im = this.form = this.add.image(CX, 118, k).setDepth(7); im.setScale(Math.min(.5, 1200 / im.width)); }
  }
  done() { const bt = BT(); this.state = 'after'; this.line = 0; this.drag = false; this.v = this.S.goal; bt.AU.sfx('perfect', .8); this.tweens.add({ targets: this, glow: 1, duration: 900, ease: 'Sine.out' }); this.sparkle();
    if (this.st === STAGES.length - 1) { this.tweens.add({ targets: this.fog, fillAlpha: .12, duration: 2600 }); this.tweens.add({ targets: this.sun, alpha: .5, scale: 11, duration: 2600 }); bt.addMem && bt.addMem('curve'); }
    this.say(); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['继续', 'Space'] }); bt.keyLegend && bt.keyLegend('<b>空格</b> / 点击 继续'); }
  say() { this.cap.setText('Dream：' + this.S.after[this.line]).setAlpha(0); this.tweens.add({ targets: this.cap, alpha: 1, duration: 350 }); this.val.setText(''); this.hint.setText('空格 / 点一下 · 继续'); this.t0 = this.time.now; }
  next() { if (this.time.now - this.t0 < 500) return; BT().AU.sfx('blip', 700);
    if (this.state === 'end') { this.finish(); return; } if (this.line < this.S.after.length - 1) { this.line++; this.say(); return; }
    if (this.st < STAGES.length - 1) { this.begin(this.st + 1); return; } this.state = 'end'; this.cap.setText('……像今晚。').setAlpha(0); this.tweens.add({ targets: this.cap, alpha: 1, duration: 600 }); this.t0 = this.time.now; }
  sparkle() { const P = this.curves()[0]; if (!P) return; for (let i = 0; i < 26; i++) { const [x, y] = P[Math.floor(Math.random() * P.length)]; const s = this.add.image(x, y, 'kGlow').setBlendMode(Phaser.BlendModes.ADD).setTint(i % 2 ? 0xffd27a : 0xffb0c8).setScale(.12 + Math.random() * .22).setDepth(8); this.tweens.add({ targets: s, y: y - 60 - Math.random() * 180, x: x + (Math.random() - .5) * 90, alpha: 0, duration: 1100 + Math.random() * 1200, delay: Math.random() * 500, onComplete: () => s.destroy() }); } }
  // every curve of this stage as screen points
  curves(): Pt[][] { const v = this.v, t = this.time.now / 1000;
    if (this.st === 0) { const mk = (ph: number) => { const a: Pt[] = []; for (let x = -640; x <= 640; x += 8) a.push([CX + x, CY - Math.sin(x / 102 + ph) * 150]); return a; }; return [mk(0), mk(v)]; }
    if (this.st === 1) { const a: Pt[] = [], R = 172, rot = this.state === 'after' ? (t * .12) : 0; for (let i = 0; i <= 720; i++) { const th = i / 720 * Math.PI * 2, r = R * (1 + .5 * Math.cos(v * th) + .25 * Math.cos(3 * v * th)); a.push([CX + r * Math.sin(th + rot), CY - r * Math.cos(th + rot)]); } return [a]; }
    const a: Pt[] = [], L = Math.sqrt(3), U = 150 * (1 + (this.state === 'after' || this.state === 'end' ? .025 * Math.pow(Math.max(0, Math.sin(t * 3.6)), 6) : 0)); for (let i = 0; i <= 1600; i++) { const x = -L + 2 * L * i / 1600; a.push([CX + x * U * 1.12, CY + 40 - (Math.pow(Math.abs(x), 2 / 3) + .9 * Math.sin(v * x) * Math.sqrt(Math.max(0, 3 - x * x))) * U]); } return [a]; }
  stroke(P: Pt[], w: number, c: number, a: number) { const n = Math.max(2, Math.floor(P.length * this.draw01)), g = this.g; g.lineStyle(w, c, a); g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n; i++) g.lineTo(P[i][0], P[i][1]); g.strokePath(); }
  finish() { if (this.finished) return; this.finished = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (this.from) { this.game.events.emit('overlay-done', {}); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const bt = BT(), dt = Math.min(dms / 1000, .05), k = this.keys, S = this.S; if (this.finished || (bt.paused && bt.paused())) return;
    const sp = Phaser.Input.Keyboard.JustDown(k.SPACE); if (sp && (this.state === 'after' || this.state === 'end')) { this.next(); if (this.finished) return; }
    this.draw01 = Math.min(1, this.draw01 + dt / 1.3); if (this.state === 'draw' && this.draw01 >= 1) this.state = 'play';
    if (this.state === 'play') { const dir = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0); if (dir) this.set(this.v + dir * (S.max - S.min) * dt * .22);
      this.idle += dt; this.near = Math.abs(this.v - S.goal) < S.tol ? this.near + dt : 0; if (this.near > .35) this.done();
      else { this.val.setText(S.p + ' = ' + this.v.toFixed(this.st === 2 ? 1 : 2)); this.hint.setText(this.idle > 9 ? (this.v < S.goal ? '再往右一点' : '再往左一点') : '拖动滑块，或者按住 ← →'); } }
    // axes and fog drips
    const A = this.ax; A.clear(); for (const d of this.drips) { d.y += d.v * dt; if (d.y > H - 140) d.y = 60; A.lineStyle(4, 0xe8f0ff, .12).lineBetween(d.x, d.y - d.l, d.x, d.y); A.fillStyle(0xf4f8ff, .3).fillCircle(d.x, d.y, 4); }
    const aa = .55 * (1 - this.glow * .6); A.lineStyle(6, 0xf4f8ff, aa); const ox = CX, oy = this.st === 2 ? CY + 40 : CY; A.lineBetween(270, oy + 3, 1650, oy - 2).lineBetween(ox - 2, 748, ox + 2, 180); A.lineBetween(1650, oy - 2, 1626, oy - 16).lineBetween(1650, oy - 2, 1626, oy + 12).lineBetween(ox + 2, 180, ox - 12, 204).lineBetween(ox + 2, 180, ox + 16, 204);
    // the curves: wiped out of the fog, so the morning shows through
    this.g.clear(); const C = this.curves(), warm = this.st === 0 ? [0x9fdcff, 0xffb27a] : this.st === 1 ? [0xd8f2ff] : [0xff9ab0], G = this.glow;
    C.forEach((P, i) => { const c = this.st === 0 && G > .5 ? 0xffe0a0 : warm[i], thin = this.st === 2 && this.v > 12 ? .6 : 1; this.stroke(P, (26 + G * 4) * thin, c, .16 + G * .1); this.stroke(P, 11 * thin, c, .75); this.stroke(P, 4 * thin, 0xffffff, .9); });
    // the slider
    const s = this.sl; s.clear(); if (this.state === 'play' || this.state === 'draw') { const y = 925, x = this.X0 + (this.v - S.min) / (S.max - S.min) * (this.X1 - this.X0); s.lineStyle(16, 0x16224a, .75).lineBetween(this.X0, y, this.X1, y); s.lineStyle(6, 0xffe7b0, .9).lineBetween(this.X0, y, x, y); s.fillStyle(0xffd47a, .25).fillCircle(x, y, this.drag ? 50 : 40 + Math.sin(this.time.now / 300) * 4); s.fillStyle(0xffd47a, 1).fillCircle(x, y, 26); s.fillStyle(0xffffff, .9).fillCircle(x - 7, y - 7, 8); }
  }
}
