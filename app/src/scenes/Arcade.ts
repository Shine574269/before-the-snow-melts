// 圣诞游戏厅 · the Christmas arcade: one small game of each kind (tile-link, match-3, snake, hop, bumper cars, cards with
// Dream as your partner, gesture dance). Opened from a stall at the Christmas market, or from the title screen.
import Phaser from 'phaser';
import { makeTownTextures } from '../townArt';
import { GestureDance } from './gesture';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 5, ...x });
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
const GAMES = [
  { k: 'link', n: '连连看', d: '找两个一样的图案，路线最多拐两个弯就能连掉。', col: 0x4ac0ff },
  { k: 'match', n: '消消乐', d: '交换相邻的两个，三个连成一排就消掉。30 步内到目标分。', col: 0xff8ad8 },
  { k: 'snake', n: '贪吃蛇', d: '一串雪球去吃热可可，越吃越长，别撞到自己和墙。', col: 0x8affb0 },
  { k: 'hop', n: '跳一跳', d: '按住 J 蓄力，松开起跳，落在下一个礼物盒上。', col: 0xffd23a },
  { k: 'bump', n: '碰碰车', d: 'Dream 和你一队，60 秒里去撞对面两辆车。', col: 0xff9a5a },
  { k: 'cards', n: '对家打牌', d: '你和 Dream 是对家一队，13 墩里拿下 7 墩就赢。', col: 0xc8a0ff },
  { k: 'dance', n: '手势舞', d: '跟着节拍做手势：摄像头认你的手（没摄像头就用 1–5 键）。', col: 0xff6a7a },
];

export class Arcade extends Phaser.Scene {
  constructor() { super('Arcade'); }
  tok = 0; only = ''; played = false; lastScore = 0; from = ''; sel = 0; g!: Phaser.GameObjects.Graphics; texts: Phaser.GameObjects.Text[] = []; mini: Mini | null = null; keys: any; best: Record<string, number> = {}; hint!: Phaser.GameObjects.Text;
  init(d: any) { this.from = d && d.from || ''; this.only = d && d.only || ''; this.played = false; }
  create() {
    const bt = BT(); this.tok = bt.tok ? bt.tok() : 0; makeTownTextures(this); this.mini = null; this.texts = []; this.best = bt.G.arcade || {};
    this.add.rectangle(0, 0, W, H, 0x1a1236).setOrigin(0); this.g = this.add.graphics();
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,J,K,L,E,Q,SPACE,ENTER,ESC,BACKSPACE,H,Z,R,ONE,TWO,THREE,FOUR,FIVE', false);
    this.texts.push(this.add.text(W / 2, 60, '圣诞游戏厅', F(64, '#ffe7b0')).setOrigin(.5, 0));
    GAMES.forEach((gm, i) => { const x = 330 + (i % 4) * 420, y = 300 + Math.floor(i / 4) * 360; this.texts.push(this.add.text(x, y + 60, gm.n, F(40)).setOrigin(.5)); this.texts.push(this.add.text(x, y + 150, '', F(22, '#c8d4f0', { align: 'center', wordWrap: { width: 340 } })).setOrigin(.5, 0)); });
    this.hint = this.add.text(W / 2, 1010, '←→↑↓ 选游戏 · J / 回车 开始 · E / Esc ' + (this.from ? '回到市集' : '回标题'), F(26, '#9fb0d8')).setOrigin(.5); this.texts.push(this.hint);
    bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选游戏 · <b>J</b> 开始 · <b>E</b> 离开');
    this.input.on('pointerdown', (p: any) => { if (this.mini) return; const x = p.x * W / this.scale.width, y = p.y * H / this.scale.height; GAMES.forEach((gm, i) => { const cx = 330 + (i % 4) * 420, cy = 300 + Math.floor(i / 4) * 360; if (Math.abs(x - cx) < 190 && Math.abs(y - cy - 90) < 150) { if (this.sel === i) this.open(i); else this.sel = i; } }); });
    bt.AU && bt.AU.play('arcade', 1);
    if (this.only) { const i = GAMES.findIndex(g => g.k === this.only); if (i >= 0) this.time.delayedCall(50, () => this.open(i)); }
  }
  open(i: number) { const k = GAMES[i].k, bt = BT(); this.texts.forEach(t => t.setVisible(false)); this.g.clear();
    const done = (score: number, msg: string) => { this.played = true; this.lastScore = score; if (this.only) { bt.UI && bt.UI.toast(GAMES[i].n + ' · ' + score + ' 分', msg); this.time.delayedCall(2600, () => this.leave()); return; } const prev = this.best[k] || 0; if (score > prev) { this.best[k] = score; bt.G.arcade = this.best; bt.save && bt.save(); } bt.coins && bt.coins(Math.min(30, Math.round(score / 50))); this.time.delayedCall(1800, () => { this.mini?.destroy(); this.mini = null; this.texts.forEach(t => t.setVisible(true)); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选游戏 · <b>J</b> 开始 · <b>E</b> 离开'); bt.AU && bt.AU.play('arcade', 1); }); bt.UI && bt.UI.toast(GAMES[i].n + ' · ' + score + ' 分', msg + (score > prev ? ' · 新纪录！' : '')); };
    this.mini = k === 'link' ? new Link(this, done) : k === 'match' ? new Match3(this, done) : k === 'snake' ? new Snake(this, done) : k === 'hop' ? new Hop(this, done) : k === 'bump' ? new Bumper(this, done) : k === 'cards' ? new Cards(this, done) : new GestureDance(this, done);
  }
  quitGame() { if (this.only) { this.leave(); return; } this.mini?.destroy(); this.mini = null; this.texts.forEach(t => t.setVisible(true)); const bt = BT(); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选游戏 · <b>J</b> 开始 · <b>E</b> 离开'); }
  leave() { const bt = BT(); this.mini?.destroy(); this.mini = null; if (this.from) { this.game.events.emit('arcade-done', { played: this.played, score: this.lastScore }); this.scene.stop(); this.scene.resume(this.from); const s: any = this.scene.get(this.from); s && s.legend && s.legend(); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const dt = Math.min(dms / 1000, .05), k = this.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT();
    if (bt.paused && bt.paused()) return;
    if (this.mini) { if (JD(k.ESC)) { this.quitGame(); return; } this.mini.update(dt); return; }
    if (JD(k.LEFT) || JD(k.A)) this.sel = (this.sel + GAMES.length - 1) % GAMES.length; if (JD(k.RIGHT) || JD(k.D)) this.sel = (this.sel + 1) % GAMES.length;
    if (JD(k.UP) || JD(k.W)) this.sel = Math.max(0, this.sel - 4); if (JD(k.DOWN) || JD(k.S)) this.sel = Math.min(GAMES.length - 1, this.sel + 4);
    if (JD(k.J) || JD(k.ENTER) || JD(k.SPACE)) { this.open(this.sel); return; } if (JD(k.E) || JD(k.ESC)) { this.leave(); return; }
    const g = this.g, t = this.time.now / 1000; g.clear();
    for (let i = 0; i < 30; i++) g.fillStyle([0xffd23a, 0xff8ad8, 0x8affc0, 0x9fd8ff][i % 4], .5 + .5 * Math.sin(t * 3 + i)).fillCircle(60 + i * 62, 180 + Math.sin(i) * 10, 7);
    GAMES.forEach((gm, i) => { const x = 330 + (i % 4) * 420, y = 300 + Math.floor(i / 4) * 360, on = i === this.sel; g.fillStyle(on ? 0x2e2660 : 0x221a46, 1).fillRoundedRect(x - 190, y - 40, 380, 300, 24); g.lineStyle(on ? 6 : 3, gm.col, on ? 1 : .5).strokeRoundedRect(x - 190, y - 40, 380, 300, 24);
      const tx = this.texts[1 + i * 2 + 1]; tx.setText(gm.d + (this.best[gm.k] ? '\n最高分 ' + this.best[gm.k] : '')); icon(g, i, x, y + 6, .9); });
  }
}

// ---------- 连连看 ----------
class Link implements Mini {
  s: Arcade; done: (n: number, m: string) => void; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; C = 12; R = 7; cs = 110; ox = 0; oy = 0; b: number[][] = []; cx = 0; cy = 0; pick: [number, number] | null = null; time = 150; left = 0; path: [number, number][] | null = null; pathT = 0; score = 0; over = false;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.ox = (W - this.C * this.cs) / 2; this.oy = 170;
    const tiles: number[] = []; for (let i = 0; i < this.C * this.R / 2; i++) tiles.push(i % 8, i % 8); Phaser.Utils.Array.Shuffle(tiles); for (let y = 0; y < this.R; y++) { this.b.push([]); for (let x = 0; x < this.C; x++) this.b[y].push(tiles[y * this.C + x]); } this.left = tiles.length;
    BT().keyLegend && BT().keyLegend('<b>↑↓←→</b> 移动 · <b>J</b> 选中 · 也可以直接点 · <b>H</b> 提示 · <b>Esc</b> 退出');
    s.input.on('pointerdown', this.click, this); }
  click(p: any) { const x = Math.floor((p.x * W / this.s.scale.width - this.ox) / this.cs), y = Math.floor((p.y * H / this.s.scale.height - this.oy) / this.cs); if (x >= 0 && y >= 0 && x < this.C && y < this.R) { this.cx = x; this.cy = y; this.select(); } }
  at(x: number, y: number) { return x < 0 || y < 0 || x >= this.C || y >= this.R ? -1 : this.b[y][x]; }
  // path with at most two turns, allowed to go one cell outside the board
  find(a: [number, number], b: [number, number]): [number, number][] | null { const free = (x: number, y: number) => x < -1 || y < -1 || x > this.C || y > this.R ? false : (x === b[0] && y === b[1]) || this.at(x, y) === -1;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; type N = { x: number; y: number; d: number; t: number; p: [number, number][] }; const q: N[] = [{ x: a[0], y: a[1], d: -1, t: -1, p: [[a[0], a[1]]] }]; const seen = new Map<string, number>();
    while (q.length) { const n = q.shift()!; for (let d = 0; d < 4; d++) { const t = n.d === d ? n.t : n.t + 1; if (t > 2) continue; let x = n.x + D[d][0], y = n.y + D[d][1]; const p = n.p.slice(); while (free(x, y)) { p.push([x, y]); if (x === b[0] && y === b[1]) return p; const k = x + ',' + y + ',' + d; if ((seen.get(k) ?? 9) > t) { seen.set(k, t); q.push({ x, y, d, t, p: p.slice() }); } x += D[d][0]; y += D[d][1]; } } } return null; }
  anyPair(): [number, number][] | null { for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) { const v = this.b[y][x]; if (v < 0) continue; for (let y2 = 0; y2 < this.R; y2++) for (let x2 = 0; x2 < this.C; x2++) if ((x2 !== x || y2 !== y) && this.b[y2][x2] === v && this.find([x, y], [x2, y2])) return [[x, y], [x2, y2]]; } return null; }
  select() { if (this.over || this.b[this.cy][this.cx] < 0) return; const bt = BT(); if (!this.pick) { this.pick = [this.cx, this.cy]; bt.AU.sfx('uiHover'); return; }
    const [px, py] = this.pick; if (px === this.cx && py === this.cy) { this.pick = null; return; }
    if (this.b[py][px] === this.b[this.cy][this.cx]) { const p = this.find([px, py], [this.cx, this.cy]); if (p) { this.b[py][px] = -1; this.b[this.cy][this.cx] = -1; this.left -= 2; this.score += 20; this.path = p; this.pathT = .3; bt.AU.sfx('pickup', .6); this.pick = null;
        if (!this.left) { this.over = true; this.score += Math.round(this.time) * 5; this.done(this.score, '全部连完了！'); } else if (!this.anyPair()) { const v: number[] = []; this.b.forEach(r => r.forEach(c => c >= 0 && v.push(c))); Phaser.Utils.Array.Shuffle(v); let i = 0; this.b = this.b.map(r => r.map(c => c >= 0 ? v[i++] : -1)); }
        return; } }
    this.pick = [this.cx, this.cy]; bt.AU.sfx('hit', .3); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; if (!this.over) { this.time -= dt; if (this.time <= 0) { this.over = true; this.done(this.score, '时间到！'); } }
    if (JD(k.LEFT) || JD(k.A)) this.cx = Math.max(0, this.cx - 1); if (JD(k.RIGHT) || JD(k.D)) this.cx = Math.min(this.C - 1, this.cx + 1); if (JD(k.UP) || JD(k.W)) this.cy = Math.max(0, this.cy - 1); if (JD(k.DOWN) || JD(k.S)) this.cy = Math.min(this.R - 1, this.cy + 1);
    if (JD(k.J) || JD(k.SPACE)) this.select(); if (JD(k.H)) { const p = this.anyPair(); if (p) { this.pick = p[0]; this.cx = p[1][0]; this.cy = p[1][1]; } }
    const g = this.g, cs = this.cs; g.clear(); this.pathT -= dt;
    for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) { const v = this.b[y][x], X = this.ox + x * cs, Y = this.oy + y * cs; if (v < 0) continue; const on = this.pick && this.pick[0] === x && this.pick[1] === y; g.fillStyle(on ? 0x4a3a8a : 0x2a2458, 1).fillRoundedRect(X + 5, Y + 5, cs - 10, cs - 10, 14); icon(g, v, X + cs / 2, Y + cs / 2, .95); }
    g.lineStyle(5, 0xffd47a, 1).strokeRoundedRect(this.ox + this.cx * cs + 3, this.oy + this.cy * cs + 3, cs - 6, cs - 6, 14);
    if (this.path && this.pathT > 0) { g.lineStyle(6, 0xffffff, this.pathT / .3); g.beginPath(); this.path.forEach(([x, y], i) => { const X = this.ox + x * cs + cs / 2, Y = this.oy + y * cs + cs / 2; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.strokePath(); }
    this.t.setText(`连连看    剩 ${this.left} 个    时间 ${Math.max(0, Math.ceil(this.time))}    分数 ${this.score}`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.t.destroy(); }
}

// ---------- 消消乐 ----------
class Match3 implements Mini {
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; N = 8; cs = 110; ox = 0; oy = 140; b: number[][] = []; cx = 3; cy = 3; held = false; moves = 30; score = 0; goal = 2500; over = false; anim = 0; pop: [number, number][] = [];
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.ox = (W - this.N * this.cs) / 2;
    for (let y = 0; y < this.N; y++) { this.b.push([]); for (let x = 0; x < this.N; x++) { let v; do { v = Phaser.Math.Between(0, 5); } while ((x > 1 && this.b[y][x - 1] === v && this.b[y][x - 2] === v) || (y > 1 && this.b[y - 1][x] === v && this.b[y - 2][x] === v)); this.b[y].push(v); } }
    BT().keyLegend && BT().keyLegend('<b>↑↓←→</b> 移动 · 按住 <b>J</b> 再按方向 = 交换 · 也可以点两个相邻的 · <b>Esc</b> 退出'); s.input.on('pointerdown', this.click, this); }
  sel: [number, number] | null = null;
  click(p: any) { const x = Math.floor((p.x * W / this.s.scale.width - this.ox) / this.cs), y = Math.floor((p.y * H / this.s.scale.height - this.oy) / this.cs); if (x < 0 || y < 0 || x >= this.N || y >= this.N) return; if (this.sel && Math.abs(this.sel[0] - x) + Math.abs(this.sel[1] - y) === 1) { this.swap(this.sel[0], this.sel[1], x, y); this.sel = null; } else this.sel = [x, y]; this.cx = x; this.cy = y; }
  matches() { const m = new Set<string>(); for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) { const v = this.b[y][x]; if (v < 0) continue; if (x < this.N - 2 && this.b[y][x + 1] === v && this.b[y][x + 2] === v) [0, 1, 2].forEach(i => m.add((x + i) + ',' + y)); if (y < this.N - 2 && this.b[y + 1][x] === v && this.b[y + 2][x] === v) [0, 1, 2].forEach(i => m.add(x + ',' + (y + i))); } return [...m].map(s => s.split(',').map(Number) as [number, number]); }
  swap(x1: number, y1: number, x2: number, y2: number) { if (this.over || this.anim > 0) return; const b = this.b; [b[y1][x1], b[y2][x2]] = [b[y2][x2], b[y1][x1]]; if (!this.matches().length) { [b[y1][x1], b[y2][x2]] = [b[y2][x2], b[y1][x1]]; BT().AU.sfx('hit', .3); return; } this.moves--; this.resolve(1); }
  resolve(chain: number) { const m = this.matches(); if (!m.length) { if (this.score >= this.goal) { this.over = true; this.done(this.score + this.moves * 50, '到目标分了！'); } else if (this.moves <= 0) { this.over = true; this.done(this.score, '步数用完了'); } return; }
    this.score += m.length * 20 * chain; this.pop = m; this.anim = .25; BT().AU.sfx('pickup', .4 + chain * .1); m.forEach(([x, y]) => this.b[y][x] = -1);
    this.s.time.delayedCall(260, () => { for (let x = 0; x < this.N; x++) { const col = []; for (let y = this.N - 1; y >= 0; y--) if (this.b[y][x] >= 0) col.push(this.b[y][x]); for (let y = this.N - 1, i = 0; y >= 0; y--, i++) this.b[y][x] = i < col.length ? col[i] : Phaser.Math.Between(0, 5); } this.resolve(chain + 1); }); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; this.anim -= dt; const hold = k.J.isDown || k.SPACE.isDown; const D: [number, number][] = []; if (JD(k.LEFT) || JD(k.A)) D.push([-1, 0]); if (JD(k.RIGHT) || JD(k.D)) D.push([1, 0]); if (JD(k.UP) || JD(k.W)) D.push([0, -1]); if (JD(k.DOWN) || JD(k.S)) D.push([0, 1]);
    for (const [dx, dy] of D) { const nx = this.cx + dx, ny = this.cy + dy; if (nx < 0 || ny < 0 || nx >= this.N || ny >= this.N) continue; if (hold) this.swap(this.cx, this.cy, nx, ny); this.cx = nx; this.cy = ny; }
    const g = this.g, cs = this.cs; g.clear(); for (let y = 0; y < this.N; y++) for (let x = 0; x < this.N; x++) { const X = this.ox + x * cs, Y = this.oy + y * cs, v = this.b[y][x]; g.fillStyle((x + y) % 2 ? 0x2a2458 : 0x30296a, 1).fillRect(X, Y, cs, cs); if (v >= 0) icon(g, v, X + cs / 2, Y + cs / 2, .95); }
    g.lineStyle(6, hold ? 0xff8ad8 : 0xffd47a, 1).strokeRoundedRect(this.ox + this.cx * cs + 3, this.oy + this.cy * cs + 3, cs - 6, cs - 6, 12); if (this.sel) g.lineStyle(4, 0xffffff, 1).strokeRoundedRect(this.ox + this.sel[0] * cs + 8, this.oy + this.sel[1] * cs + 8, cs - 16, cs - 16, 10);
    if (this.anim > 0) this.pop.forEach(([x, y]) => g.fillStyle(0xffffff, this.anim * 3).fillCircle(this.ox + x * cs + cs / 2, this.oy + y * cs + cs / 2, 40));
    this.t.setText(`消消乐    分数 ${this.score} / ${this.goal}    剩余步数 ${this.moves}`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.t.destroy(); }
}

// ---------- 贪吃蛇 ----------
class Snake implements Mini {
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; C = 28; R = 15; cs = 60; ox = 0; oy = 150; body: [number, number][] = [[6, 7], [5, 7], [4, 7]]; dir: [number, number] = [1, 0]; next: [number, number] = [1, 0]; food: [number, number] = [14, 7]; step = .14; acc = 0; score = 0; over = false;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.ox = (W - this.C * this.cs) / 2; BT().keyLegend && BT().keyLegend('<b>↑↓←→</b> 转向 · <b>Esc</b> 退出'); }
  place() { for (;;) { const f: [number, number] = [Phaser.Math.Between(0, this.C - 1), Phaser.Math.Between(0, this.R - 1)]; if (!this.body.some(([x, y]) => x === f[0] && y === f[1])) { this.food = f; return; } } }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; const tr = (d: [number, number]) => { if (d[0] !== -this.dir[0] || d[1] !== -this.dir[1]) this.next = d; };
    if (JD(k.LEFT) || JD(k.A)) tr([-1, 0]); if (JD(k.RIGHT) || JD(k.D)) tr([1, 0]); if (JD(k.UP) || JD(k.W)) tr([0, -1]); if (JD(k.DOWN) || JD(k.S)) tr([0, 1]);
    if (!this.over) { this.acc += dt; while (this.acc >= this.step) { this.acc -= this.step; this.dir = this.next; const [hx, hy] = this.body[0], n: [number, number] = [hx + this.dir[0], hy + this.dir[1]];
        if (n[0] < 0 || n[1] < 0 || n[0] >= this.C || n[1] >= this.R || this.body.some(([x, y]) => x === n[0] && y === n[1])) { this.over = true; BT().AU.sfx('crash'); this.done(this.score, '撞到了！长度 ' + this.body.length); break; }
        this.body.unshift(n); if (n[0] === this.food[0] && n[1] === this.food[1]) { this.score += 10; this.step = Math.max(.06, this.step * .97); BT().AU.sfx('pickup', .5); this.place(); } else this.body.pop(); } }
    const g = this.g, cs = this.cs; g.clear(); g.fillStyle(0x24305e, 1).fillRect(this.ox, this.oy, this.C * cs, this.R * cs); g.lineStyle(4, 0x9fd8ff, .6).strokeRect(this.ox, this.oy, this.C * cs, this.R * cs);
    { const [fx, fy] = this.food, X = this.ox + fx * cs + cs / 2, Y = this.oy + fy * cs + cs / 2; g.fillStyle(0xffffff, 1).fillRoundedRect(X - 16, Y - 18, 32, 36, 6); g.fillStyle(0x6a3a1a, 1).fillEllipse(X, Y - 16, 26, 7); g.lineStyle(4, 0xffffff, 1).strokeCircle(X + 20, Y, 8); }
    this.body.forEach(([x, y], i) => { const X = this.ox + x * cs + cs / 2, Y = this.oy + y * cs + cs / 2; g.fillStyle(i ? 0xeef4ff : 0xffffff, 1).fillCircle(X, Y, i ? 24 : 28); if (!i) { g.fillStyle(0x1a1a3a, 1).fillCircle(X - 8 + this.dir[0] * 6, Y - 6 + this.dir[1] * 6, 4).fillCircle(X + 8 + this.dir[0] * 6, Y - 6 + this.dir[1] * 6, 4); g.fillStyle(0xe8303a, 1).fillRect(X - 22, Y + 8, 44, 7); } });
    this.t.setText(`贪吃蛇    长度 ${this.body.length}    分数 ${this.score}`); }
  destroy() { this.g.destroy(); this.t.destroy(); }
}

// ---------- 跳一跳 ----------
class Hop implements Mini {
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; plats: { x: number; w: number; c: number }[] = []; px = 0; py = 0; charge = 0; flying = false; fx = 0; vy = 0; vx = 0; camX = 0; score = 0; combo = 0; over = false; hold = false; pdown = false;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28)); this.plats = [{ x: 400, w: 200, c: 0xe84a5a }]; for (let i = 0; i < 3; i++) this.addPlat(); this.px = 400; BT().keyLegend && BT().keyLegend('按住 <b>J</b> / <b>空格</b> / 鼠标 蓄力，松开起跳 · <b>Esc</b> 退出');
    s.input.on('pointerdown', this.pd, this); s.input.on('pointerup', this.pu, this); }
  pd() { this.pdown = true; } pu() { this.pdown = false; }
  addPlat() { const L = this.plats[this.plats.length - 1]; const w = Phaser.Math.Between(110, 220); this.plats.push({ x: L.x + Phaser.Math.Between(260, 560), w, c: [0xe84a5a, 0x4ac0ff, 0x8affb0, 0xffd23a, 0xc8a0ff][Phaser.Math.Between(0, 4)] }); }
  update(dt: number) { const k = this.s.keys, down = k.J.isDown || k.SPACE.isDown || this.pdown, bt = BT(), GY = 760;
    if (!this.flying && !this.over) { if (down) { this.charge = Math.min(1.6, this.charge + dt); this.hold = true; } else if (this.hold) { this.hold = false; this.flying = true; const d = this.charge * 520; this.vx = d / .7; this.vy = -900; this.fx = this.px; this.charge = 0; bt.AU.sfx('jump', .6); } }
    if (this.flying) { this.px += this.vx * dt; this.py += this.vy * dt; this.vy += 2571 * dt; if (this.py >= 0) { this.py = 0; this.flying = false; const p = this.plats.find(q => Math.abs(q.x - this.px) <= q.w / 2); const cur = this.plats[0];
        if (!p) { this.over = true; bt.AU.sfx('crash'); this.done(this.score, '掉下去了！'); }
        else if (p !== cur) { const center = Math.abs(p.x - this.px) < 18; this.combo = center ? this.combo + 1 : 0; this.score += center ? 2 * this.combo : 1; bt.AU.sfx(center ? 'perfect' : 'blip', .5); this.plats.shift(); this.addPlat(); } } }
    this.camX += ((this.plats[0].x - 400) - this.camX) * Math.min(1, dt * 4);
    const g = this.g, cx = this.camX; g.clear(); g.fillStyle(0x2a2458, 1).fillRect(0, GY + 40, W, 300);
    for (const p of this.plats) { const X = p.x - cx; g.fillStyle(0x000000, .2).fillEllipse(X + 10, GY + 50, p.w, 24); g.fillStyle(p.c, 1).fillRect(X - p.w / 2, GY - 40, p.w, 90); g.fillStyle(0xffffff, .25).fillRect(X - p.w / 2, GY - 40, p.w, 16); g.fillStyle(0xffd23a, 1).fillRect(X - 8, GY - 40, 16, 90); g.fillStyle(0xffffff, .5).fillCircle(X, GY - 40, 6); }
    const X = this.px - cx, Y = GY - 40 + this.py, sq = 1 - this.charge * .25; g.fillStyle(0x000000, .25).fillEllipse(X, GY - 36, 60, 14); g.fillStyle(0xf4f8ff, 1).fillEllipse(X, Y - 40 * sq, 56, 80 * sq); g.fillStyle(0xe8303a, 1).fillRect(X - 26, Y - 50 * sq, 52, 10); g.fillStyle(0x1a1a3a, 1).fillCircle(X - 9, Y - 64 * sq, 4).fillCircle(X + 9, Y - 64 * sq, 4);
    if (this.hold) { g.fillStyle(0x101830, .7).fillRect(X - 60, Y - 140, 120, 14); g.fillStyle(0xffd47a, 1).fillRect(X - 60, Y - 140, 120 * this.charge / 1.6, 14); }
    this.t.setText(`跳一跳    分数 ${this.score}${this.combo > 1 ? '    连续跳中心 ×' + this.combo : ''}`); }
  destroy() { this.s.input.off('pointerdown', this.pd, this); this.s.input.off('pointerup', this.pu, this); this.g.destroy(); this.t.destroy(); }
}

// ---------- 碰碰车 ----------
class Bumper implements Mini {
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; cars: { x: number; y: number; a: number; vx: number; vy: number; team: number; col: number; name: string; cd: number }[] = []; time = 60; score = 0; them = 0; over = false;
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28));
    const C = (x: number, y: number, team: number, col: number, name: string) => this.cars.push({ x, y, a: team ? Math.PI : 0, vx: 0, vy: 0, team, col, name, cd: 0 });
    C(600, 500, 0, 0x4a8ae8, '你'); C(600, 700, 0, 0xe86a3a, 'Dream'); C(1300, 500, 1, 0x6ad86a, '雪人'); C(1300, 700, 1, 0xc8a0ff, '驯鹿'); BT().keyLegend && BT().keyLegend('<b>↑</b> 油门 · <b>↓</b> 倒车 · <b>←→</b> 转向 · <b>Esc</b> 退出'); }
  update(dt: number) { const k = this.s.keys, bt = BT(); if (!this.over) { this.time -= dt; if (this.time <= 0) { this.over = true; this.done(Math.max(0, this.score * 100 - this.them * 50), this.score > this.them ? '你们队赢了！' : '对面撞得更多……'); } }
    const L = 260, R = 1660, T = 200, B = 960;
    for (const c of this.cars) { let th = 0, tu = 0; c.cd -= dt;
      if (c.name === '你') { th = (k.UP.isDown || k.W.isDown ? 1 : 0) - (k.DOWN.isDown || k.S.isDown ? .6 : 0); tu = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0); }
      else { const foes = this.cars.filter(o => o.team !== c.team); const tg = foes.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; const want = Math.atan2(tg.y - c.y, tg.x - c.x); const d = Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a)); tu = Phaser.Math.Clamp(d * 2, -1, 1); th = c.team ? .85 : .9; }
      c.a += tu * 3 * dt * (Math.hypot(c.vx, c.vy) > 20 || th ? 1 : 0); c.vx += Math.cos(c.a) * th * 700 * dt; c.vy += Math.sin(c.a) * th * 700 * dt; c.vx *= 1 - dt * 1.6; c.vy *= 1 - dt * 1.6; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.x < L + 50 || c.x > R - 50) { c.vx *= -.8; c.x = Phaser.Math.Clamp(c.x, L + 50, R - 50); } if (c.y < T + 50 || c.y > B - 50) { c.vy *= -.8; c.y = Phaser.Math.Clamp(c.y, T + 50, B - 50); } }
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = this.cars[i], b = this.cars[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 100 && d > 0) { const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; const o = (100 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        if (rel > 0) { a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny; if (a.team !== b.team && rel > 160) { const hitter = (a.vx * nx + a.vy * ny) < (b.vx * -nx + b.vy * -ny) ? a : b; if (hitter.cd <= 0) { hitter.cd = .6; if (hitter.team === 0) this.score++; else this.them++; bt.AU.sfx('hit', .7); this.s.cameras.main.shake(80, .004); } } } } }
    const g = this.g; g.clear(); g.fillStyle(0x3a2a5a, 1).fillRoundedRect(L, T, R - L, B - T, 40); g.lineStyle(10, 0xffd23a, 1).strokeRoundedRect(L, T, R - L, B - T, 40);
    for (const c of this.cars) { g.fillStyle(0x000000, .25).fillEllipse(c.x + 6, c.y + 10, 104, 74); g.fillStyle(0x1a1a2a, 1).fillCircle(c.x, c.y, 52); g.fillStyle(c.col, 1).fillCircle(c.x, c.y, 44); g.fillStyle(0xffffff, .3).fillCircle(c.x - 12, c.y - 14, 16); g.fillStyle(0xffffff, 1).fillCircle(c.x + Math.cos(c.a) * 30, c.y + Math.sin(c.a) * 30, 8); }
    this.t.setText(`碰碰车    你们队撞中 ${this.score} 次 · 对面 ${this.them} 次    剩 ${Math.max(0, Math.ceil(this.time))} 秒   （蓝 = 你 · 橙 = Dream）`); }
  destroy() { this.g.destroy(); this.t.destroy(); }
}

// ---------- 对家打牌 (a short game of whist: you and Dream sit opposite as partners) ----------
const SUITS = ['♠', '♥', '♣', '♦'], RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
class Cards implements Mini {
  s: Arcade; done: any; g: Phaser.GameObjects.Graphics; texts: Phaser.GameObjects.Text[] = []; info: Phaser.GameObjects.Text; hands: number[][] = [[], [], [], []]; trick: [number, number][] = []; turn = 0; lead = 0; won = [0, 0]; trump = 0; sel = 0; wait = 0; over = false; msg = '';
  NAMES = ['你', '雪人', 'Dream', '驯鹿'];
  constructor(s: Arcade, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.info = s.add.text(40, 30, '', F(26, '#ffffff', { lineSpacing: 6 }));
    const deck = Phaser.Utils.Array.Shuffle([...Array(52).keys()]); for (let i = 0; i < 52; i++) this.hands[i % 4].push(deck[i]); this.hands.forEach(h => h.sort((a, b) => (Math.floor(a / 13) - Math.floor(b / 13)) * 13 + (a % 13) - (b % 13))); this.trump = Phaser.Math.Between(0, 3);
    for (let i = 0; i < 20; i++) { const t = s.add.text(0, 0, '', F(30, '#1a1a2a', { strokeThickness: 0 })).setOrigin(.5).setVisible(false); this.texts.push(t); }
    BT().keyLegend && BT().keyLegend('<b>←→</b> 选牌 · <b>J</b> 出牌 · 也可以直接点 · <b>Esc</b> 退出'); s.input.on('pointerdown', this.click, this); this.wait = .6; }
  suit(c: number) { return Math.floor(c / 13); } rank(c: number) { return c % 13; }
  legal(p: number) { const h = this.hands[p]; if (!this.trick.length) return h; const ls = this.suit(this.trick[0][1]); const f = h.filter(c => this.suit(c) === ls); return f.length ? f : h; }
  beats(a: number, b: number, ls: number) { const sa = this.suit(a), sb = this.suit(b); if (sa === sb) return this.rank(a) > this.rank(b); if (sa === this.trump) return true; if (sb === this.trump) return false; return sb !== ls && sa === ls; }
  winner() { const ls = this.suit(this.trick[0][1]); let w = this.trick[0]; for (const t of this.trick.slice(1)) if (this.beats(t[1], w[1], ls)) w = t; return w; }
  ai(p: number) { const L = this.legal(p); if (!this.trick.length) { const nonT = L.filter(c => this.suit(c) !== this.trump); const pool = nonT.length ? nonT : L; return pool.reduce((a, b) => this.rank(b) > this.rank(a) ? b : a); }
    const w = this.winner(), partnerWinning = (w[0] % 2) === (p % 2), ls = this.suit(this.trick[0][1]); const winners = L.filter(c => this.beats(c, w[1], ls));
    if (partnerWinning || !winners.length) return L.reduce((a, b) => this.rank(b) < this.rank(a) || (this.suit(a) === this.trump && this.suit(b) !== this.trump) ? b : a); return winners.reduce((a, b) => this.rank(b) < this.rank(a) ? b : a); }
  play(p: number, c: number) { this.hands[p] = this.hands[p].filter(x => x !== c); this.trick.push([p, c]); BT().AU.sfx('uiHover', .6); this.turn = (p + 1) % 4; this.wait = .55;
    if (this.trick.length === 4) { const w = this.winner()[0]; this.won[w % 2]++; this.msg = this.NAMES[w] + ' 拿下这一墩'; this.wait = 1.2; this.turn = -1; this.s.time.delayedCall(1100, () => { this.trick = []; this.turn = w; this.lead = w; this.msg = '';
        if (!this.hands[0].length) { this.over = true; const win = this.won[0] >= 7; this.done(this.won[0] * 100, win ? '你和 Dream 拿了 ' + this.won[0] + ' 墩，赢了！' : '只拿了 ' + this.won[0] + ' 墩，差一点'); } }); } }
  click(p: any) { if (this.turn !== 0) return; const x = p.x * W / this.s.scale.width, y = p.y * H / this.s.scale.height; const h = this.hands[0]; if (y < 820) return; const i = Math.floor((x - (W / 2 - h.length * 50)) / 100); if (i >= 0 && i < h.length) { if (this.sel === i) this.tryPlay(); else this.sel = i; } }
  tryPlay() { const c = this.hands[0][this.sel]; if (c === undefined) return; if (!this.legal(0).includes(c)) { this.msg = '要跟同花色的牌（有的话必须跟）'; BT().AU.sfx('uiErr'); return; } this.play(0, c); this.sel = Math.min(this.sel, this.hands[0].length - 1); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; if (this.over) return; this.wait -= dt;
    if (this.turn === 0) { if (JD(k.LEFT) || JD(k.A)) this.sel = Math.max(0, this.sel - 1); if (JD(k.RIGHT) || JD(k.D)) this.sel = Math.min(this.hands[0].length - 1, this.sel + 1); if (JD(k.J) || JD(k.SPACE) || JD(k.ENTER)) this.tryPlay(); }
    else if (this.turn > 0 && this.wait <= 0) this.play(this.turn, this.ai(this.turn));
    const g = this.g; g.clear(); this.texts.forEach(t => t.setVisible(false)); let ti = 0; g.fillStyle(0x1f5a3a, 1).fillRoundedRect(200, 150, 1520, 640, 60); g.lineStyle(8, 0x8a5a3a, 1).strokeRoundedRect(200, 150, 1520, 640, 60);
    const card = (c: number, x: number, y: number, hi = false, dim = false) => { g.fillStyle(dim ? 0xb8b8c8 : 0xffffff, 1).fillRoundedRect(x - 44, y - 64, 88, 128, 10); g.lineStyle(hi ? 6 : 2, hi ? 0xffd47a : 0x5a5a6a, 1).strokeRoundedRect(x - 44, y - 64, 88, 128, 10); const t = this.texts[ti++]; if (t) t.setPosition(x, y).setText(RANKS[this.rank(c)] + '\n' + SUITS[this.suit(c)]).setColor(this.suit(c) % 2 ? '#d8202a' : '#1a1a2a').setAlign('center').setVisible(true); };
    const back = (x: number, y: number) => { g.fillStyle(0x3a4a9a, 1).fillRoundedRect(x - 30, y - 44, 60, 88, 8); g.lineStyle(2, 0xffffff, .6).strokeRoundedRect(x - 26, y - 40, 52, 80, 6); };
    this.hands[2].forEach((_, i) => back(W / 2 - this.hands[2].length * 18 + i * 36, 210)); this.hands[1].forEach((_, i) => back(300, 300 + i * 30)); this.hands[3].forEach((_, i) => back(1620, 300 + i * 30));
    const pos = [[W / 2, 600], [700, 460], [W / 2, 330], [1220, 460]]; this.trick.forEach(([p, c]) => card(c, pos[p][0], pos[p][1]));
    const L = this.turn === 0 ? this.legal(0) : []; this.hands[0].forEach((c, i) => card(c, W / 2 - this.hands[0].length * 50 + i * 100 + 50, i === this.sel && this.turn === 0 ? 900 : 930, i === this.sel && this.turn === 0, this.turn === 0 && !L.includes(c)));
    this.info.setText(`对家打牌 · 主牌：${SUITS[this.trump]}（主牌比别的花色都大）\n你和 Dream（对面那个）一队：${this.won[0]} 墩    雪人 + 驯鹿：${this.won[1]} 墩    拿到 7 墩就赢\n${this.turn === 0 ? '轮到你出牌' : this.turn > 0 ? '轮到 ' + this.NAMES[this.turn] : ''}    ${this.msg}`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.info.destroy(); this.texts.forEach(t => t.destroy()); }
}
