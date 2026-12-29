// 拉丁 · right after the gesture dance: Dream takes off the thick coat and dances a cha-cha (steps in latinDance.ts, figure in latinRig.ts), then takes you along.
// Forward, back, cha-cha-cha to the side; back, forward, cha-cha-cha to the other. You follow the lit arrow at your own pace; the steps themselves land on the music.
import Phaser from 'phaser';
import { celebrate } from '../fx';
import { StageArt } from '../stageArt';
import { Dancer } from '../latinRig';
import { solo, pair, together, SOLO_LEN, POSE_AT, YOURS, GAP, Dir } from '../latinDance';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CX = 960;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#1a0c28', strokeThickness: 6, align: 'center', ...x });
const VEC: Record<Dir, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0], T: [0, 0] };
const E8 = 60 / 116 / 2, FLOOR = 850, SOLO_X = 1000, SOLO_K = 5.2, KP = 4.3, ME_X = 836, HER_X = ME_X + GAP * KP; // E8: one eighth note in seconds, the unit of the dance
export class Latin extends Phaser.Scene {
  constructor() { super('Latin'); }
  from = ''; t = 0; e = -99; mode: 'solo' | 'yours' | 'talk' | 'end' = 'talk'; i = 0; miss = 0; finished = false; born = 0; was = ''; onTap: (() => void) | null = null; onDir: ((d: Dir) => void) | null = null; flash = 0; q: { at: number; e?: boolean; f: () => void }[] = []; freeze: number | null = null; stum = 0;
  buf: Record<string, AudioBuffer> = {}; src: AudioBufferSourceNode | null = null; gain: GainNode | null = null; t0 = 0; playing = ''; nextN = 0; vol = .75;
  art!: StageArt; me!: Dancer; her!: Dancer; g!: Phaser.GameObjects.Graphics; beams!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; call!: Phaser.GameObjects.Text; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; this.was = bt.AU.cur || ''; bt.AU.play('', .5);
    const bg = this.add.graphics(); bg.fillGradientStyle(0x1a1040, 0x1a1040, 0x54204a, 0x54204a, 1).fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) bg.fillStyle(0xffffff, .15 + Math.random() * .4).fillCircle(Math.random() * W, Math.random() * 420, 1 + Math.random() * 2);
    for (let i = 0; i < 40; i++) { const x = i * 50 + (i % 2) * 14, h = 40 + (i * 37) % 34; bg.fillStyle(0x120a24, .95).fillCircle(x, 560 - h, 25).fillRoundedRect(x - 30, 580 - h, 60, 120, 18); } // the crowd
    bg.fillStyle(0x3a2030, 1).fillRect(0, 590, W, 490); bg.fillStyle(0x8a5a44, 1).fillRect(0, 590, W, 12); for (let i = 0; i < 9; i++) bg.fillStyle(0x2e1826, 1).fillRect(0, 602 + i * 14 + i * i * 5, W, 3 + i * .5);
    for (let i = 0; i < 25; i++) { const x = i * 80, y = 74 + Math.sin(i / 24 * Math.PI * 4) * 16; bg.fillStyle([0xffd860, 0xff7a6a, 0x8fe0ff, 0x9aff9a][i % 4], 1).fillCircle(x, y, 10); }
    this.art = new StageArt(this); // the rendered stage; the drawing above is what shows until it is there
    this.beams = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD); this.g = this.add.graphics().setDepth(3);
    this.her = solo(); this.me = pair(bt.G.gender === 'f')[0]; void this.load2();
    this.call = this.add.text(CX, 170, '', F(76, '#ffe07a')).setOrigin(.5).setDepth(8);
    this.cap = this.add.text(CX, 908, '', F(34, '#fff4dc', { fontFamily: '"Wenkai","Kuaile",serif', strokeThickness: 0, backgroundColor: '#1a0c28d8', padding: { x: 28, y: 14 }, wordWrap: { width: 1240, useAdvancedWrap: true } })).setOrigin(.5, 0).setDepth(9).setVisible(false); // an empty line would still show its dark strip
    this.hint = this.add.text(CX, 1034, '', F(26, '#ffe7b0')).setOrigin(.5).setDepth(9);
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER', false);
    this.input.on('pointerdown', (p: any) => { if (this.onTap) { this.tapOnce(); return; } if (!this.onDir || this.off) return; const want = YOURS[this.i]; if (want === 'T') { this.onDir('T'); return; } const dx = p.x - (ME_X + HER_X) / 2, dy = (p.y - 620) * 1.3; if (Math.hypot(dx, dy) < 40) return; this.onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U'); });
    this.run();
  }
  get off() { const bt = BT(); return this.finished || (bt.paused && bt.paused()); }
  tapOnce() { if (this.off || this.time.now - this.born < 260) return; const f = this.onTap; if (f) { this.born = this.time.now; this.onTap = null; f(); } }
  hold(s: number) { return new Promise<void>(r => this.q.push({ at: this.t + s, f: r })); }
  keysFor(m: any, legend: string) { const bt = BT(); bt.touchKeys && bt.touchKeys({ joy: false, esc: null, ...m }); bt.keyLegend && bt.keyLegend(legend); }
  async lines(L: string[]) { this.keysFor({ jump: ['继续', 'Space'] }, '<b>空格</b> / 点击 继续'); this.hint.setText('空格 / 点一下 · 继续'); for (const l of L) { this.cap.setVisible(true).setText(l); await new Promise<void>(r => { this.onTap = r; }); } this.hint.setText(''); }
  shout(s: string) { this.call.setText(s).setScale(.7).setAlpha(1); this.tweens.killTweensOf(this.call); this.tweens.add({ targets: this.call, scale: 1, duration: 160, ease: 'Back.easeOut' }); this.tweens.add({ targets: this.call, alpha: 0, delay: 420, duration: 260 }); }
  word(d: Dir) { return { U: '前', D: '后', L: '恰恰恰！', R: '恰恰恰！', T: '转——！' }[d]; }
  // the dance runs on this.e, counted in eighth notes and kept on the music
  until(e: number) { return new Promise<void>(r => this.q.push({ at: e, e: true, f: r })); }
  async run() {
    this.mode = 'solo'; await this.hold(.5); await this.lines(['Dream 把厚外套和帽子往你怀里一塞。外套里面，是一条红裙子。', 'Dream：帮我拿一下。半分钟就好。']); this.cap.setVisible(false); this.keysFor({}, '看 Dream 跳');
    for (let i = 0; i < 40 && !this.buf.chacha && this.canLoad; i++) await this.hold(.1);
    this.start('chacha'); for (const b of [16, 24, 32, 40]) { void this.until(b + 2).then(() => this.shout('二')); void this.until(b + 4).then(() => this.shout('三')); void this.until(b + 6).then(() => this.shout('恰恰恰！')); }
    await this.until(POSE_AT); this.flash = 1; BT().AU.sfx('win', .4); BT().AU.sfx('crowd1', 1); celebrate(this, true); await this.until(SOLO_LEN + 2);
    await this.lines(['（台下安静了一秒，然后炸了。）', '你：……你刚才是在发光吗？', 'Dream：别光看，过来。跟着我：前、后、恰恰恰！', '（跟着亮起来的箭头走。不赶拍子，慢慢来。）']);
    this.cameras.main.fadeOut(180, 26, 12, 40); await this.hold(.22); const P = pair(BT().G.gender === 'f'); [this.me, this.her] = P; this.mode = 'yours'; this.start('chachaLoop'); this.cameras.main.fadeIn(260, 26, 12, 40);
    this.keysFor({ joy: true, jump: ['转', 'Space'] }, '<b>↑↓←→</b> 跟着箭头走 · <b>空格</b> 转圈'); this.cap.setVisible(true).setText('Dream：看箭头，别看脚！');
    for (this.i = 0; this.i < YOURS.length; this.i++) { const want = YOURS[this.i]; this.hint.setText(want === 'T' ? '空格 / 点一下 · 牵着 Dream 转一圈' : '方向键 / 点那一边 · ' + (this.i + 1) + ' / ' + YOURS.length); if (want === 'T') this.cap.setText('Dream：手抬高——带我转一圈！');
      await new Promise<void>(r => { this.onDir = d => { if (d === want) { this.onDir = null; r(); } else if (this.stum <= 0) { this.miss++; this.stum = 1; BT().AU.sfx('bubble', 1); this.cap.setText(['Dream：哎，那是我的脚！', 'Dream：反啦反啦，看箭头。', 'Dream：你是在踩雪还是在踩我？'][this.miss % 3]); } }; });
      const T = Math.ceil(this.e + 1.1), end = together(P, this.i, T, this.e); this.shout(this.word(want)); await this.until(want === 'T' ? end + .6 : end - .1); }
    this.hint.setText(''); this.mode = 'end'; this.flash = 1; celebrate(this, true); BT().AU.sfx('win', .5); BT().AU.sfx('crowd2', 1); BT().bond && BT().bond(2); await this.hold(1.2); this.setVol(.35);
    await this.lines([this.miss === 0 ? 'Dream：一次都没踩到我！你是不是偷偷学过？' : 'Dream：踩了我 ' + this.miss + ' 下。……不过最后那一圈，转得很好。', '你：是你带得好。', '（你把外套给 Dream 披上，帽子也扣好。）']); this.finish();
  }
  helpStep() { if (this.off) return; if (this.onTap) this.tapOnce(); else if (this.onDir) this.onDir(YOURS[this.i]); }
  finish() { if (this.finished) return; this.finished = true; this.stopMusic(); const bt = BT(); bt.touchKeys && bt.touchKeys(null); (window as any).__noClock = false; if (this.was) bt.AU.play(this.was, 1); if (this.from) { this.game.events.emit('overlay-done', { played: true }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  // the band: real congas, cowbell, guiro, shaker, piano, bass, flute, trumpets and violins, put together by tools/audio/chacha.py (an original piece, 116 beats a minute)
  canLoad = location.protocol !== 'file:';
  async load2() { if (!this.canLoad) return; const c = BT().AU.c as AudioContext; if (!c) { this.canLoad = false; return; } try { for (const n of ['chacha', 'chachaLoop']) { const r = await fetch('assets/audio/' + n + '.mp3'); if (!r.ok) throw 0; this.buf[n] = await c.decodeAudioData(await r.arrayBuffer()); } } catch (_) { this.canLoad = false; } }
  start(n: string) { this.stopMusic(); this.playing = n; this.e = 0; this.nextN = 0; this.play(); }
  play() { const A = BT().AU, c = A.c as AudioContext, b = this.buf[this.playing]; if (!b || !A.ok()) return; const s = c.createBufferSource(), g = c.createGain(), loop = this.playing === 'chachaLoop', off = (loop ? .25 + this.e % 64 * E8 : this.e * E8); if (off >= b.duration) return; s.buffer = b; if (loop) { s.loop = true; s.loopStart = .25; s.loopEnd = .25 + 64 * E8; } g.gain.value = this.vol; s.connect(g); g.connect(A.vm || A.sfxG); const t = c.currentTime + .05; s.start(t, off); this.t0 = t - this.e * E8 + Math.min(.2, (c as any).outputLatency || 0); this.src = s; this.gain = g; s.onended = () => { if (this.src === s) this.src = null; }; }
  setVol(v: number) { this.vol = v; if (this.gain) this.gain.gain.setTargetAtTime(v, BT().AU.c.currentTime, .3); }
  hush() { if (this.src) { const s = this.src; this.src = null; try { s.stop(); } catch (_) { } } }
  stopMusic() { this.hush(); this.playing = ''; this.vol = .75; }
  // only when the recording cannot be fetched (the page opened as a file): a small synth band in the same key and tempo
  band() {
    const A = BT().AU, c = A.c as AudioContext; if (!this.playing || this.buf[this.playing] || !c || !A.ok()) return; if (this.nextN < this.e - 1) this.nextN = Math.ceil(this.e);
    const v = this.vol * .6, tone = (ty: OscillatorType, m: number, t: number, d: number, a: number) => { const o = c.createOscillator(), e = c.createGain(); o.type = ty; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * v, t + .006); e.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(e); e.connect(A.sfxG); o.start(t); o.stop(t + d + .02); };
    const hiss = (t: number, d: number, a: number, f: number) => { if (!A.nb) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = A.nb; b.type = 'bandpass'; b.frequency.value = f; e.gain.setValueAtTime(a * v, t); e.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(b); b.connect(e); e.connect(A.sfxG); s.start(t, Math.random()); s.stop(t + d); };
    const CH = [[45, [60, 64, 69]], [50, [62, 65, 69]], [52, [62, 68, 71]], [45, [60, 64, 72]]] as [number, number[]][];
    while (this.nextN < this.e + .8) { const n = this.nextN++, b = n % 8, [root, up] = CH[(n >> 3) % 4], t = c.currentTime + Math.max(0, (n - this.e) * E8); if (this.playing === 'chacha' && n > POSE_AT) return; hiss(t, .045, b % 2 ? .22 : .12, 6500); if (b % 2 === 0) tone('square', 80, t, .09, b === 0 ? .06 : .035);
      if (b === 0 || b === 3 || b === 6) tone('triangle', root - (b === 6 ? 5 : 0), t, .34, .6); if (b === 1 || b === 3 || b === 4 || b === 6) for (const m of up) { tone('triangle', m, t, .22, .16); tone('sine', m + 12, t, .14, .08); } if (b === 6 || b === 7) hiss(t, .09, .4, 1500); if (b === 0) { hiss(t, .1, .4, 1500); tone('sine', 40, t, .16, .7); } }
  }
  update(_t: number, dms: number) {
    if (this.off) { this.hush(); return; } const dt = Math.min(dms / 1000, .05), K = this.keys, JD = Phaser.Input.Keyboard.JustDown, A = BT().AU; this.t += dt; this.flash = Math.max(0, this.flash - dt * 1.5); this.stum = Math.max(0, this.stum - dt * 2.4);
    if (this.playing) { this.e += Math.min(dms / 1000, this.src ? .25 : .05) / E8; if (this.src && A.ok()) { const d = (A.c.currentTime - this.t0) / E8 - this.e; this.e += Math.abs(d) > 1.5 ? d : d * .3; } else if (this.buf[this.playing] && A.ok() && !(this.playing === 'chacha' && this.e > SOLO_LEN)) this.play(); this.band(); }
    if (this.freeze !== null) this.e = this.freeze;
    const ready = (o: any) => o.at <= (o.e ? this.e : this.t), due = this.q.filter(ready); if (due.length) { this.q = this.q.filter(o => !due.includes(o)); due.forEach(o => o.f()); }
    const sp = JD(K.SPACE) || JD(K.ENTER), d: Dir | '' = JD(K.UP) || JD(K.W) ? 'U' : JD(K.DOWN) || JD(K.S) ? 'D' : JD(K.LEFT) || JD(K.A) ? 'L' : JD(K.RIGHT) || JD(K.D) ? 'R' : '';
    if (this.onTap) { if (sp) this.tapOnce(); } else if (this.onDir) { if (sp && YOURS[this.i] === 'T') this.onDir('T'); else if (d && YOURS[this.i] !== 'T') this.onDir(d); }
    this.paint();
  }
  arrow(g: Phaser.GameObjects.Graphics, x: number, y: number, d: Dir, s: number, c: number, a: number) { if (d === 'T') { g.lineStyle(s * .24, c, a).beginPath(); g.arc(x, y, s * .72, -2.2, 2.6); g.strokePath(); const e = 2.6, ex = x + Math.cos(e) * s * .72, ey = y + Math.sin(e) * s * .72; g.fillStyle(c, a).fillTriangle(ex - s * .4, ey + s * .16, ex + s * .36, ey + s * .26, ex - s * .04, ey - s * .46); return; }
    const an = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 }[d], R = (u: number, v: number) => ({ x: x + (u * Math.cos(an) - v * Math.sin(an)) * s, y: y + (u * Math.sin(an) + v * Math.cos(an)) * s }); g.fillStyle(c, a).fillPoints([R(1, 0), R(.1, -.85), R(.1, -.36), R(-.9, -.36), R(-.9, .36), R(.1, .36), R(.1, .85)] as any, true, true); }
  paint() {
    const g = this.g, l = this.beams, e = this.e, b = e / 2, one = this.mode === 'solo'; g.clear(); l.clear(); const at = Math.max(e, 0), hx = one ? SOLO_X + this.her.base(at)[0] * SOLO_K : HER_X + this.her.base(at)[0] * KP, mx = ME_X + this.me.base(at)[0] * KP, hot = one ? hx : (hx + mx) / 2;
    const R = this.art.ready; if (R) { this.art.frame(this.t, b, hot, this.flash); this.art.pool(0, hx, FLOOR + 4, 620, 170, 0xffe0a0, .5 + this.flash * .4); this.art.pool(1, mx, FLOOR + 4, 560, 150, 0xa0d0ff, one ? 0 : .42 + this.flash * .4); g.fillStyle(0x14081c, .34).fillEllipse(hx, FLOOR + 8, 190, 30); if (!one) g.fillEllipse(mx, FLOOR + 8, 190, 30); }
    else for (const [i, c] of [0xff5a7a, 0xffc04a, 0x5ab0ff].entries()) { const x0 = 420 + i * 540, x = hot + Math.sin(b * .35 + i * 2.1) * 190; l.fillStyle(c, .07 + .04 * Math.sin(b * Math.PI / 2 + i)).fillTriangle(x0 - 14, 80, x0 + 14, 80, x - 210, 860).fillTriangle(x0 + 14, 80, x - 210, 860, x + 210, 860); }
    if (!R) l.fillStyle(0xffe0a0, .14 + this.flash * .3).fillEllipse(hx, FLOOR + 6, 460, 110); if (!R && !one) l.fillStyle(0xa0d0ff, .12 + this.flash * .3).fillEllipse(mx, FLOOR + 6, 420, 100);
    if (this.mode === 'yours' && this.i < YOURS.length) { const q = this.onDir ? 1 + .1 * Math.sin(this.t * 6) : .9; YOURS.slice(this.i, this.i + 5).forEach((d, k) => { const x = k ? 1080 + (k - 1) * 84 : 960, y = 290; g.fillStyle(0x1a0c28, k ? .5 : .85).fillCircle(x, y, k ? 34 : 62 * q); this.arrow(g, x, y, d, k ? 18 : 38 * q, k ? 0xc8a8d8 : 0xffe07a, k ? .8 - k * .12 : this.onDir ? 1 : .5); }); }
    if (one) this.her.draw(g, SOLO_X, FLOOR, SOLO_K, at); else { const st = Math.sin(this.stum * 16) * this.stum * 14; this.me.draw(g, ME_X + st, FLOOR, KP, at); this.her.draw(g, HER_X, FLOOR, KP, at); }
    for (let i = 0; i < 26; i++) { const x = (i * 197 + this.t * 20) % W, y = (i * 131 + this.t * (40 + i % 5 * 14)) % 900; g.fillStyle(0xffffff, .5).fillCircle(x, y, 2 + i % 3); }
  }
}
