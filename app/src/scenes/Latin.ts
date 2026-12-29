// 拉丁 · right after the gesture dance: Dream dances a few bars of cha-cha on the little stage, then takes you along.
// Forward, back, cha-cha-cha to the side; back, forward, cha-cha-cha to the other. You follow the lit arrow at your own pace.
import Phaser from 'phaser';
import { celebrate } from '../fx';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CX = 960, FY = 760;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#1a0c28', strokeThickness: 6, align: 'center', ...x });
type Dir = 'U' | 'D' | 'L' | 'R' | 'T';
const VEC: Record<Dir, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0], T: [0, 0] };
const YOURS: Dir[] = ['U', 'D', 'L', 'D', 'U', 'R', 'U', 'D', 'L', 'D', 'U', 'R', 'T'];
const SOLO: Dir[] = ['U', 'D', 'L', 'D', 'U', 'R', 'T', 'U', 'D', 'R', 'D', 'U', 'L', 'T', 'T'];
const BEAT = .5;
type Look = { coat: number; dark: number; scarf: number; hair: number; hat: number; pom: number; long: boolean; cap: boolean };
const DREAM: Look = { coat: 0xfff4ea, dark: 0xe0d0c4, scarf: 0xff4a3a, hair: 0x4a2a18, hat: 0xffffff, pom: 0xff8ab8, long: true, cap: true };
class Doll {
  x = 0; y = 0; fx = 0; fy = 0; p = 1; d: Dir = 'T'; triple = false; turn = 0; spin = 0; dur = .4; side = 1; stumble = 0; lead = 0; // lead: how far the right hand is raised to turn the partner
  constructor(public hx: number, public hy: number, public look: Look) { this.x = this.fx = hx; this.y = this.fy = hy; }
  go(d: Dir, triple: boolean) { this.fx = this.x; this.fy = this.y; this.d = d; this.triple = triple; this.p = 0; this.dur = triple ? .62 : d === 'T' ? .85 : .36; this.side *= -1; if (d === 'T') this.spin = 1; }
  step(dt: number) { this.stumble = Math.max(0, this.stumble - dt * 2.4); if (this.p >= 1) return; this.p = Math.min(1, this.p + dt / this.dur); const e = this.p * this.p * (3 - 2 * this.p), [vx, vy] = VEC[this.d]; this.x = this.fx + vx * (this.triple ? 130 : 0) * e; this.y = this.fy + vy * 46 * e; this.turn = this.spin ? e * Math.PI * 2 : 0; if (this.p >= 1) { this.spin = 0; this.turn = 0; } }
  draw(g: Phaser.GameObjects.Graphics, beat: number, energy: number) {
    const L = this.look, k = 3.3, c = Math.cos(this.turn), back = c < 0, moving = this.p < 1, n = this.triple ? 3 : 1, sw = moving ? Math.sin(this.p * Math.PI * n) : 0; // weight goes from one foot to the other
    const hip = (Math.sin(beat * Math.PI) * 5 * energy + sw * 7 * this.side) * (moving ? 1 : .8), bob = -Math.abs(Math.sin(beat * Math.PI)) * 2.4 * energy, tip = this.stumble * Math.sin(this.stumble * 16) * 5;
    const X = (u: number) => this.x + (u * (Math.abs(c) < .16 ? .16 * Math.sign(c || 1) : c)) * k, Y = (v: number) => this.y + (v + bob) * k, G = (v: number) => this.y + v * k;
    const limb = (P: [number, number][], w: number, col: number, ground = false) => { g.lineStyle(w * k, col, 1); g.fillStyle(col, 1); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ya = ground && i - 1 > 0 ? G(a[1]) : Y(a[1]), yb = ground && i > 0 ? G(b[1]) : Y(b[1]); g.lineBetween(X(a[0]), ya, X(b[0]), yb); } for (const [i, q] of P.entries()) g.fillCircle(X(q[0]), ground && i > 0 ? G(q[1]) : Y(q[1]), w * k / 2); };
    g.fillStyle(0x000000, .28).fillEllipse(this.x, this.y + 4, 74 * k * .9, 15 * k);
    const [vx, vy] = VEC[this.d], ph = moving ? Math.sin(this.p * Math.PI * n) : 0, lead = this.side > 0 ? 1 : -1; // the leading foot reaches, the other one trails
    for (const s of [-1, 1]) { const on = s === lead, rx = s * 8 + vx * ph * (on ? 14 : -6) + (this.spin ? -s * 7 * Math.sin(this.p * Math.PI) : 0) + hip * -.15, ry = -2 + vy * ph * (on ? 6 : -3), lift = moving ? Math.max(0, Math.sin(this.p * Math.PI * n * 2 + (on ? 0 : Math.PI))) * 5 : 0; limb([[s * 7 + hip * .7, -28], [s * 9 + hip * .5 + (on ? 2 : 0) * s, -15 - lift * .5], [rx, ry - 4 - lift]], 9.5, 0x2a2a48, true); g.fillStyle(0x3a2a2a, 1).fillRoundedRect(X(rx) - 9 * k, G(ry - 5 - lift), 18 * k, 7 * k, 3 * k); }
    const arm = (s: number) => { const up = this.spin ? 1 : s > 0 && this.lead ? .5 + this.lead * .7 : .5 + .5 * Math.sin(beat * Math.PI * .5 + (s > 0 ? 0 : Math.PI)), sx = s * 22 + hip * .1, e: [number, number] = [s * (34 - up * 2), -56 - up * 14 * energy], h: [number, number] = [s * (this.spin ? 16 : 44 - up * 14), -48 - up * 52 * energy]; limb([[sx, -66], e, h], 10, L.dark); g.fillStyle(0xffe2cc, 1).fillCircle(X(h[0]), Y(h[1]), 5.6 * k); };
    arm(-1); arm(1);
    // the coat leans with the hip
    const top = -76, bot = -24, P: any[] = []; for (const [u, v] of [[-19, top + 4], [-12, top], [12, top], [19, top + 4], [24, top + 16]] as [number, number][]) P.push({ x: X(u + tip * .4), y: Y(v) }); P.push({ x: X(27 + hip), y: Y(bot - 8) }, { x: X(23 + hip * 1.1), y: Y(bot) }, { x: X(-23 + hip * 1.1), y: Y(bot) }, { x: X(-27 + hip), y: Y(bot - 8) }, { x: X(-24 + tip * .4), y: Y(top + 16) });
    if (c < 0) P.reverse(); g.fillStyle(L.coat, 1).fillPoints(P, true, true); g.lineStyle(2.4 * k, L.dark, 1).lineBetween(X(-23 + hip * 1.1), Y(bot), X(23 + hip * 1.1), Y(bot));
    const hx = -hip * .35 + tip, hy = -98; g.fillStyle(L.scarf, 1); g.fillRoundedRect(Math.min(X(-22), X(22)), Y(-80), Math.abs(X(22) - X(-22)), 13 * k, 6 * k); if (!back) { const f = X(8 + hip * .3); g.fillRoundedRect(f - 5 * k, Y(-74), 10 * k, 25 * k, 4 * k); }
    const wd = Math.max(.55, Math.abs(c)); if (L.long) { g.fillStyle(L.hair, 1); for (const s of [-1, 1]) g.fillRoundedRect(X(hx + s * 21 + hip * .2 * -1) - 5 * k, Y(hy - 6), 10 * k, 42 * k, 5 * k); }
    const cx = this.x + hx * k; g.fillStyle(back ? L.hair : 0xffe2cc, 1).fillEllipse(cx, Y(hy), 50 * k * wd, 50 * k); g.fillStyle(L.hair, 1); g.slice(cx, Y(hy - 4), 26 * k * (wd + 1) / 2, Math.PI * 1.02, Math.PI * 1.98, false); g.fillPath();
    if (L.cap) { g.fillStyle(L.hat, 1); g.slice(cx, Y(hy - 13), 27 * k * (wd + 1) / 2, Math.PI, 0, false); g.fillPath(); g.fillStyle(L.scarf, 1).fillRoundedRect(cx - 28 * k * (wd + 1) / 2, Y(hy - 18), 56 * k * (wd + 1) / 2, 9 * k, 4 * k); g.fillStyle(L.pom, 1).fillCircle(cx + hip * .5 * k, Y(hy - 41), 9.5 * k); } else { g.fillStyle(L.hair, 1).fillEllipse(cx, Y(hy - 19), 48 * k * (wd + 1) / 2, 24 * k); }
    if (!back && Math.abs(c) > .3) { const o = c; g.lineStyle(2 * k, 0x2a2040, 1); for (const s of [-1, 1]) { const ex = cx + s * 9 * k * o; if (energy > .8) { g.beginPath(); g.arc(ex, Y(hy + 6), 4 * k, Math.PI * 1.15, Math.PI * 1.85); g.strokePath(); } else g.fillStyle(0x2a2040, 1).fillEllipse(ex, Y(hy + 4), 6.8 * k, 8.8 * k); g.fillStyle(0xff6e78, .5).fillEllipse(cx + s * 16 * k * o, Y(hy + 12), 10 * k, 6.6 * k); } g.lineStyle(2 * k, 0x8a4a4a, 1).beginPath(); g.arc(cx, Y(hy + 11), 5 * k, .3, 2.8); g.strokePath(); }
  }
}
export class Latin extends Phaser.Scene {
  constructor() { super('Latin'); }
  from = ''; t = 0; beat = 0; mode: 'solo' | 'yours' | 'talk' | 'end' = 'talk'; i = 0; miss = 0; finished = false; born = 0; energy = 0; nextN = 0; stepN = 0; music = false; was = ''; onTap: (() => void) | null = null; onDir: ((d: Dir) => void) | null = null; flash = 0; q: { at: number; f: () => void }[] = []; vol = .5;
  me!: Doll; her!: Doll; g!: Phaser.GameObjects.Graphics; beams!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; call!: Phaser.GameObjects.Text; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; this.was = bt.AU.cur || ''; bt.AU.play('', .5);
    const bg = this.add.graphics(); bg.fillGradientStyle(0x1a1040, 0x1a1040, 0x54204a, 0x54204a, 1).fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) bg.fillStyle(0xffffff, .15 + Math.random() * .4).fillCircle(Math.random() * W, Math.random() * 420, 1 + Math.random() * 2);
    for (let i = 0; i < 40; i++) { const x = i * 50 + (i % 2) * 14, h = 40 + (i * 37) % 34; bg.fillStyle(0x120a24, .95).fillCircle(x, 560 - h, 25).fillRoundedRect(x - 30, 580 - h, 60, 120, 18); } // the crowd
    bg.fillStyle(0x3a2030, 1).fillRect(0, 590, W, 490); bg.fillStyle(0x8a5a44, 1).fillRect(0, 590, W, 12); for (let i = 0; i < 9; i++) bg.fillStyle(0x2e1826, 1).fillRect(0, 602 + i * 14 + i * i * 5, W, 3 + i * .5);
    for (let i = 0; i < 25; i++) { const x = i * 80, y = 74 + Math.sin(i / 24 * Math.PI * 4) * 16; bg.fillStyle([0xffd860, 0xff7a6a, 0x8fe0ff, 0x9aff9a][i % 4], 1).fillCircle(x, y, 10); }
    this.beams = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD); this.g = this.add.graphics().setDepth(3);
    const N = bt.G.gender === 'f' ? { coat: 0x2f6ad0, long: true } : { coat: 0x2f6ad0, long: false }; const mine: Look = { coat: N.coat, dark: 0x1f4a9a, scarf: 0x3ac0ea, hair: 0x2a1a14, hat: 0, pom: 0, long: N.long, cap: false };
    this.me = new Doll(620, FY + 60, mine); this.her = new Doll(CX, FY + 60, DREAM);
    this.call = this.add.text(CX, 268, '', F(76, '#ffe07a')).setOrigin(.5).setDepth(8);
    this.cap = this.add.text(CX, 884, '', F(34, '#fff4dc', { fontFamily: '"Wenkai","Kuaile",serif', strokeThickness: 0, backgroundColor: '#1a0c28d8', padding: { x: 28, y: 14 }, wordWrap: { width: 1240, useAdvancedWrap: true } })).setOrigin(.5, 0).setDepth(9);
    this.hint = this.add.text(CX, 1034, '', F(26, '#ffe7b0')).setOrigin(.5).setDepth(9);
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER', false);
    this.input.on('pointerdown', (p: any) => { if (this.onTap) { this.tapOnce(); return; } if (!this.onDir || this.off) return; const want = YOURS[this.i]; if (want === 'T') { this.onDir('T'); return; } const dx = p.x - this.me.x, dy = p.y - (this.me.y - 190); if (Math.hypot(dx, dy) < 50) return; this.onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U'); });
    this.run();
  }
  get off() { const bt = BT(); return this.finished || (bt.paused && bt.paused()); }
  tapOnce() { if (this.off || this.time.now - this.born < 260) return; const f = this.onTap; if (f) { this.born = this.time.now; this.onTap = null; f(); } }
  hold(s: number) { return new Promise<void>(r => this.q.push({ at: this.t + s, f: r })); }
  keysFor(m: any, legend: string) { const bt = BT(); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, ...m }); bt.keyLegend && bt.keyLegend(legend); }
  async lines(L: string[]) { this.keysFor({ jump: ['继续', 'Space'] }, '<b>空格</b> / 点击 继续'); this.hint.setText('空格 / 点一下 · 继续'); for (const l of L) { this.cap.setVisible(true).setText(l); await new Promise<void>(r => { this.onTap = r; }); } this.hint.setText(''); }
  shout(s: string) { this.call.setText(s).setScale(.7).setAlpha(1); this.tweens.killTweensOf(this.call); this.tweens.add({ targets: this.call, scale: 1, duration: 160, ease: 'Back.easeOut' }); this.tweens.add({ targets: this.call, alpha: 0, delay: 420, duration: 260 }); }
  word(d: Dir) { return { U: '前', D: '后', L: '恰恰恰！', R: '恰恰恰！', T: '转——！' }[d]; }
  async run() {
    this.me.x = this.me.fx = 330; await this.hold(.4); this.music = true; this.energy = 1; this.mode = 'solo'; this.keysFor({}, '看 Dream 跳'); this.cap.setText('Dream 往台中间走了一步，整个人都不一样了。');
    await this.hold(BEAT * 4); for (const d of SOLO) { const side = d === 'L' || d === 'R'; this.her.go(d, side); this.shout(this.word(d)); await this.hold(d === 'T' || side ? BEAT * 2 : BEAT); }
    this.flash = 1; BT().AU.sfx('win', .5); this.vol = .2; await this.hold(.5);
    await this.lines(['你：……你刚才是在发光吗？', 'Dream：别光看，过来。跟着我：前、后、恰恰恰！', '（跟着亮起来的箭头走。不赶拍子，慢慢来。）']);
    this.vol = .5; this.me.go('R', true); await this.hold(.7); this.me.x = this.me.fx = 560; this.me.p = 1; this.her.x = this.her.fx = 1160; this.mode = 'yours'; this.keysFor({ joy: true, jump: ['转', 'Space'] }, '<b>↑↓←→</b> 跟着箭头走 · <b>空格</b> 转圈'); this.cap.setText('Dream：看箭头，别看脚！');
    for (this.i = 0; this.i < YOURS.length; this.i++) { const want = YOURS[this.i]; this.hint.setText(want === 'T' ? '空格 / 点一下 · 牵着 Dream 转一圈' : '方向键 / 点箭头 · ' + (this.i + 1) + ' / ' + YOURS.length); if (want === 'T') this.cap.setText('Dream：手抬高——带我转一圈！');
      await new Promise<void>(r => { this.onDir = d => { if (d === want) { this.onDir = null; r(); } else if (this.me.stumble <= 0) { this.miss++; this.me.stumble = 1; BT().AU.sfx('bubble', 1); this.cap.setText(['Dream：哎，那是我的脚！', 'Dream：反啦反啦，看箭头。', 'Dream：你是在踩雪还是在踩我？'][this.miss % 3]); } }; });
      const side = want === 'L' || want === 'R'; this.shout(this.word(want)); this.her.go(want, side); if (want !== 'T') this.me.go(want, side); BT().AU.sfx('step', .8); await this.hold(want === 'T' ? 1 : side ? .62 : .34); }
    this.hint.setText(''); this.mode = 'end'; this.flash = 1; celebrate(this, true); BT().AU.sfx('win', .8); this.vol = .18; BT().bond && BT().bond(2); await this.hold(.6);
    await this.lines([this.miss === 0 ? 'Dream：一次都没踩到我！你是不是偷偷学过？' : 'Dream：踩了我 ' + this.miss + ' 下。……不过最后那一圈，转得很好。', '你：是你带得好。']); this.finish();
  }
  finish() { if (this.finished) return; this.finished = true; this.music = false; const bt = BT(); bt.touchKeys && bt.touchKeys(null); (window as any).__noClock = false; if (this.was) bt.AU.play(this.was, 1); if (this.from) { this.game.events.emit('overlay-done', { played: true }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  // an original two-bar cha-cha vamp in A minor, played by small synth voices: bass, piano offbeats, shaker, cowbell, and three claps on "cha-cha-cha"
  band() {
    const A = BT().AU, c = A.c as AudioContext; if (!this.music || !c || !A.ok()) { this.nextN = 0; return; } if (!this.nextN || this.nextN < c.currentTime - .2) { this.nextN = c.currentTime + .05; }
    const v = this.vol, tone = (ty: OscillatorType, m: number, t: number, d: number, a: number) => { const o = c.createOscillator(), e = c.createGain(); o.type = ty; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * v, t + .006); e.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(e); e.connect(A.sfxG); o.start(t); o.stop(t + d + .02); };
    const hiss = (t: number, d: number, a: number, f: number) => { if (!A.nb) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = A.nb; b.type = 'bandpass'; b.frequency.value = f; e.gain.setValueAtTime(a * v, t); e.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(b); b.connect(e); e.connect(A.sfxG); s.start(t, Math.random()); s.stop(t + d); };
    const CH = [[45, [60, 64, 69]], [50, [62, 65, 69]], [52, [62, 68, 71]], [45, [60, 64, 72]]] as [number, number[]][];
    while (this.nextN < c.currentTime + .16) { const s = this.stepN % 32, b = s % 8, [root, up] = CH[s >> 3], t = this.nextN; // eighth notes, 8 to the bar
      hiss(t, .045, b % 2 ? .22 : .12, 6500); if (b % 2 === 0) { tone('square', 80, t, .09, b === 0 ? .06 : .035); }
      if (b === 0 || b === 3 || b === 6) tone('triangle', root - (b === 6 ? 5 : 0), t, .34, .6); if (b === 1 || b === 3 || b === 4 || b === 6) for (const m of up) { tone('triangle', m, t, .22, .16); tone('sine', m + 12, t, .14, .08); }
      if (b === 6 || b === 7) hiss(t, .09, .4, 1500); if (b === 0) { hiss(t, .1, .4, 1500); tone('sine', 40, t, .16, .7); } this.nextN += BEAT / 2; this.stepN++; }
  }
  update(_t: number, dms: number) {
    if (this.off) return; const dt = Math.min(dms / 1000, .05), K = this.keys, JD = Phaser.Input.Keyboard.JustDown; this.t += dt; this.beat += dt / BEAT; this.flash = Math.max(0, this.flash - dt * 1.5); this.band();
    const due = this.q.filter(o => o.at <= this.t); if (due.length) { this.q = this.q.filter(o => o.at > this.t); due.forEach(o => o.f()); }
    const sp = JD(K.SPACE) || JD(K.ENTER), d: Dir | '' = JD(K.UP) || JD(K.W) ? 'U' : JD(K.DOWN) || JD(K.S) ? 'D' : JD(K.LEFT) || JD(K.A) ? 'L' : JD(K.RIGHT) || JD(K.D) ? 'R' : '';
    if (this.onTap) { if (sp) this.tapOnce(); } else if (this.onDir) { if (sp && YOURS[this.i] === 'T') this.onDir('T'); else if (d && YOURS[this.i] !== 'T') this.onDir(d); }
    this.me.lead += ((this.her.spin && this.mode === 'yours' ? 1 : 0) - this.me.lead) * Math.min(1, dt * 12); if (this.me.lead < .02) this.me.lead = 0; this.me.step(dt); this.her.step(dt); this.paint();
  }
  arrow(g: Phaser.GameObjects.Graphics, x: number, y: number, d: Dir, s: number, c: number, a: number) { if (d === 'T') { g.lineStyle(s * .24, c, a).beginPath(); g.arc(x, y, s * .72, -2.2, 2.6); g.strokePath(); const e = 2.6, ex = x + Math.cos(e) * s * .72, ey = y + Math.sin(e) * s * .72; g.fillStyle(c, a).fillTriangle(ex - s * .4, ey + s * .16, ex + s * .36, ey + s * .26, ex - s * .04, ey - s * .46); return; }
    const an = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 }[d], R = (u: number, v: number) => ({ x: x + (u * Math.cos(an) - v * Math.sin(an)) * s, y: y + (u * Math.sin(an) + v * Math.cos(an)) * s }); g.fillStyle(c, a).fillPoints([R(1, 0), R(.1, -.85), R(.1, -.36), R(-.9, -.36), R(-.9, .36), R(.1, .36), R(.1, .85)] as any, true, true); }
  paint() {
    const g = this.g, l = this.beams, b = this.beat; g.clear(); l.clear(); const hot = this.mode === 'solo' ? this.her.x : (this.me.x + this.her.x) / 2;
    for (const [i, c] of [0xff5a7a, 0xffc04a, 0x5ab0ff].entries()) { const x0 = 420 + i * 540, x = hot + Math.sin(b * .7 + i * 2.1) * 190; l.fillStyle(c, .1 + .05 * Math.sin(b * Math.PI + i)).fillTriangle(x0 - 14, 80, x0 + 14, 80, x - 210, 860).fillTriangle(x0 + 14, 80, x - 210, 860, x + 210, 860); }
    l.fillStyle(0xffe0a0, .16 + this.flash * .3).fillEllipse(this.her.x, this.her.y, 460, 110); if (this.mode !== 'solo') l.fillStyle(0xa0d0ff, .12 + this.flash * .3).fillEllipse(this.me.x, this.me.y, 420, 100);
    if (this.mode === 'yours' && this.i < YOURS.length) { const d = YOURS[this.i], q = 1 + .1 * Math.sin(this.t * 6); // the arrow to follow lies on the floor beside you; the coming ones queue at the top
      YOURS.slice(this.i, this.i + 5).forEach((e, k) => { const x = 760 + k * 100, y = 160; g.fillStyle(0x1a0c28, k ? .5 : .85).fillCircle(x, y, k ? 36 : 48); this.arrow(g, x, y, e, k ? 20 : 29, k ? 0xc8a8d8 : 0xffe07a, k ? .8 - k * .12 : 1); });
      if (d !== 'T' && this.onDir) { const [vx, vy] = VEC[d], x = this.me.x + vx * 250, y = this.me.y - 190 + vy * 300 + (vy > 0 ? -60 : -20); g.fillStyle(0xffe07a, .2).fillCircle(x, y, 74 * q); this.arrow(g, x, y, d, 44 * q, 0xffe07a, 1); } }
    const E = this.energy, D = this.me.y > this.her.y ? [this.her, this.me] : [this.me, this.her]; for (const o of D) o.draw(g, b, o === this.her ? E : this.mode === 'yours' ? .7 : .25);
    for (let i = 0; i < 26; i++) { const x = (i * 197 + this.t * 20) % W, y = (i * 131 + this.t * (40 + i % 5 * 14)) % 900; g.fillStyle(0xffffff, .5).fillCircle(x, y, 2 + i % 3); }
  }
}
