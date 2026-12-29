// 车窗上的函数 · the train window has fogged up. Dream draws axes on it with a fingertip, and the two of you turn one parameter
// at a time until the curve says something: two waves in step, two roads that share every valley and summit (an animation), a six-petal snowflake, and a heart.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { pics } from '../art/kit';
import { texTexture } from '../math';
import { makeTownTextures } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CX = 960, CY = 455;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#1a2448', strokeThickness: 5, align: 'center', ...x });
type Pt = [number, number];
interface Stage { k: 'wave' | 'meet' | 'flake' | 'heart'; p: string; tex: string; plain: string; min: number; max: number; from: number; goal: number; tol: number; ask: string; after: string[]; }
const STAGES: Stage[] = [
  { k: 'wave', p: 'φ', tex: 'y_1=\\sin x\\qquad y_2=\\sin(x+\\varphi)', plain: 'y₁ = sin x     y₂ = sin(x + φ)', min: -Math.PI, max: Math.PI, from: 2.5, goal: 0, tol: .13,
    ask: '两条一样的波，就差一个相位。\n转动 φ，让它们走到一起。', after: ['相位差，零。', '今晚刚开始的时候，我们也总是差半拍。'] },
  // plays by itself: two different roads up, one shared valley, one shared summit (both curves have the same zeros of slope at sin x = ±1)
  { k: 'meet', p: '', tex: 'y=\\sin x\\pm\\tfrac{1}{4}\\cos^2 x\\,(1+\\sin x)', plain: 'y = sin x ± ¼cos²x (1 + sin x)', min: 0, max: 1, from: 0, goal: 1, tol: 0,
    ask: '这两条不用转。\n你看着它们走就好。', after: ['低谷陪伴，顶峰相见。', '中间那段各走各的路，可是每一刻，x 都是同一个。'] },
  { k: 'flake', p: 'k', tex: 'r=1+\\tfrac{1}{2}\\cos k\\theta+\\tfrac{1}{4}\\cos 3k\\theta', plain: 'r = 1 + ½cos kθ + ¼cos 3kθ', min: 1, max: 9, from: 2, goal: 6, tol: .14,
    ask: '这个是极坐标。\n外面的雪花有几个角，k 就是几。', after: ['六个角。每一片都是。', '其实没有两片雪花完全一样，可是它们都记得自己有六个角。'] },
  { k: 'heart', p: 'k', tex: 'y=|x|^{2/3}+\\tfrac{9}{10}\\sin(kx)\\sqrt{3-x^2}', plain: 'y = |x|^(2/3) + 0.9 sin(kx) √(3 − x²)', min: 0, max: 40, from: 0, goal: 40, tol: 2.5,
    ask: '最后一个。\n先别猜，把 k 慢慢往右推。', after: ['单独看，每一项都很普通。', '加在一起，才是这个形状。'] },
];
const LOW = -Math.PI / 2, TOP = Math.PI * 4.5, PX = 94, AMP = 190, OX = 368, OY = 480; // fixed axes: drawn from one valley to the third summit, origin at (OX, OY)
const meetY = (x: number, side: number) => { const s = Math.sin(x); return s + side * .25 * (1 - s * s) * (1 + s); };
export class Graph extends Phaser.Scene {
  constructor() { super('Graph'); }
  from = ''; st = 0; v = 0; t0 = 0; near = 0; draw01 = 0; state: 'draw' | 'play' | 'after' | 'end' = 'draw'; line = 0; g!: Phaser.GameObjects.Graphics; ax!: Phaser.GameObjects.Graphics; sl!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; val!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; form: any = null; keys: any; drag = false; finished = false; lastI = 0; glow = 0; fog!: Phaser.GameObjects.Rectangle; drips: { x: number; y: number; l: number; v: number }[] = []; sun!: Phaser.GameObjects.Image; pts: Phaser.GameObjects.Particles.ParticleEmitter | null = null; idle = 0;
  ph = LOW; turn = 0; hold = 0; fast = false; xl: Phaser.GameObjects.Text | null = null; duo: Phaser.GameObjects.Image[] = []; big: Phaser.GameObjects.Image[] = []; tags: { t: Phaser.GameObjects.Text; x: number; top: boolean }[] = [];
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; makeTownTextures(this);
    // sunrise behind the glass, then the fog, then whatever the fingers draw
    const bg = this.add.graphics(); bg.fillGradientStyle(0x3a4a9a, 0x4a5aae, 0xffb08a, 0xffd0a0, 1).fillRect(0, 0, W, H); for (let i = 0; i < 17; i++) { const h = 120 + (i * 83 % 170); bg.fillStyle(0x6a5a98, .55).fillRect(i * 118 - 20, H - 150 - h, 108, h + 150); }
    this.sun = this.add.image(CX, 560, 'kGlow').setTint(0xffd8a0).setBlendMode(Phaser.BlendModes.ADD).setScale(5).setAlpha(.45);
    this.fog = this.add.rectangle(0, 0, W, H, 0x8fa0c8, .5).setOrigin(0);
    const fr = this.add.graphics(); fr.lineStyle(90, 0x24407e, 1).strokeRect(-3, -3, W + 6, H + 6); fr.lineStyle(44, 0x24407e, 1).strokeRoundedRect(34, 34, W - 68, H - 68, 60); fr.lineStyle(6, 0xbfd4ff, .5).strokeRoundedRect(46, 46, W - 92, H - 92, 50);
    for (let i = 0; i < 16; i++) this.drips.push({ x: 90 + Math.random() * (W - 180), y: 60 + Math.random() * 500, l: 20 + Math.random() * 70, v: 3 + Math.random() * 9 });
    this.ax = this.add.graphics().setDepth(1); this.g = this.add.graphics().setDepth(1);
    pics(this, ['gwin', 'gframe'], full => { full('gwin', .1); this.sun.setDepth(.2); this.fog.setDepth(.3); full('gframe', .4); }); this.sl = this.add.graphics().setDepth(6);
    const me = bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'; this.big = [this.add.image(190, 1040, me).setOrigin(.5, 1).setScale(1.5).setDepth(5), this.add.image(1730, 1040, 'tDream').setOrigin(.5, 1).setScale(1.5).setDepth(5).setFlipX(true)]; this.big.forEach(q => alive(q, { hop: true }));
    this.duo = [me, 'tDream'].map(k => this.add.image(0, 0, k).setOrigin(.5, 1).setScale(.62).setDepth(6).setVisible(false)); this.duo.forEach(q => alive(q)); this.tags = [];
    this.cap = this.add.text(CX, 768, '', F(34, '#fff4dc', { lineSpacing: 8, backgroundColor: '#16224ab0', padding: { x: 26, y: 10 } })).setOrigin(.5, 0).setDepth(7); this.val = this.add.text(1500, 925, '', F(36, '#ffe7b0')).setOrigin(0, .5).setDepth(7);
    this.hint = this.add.text(CX, 1000, '', F(26, '#e8eeff', { fontFamily: '"Fredoka","Kuaile",sans-serif' })).setOrigin(.5).setDepth(7);
    this.keys = this.input.keyboard!.addKeys('LEFT,RIGHT,A,D,SPACE', false);
    this.input.on('pointerdown', (p: any) => { if (this.state === 'after' || this.state === 'end') { this.next(); return; } if (this.S.k === 'meet') { this.skip(); return; } if (p.y > 820) { this.drag = true; this.slide(p.x); } });
    this.input.on('pointermove', (p: any) => { if (this.drag && p.isDown) this.slide(p.x); }); this.input.on('pointerup', () => { this.drag = false; });
    const at = (window as any).__graphAt | 0; (window as any).__graphAt = 0; this.begin(at); bt.AU.sfx('page', .5); if (bt.AU.amb) { bt.AU.amb('trainIn', .28); this.events.once('shutdown', () => bt.AU.amb(null)); }
  }
  get S() { return STAGES[this.st]; }
  readonly X0 = 480; readonly X1 = 1440;
  slide(x: number) { const S = this.S; this.set(S.min + Phaser.Math.Clamp((x - this.X0) / (this.X1 - this.X0), 0, 1) * (S.max - S.min)); }
  set(v: number) { const S = this.S; this.v = Phaser.Math.Clamp(v, S.min, S.max); this.idle = 0; const i = Math.round((this.v - S.min) / (S.max - S.min) * 24); if (i !== this.lastI) { this.lastI = i; const pent = [0, 2, 4, 7, 9]; BT().AU.sfx('blip', 330 * Math.pow(2, (pent[i % 5] + 12 * Math.floor(i / 5) * .5) / 12)); } }
  async begin(i: number) {
    const bt = BT(); this.st = i; const S = this.S; this.v = S.from; this.lastI = Math.round((S.from - S.min) / (S.max - S.min) * 24); this.state = 'draw'; this.draw01 = 0; this.near = 0; this.idle = 0; this.drag = false; this.glow = 0; this.cap.setText('Dream：' + S.ask.split('\n').join('\n')); this.hint.setText('');
    const meet = S.k === 'meet'; this.tweens.add({ targets: this.big, alpha: meet ? 0 : 1, duration: 500 }); this.duo.forEach(d => d.setVisible(meet)); this.tags.forEach(o => o.t.destroy()); this.tags = []; this.xl?.destroy(); this.xl = null; this.val.setText('');
    if (meet) { this.ph = LOW; this.turn = 0; this.fast = false; this.xl = this.add.text(0, 0, 'x', F(38, '#ffe7b0', { fontFamily: 'KaTeX_Math,"Times New Roman",serif', fontStyle: 'italic' })).setOrigin(.5).setDepth(7); this.t0 = this.time.now; this.state = 'play'; this.hint.setText('空格 / 点一下 · 跳过'); bt.keyLegend && bt.keyLegend('<b>空格</b> / 点击 跳过'); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['跳过', 'Space'] }); }
    else { bt.keyLegend && bt.keyLegend('<b>←→</b> / 拖动滑块 转动参数'); bt.touchKeys && bt.touchKeys({ joy: false, esc: null }); }
    this.form?.destroy(); const tx = this.form = this.add.text(CX, 118, S.plain, F(40, '#fffaf0')).setOrigin(.5).setDepth(7);
    const k = await texTexture(this, S.tex, '#fffaf0', 44); if (k && this.form === tx && this.scene.isActive()) { tx.destroy(); const im = this.form = this.add.image(CX, 118, k).setDepth(7); im.setScale(Math.min(.5, 1200 / im.width)); }
  }
  // ---- 低谷陪伴，顶峰相见 ----
  skip() { if (this.state === 'play' && this.time.now - this.t0 > 1200) this.fast = true; } // the pen hurries to the end
  at(x: number, side: number): Pt { return [OX + x * PX, OY - meetY(x, side) * AMP]; }
  // the two of them reached valley / summit number `turn`
  arrive() {
    const quiet = this.fast;
    const x = LOW + this.turn * Math.PI, top = this.turn % 2 === 1, n = this.turn++; this.hold = n ? 1.3 : 3.2; const t = this.add.text(0, 0, top ? '顶峰 · 相见' : '低谷 · 陪伴', F(36, top ? '#ffe7b0' : '#cfe6ff')).setOrigin(.5).setDepth(7).setAlpha(0); this.tags.push({ t, x, top }); this.tweens.add({ targets: t, alpha: 1, duration: 500 });
    if (quiet) return; const lines = ['低谷的时候，我们靠得最近。', '你看，山顶上又是一个点。', '下山的路也不一样。没关系，谷底有人等。', '又见面了。', '再低一次也不怕。']; if (n && n < 5) this.cap.setText('Dream：' + lines[n]); else if (!n) this.time.delayedCall(2500, () => { if (this.S.k === 'meet' && this.state === 'play' && this.turn === 1) this.cap.setText('Dream：' + lines[0]); });
    const P = this.at(x, 0); if (top) { BT().AU.sfx('perfect', .45); this.burst([P], 16); } else BT().AU.sfx('blip', 262);
  }
  walk(dt: number) {
    if (this.state === 'play') { const c = Math.cos(this.ph); if (this.hold > 0 && !this.fast) this.hold -= dt; else this.ph = Math.min(TOP, this.ph + dt * (this.fast ? 14 : .82 * (.55 + .45 * c * c)));
      while (this.turn < 6 && this.ph >= LOW + this.turn * Math.PI - .02) this.arrive(); if (this.ph >= TOP) this.done(); }
    const t = this.time.now, up = this.at(this.ph, 1), lo = this.at(this.ph, -1), side = 1 - Math.min(1, (lo[1] - up[1]) / 95), hop = this.state === 'play' ? (this.hold > 0 ? 0 : Math.abs(Math.sin(t / 110)) * 6) : Math.abs(Math.sin(t / 260)) * 6;
    // both stand on the same x; only where the lines touch do they step aside to make room for each other
    this.duo.forEach((d, i) => { const [x, y] = i ? lo : up; d.setPosition(x + (i ? 1 : -1) * 28 * side, y - 8 - hop).setScale(.52).setFlipX(i === 1 && side > .9); });
    for (const o of this.tags) { const [x, y] = this.at(o.x, 0), by = Math.exp(-2 * (this.ph - o.x) * (this.ph - o.x)); o.t.setPosition(x, y + (o.top ? -36 - 70 * by : 42)).setScale(.85); }
    if (this.xl) { const k = this.state === 'play' ? 1 : Math.max(0, this.xl.alpha - dt * 2); this.xl.setAlpha(k).setPosition(up[0] + 20, OY + 24); }
  }
  // ticks, the shared x, the light between the two lines, the points where they meet, and the two pen tips
  drawMeet() {
    const g = this.g, t = this.time.now / 1000, [U, L] = this.curves(), n = U.length, live = this.state === 'play';
    for (let i = 1; i < n; i++) { const w = (L[i][1] - U[i][1]) / 112; if (w < .08) continue; g.fillStyle(0xffd9a8, .2 * w + this.glow * .06); g.fillTriangle(U[i - 1][0], U[i - 1][1], U[i][0], U[i][1], L[i][0], L[i][1]); g.fillTriangle(U[i - 1][0], U[i - 1][1], L[i][0], L[i][1], L[i - 1][0], L[i - 1][1]); }
    const u = U[n - 1], l = L[n - 1]; if (live) { const a = Math.min(u[1], OY), b = Math.max(l[1], OY); g.lineStyle(3, 0xffe7b0, .6); for (let y = a; y < b; y += 16) g.lineBetween(u[0], y, u[0], Math.min(b, y + 8)); g.fillStyle(0xffe7b0, 1).fillCircle(u[0], OY, 6); }
    this.stroke(U, 18, 0x9fdcff, .2); this.stroke(L, 18, 0xffb27a, .2); this.stroke(U, 8, 0x9fdcff, .95); this.stroke(L, 8, 0xffb27a, .95); this.stroke(U, 3, 0xffffff, .85); this.stroke(L, 3, 0xffffff, .85);
    this.tags.forEach((o, i) => { const [x, y] = this.at(o.x, 0), p = 1 + .18 * Math.sin(t * 2.4 - i * .7), c = o.top ? 0xffd47a : 0xd6ecff; g.fillStyle(c, .25).fillCircle(x, y, 24 * p); g.fillStyle(c, 1).fillCircle(x, y, 9); g.fillStyle(0xffffff, 1).fillCircle(x, y, 4); });
    if (live) for (const [q, c] of [[u, 0x9fdcff], [l, 0xffb27a]] as [Pt, number][]) { g.fillStyle(c, .3).fillCircle(q[0], q[1], 20); g.fillStyle(0xffffff, 1).fillCircle(q[0], q[1], 8); }
    else { const x = LOW + ((t * 2.6) % (TOP - LOW + 1.5)); if (x < TOP) for (const sd of [1, -1]) { const q = this.at(x, sd); g.fillStyle(0xffffff, .3).fillCircle(q[0], q[1], 18); g.fillStyle(0xffffff, .95).fillCircle(q[0], q[1], 7); } } // once drawn, two sparks keep running along them
  }
  done() { const bt = BT(); this.state = 'after'; this.line = 0; this.drag = false; this.v = this.S.goal; bt.AU.sfx('perfect', .8); this.tweens.add({ targets: this, glow: 1, duration: 900, ease: 'Sine.out' }); this.sparkle();
    if (this.st === STAGES.length - 1) { this.tweens.add({ targets: this.fog, fillAlpha: .12, duration: 2600 }); this.tweens.add({ targets: this.sun, alpha: .5, scale: 11, duration: 2600 }); bt.addMem && bt.addMem('curve'); }
    this.say(); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['继续', 'Space'] }); bt.keyLegend && bt.keyLegend('<b>空格</b> / 点击 继续'); }
  say() { this.cap.setText('Dream：' + this.S.after[this.line]).setAlpha(0); this.tweens.add({ targets: this.cap, alpha: 1, duration: 350 }); this.val.setText(''); this.hint.setText('空格 / 点一下 · 继续'); this.t0 = this.time.now; }
  next() { if (this.time.now - this.t0 < 500) return; BT().AU.sfx('blip', 700);
    if (this.state === 'end') { this.finish(); return; } if (this.line < this.S.after.length - 1) { this.line++; this.say(); return; }
    if (this.st < STAGES.length - 1) { this.begin(this.st + 1); return; } this.state = 'end'; this.cap.setText('……像今晚。').setAlpha(0); this.tweens.add({ targets: this.cap, alpha: 1, duration: 600 }); this.t0 = this.time.now; }
  sparkle() { this.burst(this.S.k === 'meet' ? [this.at(TOP, 0)] : this.curves()[0], 26); }
  burst(P: Pt[], n: number) { if (!P || !P.length) return; for (let i = 0; i < n; i++) { const [x, y] = P[Math.floor(Math.random() * P.length)]; const s = this.add.image(x, y, 'kGlow').setBlendMode(Phaser.BlendModes.ADD).setTint(i % 2 ? 0xffd27a : 0xffb0c8).setScale(.12 + Math.random() * .22).setDepth(8); this.tweens.add({ targets: s, y: y - 60 - Math.random() * 180, x: x + (Math.random() - .5) * 90, alpha: 0, duration: 1100 + Math.random() * 1200, delay: Math.random() * 500, onComplete: () => s.destroy() }); } }
  // every curve of this stage as screen points
  curves(): Pt[][] { const v = this.v, t = this.time.now / 1000;
    if (this.S.k === 'meet') return [1, -1].map(sd => { const a: Pt[] = [], n = Math.max(1, Math.ceil((this.ph - LOW) / .05)); for (let i = 0; i <= n; i++) { const [x, y] = this.at(LOW + (this.ph - LOW) * i / n, sd); a.push([x, y - sd * 3]); } return a; });
    if (this.S.k === 'wave') { const mk = (ph: number) => { const a: Pt[] = []; for (let x = -640; x <= 640; x += 8) a.push([CX + x, CY - Math.sin(x / 102 + ph) * 150]); return a; }; return [mk(0), mk(v)]; }
    if (this.S.k === 'flake') { const a: Pt[] = [], R = 172, rot = this.state === 'after' ? (t * .12) : 0; for (let i = 0; i <= 720; i++) { const th = i / 720 * Math.PI * 2, r = R * (1 + .5 * Math.cos(v * th) + .25 * Math.cos(3 * v * th)); a.push([CX + r * Math.sin(th + rot), CY - r * Math.cos(th + rot)]); } return [a]; }
    const a: Pt[] = [], L = Math.sqrt(3), U = 150 * (1 + (this.state === 'after' || this.state === 'end' ? .025 * Math.pow(Math.max(0, Math.sin(t * 3.6)), 6) : 0)); for (let i = 0; i <= 1600; i++) { const x = -L + 2 * L * i / 1600; a.push([CX + x * U * 1.12, CY + 40 - (Math.pow(Math.abs(x), 2 / 3) + .9 * Math.sin(v * x) * Math.sqrt(Math.max(0, 3 - x * x))) * U]); } return [a]; }
  stroke(P: Pt[], w: number, c: number, a: number) { const n = this.S.k === 'meet' ? P.length : Math.max(2, Math.floor(P.length * this.draw01)), g = this.g; g.lineStyle(w, c, a); g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n; i++) g.lineTo(P[i][0], P[i][1]); g.strokePath(); }
  helpStep() { if (this.state === 'after' || this.state === 'end') this.next(); else if (this.S.k === 'meet') this.skip(); else if (this.state === 'play') this.set(this.S.goal); }
  finish() { if (this.finished) return; this.finished = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (this.from) { this.game.events.emit('overlay-done', {}); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const bt = BT(), dt = Math.min(dms / 1000, .05), k = this.keys, S = this.S; if (this.finished || (bt.paused && bt.paused())) return;
    const sp = Phaser.Input.Keyboard.JustDown(k.SPACE); if (sp && (this.state === 'after' || this.state === 'end')) { this.next(); return; } else if (sp && this.S.k === 'meet') this.skip();
    if (this.S.k === 'meet') this.walk(dt);
    this.draw01 = Math.min(1, this.draw01 + dt / 1.3); if (this.state === 'draw' && this.draw01 >= 1) this.state = 'play';
    if (this.state === 'play' && this.S.k !== 'meet') { const dir = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0); if (dir) this.set(this.v + dir * (S.max - S.min) * dt * .22);
      this.idle += dt; this.near = Math.abs(this.v - S.goal) < S.tol ? this.near + dt : 0; if (this.near > .35) this.done();
      else { this.val.setText(S.p + ' = ' + this.v.toFixed(this.S.k === 'heart' ? 1 : 2)); this.hint.setText(this.idle > 9 ? (this.v < S.goal ? '再往右一点' : '再往左一点') : '拖动滑块，或者按住 ← →'); } }
    // axes and fog drips
    const A = this.ax; A.clear(); for (const d of this.drips) { d.y += d.v * dt; if (d.y > H - 140) d.y = 60; A.lineStyle(4, 0xe8f0ff, .12).lineBetween(d.x, d.y - d.l, d.x, d.y); A.fillStyle(0xf4f8ff, .3).fillCircle(d.x, d.y, 4); }
    const aa = .55 * (1 - this.glow * .6); A.lineStyle(6, 0xf4f8ff, aa); const ox = CX, oy = S.k === 'heart' ? CY + 40 : CY; 
    if (S.k === 'meet') { const q = this.draw01, xe = 130 + 1650 * q, ye = 712 - 540 * q; A.lineBetween(130, OY, xe, OY).lineBetween(OX, 712, OX, ye); A.lineBetween(xe, OY, xe - 24, OY - 14).lineBetween(xe, OY, xe - 24, OY + 14).lineBetween(OX, ye, OX - 14, ye + 24).lineBetween(OX, ye, OX + 14, ye + 24); for (let i = 1; i <= 4; i++) { const x = OX + i * Math.PI * PX; if (x < xe) A.lineBetween(x, OY - 9, x, OY + 9); } }
    else A.lineBetween(270, oy + 3, 1650, oy - 2), A.lineBetween(1650, oy - 2, 1626, oy - 16).lineBetween(1650, oy - 2, 1626, oy + 12), A.lineBetween(ox - 2, 748, ox + 2, 180).lineBetween(ox + 2, 180, ox - 12, 204).lineBetween(ox + 2, 180, ox + 16, 204);
    // the curves: wiped out of the fog, so the morning shows through
    this.g.clear(); const C = this.curves(), warm = S.k === 'wave' ? [0x9fdcff, 0xffb27a] : S.k === 'flake' ? [0xd8f2ff] : [0xff9ab0], G = this.glow;
    if (S.k === 'meet') this.drawMeet(); else C.forEach((P, i) => { const c = S.k === 'wave' && G > .5 ? 0xffe0a0 : warm[i], thin = S.k === 'heart' && this.v > 12 ? .6 : 1; this.stroke(P, (26 + G * 4) * thin, c, .16 + G * .1); this.stroke(P, 11 * thin, c, .75); this.stroke(P, 4 * thin, 0xffffff, .9); });
    // the slider
    const s = this.sl; s.clear(); if (S.k !== 'meet' && (this.state === 'play' || this.state === 'draw')) { const y = 925, x = this.X0 + (this.v - S.min) / (S.max - S.min) * (this.X1 - this.X0); s.lineStyle(16, 0x16224a, .75).lineBetween(this.X0, y, this.X1, y); s.lineStyle(6, 0xffe7b0, .9).lineBetween(this.X0, y, x, y); s.fillStyle(0xffd47a, .25).fillCircle(x, y, this.drag ? 50 : 40 + Math.sin(this.time.now / 300) * 4); s.fillStyle(0xffd47a, 1).fillCircle(x, y, 26); s.fillStyle(0xffffff, .9).fillCircle(x - 7, y - 7, 8); }
  }
}
