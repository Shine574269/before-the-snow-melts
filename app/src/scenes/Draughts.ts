// 国际跳棋 · the third door of the train opens when two passengers have finished a game: Dream plays you. Winning or losing makes no difference to the door.
// The rules are the international ones (10 x 10, draughts.ts). The story game is short: ten pieces each, twenty moves each, then the pieces are counted.
// Tap a lit piece, then a lit square. Dream explains the rules first (can be skipped), any move can be taken back, and she gives advice when asked.
import { alive } from '../art/alive';
import Phaser from 'phaser';
import { pics } from '../art/kit';
import { EASY } from '../core';
import { makeTownTextures } from '../townArt';
import { Board, Move, N, choose, count, keyOf, moves, place, play, setup, sideOf } from '../draughts';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CS = 88, BX = 100, BY = 100, PX = 1455; // the board, and the middle of the panel beside it
const SHORT = 20, SKIP = 25; // moves each in the short game; a full game is drawn after this many king moves each without a capture
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#0c1020', strokeThickness: 5, align: 'center', ...x });
const sx = (i: number) => BX + (i % N + .5) * CS, sy = (i: number) => BY + (Math.floor(i / N) + .5) * CS;
type Btn = { label: string; f: () => void; key?: string };
type Snap = { b: Board; quiet: number; seen: number; n: number };
type End = 'win' | 'lose' | 'draw';

export class Draughts extends Phaser.Scene {
  constructor() { super('Draughts'); }
  from = ''; t = 0; finished = false; born = 0; q: { at: number; f: () => void }[] = []; was = '';
  b: Board = new Int8Array(N * N); men = new Map<number, Phaser.GameObjects.Image>(); real = false; gone: Phaser.GameObjects.Image[] = [];
  legal: Move[] = []; path: number[] = []; mine = false; moving = false; last: number[] = []; tip: Move | null = null; cur = -1; keyb = false; answer: ((m: Move | null) => void) | null = null;
  hist: Snap[] = []; quiet = 0; seen: string[] = []; n = 0; full = false; keen = false; sure = false; playing = false; undone = 0; result: End | null = null; said = '';
  onTap: (() => void) | null = null; btns: { box: Phaser.GameObjects.Text; f: () => void; key?: string }[] = []; focus = -1;
  g!: Phaser.GameObjects.Graphics; cap!: Phaser.GameObjects.Text; hint!: Phaser.GameObjects.Text; title!: Phaser.GameObjects.Text; info!: Phaser.GameObjects.Text; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; makeTownTextures(this); this.was = bt.AU.cur || ''; bt.AU.play('calm', 1.5); this.drawnPieces();
    const bg = this.add.graphics(); this.drawnBoard(bg); this.real = false;
    pics(this, ['draughts', 'draughts_men'], full => { full('draughts', .1); bg.setVisible(false); const t = this.textures.get('draughts_men'); for (let k = 0; k < 4; k++) if (!t.has('m' + k)) t.add('m' + k, 0, k * 192, 0, 192, 192); this.real = true; this.men.forEach((im, i) => this.look(im, this.b[i])); });
    const me = bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe';
    alive(this.add.image(1755, 452, 'tDream').setOrigin(.5, 1).setScale(1.95).setDepth(3), { hop: true, walk: false }); alive(this.add.image(1755, 950, me).setOrigin(.5, 1).setScale(1.95).setDepth(3), { walk: false });
    this.g = this.add.graphics().setDepth(4);
    this.title = this.add.text(PX, 40, '国际跳棋', F(46, '#ffe7b0')).setOrigin(.5, 0).setDepth(6);
    this.cap = this.add.text(1060, 130, '', F(34, '#fff4dc', { align: 'left', lineSpacing: 7, strokeThickness: 0, backgroundColor: '#0c1020e0', padding: { x: 24, y: 16 }, fixedWidth: 570, wordWrap: { width: 520, useAdvancedWrap: true } })).setDepth(6);
    this.info = this.add.text(1060, 880, '', F(30, '#fff4dc', { align: 'left', lineSpacing: 6 })).setDepth(6);
    this.hint = this.add.text(PX, 1006, '', F(28, '#ffe7b0', { fontFamily: '"Fredoka","Kuaile",sans-serif' })).setOrigin(.5).setDepth(6);
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER,J,X,Z,Q,G', false);
    this.input.on('pointerdown', (p: any) => { this.keyb = false; if (this.off) return; if (this.onTap) this.tapOnce(); else this.touch(p.x, p.y); });
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null }); this.run();
  }
  get off() { const bt = BT(); return this.finished || (bt.paused && bt.paused()); }

  // ---- talking and waiting; everything runs on the scene's own clock, so a pause stops it too ----
  after(s: number, f: () => void) { this.q.push({ at: this.t + s, f }); }
  hold(s: number) { return new Promise<void>(r => this.after(s, r)); }
  tapOnce() { if (this.off || this.t - this.born < .25) return; const f = this.onTap; if (f) { this.born = this.t; this.onTap = null; f(); } }
  say(l: string) { let s = 34; this.cap.setFontSize(s).setText(l).setVisible(!!l); while (this.cap.height > 330 && s > 22) this.cap.setFontSize(--s); }
  legend(s: string) { const bt = BT(); bt.keyLegend && bt.keyLegend(s); }
  async lines(L: string[]) { this.legend('<b>空格</b> / 点击 继续'); this.hint.setText('空格 / 点一下 · 继续'); for (const l of L) { this.say(l); BT().AU.sfx('blip', 520); await new Promise<void>(r => { this.onTap = r; }); } this.hint.setText(''); }
  setBtns(L: Btn[], y = 520) {
    this.btns.forEach(b => b.box.destroy()); this.focus = -1;
    this.btns = L.map((b, i) => { const box = this.add.text(1060, y + i * 104, b.label, F(34, '#fff4dc', { strokeThickness: 0, backgroundColor: '#2a3c74', padding: { x: 10, y: 20 }, fixedWidth: 500 })).setDepth(7).setInteractive({ useHandCursor: true });
      let s = 34; while (s > 20 && this.wide(box) > 480) box.setFontSize(--s);
      box.on('pointerdown', (_p: any, _x: any, _y: any, e: any) => { e && e.stopPropagation(); this.keyb = false; this.pressBtn(i); }); return { box, f: b.f, key: b.key }; });
  }
  wide(t: Phaser.GameObjects.Text) { t.context.font = (t.style as any)._font; return t.context.measureText(t.text).width; }
  pressBtn(i: number) { const b = this.btns[i]; if (!b || this.off || this.onTap) return; BT().AU.sfx('click', .7); b.f(); }
  ask(L: string[]) { this.legend('<b>↑↓</b> 选 · <b>空格</b> / 点击 决定'); this.hint.setText('↑ ↓ 选 · 空格 / 点一下 决定'); return new Promise<number>(r => { this.setBtns(L.map((label, i) => ({ label, f: () => { this.setBtns([]); this.hint.setText(''); r(i); } }))); this.focus = 0; }); }

  // ---- the story of the scene ----
  async run() {
    if (!this.from) { // the memory arcade: choose the game
      this.b = setup(4); this.sync(); this.say('Dream：来一局？');
      const L = ['短局 · 每人 10 枚，20 步', '整盘 · 每人 20 枚']; if (!EASY) L.push('整盘 · Dream 认真下'); L.push('先教我规则');
      let k = await this.ask(L); if (k === L.length - 1) { await this.teach(); k = 0; } this.full = k > 0; this.keen = k === 2;
    } else {
      this.b = setup(2, 2); this.sync();
      await this.lines(['Dream：国际跳棋，十行十列，一共一百格，只走深色的格子。', 'Dream：你是蓝的，我是粉的。没下过也不要紧，我教你，三步就会。']);
      if (await this.ask(['教教我', '我会下，直接开始']) === 0) await this.teach();
    }
    if (this.finished) return;
    this.title.setText(this.full ? '国际跳棋 · 整盘' : '国际跳棋 · 短局');
    this.b = this.full ? setup(4) : setup(2, 2); this.last = []; this.sync();
    this.say(this.full ? 'Dream：整盘，每人二十枚。蓝棋先走，你来。' : 'Dream：短局，每人十枚，各走二十步。走完还没分出来，就数棋子，王算两枚。蓝棋先走，你来。');
    const r = this.result = await this.match(); await this.over(r);
  }
  async teach() {
    this.title.setText('先学三步');
    const one = async (b: Board, text: string, m: number) => { for (let i = 0; i < m; i++) { if (!i) { this.b = b; this.last = []; this.sync(); this.say(text); } const mv = await this.myMove(); if (mv) this.commit(mv); await this.hold(.35); } };
    await one(place([72, 76], [25, 29]), 'Dream：第一步，走。棋子只能斜着往前走，一次一格。\n点亮着的棋子，再点亮着的格子。', 1);
    await one(place([74, 76], [63, 43, 45, 67]), 'Dream：第二步，吃。对方的棋子紧挨着你，后面又空着，就跳过去吃掉它，往后吃也行。能接着跳，就一口气跳完。', 1);
    await this.lines(['Dream：记住两条。能吃的时候必须吃；有几种吃法，要选吃得最多的那种。所以刚才只有那一颗亮着。']);
    await one(place([12], [47, 45]), 'Dream：第三步，成王。棋子停在最远的那一行，就变成王。王可以斜着走很远，前后都行，隔着空格也能吃。\n先走到底，再用王吃一颗。', 2);
    await this.lines(['Dream：吃光对方的棋子，或者让对方一步都走不了，就赢了。', 'Dream：走错了可以悔棋，想不出来也可以问我。我会说实话的。']);
  }
  async match(): Promise<End> {
    this.hist = []; this.quiet = 0; this.n = 0; this.undone = 0; this.playing = true; this.seen = [keyOf(this.b, 1)];
    const lim = () => !this.full && this.n >= SHORT, tie = () => this.seen.filter(k => k === this.seen[this.seen.length - 1]).length >= 3 || this.quiet >= SKIP * 2;
    const done = (m: Move, side: 1 | -1) => { const man = Math.abs(this.b[m.path[0]]) === 1; this.quiet = m.caps.length || man ? 0 : this.quiet + 1; const k = this.b[m.path[m.path.length - 1]]; this.commit(m); this.seen.push(keyOf(this.b, -side as any)); return k; };
    for (;;) {
      if (!moves(this.b, 1).length) return this.close('lose');
      this.playBtns(); const snap: Snap = { b: this.b.slice() as Board, quiet: this.quiet, seen: this.seen.length, n: this.n }, m = await this.myMove();
      if (!m) { if (this.sure) return this.close('lose'); const s = this.hist.pop(); if (s) { this.b = s.b; this.quiet = s.quiet; this.seen.length = s.seen; this.n = s.n; this.last = []; this.undone++; this.sync(); this.say(this.undone === 1 ? 'Dream：可以悔。这步重来。' : 'Dream：又悔？行吧，雪还没化呢。'); } continue; }
      this.hist.push(snap); const king = this.kings(1); done(m, 1); this.n++; this.setBtns([]);
      if (!moves(this.b, -1).length) return this.close('win'); if (tie()) return this.close('draw');
      if (this.kings(1) > king) this.quip(['Dream：……你先成王了。', 'Dream：王！你小心点用，被我吃掉可惜。']); else if (m.caps.length > 1) this.quip(['Dream：一口气吃这么多？！', 'Dream：等一下，我没看见那条路。']); else if (m.caps.length) this.quip(['Dream：吃得好。', 'Dream：这颗我本来就想给你的。……真的。']);
      await this.hold(.75);
      const h = this.kings(-1), d = EASY ? choose(this.b, -1, 1, 160) : this.keen ? choose(this.b, -1, 5, 4) : choose(this.b, -1, 2, 75);
      await this.glide(d.path); done(d, -1);
      if (tie()) return this.close('draw');
      if (this.kings(-1) > h) this.quip(['Dream：到底啦，成王！', 'Dream：看，我也有王了。']); else if (d.caps.length > 1) this.quip(['Dream：连着吃！这叫一口气跳完。', 'Dream：嘿嘿，这条路我看了三步了。']); else if (d.caps.length) this.quip(['Dream：能吃必须吃，规则如此。', 'Dream：这颗归我啦。']); else if (moves(this.b, 1)[0]?.caps.length) this.quip(['Dream：到你了。看看有什么能吃的？', 'Dream：……我是不是送了你一颗。']); else if (this.n % 5 === 0) this.quip(['Dream：列车晃一下，棋子都不动，这棋盘是磁铁的。', 'Dream：别急，慢慢想。', 'Dream：边上的棋子不容易被吃，不过也少一条路。']);
      if (lim()) { const v = this.points(1) - this.points(-1); return this.close(v > 0 ? 'win' : v < 0 ? 'lose' : 'draw'); }
    }
  }
  close(r: End): End { this.playing = false; this.setBtns([]); return EASY && r === 'lose' ? 'draw' : r; } // the guest edition never loses
  points(s: 1 | -1) { return this.b.reduce((n, v) => n + (sideOf(v) === s ? Math.abs(v) : 0), 0); }
  kings(s: 1 | -1) { return this.b.reduce((n, v) => n + (v === 2 * s ? 1 : 0), 0); }
  quip(L: string[]) { const P = L.filter(l => l !== this.said); this.said = P[Math.floor(Math.random() * P.length)]; this.say(this.said); }
  async over(r: End) {
    const bt = BT(); this.title.setText(r === 'win' ? '你赢了！' : r === 'lose' ? 'Dream 赢了' : '和棋'); bt.AU.sfx(r === 'win' ? 'perfect' : 'ding', .8); await this.hold(.5);
    const counted = !this.full && this.n >= SHORT && moves(this.b, 1).length > 0 && count(this.b, -1) > 0 && !this.sure, L: string[] = [];
    if (counted) L.push(`二十步走完，数棋子：你 ${this.points(1)}，Dream ${this.points(-1)}。`);
    L.push(r === 'win' ? (this.undone > 2 ? `Dream：你赢了。……悔了 ${this.undone} 次棋，也算你赢。` : 'Dream：你赢了！最后那几步，我真的没看出来。') : r === 'lose' ? this.sure ? 'Dream：那这局就算我赢。下次可不许半路认输哦。' : 'Dream：我赢啦！不过中间有一步，我差点没接住。' : 'Dream：和棋。谁也别不服气。');
    await this.lines(L); this.finish();
  }
  finish() { if (this.finished) return; this.finished = true; const bt = BT(), r = this.result; bt.touchKeys && bt.touchKeys(null); (window as any).__noClock = false; if (this.was) bt.AU.play(this.was, 1);
    if (this.from) { this.game.events.emit('overlay-done', { played: true, result: r }); this.scene.stop(); this.scene.resume(this.from); }
    else if (bt.hall) bt.hall.end({ note: r === 'win' ? '你赢了！' : r === 'lose' ? '这次是 Dream 赢了。' : r === 'draw' ? '和棋。' : '' }); else (window as any).__toTitle && (window as any).__toTitle(); }

  // ---- your move: pick a piece, then follow the lit squares ----
  playBtns() {
    const L: Btn[] = []; if (this.hist.length) L.push({ label: '悔棋（Z）', key: 'Z', f: () => { if (this.mine && !this.moving && this.path.length < 2) { this.sure = false; this.reply(null); } } });
    L.push({ label: '问 Dream 怎么走（Q）', key: 'Q', f: () => { if (!this.mine || this.moving) return; const C = this.cands(), m = C.length === 1 || this.path.length > 1 ? C[0] : choose(this.b, 1, 4, 2); if (this.path.length < 2) this.path = []; this.tip = m; this.quip(['Dream：问对手怎么赢她？……好吧，看金色那条线。', 'Dream：我要是你，就走金色那条线。', 'Dream：说实话？走这里。']); } });
    L.push({ label: '认输（G）', key: 'G', f: () => { if (!this.mine || this.moving || this.path.length > 1) return; if (!this.sure) { this.sure = true; this.btns[this.btns.length - 1].box.setText('真的认输？再按一次').setBackgroundColor('#8a3040'); this.say('Dream：真的？这棋还没完呢。'); return; } this.reply(null); } });
    this.sure = false; this.setBtns(L);
  }
  reply(m: Move | null) { const f = this.answer; this.answer = null; this.mine = false; this.tip = null; if (m || !this.btns.length) this.sure = false; f && f(m); }
  myMove() { this.legal = moves(this.b, 1); this.path = []; this.mine = true; this.tip = null; if (this.cur < 0) this.cur = this.legal[0].path[0]; this.legend('<b>↑↓←→</b> 选 · <b>空格</b> 决定 · <b>X</b> 换一颗' + (this.playing ? ' · <b>Z</b> 悔棋 · <b>Q</b> 问 Dream' : '')); this.near(); this.help(); return new Promise<Move | null>(r => { this.answer = r; }); }
  help() { const cap = this.legal[0].caps.length; this.hint.setText(this.path.length ? '点亮着的格子落子 · 点别的棋子可以换' : cap ? '有子可吃，必须吃 · 点亮着的棋子' : '轮到你了 · 点亮着的棋子'); }
  cands() { const P = this.path; return this.legal.filter(m => P.every((s, i) => m.path[i] === s)); }
  spots(): number[] { const P = this.path; const T = P.length ? this.cands().map(m => m.path[P.length]).filter(i => i !== undefined) : [], S = P.length < 2 ? this.legal.map(m => m.path[0]) : []; return [...new Set([...T, ...S])]; }
  near() { const S = this.path.length ? [...new Set(this.cands().map(m => m.path[this.path.length]))] : this.spots(); if (S.length && !S.includes(this.cur)) this.cur = S.sort((a, b) => this.far(a, this.cur) - this.far(b, this.cur))[0]; }
  far(a: number, b: number) { return Math.hypot(sx(a) - sx(b), sy(a) - sy(b)); }
  touch(x: number, y: number) {
    if (!this.mine || this.moving || x < BX - 30 || x > BX + N * CS + 30 || y < BY - 30 || y > BY + N * CS + 30) return;
    const c = Phaser.Math.Clamp(Math.floor((x - BX) / CS), 0, N - 1), r = Phaser.Math.Clamp(Math.floor((y - BY) / CS), 0, N - 1), i = r * N + c, S = this.spots(); let to = i;
    if (!S.includes(i) && !this.b[i]) { const n = S.map(s => ({ s, d: Math.hypot(sx(s) - x, sy(s) - y) })).sort((a, b) => a.d - b.d)[0]; if (n && n.d < CS * .95) to = n.s; } // fingers are wide: a tap beside a lit square counts
    void this.pick(to);
  }
  async pick(i: number) {
    if (!this.mine || this.moving) return; const k = this.path.length, AU = BT().AU;
    if (k && this.cands().some(m => m.path[k] === i)) {
      this.moving = true; this.tip = null; this.setBtnsDim(); this.path.push(i); await this.glide(this.path.slice(-2));
      for (;;) { const C = this.cands(), nx = [...new Set(C.map(m => m.path[this.path.length]))]; if (nx.length !== 1 || nx[0] === undefined) break; this.path.push(nx[0]); await this.glide(this.path.slice(-2)); }
      this.moving = false; const m = this.cands().find(o => o.path.length === this.path.length); if (m) this.reply(m); else { this.near(); this.hint.setText('还能接着跳 · 选下一格'); } return;
    }
    if (k < 2 && this.legal.some(m => m.path[0] === i)) { this.path = [i]; this.cur = i; this.near(); AU.sfx('uiSelect'); this.help(); return; }
    if (k < 2 && sideOf(this.b[i]) === 1) { AU.sfx('uiErr', .6); this.say(this.legal[0].caps.length ? 'Dream：有子能吃的时候必须吃，还要选吃得最多的。看亮着的那颗。' : 'Dream：这颗现在走不动，换一颗亮着的。'); }
  }
  setBtnsDim() { this.btns.forEach(b => b.box.setAlpha(.45)); }
  // the piece hops along; the men it jumps over leave when the move is finished
  async glide(P: number[]) {
    const im = this.men.get(P[0]) || [...this.men.values()].find(o => (o as any)._at === P[0]); if (!im) return; im.setDepth(5.5); const s = CS / 192;
    for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], T = .2 + this.far(a, b) / CS * .045, t0 = this.t;
      await new Promise<void>(r => { const step = () => { const u = Math.min(1, (this.t - t0) / T), e = u * u * (3 - 2 * u), h = Math.sin(u * Math.PI); im.setPosition(sx(a) + (sx(b) - sx(a)) * e, sy(a) + (sy(b) - sy(a)) * e - h * 26).setScale(s * (1 + h * .16)); if (u < 1) this.after(0, step); else r(); }; step(); });
      (im as any)._at = b; BT().AU.sfx('uiDrop', 1.2); await this.hold(.06); }
    im.setDepth(5);
  }
  commit(m: Move) {
    const from = m.path[0], to = m.path[m.path.length - 1], im = this.men.get(from), was = this.b[from]; this.b = play(this.b, m); this.last = m.path.slice(); this.path = []; this.men.delete(from);
    for (const c of m.caps) { const d = this.men.get(c); this.men.delete(c); if (d) { this.gone.push(d); d.setDepth(5.2); } } if (m.caps.length) BT().AU.sfx('pickup', .7);
    if (im) { this.men.set(to, im); this.look(im, this.b[to]); im.setPosition(sx(to), sy(to)); if (this.b[to] !== was) BT().AU.sfx('ding', .8); }
  }
  sync() { this.men.forEach(i => i.destroy()); this.men.clear(); this.gone.forEach(i => i.destroy()); this.gone = []; for (let i = 0; i < N * N; i++) if (this.b[i]) { const im = this.add.image(sx(i), sy(i), 'drm0').setDepth(5); this.look(im, this.b[i]); this.men.set(i, im); } }
  look(im: Phaser.GameObjects.Image, v: number) { const k = (v > 0 ? 0 : 2) + (Math.abs(v) === 2 ? 1 : 0); if (this.real) im.setTexture('draughts_men', 'm' + k); else im.setTexture('drm' + k); im.setScale(CS / 192); }

  // guest edition's hint button: the next line, the first answer, or the best move
  helpStep() {
    if (this.off) return; if (this.onTap) { this.tapOnce(); return; } if (this.focus >= 0) { this.pressBtn(this.focus); return; } if (!this.mine || this.moving) return;
    if (this.path.length > 1) { void this.pick(this.cands()[0].path[this.path.length]); return; } const m = this.playing ? choose(this.b, 1, 4, 1) : this.legal[0]; this.path = [m.path[0]]; void this.pick(m.path[1]);
  }
  update(_t: number, dms: number) {
    if (this.off) return; const dt = Math.min(dms / 1000, .05), K = this.keys, JD = Phaser.Input.Keyboard.JustDown; this.t += dt;
    const due = this.q.filter(o => o.at <= this.t); if (due.length) { this.q = this.q.filter(o => o.at > this.t); due.sort((a, b) => a.at - b.at).forEach(o => o.f()); if (this.finished) return; }
    const go = JD(K.SPACE) || JD(K.ENTER) || JD(K.J), u = JD(K.UP) || JD(K.W), d = JD(K.DOWN) || JD(K.S), l = JD(K.LEFT) || JD(K.A), r = JD(K.RIGHT) || JD(K.D), x = JD(K.X), hot = ['Z', 'Q', 'G'].find(k => JD(K[k]));
    if (go || u || d || l || r) this.keyb = true;
    if (this.onTap) { if (go) this.tapOnce(); }
    else if (this.focus >= 0) { if (u || d) { this.focus = (this.focus + (d ? 1 : -1) + this.btns.length) % this.btns.length; BT().AU.sfx('uiHover'); } if (go) this.pressBtn(this.focus); }
    else if (hot) { const i = this.btns.findIndex(b => b.key === hot); if (i >= 0) this.pressBtn(i); }
    else if (this.mine && !this.moving) {
      if (x && this.path.length === 1) { this.path = []; this.help(); this.near(); }
      const dx = (r ? 1 : 0) - (l ? 1 : 0), dy = (d ? 1 : 0) - (u ? 1 : 0);
      if (dx || dy) { const S = this.spots().filter(s => s !== this.cur).map(s => { const a = (sx(s) - sx(this.cur)) / CS, b = (sy(s) - sy(this.cur)) / CS, f = a * dx + b * dy, side = Math.abs(a * dy) + Math.abs(b * dx); return { s, f, v: f + side * 1.6 }; }).filter(o => o.f > 0).sort((a, b) => a.v - b.v); if (S.length) { this.cur = S[0].s; BT().AU.sfx('uiHover'); } }
      if (go) void this.pick(this.cur);
    }
    for (const im of this.gone) { im.alpha -= dt * 3; im.setScale(im.scaleX * (1 - dt * 1.5)); } this.gone = this.gone.filter(im => im.alpha > 0 || (im.destroy(), false));
    this.btns.forEach((b, i) => { if (this.focus >= 0) b.box.setBackgroundColor(i === this.focus ? '#4a68b8' : '#2a3c74'); });
    const n = this.n + 1, a = count(this.b, 1), z = count(this.b, -1); this.info.setText(!this.playing ? '' : this.full ? `第 ${n} 步\n你 ${a} 枚 · Dream ${z} 枚` : `第 ${Math.min(SHORT, n)} / ${SHORT} 步\n你 ${a} 枚 · Dream ${z} 枚`);
    this.paint();
  }

  // ---- drawing ----
  paint() {
    const g = this.g, q = .5 + .5 * Math.sin(this.t * 5), sq = (i: number, c: number, a: number) => g.fillStyle(c, a).fillRect(sx(i) - CS / 2 + 2, sy(i) - CS / 2 + 2, CS - 4, CS - 4); g.clear();
    if (this.last.length) { sq(this.last[0], 0xffe7b0, .16); sq(this.last[this.last.length - 1], 0xffe7b0, .26); }
    if (!this.mine) return;
    const P = this.path;
    if (!this.moving) {
      if (!P.length) for (const s of new Set(this.legal.map(m => m.path[0]))) { sq(s, 0xffd860, .22 + .2 * q); g.lineStyle(5, 0xffe890, .65 + .35 * q).strokeRect(sx(s) - CS / 2 + 4, sy(s) - CS / 2 + 4, CS - 8, CS - 8); }
      else { const at = P[P.length - 1]; sq(at, 0xffd860, .5); for (const s of new Set(this.cands().map(m => m.path[P.length]))) { sq(s, 0x7fe0a0, .3 + .2 * q); g.fillStyle(0xc8ffd8, .95).fillCircle(sx(s), sy(s), 13 + q * 4); g.lineStyle(4, 0xc8ffd8, .8).strokeCircle(sx(s), sy(s), 27); } }
      if (this.keyb) g.lineStyle(7, 0xffffff, .95).strokeRect(sx(this.cur) - CS / 2 + 1, sy(this.cur) - CS / 2 + 1, CS - 2, CS - 2);
    }
    if (this.tip) { const T = this.tip.path; for (let i = Math.max(1, P.length); i < T.length; i++) { const a = T[i - 1], b = T[i]; g.lineStyle(18, 0x2a1a00, .55).lineBetween(sx(a), sy(a), sx(b), sy(b)); g.lineStyle(10, 0xffd040, 1).lineBetween(sx(a), sy(a), sx(b), sy(b)); g.fillStyle(0xffd040, 1).fillCircle(sx(b), sy(b), 20); } }
  }
  // stand-ins until the rendered pictures have loaded, or where they cannot be used
  drawnBoard(g: Phaser.GameObjects.Graphics) {
    g.fillGradientStyle(0x141a34, 0x141a34, 0x2a2030, 0x2a2030, 1).fillRect(0, 0, W, H); g.fillStyle(0x4a2414, 1).fillRoundedRect(BX - 34, BY - 34, N * CS + 68, N * CS + 68, 18);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) g.fillStyle((r + c) % 2 ? 0x6b4028 : 0xe6cfa4, 1).fillRect(BX + c * CS, BY + r * CS, CS, CS);
  }
  drawnPieces() {
    const C = [['#4a8ee0', '#1c4c94', '#d8ecff'], ['#f08cb4', '#a83c68', '#fff0f6']];
    for (let k = 0; k < 4; k++) { const key = 'drm' + k; if (this.textures.exists(key)) continue; const t = this.textures.createCanvas(key, 192, 192)!, g = t.getContext(), [a, b, w] = C[k >> 1];
      const disc = (y: number) => { g.fillStyle = b; g.beginPath(); g.arc(96, y + 9, 74, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(96, y, 74, 0, 7); g.fill(); g.strokeStyle = w; g.lineWidth = 5; g.beginPath(); g.arc(96, y, 54, 0, 7); g.stroke(); };
      disc(96); g.fillStyle = w; if (k % 2) { disc(82); g.fillStyle = '#ffd860'; g.beginPath(); for (const [x, y] of [[62, 106], [56, 62], [78, 80], [96, 50], [114, 80], [136, 62], [130, 106]]) g.lineTo(x, y); g.closePath(); g.fill(); } t.refresh(); }
  }
}
