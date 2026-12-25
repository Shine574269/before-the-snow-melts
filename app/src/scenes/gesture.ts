// 手势舞 · gesture dance. The camera reads your hand (MediaPipe gesture recogniser, loaded from a CDN at run time);
// without a camera — or inside the Claude page, which has no camera — keys 1–5 stand in for the five gestures.
import Phaser from 'phaser';
import type { Mini } from './Arcade';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 5, ...x });
const GS = [
  { k: 'Open_Palm', e: '✋', n: '张开手' }, { k: 'Closed_Fist', e: '✊', n: '握拳' }, { k: 'Victory', e: '✌️', n: '比耶' },
  { k: 'Thumb_Up', e: '👍', n: '点赞' }, { k: 'Pointing_Up', e: '☝️', n: '食指朝上' },
];
const BPM = 112, SPB = 60 / BPM;
// an original 8-bar bell hook over four chords (C – Am – F – G), one note per half beat; 0 = rest
const HOOK = [76, 0, 79, 76, 74, 0, 72, 74, 76, 0, 76, 79, 81, 79, 76, 0, 72, 0, 76, 72, 69, 0, 72, 74, 74, 0, 71, 74, 79, 77, 74, 0];
const CH = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];

export class GestureDance implements Mini {
  s: Phaser.Scene; done: (n: number, m: string) => void; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text; pool: Phaser.GameObjects.Text[] = [];
  mode: 'menu' | 'loading' | 'play' | 'end' = 'menu'; cam = false; video: HTMLVideoElement | null = null; stream: MediaStream | null = null; rec: any = null; seen = ''; seenT = 0; lastVid = -1;
  notes: { t: number; g: number; hit: number }[] = []; tt = -3; beat = -1; score = 0; combo = 0; best = 0; perfect = 0; good = 0; judge = ''; jt = 0; keyG = -1; keyT = -9; dead = false;
  constructor(s: Phaser.Scene, done: any) {
    this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.big = s.add.text(W / 2, 460, '', F(40, '#ffffff', { align: 'center', lineSpacing: 14, wordWrap: { width: 1500 } })).setOrigin(.5);
    for (let i = 0; i < 40; i++) this.pool.push(s.add.text(0, 0, '', F(30)).setOrigin(.5).setVisible(false));
    const canCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !(window as any).claude;
    this.big.setText('手势舞\n\n跟着节拍，在手势图标落到圈里的那一刻，摆出同样的手势。\n五个手势：✋ 张开手 · ✊ 握拳 · ✌️ 比耶 · 👍 点赞 · ☝️ 食指朝上\n\n' + (canCam ? 'J  用摄像头玩（画面只在你的电脑上处理，不会上传）\nK  用键盘玩（1–5 键代替五个手势）' : '这个页面用不了摄像头，用 1–5 键代替五个手势。\nJ  开始') + '\n\nEsc 退出');
    BT().keyLegend && BT().keyLegend(canCam ? '<b>J</b> 摄像头 · <b>K</b> 键盘 · <b>Esc</b> 退出' : '<b>J</b> 开始 · <b>1</b>–<b>5</b> 五个手势 · <b>Esc</b> 退出');
    (this as any).canCam = canCam;
  }
  async startCam() {
    this.mode = 'loading'; this.big.setText('正在打开摄像头、加载手势识别……\n（第一次大概要十几秒）');
    try {
      const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.style.cssText = 'position:fixed;right:2%;bottom:3%;width:22%;max-width:320px;border-radius:14px;transform:scaleX(-1);z-index:30;border:3px solid #ffd47a;box-shadow:0 6px 24px #0008';
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false }); if (this.dead) return this.stopCam();
      v.srcObject = this.stream; document.body.appendChild(v); await v.play(); this.video = v;
      const url = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
      const mp: any = await import(/* @vite-ignore */ url + '/vision_bundle.mjs'); if (this.dead) return this.stopCam();
      const fs = await mp.FilesetResolver.forVisionTasks(url + '/wasm');
      this.rec = await mp.GestureRecognizer.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task', delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 });
      if (this.dead) return this.stopCam(); this.cam = true; this.begin();
    } catch (e) { this.stopCam(); this.big.setText('摄像头没打开（可能是没有授权，或者网络加载不到识别模型）。\n改用键盘：1–5 键代替五个手势。\n\nJ  开始'); this.mode = 'menu'; (this as any).canCam = false; BT().keyLegend && BT().keyLegend('<b>J</b> 开始 · <b>1</b>–<b>5</b> 五个手势 · <b>Esc</b> 退出'); }
  }
  stopCam() { try { this.stream?.getTracks().forEach(t => t.stop()); } catch (e) { } this.video?.remove(); this.video = null; this.stream = null; try { this.rec?.close(); } catch (e) { } this.rec = null; }
  begin() {
    this.mode = 'play'; this.big.setText(''); this.tt = -3; const bt = BT();
    BT().keyLegend && BT().keyLegend(this.cam ? '对着摄像头摆手势 · 也可以按 <b>1</b>–<b>5</b> · <b>Esc</b> 退出' : '<b>1</b> ✋ · <b>2</b> ✊ · <b>3</b> ✌️ · <b>4</b> 👍 · <b>5</b> ☝️ · <b>Esc</b> 退出');
    // a prompt every two beats; from bar 9 on, some come one beat apart
    const R = new Phaser.Math.RandomDataGenerator(['dance' + Date.now()]); let prev = -1;
    for (let b = 8; b < 8 + 32 * 4; b += 2) { if (b % 32 === 30) continue; let gi; do { gi = R.between(0, 4); } while (gi === prev); prev = gi; this.notes.push({ t: b * SPB, g: gi, hit: 0 });
      if (b >= 72 && R.frac() < .3 && b % 8 === 4) { let g2; do { g2 = R.between(0, 4); } while (g2 === gi); this.notes.push({ t: (b + 1) * SPB, g: g2, hit: 0 }); prev = g2; } }
    const A = bt.AU; A.cur = 'dance'; A.arr = null; if (A.c) { const gn = A.mus.gain; gn.cancelScheduledValues(A.c.currentTime); gn.setTargetAtTime(.65, A.c.currentTime, .05); }
  }
  jb: any = null;
  music(b: number) { const bt = BT(), A = bt.AU, I = bt.INS, mf = bt.mf; if (!(A.ok && A.ok()) || b < 0) return; if (!this.jb) { const C = bt.CAROLS.jingle, P = bt.carolParse(C.mel), M: any = {}; P.notes.forEach((n: any) => M[n.s] = n); this.jb = { C, M, len: P.len }; }
    const bar = b >> 2, J = this.jb, jc = bt.CH[J.C.ch[bar % J.C.ch.length]], t0 = A.c.currentTime + .02, ch = jc ? [jc[0], jc[1] + 12, jc[2] + 12] : CH[bar % 4];
    I.kick(t0, .55); if (b % 2) { I.clap(t0, .22); I.snare(t0, .1); } if (b % 4 === 3) I.kick(t0 + SPB * .5, .3);
    for (let q = 0; q < 4; q++) I.hat(t0 + q * SPB / 4, q === 2 ? .1 : .035);
    I.bass(t0, mf(ch[0] - 12), SPB * .4, .16); I.bass(t0 + SPB * .5, mf(ch[0] - (b % 2 ? 5 : 0)), SPB * .35, .12); I.bass(t0 + SPB * .75, mf(ch[0]), SPB * .2, .1);
    if (b % 4 === 0) I.pad(t0, ch.map((m: number) => mf(m + 12)), SPB * 4, .018);
    // Jingle Bells (public domain) on bells, an octave up for the second half
    if (bar >= 2) for (let h = 0; h < 2; h++) { const n = J.M[((b - 8) * 2 + h + J.len * 4) % J.len]; if (n) I.bell(t0 + h * SPB / 2, mf(n.m + (bar >= 18 ? 12 : 0)), .065); if (n) I.box(t0 + h * SPB / 2, mf(n.m), .06); }
    if (bar >= 10 && b % 2 === 0) I.piano(t0 + SPB / 2, mf(ch[1] + 12), .05, .6);
  }
  current(): number { // the gesture you are holding right now
    if (this.s.time.now / 1000 - this.keyT < .45) return this.keyG;
    if (this.cam && this.s.time.now / 1000 - this.seenT < .5) { const i = GS.findIndex(x => x.k === this.seen); return i; }
    return -1;
  }
  update(dt: number) {
    const k = (this.s as any).keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT();
    const nums = [k.ONE, k.TWO, k.THREE, k.FOUR, k.FIVE]; nums.forEach((q: any, i: number) => { if (q && JD(q)) { this.keyG = i; this.keyT = this.s.time.now / 1000; } });
    if (this.mode === 'menu') { if (JD(k.J) || JD(k.SPACE) || JD(k.ENTER)) { if ((this as any).canCam) this.startCam(); else this.begin(); } else if (JD(k.K) && (this as any).canCam) this.begin(); this.draw(); return; }
    if (this.mode === 'loading') { this.draw(); return; }
    if (this.cam && this.rec && this.video && this.video.readyState >= 2 && this.video.currentTime !== this.lastVid) { this.lastVid = this.video.currentTime; try { const r = this.rec.recognizeForVideo(this.video, performance.now()); const c = r && r.gestures && r.gestures[0] && r.gestures[0][0]; if (c && c.categoryName !== 'None' && c.score > .55) { this.seen = c.categoryName; this.seenT = this.s.time.now / 1000; } } catch (e) { } }
    if (this.mode === 'play') {
      this.tt += dt; this.jt -= dt; const lat = (bt.G.lat || 0) + (this.cam ? .12 : 0), now = this.tt - lat;
      const b = Math.floor(this.tt / SPB); if (b > this.beat) { this.beat = b; this.music(b); }
      const cur = this.current();
      for (const n of this.notes) { if (n.hit) continue; const d = now - n.t;
        if (d > -.3 && d < .35 && cur === n.g) { n.hit = 1; const pf = Math.abs(d) < .15; if (pf) this.perfect++; else this.good++; this.combo++; this.best = Math.max(this.best, this.combo); this.score += (pf ? 100 : 60) + Math.min(50, this.combo * 2); this.judge = pf ? 'PERFECT' : 'GOOD'; this.jt = .5; if (cur === this.keyG) this.keyT = -9; }
        else if (d >= .35) { n.hit = 2; this.combo = 0; this.judge = 'MISS'; this.jt = .5; } }
      if (this.notes.length && now > this.notes[this.notes.length - 1].t + 1.5) { this.mode = 'end'; this.stopCam(); const all = this.notes.length, ok = this.perfect + this.good; this.big.setText(`跳完了！\n\n跟上了 ${ok} / ${all} 个手势 · 最长连击 ${this.best}\nPERFECT ${this.perfect} · GOOD ${this.good}`); this.done(this.score, ok >= all * .8 ? 'Dream：你跳得比我还齐！' : 'Dream：再来一遍，这次我放慢一点？'); bt.AU.play('fest', 1); }
    }
    this.draw();
  }
  draw() {
    const g = this.g, t = this.s.time.now / 1000; g.clear(); this.pool.forEach(p => p.setVisible(false)); let pi = 0; const P = (x: number, y: number, s: string, size = 30, c = '#ffffff') => { const o = this.pool[pi++]; if (o) o.setPosition(x, y).setText(s).setFontSize(size).setColor(c).setVisible(true); return o; };
    g.fillStyle(0x1a1040, 1).fillRect(0, 0, W, H);
    // stage lights pulse on the beat
    const pulse = this.mode === 'play' ? Math.max(0, 1 - ((this.tt / SPB) % 1) * 2.5) : 0;
    for (let i = 0; i < 6; i++) { g.fillStyle([0xff6a9a, 0x6ac8ff, 0xffd23a][i % 3], .08 + pulse * .12).fillTriangle(160 + i * 320, 0, 60 + i * 320, 900, 260 + i * 320, 900); }
    g.fillStyle(0x2a1a50, 1).fillRect(0, 880, W, 200);
    if (this.mode !== 'play') return;
    const LX = 420, LY = 640, SPD = 520; // judgement circle and scroll speed (px/s)
    g.lineStyle(8, 0xffd47a, .9).strokeCircle(LX, LY, 86); g.fillStyle(0xffd47a, .12 + pulse * .2).fillCircle(LX, LY, 86);
    g.fillStyle(0xffffff, .06).fillRect(LX, LY - 70, W - LX, 140);
    const now = this.tt - (BT().G.lat || 0) - (this.cam ? .12 : 0);
    for (const n of this.notes) { const x = LX + (n.t - now) * SPD; if (x < LX - 160 || x > W + 100 || n.hit === 1) continue; const gs = GS[n.g]; g.fillStyle(n.hit === 2 ? 0x553344 : 0x3a2a7a, 1).fillCircle(x, LY, 70); g.lineStyle(4, 0xffffff, .7).strokeCircle(x, LY, 70); P(x, LY - 4, gs.e, 64); P(x, LY + 104, gs.n, 26, '#e8dcff'); }
    // Dream dances the gesture that is due next
    const due = this.notes.find(n => !n.hit); const show = due ? GS[due.g] : null;
    const dx = 1500, dy = 560, bob = Math.sin(t * Math.PI * 2 * BPM / 60) * 12;
    g.fillStyle(0xe86a3a, 1).fillRoundedRect(dx - 70, dy - 40 + bob, 140, 220, 50); g.fillStyle(0xffe0c8, 1).fillCircle(dx, dy - 100 + bob, 62); g.fillStyle(0x2a1a1a, 1).fillEllipse(dx, dy - 140 + bob, 140, 60);
    g.fillStyle(0xd8303a, 1).fillRect(dx - 70, dy - 30 + bob, 140, 22);
    if (show) { P(dx + 130, dy - 190 + bob * 1.5, show.e, 90); P(dx, dy + 230, 'Dream：下一个是「' + show.n + '」', 28, '#ffe7b0'); }
    const cur = this.current(); P(LX, LY + 190, cur >= 0 ? '你现在：' + GS[cur].e + ' ' + GS[cur].n : (this.cam ? '把手放进摄像头画面里' : '按 1–5'), 30, '#ffffff');
    if (this.jt > 0) P(LX, LY - 170, this.judge, 56, this.judge === 'MISS' ? '#ff8a8a' : '#fff2a0');
    this.t.setText(`手势舞    分数 ${this.score}    连击 ${this.combo}    ${this.tt < 0 ? '准备……' + Math.ceil(-this.tt) : ''}`);
  }
  destroy() { this.dead = true; this.stopCam(); this.g.destroy(); this.t.destroy(); this.big.destroy(); this.pool.forEach(p => p.destroy()); const bt = BT(); if (bt.AU.cur === 'dance') bt.AU.play('fest', 1); }
}
