// 手势舞 · gesture dance. The camera reads your hand (MediaPipe gesture recogniser, loaded from a CDN at run time);
// it needs a camera, and the story can't go on without it (the festival's fireworks wait for the dance).
import Phaser from 'phaser';
import type { Mini } from './Arcade';
import { StageArt } from '../stageArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 5, ...x });
const GS = [
  { k: 'Open_Palm', e: '✋', n: '张开手' }, { k: 'Closed_Fist', e: '✊', n: '握拳' }, { k: 'Victory', e: '✌️', n: '比耶' },
  { k: 'Thumb_Up', e: '👍', n: '点赞' }, { k: 'Pointing_Up', e: '☝️', n: '食指朝上' },
  // added in the second part
  { k: 'Thumb_Down', e: '👎', n: '倒赞' },
  // two hands, in the last part
  { k: 'BOTH_OPEN', e: '🙌', n: '双手举高' }, { k: 'HEART', e: '💗', n: '双手比心' },
];
const POOL = [5, 6, 8]; // how many gestures each part of the song draws from
const BPM = 116, SPB = 60 / BPM;
// sung lyrics, one syllable per note of the Jingle Bells chorus (public domain). Pass 1: our own Chinese words; pass 2 (the drop): the 1857 English chorus.
const LYR_ZH = ['雪在下，雪在下，手举高一点', '握拳再张开，点赞给你，一起指向星空', '雪在下，雪在下，和你一起跳', '钟声响起来，冬夜不冷，圣诞快乐呀'];
// the chorus is original: one 4-bar hook, sung four times (lines 1 and 3 are the same; 2 and 4 answer), C – G – Am – F
const LYR_EN = ['比个耶，比个心，雪花落在你身上', 'Hey! Hey! 一起跳，跳到天亮也不停', '比个耶，比个心，雪花落在你身上', 'Hey! Hey! 一起跳，Mer-ry Christ-mas to you'];
const HOOK_A = 'E5:1 E5:1 G5:2 E5:1 E5:1 A5:2|G5:1 E5:1 D5:2 R:2 C5:1 D5:1|E5:2 D5:6|R:8';
const CHORUS = [HOOK_A, 'C6:2 C6:2 A5:1 G5:1 E5:2|G5:1 G5:1 A5:1 G5:1 E5:2 D5:2|C5:8|R:8', HOOK_A, 'C6:2 C6:2 A5:1 G5:1 E5:2|G5:1 A5:1 C6:2 A5:2 G5:2|C6:8|R:8'].join('|');
const POPCH = [[48, 55, 64], [43, 50, 59], [45, 52, 60], [41, 48, 57]]; // C G Am F, one chord per bar
const ZH_V: Record<string, string> = { 比: 'i', 个: 'e', 耶: 'e', 心: 'i', 花: 'a', 落: 'o', 身: 'e', 上: 'a', 到: 'a', 天: 'a', 亮: 'a', 也: 'e', 不: 'u', 停: 'i', 雪: 'e', 在: 'a', 下: 'a', 手: 'o', 举: 'u', 高: 'a', 一: 'i', 点: 'a', 握: 'o', 拳: 'a', 再: 'a', 张: 'a', 开: 'a', 赞: 'a', 给: 'e', 你: 'i', 起: 'i', 指: 'i', 向: 'a', 星: 'i', 空: 'o', 和: 'e', 跳: 'a', 钟: 'o', 声: 'e', 响: 'a', 来: 'a', 冬: 'o', 夜: 'e', 冷: 'e', 圣: 'e', 诞: 'a', 快: 'a', 乐: 'e', 呀: 'a' };
const FORM: Record<string, [number, number]> = { a: [800, 1200], e: [500, 1300], i: [300, 2300], o: [500, 850], u: [330, 800] };
// split a lyric line into sung syllables (CJK: one character each; English: words split at '-')
function syl(line: string) { // one syllable per Chinese character, or per hyphen-split English word; punctuation rides on the one before
  const out: { s: string; tail: string }[] = []; const re = /([\u4e00-\u9fff])|([A-Za-z']+)(-?)|([^\u4e00-\u9fffA-Za-z']+)/g; let m: RegExpExecArray | null;
  while ((m = re.exec(line))) { if (m[1]) out.push({ s: m[1], tail: '' }); else if (m[2]) out.push({ s: m[2], tail: m[3] || '' }); else if (out.length) out[out.length - 1].tail += m[4]; }
  return out; }
// an original 8-bar bell hook over four chords (C – Am – F – G), one note per half beat; 0 = rest
const HOOK = [76, 0, 79, 76, 74, 0, 72, 74, 76, 0, 76, 79, 81, 79, 76, 0, 72, 0, 76, 72, 69, 0, 72, 74, 74, 0, 71, 74, 79, 77, 74, 0];
const CH = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];

const WXTIP = '\n\n微信里打不开的话，点右上角的三个点，用浏览器打开再试。';
export class GestureDance implements Mini {
  art: StageArt; s: Phaser.Scene; done: (n: number, m: string) => void; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text; pool: Phaser.GameObjects.Text[] = [];
  mode: 'menu' | 'loading' | 'play' | 'end' = 'menu'; cam = false; video: HTMLVideoElement | null = null; stream: MediaStream | null = null; rec: any = null; seen = ''; seenT = 0; formed = -99; lastVid = -1;
  notes: { t: number; g: number; hit: number; first?: boolean }[] = []; tt = -3; beat = -1; score = 0; combo = 0; best = 0; perfect = 0; good = 0; judge = ''; jt = 0; keyG = -1; keyT = -9; dead = false;
  constructor(s: Phaser.Scene, done: any) {
    this.s = s; this.done = done; this.art = new StageArt(s, 0xb4a8d0, true); this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.big = s.add.text(W / 2, 460, '', F(40, '#ffffff', { align: 'center', lineSpacing: 14, wordWrap: { width: 1500 } })).setOrigin(.5);
    for (let i = 0; i < 40; i++) this.pool.push(s.add.text(0, 0, '', F(30)).setOrigin(.5).setVisible(false));
    const canCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !(window as any).claude;
    this.big.setText('手势舞\n\n跟着节拍，在手势图标落到圈里的那一刻，摆出同样的手势。\n先学五个：✋ 张开手 · ✊ 握拳 · ✌️ 比耶 · 👍 点赞 · ☝️ 食指朝上\n第二段加上 👎 倒赞；最后一段要用两只手：🙌 双手举高 · 💗 双手比心\n\n' + (canCam ? 'J  打开摄像头开始（画面只在你的设备上处理，不会上传）' : '这里打不开摄像头。\n' + ((window as any).__GUEST ? '没关系，点屏幕上方的跳过按钮就行。' : '手势舞必须用摄像头才能继续：请换一台带摄像头的电脑或手机，\n或者检查浏览器有没有禁止这个网页使用摄像头。\n\nEsc 先回到市集')) + '\n\nEsc 退出' + (canCam || !(window as any).__WX ? '' : WXTIP));
    BT().keyLegend && BT().keyLegend(canCam ? '<b>J</b> 打开摄像头 · <b>Esc</b> 退出' : '<b>Esc</b> 回到市集');
    (this as any).canCam = canCam;
  }
  starting = false;
  async startCam() { if (this.starting || this.stream || this.mode === 'end') return; this.starting = true; try { await this.startCam0(); } finally { this.starting = false; } }
  async startCam0() {
    this.mode = 'loading'; this.big.setText('正在打开摄像头、加载手势识别……\n（第一次大概要十几秒）');
    try {
      const v = document.createElement('video'); v.className = 'ovl'; v.playsInline = true; v.muted = true; v.style.cssText = 'position:fixed;right:2%;bottom:3%;width:22%;max-width:320px;border-radius:14px;transform:scaleX(-1);z-index:30;border:3px solid #ffd47a;box-shadow:0 6px 24px #0008';
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false }); if (this.dead) return this.stopCam();
      v.srcObject = this.stream; document.body.appendChild(v); await v.play(); this.video = v;
      // the recogniser ships with the game (assets/mediapipe, Apache 2.0); the public copies are only a fallback, e.g. when index.html is opened on its own
      const own = new URL('assets/mediapipe/', document.baseURI).href, cdn = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/';
      const load = async (lib: string, wasm: string, model: string) => {
        const mp: any = await import(/* @vite-ignore */ lib); if (this.dead) return null;
        const fs = await mp.FilesetResolver.forVisionTasks(wasm);
        const mk = (delegate: string) => mp.GestureRecognizer.createFromOptions(fs, { baseOptions: { modelAssetPath: model, delegate }, runningMode: 'VIDEO', numHands: 2 });
        try { return await mk('GPU'); } catch (e) { return await mk('CPU'); } // some phones have no usable GPU path
      };
      try { this.rec = await load(own + 'vision_bundle.js', own + 'wasm', own + 'gesture_recognizer.task'); }
      catch (e) { if (this.dead) return this.stopCam(); this.rec = await load(cdn + 'vision_bundle.mjs', cdn + 'wasm', 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'); }
      if (this.dead) return this.stopCam(); this.cam = true; this.begin();
    } catch (e) { this.stopCam(); this.big.setText('摄像头没打开（可能是没有点「允许」，或者网络加载不到识别模型）。\n' + ((window as any).__GUEST ? '可以按 J 再试一次，也可以点屏幕上方的跳过按钮。' : '手势舞必须用摄像头才能继续。\n\nJ  再试一次（浏览器问的时候点「允许」）· Esc 先回到市集') + ((window as any).__WX ? WXTIP : '')); this.mode = 'menu'; (this as any).camFail = true; BT().keyLegend && BT().keyLegend('<b>J</b> 再试一次 · <b>Esc</b> 回到市集'); }
  }
  skip() { (this.s as any).played = true; (this.s as any).lastScore = 0; (this.s as any).leave(); } // no camera: this part is skipped, scored 0
  stopCam() { try { this.stream?.getTracks().forEach(t => t.stop()); } catch (e) { } this.video?.remove(); this.video = null; this.stream = null; try { this.rec?.close(); } catch (e) { } this.rec = null; }
  begin() {
    this.mode = 'play'; BT().touchKeys && BT().touchKeys({ joy: false }); this.big.setText(''); this.tt = -3; const bt = BT();
    BT().keyLegend && BT().keyLegend('对着摄像头摆手势 · <b>Esc</b> 退出');
    // a prompt every two beats; from bar 9 on, some come one beat apart
    const R = new Phaser.Math.RandomDataGenerator(['dance' + Date.now()]); let prev = -1;
    for (let b = 8; b < 8 + 32 * 4; b++) { if (b % 32 === 30 || b % 32 === 31) continue; const want = b < 72 ? b % 2 === 0 : b < 104 ? (b % 2 === 0 || R.frac() < .5) : true; if (!want) continue;
      const pool = POOL[b < 72 ? 0 : b < 104 ? 1 : 2]; let gi; do { gi = R.between(0, pool - 1); if (pool > 5 && R.frac() < .45) gi = R.between(pool - 2, pool - 1); } while (gi === prev); prev = gi; this.notes.push({ t: b * SPB, g: gi, hit: 0 }); }
    // the first time each gesture appears it is easier: nothing else within two beats of it, a wider window, shown early and labelled "new"
    { const seen = new Set<number>(); for (const n of this.notes) if (!seen.has(n.g)) { seen.add(n.g); n.first = true; }
      this.notes = this.notes.filter(n => n.first || !this.notes.some(f => f.first && f !== n && Math.abs(f.t - n.t) < 2 * SPB - .01)); }
    const A = bt.AU; A.play('', .1); /* the market's waltz is a recording: it has to stop before the dance track starts */ A.cur = 'dance'; A.arr = null; if (A.c) { const gn = A.mus.gain; gn.cancelScheduledValues(A.c.currentTime); gn.setTargetAtTime(.65, A.c.currentTime, .05); }
  }
  warned = -1; jb: any = null; nb: AudioBuffer | null = null; voiceOn = true; lyr: Phaser.GameObjects.Text[] = []; lyrLine = -1;
  musicOld(b: number) { const bt = BT(), A = bt.AU, I = bt.INS, mf = bt.mf; if (!(A.ok && A.ok()) || b < 0) return; if (!this.jb) { const C = bt.CAROLS.jingle, P = bt.carolParse(C.mel), M: any = {}; P.notes.forEach((n: any) => M[n.s] = n); this.jb = { C, M, len: P.len }; }
    const bar = b >> 2, J = this.jb, jc = bt.CH[J.C.ch[bar % J.C.ch.length]], t0 = A.c.currentTime + .02, ch = jc ? [jc[0], jc[1] + 12, jc[2] + 12] : CH[bar % 4];
    I.kick(t0, .55); if (b % 2) { I.clap(t0, .22); I.snare(t0, .1); } if (b % 4 === 3) I.kick(t0 + SPB * .5, .3);
    for (let q = 0; q < 4; q++) I.hat(t0 + q * SPB / 4, q === 2 ? .1 : .035);
    I.bass(t0, mf(ch[0] - 12), SPB * .4, .16); I.bass(t0 + SPB * .5, mf(ch[0] - (b % 2 ? 5 : 0)), SPB * .35, .12); I.bass(t0 + SPB * .75, mf(ch[0]), SPB * .2, .1);
    if (b % 4 === 0) I.pad(t0, ch.map((m: number) => mf(m + 12)), SPB * 4, .018);
    // Jingle Bells (public domain) on bells, an octave up for the second half
    if (bar >= 2) for (let h = 0; h < 2; h++) { const n = J.M[((b - 8) * 2 + h + J.len * 4) % J.len]; if (n) I.bell(t0 + h * SPB / 2, mf(n.m + (bar >= 18 ? 12 : 0)), .065); if (n) I.box(t0 + h * SPB / 2, mf(n.m), .06); }
    if (bar >= 10 && b % 2 === 0) I.piano(t0 + SPB / 2, mf(ch[1] + 12), .05, .6);
  }
  // ---- the dance track: intro, a sung verse, a two-bar build, then the drop with the English chorus ----
  noise(t: number, dur: number, v: number, type: BiquadFilterType, f: number, f2?: number) { const A = BT().AU, c: AudioContext = A.c; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s2 = c.createBufferSource(); s2.buffer = this.nb; s2.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (f2 ? dur * .9 : .005)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s2.connect(fl); fl.connect(g); g.connect(A.mus); s2.start(t); s2.stop(t + dur + .05); }
  voice(t: number, f: number, dur: number, v: number, vowel: string) { // a little formant singer: two detuned saws through vowel filters, with vibrato
    const A = BT().AU, c: AudioContext = A.c, [f1, f2] = FORM[vowel] || FORM.a, g = c.createGain(), out = c.createGain(); out.gain.value = 1;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .012, t + Math.min(dur, .35)); lfo.connect(lg);
    const oscs = [0, 7].map(dt => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); o.detune.value = dt; lg.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + dur + .1); return o; });
    [[f1, 7, 1], [f2, 9, .55], [2600, 10, .18]].forEach(([fq, q, gn]) => { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; const gg = c.createGain(); gg.gain.value = gn * 3.2; g.connect(bp); bp.connect(gg); gg.connect(out); });
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setValueAtTime(v, t + Math.max(.04, dur - .06)); g.gain.linearRampToValueAtTime(0, t + dur);
    out.connect(A.mus); try { out.connect(A.rev); } catch (e) { } lfo.start(t); lfo.stop(t + dur + .1); oscs.length; }
  punch(t: number, v: number) { const A = BT().AU, c: AudioContext = A.c, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .38); o.connect(g); g.connect(A.mus); o.start(t); o.stop(t + .42); BT().INS.kick(t, v * .5); this.noise(t, .02, v * .25, 'highpass', 2500); }
  bass808(t: number, f: number, dur: number, v: number) { const A = BT().AU, c: AudioContext = A.c, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 2, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(A.mus); o.start(t); o.stop(t + dur + .05); }
  pump(t: number, freqs: number[], v: number) { const A = BT().AU, c: AudioContext = A.c; for (const f of freqs) for (const dt of [-8, 8]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + SPB * .55); g.gain.linearRampToValueAtTime(.0001, t + SPB * .98); o.connect(lp); lp.connect(g); g.connect(A.mus); o.start(t); o.stop(t + SPB); } }
  music(b: number) { const bt = BT(), A = bt.AU, I = bt.INS, mf = bt.mf; if (!(A.ok && A.ok()) || b < 0) return;
    if (!this.jb) { const C = bt.CAROLS.jingle, P = bt.carolParse(C.mel), M: any = {}; P.notes.forEach((n: any, i: number) => M[n.s] = Object.assign({ i }, n)); const sy = [LYR_ZH, LYR_EN].map(L => L.flatMap(l => syl(l))); const Q = bt.carolParse(CHORUS), M2: any = {}; Q.notes.forEach((n: any, i: number) => M2[n.s] = Object.assign({ i }, n)); this.jb = { C, M, len: P.len, sy, notes: P.notes, M2, notes2: Q.notes, len2: Q.len }; }
    const J = this.jb, bar = b >> 2, t0 = A.c.currentTime + .03, jc = bt.CH[J.C.ch[Math.max(0, bar - 2) % J.C.ch.length]] || [48, 52, 55], pc = POPCH[Math.max(0, bar - 18) % 4], ch = bar >= 18 && bar < 34 ? [pc[0], pc[1] + 12, pc[2] + 12] : [jc[0], jc[1] + 12, jc[2] + 12];
    const drop = bar >= 18 && bar < 34, verse = bar >= 2 && bar < 18, build = bar === 16 || bar === 17, end = bar >= 34;
    if (end) { if (b === 136) { I.kick(t0, .6); this.noise(t0, 2.5, .12, 'highpass', 3000); I.pad(t0, [ch[0] + 12, ch[1] + 12, ch[2] + 12].map(mf), 3, .03); } return; }
    // drums
    if (bar < 2) { if (b % 2 === 0) I.kick(t0, .45); for (let q = 0; q < 2; q++) I.hat(t0 + q * SPB / 2, .03); }
    else if (verse && !build) { this.punch(t0, .55); if (b % 4 === 1) this.punch(t0 + SPB * .75, .35); if (b % 2) { I.clap(t0, .24); I.snare(t0, .14); } for (let q = 0; q < 4; q++) I.hat(t0 + q * SPB / 4, q === 2 ? .08 : .035); }
    else if (build) { const k = (bar - 16) * 4 + (b % 4), n = k < 4 ? 2 : k < 6 ? 4 : 8; if (k === 7) { if (this.voiceOn) this.voice(t0, mf(67), SPB * .5, .22, 'e'); return; } /* one beat of silence, then the drop */ for (let q = 0; q < n; q++) I.snare(t0 + q * SPB / n, .06 + k * .016); if (k === 0) this.noise(t0, SPB * 8, .09, 'highpass', 400, 9000); if (k < 4) I.kick(t0, .45); }
    else if (drop) { this.punch(t0, .95); if (b % 2) { I.clap(t0, .34); I.snare(t0, .2); } if (bar % 4 === 3) { if (b % 4 === 0 || b % 4 === 2) { if (this.voiceOn) this.voice(t0, mf(64), SPB * .45, .26, 'e'); I.clap(t0, .3); } if (b % 4 === 3) for (let q = 0; q < 4; q++) I.snare(t0 + q * SPB / 4, .1 + q * .03); } I.hat(t0 + SPB / 2, .11); I.hat(t0 + SPB / 4, .03); I.hat(t0 + SPB * .75, .03); if (b % 16 === 0) this.noise(t0, 1.6, .1, 'highpass', 5000);
      this.bass808(t0 + SPB / 2, mf(ch[0] - 24), SPB * .45, .32); if (b % 4 === 3) this.bass808(t0 + SPB * .75, mf(ch[0] - 22), SPB * .22, .25);
      this.pump(t0, [mf(ch[0]), mf(ch[1]), mf(ch[2])], .022); }
    if (verse && !build) { I.bass(t0, mf(ch[0] - 12), SPB * .45, .13); I.bass(t0 + SPB / 2, mf(ch[0] - 12), SPB * .3, .09); if (b % 4 === 0) I.pad(t0, ch.map((m: number) => mf(m + 12)), SPB * 4, .014); }
    // the sung melody (two half-beat steps per beat)
    if (bar >= 2 && bar < 34) for (let h = 0; h < 2; h++) { const step = drop ? ((b - 72) * 2 + h) % J.len2 : ((b - 8) * 2 + h) % J.len, n = drop ? J.M2[step] : J.M[step]; if (!n) continue; const pass = drop ? 1 : 0, sy = J.sy[pass][n.i], tt = t0 + h * SPB / 2, dur = n.d * SPB / 2 * .92;
      if (this.voiceOn) this.voice(tt, mf(n.m - 12), dur, drop ? .22 : .17, (sy && (ZH_V[sy.s] || (sy.s.toLowerCase().match(/[aeiou]/) || [])[0])) || 'a');
      I.bell(tt, mf(n.m + 12), drop ? .03 : .025); if (drop) { I.lead(tt, mf(n.m), dur, .045); I.box(tt, mf(n.m), .04); } }
    // shout the next gesture one beat early, like a dance game caller
    // (no spoken call-outs: the gesture names are on screen)
  }
  say(_text: string) { /* no synthesized voice */ }
  phase(t = this.tt) { const b = t / SPB; return b < 72 ? 0 : b < 104 ? 1 : 2; }
  current(): number { // the gesture you are holding right now
    if (this.cam && this.s.time.now / 1000 - this.seenT < .5) { const i = GS.findIndex(x => x.k === this.seen); return i; }
    return -1;
  }
  update(dt: number) {
    const k = (this.s as any).keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT();
    if (this.mode === 'menu') { if (JD(k.SPACE) || JD(k.J)) { if ((this as any).canCam) this.startCam(); } this.draw(); return; }
    if (this.mode === 'loading') { this.draw(); return; }
    if (this.cam && this.rec && this.video && this.video.readyState >= 2 && this.video.currentTime !== this.lastVid) { this.lastVid = this.video.currentTime; try { const r = this.rec.recognizeForVideo(this.video, performance.now()); const G = (r && r.gestures) || [], LM = (r && r.landmarks) || [];
        let name = ''; const best = G.map((g: any) => g && g[0]).filter((c: any) => c && c.categoryName !== 'None' && c.score > .55).sort((a: any, b: any) => b.score - a.score)[0]; if (best) name = best.categoryName;
        if (LM.length >= 2) { const [A, B] = LM, dd = (p: any, q: any) => Math.hypot(p.x - q.x, p.y - q.y), cats = G.map((g: any) => g && g[0] && g[0].categoryName);
          if (cats[0] === 'Open_Palm' && cats[1] === 'Open_Palm') name = 'BOTH_OPEN';
          else if (dd(A[8], B[8]) < .09 && dd(A[4], B[4]) < .09 && A[8].y < A[4].y && B[8].y < B[4].y) name = 'HEART'; } // index tips touching above touching thumbs
        if (name) { if (name !== this.seen || this.s.time.now / 1000 - this.seenT > .5) this.formed = this.tt; this.seen = name; this.seenT = this.s.time.now / 1000; } } catch (e) { } }
    if (this.mode === 'play') {
      this.tt += dt; this.jt -= dt; const lat = (bt.G.lat || 0) + (this.cam ? .12 : 0), now = this.tt - lat;
      const b = Math.floor(this.tt / SPB); if (b > this.beat) { this.beat = b; this.music(b); }
      const cur = this.current();
      for (const n of this.notes) { if (n.hit) continue; const d = now - n.t;
        const fresh = n.first || this.formed >= n.t - .6 - lat; // a gesture must be made for this beat, not held from before (new gestures excepted)
        const lo = n.first ? -.7 : -.35, hi = n.first ? .8 : .45;
        if (d > lo && d < hi && cur === n.g && fresh) { n.hit = 1; const pf = Math.abs(d) < .15; if (pf) this.perfect++; else this.good++; this.combo++; this.best = Math.max(this.best, this.combo); this.score += (pf ? 100 : 60) + Math.min(50, this.combo * 2); this.judge = pf ? 'PERFECT' : 'GOOD'; this.jt = .5; if (cur === this.keyG) this.keyT = -9; }
        else if (d >= hi) { n.hit = 2; this.combo = 0; this.judge = 'MISS'; this.jt = .5; } }
      if (this.notes.length && now > this.notes[this.notes.length - 1].t + 1.5) { this.mode = 'end'; this.stopCam(); const all = this.notes.length, ok = this.perfect + this.good; bt.AU.sfx('crowd2', ok >= all * .5 ? 1 : .6); this.big.setText(`跳完了！\n\n跟上了 ${ok} / ${all} 个手势 · 最长连击 ${this.best}\nPERFECT ${this.perfect} · GOOD ${this.good}`); (window as any).__danceAcc = all ? ok / all : 0; this.done(this.score, ok >= all * .8 ? 'Dream：你跳得比我还齐！' : 'Dream：再来一遍，这次我放慢一点？'); bt.AU.play('fest', 1); }
    }
    this.draw();
  }
  draw() {
    const g = this.g, t = this.s.time.now / 1000; g.clear(); this.pool.forEach(p => p.setVisible(false)); let pi = 0; const P = (x: number, y: number, s: string, size = 30, c = '#ffffff') => { const o = this.pool[pi++]; if (o) o.setPosition(x, y).setText(s).setFontSize(size).setColor(c).setAlpha(1).setVisible(true); return o; };
    const A = this.art, R = A.ready, bt0 = this.mode === 'play' ? this.tt / SPB : t * BPM / 60; if (R) { const p = this.mode === 'play' ? Math.max(0, 1 - (((bt0 % 1) + 1) % 1) * 2.5) : 0; A.frame(t, bt0, 960, p * .5); } else g.fillStyle(0x1a1040, 1).fillRect(0, 0, W, H);
    // stage lights pulse on the beat
    const pulse = this.mode === 'play' ? Math.max(0, 1 - ((this.tt / SPB) % 1) * 2.5) : 0;
    if (!R) for (let i = 0; i < 6; i++) { g.fillStyle([0xff6a9a, 0x6ac8ff, 0xffd23a][i % 3], .08 + pulse * .12).fillTriangle(160 + i * 320, 0, 60 + i * 320, 900, 260 + i * 320, 900); }
    if (!R) g.fillStyle(0x2a1a50, 1).fillRect(0, 880, W, 200); else if (this.mode !== 'play') { const b = this.big.getBounds(); g.fillStyle(0x120a2a, .8).fillRoundedRect(b.x - 60, b.y - 44, b.width + 120, b.height + 88, 30); g.lineStyle(3, 0xffd890, .5).strokeRoundedRect(b.x - 60, b.y - 44, b.width + 120, b.height + 88, 30); }
    else { g.fillStyle(0x120a2a, .74).fillRect(0, 548, W, 212); g.fillStyle(0xffd890, .5).fillRect(0, 546, W, 3).fillRect(0, 760, W, 3); g.fillStyle(0x120a2a, .6).fillRoundedRect(280, 918, 1360, 84, 30).fillRoundedRect(150, 796, 540, 68, 24); }
    if (this.mode !== 'play') return;
    const LX = 420, LY = 640, PH = this.phase(), SPD = [520, 760, 900][PH], AHEAD = [4, 1.6, 1.2][PH]; // judgement circle and scroll speed (px/s)
    g.lineStyle(8, 0xffd47a, .9).strokeCircle(LX, LY, 86); g.fillStyle(0xffd47a, .12 + pulse * .2).fillCircle(LX, LY, 86);
    g.fillStyle(0xffffff, .06).fillRect(LX, LY - 70, W - LX, 140);
    const now = this.tt - (BT().G.lat || 0) - (this.cam ? .12 : 0);
    if (PH > 0) { const edge = LX + AHEAD * SPD; g.fillStyle(0x1a1040, .85).fillRect(edge, LY - 80, W - edge, 160); g.lineStyle(3, 0xff8ad8, .5 + .3 * Math.sin(t * 8)).lineBetween(edge, LY - 80, edge, LY + 80); }
    for (const n of this.notes) { const ahead = n.t - now, x = LX + ahead * SPD, lim = n.first ? Math.max(AHEAD, 3) : AHEAD; if (x < LX - 160 || ahead > lim || n.hit === 1) continue; const gs = GS[n.g], a = PH > 0 && !n.first ? Phaser.Math.Clamp((AHEAD - ahead) / .25, 0, 1) : 1; if (n.first && n.hit !== 2) { g.lineStyle(6, 0x9affb0, .8 + .2 * Math.sin(t * 10)).strokeCircle(x, LY, 80); P(x, LY - 112, '新动作！', 24, '#9affb0'); } g.fillStyle(n.hit === 2 ? 0x553344 : 0x3a2a7a, a).fillCircle(x, LY, 70); g.lineStyle(4, 0xffffff, .7 * a).strokeCircle(x, LY, 70); const e = P(x, LY - 4, gs.e, 64); e && e.setAlpha(a); const nn = P(x, LY + 104, gs.n, 26, '#e8dcff'); nn && nn.setAlpha(a); }
    // Dream dances the gesture that is due next
    const due = this.notes.find(n => !n.hit); const show = due ? GS[due.g] : null;
    const dx = 1500, dy = 330, bob = Math.sin(t * Math.PI * 2 * BPM / 60) * 12;
    if (R) A.podium(dx, 566, 430, bt0); else { g.fillStyle(0xe86a3a, 1).fillRoundedRect(dx - 70, dy - 40 + bob, 140, 220, 50); g.fillStyle(0xffe0c8, 1).fillCircle(dx, dy - 100 + bob, 62); g.fillStyle(0x2a1a1a, 1).fillEllipse(dx, dy - 140 + bob, 140, 60);
    g.fillStyle(0xd8303a, 1).fillRect(dx - 70, dy - 30 + bob, 140, 22); }
    const ex = R ? dx - 250 : dx - 150, sx = R ? dx - 470 : dx, sy = R ? 430 : dy + 200; // where the coming gesture and Dream's words stand
    const nextTwo = this.notes.find(n => !n.hit && (GS[n.g].k === 'BOTH_OPEN' || GS[n.g].k === 'HEART') && n.t - now < 3.2 && n.t - now > -.3);
    if (nextTwo) { const tw = GS[nextTwo.g]; const bw = 1240; g.fillStyle(0x3a1050, .92).fillRoundedRect(W / 2 - bw / 2, 150, bw, 96, 20); g.lineStyle(4, 0xff8ad8, .7 + .3 * Math.sin(t * 9)).strokeRoundedRect(W / 2 - bw / 2, 150, bw, 96, 20); P(W / 2, 198, tw.e + ' 双手动作来了：' + tw.n + '——两只手都放进画面里！', 28, '#ffd0f0'); if (this.warned !== nextTwo.t) { this.warned = nextTwo.t; BT().AU.sfx('charge', .8); } }
    const newSay = !!(due && due.first && PH > 0 && due.t - now < 3); if (newSay) { P(ex, dy - 110 + bob * 1.5, GS[due!.g].e, 90); P(sx, sy, 'Dream：新动作「' + GS[due!.g].n + '」，跟我做！', 28, '#9affb0'); }
    if (newSay) { } else if (show && PH === 0) { P(ex, dy - 110 + bob * 1.5, show.e, 90); P(sx, sy, 'Dream：下一个是「' + show.n + '」', 28, '#ffe7b0'); } else if (PH > 0) P(sx, sy, PH === 1 ? 'Dream：后面不提示啦，看准了再比！' : 'Dream：最后一段，一拍一个！', 28, '#ffb0d8');
    const said = R && this.pool.slice(0, pi).find(o => o.x === sx && o.y === sy); if (said) g.fillStyle(0x120a2a, .72).fillRoundedRect(sx - said.width / 2 - 28, sy - 32, said.width + 56, 64, 24);
    const cur = this.current(); P(LX, LY + 190, cur >= 0 ? '你现在：' + GS[cur].e + ' ' + GS[cur].n : '把手放进摄像头画面里', 30, '#ffffff');
    if (this.jt > 0) P(LX, LY - 170, this.judge, 56, this.judge === 'MISS' ? '#ff8a8a' : '#fff2a0');
    this.t.setText(`手势舞    分数 ${this.score}    连击 ${this.combo}    ${this.tt < 0 ? '准备……' + Math.ceil(-this.tt) : ''}`);
    this.karaoke();
  }
  karaoke() { // the current lyric line, sung syllables lit up
    if (!this.lyr.length) for (let i = 0; i < 24; i++) this.lyr.push(this.s.add.text(0, 0, '', F(40, '#ffffff')).setOrigin(0, .5).setVisible(false).setDepth(4));
    this.lyr.forEach(t => t.setVisible(false)); const J = this.jb; if (!J || this.mode !== 'play') return; const bp = this.tt / SPB, bar = Math.floor(bp / 4); if (bar < 2 || bar >= 34) return;
    const pass = bar >= 18 ? 1 : 0, step = pass ? Math.floor((bp - 72) * 2) % J.len2 : Math.floor((bp - 8) * 2) % J.len, line = Math.min(3, Math.floor((step / 8) / 4)), L = [LYR_ZH, LYR_EN][pass], start = L.slice(0, line).reduce((a: number, l: string) => a + syl(l).length, 0), sy = syl(L[line]);
    const cur = (pass ? J.notes2 : J.notes).filter((n: any) => n.s <= step).length - 1; let x = 0; const parts = sy.map((p, i) => { const t = this.lyr[i]; if (!t) return null; t.setText(p.s + p.tail).setColor(start + i <= cur ? '#ffd47a' : '#ffffff').setVisible(true); const w = t.width; const o = { t, x }; x += w - 8; return o; });
    const x0 = W / 2 - x / 2; parts.forEach(o => o && o.t.setPosition(x0 + o.x, 960)); }
  destroy() { this.lyr.forEach(t => t.destroy()); this.dead = true; this.stopCam(); this.art.drop(); this.g.destroy(); this.t.destroy(); this.big.destroy(); this.pool.forEach(p => p.destroy()); const bt = BT(); if (bt.AU.cur === 'dance') bt.AU.play('fest', 1); }
}
