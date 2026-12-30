// CHAPTER 03 — 冰湖滑行 · an ice-sliding maze. The sled won't stop on the frozen lake: each push slides you until a rock
// stops you (or soft snow catches you). Find the route to the pier. Every level is generated and checked by a solver,
// so it always has a route; the solver also gives the H hint and the par for the stars.
import Phaser from 'phaser';
import { Kit, plate } from '../art/kit';
import { FRAMES } from '../atlas/tile';
import { starPick } from '../stars';
import { makeTownTextures } from '../townArt';
import { ruleCard } from '../core';

const BT = () => (window as any).BT;
const CW = 13, CH = 9, CS = 96, OX = (1920 - CW * CS) / 2, OY = 160;
type C = '.' | '#' | 'S' | 'E' | 'G';
const DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const LV = [{ name: '第 1 片冰面', lo: 7, hi: 9, rock: .1, det: 4 }, { name: '第 2 片冰面', lo: 10, hi: 13, rock: .1, det: 6 }, { name: '第 3 片冰面', lo: 14, hi: 17, rock: .11, det: 8 }, { name: '第 4 片冰面', lo: 18, hi: 22, rock: .12, det: 9 }, { name: '第 5 片冰面', lo: 22, hi: 28, rock: .12, det: 10 }];
// slide from (x, y) in direction d: rocks and the shore stop you before them, soft snow and the pier stop you on them
function slide(g: C[][], x: number, y: number, d: number) { const [dx, dy] = DIRS[d]; const path: [number, number][] = []; for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= CW || ny >= CH || g[ny][nx] === '#') break; x = nx; y = ny; path.push([x, y]); if (g[y][x] === 'S' || g[y][x] === 'E') break; } return { x, y, path }; }
function solve(g: C[][], sx: number, sy: number) { const key = (x: number, y: number) => x + ',' + y; const prev = new Map<string, [string, number] | null>([[key(sx, sy), null]]); let q: [number, number][] = [[sx, sy]];
  while (q.length) { const nq: [number, number][] = []; for (const [x, y] of q) { if (g[y][x] === 'E') { const moves: number[] = []; let k = key(x, y); while (prev.get(k)) { const [pk, d] = prev.get(k)!; moves.unshift(d); k = pk; } return moves; }
      for (let d = 0; d < 4; d++) { const r = slide(g, x, y, d); const k = key(r.x, r.y); if ((r.x !== x || r.y !== y) && !prev.has(k)) { prev.set(k, [key(x, y), d]); nq.push([r.x, r.y]); } } } q = nq; }
  return null; }
// shortest route that picks up every gift on the way (gifts are collected by sliding over them) and ends on the pier
function solveAll(g: C[][], sx: number, sy: number, have: Set<string> = new Set()) { const G: string[] = []; g.forEach((r, y) => r.forEach((c, x) => { if (c === 'G') G.push(x + ',' + y); }));
  const bit = (k: string) => G.indexOf(k), full = (1 << G.length) - 1; let m0 = 0; have.forEach(k => { const b = bit(k); if (b >= 0) m0 |= 1 << b; });
  const key = (x: number, y: number, m: number) => x + ',' + y + ',' + m; const prev = new Map<string, [string, number] | null>([[key(sx, sy, m0), null]]); let q: [number, number, number][] = [[sx, sy, m0]];
  while (q.length) { const nq: [number, number, number][] = []; for (const [x, y, m] of q) { if (g[y][x] === 'E' && m === full) { const mv: number[] = []; let k = key(x, y, m); while (prev.get(k)) { const [pk, d] = prev.get(k)!; mv.unshift(d); k = pk; } return mv; }
      for (let d = 0; d < 4; d++) { const r = slide(g, x, y, d); if (r.x === x && r.y === y) continue; let nm = m; for (const [a, b] of r.path) { const i = bit(a + ',' + b); if (i >= 0) nm |= 1 << i; } const k = key(r.x, r.y, nm); if (!prev.has(k)) { prev.set(k, [key(x, y, m), d]); nq.push([r.x, r.y, nm]); } } } q = nq; }
  return null; }
function makeLevel(n: number) { const L = LV[n];
  for (let tries = 0; tries < 4000; tries++) { const R = new Phaser.Math.RandomDataGenerator(['ice' + n + ':' + tries]); const g: C[][] = [];
    for (let y = 0; y < CH; y++) { const row: C[] = []; for (let x = 0; x < CW; x++) { const f = R.frac(); row.push(f < L.rock ? '#' : f < L.rock + .035 ? 'S' : '.'); } g.push(row); }
    const sx = R.between(0, 2), sy = CH - 1 - R.between(0, 1), ex = CW - 1 - R.between(0, 2), ey = R.between(0, 1); g[sy][sx] = '.'; g[ey][ex] = 'E';
    let sol = solve(g, sx, sy); if (!sol) continue;
    // hill-climb towards a longer puzzle: flip single cells (rock ↔ ice, now and then soft snow), keep the change if the shortest route gets longer
    { const target = R.between(L.lo, L.hi); for (let it = 0; it < 1400 && sol.length < target; it++) { const x = R.between(0, CW - 1), y = R.between(0, CH - 1); if ((x === sx && y === sy) || (x === ex && y === ey)) continue;
        const old = g[y][x]; g[y][x] = old === '#' ? '.' : (R.frac() < .85 ? '#' : 'S'); const s2 = solve(g, sx, sy); if (s2 && (s2.length > sol.length || (s2.length === sol.length && R.frac() < .3))) sol = s2; else g[y][x] = old; } }
    if (sol.length < L.lo || sol.length > L.hi) continue;
    // gifts on cells the shortest route slides over (so you meet them), plus one off the route for the curious
    let x = sx, y = sy; const cells: [number, number][] = []; for (const d of sol) { const r = slide(g, x, y, d); cells.push(...r.path.slice(0, -1)); x = r.x; y = r.y; }
    const on = cells.filter(([a, b]) => g[b][a] === '.'); R.shuffle(on); on.slice(0, 2).forEach(([a, b]) => g[b][a] = 'G');
    // the third gift sits off the shortest route, on a cell some slide actually passes over, so it can always be reached
    const seen = new Set<string>([sx + ',' + sy]), pass = new Set<string>(); let fr: [number, number][] = [[sx, sy]];
    while (fr.length) { const nf: [number, number][] = []; for (const [a, b] of fr) { if (g[b][a] === 'E') continue; for (let d = 0; d < 4; d++) { const r = slide(g, a, b, d); r.path.slice(0, -1).forEach(([p, q]) => pass.add(p + ',' + q)); const k = r.x + ',' + r.y; if (!seen.has(k)) { seen.add(k); nf.push([r.x, r.y]); } } } fr = nf; }
    const off = [...pass].map(k => k.split(',').map(Number) as [number, number]).filter(([a, b]) => g[b][a] === '.' && !cells.some(([p, q]) => p === a && q === b)); R.shuffle(off);
    let ok = false; for (const [a, b] of off.slice(0, 12)) { g[b][a] = 'G'; const all = solveAll(g, sx, sy); if (all && all.length <= sol.length + L.det && all.length >= sol.length + 2) { ok = true; break; } g[b][a] = '.'; }
    if (!ok) continue; const all = solveAll(g, sx, sy)!;
    return { g, sx, sy, par: all.length, parExit: sol.length }; }
  throw new Error('no level'); }

export class IceMaze extends Phaser.Scene {
  constructor() { super('IceMaze'); }
  tok = 0; gr!: Phaser.GameObjects.Graphics; keys: any; busy = true; n = 0; g: C[][] = []; par = 0; x = 0; y = 0; sx = 0; sy = 0; moves = 0; hist: { x: number; y: number; got: string[] }[] = []; got = new Set<string>();
  anim: { path: [number, number][]; t: number; d: number } | null = null; me: any; dr: any; hud: any = {}; stars: number[] = []; giftsTotal = 0; giftsGot = 0; prevHeld: Record<string, boolean> = {}; tm = 0; face = 1; queued = -1;
  kit!: Kit;
  create() {
    const bt = BT(); this.tok = bt.tok(); makeTownTextures(this);
    bt.touchLabels && bt.touchLabels({ jump: '撤销', shoot: null, dash: '重来', act: null, throw: null, finisher: null, tactic: null, swap: null, swappos: null });
    Object.assign(this, { busy: true, n: 0, stars: [], giftsTotal: 0, giftsGot: 0, tm: 0, anim: null });
    this.add.graphics().setDepth(-10).fillGradientStyle(0x2a3a7a, 0x2a3a7a, 0x8a9ad8, 0x8a9ad8, 1).fillRect(0, 0, 1920, 1080);
    this.gr = this.add.graphics().setDepth(0);
    this.kit = new Kit(this, ['lake', 'tile_things'], 'tile_things', FRAMES, () => { this.add.image(0, 0, 'lake').setOrigin(0).setDisplaySize(1920, 1080).setDepth(-5); const q = this.add.graphics().setDepth(-4), R = OX + CW * CS; q.fillGradientStyle(0x1c2a66, 0x1c2a66, 0x1c2a66, 0x1c2a66, .66, .3, .66, .3).fillRect(0, 0, OX, 1080).fillGradientStyle(0x1c2a66, 0x1c2a66, 0x1c2a66, 0x1c2a66, .3, .66, .3, .66).fillRect(R, 0, 1920 - R, 1080); });
    this.me = this.add.image(0, 0, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .85).setScale(.5).setDepth(20);
    this.dr = this.add.image(0, 0, 'tDream').setOrigin(.5, .85).setScale(.5).setDepth(19);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,Z,R,BACKSPACE,SPACE,K', false);
    const st = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 6 });
    this.hud.t = this.add.text(40, 26, '', st(26)).setDepth(100).setLineSpacing(6);
    this.hud.goal = this.add.text(960, OY + CH * CS + 22, '', { ...st(26, '#ffe7b0'), align: 'center' }).setOrigin(.5, 0).setDepth(100);
    plate(this.hud.t); plate(this.hud.goal);
    this.hud.pop = this.add.text(960, 520, '', st(58, '#ffe7b0')).setOrigin(.5).setDepth(100).setAlpha(0);
    bt.AU.play('glass', 1); bt.AU.wind(.3); this.intro();
  }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 推雪橇（一直滑到停下）· <b>Z</b> 撤销一步 · <b>R</b> 这一关重来'); }
  async intro() {
    const bt = BT(), tok = this.tok; const s0 = bt.sub ? (bt.sub.get('iceLv') | 0) : 0;
    await bt.fade(0, .6); if (!bt.alive(tok)) return;
    if (s0 > 0) { this.legend(); this.loadLv(Math.min(LV.length - 1, s0)); bt.bark('接着滑第 ' + (this.n + 1) + ' 片冰面！'); return; }
    await bt.card('CHAPTER 03 · 下半段', '冰湖滑行', 'Across the Frozen Lake', 2.2); if (!bt.alive(tok)) return;
    await bt.say(['yao|冰面太滑了，一推就停不下来——只有撞到石头才会停。', 'me|那就得想好往哪推。', '|对岸码头上有人朝你们挥手：「送礼物的雪橇翻在湖上了！帮忙捡过来吧，明早孩子们等着拆呢！」', 'yao|好！一份都不落下。']); if (!bt.alive(tok)) return;
    await ruleCard('icemaze', ['按 ↑↓←→ 推一下，雪橇会一直滑，直到前面有石头（停在石头前）或者冰面边缘。', '白色的软雪堆会把雪橇接住：滑到上面就停下。', '先把这片冰面上的礼物全部捡齐，再停到右上角的木码头上——礼物没捡齐，码头不让上岸。一共 5 片冰面，越往后越绕，最后几片要想很久。', '推错了按 Z 撤销一步，或者按 R 重来。评分：步数不超过「最少步数」3 星；多 3 步以内 2 星；再多 1 星。']); if (!bt.alive(tok)) return;
    this.legend(); this.loadLv(0);
  }
  loadLv(n: number) { const bt = BT(); this.n = n; if (bt.sub) bt.sub.set('iceLv', n); const L = makeLevel(n); this.g = L.g; this.par = L.par; (this as any).parExit = L.parExit; this.sx = this.x = L.sx; this.sy = this.y = L.sy; this.moves = 0; this.hist = []; this.got = new Set(); this.anim = null; this.busy = false; this.pop(LV[n].name); }
  restartLv() { this.x = this.sx; this.y = this.sy; this.moves = 0; this.hist = []; this.got = new Set(); this.anim = null; }
  pop(t: string, c = '#ffe7b0') { const p = this.hud.pop; p.setText(t).setColor(c).setAlpha(1).setScale(1.1); this.tweens.killTweensOf(p); this.tweens.add({ targets: p, alpha: 0, scale: 1, duration: 1300, delay: 600 }); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  helpOk() { return !!this.g.length && !this.busy; }
  helpStep() { if (this.busy || this.anim || this.queued >= 0) return; const s = solveAll(this.g, this.x, this.y, this.got); if (s && s.length) this.queued = s[0]; else this.restartLv(); }
  hintNow() { if (!this.g || this.busy) return null; const s = solveAll(this.g, this.x, this.y, this.got); if (!s) return '从这里捡不齐礼物了——按 Z 撤销几步，或者按 R 重来。'; const N = ['上', '右', '下', '左'];
    let x = this.x, y = this.y; const got = new Set(this.got); const out: string[] = [];
    for (const d of s.slice(0, 4)) { const r = slide(this.g, x, y, d); const g2 = r.path.filter(([a, b]) => this.g[b][a] === 'G' && !got.has(a + ',' + b)); g2.forEach(([a, b]) => got.add(a + ',' + b)); x = r.x; y = r.y; out.push('「' + N[d] + '」' + (g2.length ? '（捡到礼物）' : this.g[y][x] === 'E' ? '（停到码头）' : '')); }
    return '按 ' + out.join(' → ') + (s.length > 4 ? ' …' : '') + '（捡齐礼物到码头还要 ' + s.length + ' 步）'; }
  update(_t: number, dms: number) { const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05); this.tm += dt; if (!bt.paused() && !this.busy && !bt.UI.active()) this.step(dt); this.draw(); }
  step(dt: number) {
    const bt = BT(), k = this.keys, JD = Phaser.Input.Keyboard.JustDown;
    let d = -1; if (JD(k.UP) || JD(k.W) || this.edge('up')) d = 0; else if (JD(k.RIGHT) || JD(k.D) || this.edge('right')) d = 1; else if (JD(k.DOWN) || JD(k.S) || this.edge('down')) d = 2; else if (JD(k.LEFT) || JD(k.A) || this.edge('left')) d = 3;
    if (this.anim) { if (d >= 0) this.queued = d; this.anim.t += dt * 13; { const upto = Math.min(this.anim.path.length, Math.floor(this.anim.t + .5)); for (let i = 0; i < upto; i++) { const [a, b] = this.anim.path[i]; if (this.g[b][a] === 'G' && !this.got.has(a + ',' + b)) { this.got.add(a + ',' + b); bt.AU.sfx('ding', .7); bt.AU.sfx('sparkle', .8); } } } if (this.anim.t >= this.anim.path.length) { const last = this.anim.path[this.anim.path.length - 1]; this.x = last[0]; this.y = last[1]; this.anim = null; bt.AU.sfx('hit', .35); if (this.g[this.y][this.x] === 'E') { this.queued = -1; const need = this.g.flat().filter(c => c === 'G').length; if (this.got.size >= need) this.levelDone(); else { bt.AU.sfx('uiErr'); bt.bark('码头上的人摆摆手：「礼物还差 ' + (need - this.got.size) + ' 份，捡齐了再上岸！」'); } } } return; }
    if (d < 0 && this.queued >= 0) { d = this.queued; } this.queued = -1;
    if (JD(k.Z)) { const h = this.hist.pop(); if (h) { this.x = h.x; this.y = h.y; this.got = new Set(h.got); this.moves = Math.max(0, this.moves - 1); bt.AU.sfx('uiHover'); } return; }
    if (JD(k.R)) { this.restartLv(); bt.AU.sfx('uiOpen'); return; }
    if (d < 0) return; const r = slide(this.g, this.x, this.y, d); if (!r.path.length) { bt.AU.sfx('hit', .2); return; }
    this.hist.push({ x: this.x, y: this.y, got: [...this.got] }); this.moves++; if (d === 1) this.face = 1; if (d === 3) this.face = -1;
    this.anim = { path: r.path, t: 0, d }; bt.AU.sfx('dash', .3);
  }
  skipGame() { return this.busy || !this.g.length ? null : () => { this.n = this.n <= 1 ? 1 : LV.length - 1; this.levelDone(); }; }
  async levelDone() { const bt = BT(), tok = this.tok; this.busy = true; const gifts0 = this.g.flat().filter(c => c === 'G').length, allG = this.got.size >= gifts0; const st = !allG ? 1 : this.moves <= this.par ? 3 : this.moves <= this.par + 3 ? 2 : 1; this.stars.push(st);
    const gifts = this.g.flat().filter(c => c === 'G').length; this.giftsTotal += gifts; this.giftsGot += this.got.size; bt.coins(st * 4 + this.got.size * 3); bt.AU.sfx('perfect', .6);
    this.pop(LV[this.n].name + ' ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n' + this.moves + ' 步（捡齐礼物最少 ' + this.par + ' 步）' , '#9affb0');
    await new Promise(r => this.time.delayedCall(1700, r)); if (!bt.alive(tok)) return;
    if (this.n === 1) await bt.say(['yao|……等等，你抬头看。', '|天上有一道淡淡的绿光，在云缝里一闪一闪。', 'yao|极光？曼彻斯特平时根本看不到——要碰上特别大的太阳风暴才行，几年都不一定有一次。', 'yao|……今晚连时间都不对劲，多一道极光好像也不奇怪了。先过湖，等会儿好好看！']); if (!bt.alive(tok)) return;
    if (this.n < LV.length - 1) { this.loadLv(this.n + 1); return; } this.finish(); }
  async finish() {
    const bt = BT(), tok = this.tok;  if (this.stars.length >= 5 && this.stars.every((x: number) => x >= 3)) bt.addAch('sledice'); bt.addMem('photo'); if (!bt.hall) bt.about('aries');
    const total = this.stars.reduce((a, b) => a + b, 0);
    if (bt.hall) { bt.hall.end({ note: '一共 ' + total + ' 颗星' }); return; }
    await bt.say(['|雪橇最后一下撞上码头的木桩，稳稳停住了。', 'yao|过来了！五片冰面，一共 ' + total + ' 颗星，礼物捡了 ' + this.giftsGot + ' / ' + this.giftsTotal + '。', 'yao|你看天上——']); if (!bt.alive(tok)) return;
    const won = (bt.G.ach || []).includes('aries') ? true : await starPick(this, { sky: true, scale: 1.6, time: 20, depth: 9000 }); if (!bt.alive(tok)) return;
    await bt.cg('aurora', '曼彻斯特很少能看见极光。今晚它在头顶亮了很久。'); if (!bt.alive(tok)) return;
    await bt.say([won ? 'yao|……你真的认出来了。我还以为没人记得住白羊座长什么样。' : 'yao|看，那四颗连成一个钩子的——那才是白羊座，我的星座。', '|她举起手机拍了一张。糊了，但是拍下来了。', '|那段路又冷又长，可谁都不想它结束。', '|湖对岸，市政厅的钟楼下灯火通明。', 'yao|是 Albert Square 的大市集！居然还没散！', 'yao|离下一班车还早……去逛逛？', 'me|你已经在往那边走了。', 'yao|——快点跟上！']); if (!bt.alive(tok)) return;
    await bt.fade(1, .5); bt.nextCh(4);
  }
  draw() {
    const g = this.gr, t = this.tm; g.clear(); if (!this.g.length) return;
    const kit = this.kit, on = kit.ready; if (on) kit.begin(); else g.fillStyle(0xeef4ff, 1).fillRoundedRect(OX - 30, OY - 30, CW * CS + 60, CH * CS + 60, 30);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const X = OX + x * CS, Y = OY + y * CS, c = this.g[y][x];
      if (on) { const k = x + ',' + y, cx = X + CS / 2, d = 1 + y - .2; if (c === '#') kit.put(k, 'irock' + (1 + (x * 5 + y * 3) % 3), cx, Y + CS - 12, 90, d).setFlipX((x + y) % 2 > 0); else if (c === 'S') kit.put(k, 'ispatch', cx, Y + CS - 6, 92, .1);
        else if (c === 'E') { kit.put(k, 'idock', cx, Y + CS - 2, 96, .5); const fx = X + CS - 13, fy = Y - 62; g.fillStyle(0xd8dcec, 1).fillRect(fx - 2, fy, 5, 60); g.fillStyle(0xe8303a, 1).fillPoints([{ x: fx + 3, y: fy }, { x: fx + 30, y: fy + 7 + Math.sin(t * 4) * 3 }, { x: fx + 54, y: fy + 14 + Math.sin(t * 4 + 1) * 5 }, { x: fx + 30, y: fy + 24 + Math.sin(t * 4) * 3 }, { x: fx + 3, y: fy + 30 }], true); }
        else if (c === 'G' && !this.got.has(k)) { kit.glow('gg' + k, cx, Y + 52, 120, 90, 0xffe28a, .4 + .15 * Math.sin(t * 3 + x), .2); kit.put(k, 'tgift', cx, Y + 74 + Math.sin(t * 3 + x) * 3, 96, d); } continue; }
      g.fillStyle((x + y) % 2 ? 0x9fd0f4 : 0xa8d8f8, 1).fillRect(X, Y, CS, CS); g.lineStyle(2, 0xd8f0ff, .5).lineBetween(X + 14, Y + 20 + (x * 7 % 30), X + 50, Y + 30 + (y * 11 % 30));
      if (c === '#') { g.fillStyle(0x000000, .15).fillEllipse(X + CS / 2 + 6, Y + CS - 18, CS * .8, 22); g.fillStyle(0x6a7088, 1).fillEllipse(X + CS / 2, Y + CS / 2 + 6, CS * .8, CS * .66); g.fillStyle(0x8a90a8, 1).fillEllipse(X + CS / 2 - 8, Y + CS / 2, CS * .5, CS * .36); g.fillStyle(0xffffff, 1).fillEllipse(X + CS / 2 - 4, Y + CS / 2 - 18, CS * .5, 18); }
      else if (c === 'S') { g.fillStyle(0xffffff, 1).fillEllipse(X + CS / 2, Y + CS / 2 + 10, CS * .9, CS * .5); g.fillStyle(0xe8f0fa, 1).fillEllipse(X + CS / 2 + 10, Y + CS / 2 + 16, CS * .5, CS * .26); }
      else if (c === 'E') { g.fillStyle(0x8a5a3a, 1).fillRect(X + 6, Y + 6, CS - 12, CS - 12); g.lineStyle(3, 0x5a3a22, 1); for (let i = 1; i < 4; i++) g.lineBetween(X + 6, Y + 6 + i * (CS - 12) / 4, X + CS - 6, Y + 6 + i * (CS - 12) / 4); g.fillStyle(0xdfe8ff, 1).fillRect(X + CS - 20, Y - 40, 6, 60); g.fillStyle(0xe8303a, 1).fillTriangle(X + CS - 14, Y - 40, X + CS + 30 + Math.sin(t * 4) * 5, Y - 28, X + CS - 14, Y - 14); }
      else if (c === 'G' && !this.got.has(x + ',' + y)) { const b = Math.sin(t * 3 + x) * 3; g.fillStyle(0xe84a5a, 1).fillRoundedRect(X + 30, Y + 34 + b, 36, 32, 5); g.fillStyle(0xffd23a, 1).fillRect(X + 45, Y + 34 + b, 6, 32).fillRect(X + 30, Y + 47 + b, 36, 6); } }
    // the start mark
    g.lineStyle(3, 0xffffff, .5).strokeCircle(OX + this.sx * CS + CS / 2, OY + this.sy * CS + CS / 2, 30);
    // the sled, mid-slide or resting
    let px = this.x, py = this.y; if (this.anim) { const a = this.anim, i = Math.min(a.path.length - 1, Math.floor(a.t)), f = a.t - Math.floor(a.t), from = i === 0 ? [this.x, this.y] : a.path[i - 1], to = a.path[i]; px = from[0] + (to[0] - from[0]) * f; py = from[1] + (to[1] - from[1]) * f; }
    const X = OX + px * CS + CS / 2, Y = OY + py * CS + CS / 2;
    const dep = on ? 1 + py + .3 : 20; this.me.setDepth(dep + .01); this.dr.setDepth(dep); if (on) { kit.put('sled', 'isled', X, Y + 40 + (this.anim ? Math.sin(t * 30) * 1.5 : 0), 100, dep - .05).setFlipX(this.face < 0); if (this.anim) for (let i = 0; i < 5; i++) kit.glow('sp' + i, X - (56 + i * 13) * (this.anim.d === 1 ? 1 : this.anim.d === 3 ? -1 : 0), Y + 34 - (this.anim.d === 0 ? -1 : this.anim.d === 2 ? 1 : 0) * (20 + i * 11), 34 - i * 4, 26 - i * 3, 0xffffff, .8 - i * .14, dep - .1, false); kit.end(); }
    else { const f = this.face, sl = this.anim ? Math.sin(this.tm * 30) * 1.5 : 0; g.fillStyle(0x000000, .22).fillEllipse(X, Y + 38, 104, 18);
      // runners with a curled front
      g.lineStyle(5, 0x8a96a8, 1); g.beginPath(); g.moveTo(X - 48 * f, Y + 34); g.lineTo(X + 34 * f, Y + 34); g.strokePath(); g.beginPath(); g.arc(X + 34 * f, Y + 22, 12, f > 0 ? Math.PI / 2 : Math.PI / 2, f > 0 ? -Math.PI / 2 : Math.PI * 1.5, f > 0); g.strokePath();
      g.lineStyle(4, 0x6a4a2a, 1); for (const sx of [-30, 0, 24]) g.lineBetween(X + sx * f, Y + 22, X + sx * f, Y + 34);
      // the deck: three warm wooden slats with a red rail
      for (let i = 0; i < 3; i++) { g.fillStyle([0xb8783a, 0xc8884a, 0xa86a30][i], 1).fillRoundedRect(X - 46, Y + 6 + i * 6 + sl, 84, 6, 2); }
      g.fillStyle(0xc8302a, 1).fillRoundedRect(X - 48, Y + 2 + sl, 88, 5, 2); g.fillStyle(0xffffff, .35).fillRect(X - 44, Y + 3 + sl, 80, 1.5);
      // tow rope looping out of the front
      g.lineStyle(3, 0xe8d8b0, 1); g.beginPath(); g.moveTo(X + 40 * f, Y + 10 + sl); g.lineTo(X + 54 * f, Y + 2 + sl); g.lineTo(X + 60 * f, Y + 14 + sl); g.strokePath();
      if (this.anim) for (let i = 0; i < 4; i++) g.fillStyle(0xffffff, .5 - i * .1).fillCircle(X - (56 + i * 12) * (this.anim.d === 1 ? 1 : this.anim.d === 3 ? -1 : 0), Y + 34 - (this.anim.d === 0 ? -1 : this.anim.d === 2 ? 1 : 0) * (20 + i * 10), 6 - i); }
    this.me.setPosition(X + 14 * this.face, Y + 18).setFlipX(this.face < 0); this.dr.setPosition(X - 18 * this.face, Y + 16).setFlipX(this.face < 0);
    const gifts = this.g.flat().filter(c => c === 'G').length;
    this.hud.t.setText(`${LV[this.n]?.name || ''}（${this.n + 1} / ${LV.length}）    步数 ${this.moves}    捡齐礼物最少 ${this.par} 步\n礼物 ${this.got.size} / ${gifts}（捡齐才能上岸 · 三星要步数不超过最少步数）    星星 ${this.stars.reduce((a, b) => a + b, 0)}`);
    this.hud.goal.setText(this.busy ? '' : '目标：捡齐礼物，再停到右上角的木码头上 · 推一下就一直滑，撞到石头才停');
  }
}
