// 圣诞游戏厅 · the Christmas arcade: one small game of each kind (tile-link, match-3, snake, hop, bumper cars, cards with
// Dream as your partner, gesture dance). Opened from a stall at the Christmas market, or from the title screen.
import Phaser from 'phaser';
import { plate, calm } from '../art/kit';
import { MiniArt, booth } from '../art/miniArt';
import { makeTownTextures } from '../townArt';
import { celebrate } from '../fx';
import { EASY } from '../core';
import { GestureDance } from './gesture';
import { Memory, Quiz, MATH, FillQuiz, RIDDLE_FILL } from './arcade2';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 5, ...x });
// in the story each game is played for a set number of levels (keeps the night's pace); without a cap, all of them
export const capOf = (s: any, total: number) => s && s.cap ? Math.min(s.cap, total) : total;
// open one of these games from a story scene and wait for it (the story pauses, the run clock stops, then both resume)
export function playMini(scene: Phaser.Scene, only: string, cap = 0): Promise<{ played: boolean; score: number; msg: string }> {
  (window as any).__noClock = true; const from = scene.scene.key, bt = BT(), prevMus = bt.AU.cur;
  return new Promise(res => { scene.game.events.once('arcade-done', (r: any) => { (window as any).__noClock = false; if (prevMus && bt.AU.cur !== prevMus) { bt.AU.cur = ''; bt.AU.play(prevMus, 1); } res(r || { played: false, score: 0, msg: '' }); }); scene.scene.pause(); scene.scene.launch('Arcade', { from, only, cap }); scene.scene.bringToTop('Arcade'); });
}
// a game the story needs: if you leave it with Esc before finishing, you're asked to have another go
export async function requireMini(scene: Phaser.Scene, only: string, cap = 0, again = 'yao|这个得玩完才能往下走哦——再来一次？') { if (BT().hall) return { played: true, score: 0, msg: '' }; /* in the hall every small game has its own card */ let r = await playMini(scene, only, cap); while (!r.played) { await BT().say([again]); r = await playMini(scene, only, cap); } if (BT().G.run) BT().G.run.pts = (BT().G.run.pts || 0) + (r.score || 0); return r; }
export interface Mini { update(dt: number): void; destroy(): void }
// eight little Christmas pictures, shared by the tile games
export function icon(g: Phaser.GameObjects.Graphics, k: number, x: number, y: number, s = 1) {
  const S = (v: number) => v * s;
  switch (k % 8) {
    case 0: g.fillStyle(0x2f9a4a, 1).fillTriangle(x, y - S(30), x - S(24), y + S(8), x + S(24), y + S(8)).fillTriangle(x, y - S(12), x - S(28), y + S(24), x + S(28), y + S(24)); g.fillStyle(0x8a5a3a, 1).fillRect(x - S(5), y + S(24), S(10), S(8)); g.fillStyle(0xffd23a, 1).fillCircle(x, y - S(30), S(5)); break;
    case 1: g.fillStyle(0xffd23a, 1); { const p: { x: number; y: number }[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? S(12) : S(28); p.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }); } g.fillPoints(p, true); } break;
    case 2: g.fillStyle(0xe84a5a, 1).fillRoundedRect(x - S(24), y - S(16), S(48), S(40), S(5)); g.fillStyle(0xffd23a, 1).fillRect(x - S(4), y - S(16), S(8), S(40)).fillRect(x - S(24), y, S(48), S(7)); g.fillCircle(x - S(8), y - S(20), S(7)).fillCircle(x + S(8), y - S(20), S(7)); break;
    case 3: g.fillStyle(0xffd23a, 1).fillCircle(x, y - S(18), S(6)); g.fillStyle(0xe8b23a, 1).fillTriangle(x - S(24), y + S(18), x + S(24), y + S(18), x, y - S(18)); g.fillCircle(x, y - S(2), S(16)); g.fillStyle(0x8a5a1a, 1).fillCircle(x, y + S(20), S(6)); break;
    case 4: g.lineStyle(S(10), 0xffffff, 1); g.beginPath(); g.arc(x + S(8), y - S(14), S(12), Math.PI, 0, false); g.strokePath(); g.lineBetween(x + S(20), y - S(14), x + S(20), y + S(28)); g.lineStyle(S(4), 0xe8303a, 1); for (let i = 0; i < 4; i++) g.lineBetween(x + S(15), y - S(4) + i * S(9), x + S(25), y + i * S(9)); break;
    case 5: g.lineStyle(S(5), 0xbfe8ff, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.lineBetween(x - Math.cos(a) * S(26), y - Math.sin(a) * S(26), x + Math.cos(a) * S(26), y + Math.sin(a) * S(26)); } g.fillStyle(0xffffff, 1).fillCircle(x, y, S(6)); break;
    case 6: g.fillStyle(0xe8303a, 1).fillRoundedRect(x - S(12), y - S(28), S(22), S(40), S(4)).fillRoundedRect(x - S(12), y + S(4), S(34), S(20), S(9)); g.fillStyle(0xffffff, 1).fillRect(x - S(14), y - S(30), S(26), S(10)); break;
    case 7: g.fillStyle(0x6a8ad8, 1).fillRoundedRect(x - S(20), y - S(22), S(34), S(42), S(13)).fillRoundedRect(x + S(6), y - S(12), S(16), S(20), S(8)); g.fillStyle(0xffffff, 1).fillRect(x - S(22), y + S(14), S(38), S(10)); break;
  }
}
const ICON_N = ['圣诞树', '星星', '礼物', '铃铛', '拐杖糖', '雪花', '袜子', '手套'];
const GAMES = [
  { k: 'link', n: '连连看', d: '一样的图案、路线最多拐两个弯就能连掉。六关计时，越快分越高，最后给评级。', col: 0x4ac0ff },
  { k: 'match', n: '消消乐', d: '八关，每关有目标：分数、收集、打碎冰块。四连出条纹、L/T 出炸弹、五连出彩虹。', col: 0xff8ad8 },
  { k: 'snake', n: '贪吃蛇', d: '吃热可可变长，捡道具，躲雪人。六关，每关更快、雪人更多。', col: 0x8affb0 },
  { k: 'hop', n: '跳礼盒', d: '按住空格蓄力，松开起跳，落在下一个礼物盒上。六关，盒子越来越小、越来越远，后面还会移动。', col: 0xffd23a },
  { k: 'bump', n: '碰碰车', d: 'Dream 和你一队，一轮 60 秒，去撞对面两辆车。', col: 0xff9a5a },
  { k: 'cards', n: '对家打牌', d: '你和 Dream 是对家一队，三局两胜；每局 13 墩里拿下 7 墩就赢这一局。', col: 0xc8a0ff },
  { k: 'memory', n: '翻牌记忆', d: '翻开两张一样的图案就消掉。五关，牌越来越多、偷看时间越来越短，后两关翻错还会换牌。', col: 0x8ad8ff },
  { k: 'math', n: '圣诞奥数', d: '奥数难题：鸡兔同笼、周期、同余、抽屉原理、裂项……两轮八题，答得越快分越高。', col: 0xffb070 },
  { k: 'riddle', n: '脑筋急转弯', d: '填空题：自己打字回答，两轮八道。答错一次给提示。', col: 0xb0ff8a },
  { k: 'dance', n: '手势舞', d: '跟着节拍做手势：摄像头认你的手（没摄像头就用 1–5 键）。', col: 0xff6a7a },
];
const MAINLINE = ['dance', 'bump', 'cards']; // played in the story (festival stage, bumper rink, dawn waiting room), so not offered in the arcade
// what the on-screen buttons do in each game on a phone (they send these keys); games you play by tapping only keep the exit button
const TOUCH_KEYS: Record<string, any> = {
  snake: { four: true }, hop: { joy: false, jump: ['蓄力', 'Space'] }, bump: { jump: ['油门', 'ArrowUp'], shoot: ['倒车', 'ArrowDown'] },
  cards: { joy: false, throw: ['规则', 'KeyR'] }, link: { joy: false, throw: ['提示', 'KeyH'] }, match: { joy: false }, memory: { joy: false }, math: { joy: false }, riddle: { joy: false }, dance: { joy: false, shoot: ['开始', 'KeyJ'] },
};
const HUB = GAMES.filter(g => !MAINLINE.includes(g.k));

// each mini-game has its own original loop
const GAME_MUS: Record<string, string> = { match: 'candy', link: 'tiles', snake: 'slither', hop: 'spring', memory: 'recall', math: 'think', riddle: 'think', cards: 'deal', bump: 'crash' };
export class Arcade extends Phaser.Scene {
  constructor() { super('Arcade'); }
  tok = 0; only = ''; played = false; lastScore = 0; lastMsg = ''; cap = 0; from = ''; sel = 0; g!: Phaser.GameObjects.Graphics; texts: Phaser.GameObjects.Text[] = []; mini: Mini | null = null; keys: any; best: Record<string, number> = {}; hint!: Phaser.GameObjects.Text;
  init(d: any) { this.from = d && d.from || ''; this.only = d && d.only || ''; this.cap = d && d.cap || 0; this.played = false; this.res = null; }
  create() {
    const bt = BT(); this.tok = bt.tok ? bt.tok() : 0; makeTownTextures(this); this.mini = null; this.texts = []; this.best = bt.G.arcade || {};
    this.add.rectangle(0, 0, W, H, 0x1a1236).setOrigin(0); if (!['snake', 'bump', 'dance'].includes(this.only)) booth(this, .5); this.g = this.add.graphics();
    this.events.once('shutdown', () => { const m = this.mini; this.mini = null; try { m?.destroy(); } catch (e) { } document.querySelectorAll('body > .ovl').forEach(e => e.remove()); }); // left through the pause menu: answer boxes and the camera must go too
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,J,K,L,E,Q,V,SPACE,ENTER,ESC,BACKSPACE,H,Z,R,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE', false);
    this.texts.push(this.add.text(140, 60, '圣诞游戏厅', F(64, '#ffe7b0')).setOrigin(0, 0));
    HUB.forEach((gm, i) => { const x = 330 + (i % 4) * 420, y = 300 + Math.floor(i / 4) * 360; { const nm = this.add.text(x, y + 66, gm.n, F(38)).setOrigin(.5); for (let fs = 38; nm.width > 350 && fs > 22; fs -= 2) nm.setFontSize(fs); this.texts.push(nm); } this.texts.push(this.add.text(x, y + 102, '', F(21, '#c8d4f0', { align: 'center', wordWrap: { width: 340, useAdvancedWrap: true } })).setOrigin(.5, 0)); });
    this.hint = this.add.text(W / 2, 1010, '←→↑↓ 选游戏 · 空格 开始 · Esc ' + (this.from ? '回到市集' : '回标题'), F(26, '#9fb0d8')).setOrigin(.5); this.texts.push(this.hint);
    if (this.from === 'Festival') { const n = (bt.G.arcadeP || []).filter((k: string) => !MAINLINE.includes(k)).length; this.texts.push(this.add.text(W / 2, 150, n >= 3 ? '已经玩过 3 种，奖券拿到啦——想玩就继续玩' : `玩满 3 种不同的游戏，可以换一串奖券（纪念品 + 本章挑战分）· 已玩 ${n} / 3 · 不玩也能继续主线`, F(24, '#ffd47a')).setOrigin(.5)); }
    bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选游戏 · <b>空格</b> 开始 · <b>Esc</b> 离开');
    this.input.on('pointerdown', (p: any) => { if (this.mini) return; const x = p.x * W / this.scale.width, y = p.y * H / this.scale.height; HUB.forEach((gm, i) => { const cx = 330 + (i % 4) * 420, cy = 300 + Math.floor(i / 4) * 360; if (Math.abs(x - cx) < 190 && Math.abs(y - cy - 90) < 150) { if (this.sel === i) this.open(i); else this.sel = i; } }); });
    bt.AU && bt.AU.play('arcade', 1);
    // the hall itself is gone from the game: every game here is opened by the story, so the hall's menu is never shown to players
    if (this.only) { this.texts.forEach(t => t.setVisible(false)); const i = GAMES.findIndex(g => g.k === this.only); if (i >= 0) this.time.delayedCall(50, () => this.open(i)); else this.time.delayedCall(50, () => this.leave()); }
    else if (!(window as any).__DEV) this.time.delayedCall(50, () => this.leave());
  }
  open(i: number) { const k = GAMES[i].k, bt = BT(); this.texts.forEach(t => t.setVisible(false)); this.g.clear(); bt.AU && bt.AU.play(GAME_MUS[k] || 'arcade', .8);
    const done = (score: number, msg: string) => { if (this.res) return; this.played = true; this.lastScore = score; this.lastMsg = msg; { const P: string[] = bt.G.arcadeP || (bt.G.arcadeP = []); if (!P.includes(k) && !MAINLINE.includes(k)) P.push(k); bt.save && bt.save();  }
      const prev = this.best[k] || 0, rec = score > prev; if (rec) { this.best[k] = score; bt.G.arcade = this.best; bt.save && bt.save(); } if (!this.only) bt.coins && bt.coins(Math.min(30, Math.round(score / 50)));
      this.time.delayedCall(900, () => this.showResult(i, score, msg, rec, prev)); };
    this.mini = k === 'link' ? new Link(this, done) : k === 'match' ? new Match3(this, done) : k === 'snake' ? new Snake(this, done) : k === 'hop' ? new Hop(this, done) : k === 'bump' ? new Bumper(this, done) : k === 'cards' ? new Cards(this, done) : k === 'memory' ? new Memory(this, done) : k === 'math' ? new Quiz(this, done, MATH, '圣诞奥数', 45) : k === 'riddle' ? new FillQuiz(this, done, RIDDLE_FILL) : new GestureDance(this, done);
    bt.touchKeys && bt.touchKeys(TOUCH_KEYS[k] || { joy: false });
  }
  // a proper end screen for every game: result, best, and play again / back
  res: Phaser.GameObjects.Container | null = null; resI = -1;
  showResult(i: number, score: number, msg: string, rec: boolean, prev: number) { if (this.res || !this.mini) return; const bt = BT(); this.resI = i;
    const c = this.res = this.add.container(0, 0).setDepth(9000), F2 = (sz: number, col = '#ffffff') => F(sz, col, { align: 'center' });
    c.add(this.add.rectangle(0, 0, W, H, 0x000000, .55).setOrigin(0)); c.add(this.add.rectangle(W / 2, H / 2, 900, 560, 0x1e1848, .97).setStrokeStyle(6, GAMES[i].col));
    c.add(this.add.text(W / 2, 300, GAMES[i].n + ' · 结束', F2(56, '#ffe7b0')).setOrigin(.5)); c.add(this.add.text(W / 2, 400, msg, F2(34)).setOrigin(.5));
    c.add(this.add.text(W / 2, 500, score + ' 分', F2(84, '#9affb0')).setOrigin(.5)); c.add(this.add.text(W / 2, 590, rec ? (prev ? '新纪录！（之前 ' + prev + '）' : '第一次的成绩') : '最高 ' + this.best[GAMES[i].k], F2(28, rec ? '#ffd47a' : '#c8d4f0')).setOrigin(.5));
    const back = this.only ? (this.from ? '继续' : bt.hall ? '回游戏厅' : '回标题') : '回游戏厅'; if (rec && score > 0) celebrate(this, !!prev, 9900);
    const once = GAMES[i].k === 'dance'; // the dance uses the camera: once it is over, never ask for the camera again from here
    const b1 = this.add.text(once ? -9999 : W / 2 - 200, 710, '↻ 再玩一次（空格）', F2(32)).setOrigin(.5).setPadding(22, 12, 22, 12).setBackgroundColor('#3a5a9a').setInteractive({ useHandCursor: true }).on('pointerdown', () => this.closeResult(true));
    const b2 = this.add.text(once ? W / 2 : W / 2 + 200, 710, back + (once ? '（空格）' : '（Esc）'), F2(32)).setOrigin(.5).setPadding(22, 12, 22, 12).setBackgroundColor('#5a3a6a').setInteractive({ useHandCursor: true }).on('pointerdown', () => this.closeResult(false)); c.add([b1, b2]);
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null }); bt.keyLegend && bt.keyLegend(once ? '<b>空格</b> / <b>Esc</b> ' + back : '<b>空格</b> 再玩一次 · <b>Esc</b> ' + back); bt.AU.sfx(rec ? 'perfect' : 'gate', .6); }
  closeResult(again: boolean) { const i = this.resI; if (GAMES[i] && GAMES[i].k === 'dance') again = false; this.res?.destroy(); this.res = null; this.mini?.destroy(); this.mini = null; if (again) { this.open(i); return; }
    if (this.only) { this.leave(); return; } this.texts.forEach(t => t.setVisible(true)); const bt = BT(); bt.touchKeys && bt.touchKeys({ joy: false, esc: '离开' }); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选游戏 · <b>空格</b> 开始 · <b>Esc</b> 离开'); bt.AU && bt.AU.play('arcade', 1); }
  helpOk() { return !!this.res || !!(this.mini as any)?.help; }
  helpStep() { if (this.res) this.closeResult(false); else (this.mini as any)?.help?.(); } // guest edition's hint button
  quitGame() { if (this.only) { this.leave(); return; } BT().touchKeys && BT().touchKeys({ joy: false, esc: '离开' }); this.mini?.destroy(); this.mini = null; this.texts.forEach(t => t.setVisible(true)); const bt = BT(); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选游戏 · <b>空格</b> 开始 · <b>Esc</b> 离开'); }
  leave() { const bt = BT(); this.mini?.destroy(); this.mini = null; bt.touchKeys && bt.touchKeys(null); if (this.from) { this.game.events.emit('arcade-done', { played: this.played, score: this.lastScore, msg: this.lastMsg }); this.scene.stop(); this.scene.resume(this.from); const s: any = this.scene.get(this.from); s && s.legend && s.legend(); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const dt = Math.min(dms / 1000, .05), k = this.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT();
    if (bt.paused && bt.paused()) return;
    if (this.res) { if (JD(k.SPACE)) this.closeResult(true); else if (JD(k.ESC)) this.closeResult(false); return; }
    if (this.mini) { if (JD(k.ESC)) { this.quitGame(); return; } this.mini.update(dt); return; }
    if (this.only || !(window as any).__DEV) { this.g.clear(); this.texts.forEach(t => t.visible && t.setVisible(false)); return; }
    if (JD(k.LEFT) || JD(k.A)) this.sel = (this.sel + HUB.length - 1) % HUB.length; if (JD(k.RIGHT) || JD(k.D)) this.sel = (this.sel + 1) % HUB.length;
    if (JD(k.UP) || JD(k.W)) this.sel = Math.max(0, this.sel - 4); if (JD(k.DOWN) || JD(k.S)) this.sel = Math.min(HUB.length - 1, this.sel + 4);
    if (JD(k.SPACE)) { this.open(this.sel); return; } if (JD(k.ESC)) { this.leave(); return; }
    const g = this.g, t = this.time.now / 1000; g.clear();
    for (let i = 0; i < 30; i++) g.fillStyle([0xffd23a, 0xff8ad8, 0x8affc0, 0x9fd8ff][i % 4], .5 + .5 * Math.sin(t * 3 + i)).fillCircle(60 + i * 62, 180 + Math.sin(i) * 10, 7);
    HUB.forEach((gm, i) => { const x = 330 + (i % 4) * 420, y = 300 + Math.floor(i / 4) * 360, on = i === this.sel; g.fillStyle(on ? 0x2e2660 : 0x221a46, 1).fillRoundedRect(x - 190, y - 40, 380, 300, 24); g.lineStyle(on ? 6 : 3, gm.col, on ? 1 : .5).strokeRoundedRect(x - 190, y - 40, 380, 300, 24);
      const tx = this.texts[1 + i * 2 + 1], want = gm.d + (this.best[gm.k] ? '\n最高分 ' + this.best[gm.k] : ''); if ((tx as any)._w !== want) { (tx as any)._w = want; tx.setFontSize(21).setText(want); for (let fs = 21; tx.height > 148 && fs > 14; fs--) tx.setFontSize(fs); } icon(g, i, x, y + 6, .9); });
  }
}

// ---------- 连连看 ----------
// four rounds, and from round 2 the tiles move after every match: down, to the left, then in towards the middle
const LINK_PAR = [38, 43, 47, 50, 54, 58]; // seconds for three stars on each round (tight)
const LINK_LIM = [55, 62, 66, 70, 74, 78]; // the time limit is based on these
const LINK_RULES = [['第 1 关 · 不动', 'none'], ['第 2 关 · 往下掉', 'down'], ['第 3 关 · 往左挤', 'left'], ['第 4 关 · 往中间合拢', 'mid'], ['第 5 关 · 往右挤', 'right'], ['第 6 关 · 往上飘', 'up']];
class Link implements Mini {
  s: Arcade; done: (n: number, m: string) => void; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text; C = 10; R = 6; cs = 120; ox = 0; oy = 0; b: number[][] = []; off: number[][][] = []; cx = 0; cy = 0; pick: [number, number] | null = null; time = 80; left = 0; path: [number, number][] | null = null; pathT = 0; score = 0; over = false; lv = 0; banner = 0; used = 0; stars: number[] = []; usedAll: number[] = []; combo = 0; lastPair = -9; msg = '';
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.big = s.add.text(W / 2, H / 2, '', F(64, '#ffe7b0', { align: 'center' })).setOrigin(.5).setBackgroundColor('#140f30f2').setPadding(48, 28, 48, 28).setDepth(5); this.ox = (W - this.C * this.cs) / 2; this.oy = 220;
    BT().keyLegend && BT().keyLegend('<b>↑↓←→</b> 移动 · <b>J</b> 选中 · 也可以直接点 · <b>H</b> 提示 · <b>Esc</b> 退出');
    s.input.on('pointerdown', this.click, this); this.deal(); }
  deal() { const tiles: number[] = []; for (let i = 0; i < this.C * this.R / 2; i++) tiles.push(i % 8, i % 8); Phaser.Utils.Array.Shuffle(tiles); this.b = []; this.off = [];
    for (let y = 0; y < this.R; y++) { this.b.push([]); this.off.push([]); for (let x = 0; x < this.C; x++) { this.b[y].push(tiles[y * this.C + x]); this.off[y].push([0, -600 - y * 60]); } }
    this.left = tiles.length; this.time = Math.round(LINK_LIM[this.lv] * (2 - this.lv * .12)); this.used = 0; this.combo = 0; this.lastPair = -9; this.pick = null; this.banner = this.msg ? 2.6 : 1.8; this.big.setText((this.msg ? this.msg + '\n\n' : '') + LINK_RULES[this.lv][0] + '\n三星：' + LINK_PAR[this.lv] + ' 秒内连完'); this.msg = ''; }
  help() { if (this.over) return; if (this.banner > .5) { this.banner = .5; return; } const p = this.anyPair(); if (!p) return; this.pick = p[0]; [this.cx, this.cy] = p[1]; this.select(); }
  penalty(sec: number, why: string) { if (EASY) { this.combo = 0; return; } this.used += sec; this.time -= sec; this.combo = 0; BT().UI && BT().UI.toast(why, '+' + sec + ' 秒'); }
  click(p: any) { const x = Math.floor((p.x * W / this.s.scale.width - this.ox) / this.cs), y = Math.floor((p.y * H / this.s.scale.height - this.oy) / this.cs); if (x >= 0 && y >= 0 && x < this.C && y < this.R) { this.cx = x; this.cy = y; this.select(); } }
  at(x: number, y: number) { return x < 0 || y < 0 || x >= this.C || y >= this.R ? -1 : this.b[y][x]; }
  // path with at most two turns, allowed to go one cell outside the board
  find(a: [number, number], b: [number, number]): [number, number][] | null { const free = (x: number, y: number) => x < -1 || y < -1 || x > this.C || y > this.R ? false : (x === b[0] && y === b[1]) || this.at(x, y) === -1;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; type N = { x: number; y: number; d: number; t: number; p: [number, number][] }; const q: N[] = [{ x: a[0], y: a[1], d: -1, t: -1, p: [[a[0], a[1]]] }]; const seen = new Map<string, number>();
    while (q.length) { const n = q.shift()!; for (let d = 0; d < 4; d++) { const t = n.d === d ? n.t : n.t + 1; if (t > 2) continue; let x = n.x + D[d][0], y = n.y + D[d][1]; const p = n.p.slice(); while (free(x, y)) { p.push([x, y]); if (x === b[0] && y === b[1]) return p; const k = x + ',' + y + ',' + d; if ((seen.get(k) ?? 9) > t) { seen.set(k, t); q.push({ x, y, d, t, p: p.slice() }); } x += D[d][0]; y += D[d][1]; } } } return null; }
  anyPair(): [number, number][] | null { for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) { const v = this.b[y][x]; if (v < 0) continue; for (let y2 = 0; y2 < this.R; y2++) for (let x2 = 0; x2 < this.C; x2++) if ((x2 !== x || y2 !== y) && this.b[y2][x2] === v && this.find([x, y], [x2, y2])) return [[x, y], [x2, y2]]; } return null; }
  move(x: number, y: number, nx: number, ny: number) { if (x === nx && y === ny) return; this.b[ny][nx] = this.b[y][x]; this.b[y][x] = -1; const o = this.off[y][x]; this.off[ny][nx] = [o[0] + (x - nx) * this.cs, o[1] + (y - ny) * this.cs]; this.off[y][x] = [0, 0]; }
  shift() { const r = LINK_RULES[this.lv][1], C = this.C, R = this.R;
    if (r === 'down') for (let x = 0; x < C; x++) { let w = R - 1; for (let y = R - 1; y >= 0; y--) if (this.b[y][x] >= 0) this.move(x, y, x, w--); }
    if (r === 'left') for (let y = 0; y < R; y++) { let w = 0; for (let x = 0; x < C; x++) if (this.b[y][x] >= 0) this.move(x, y, w++, y); }
    if (r === 'right') for (let y = 0; y < R; y++) { let w = C - 1; for (let x = C - 1; x >= 0; x--) if (this.b[y][x] >= 0) this.move(x, y, w--, y); }
    if (r === 'up') for (let x = 0; x < C; x++) { let w = 0; for (let y = 0; y < R; y++) if (this.b[y][x] >= 0) this.move(x, y, x, w++); }
    if (r === 'mid') for (let y = 0; y < R; y++) { let w = C / 2 - 1; for (let x = C / 2 - 1; x >= 0; x--) if (this.b[y][x] >= 0) this.move(x, y, w--, y); w = C / 2; for (let x = C / 2; x < C; x++) if (this.b[y][x] >= 0) this.move(x, y, w++, y); } }
  select() { if (this.over || this.banner > .6 || this.b[this.cy][this.cx] < 0) return; const bt = BT(); if (!this.pick) { this.pick = [this.cx, this.cy]; bt.AU.sfx('blip', .4); return; }
    const [px, py] = this.pick; if (px === this.cx && py === this.cy) { this.pick = null; return; }
    if (this.b[py][px] === this.b[this.cy][this.cx]) { const p = this.find([px, py], [this.cx, this.cy]); if (p) { this.b[py][px] = -1; this.b[this.cy][this.cx] = -1; this.left -= 2; this.combo = this.used - this.lastPair < 2.5 ? this.combo + 1 : 0; this.lastPair = this.used; this.score += 10 + Math.min(10, this.combo) * 5; this.path = p; this.pathT = .3; bt.AU.sfx('link', 1); if (this.combo >= 3) bt.AU.sfx('combo', this.combo); this.pick = null; this.shift();
        if (!this.left) { const par = LINK_PAR[this.lv], st = this.used <= par ? 3 : this.used <= par * 1.3 ? 2 : 1, bonus = Math.round(Math.max(0, par * 2 - this.used) * 20); this.score += bonus; this.stars.push(st); this.usedAll.push(this.used);
          const line = '第 ' + (this.lv + 1) + ' 关用时 ' + this.used.toFixed(1) + ' 秒  ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n时间奖励 +' + bonus;
          if (this.lv < capOf(this.s, LINK_RULES.length) - 1) { this.lv++; this.msg = line; this.deal(); bt.AU.sfx('perfect', .6); }
          else { this.over = true; const tot = this.usedAll.reduce((a, b) => a + b, 0), n = this.stars.reduce((a, b) => a + b, 0), N = this.stars.length * 3, gr = n >= N * .89 ? 'S' : n >= N * .67 ? 'A' : n >= N * .45 ? 'B' : 'C'; this.done(this.score, this.stars.length + ' 关总用时 ' + tot.toFixed(1) + ' 秒 · ★ ' + n + ' / ' + N + ' · 评级 ' + gr); } }
        else if (!this.anyPair()) { const v: number[] = []; this.b.forEach(r => r.forEach(c => c >= 0 && v.push(c))); Phaser.Utils.Array.Shuffle(v); let i = 0; this.b = this.b.map(r => r.map(c => c >= 0 ? v[i++] : -1)); }
        return; } }
    if (this.b[py][px] === this.b[this.cy][this.cx]) this.penalty(2, '路线拐弯超过两次，连不上'); else this.penalty(1, '不是同一种'); this.pick = [this.cx, this.cy]; bt.AU.sfx('hit', .3); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; this.banner -= dt; this.big.setAlpha(Math.max(0, Math.min(1, this.banner * 2))).setVisible(this.big.text !== '');
    if (!this.over && this.banner <= 0) { this.time -= dt; this.used += dt; if (this.time <= 0 && !EASY) { this.over = true; this.done(this.score, '超时了！停在第 ' + (this.lv + 1) + ' 关'); } }
    if (JD(k.LEFT) || JD(k.A)) this.cx = Math.max(0, this.cx - 1); if (JD(k.RIGHT) || JD(k.D)) this.cx = Math.min(this.C - 1, this.cx + 1); if (JD(k.UP) || JD(k.W)) this.cy = Math.max(0, this.cy - 1); if (JD(k.DOWN) || JD(k.S)) this.cy = Math.min(this.R - 1, this.cy + 1);
    if (JD(k.J)) this.select(); if (JD(k.H)) { const p = this.anyPair(); if (p) { this.pick = p[0]; this.cx = p[1][0]; this.cy = p[1][1]; this.penalty(5, '用了提示'); } }
    this.big.setVisible(this.big.text !== ''); const g = this.g, cs = this.cs, tt = this.s.time.now / 1000; g.clear(); this.pathT -= dt;
    g.fillStyle(0x16123a, 1).fillRoundedRect(this.ox - 20, this.oy - 20, this.C * cs + 40, this.R * cs + 40, 24);
    const rule = LINK_RULES[this.lv][1]; g.fillStyle(0xffd47a, .5 + .3 * Math.sin(tt * 4)); // an arrow showing which way the tiles move
    if (rule === 'down') g.fillTriangle(this.ox - 60, this.oy + this.R * cs - 30, this.ox - 80, this.oy + this.R * cs - 70, this.ox - 40, this.oy + this.R * cs - 70);
    if (rule === 'right') g.fillTriangle(this.ox + this.C * cs + 70, this.oy + this.R * cs / 2, this.ox + this.C * cs + 40, this.oy + this.R * cs / 2 - 20, this.ox + this.C * cs + 40, this.oy + this.R * cs / 2 + 20);
    if (rule === 'up') g.fillTriangle(this.ox - 60, this.oy + 30, this.ox - 80, this.oy + 70, this.ox - 40, this.oy + 70);
    if (rule === 'left') g.fillTriangle(this.ox - 70, this.oy + this.R * cs / 2, this.ox - 40, this.oy + this.R * cs / 2 - 20, this.ox - 40, this.oy + this.R * cs / 2 + 20);
    if (rule === 'mid') { const mx = this.ox + this.C * cs / 2, y0 = this.oy - 50; g.fillTriangle(mx - 10, y0, mx - 40, y0 - 18, mx - 40, y0 + 18).fillTriangle(mx + 10, y0, mx + 40, y0 - 18, mx + 40, y0 + 18); }
    for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) { const o = this.off[y][x]; o[0] *= Math.pow(.0005, dt); o[1] *= Math.pow(.0005, dt); if (Math.abs(o[0]) < .5) o[0] = 0; if (Math.abs(o[1]) < .5) o[1] = 0;
      const v = this.b[y][x], X = this.ox + x * cs + o[0], Y = this.oy + y * cs + o[1]; if (v < 0) continue; const on = this.pick && this.pick[0] === x && this.pick[1] === y, bob = on ? Math.sin(tt * 10) * 3 : 0;
      g.fillStyle(0x000000, .35).fillRoundedRect(X + 9, Y + 12, cs - 14, cs - 14, 14); g.fillStyle(TILE_BG[v % TILE_BG.length], 1).fillRoundedRect(X + 5, Y + 5 + bob, cs - 10, cs - 10, 14); g.fillStyle(0xffffff, .6).fillRoundedRect(X + 13, Y + 11 + bob, cs - 26, 10, 5); if (on) g.lineStyle(6, 0xffd47a, 1).strokeRoundedRect(X + 3, Y + 3 + bob, cs - 6, cs - 6, 16); icon(g, v, X + cs / 2, Y + cs / 2 + bob, .85); } // light candy tiles so the icons stand off the dark board
    g.lineStyle(5, 0xffd47a, 1).strokeRoundedRect(this.ox + this.cx * cs + 3, this.oy + this.cy * cs + 3, cs - 6, cs - 6, 14);
    if (this.path && this.pathT > 0) { g.lineStyle(6, 0xffffff, this.pathT / .3); g.beginPath(); this.path.forEach(([x, y], i) => { const X = this.ox + x * cs + cs / 2, Y = this.oy + y * cs + cs / 2; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.strokePath(); }
    this.t.setText(`连连看 · ${LINK_RULES[this.lv][0]}    剩 ${this.left} 个    用时 ${this.used.toFixed(1)} 秒（三星 ${LINK_PAR[this.lv]} 秒 · 限时 ${Math.round(LINK_LIM[this.lv] * (2 - this.lv * .12))}）    分数 ${this.score}${this.combo >= 2 ? '    连击 ×' + this.combo : ''}\n越快分越高 · 点错 +1 秒 · 连不上 +2 秒 · 提示 +5 秒 · ${this.stars.map(n => '★'.repeat(n) + '☆'.repeat(3 - n)).join(' ')}`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.t.destroy(); this.big.destroy(); }
}

// Dream cheering on a big combo (shown as text)
function dreamCheer(_text: string) { /* Dream speaks in text only (the line is shown as a bark); no synthesized voice */ }
const CHEER: string[][] = [[], [], [], ['哇！连起来了！', '漂亮！', '好耶！'], ['太厉害了吧！', '天哪，四连！', '你是怎么做到的！'], ['无敌了！！', '这也太强了！', '我要给你鼓掌！'], ['传说级操作！！', '整个曼城都在为你欢呼！', '我宣布你是消消乐之神！']];
// ---------- 消消乐 (Happy-match style: levels with goals, ice to break, and special tiles) ----------
// 4 in a row → a striped tile (clears its row or column) · L / T shape → a bomb (3×3) · 5 in a row → a rainbow (swap it to clear one kind)
type M3Goal = { k: number; n: number } ; type M3Lv = { moves: number; kinds: number; score?: number; collect?: M3Goal[]; ice?: string[] };
const M3_LV: M3Lv[] = [
  // harder: six or seven kinds, fewer moves; frozen tiles (ice) can't be swapped and don't fall — line them up in a match or blast them to crack the ice
  { moves: 20, kinds: 5, score: 2700 },
  { moves: 20, kinds: 5, collect: [{ k: 1, n: 18 }, { k: 2, n: 18 }] },
  { moves: 18, kinds: 6, ice: ['........', '........', '..1111..', '..1221..', '..1221..', '..1111..', '........', '........'] },
  { moves: 18, kinds: 6, collect: [{ k: 0, n: 26 }], ice: ['22....22', '2......2', '...11...', '..1221..', '..1221..', '...11...', '2......2', '22....22'] },
  { moves: 20, kinds: 7, score: 9300, collect: [{ k: 3, n: 26 }], ice: ['11111111', '1......1', '1.2222.1', '1.2..2.1', '1.2..2.1', '1.2222.1', '1......1', '11111111'] },
  { moves: 20, kinds: 7, collect: [{ k: 4, n: 28 }, { k: 5, n: 28 }], ice: ['........', '.2....2.', '..2..2..', '...22...', '...22...', '..2..2..', '.2....2.', '........'] },
  { moves: 22, kinds: 7, score: 12100, ice: ['22222222', '2......2', '2.1111.2', '2.1..1.2', '2.1..1.2', '2.1111.2', '2......2', '22222222'] },
  { moves: 20, kinds: 7, score: 13200, collect: [{ k: 0, n: 34 }, { k: 6, n: 34 }], ice: ['2.2..2.2', '.2....2.', '2.2222.2', '..2..2..', '..2..2..', '2.2222.2', '.2....2.', '2.2..2.2'] },
];
const KCOL = [0x2f9a44, 0xf2b81c, 0xe0403a, 0xe0a020, 0xe8507a, 0x3a9ae8, 0x8a5ad8, 0xf07a2a]; // vivid colour per tile kind, for bursts
export const TILE_BG = [0xbfe8c4, 0xfff09a, 0xff9fa6, 0xffbf73, 0xcfe6ff, 0x5a8ad8, 0xdcc8ff, 0xbff0e2]; // backing per tile kind: green tree, lemon star, coral gift, orange bell, sky-blue candy cane, deep-blue snowflake, lilac sock, mint mitten (no two alike)
class Match3 implements Mini {
  legRows: Phaser.GameObjects.Text[] = [];
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text; N = 8; cs = 104; ox = 0; oy = 190;
  b: { k: number; sp: number }[][] = []; ice: number[][] = []; off: number[][][] = []; cx = 3; cy = 3; sel: [number, number] | null = null; lv = 0; moves = 0; score = 0; total = 0; got: number[] = []; busy = 0; over = false; idle = 0; hintM: number[] | null = null; fx: { x: number; y: number; t: number; c: number; kind: number; k?: number }[] = []; between = false; dn: [number, number] | null = null;
  parts: { x: number; y: number; vx: number; vy: number; t: number; c: number; r: number }[] = []; pops: Phaser.GameObjects.Text[] = []; popI = 0; leg!: Phaser.GameObjects.Text; rul!: Phaser.GameObjects.Text;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 24, '', F(26, '#ffffff', { lineSpacing: 4, wordWrap: { width: 490, useAdvancedWrap: true } })); this.big = s.add.text(W / 2, H / 2, '', F(54, '#ffe7b0', { align: 'center', lineSpacing: 14 })).setOrigin(.5).setBackgroundColor('#140f30f2').setPadding(48, 28, 48, 28).setDepth(5); this.ox = (W - this.N * this.cs) / 2;
    BT().keyLegend && BT().keyLegend('拖动 / 点两个相邻的 = 交换 · 方向键 + 按住 <b>J</b> 再按方向 也行 · <b>Esc</b> 退出');
    for (let i = 0; i < 14; i++) this.pops.push(s.add.text(0, 0, '', F(40, '#ffffff')).setOrigin(.5).setStroke('#2a1a4a', 8).setDepth(6).setVisible(false));
    this.rul = s.add.text(60, 130, '玩法：交换相邻的两块，横着或竖着连成 3 个一样的就消掉，上面的会掉下来补上。上方写着这关的目标和剩余步数，步数用完前完成目标就过关，剩下的步数换奖励分；一次消完又连着消，分数翻倍。', F(21, '#ffe7b0', { wordWrap: { width: 450, useAdvancedWrap: true }, lineSpacing: 6 })).setDepth(2);
    // legend: one text per icon row, centred on the icon, then the notes underneath
    this.legRows = [s.add.text(70, 345, '特殊块', F(24, '#ffe7b0')).setOrigin(0, .5).setDepth(2)].concat(['横条纹：消一整行', '竖条纹：消一整列', '金色发光：炸开周围 3×3', '彩虹球：和谁换，\n就消掉全场那一种'].map((t, i) => s.add.text(125, 0, t, F(22, '#e8e0ff', { lineSpacing: 4, wordWrap: { width: 405, useAdvancedWrap: true } })).setOrigin(0, .5).setDepth(2)));
    this.leg = s.add.text(1410, 330, '四连出条纹 · L/T 形出炸弹 · 五连出彩虹\n一跳一跳的两块是提示：换它俩就能消\n冰块：冻住的不能换、也不会掉；让它跟着连成一排，或被特殊块炸到，敲碎一层', F(21, '#e8e0ff', { lineSpacing: 4, wordWrap: { width: 460, useAdvancedWrap: true } })).setDepth(2);
    s.input.on('pointerdown', this.pd, this); s.input.on('pointerup', this.pu, this); this.start(0); }
  // the left column flows from top to bottom, whatever the language: score, how to play, the four special tiles (the notes stand right of the board)
  ry = [415, 525, 635, 745];
  column() { const y0 = this.t.y + this.t.height + 14; this.rul.setY(y0); const y1 = y0 + this.rul.height + 26; this.legRows[0].setY(y1); const gap = Phaser.Math.Clamp((1030 - y1 - 62) / 3.5, 60, 108); this.ry = [0, 1, 2, 3].map(i => y1 + 62 + i * gap); this.ry.forEach((y, i) => this.legRows[i + 1].setY(y)); }
  get L() { return M3_LV[this.lv]; }
  pop(x: number, y: number, txt: string, col = '#ffffff', size = 40, life = .9) { const t = this.pops[this.popI++ % this.pops.length]; this.s.tweens.killTweensOf(t); t.setPosition(x, y).setText(txt).setColor(col).setFontSize(size).setAlpha(1).setScale(.4).setVisible(true);
    this.s.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.Out' }); this.s.tweens.add({ targets: t, y: y - 70, alpha: 0, delay: life * 500, duration: life * 600, onComplete: () => t.setVisible(false) }); }
  burst(x: number, y: number, c: number, n = 8, sp = 420) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (.4 + Math.random() * .8); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, t: .5 + Math.random() * .35, c, r: 5 + Math.random() * 7 }); } }
  rnd() { return Phaser.Math.Between(0, this.L.kinds - 1); }
  start(lv: number) { this.lv = lv; this.moves = this.L.moves; this.score = 0; this.got = []; this.b = []; this.ice = []; this.off = []; this.over = false; this.between = false; this.sel = null;
    for (let y = 0; y < this.N; y++) { this.b.push([]); this.ice.push([]); this.off.push([]); for (let x = 0; x < this.N; x++) { let k; do { k = this.rnd(); } while ((x > 1 && this.b[y][x - 1].k === k && this.b[y][x - 2].k === k) || (y > 1 && this.b[y - 1][x].k === k && this.b[y - 2][x].k === k)); this.b[y].push({ k, sp: 0 }); this.ice[y].push(this.L.ice ? +(this.L.ice[y][x] === '.' ? 0 : this.L.ice[y][x]) : 0); this.off[y].push([0, -700 - (this.N - y) * 40]); } }
    this.big.setText('第 ' + (lv + 1) + ' 关\n' + this.goalText()); this.busy = 1.4; this.s.time.delayedCall(1300, () => this.big.setText('')); }
  goalText() { const L = this.L, a: string[] = []; if (L.score) a.push(L.score + ' 分'); (L.collect || []).forEach(c => a.push('收集 ' + c.n + ' 个' + ICON_N[c.k])); if (L.ice) a.push('打碎所有冰块'); return '目标：' + a.join(' · ') + '\n' + `${L.moves} 步`; }
  iceLeft() { let n = 0; this.ice.forEach(r => r.forEach(v => n += v)); return n; }
  won() { const L = this.L; return (!L.score || this.score >= L.score) && (L.collect || []).every(c => (this.got[c.k] || 0) >= c.n) && (!L.ice || this.iceLeft() === 0); }
  cell(p: any): [number, number] | null { const x = Math.floor((p.x * W / this.s.scale.width - this.ox) / this.cs), y = Math.floor((p.y * H / this.s.scale.height - this.oy) / this.cs); return x >= 0 && y >= 0 && x < this.N && y < this.N ? [x, y] : null; }
  pd(p: any) { if (this.between) { this.next(); return; } const c = this.cell(p); this.dn = c; if (!c) return; if (this.sel && Math.abs(this.sel[0] - c[0]) + Math.abs(this.sel[1] - c[1]) === 1) { this.swap(this.sel[0], this.sel[1], c[0], c[1]); this.sel = null; this.dn = null; } else this.sel = c; this.cx = c[0]; this.cy = c[1]; }
  pu(p: any) { const c = this.cell(p); if (this.dn && c && Math.abs(this.dn[0] - c[0]) + Math.abs(this.dn[1] - c[1]) === 1) { this.swap(this.dn[0], this.dn[1], c[0], c[1]); this.sel = null; } this.dn = null; }
  runs() { // every horizontal and vertical run of 3+
    const R: { cells: [number, number][]; h: boolean }[] = [], b = this.b, N = this.N;
    for (let y = 0; y < N; y++) { let x = 0; while (x < N) { const k = b[y][x].k; let e = x; while (e + 1 < N && k >= 0 && b[y][e + 1].k === k) e++; if (k >= 0 && e - x >= 2) R.push({ cells: Array.from({ length: e - x + 1 }, (_, i) => [x + i, y] as [number, number]), h: true }); x = e + 1; } }
    for (let x = 0; x < N; x++) { let y = 0; while (y < N) { const k = b[y][x].k; let e = y; while (e + 1 < N && k >= 0 && b[e + 1][x].k === k) e++; if (k >= 0 && e - y >= 2) R.push({ cells: Array.from({ length: e - y + 1 }, (_, i) => [x, y + i] as [number, number]), h: false }); y = e + 1; } }
    return R; }
  // true if the board already has three in a row (used so a reshuffle never leaves a free match lying there)
  runCell(): [number, number] | null { const b = this.b, N = this.N, same = (x1: number, y1: number, x2: number, y2: number) => b[y1][x1].k >= 0 && b[y1][x1].sp !== 4 && b[y2][x2].sp !== 4 && b[y1][x1].k === b[y2][x2].k;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (x + 2 < N && same(x, y, x + 1, y) && same(x, y, x + 2, y)) return [x + 1, y]; if (y + 2 < N && same(x, y, x, y + 1) && same(x, y, x, y + 2)) return [x, y + 1]; } return null; }
  hasRun() { const b = this.b, N = this.N, same = (x1: number, y1: number, x2: number, y2: number) => b[y1][x1].k >= 0 && b[y1][x1].sp !== 4 && b[y2][x2].sp !== 4 && b[y1][x1].k === b[y2][x2].k;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (x + 2 < N && same(x, y, x + 1, y) && same(x, y, x + 2, y)) return true; if (y + 2 < N && same(x, y, x, y + 1) && same(x, y, x, y + 2)) return true; } return false; }
  hasMove(): number[] | null { const b = this.b; for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const nx = x + dx, ny = y + dy; if (nx >= this.N || ny >= this.N || this.ice[y][x] > 0 || this.ice[ny][nx] > 0) continue; if (b[y][x].sp === 4 || b[ny][nx].sp === 4) return [x, y, nx, ny]; [b[y][x], b[ny][nx]] = [b[ny][nx], b[y][x]]; const ok = this.runs().length > 0; [b[y][x], b[ny][nx]] = [b[ny][nx], b[y][x]]; if (ok) return [x, y, nx, ny]; } return null; }
  swap(x1: number, y1: number, x2: number, y2: number) { if (this.over || this.busy > 0 || this.between) return; const b = this.b, A = b[y1][x1], B = b[y2][x2], bt = BT(); this.idle = 0; this.hintM = null;
    if (this.ice[y1][x1] > 0 || this.ice[y2][x2] > 0) { const [fx, fy] = this.ice[y1][x1] > 0 ? [x1, y1] : [x2, y2]; this.off[fy][fx] = [8, 0]; bt.AU.sfx('thud', .6); this.pop(this.ox + fx * this.cs + this.cs / 2, this.oy + fy * this.cs + 20, '冻住了，不能动！', '#bfe8ff', 26, .6); return; }
    const anim = () => { this.off[y1][x1] = [(x2 - x1) * this.cs, (y2 - y1) * this.cs]; this.off[y2][x2] = [(x1 - x2) * this.cs, (y1 - y2) * this.cs]; };
    if (A.sp === 4 || B.sp === 4) { // rainbow: clears every tile of the other kind (two rainbows: the whole board)
      this.moves--; const other = A.sp === 4 ? B : A, kill = new Set<string>(); kill.add(x1 + ',' + y1); kill.add(x2 + ',' + y2);
      for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) if ((other.sp === 4) || b[y][x].k === other.k) kill.add(x + ',' + y);
      bt.AU.sfx('boom', .6); this.clear(kill, null, 1); return; }
    [b[y1][x1], b[y2][x2]] = [B, A]; anim();
    if (!this.runs().length && !(A.sp && B.sp)) { this.busy = .2; this.s.time.delayedCall(180, () => { [b[y1][x1], b[y2][x2]] = [A, B]; anim(); }); bt.AU.sfx('swish', 1); return; }
    this.moves--; this.busy = .15;
    if (A.sp && B.sp && !this.runs().length) { const kill = new Set<string>([x1 + ',' + y1, x2 + ',' + y2]); this.s.time.delayedCall(150, () => this.clear(kill, null, 1)); return; }
    this.s.time.delayedCall(150, () => this.resolve(1, [[x1, y1], [x2, y2]])); }
  resolve(chain: number, swapAt: [number, number][] | null) {
    const R = this.runs(); if (!R.length) { this.settle(); return; }
    const kill = new Set<string>(), make: { x: number; y: number; k: number; sp: number }[] = [], inH = new Map<string, number>(), inV = new Map<string, number>();
    R.forEach((r, i) => r.cells.forEach(([x, y]) => { kill.add(x + ',' + y); (r.h ? inH : inV).set(x + ',' + y, i); }));
    const used = new Set<number>();
    for (const [key, hi] of inH) if (inV.has(key)) { const vi = inV.get(key)!; if (used.has(hi) || used.has(vi)) continue; used.add(hi); used.add(vi); const [x, y] = key.split(',').map(Number); make.push({ x, y, k: this.b[y][x].k, sp: R[hi].cells.length >= 5 || R[vi].cells.length >= 5 ? 4 : 3 }); }
    R.forEach((r, i) => { if (used.has(i) || r.cells.length < 4) return; const at = (swapAt || []).find(([sx, sy]) => r.cells.some(([cx, cy]) => cx === sx && cy === sy)) || r.cells[Math.floor(r.cells.length / 2)]; make.push({ x: at[0], y: at[1], k: this.b[at[1]][at[0]].k, sp: r.cells.length >= 5 ? 4 : r.h ? 2 : 1 }); });
    this.clear(kill, make, chain); }
  clear(kill: Set<string>, make: { x: number; y: number; k: number; sp: number }[] | null, chain: number) {
    const bt = BT(), b = this.b, todo = [...kill], done = new Set<string>();
    while (todo.length) { const key = todo.pop()!; if (done.has(key)) continue; done.add(key); const [x, y] = key.split(',').map(Number), c = b[y][x]; if (c.k < 0) continue;
      const add = (ax: number, ay: number) => { if (ax >= 0 && ay >= 0 && ax < this.N && ay < this.N) todo.push(ax + ',' + ay); };
      if (c.sp === 1) for (let i = 0; i < this.N; i++) add(i, y); if (c.sp === 2) for (let i = 0; i < this.N; i++) add(x, i); if (c.sp === 3) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) add(x + dx, y + dy);
      if (c.sp) { this.fx.push({ x, y, t: .55, c: 0xffffff, kind: c.sp }); this.s.cameras.main.shake(140, c.sp === 3 ? .009 : .005); bt.AU.sfx(c.sp === 3 ? 'boom' : c.sp === 4 ? 'rainbow' : 'laser', c.sp === 3 ? .45 : 1); if (c.sp === 3) bt.AU.sfx('impact', .5); } }
    const s0 = this.score; let sx = 0, sy = 0, sn = 0;
    for (const key of done) { const [x, y] = key.split(',').map(Number), c = b[y][x]; if (c.k < 0) continue; this.got[c.k] = (this.got[c.k] || 0) + 1; this.score += 20 * chain; if (this.ice[y][x] > 0) { this.ice[y][x]--; this.score += 40; this.got[c.k]--; this.score -= 20 * chain; this.burst(this.ox + x * this.cs + this.cs / 2, this.oy + y * this.cs + this.cs / 2, 0xbfe8ff, 12, 360); this.fx.push({ x, y, t: .4, c: 0xbfe8ff, kind: 12 }); bt.AU.sfx('crack', 1); continue; }
      const X = this.ox + x * this.cs + this.cs / 2, Y = this.oy + y * this.cs + this.cs / 2; this.fx.push({ x, y, t: .32, c: 0xffffff, kind: 10, k: c.k }); this.burst(X, Y, KCOL[c.k % KCOL.length], 7); sx += X; sy += Y; sn++; c.k = -1; c.sp = 0; }
    for (const m of make || []) { b[m.y][m.x] = { k: m.k, sp: m.sp }; this.score += 60; this.fx.push({ x: m.x, y: m.y, t: .6, c: 0xffd47a, kind: 11 }); this.pop(this.ox + m.x * this.cs + this.cs / 2, this.oy + m.y * this.cs + 10, ['', '横条纹！', '竖条纹！', '炸弹！', '彩虹球！'][m.sp], '#ffd47a', 30); bt.AU.sfx('charge', 1); }
    if (sn) this.pop(sx / sn, sy / sn, '+' + (this.score - s0), chain >= 2 ? '#ffd47a' : '#ffffff', 34 + Math.min(4, chain) * 4);
    if (chain >= 2) { this.pop(W / 2, this.oy - 40, ['', '', '不错！', '很棒！', '太厉害了！', '无敌了！'][Math.min(5, chain)] + ' ×' + chain, '#ff9ad8', 52, 1.1); if (chain >= 3) this.s.cameras.main.shake(160, .006); this.s.time.delayedCall(120, () => bt.AU.sfx('praise', chain)); if (chain >= 3) { const L = CHEER[Math.min(6, chain)], line = L[Math.floor(Math.random() * L.length)]; this.s.time.delayedCall(260, () => { dreamCheer(line); bt.bark && bt.bark(line); bt.AU.sfx('win', .5); if (chain >= 4) bt.AU.sfx('horn', .35); }); for (let q = 0; q < 3 + chain; q++) this.s.time.delayedCall(q * 60, () => this.burst(this.ox + Math.random() * this.N * this.cs, this.oy + Math.random() * this.N * this.cs, [0xff9ad8, 0xffd47a, 0x9affd0, 0x9ad0ff][q % 4], 10, 520)); } }
    { const n = Math.min(10, sn); for (let i = 0; i < n; i++) this.s.time.delayedCall(i * 28, () => bt.AU.sfx('bubble', (chain - 1) * 2 + i)); } bt.AU.sfx('pop', 1); if (chain >= 2) bt.AU.sfx('combo', chain); if (chain >= 4) this.s.time.delayedCall(200, () => bt.AU.sfx('sparkle', 1.2));
    this.busy = .3; this.s.time.delayedCall(280, () => { this.fall(); this.s.time.delayedCall(260, () => this.resolve(chain + 1, null)); }); }
  fall() { const b = this.b, N = this.N, cs = this.cs; this.s.time.delayedCall(180, () => BT().AU.sfx('thud', .25));
    for (let x = 0; x < N; x++) { let bot = N - 1;
      while (bot >= 0) { let top = bot; while (top >= 0 && !(this.ice[top][x] > 0 && b[top][x].k >= 0)) top--; // segment (top, bot] has no frozen tile
        let w = bot; for (let y = bot; y > top; y--) if (b[y][x].k >= 0) { if (w !== y) { b[w][x] = b[y][x]; b[y][x] = { k: -1, sp: 0 }; this.off[w][x] = [0, (y - w) * cs]; } w--; }
        for (let y = w; y > top; y--) { b[y][x] = { k: this.rnd(), sp: 0 }; this.off[y][x] = [0, -(w - top) * cs - 40]; }
        bot = top - 1; } } }
  settle() { this.busy = 0; const bt = BT();
    if (this.won()) { const stars = 1 + (this.moves >= 3 ? 1 : 0) + (this.moves >= 7 ? 1 : 0); const bonus = this.moves * 150; this.score += bonus; this.total += this.score; this.between = true; this.over = this.lv >= capOf(this.s, M3_LV.length) - 1;
      this.big.setText('第 ' + (this.lv + 1) + ' 关过了！ ' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '\n剩余 ' + this.moves + ' 步奖励 ' + bonus + ' 分\n' + (this.over ? (this.lv + 1) + ' 关全部通过！' : '按空格 / 点击 进入下一关')); bt.AU.sfx('win', 1);
      if (this.over) this.done(this.total, (this.lv + 1) + ' 关全部通过！'); return; }
    if (this.moves <= 0 && EASY) { this.moves = 10; bt.UI && bt.UI.toast('步数用完了', '再给你 10 步'); }
    if (this.moves <= 0) { this.over = true; this.between = true; this.pleadStart(); return; }
    if (!this.hasMove()) { const all = this.b.flat(); for (let i = 0; i < 40 && (i === 0 || !this.hasMove() || this.hasRun()); i++) { Phaser.Utils.Array.Shuffle(all); let n = 0; for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) this.b[y][x] = all[n++];
        // repair: any tile that sits in a ready-made line of three swaps places with a random tile until no line is left
        for (let r = 0; r < 600; r++) { const c = this.runCell(); if (!c) break; const x2 = Phaser.Math.Between(0, this.N - 1), y2 = Phaser.Math.Between(0, this.N - 1); [this.b[c[1]][c[0]], this.b[y2][x2]] = [this.b[y2][x2], this.b[c[1]][c[0]]]; } } bt.UI && bt.UI.toast('没有能消的了', '重新洗牌'); } }
  // guest edition's hint button: clears what this level still asks for, without using a move
  help() { if (this.between) { this.next(); return; } if (this.over || this.busy > 0) return; const L = this.L, b = this.b, kill = new Set<string>(), need = (L.collect || []).filter(c => (this.got[c.k] || 0) < c.n).map(c => c.k), cnt: number[] = []; b.forEach(r => r.forEach(c => { if (c.k >= 0) cnt[c.k] = (cnt[c.k] || 0) + 1; }));
    if (!need.length && !(L.ice && this.iceLeft())) need.push(cnt.reduce((m, v, i) => (v || 0) > (cnt[m] || 0) ? i : m, 0));
    for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) if (this.ice[y][x] > 0 || need.includes(b[y][x].k)) kill.add(x + ',' + y);
    if (!kill.size) for (let x = 0; x < this.N; x++) kill.add(x + ',' + (this.N - 1)); this.sel = null; this.idle = 0; this.hintM = null; this.clear(kill, null, 3); }
  next() { if (this.over || !this.between) return; this.start(this.lv + 1); }
  // out of moves: no replay button. Ask the granny who owns the stall for one more go, out loud, and say it sweetly enough.
  plead: { heard: string; reply: string; n: number; listening: boolean } | null = null; rec: any = null;
  pleadStart() { const bt = BT(); this.plead = { heard: '', reply: '', n: 0, listening: false }; bt.AU.sfx('miss', 1);
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR && (window as any).__micGranny) { try { const r = new SR(); r.lang = (window as any).__EN ? 'en-GB' : 'zh-CN'; r.interimResults = true; r.continuous = false;
      r.onresult = (e: any) => { let fin = '', tmp = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else tmp += t; } if (!this.plead) return; this.plead.heard = fin || tmp; this.pleadDraw(); clearTimeout(this.pT);
        if (fin) { if (!this.pDone) this.pleadHear(fin); this.pDone = false; return; } this.pT = setTimeout(() => { if (this.plead && tmp && !this.pDone) { this.pDone = true; try { this.rec && this.rec.stop(); } catch (e2) { } this.pleadHear(tmp); } }, 800); };
      r.onerror = (e: any) => { if (this.plead) { this.plead.listening = false; const M: any = { 'not-allowed': '（麦克风没被允许。点地址栏左边的图标允许麦克风，再按 V；或者直接在下面的框里打字。）', 'service-not-allowed': '（这个浏览器不让用语音识别。在下面的框里打字也行。）', 'no-speech': '（没听到声音……离麦克风近一点，再按 V 说一次。）', 'audio-capture': '（找不到麦克风。在下面的框里打字也行。）', network: '（Chrome 的语音识别要联网，现在连不上。在下面的框里打字也行。）' }; if (M[e.error]) this.plead.reply = M[e.error]; if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') this.rec = null; this.pleadDraw(); } };
      r.onend = () => { if (this.plead) { this.plead.listening = false; this.pleadDraw(); } }; this.rec = r; } catch (e) { this.rec = null; } }
    { const inp = this.pInp = document.createElement('input'); inp.className = 'ovl'; inp.type = 'text'; inp.maxLength = 40; inp.autocomplete = 'off'; inp.placeholder = this.rec ? '也可以在这里打字撒娇，回车发送' : '在这里打字对奶奶撒娇，回车发送';
      inp.style.cssText = 'position:fixed;left:50%;top:74%;transform:translate(-50%,-50%);z-index:50;font:600 22px/1.2 "Kuaile","Fredoka",system-ui,sans-serif;padding:12px 16px;width:min(520px,60vw);border-radius:14px;border:3px solid #ffd47a;background:#fffbe8;color:#2a1a10;outline:none';
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !(e as any).isComposing) { e.preventDefault(); const v = inp.value.trim(); if (v && this.plead) { this.plead.heard = v; inp.value = ''; this.pleadHear(v); } } else if (e.key === 'Escape' && !(e as any).isComposing) { inp.blur(); this.pleadQuit(); } }); document.body.appendChild(inp); }
    bt.keyLegend && bt.keyLegend((this.rec ? '<b>V</b> 对奶奶说话 · ' : '') + '在框里打字也行 · <b>Esc</b> 不玩了（求奶奶放过）');
    this.pleadDraw(); }
  pInp: HTMLInputElement | null = null; pT: any = 0; pDone = false;
  pleadEnd() { clearTimeout(this.pT); try { this.rec && this.rec.abort(); } catch (e) { } this.rec = null; if (this.pInp) { this.pInp.remove(); this.pInp = null; } }
  pleadDraw() { const P = this.plead; if (!P) return; const head = '步数用完了……停在第 ' + (this.lv + 1) + ' 关\n\n';
    if (!this.rec) { this.big.setText(head + (P.reply ? '奶奶：' + P.reply + '\n\n' : '奶奶眯着眼睛看着你：「还想玩呀？」\n\n') + (P.heard ? '你说：「' + P.heard + '」\n' : '') + '在下面的框里打字：撒个娇求她再让你玩一次，\n或者求她放过你（比如「奶奶放过我吧」）\n\nEsc 不玩了'); return; }
    this.big.setText(head + (P.reply ? '奶奶：' + P.reply + '\n\n' : '奶奶眯着眼睛看着你：「还想玩呀？」\n\n') + (P.listening ? '🎤 在听……' + (P.heard ? '「' + P.heard + '」' : '') : (P.heard ? '你说：「' + P.heard + '」\n' : '') + '按 V 说话（或在下面打字）对奶奶撒个娇，求她再让你玩一次\n不想玩了也可以求她放过你（比如「奶奶放过我吧」）') + '\n\nEsc 不玩了'); }
  pleadListen() { const P = this.plead; if (!P || !this.rec || P.listening) return; try { if (!(window as any).__micTold) { (window as any).__micTold = true; BT().bark('第一次会问你能不能用麦克风。说的话由 Chrome 自带的语音识别转成文字（Chrome 会把声音发给 Google 处理），游戏本身不录音、不保存。'); } this.pDone = false; this.rec.start(); P.listening = true; P.heard = ''; P.reply = ''; BT().AU.sfx('blip', 1500); } catch (e) { } this.pleadDraw(); }
  pleadHear(text: string) { const P = this.plead, bt = BT(); if (!P) return; const t = text.toLowerCase().replace(/[\s，。！？,.!?~～]+/g, '');
    if (/放过|饶了|不玩了|不想玩|太难了|玩不了|算了|帮我理|你来理|letmeoff|toohard|giveup|skip|nomore/.test(t)) { P.reply = '好吧好吧，看你们愁的。剩下的奶奶自己理——快走吧！'; bt.AU.sfx('page', .8); bt.bark('……奶奶摆摆手放过我们了。'); this.pleadDraw(); if (this.pInp) this.pInp.style.display = 'none'; this.s.time.delayedCall(1600, () => { if (!this.plead) return; this.plead = null; this.pleadEnd(); this.total += this.score; this.big.setText('奶奶放过了你们\n（消消乐停在第 ' + (this.lv + 1) + ' 关）'); this.done(this.total, '奶奶放过了你们 · 停在第 ' + (this.lv + 1) + ' 关'); }); return; }
    const ask = /再|一次|一把|一局|让我|求|拜托|好不好|行不行|可不可以|嘛|again|onemore|please|letme|another/.test(t);
    const sweet = [/奶奶|婆婆|阿婆|姥姥|外婆|granny|grandma|nana/, /嘛|呀|啦|哟|呗|嘞|噢|喔|吧|啊|哦|呢/, /求求|拜托|好不好|好嘛|行嘛|可以嘛|pretty|please/, /最好|最美|最漂亮|最疼|最可爱|最善良|好人|心软|亲爱|宝贝|sweet|kind|best|lovely|dear/, /(.)\1/].filter(r => r.test(t)).length;
    const rude = /快点|凭什么|小气|抠门|赶紧|给我|必须|老太婆|stingy|hurry|now/.test(t) && sweet < 3;
    const say = (s2: string) => { P.reply = s2; }; // Granny answers in text (no synthesized voice anywhere in the game)
    P.n++;
    if (rude) { say(['哟，这么凶，奶奶可不吃这一套。', '好好说话，糖才会甜。'][P.n % 2]); bt.AU.sfx('uiErr'); }
    else if ((ask && sweet >= 2) || (ask && sweet >= 1 && P.n >= 2) || sweet >= 3) { say(['哎哟哟，拿你们这些小娃娃没办法——再来一次！', '嘴这么甜，奶奶怎么拒绝呀。去吧，再理一盘！', '好好好，就这一次哦。（她又往盘里倒了一把糖）'][Math.floor(Math.random() * 3)]); bt.AU.sfx('perfect'); bt.bark('……奶奶心软了！快，这次省着点步数。');
      this.pleadDraw(); if (this.pInp) this.pInp.style.display = 'none'; this.s.time.delayedCall(1800, () => { if (!this.plead) return; this.plead = null; this.pleadEnd(); bt.keyLegend && bt.keyLegend('拖动 / 点两个相邻的 = 交换 · 方向键 + 按住 <b>J</b> 再按方向 也行 · <b>Esc</b> 退出'); this.start(this.lv); }); return; }
    else if (ask) { say(['嗯？就这样呀？说得再甜一点嘛。', '光说「再来」可不行，奶奶要听好听的。', '再撒个娇试试？'][P.n % 3]); bt.AU.sfx('blip', 600); }
    else { say(['你说啥？奶奶耳朵不好，听不懂哟。', '想干嘛呀？想再玩就直说嘛。'][P.n % 2]); }
    this.pleadDraw(); }
  pleadQuit() { const P = this.plead; if (!P) return; this.pleadHear('奶奶放过我吧'); return;
  }
  pleadQuitNow() { const P = this.plead; if (!P) return; this.plead = null; this.pleadEnd(); this.total += this.score; this.big.setText('步数用完了……\n停在第 ' + (this.lv + 1) + ' 关'); this.done(this.total, '停在第 ' + (this.lv + 1) + ' 关'); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; this.busy -= dt; this.idle += dt;
    if (this.plead) { const typing = document.activeElement === this.pInp; if (!typing && JD(k.V) && this.rec) this.pleadListen(); else if (!typing && JD(k.ESC)) this.pleadQuit(); }
    else if (this.between) { if (JD(k.SPACE)) this.next(); }
    else { const hold = k.J.isDown; const D: [number, number][] = []; if (JD(k.LEFT) || JD(k.A)) D.push([-1, 0]); if (JD(k.RIGHT) || JD(k.D)) D.push([1, 0]); if (JD(k.UP) || JD(k.W)) D.push([0, -1]); if (JD(k.DOWN) || JD(k.S)) D.push([0, 1]);
      for (const [dx, dy] of D) { const nx = this.cx + dx, ny = this.cy + dy; if (nx < 0 || ny < 0 || nx >= this.N || ny >= this.N) continue; if (hold) this.swap(this.cx, this.cy, nx, ny); this.cx = nx; this.cy = ny; }
      if (this.idle > 6 && !this.hintM && this.busy <= 0) this.hintM = this.hasMove(); }
    const g = this.g, cs = this.cs, tt = this.s.time.now / 1000; g.clear();
    g.fillStyle(0x16123a, 1).fillRoundedRect(this.ox - 16, this.oy - 16, this.N * cs + 32, this.N * cs + 32, 22);
    for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) { const X = this.ox + x * cs, Y = this.oy + y * cs; g.fillStyle((x + y) % 2 ? 0x1c1840 : 0x221d4c, 1).fillRect(X, Y, cs, cs); }
    for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) { const c = this.b[y][x], o = this.off[y][x]; o[0] *= Math.pow(.0008, dt); o[1] *= Math.pow(.0008, dt); if (Math.abs(o[0]) < .5) o[0] = 0; if (Math.abs(o[1]) < .5) o[1] = 0; if (c.k < 0) continue;
      const X = this.ox + x * cs + cs / 2 + o[0], Y = this.oy + y * cs + cs / 2 + o[1], hint = this.hintM && ((this.hintM[0] === x && this.hintM[1] === y) || (this.hintM[2] === x && this.hintM[3] === y)), sc = hint ? 1 + .08 * Math.sin(tt * 8) : 1;
      if (c.sp === 4) { this.special(g, 4, X, Y, tt, sc); continue; }
      { const r = (cs - 14) / 2 * sc; const bc = TILE_BG[c.k % TILE_BG.length], dk = Phaser.Display.Color.IntegerToColor(bc).darken(22).color, dk2 = Phaser.Display.Color.IntegerToColor(bc).darken(38).color, lt = Phaser.Display.Color.IntegerToColor(bc).lighten(8).color, dep = 9 * sc; // a raised candy block: shadow, a darker side, the face, a lit top edge
        g.fillStyle(0x000000, .35).fillRoundedRect(X - r + 2, Y - r + dep + 6, r * 2, r * 2, 18); g.fillStyle(dk2, 1).fillRoundedRect(X - r, Y - r + dep, r * 2, r * 2, 18); g.fillStyle(dk, 1).fillRoundedRect(X - r, Y - r + dep * .5, r * 2, r * 2, 18);
        g.fillStyle(bc, 1).fillRoundedRect(X - r, Y - r, r * 2, r * 2, 18); g.fillStyle(lt, 1).fillRoundedRect(X - r + 5, Y - r + 4, r * 2 - 10, r * 1.15, 14); g.fillStyle(bc, 1).fillRoundedRect(X - r + 5, Y - r + r * .9, r * 2 - 10, r * 1.05, 14);
        g.fillStyle(0xffffff, .7).fillRoundedRect(X - r + 9, Y - r + 6, r * 2 - 18, 8, 4); g.fillStyle(0xffffff, .5).fillCircle(X - r + 14, Y - r + 20, 4); g.lineStyle(2, dk, .55).strokeRoundedRect(X - r + 1, Y - r + 1, r * 2 - 2, r * 2 - 2, 17); } // a light candy tile behind each icon
      icon(g, c.k, X, Y, .8 * sc);
      this.special(g, c.sp, X, Y, tt);
      { const iv = this.ice[y][x]; if (iv) { const r = cs / 2 - 4; g.fillStyle(0xcfefff, iv === 2 ? .72 : .5).fillRoundedRect(X - r, Y - r, r * 2, r * 2, 12); g.lineStyle(iv === 2 ? 6 : 4, 0xffffff, .9).strokeRoundedRect(X - r, Y - r, r * 2, r * 2, 12);
          g.lineStyle(3, 0xffffff, .8).lineBetween(X - r + 12, Y - r + 26, X - r + 34, Y - r + 12).lineBetween(X + r - 30, Y + r - 14, X + r - 12, Y + r - 30); if (iv === 2) g.lineStyle(3, 0x9ad0f0, .9).lineBetween(X - 10, Y - r + 4, X + 6, Y).lineBetween(X + 6, Y, X - 4, Y + r - 6); } } }
    g.lineStyle(5, 0xffd47a, 1).strokeRoundedRect(this.ox + this.cx * cs + 3, this.oy + this.cy * cs + 3, cs - 6, cs - 6, 12); if (this.sel) g.lineStyle(4, 0xffffff, 1).strokeRoundedRect(this.ox + this.sel[0] * cs + 8, this.oy + this.sel[1] * cs + 8, cs - 16, cs - 16, 10);
    this.fx = this.fx.filter(f => (f.t -= dt) > 0); for (const f of this.fx) { const X = this.ox + f.x * cs + cs / 2, Y = this.oy + f.y * cs + cs / 2;
      if (f.kind === 1) { const w = 60 * f.t / .55; g.fillStyle(0xffd47a, f.t).fillRect(this.ox, Y - w, this.N * cs, w * 2); g.fillStyle(0xffffff, f.t * 1.6).fillRect(this.ox, Y - w / 3, this.N * cs, w * 2 / 3); }
      else if (f.kind === 2) { const w = 60 * f.t / .55; g.fillStyle(0xffd47a, f.t).fillRect(X - w, this.oy, w * 2, this.N * cs); g.fillStyle(0xffffff, f.t * 1.6).fillRect(X - w / 3, this.oy, w * 2 / 3, this.N * cs); }
      else if (f.kind === 3) { const u = 1 - f.t / .55; g.fillStyle(0xffd47a, f.t).fillCircle(X, Y, cs * 1.7 * u); g.lineStyle(10 * f.t + 2, 0xffffff, f.t * 1.5).strokeCircle(X, Y, cs * 1.9 * u); }
      else if (f.kind === 4) { const u = 1 - f.t / .55; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + u * 3; g.lineStyle(6, [0xff5a6a, 0xffd23a, 0x8affb0, 0x6ac8ff, 0xc8a0ff, 0xff9ad8][i % 6], f.t * 1.6).lineBetween(X, Y, X + Math.cos(a) * 900 * u, Y + Math.sin(a) * 900 * u); } }
      else if (f.kind === 10) { const u = f.t / .32; g.fillStyle(0xffffff, u * .8).fillCircle(X, Y, 48 * (1.4 - u * .4)); if (f.k !== undefined && f.k >= 0) icon(g, f.k, X, Y, .8 * (.3 + u * .9)); }
      else if (f.kind === 12) { const u = 1 - f.t / .4; g.lineStyle(4, 0xffffff, 1 - u); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; g.lineBetween(X + Math.cos(a) * 10, Y + Math.sin(a) * 10, X + Math.cos(a) * (30 + u * 40), Y + Math.sin(a) * (30 + u * 40)); } }
      else if (f.kind === 11) { const u = 1 - f.t / .6; g.lineStyle(6 * (1 - u) + 1, 0xffd47a, 1 - u).strokeCircle(X, Y, 40 + u * 60); } }
    this.parts = this.parts.filter(p => (p.t -= dt) > 0); for (const p of this.parts) { p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle(p.c, Math.min(1, p.t * 2.5)).fillCircle(p.x, p.y, p.r * Math.min(1, p.t * 2 + .3)); }
    { const lx = 110; [1, 2, 3, 4].forEach((sp, i) => { const ly = this.ry[i]; const r = Math.min(40, (this.ry[1] - this.ry[0]) / 2 - 3); g.fillStyle(TILE_BG[0], 1).fillRoundedRect(lx - 40 - r, ly - r, r * 2, r * 2, 14); icon(g, 0, lx - 40, ly, .62); this.special(g, sp, lx - 40, ly, tt, .78); }); }
    this.big.setVisible(this.big.text !== '');
    // goals panel
    const L = this.L;
    const lines = [`第 ${this.lv + 1} / ${capOf(this.s, M3_LV.length)} 关`, '剩 ' + this.moves + ' 步', ...(L.score ? [`分数 ${this.score} / ${L.score}`] : ['分数 ' + this.score])];
    this.t.setText('消消乐    ' + lines.join('    ') + '    总分 ' + (this.total + (this.between ? 0 : this.score)) + '\n' + ((L.collect || []).map(c => ICON_N[c.k] + ' ' + Math.min(c.n, this.got[c.k] || 0) + '/' + c.n).concat(L.ice ? ['冰块还剩 ' + this.iceLeft()] : []).join('    ') || '到目标分就过关')); this.column();
  }
  // what each special tile looks like: candy stripes with arrows, a glowing gold wrapper, a rainbow ball
  special(g: Phaser.GameObjects.Graphics, sp: number, X: number, Y: number, tt: number, s = 1) {
    if (sp === 1 || sp === 2) { const h = sp === 1; for (let i = -1; i <= 1; i += 2) { g.fillStyle(0xd8303a, .9); if (h) g.fillRect(X - 42 * s, Y + i * 22 * s - 4 * s, 84 * s, 8 * s); else g.fillRect(X + i * 22 * s - 4 * s, Y - 42 * s, 8 * s, 84 * s); }
      g.fillStyle(0xd8303a, 1); const A = (ax: number, ay: number, dx: number, dy: number) => g.fillTriangle(ax + dx * 12 * s, ay + dy * 12 * s, ax - dy * 9 * s, ay + dx * 9 * s, ax + dy * 9 * s, ay - dx * 9 * s);
      const w = 4 * Math.sin(tt * 6) * s; if (h) { A(X - 44 * s - w, Y, -1, 0); A(X + 44 * s + w, Y, 1, 0); } else { A(X, Y - 44 * s - w, 0, -1); A(X, Y + 44 * s + w, 0, 1); } }
    if (sp === 3) { const p = .5 + .5 * Math.sin(tt * 6); g.lineStyle(8 * s, 0xffc83a, .5 + .5 * p).strokeRoundedRect(X - 46 * s, Y - 46 * s, 92 * s, 92 * s, 18 * s); g.lineStyle(14 * s, 0xffc83a, .15 + .2 * p).strokeRoundedRect(X - 52 * s, Y - 52 * s, 104 * s, 104 * s, 22 * s);
      for (let i = 0; i < 4; i++) { const a = tt * 2 + i * Math.PI / 2; g.fillStyle(0xfff2a0, 1).fillCircle(X + Math.cos(a) * 50 * s, Y + Math.sin(a) * 50 * s, 5 * s); } }
    if (sp === 4) { g.fillStyle(0x2a1a4a, 1).fillCircle(X, Y, 38 * s); for (let i = 0; i < 6; i++) { const a = tt * 2 + i * Math.PI / 3; g.fillStyle([0xff5a6a, 0xffd23a, 0x8affb0, 0x6ac8ff, 0xc8a0ff, 0xff9ad8][i], 1).fillCircle(X + Math.cos(a) * 20 * s, Y + Math.sin(a) * 20 * s, 12 * s); } g.fillStyle(0xffffff, 1).fillCircle(X, Y, 10 * s); }
  }
  destroy() { this.pleadEnd(); this.plead = null; this.s.input.off('pointerdown', this.pd, this); this.s.input.off('pointerup', this.pu, this); this.g.destroy(); this.t.destroy(); this.big.destroy(); this.pops.forEach(p => p.destroy()); this.leg.destroy(); this.legRows.forEach(t => t.destroy()); this.rul.destroy(); }
}

// ---------- 贪吃蛇 ----------
class Snake implements Mini {
  art: MiniArt;
  prev: [number, number][] = [];
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; C = 26; R = 13; cs = 62; ox = 0; oy = 186; body: [number, number][] = [[6, 6], [5, 6], [4, 6]]; dir: [number, number] = [1, 0]; turns: [number, number][] = []; grace = 0; food: [number, number] = [14, 6]; step = .15; acc = 0; score = 0; over = false;
  // power-ups lying on the field; snowmen appear as you grow
  items: { x: number; y: number; k: string; t: number }[] = []; obs: [number, number][] = []; born: Record<string, number> = {}; spawnT = 5; fx: Record<string, number> = {}; combo = 0; lastEat = -9; clock = 0; stage = 1; ate = 0;
  parts: { x: number; y: number; vx: number; vy: number; t: number; c: number; r: number }[] = []; pops: Phaser.GameObjects.Text[] = []; popI = 0; icons: Phaser.GameObjects.Text[] = [];
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.ox = (W - this.C * this.cs) / 2;
    this.art = new MiniArt(s, ['top_snow'], a => { const cs = this.cs, w = this.C * cs, h = this.R * cs; a.snow(0, 0, W, H).setTileScale(.8); a.shade(0x1a2050, .5); a.snow(this.ox, this.oy, w, h).setTileScale(.6); a.shade(0xffffff, .16, this.ox, this.oy, w, h);
      const q = s.add.graphics(); a.back.add(q); for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if ((x + y) % 2) q.fillStyle(0x6a7cc0, .13).fillRect(this.ox + x * cs, this.oy + y * cs, cs, cs);
      for (let y = -1; y <= this.R; y++) for (let x = -1; x <= this.C; x++) if (y < 0 || y === this.R || x < 0 || x === this.C) a.still('mfir', this.cx(x), this.cy(y) + 22, 29 + ((x * 7 + y * 5) & 3) * 1.6).setFlipX(!!((x + y) & 1)); });
    this.g = s.add.graphics(); this.t = plate(s.add.text(40, 30, '', F(28, '#ffffff', { lineSpacing: 6 }))); BT().keyLegend && BT().keyLegend('<b>↑↓←→</b> 转向 · 吃热可可变长 · 捡道具 · 别撞墙、别撞自己、别撞雪人 · <b>Esc</b> 退出');
    s.input.keyboard!.on('keydown', this.key, this);
    for (let i = 0; i < 10; i++) this.pops.push(s.add.text(0, 0, '', F(32, '#ffffff')).setOrigin(.5).setStroke('#1a2a4a', 7).setDepth(6).setVisible(false));
    for (let i = 0; i < 4; i++) this.icons.push(s.add.text(0, 0, '', F(40)).setOrigin(.5).setDepth(3).setVisible(false)); }
  free(): [number, number] { for (let n = 0; n < 500; n++) { const f: [number, number] = [Phaser.Math.Between(0, this.C - 1), Phaser.Math.Between(0, this.R - 1)], h = this.body[0];
      if (this.body.some(([x, y]) => x === f[0] && y === f[1]) || this.obs.some(([x, y]) => x === f[0] && y === f[1]) || this.items.some(i => i.x === f[0] && i.y === f[1]) || (this.food && this.food[0] === f[0] && this.food[1] === f[1]) || Math.abs(f[0] - h[0]) + Math.abs(f[1] - h[1]) < 4) continue; return f; } return [0, 0]; }
  place() { this.food = this.free(); }
  pop(x: number, y: number, txt: string, col = '#ffffff', size = 32) { const t = this.pops[this.popI++ % this.pops.length]; this.s.tweens.killTweensOf(t); t.setPosition(x, y).setText(txt).setColor(col).setFontSize(size).setAlpha(1).setScale(.4).setVisible(true);
    this.s.tweens.add({ targets: t, scale: 1, duration: 150, ease: 'Back.Out' }); this.s.tweens.add({ targets: t, y: y - 60, alpha: 0, delay: 450, duration: 600, onComplete: () => t.setVisible(false) }); }
  burst(x: number, y: number, c: number, n = 10) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 260; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: .5 + Math.random() * .3, c, r: 4 + Math.random() * 5 }); } }
  cx(x: number) { return this.ox + x * this.cs + this.cs / 2; } cy(y: number) { return this.oy + y * this.cs + this.cs / 2; }
  // steering: every press is remembered in order (up to two turns ahead), so a quick up-then-left is never dropped
  key(e: KeyboardEvent) { if (this.over || e.repeat || (BT().paused && BT().paused())) return; const d = ({ ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] } as Record<string, [number, number]>)[e.code]; if (!d) return;
    const last = this.turns[this.turns.length - 1] || this.dir; if (d[0] * last[0] + d[1] * last[1] === 0 && this.turns.length < 2) this.turns.push(d); }
  fatal(d: [number, number]) { const x = this.body[0][0] + d[0], y = this.body[0][1] + d[1]; return x < 0 || y < 0 || x >= this.C || y >= this.R || this.body.slice(0, -1).some(b => b[0] === x && b[1] === y) || this.obs.some(b => b[0] === x && b[1] === y); }
  // guest edition's hint button: the cocoa comes to you
  help() { if (this.over) return; const d = this.turns[0] || this.dir, h = this.body[0]; this.food = [(h[0] + d[0] + this.C) % this.C, (h[1] + d[1] + this.R) % this.R]; this.fx.magnet = Math.max(this.fx.magnet || 0, 3); this.acc = Math.max(this.acc, this.st); }
  get st() { return this.step * ((this.fx.slow || 0) > 0 ? 1.7 : 1); }
  update(dt: number) {
    const IT: Record<string, { e: string; n: string; c: number }> = { gold: { e: '🍪', n: '金姜饼 +50', c: 0xffc83a }, slow: { e: '❄️', n: '冰冻：慢下来 6 秒', c: 0x9ad8ff }, ghost: { e: '⭐', n: '无敌星：6 秒穿墙穿身', c: 0xfff27a }, magnet: { e: '🧲', n: '磁铁：热可可自己飞过来', c: 0xff6a6a }, x2: { e: '🔔', n: '铃铛：8 秒双倍分', c: 0xffd23a }, cut: { e: '✂️', n: '剪刀：尾巴剪短', c: 0xc8c8d8 } };
    for (const key in this.fx) this.fx[key] -= dt; this.clock += dt;
    if (!this.over) { this.spawnT -= dt; if (this.spawnT <= 0 && this.items.length < 2) { const keys = Object.keys(IT), k2 = keys[Phaser.Math.Between(0, keys.length - 1)], [ix, iy] = this.free(); this.items.push({ x: ix, y: iy, k: k2, t: 11 }); this.spawnT = Phaser.Math.FloatBetween(5, 8); }
      this.items = this.items.filter(i => (i.t -= dt) > 0);
      // a waiting turn hurries the snake to the next cell, so it bends almost as soon as you press
      const st = this.st; this.acc += dt * (this.turns.length ? 2.4 : 1);
      while (this.acc >= st) {
        // about to crash with no turn pressed: hold still for a blink, so a turn that comes a moment late still counts
        if (!EASY && !this.turns.length && (this.fx.ghost || 0) <= 0 && this.grace < .1 && this.fatal(this.dir)) { this.grace += dt; this.acc = st; break; }
        this.grace = 0; this.acc -= st; this.prev = this.body.map(b => [b[0], b[1]] as [number, number]); this.dir = this.turns.shift() || this.dir; const [hx, hy] = this.body[0], ghost = EASY || (this.fx.ghost || 0) > 0; let n: [number, number] = [hx + this.dir[0], hy + this.dir[1]];
        if (ghost) n = [(n[0] + this.C) % this.C, (n[1] + this.R) % this.R];
        const wall = n[0] < 0 || n[1] < 0 || n[0] >= this.C || n[1] >= this.R, self = this.body.slice(0, -1).some(([x, y]) => x === n[0] && y === n[1]), snowman = this.obs.some(([x, y]) => x === n[0] && y === n[1]);
        if (!ghost && (wall || self || snowman)) { this.over = true; BT().AU.sfx('crash'); this.s.cameras.main.shake(260, .012); this.burst(this.cx(hx), this.cy(hy), 0xe8303a, 24); this.done(this.score, (snowman ? '撞到雪人了！' : self ? '咬到自己了！' : '撞墙了！') + '长度 ' + this.body.length); break; }
        if (ghost && Math.abs(n[0] - hx) + Math.abs(n[1] - hy) > 1) this.prev = this.body.map(b => [b[0], b[1]] as [number, number]).map((b, i) => i === 0 ? [n[0] - this.dir[0], n[1] - this.dir[1]] as [number, number] : b); // wrapped: no sweep across the field
        this.body.unshift(n);
        // magnet: the cocoa slides one cell toward your head every step
        if ((this.fx.magnet || 0) > 0) { const fdx = Math.sign(n[0] - this.food[0]), fdy = Math.sign(n[1] - this.food[1]); const nf: [number, number] = Math.abs(n[0] - this.food[0]) >= Math.abs(n[1] - this.food[1]) ? [this.food[0] + fdx, this.food[1]] : [this.food[0], this.food[1] + fdy]; if (!this.obs.some(([x, y]) => x === nf[0] && y === nf[1])) this.food = nf; }
        const it = this.items.find(i => i.x === n[0] && i.y === n[1]);
        if (it) { this.items = this.items.filter(i => i !== it); const d = IT[it.k]; BT().AU.sfx('sparkle', 1.2); this.burst(this.cx(n[0]), this.cy(n[1]), d.c, 16); this.pop(this.cx(n[0]), this.cy(n[1]) - 30, d.n, '#fff2a0', 28);
          if (it.k === 'gold') this.score += 50 * ((this.fx.x2 || 0) > 0 ? 2 : 1); else if (it.k === 'cut') { const cut = Math.floor((this.body.length - 3) / 3); for (let q = 0; q < cut; q++) { const tl = this.body.pop()!; this.burst(this.cx(tl[0]), this.cy(tl[1]), 0xffffff, 4); } this.score += cut * 5; } else this.fx[it.k] = it.k === 'x2' || it.k === 'magnet' ? 8 : 6; }
        if (n[0] === this.food[0] && n[1] === this.food[1]) { this.combo = this.clock - this.lastEat < 3 ? this.combo + 1 : 0; this.lastEat = this.clock; const pts = (10 + this.combo * 5) * ((this.fx.x2 || 0) > 0 ? 2 : 1); this.score += pts; BT().AU.sfx('bubble', Math.min(14, this.combo * 2)); if (this.combo >= 2) BT().AU.sfx('combo', this.combo);
          this.step = Math.max(.085, this.step * .985); BT().AU.sfx('pickup', .5); this.burst(this.cx(n[0]), this.cy(n[1]), 0x8a4a2a, 10); this.pop(this.cx(n[0]), this.cy(n[1]) - 30, '+' + pts + (this.combo ? '  连吃 ×' + (this.combo + 1) : ''), this.combo ? '#ffd47a' : '#ffffff');
          if (this.body.length % 5 === 0 && this.obs.length < 10) { const o = this.free(); this.obs.push(o); this.pop(this.cx(o[0]), this.cy(o[1]) - 30, '冒出一个雪人！', '#bfe8ff', 24); }
          this.ate++; const needN = 4 + this.stage * 2; if (this.ate >= needN) { this.ate = 0; if (this.stage >= capOf(this.s, 6)) { this.over = true; this.score += 500; BT().AU.sfx('perfect', .8); this.done(this.score, this.stage + ' 关全部通过！长度 ' + this.body.length); break; }
            this.stage++; this.step = Math.max(.07, this.step * (this.stage >= capOf(this.s, 6) ? .86 : .93)); for (let q = 0; q < (this.stage >= capOf(this.s, 6) ? 5 : 2); q++) { const o = this.free(); this.obs.push(o); } this.score += 100 * this.stage; BT().AU.sfx('perfect', .6); this.pop(W / 2, this.oy - 30, '第 ' + this.stage + ' 关！更快了，雪人也更多', '#ffd47a', 40); }
          this.place(); } else this.body.pop(); } }
    const g = this.g, cs = this.cs, tt = this.s.time.now / 1000, f = this.over ? 1 : Math.min(1, this.acc / this.st); g.clear();
    const art = this.art, on = art.ready; if (on) art.kit.begin();
    // a snowy field with a hedge of little pine trees
    if (!on) {
    for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) g.fillStyle((x + y) % 2 ? 0xe8f0fb : 0xdde8f7, 1).fillRect(this.ox + x * cs, this.oy + y * cs, cs, cs);
    for (let i = 0; i < 12; i++) { const sx = this.ox + ((i * 367) % (this.C * cs)), sy = this.oy + ((i * 211) % (this.R * cs)); g.fillStyle(0xffffff, .9).fillCircle(sx, sy, 3); }
    for (let x = -1; x <= this.C; x += 1) for (const y of [-1, this.R]) { const X = this.ox + x * cs + cs / 2, Y = this.oy + y * cs + cs / 2; g.fillStyle(0x2f8a4a, 1).fillTriangle(X, Y - 26, X - 20, Y + 18, X + 20, Y + 18); g.fillStyle(0xffffff, .85).fillTriangle(X, Y - 26, X - 8, Y - 10, X + 8, Y - 10); }
    for (let y = 0; y < this.R; y++) for (const x of [-1, this.C]) { const X = this.ox + x * cs + cs / 2, Y = this.oy + y * cs + cs / 2; g.fillStyle(0x2f8a4a, 1).fillTriangle(X, Y - 26, X - 20, Y + 18, X + 20, Y + 18); g.fillStyle(0xffffff, .85).fillTriangle(X, Y - 26, X - 8, Y - 10, X + 8, Y - 10); }
    }
    // hot cocoa with curling steam
    { const [fx, fy] = this.food, X = this.ox + fx * cs + cs / 2, Y = this.oy + fy * cs + cs / 2 + Math.sin(tt * 3) * 2; if (on) art.kit.put('cup', 'mcup', X - 3, Y + 24, 58); else { g.fillStyle(0x000000, .12).fillEllipse(X, Y + 20, 40, 10); g.fillStyle(0xe8303a, 1).fillRoundedRect(X - 16, Y - 14, 30, 32, 7); g.fillStyle(0xffffff, 1).fillRect(X - 16, Y - 2, 30, 6); g.lineStyle(5, 0xe8303a, 1).strokeCircle(X + 18, Y + 2, 7); g.fillStyle(0x6a3a1a, 1).fillEllipse(X - 1, Y - 14, 28, 8); g.fillStyle(0xffffff, 1).fillCircle(X - 6, Y - 16, 4).fillCircle(X + 3, Y - 17, 3); }
      for (let i = 0; i < 3; i++) { const ph = (tt * .8 + i / 3) % 1; g.fillStyle(0xffffff, .7 * (1 - ph)).fillCircle(X - 6 + i * 6 + Math.sin(ph * 6 + i) * 5, Y - 22 - ph * 26, 4 + ph * 3); } }
    // snowmen (obstacles)
    for (const [ox2, oy2] of this.obs) { const X = this.cx(ox2), Y = this.cy(oy2); if (on) { const id = 'm' + ox2 + '_' + oy2, a = tt - (this.born[id] ??= tt), pop = a < .5 ? 1 - Math.exp(-a * 9) * Math.cos(a * 16) : 1, w = calm() ? 0 : Math.sin(tt * 2.2 + ox2 * 1.7 + oy2), im = art.kit.put(id, 'mman', X, Y + 26, 54, oy2).setAngle(w * 3.5); im.scaleX *= pop * (1 - w * .015); im.scaleY *= pop * (1 + Math.sin(tt * 4.4 + ox2 * 1.7) * (calm() ? 0 : .025)); continue; } g.fillStyle(0x000000, .12).fillEllipse(X + 3, Y + 26, 44, 12); g.fillStyle(0xffffff, 1).fillCircle(X, Y + 10, 20).fillCircle(X, Y - 14, 14); g.lineStyle(2, 0xb8c8e0, 1).strokeCircle(X, Y + 10, 20).strokeCircle(X, Y - 14, 14);
      g.fillStyle(0x1a1a2a, 1).fillCircle(X - 5, Y - 17, 2.5).fillCircle(X + 5, Y - 17, 2.5).fillCircle(X, Y + 4, 2.5).fillCircle(X, Y + 14, 2.5); g.fillStyle(0xff8a2a, 1).fillTriangle(X, Y - 13, X + 12, Y - 11, X, Y - 9); g.fillStyle(0xd8303a, 1).fillRect(X - 13, Y - 4, 26, 5); g.fillStyle(0x2a2a3a, 1).fillRect(X - 10, Y - 34, 20, 10).fillRect(X - 15, Y - 26, 30, 4); }
    if (on) art.kit.end();
    // power-ups: a glowing disc with an icon, blinking when about to vanish
    this.icons.forEach(t => t.setVisible(false)); this.items.forEach((it, i) => { const X = this.cx(it.x), Y = this.cy(it.y) + Math.sin(tt * 4 + i) * 3, d = IT[it.k], blink = it.t < 3 && (tt * 6) % 1 < .4; if (blink) return;
      g.fillStyle(d.c, .35 + .2 * Math.sin(tt * 6)).fillCircle(X, Y, 30); g.lineStyle(3, 0xffffff, .9).strokeCircle(X, Y, 26 + 3 * Math.sin(tt * 6)); const ic = this.icons[i]; if (ic) ic.setText(d.e).setPosition(X, Y).setVisible(true); });
    // the snake: a candy-cane snow dragon in a Santa hat, sliding smoothly between cells
    const pts = this.body.map(([x, y], i) => { const p = this.prev[i] || this.prev[this.prev.length - 1] || [x, y]; return [this.ox + (p[0] + (x - p[0]) * f) * cs + cs / 2, this.oy + (p[1] + (y - p[1]) * f) * cs + cs / 2]; });
    const n = pts.length; for (let i = n - 1; i >= 1; i--) { const [x1, y1] = pts[i], [x2, y2] = pts[i - 1], r = 27 - 11 * (i / Math.max(1, n - 1)); for (let q = 0; q < 4; q++) { const u = q / 4, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u; g.fillStyle(0x000000, .1).fillCircle(x + 3, y + 5, r); } }
    for (let i = n - 1; i >= 1; i--) { const [x1, y1] = pts[i], [x2, y2] = pts[i - 1], r = 27 - 11 * (i / Math.max(1, n - 1)); for (let q = 0; q < 4; q++) { const u = q / 4, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u, band = ((i * 4 + q) >> 2) % 2; g.fillStyle(band ? 0xe8303a : 0xffffff, 1).fillCircle(x, y, r); } }
    if (n) { const [hx, hy] = pts[0], [dx, dy] = this.turns[0] || this.dir /* the head looks where you pressed right away */, px = -dy, py = dx; g.fillStyle(0xffffff, 1).fillCircle(hx, hy, 32); g.fillStyle(0xffb0b8, .8).fillCircle(hx + px * 15 + dx * 4, hy + py * 15 + dy * 4, 5).fillCircle(hx - px * 15 + dx * 4, hy - py * 15 + dy * 4, 5);
      const blink = (tt % 3.5) < .12; for (const sd of [1, -1]) { const ex = hx + px * 10 * sd + dx * 9, ey = hy + py * 10 * sd + dy * 9; if (blink) g.lineStyle(3, 0x1a1a3a, 1).lineBetween(ex - 4, ey, ex + 4, ey); else { g.fillStyle(0x1a1a3a, 1).fillCircle(ex, ey, 5); g.fillStyle(0xffffff, 1).fillCircle(ex + 1.5, ey - 1.5, 1.8); } }
      if ((tt * 2) % 2 < .5) { g.lineStyle(3, 0xe8303a, 1).lineBetween(hx + dx * 26, hy + dy * 26, hx + dx * 36, hy + dy * 36); }
      const hb = [hx - dx * 12, hy - dy * 12]; g.fillStyle(0xe8303a, 1).fillTriangle(hb[0] + px * 20, hb[1] + py * 20, hb[0] - px * 20, hb[1] - py * 20, hb[0] - dx * 30 + px * 8, hb[1] - dy * 30 + py * 8); g.fillStyle(0xffffff, 1).fillCircle(hb[0] - dx * 30 + px * 8, hb[1] - dy * 30 + py * 8, 6); g.lineStyle(7, 0xffffff, 1).lineBetween(hb[0] + px * 21, hb[1] + py * 21, hb[0] - px * 21, hb[1] - py * 21); }
    if ((this.fx.ghost || 0) > 0 && n) { const [hx2, hy2] = pts[0]; g.lineStyle(6, 0xfff27a, .5 + .4 * Math.sin(tt * 12)).strokeCircle(hx2, hy2, 40); }
    if ((this.fx.magnet || 0) > 0 && n) { const [hx2, hy2] = pts[0], FX = this.cx(this.food[0]), FY = this.cy(this.food[1]); g.lineStyle(3, 0xff6a6a, .4).lineBetween(hx2, hy2, FX, FY); }
    if ((this.fx.slow || 0) > 0) { g.fillStyle(0x9ad8ff, .12).fillRect(this.ox, this.oy, this.C * cs, this.R * cs); }
    this.parts = this.parts.filter(p => (p.t -= dt) > 0); for (const p of this.parts) { p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle(p.c, Math.min(1, p.t * 2.5)).fillCircle(p.x, p.y, p.r); }
    const act = [['slow', '❄️ 慢'], ['ghost', '⭐ 无敌'], ['magnet', '🧲 磁铁'], ['x2', '🔔 双倍']].filter(([k2]) => (this.fx[k2] || 0) > 0).map(([k2, l]) => l + ' ' + Math.ceil(this.fx[k2]));
    this.t.setText(`贪吃蛇 · 第 ${this.stage} / ${capOf(this.s, 6)} 关（还差 ${4 + this.stage * 2 - this.ate} 杯）    长度 ${this.body.length}    分数 ${this.score}${this.combo ? '    连吃 ×' + (this.combo + 1) : ''}    ${act.join('  ')}\n🍪+50  ❄️变慢  ⭐穿墙穿身  🧲吸可可  🔔双倍  ✂️剪尾  · 每 5 节冒个雪人`); }
  destroy() { this.s.input.keyboard?.off('keydown', this.key, this); this.art.destroy(); this.g.destroy(); this.t.destroy(); this.pops.forEach(p => p.destroy()); this.icons.forEach(p => p.destroy()); }
}

// ---------- 跳礼盒 ----------
class Hop implements Mini {
  art: MiniArt; front: Phaser.GameObjects.Container; ground: Phaser.GameObjects.TileSprite[] = []; ids = 0;
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; plats: { x: number; w: number; c: number; base?: number; amp?: number; ph?: number }[] = []; hops = 0; tt = 0; px = 0; py = 0; charge = 0; flying = false; fx = 0; vy = 0; vx = 0; camX = 0; score = 0; combo = 0; over = false; hold = false; pdown = false; falling = 0;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.art = new MiniArt(s, ['top_snow', 'top_bank'], a => { const Y = 806; const edge = s.add.tileSprite(0, Y - 34, W, 96, 'top_bank').setOrigin(0).setFlipY(true); this.ground = [edge, a.snow(0, Y + 46, W, H - Y - 46)]; this.front.add(this.ground); a.shade(0x141040, .22, 0, Y + 46, W, H, this.front); });
    this.g = s.add.graphics(); this.front = s.add.container(0, 0); this.t = plate(s.add.text(40, 30, '', F(28))); this.plats = [{ x: 400, w: 200, c: 0xe84a5a }]; for (let i = 0; i < 3; i++) this.addPlat(); this.px = 400; BT().keyLegend && BT().keyLegend('按住 <b>J</b> / <b>空格</b> / 鼠标 蓄力，松开起跳 · <b>Esc</b> 退出');
    s.input.on('pointerdown', this.pd, this); s.input.on('pointerup', this.pu, this); }
  pd() { this.pdown = true; } pu() { this.pdown = false; }
  // guest edition's hint button: a jump that lands on the middle of the next box, wherever it will be by then
  help() { if (this.flying || this.over) return; const q = this.plats[1]; if (!q) return; const x = q.amp ? q.base! + Math.sin((this.tt + .7) * 1.6 + q.ph!) * q.amp : q.x; this.hold = true; this.charge = (x - this.px) / 520; this.pdown = false; this.hgo = true; this.aim = q; } hgo = false; aim: any = null;
  get lvl() { return Math.min(6, 1 + Math.floor(this.hops / 7)); }
  // the little snowman, picture only: it breathes and blinks, crouches while you charge, stretches in the air, and springs back when it lands
  sq = 0; sv = 0; air = false; gladT = 0; snow: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
  man(dt: number, X: number, Y: number, GY: number) { const K = this.art.kit, t = this.tt, st = calm(), d = Math.min(.033, dt), was = this.air; this.air = this.flying;
    if (was && !this.flying && !this.falling) { this.sv = -7.5; if (this.combo > 0) this.gladT = .9; else this.gladT = .35; if (!st) for (let i = 0; i < 10; i++) this.snow.push({ x: this.px + (Math.random() - .5) * 40, y: GY - 40, vx: (Math.random() - .5) * 300, vy: -60 - Math.random() * 130, t: 0 }); }
    if (!was && this.flying) this.sv = 5; this.gladT -= d;
    const aim = this.flying ? Phaser.Math.Clamp(Math.abs(this.vy) / 900 * .16, 0, .16) : this.hold ? -Math.min(.42, this.charge * .27) : 0; for (let i = 0; i < 2; i++) { this.sv += ((aim - this.sq) * 330 - this.sv * 13) * d / 2; this.sq += this.sv * d / 2; } this.sq = Phaser.Math.Clamp(this.sq, -.45, .32);
    const blink = t % 3.4 > 3.25 || (t + 1.1) % 7.3 > 7.17, f = this.falling ? 'fall' : this.flying ? 'air' : this.hold && this.charge > .08 ? 'load' : this.gladT > 0 ? 'glad' : blink ? 'blink' : 'idle';
    const q = this.sq + (st || this.flying || this.hold ? 0 : Math.sin(t * 3) * .018), shake = this.hold && this.charge > 1.1 && !st ? Math.sin(t * 60) * 1.6 : 0, hang = Math.max(0, 1 + this.py / 420);
    if (!this.falling) this.art.back.bringToTop(K.glow('sh', X, GY - 37, 84 * hang, 20 * hang, 0x0a0820, .62 * hang, 1, false));
    const im = K.put('man', 'jm_' + f + 'x', X + shake, Y, 80, 2), lean = this.falling ? this.falling * 260 - 260 : this.flying ? Phaser.Math.Clamp(-this.vy / 900 * -7, -7, 9) : st ? 0 : Math.sin(t * 1.5) * 1.6; im.scaleX *= 1 - q * .62; im.scaleY *= 1 + q; im.setAngle(lean); this.art.back.bringToTop(im);
    this.snow = this.snow.filter(p => (p.t += d) < .5); for (const p of this.snow) { p.x += p.vx * d; p.y += p.vy * d; p.vy += 520 * d; this.g.fillStyle(0xffffff, .8 * (1 - p.t / .5)).fillCircle(p.x - this.camX, p.y, 4 - p.t * 4); } }
  // six levels: boxes get narrower and further apart, and from level 4 some of them slide back and forth
  addPlat() { const L = this.plats[this.plats.length - 1], lv = Math.min(6, 1 + Math.floor((this.hops + this.plats.length) / 7)); const w = Phaser.Math.Between(Math.max(62, 100 - lv * 8), Math.max(100, 200 - lv * 18)), x = (L.base ?? L.x) + Phaser.Math.Between(260 + lv * 25, Math.min(780, 560 + lv * 35));
    const mv = lv >= 4 && Math.random() < (lv >= 6 ? 1 : .3 + (lv - 4) * .3); this.plats.push({ x, w, c: [0xe84a5a, 0x4ac0ff, 0x8affb0, 0xffd23a, 0xc8a0ff][Phaser.Math.Between(0, 4)], base: x, amp: mv ? 40 + lv * 14 : 0, ph: Math.random() * 6 }); }
  update(dt: number) { const k = this.s.keys, down = !this.hgo && (k.SPACE.isDown || this.pdown), bt = BT(), GY = 760; this.hgo = false;
    if (!this.flying && !this.over) { if (down) { this.charge = Math.min(1.6, this.charge + dt); this.hold = true; } else if (this.hold) { this.hold = false; this.flying = true; const d = this.charge * 520; this.vx = d / .7; this.vy = -900; this.fx = this.px; this.charge = 0; bt.AU.sfx('jump', .6); bt.AU.sfx('whoosh', .5); } }
    if (this.flying) { this.px += this.vx * dt; this.py += this.vy * dt; this.vy += 2571 * dt; if (this.py >= 0 && this.vy > 0) { this.py = 0; this.flying = false; if (this.aim) { this.px = this.aim.x; this.aim = null; } const p = this.plats.find(q => Math.abs(q.x - this.px) <= q.w / 2 + 12); const cur = this.plats[0];
        if (!p && EASY) { this.px = cur.x; this.combo = 0; bt.AU.sfx('bounce', 1); bt.bark('差点掉下去！我拉住你了，再跳一次。'); }
        else if (!p) { this.falling = 1; this.over = true; bt.AU.sfx('crash'); this.s.time.delayedCall(900, () => this.done(this.score, '掉下去了！')); }
        else if (p !== cur) { const lv0 = this.lvl; this.hops++; p.amp = 0; p.base = p.x; if (this.lvl > lv0) { bt.UI && bt.UI.toast('第 ' + this.lvl + ' 关', this.lvl >= 4 ? '有的盒子会左右移动了' : '盒子更小、更远了'); bt.AU.sfx('win', .8); } if (this.hops >= capOf(this.s, 6) * 7) { this.over = true; this.score += 100; this.s.time.delayedCall(600, () => this.done(this.score, capOf(this.s, 6) + ' 关全部跳完了！')); } const center = Math.abs(p.x - this.px) < 18; this.combo = center ? this.combo + 1 : 0; this.score += center ? 2 * this.combo : 1; bt.AU.sfx('bounce', 1); bt.AU.sfx('thud', .35); if (center) { bt.AU.sfx('ding', .8); if (this.combo >= 2) bt.AU.sfx('combo', this.combo); } while (this.plats[0] !== p) { this.plats.shift(); this.addPlat(); } } } }
    this.tt += dt; for (let i = 1; i < this.plats.length; i++) { const q = this.plats[i]; if (q.amp) q.x = q.base! + Math.sin(this.tt * 1.6 + q.ph!) * q.amp; }
    if (this.falling > 0) { this.falling += dt; this.py += 900 * dt * this.falling; }
    this.camX += ((this.plats[0].x - 400) - this.camX) * Math.min(1, dt * 4);
    const g = this.g, cx = this.camX, art = this.art, on = art.ready; g.clear(); if (on) { art.kit.begin(); this.ground.forEach(t => { t.tilePositionX = cx / t.tileScaleX; }); } else g.fillStyle(0x2a2458, 1).fillRect(0, GY + 40, W, 300);
    for (const p of this.plats) { const X = p.x - cx; if (on) { (p as any).id ??= 'g' + (this.ids++ % 8); const im = art.kit.put((p as any).id, 'gb' + [0xe84a5a, 0x4ac0ff, 0x8affb0, 0xffd23a, 0xc8a0ff].indexOf(p.c) + 'x', X, GY + 52, 83); im.scaleX *= p.w / 166; continue; } g.fillStyle(0x000000, .2).fillEllipse(X + 10, GY + 50, p.w, 24); g.fillStyle(p.c, 1).fillRect(X - p.w / 2, GY - 40, p.w, 90); g.fillStyle(0xffffff, .25).fillRect(X - p.w / 2, GY - 40, p.w, 16); g.fillStyle(0xffd23a, 1).fillRect(X - 8, GY - 40, 16, 90); g.fillStyle(0xffffff, .5).fillCircle(X, GY - 40, 6); }
    const X = this.px - cx, Y = GY - 40 + this.py, sq = 1 - this.charge * .25; if (!on) { if (!this.falling) g.fillStyle(0x000000, .25).fillEllipse(X, GY - 36, 60, 14); g.fillStyle(0xf4f8ff, 1).fillEllipse(X, Y - 40 * sq, 56, 80 * sq); g.fillStyle(0xe8303a, 1).fillRect(X - 26, Y - 50 * sq, 52, 10); g.fillStyle(0x1a1a3a, 1).fillCircle(X - 9, Y - 64 * sq, 4).fillCircle(X + 9, Y - 64 * sq, 4); }
    if (on) this.man(dt, X, GY - 38 + this.py, GY);
    if (on) art.kit.end(); else if (this.falling) g.fillStyle(0x2a2458, 1).fillRect(0, GY + 40, W, 300);
    if (this.hold) { g.fillStyle(0x101830, .7).fillRect(X - 60, Y - 152, 120, 14); g.fillStyle(0xffd47a, 1).fillRect(X - 60, Y - 152, 120 * this.charge / 1.6, 14); }
    this.t.setText(`跳礼盒 · 第 ${this.lvl} / ${capOf(this.s, 6)} 关（${this.hops} / ${capOf(this.s, 6) * 7} 跳）    分数 ${this.score}${this.combo > 1 ? '    连续跳中心 ×' + this.combo : ''}`); }
  destroy() { this.s.input.off('pointerdown', this.pd, this); this.s.input.off('pointerup', this.pu, this); this.art.destroy(); this.front.destroy(); this.g.destroy(); this.t.destroy(); }
}

// ---------- 碰碰车 ----------
// car physics: speed along the nose (↑ throttle, ↓ brake then reverse, coast to a stop), steering scaled by speed, knock-back on hits
type Car = { x: number; y: number; a: number; v: number; kx: number; ky: number; team: number; col: number; name: string; cd: number; hair: number; flash: number };
class Bumper implements Mini {
  art: MiniArt; mid: Phaser.GameObjects.Container; top: Phaser.GameObjects.Graphics;
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; tags: Phaser.GameObjects.Text[] = []; cars: Car[] = []; time = 60; score = 0; them = 0; over = false; round = 1; sparks: { x: number; y: number; t: number }[] = [];
  parts: { x: number; y: number; vx: number; vy: number; t: number; c: number; r: number; g?: number }[] = []; skids: { x: number; y: number; t: number }[] = []; rings: { x: number; y: number; t: number; c: number }[] = []; pops: Phaser.GameObjects.Text[] = []; popI = 0; warned = false; hud = 0;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.art = new MiniArt(s, ['mini_rink'], a => { a.full('mini_rink'); a.kit.into = this.mid; }); this.g = s.add.graphics(); this.mid = s.add.container(0, 0); this.top = s.add.graphics(); this.t = plate(s.add.text(40, 30, '', F(28)));
    const C = (x: number, y: number, team: number, col: number, name: string, hair: number) => { this.cars.push({ x, y, a: team ? Math.PI : 0, v: 0, kx: 0, ky: 0, team, col, name, cd: 0, hair, flash: 0 }); this.tags.push(s.add.text(0, 0, name, F(22, team ? '#ffb0b0' : '#bfe0ff')).setOrigin(.5)); };
    for (let i = 0; i < 8; i++) this.pops.push(s.add.text(0, 0, '', F(44, '#ffffff')).setOrigin(.5).setStroke('#1a1030', 9).setDepth(6).setVisible(false));
    C(560, 440, 0, 0x4a8ae8, '你', 0x2a1a10); C(560, 740, 0, 0xe86a3a, 'Dream', 0x3a1a10); C(1360, 440, 1, 0x5ac85a, '雪人', 0xffffff); C(1360, 740, 1, 0xa080e0, '驯鹿', 0x8a5a2a);
    BT().keyLegend && BT().keyLegend('<b>↑</b> 油门 · <b>↓</b> 刹车 / 倒车 · <b>←→</b> 转方向盘 · 用车头去撞对面的车 · <b>Esc</b> 退出'); }
  pop(x: number, y: number, txt: string, col = '#ffffff', size = 44) { const t = this.pops[this.popI++ % this.pops.length]; this.s.tweens.killTweensOf(t); t.setPosition(x, y).setText(txt).setColor(col).setFontSize(size).setAlpha(1).setScale(.3).setAngle(Phaser.Math.Between(-12, 12)).setVisible(true);
    this.s.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.Out' }); this.s.tweens.add({ targets: t, y: y - 80, alpha: 0, delay: 450, duration: 650, onComplete: () => t.setVisible(false) }); }
  burst(x: number, y: number, c: number, n: number, sp = 380, grav = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (.3 + Math.random() * .9); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .4 + Math.random() * .4, c, r: 4 + Math.random() * 6, g: grav }); } }
  drive(c: Car, th: number, steer: number, dt: number) { const MAXF = 560, MAXR = -260;
    if (th > 0) c.v = Math.min(MAXF, c.v + 620 * th * dt); else if (th < 0) c.v = c.v > 0 ? Math.max(0, c.v - 1300 * dt) : Math.max(MAXR, c.v - 420 * dt); else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 380 * dt);
    const grip = Math.min(1, Math.abs(c.v) / 140); c.a += steer * 2.8 * grip * Math.sign(c.v || 1) * dt; }
  help() { if (this.over) return; this.score++; this.time = Math.max(.1, this.time - 8); this.pop(W / 2, H / 2, '砰！ +1', '#9affb0'); BT().AU.sfx('impact', .8); } // guest edition's hint button
  update(dt: number) { const k = this.s.keys, bt = BT(); if (!this.over) { this.time -= dt; if (this.time <= 0) { if (this.round < 1) { this.round++; this.time = 40; this.warned = false; const P0 = [[560, 440, 0], [560, 740, 0], [1360, 440, Math.PI], [1360, 740, Math.PI]]; this.cars.forEach((c, i) => Object.assign(c, { x: P0[i][0], y: P0[i][1], a: P0[i][2], v: 0, kx: 0, ky: 0 })); bt.AU.sfx('gate', .6); this.pop(W / 2, H / 2 - 100, '第 ' + this.round + ' / 3 轮 · ' + (this.round === 2 ? '对面开得更快了' : '最后一轮：对面全力追你'), '#ffd23a', 56); }
      else { this.over = true; this.done(Math.max(0, this.score * 100 - this.them * 40), (this.score > this.them ? '你们队赢了！' : this.score === this.them ? '平手！' : '对面撞得更多……') + ' ' + this.score + ' : ' + this.them); } } }
    const L = 240, R = 1680, T = 190, B = 970; if (!this.warned && this.time < 10 && !this.over) { this.warned = true; this.pop(W / 2, H / 2 - 120, '最后 10 秒！', '#ffd23a', 64); bt.AU.sfx('gate', .5); } this.hud -= dt;
    for (const c of this.cars) { c.cd -= dt; c.flash -= dt;
      if (c.name === '你') this.drive(c, (k.UP.isDown || k.W.isDown ? 1 : 0) - (k.DOWN.isDown || k.S.isDown ? 1 : 0), (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0), dt);
      else { const foes = this.cars.filter(o => o.team !== c.team); const tg = foes.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; const want = Math.atan2(tg.y - c.y, tg.x - c.x); const d = Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a)); this.drive(c, Math.abs(d) > 2.2 ? -0.6 : c.team ? [0, .72, .78, .9][this.round] : .85, Phaser.Math.Clamp(d * 2, -1, 1), dt); }
      if ((c as any).spin) { c.a += (c as any).spin * dt; (c as any).spin *= Math.pow(.03, dt); if (Math.abs((c as any).spin) < .2) (c as any).spin = 0; }
      c.x += (Math.cos(c.a) * c.v + c.kx) * dt; c.y += (Math.sin(c.a) * c.v + c.ky) * dt; c.kx *= Math.pow(.02, dt); c.ky *= Math.pow(.02, dt);
      const sp0 = Math.abs(c.v); let wall = false;
      if (c.x < L + 80 || c.x > R - 80) { c.kx = (c.x < L + 80 ? 1 : -1) * Math.abs(c.v) * .6; c.v *= .3; c.x = Phaser.Math.Clamp(c.x, L + 80, R - 80); wall = true; }
      if (c.y < T + 80 || c.y > B - 80) { c.ky = (c.y < T + 80 ? 1 : -1) * Math.abs(c.v) * .6; c.v *= .3; c.y = Phaser.Math.Clamp(c.y, T + 80, B - 80); wall = true; }
      if (wall && sp0 > 200) { this.burst(c.x + Math.cos(c.a) * 70, c.y + Math.sin(c.a) * 70, 0xffd23a, 8, 260); bt.AU.sfx('impact', .5); }
      // exhaust puffs at speed, skid marks when turning hard
      const spd = Math.abs(c.v); if (spd > 300 && Math.random() < dt * 30) this.parts.push({ x: c.x - Math.cos(c.a) * 80, y: c.y - Math.sin(c.a) * 80, vx: -Math.cos(c.a) * 60 + (Math.random() - .5) * 40, vy: -Math.sin(c.a) * 60 + (Math.random() - .5) * 40, t: .5, c: 0xe8e0ff, r: 8 + Math.random() * 6 });
      if (spd > 260 && Math.abs(c.a - ((c as any).pa ?? c.a)) > dt * 1.6) for (const sd of [-1, 1]) this.skids.push({ x: c.x - Math.cos(c.a) * 50 - Math.sin(c.a) * 40 * sd, y: c.y - Math.sin(c.a) * 50 + Math.cos(c.a) * 40 * sd, t: 1.6 }); (c as any).pa = c.a; }
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = this.cars[i], b = this.cars[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 150 || d === 0) continue;
      const nx = dx / d, ny = dy / d, o = (150 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
      const va = Math.cos(a.a) * a.v * nx + Math.sin(a.a) * a.v * ny, vb = -(Math.cos(b.a) * b.v * nx + Math.sin(b.a) * b.v * ny), rel = va + vb; if (rel < 60) continue;
      b.kx += nx * rel * .9; b.ky += ny * rel * .9; a.kx -= nx * rel * .5; a.ky -= ny * rel * .5; a.v *= .35; b.v *= .35; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; this.sparks.push({ x: mx, y: my, t: .35 }); this.burst(mx, my, 0xfff2a0, Math.min(18, 6 + rel / 40), 300 + rel * .6); this.burst(mx, my, b.col, 6, 260); if (rel > 150) this.rings.push({ x: mx, y: my, t: .45, c: 0xffffff });
      bt.AU.sfx('impact', Math.min(1.2, rel / 400)); this.s.cameras.main.shake(70, Math.min(.008, rel / 80000));
      if (a.team !== b.team && rel > 150) { const hitter = va >= vb ? a : b, victim = hitter === a ? b : a; if (hitter.cd <= 0) { hitter.cd = .7; victim.flash = .4; (victim as any).spin = (Math.random() < .5 ? -1 : 1) * Math.min(9, rel / 60); if (hitter.team === 0) this.score++; else if (!EASY || this.them < this.score - 1) this.them++; this.hud = .35; this.rings.push({ x: mx, y: my, t: .6, c: hitter.team ? 0xff6a6a : 0x6ac8ff });
          this.pop(mx, my - 60, (hitter.team === 0 ? (rel > 380 ? '超级撞击！ +1' : '砰！ +1') : '被撞了！'), hitter.team === 0 ? '#9affb0' : '#ff8a8a', rel > 380 ? 56 : 44); if (hitter.team === 0 && rel > 380) this.s.cameras.main.flash(90, 255, 255, 220); } } }
    let g = this.g; const tt = this.s.time.now / 1000, on = this.art.ready; g.clear(); this.top.clear();
    if (on) { for (let i = 0; i < 30; i++) { const x = L + (i + .5) * 48, a = .3 + .3 * Math.sin(tt * 4 + i * 1.3), c = [0xffd23a, 0xff5a6a, 0x6ac8ff, 0x8affb0][i % 4]; g.fillStyle(c, a).fillCircle(x, 153, 9).fillCircle(x, 961, 9); } } else {
    g.fillStyle(0x2a1e44, 1).fillRoundedRect(L - 30, T - 30, R - L + 60, B - T + 60, 50); g.fillStyle(0x4a3a6a, 1).fillRoundedRect(L, T, R - L, B - T, 40);
    for (let x = L + 40; x < R; x += 80) for (let y = T + 40; y < B; y += 80) g.fillStyle(0x52427a, 1).fillRect(x - 2, y - 2, 4, 4);
    for (let i = 0; i < 40; i++) { const x = L + (R - L) * i / 39; g.fillStyle([0xffd23a, 0xff5a6a, 0x6ac8ff, 0x8affb0][i % 4], .5 + .5 * Math.sin(tt * 5 + i)).fillCircle(x, T - 16, 7).fillCircle(x, B + 16, 7); }
    g.lineStyle(10, 0xffd23a, 1).strokeRoundedRect(L, T, R - L, B - T, 40); }
    this.skids = this.skids.filter(m => (m.t -= dt) > 0); for (const m of this.skids) g.fillStyle(0x1a1030, Math.min(.35, m.t * .3)).fillCircle(m.x, m.y, 7);
    if (on) this.art.kit.begin(); this.cars.forEach((c, i) => { if (on) this.carPic(g, c, i, tt); else this.car(g, c, tt); this.tags[i].setPosition(c.x, c.y - 112); }); if (on) { this.art.kit.end(); g = this.top; }
    this.parts = this.parts.filter(p => (p.t -= dt) > 0); for (const p of this.parts) { p.vx *= Math.pow(.2, dt); p.vy *= Math.pow(.2, dt); p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle(p.c, Math.min(1, p.t * 2.2)).fillCircle(p.x, p.y, p.r); }
    this.rings = this.rings.filter(r => (r.t -= dt) > 0); for (const r of this.rings) { const u = 1 - r.t / .6; g.lineStyle(10 * (1 - u) + 2, r.c, 1 - u).strokeCircle(r.x, r.y, 40 + u * 160); }
    this.sparks = this.sparks.filter(s => (s.t -= dt) > 0); for (const s of this.sparks) for (let q = 0; q < 8; q++) { const an = q * Math.PI / 4, r = (1 - s.t / .35) * 50; g.fillStyle(0xfff2a0, s.t * 3).fillCircle(s.x + Math.cos(an) * r, s.y + Math.sin(an) * r, 5); }
    this.t.setScale(this.hud > 0 ? 1 + this.hud * .3 : 1).setColor(this.time < 10 && (tt * 2) % 1 < .5 ? '#ffd23a' : '#ffffff'); this.t.setText(`碰碰车    你们队撞中 ${this.score} 次 · 对面 ${this.them} 次    剩 ${Math.max(0, Math.ceil(this.time))} 秒    车速 ${Math.round(Math.abs(this.cars[0].v) / 5.6)}%${this.cars[0].v < -5 ? '（倒车）' : ''}`); }
  carPic(g: Phaser.GameObjects.Graphics, c: Car, i: number, tt: number) { const ca = Math.cos(c.a), sa = Math.sin(c.a), P = (fx: number, fy: number) => ({ x: c.x + fx * ca - fy * sa, y: c.y + fx * sa + fy * ca });
    g.fillStyle(0x04020c, .4).fillPoints([[-90, -36], [-64, -58], [64, -58], [90, -36], [90, 36], [64, 58], [-64, 58], [-90, 36]].map(([x, y]) => { const p = P(x, y); return { x: p.x + 9, y: p.y + 13 }; }), true);
    for (const sd of [-1, 1]) for (const q of [70, 105, 140]) g.fillStyle(0xfff6c0, .05).fillPoints([P(84, sd * 30), P(84 + q, sd * 30 - q * .3), P(84 + q * 1.08, sd * 30), P(84 + q, sd * 30 + q * .3)], true); // headlights on the floor
    const im = this.art.kit.put('c' + i, 'car' + i + (i === 0 && BT().G.gender === 'f' ? '_f' : '') + 'x', c.x, c.y, 97).setRotation(c.a); if (c.flash > 0) im.setTintFill(0xffffff);
    const h = this.top; if (c.v < -5) for (const sd of [-1, 1]) { const p = P(-83, sd * 31); h.fillStyle(0xff5a4a, .8).fillCircle(p.x, p.y, 8); }
    const q = P(-64, 0); h.lineStyle(5, 0xaab0c8, 1).lineBetween(q.x, q.y, q.x - 8, q.y - 44); h.fillStyle(0xfff2a0, .5 + .5 * Math.sin(tt * 20 + c.x)).fillCircle(q.x - 8, q.y - 46, 7); }
  car(g: Phaser.GameObjects.Graphics, c: Car, tt: number) { // top-down bumper car drawn in the car's own frame
    const ca = Math.cos(c.a), sa = Math.sin(c.a), P = (fx: number, fy: number) => ({ x: c.x + fx * ca - fy * sa, y: c.y + fx * sa + fy * ca });
    const poly = (pts: number[][], col: number, al = 1) => g.fillStyle(col, al).fillPoints(pts.map(([x, y]) => P(x, y)), true);
    const rrect = (w: number, h: number, r: number) => { const p: number[][] = []; for (const [cx, cy, a0] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI], [w / 2 - r, -h / 2 + r, Math.PI * 1.5]]) for (let i = 0; i <= 4; i++) { const a = a0 + i * Math.PI / 8; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
    g.fillStyle(0x000000, .25).fillEllipse(c.x + 10, c.y + 14, 200, 140);
    poly(rrect(184, 124, 46), 0x1a1a24); // the thick rubber bumper all round
    const body = c.flash > 0 ? 0xffffff : c.col; poly(rrect(162, 104, 38), body); // the shell
    poly([[30, -46], [74, -34], [80, 0], [74, 34], [30, 46]], 0xffffff, .22); // the bonnet sweeping to a rounded nose
    poly([[-74, -40], [-46, -46], [-46, 46], [-74, 40]], 0x000000, .18); // the raised back
    poly(rrect(58, 66, 16).map(([x, y]) => [x - 14, y]), 0x23232f); // the seat well
    poly(rrect(14, 60, 6).map(([x, y]) => [x - 40, y]), 0x3a3a4a); // seat back
    g.fillStyle(0xffe0c8, 1).fillCircle(P(-16, 0).x, P(-16, 0).y, 18); g.fillStyle(c.hair, 1).fillCircle(P(-22, 0).x, P(-22, 0).y, 15); // driver seen from above
    g.lineStyle(6, 0x2a2a36, 1).strokeCircle(P(16, 0).x, P(16, 0).y, 13); g.lineStyle(3, 0x2a2a36, 1).lineBetween(P(16, -13).x, P(16, -13).y, P(16, 13).x, P(16, 13).y); // steering wheel
    for (const sd of [-1, 1]) { const hl = P(78, sd * 30); g.fillStyle(0xfff6c0, 1).fillCircle(hl.x, hl.y, 8); g.fillStyle(0xfff6c0, .18).fillTriangle(hl.x, hl.y, P(150, sd * 30 - 26).x, P(150, sd * 30 - 26).y, P(150, sd * 30 + 26).x, P(150, sd * 30 + 26).y); } // headlights
    for (const sd of [-1, 1]) { const tl = P(-80, sd * 32); g.fillStyle(0xff4a4a, c.v < -5 ? 1 : .6).fillCircle(tl.x, tl.y, 6); } // tail lights glow when reversing
    const pole = P(-58, 0); g.lineStyle(5, 0xaaaab8, 1).lineBetween(pole.x, pole.y, pole.x - 8, pole.y - 44); g.fillStyle(0xfff2a0, .6 + .4 * Math.sin(tt * 20 + c.x)).fillCircle(pole.x - 8, pole.y - 46, 7); // the pole with its spark
  }
  destroy() { this.art.destroy(); this.mid.destroy(); this.top.destroy(); this.g.destroy(); this.t.destroy(); this.tags.forEach(t => t.destroy()); this.pops.forEach(t => t.destroy()); }
}

// ---------- 对家打牌 (a short game of whist: you and Dream sit opposite as partners) ----------
const SUITS = ['♠', '♥', '♣', '♦'], RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
class Cards implements Mini {
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; texts: Phaser.GameObjects.Text[] = []; info: Phaser.GameObjects.Text; hands: number[][] = [[], [], [], []]; trick: [number, number][] = []; turn = 0; lead = 0; won = [0, 0]; trump = 0; sel = 0; wait = 0; over = false; msg = ''; hand = 1; hw = [0, 0]; tricksAll = 0;
  NAMES = ['你', '雪人', 'Dream', '驯鹿']; rules = true; rulesT!: Phaser.GameObjects.Text; stat!: Phaser.GameObjects.Text; seats: Phaser.GameObjects.Text[] = [];
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.info = s.add.text(40, 30, '', F(26, '#ffffff', { lineSpacing: 6 }));
    this.deal();
    for (let i = 0; i < 20; i++) { const t = s.add.text(0, 0, '', F(30, '#1a1a2a', { strokeThickness: 0 })).setOrigin(.5).setVisible(false); this.texts.push(t); }
    BT().keyLegend && BT().keyLegend('<b>←→</b> 选牌 · <b>J</b> 出牌 · 也可以直接点 · <b>R</b> 看规则 · <b>Esc</b> 退出'); s.input.on('pointerdown', this.click, this); this.wait = .6;
    this.seats = [['你', 220, 930], ['雪人（对手）', 300, 250], ['Dream（你的队友）', W / 2, 140], ['驯鹿（对手）', 1620, 250]].map(([n, x, y]) => s.add.text(x as number, y as number, n as string, F(24, (n as string).includes('对手') ? '#ffb0b0' : '#bfe0ff')).setOrigin(.5));
    this.stat = s.add.text(W / 2, 812, '', F(24, '#ffe7b0', { align: 'center', wordWrap: { width: 1500 } })).setOrigin(.5);
    this.rulesT = s.add.text(W / 2, H / 2, this.rulesText(), F(27, '#ffffff', { backgroundColor: '#0c1734f4', padding: { x: 46, y: 34 }, lineSpacing: 12, strokeThickness: 0, wordWrap: { width: 1320 } })).setOrigin(.5).setDepth(10); }
  rulesText() { const T = SUITS[this.trump]; return `对家打牌 · 规则\n\n` +
    `1. 四个人围一桌：你和 Dream 面对面，是一队；左右两边的雪人和驯鹿是另一队。每人 13 张牌。\n` +
    `2. 一共打 13 轮，每一轮叫「一墩」：从先出牌的人开始，四个人按顺时针各出一张。\n` +
    `3. 跟花色：第一张是什么花色（♠ ♥ ♣ ♦），后面的人手里有这个花色，就必须出这个花色；没有才可以随便出。出不了的牌会变灰。\n` +
    `4. 谁赢这一墩：本局的主牌是 ${T}。有人出了主牌，最大的主牌赢；没人出主牌，就是跟第一张同花色里最大的赢。大小：2 最小，然后 3…10、J、Q、K，A 最大。别的花色再大也不算。\n` +
    `5. 赢了这一墩的人，下一墩先出牌。\n` +
    `6. 13 墩打完，你和 Dream 加起来拿到 7 墩或更多，你们就赢。\n\n` +
    `小窍门：Dream 已经在赢的时候，你出最小的牌就好；对手在赢的时候，用刚好能压过它的牌；没有那个花色时，可以用主牌「杀」。\n\n按空格 / 点击 开始 · 打牌中按 R 可以再看一遍`; }
  suit(c: number) { return Math.floor(c / 13); } rank(c: number) { return c % 13; }
  legal(p: number) { const h = this.hands[p]; if (!this.trick.length) return h; const ls = this.suit(this.trick[0][1]); const f = h.filter(c => this.suit(c) === ls); return f.length ? f : h; }
  beats(a: number, b: number, ls: number) { const sa = this.suit(a), sb = this.suit(b); if (sa === sb) return this.rank(a) > this.rank(b); if (sa === this.trump) return true; if (sb === this.trump) return false; return sb !== ls && sa === ls; }
  winner() { const ls = this.suit(this.trick[0][1]); let w = this.trick[0]; for (const t of this.trick.slice(1)) if (this.beats(t[1], w[1], ls)) w = t; return w; }
  ai(p: number) { const L = this.legal(p); if (!this.trick.length) { const nonT = L.filter(c => this.suit(c) !== this.trump); const pool = nonT.length ? nonT : L; return pool.reduce((a, b) => this.rank(b) > this.rank(a) ? b : a); }
    const w = this.winner(), partnerWinning = (w[0] % 2) === (p % 2), ls = this.suit(this.trick[0][1]); const winners = L.filter(c => this.beats(c, w[1], ls));
    if (partnerWinning || !winners.length) return L.reduce((a, b) => this.rank(b) < this.rank(a) || (this.suit(a) === this.trump && this.suit(b) !== this.trump) ? b : a); return winners.reduce((a, b) => this.rank(b) < this.rank(a) ? b : a); }
  // guest edition: you and Dream are dealt the better cards
  deal() { this.deal0(); if (EASY) { const v = (p: number) => this.hands[p].reduce((n, c) => n + this.rank(c) + (this.suit(c) === this.trump ? 8 : 0), 0); for (let i = 0; i < 400 && v(0) + v(2) - v(1) - v(3) < 60; i++) this.deal0(); } }
  deal0() { this.hands = [[], [], [], []]; const deck = Phaser.Utils.Array.Shuffle([...Array(52).keys()]); for (let i = 0; i < 52; i++) this.hands[i % 4].push(deck[i]); this.hands.forEach(h => h.sort((a, b) => (Math.floor(a / 13) - Math.floor(b / 13)) * 13 + (a % 13) - (b % 13))); this.trump = Phaser.Math.Between(0, 3); this.won = [0, 0]; this.trick = []; this.sel = 0; this.turn = (this.hand - 1) % 4; this.lead = this.turn; this.wait = .8; }
  play(p: number, c: number) { this.hands[p] = this.hands[p].filter(x => x !== c); this.trick.push([p, c]); BT().AU.sfx('flip', 1); this.turn = (p + 1) % 4; this.wait = .55;
    if (this.trick.length === 4) { const w = this.winner()[0]; this.won[w % 2]++; this.msg = this.NAMES[w] + ' 拿下这一墩'; this.wait = 1.2; this.turn = -1; this.s.time.delayedCall(1100, () => { this.trick = []; this.turn = w; this.lead = w; this.msg = '';
        if (!this.hands[0].length) { const win = this.won[0] >= 7; this.hw[win ? 0 : 1]++; this.tricksAll += this.won[0];
          if (this.hw[0] >= 2 || this.hw[1] >= 2 || this.hand >= 3) { this.over = true; const W2 = this.hw[0] >= 2; this.done(this.tricksAll * 50 + this.hw[0] * 300, (W2 ? '三局两胜，你和 Dream 赢了！' : '三局两胜，这次输了……') + '（局数 ' + this.hw[0] + ' : ' + this.hw[1] + '）'); }
          else { BT().UI && BT().UI.toast('第 ' + this.hand + ' 局' + (win ? '赢了' : '输了') + '（拿了 ' + this.won[0] + ' 墩）', '局数 ' + this.hw[0] + ' : ' + this.hw[1] + ' · 第 ' + (this.hand + 1) + ' 局开始'); this.hand++; this.deal(); } } }); } }
  click(p: any) { if (this.rules) { this.rules = false; this.rulesT.setVisible(false); return; } if (this.turn !== 0) return; const x = p.x * W / this.s.scale.width, y = p.y * H / this.s.scale.height; const h = this.hands[0]; if (y < 850) return; const i = Math.floor((x - (W / 2 - h.length * 50)) / 100); if (i >= 0 && i < h.length) { if (this.sel === i) this.tryPlay(); else this.sel = i; } }
  status() { if (this.turn < 0) return '';
    if (!this.trick.length) return this.turn === 0 ? '这一墩由你先出：出什么花色都可以。' : this.NAMES[this.turn] + ' 先出……';
    const ls = this.suit(this.trick[0][1]), w = this.winner(), wn = w[0] === 0 ? '你' : this.NAMES[w[0]], card = SUITS[this.suit(w[1])] + RANKS[this.rank(w[1])];
    const follow = `先出的是 ${SUITS[ls]}，有 ${SUITS[ls]} 就必须出 ${SUITS[ls]}。现在 ${wn}（${card}）最大。`;
    if (this.turn !== 0) return follow + '  轮到 ' + this.NAMES[this.turn];
    const hasSuit = this.hands[0].some(c => this.suit(c) === ls), mate = w[0] % 2 === 0;
    return follow + '  ' + (mate ? (w[0] === 2 ? 'Dream 在赢，出一张小牌就好。' : '') : hasSuit ? '想赢就出一张比它大的 ' + SUITS[ls] + '。' : '你没有 ' + SUITS[ls] + '：可以出主牌 ' + SUITS[this.trump] + ' 去压，或者扔一张没用的小牌。'); }
  help() { if (this.over) return; if (this.rules) { this.rules = false; this.rulesT.setVisible(false); return; } if (this.turn === 0) { this.play(0, this.ai(0)); this.sel = Math.max(0, Math.min(this.sel, this.hands[0].length - 1)); } } // guest edition's hint button: a sensible card
  tryPlay() { const c = this.hands[0][this.sel]; if (c === undefined) return; if (!this.legal(0).includes(c)) { this.msg = '要跟同花色的牌（有的话必须跟）'; BT().AU.sfx('uiErr'); return; } this.play(0, c); this.sel = Math.min(this.sel, this.hands[0].length - 1); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; if (this.over) return;
    if (JD(k.R)) { this.rules = !this.rules; this.rulesT.setVisible(this.rules); } this.seats.forEach(t => t.setVisible(!this.rules)); if (this.rules) { if (JD(k.SPACE)) { this.rules = false; this.rulesT.setVisible(false); } return; } this.wait -= dt;
    if (this.turn === 0) { if (JD(k.LEFT) || JD(k.A)) this.sel = Math.max(0, this.sel - 1); if (JD(k.RIGHT) || JD(k.D)) this.sel = Math.min(this.hands[0].length - 1, this.sel + 1); if (JD(k.J)) this.tryPlay(); }
    else if (this.turn > 0 && this.wait <= 0) this.play(this.turn, this.ai(this.turn));
    const g = this.g; g.clear(); this.texts.forEach(t => t.setVisible(false)); let ti = 0; g.fillStyle(0x1f5a3a, 1).fillRoundedRect(200, 150, 1520, 640, 60); g.lineStyle(8, 0x8a5a3a, 1).strokeRoundedRect(200, 150, 1520, 640, 60);
    const card = (c: number, x: number, y: number, hi = false, dim = false) => { g.fillStyle(dim ? 0xb8b8c8 : 0xffffff, 1).fillRoundedRect(x - 44, y - 64, 88, 128, 10); g.lineStyle(hi ? 6 : 2, hi ? 0xffd47a : 0x5a5a6a, 1).strokeRoundedRect(x - 44, y - 64, 88, 128, 10); const t = this.texts[ti++]; if (t) t.setPosition(x, y).setText(RANKS[this.rank(c)] + '\n' + SUITS[this.suit(c)]).setColor(this.suit(c) % 2 ? '#d8202a' : '#1a1a2a').setAlign('center').setVisible(true); };
    const back = (x: number, y: number) => { g.fillStyle(0x3a4a9a, 1).fillRoundedRect(x - 30, y - 44, 60, 88, 8); g.lineStyle(2, 0xffffff, .6).strokeRoundedRect(x - 26, y - 40, 52, 80, 6); };
    this.hands[2].forEach((_, i) => back(W / 2 - this.hands[2].length * 18 + i * 36, 210)); this.hands[1].forEach((_, i) => back(300, 300 + i * 30)); this.hands[3].forEach((_, i) => back(1620, 300 + i * 30));
    const pos = [[W / 2, 600], [700, 460], [W / 2, 330], [1220, 460]]; this.trick.forEach(([p, c]) => card(c, pos[p][0], pos[p][1]));
    const L = this.turn === 0 ? this.legal(0) : []; this.hands[0].forEach((c, i) => card(c, W / 2 - this.hands[0].length * 50 + i * 100 + 50, i === this.sel && this.turn === 0 ? 918 : 948, i === this.sel && this.turn === 0, this.turn === 0 && !L.includes(c)));
    this.info.setText(`对家打牌 · 主牌：${SUITS[this.trump]}    你们队 ${this.won[0]} 墩 · 对手 ${this.won[1]} 墩    第 ${Math.min(13, this.won[0] + this.won[1] + 1)} / 13 墩 · 拿到 7 墩就赢`); this.stat.setText(this.status() + (this.msg ? '\n' + this.msg : '')); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.info.destroy(); this.texts.forEach(t => t.destroy()); this.rulesT.destroy(); this.stat.destroy(); this.seats.forEach(t => t.destroy()); }
}
