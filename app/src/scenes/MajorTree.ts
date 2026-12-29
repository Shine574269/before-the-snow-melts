// 专业之树 · at the end, everyone's major grows into one tree: each player is a light on the branch of their field.
// People from very different fields, each one shining on their own, hoping to meet and learn from each other one day.
import Phaser from 'phaser';
import { TREE } from '../treeShape';
import { EASY, quick, demoNote } from '../core';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Kuaile","Fredoka",sans-serif', fontSize: s + 'px', color: c, stroke: '#0a1430', strokeThickness: 5, ...x });
const COLS = [0xffd47a, 0xff8ab0, 0x9affb0, 0x8ad8ff, 0xdcc8ff, 0xffb27a, 0xbff0e2, 0xfff09a];
type Branch = { label: string; n: number; me: boolean; side: number; slot: number; at: number; x: number; y: number; col: number };
const ORDER = [4, 5, 2, 3, 6, 7, 0, 1, 8, 9, 11, 10, 13, 12]; // which limb of the tree is dressed first
const cv = (sc: Phaser.Scene, key: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { if (sc.textures.exists(key)) return; const t = sc.textures.createCanvas(key, w, h)!; f(t.getContext()); t.refresh(); };

// the majors on the tree: everyone who left a pin (when the shared list carries majors), plus you and Dream
export function treeMajors(): { list: string[]; mine: string } {
  const bt = BT(), w = bt.who ? bt.who() : { major: 'Robotics' }, mine = String(w.major || '').trim() || 'Robotics';
  const list: string[] = [];
  try { const hs = (bt.homes && bt.homes.list && bt.homes.list()) || []; for (const r of hs) { const m = String((r && r.major) || '').trim(); if (m && !(bt.homes.mine && bt.homes.mine() && bt.homes.mine().id === r.id)) list.push(m); } } catch (e) { /* no shared list */ }
  list.push('Robotics'); // Dream
  list.push(mine);
  return { list, mine };
}
const ALIAS: Record<string, string> = { cs: 'computerscience', 计算机: 'computerscience', 计算机科学: 'computerscience', 机器人: 'robotics', 机器人学: 'robotics', 法律: 'law', 法学: 'law', 医学: 'medicine', 建筑: 'architecture', 建筑学: 'architecture', 经济: 'economics', 经济学: 'economics', 物理: 'physics', 物理学: 'physics', 化学: 'chemistry', 心理学: 'psychology', 数学: 'mathematics', maths: 'mathematics', math: 'mathematics', ee: 'electricalengineering', me: 'mechanicalengineering' };
const norm = (s: string) => { const k = s.toLowerCase().replace(/[\s·.\-_]+/g, ''); return ALIAS[k] || k; };

export class MajorTree extends Phaser.Scene {
  constructor() { super('MajorTree'); }
  from = ''; t = 0; t0 = 0; done = false; g!: Phaser.GameObjects.Graphics; lamps = 0; petals: { im: Phaser.GameObjects.Image; v: number; p: number; l: number }[] = []; pt = 0; star!: Phaser.GameObjects.Image; starG!: Phaser.GameObjects.Image; trunk: number[][] = []; calm = false; br: Branch[] = []; ready = false; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  preload() { const K = (window as any).K_CG || {}, f = BT().G.gender === 'f'; const k = f ? 'treeF' : 'treeM', u = K[f ? 'tree_f' : 'tree']; if (u && !this.textures.exists(k)) this.load.image(k, u); }
  // small sprites: a soft glow, a five-petal blossom, a petal, a hanging lantern, the star
  art() {
    cv(this, 'mtGlow', 128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    cv(this, 'mtBloom', 96, 96, g => { g.translate(48, 48); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); const r = g.createLinearGradient(0, -4, 0, -44); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-24, -16, -20, -44, -4, -42); g.lineTo(0, -37); g.lineTo(4, -42); g.bezierCurveTo(20, -44, 24, -16, 0, 0); g.fill(); g.strokeStyle = 'rgba(120,80,110,.18)'; g.lineWidth = 1.5; g.stroke(); g.restore(); } const c = g.createRadialGradient(0, 0, 0, 0, 0, 13); c.addColorStop(0, '#fff'); c.addColorStop(.6, '#fff3c8'); c.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); });
    cv(this, 'mtPetal', 28, 28, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(14, 26); g.bezierCurveTo(0, 16, 4, 1, 14, 3); g.bezierCurveTo(24, 1, 28, 16, 14, 26); g.fill(); });
    cv(this, 'mtLamp', 64, 112, g => { g.strokeStyle = '#d8b070'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 34); g.stroke(); g.fillStyle = '#c8965a'; g.beginPath(); g.roundRect(20, 32, 24, 9, 3); g.fill(); g.beginPath(); g.roundRect(20, 92, 24, 8, 3); g.fill(); const r = g.createRadialGradient(32, 66, 2, 32, 66, 30); r.addColorStop(0, '#ffffff'); r.addColorStop(.45, '#fff6da'); r.addColorStop(1, '#ffd894'); g.fillStyle = r; g.beginPath(); g.ellipse(32, 66, 25, 27, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(160,96,40,.35)'; g.lineWidth = 2; for (const w of [8, 17]) { g.beginPath(); g.ellipse(32, 66, w, 27, 0, 0, 7); g.stroke(); } });
    cv(this, 'mtStar', 160, 160, g => { g.translate(80, 80); const r = g.createRadialGradient(0, 0, 4, 0, 0, 70); r.addColorStop(0, '#fffdf0'); r.addColorStop(.5, '#ffe08a'); r.addColorStop(1, '#ffb84a'); g.fillStyle = r; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 30 : 68; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = r; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5, b = a + Math.PI / 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 68, Math.sin(a) * 68); g.lineTo(Math.cos(b) * 30, Math.sin(b) * 30); g.fill(); } });
  }
  plain() {
    const g = this.add.graphics(); g.fillGradientStyle(0x050a26, 0x050a26, 0x16308a, 0x16308a, 1).fillRect(0, 0, W, H); for (let i = 0; i < 180; i++) g.fillStyle(0xffffff, .15 + Math.random() * .45).fillCircle(Math.random() * W, Math.random() * 760, Math.random() * 1.5 + .4);
    g.fillStyle(0xc8d6f4, 1).fillEllipse(W / 2, 1140, 2500, 480); const [bx, by] = TREE.base, [tx, ty] = TREE.top; g.fillStyle(0x3e221c, 1).fillPoints([[bx - 70, by], [bx - 26, 560], [tx - 14, 280], [tx - 3, ty], [tx + 3, ty], [tx + 14, 280], [bx + 38, 560], [bx + 70, by]].map(p => new Phaser.Math.Vector2(p[0], p[1])), true);
    for (const S of TREE.slots) { S.p.forEach((p, i) => { const q = S.p[i + 1]; if (q) g.lineStyle(26 * (1 - i / S.p.length) + 3, 0x3e221c, 1).lineBetween(p[0], p[1], q[0], q[1]); }); for (const t of S.t) g.lineStyle(4, 0x3e221c, 1).lineBetween(t[0][0], t[0][1], t[1][0], t[1][1]).lineBetween(t[1][0], t[1][1], t[2][0], t[2][1]); }
  }
  create() {
    const bt = BT(); (window as any).__noClock = true;
    Object.assign(this, { lamps: 0, petals: [], br: [], t0: 0, done: false, ready: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
    this.art();
    const pic = this.textures.exists('treeF') && bt.G.gender === 'f' ? 'treeF' : 'treeM', ok = this.textures.exists(pic);
    if (ok) this.add.image(W / 2, H / 2, pic).setDisplaySize(W, H); else this.plain(); // the picture couldn't be fetched: draw the bare tree instead
    { const v = this.add.graphics(); v.fillGradientStyle(0x050a20, 0x050a20, 0x050a20, 0x050a20, .72, 0, .3, 0).fillRect(0, 0, 760, 330); v.fillGradientStyle(0x050a20, 0x050a20, 0x050a20, 0x050a20, 0, 0, .45, .45).fillRect(0, H - 170, W, 170); }
    this.g = this.add.graphics().setDepth(2).setBlendMode('ADD');
    const [tx, ty] = TREE.top; this.trunk = [[942, 742], [956, 690], [966, 630], [972, 560], [966, 460], [956, 370], [960, 280], [962, 190], [tx, ty + 10]]; { const sp = new Phaser.Curves.Spline(this.trunk.map(p => new Phaser.Math.Vector2(p[0], p[1]))); this.trunk = sp.getPoints(48).map(p => [p.x, p.y]); }
    this.starG = this.add.image(tx, ty - 8, 'mtGlow').setTint(0xffd98a).setBlendMode('ADD').setScale(0).setDepth(7); this.star = this.add.image(tx, ty - 8, 'mtStar').setScale(0).setDepth(8);
    this.add.text(70, 36, '专业之树', F(46, '#ffe7b0')).setDepth(9);
    this.add.text(70, 104, '每一盏灯是一个走到这里的人，枝条是 TA 的专业。', F(22, '#d6e0f8', { strokeThickness: 3, lineSpacing: 6, wordWrap: { width: 290, useAdvancedWrap: true } })).setDepth(9);
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['继续', 'Space'] }); bt.keyLegend && bt.keyLegend('<b>空格</b> 继续'); this.keys = this.input.keyboard!.addKeys('SPACE', false);
    demoNote(this); this.prep().then(() => this.build(), () => this.build());
  }
  // make sure everyone's latest majors are here and ours is on the shared list (no name shown on the tree); never waits more than 4 s
  async prep() {
    const bt = BT(); if (!bt.homes) return; const tm = new Promise(r => setTimeout(r, 4000));
    const job = (async () => { try { await bt.homes.load(); } catch (e) { } const m = bt.homes.mine && bt.homes.mine(); const want = String(bt.G.major || 'Robotics').trim();
      if (bt.homes.mode() !== 'local' && (!m || m.major !== want || m.school !== (String(bt.G.school || '').trim() || '曼彻斯特大学 University of Manchester'))) { try { await bt.homes.save({}); } catch (e) { } } })();
    await Promise.race([job, tm]);
  }
  build() {
    if (!this.sys || !this.sys.isActive()) return; this.t0 = performance.now();
    // group the majors (case and spaces don't split a field), keep the most popular as branches
    const { list, mine } = treeMajors(); const by = new Map<string, { label: string; n: number; me: boolean }>();
    for (const m of list) { const k = norm(m); const o = by.get(k) || { label: m, n: 0, me: false }; o.n++; if (k === norm(mine)) o.me = true; by.set(k, o); }
    let groups = [...by.values()].sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || b.n - a.n);
    const MAX = ORDER.length; if (groups.length > MAX) { const rest = groups.slice(MAX - 1); groups = groups.slice(0, MAX - 1); groups.push({ label: '还有 ' + rest.length + ' 个专业', n: rest.reduce((a, b) => a + b.n, 0), me: false }); }
    // one limb of the tree each, the middle ones first
    groups.forEach((o, i) => { const S = TREE.slots[ORDER[i]], col = COLS[i % COLS.length], all = [...S.p, ...S.t.flat()], tx = S.s < 0 ? Math.min(...all.map(p => p[0])) : Math.max(...all.map(p => p[0])), ty = S.p[S.p.length - 1][1];
      const b: Branch = { label: o.label, n: o.n, me: o.me, side: S.s, slot: ORDER[i], col, at: .9 + i * .16, x: tx + S.s * 20, y: ty }; this.br.push(b); this.dress(b, S);
      const t = this.add.text(b.x, b.y, b.label + (b.n > 1 ? '  ×' + b.n : ''), F(27, o.me ? '#ffe7b0' : '#f4f7ff', { shadow: { offsetX: 0, offsetY: 0, color: '#' + col.toString(16).padStart(6, '0'), blur: 14, fill: true, stroke: false } })).setOrigin(b.side < 0 ? 1 : 0, .5).setAlpha(0).setDepth(9);
      const room = (b.side < 0 ? b.x : W - b.x) - (ORDER[i] === 12 ? 400 : ORDER[i] === 10 ? 340 : 40), mx = Math.min(400, room); if (t.width > mx) t.setFontSize(Math.max(16, Math.floor(27 * mx / t.width)));
      this.tweens.add({ targets: t, alpha: 1, x: { from: b.x - b.side * 24, to: b.x }, delay: b.at * 1000 + 550, duration: 600, ease: 'Cubic.out' });
      if (b.me) { const you = this.add.text(b.x, b.y + 20, '你在这里', F(20, '#ffd47a', { strokeThickness: 4 })).setOrigin(b.side < 0 ? 1 : 0, 0).setAlpha(0).setDepth(9); this.tweens.add({ targets: you, alpha: 1, delay: 1900, duration: 500 }); } });
    // the limbs nobody has reached yet: a little frost that glints, waiting for someone
    ORDER.slice(groups.length).forEach(k => { const S = TREE.slots[k]; for (const p of [...S.p.slice(4), ...S.t.map(q => q[2])]) if (Math.random() < .5) { const im = this.add.image(p[0], p[1] - 4, 'mtGlow').setTint(0xbfe4ff).setBlendMode('ADD').setScale(.07 + Math.random() * .07).setAlpha(0).setDepth(3); this.tweens.add({ targets: im, alpha: .75, duration: 900 + Math.random() * 1400, delay: 1200 + Math.random() * 3000, yoyo: true, repeat: -1, repeatDelay: Math.random() * 2500 }); } });
    this.time.delayedCall(1300 + groups.length * 160, () => this.talk());
  }
  // blossoms of light along a limb and its twigs, and one hanging lantern per person
  dress(b: Branch, S: any) {
    const pt = (P: number[][], u: number) => { const q = Phaser.Math.Clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), f = q - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
    const bloom = (x: number, y: number, d: number, big = 1) => { const c = Phaser.Display.Color.ValueToColor(b.col).lighten(Math.random() * 26).color, s = (.2 + Math.random() * .2) * big;
      const gl = this.add.image(x, y, 'mtGlow').setTint(b.col).setBlendMode('ADD').setScale(0).setAlpha(.34).setDepth(4), fl = this.add.image(x, y, 'mtBloom').setTint(c).setScale(0).setAngle(Math.random() * 360).setDepth(5);
      this.tweens.add({ targets: fl, scale: s, angle: '+=50', delay: d * 1000, duration: 700, ease: 'Back.out' }); this.tweens.add({ targets: gl, scale: s * 1.15, delay: d * 1000, duration: 900 });
      this.tweens.add({ targets: gl, alpha: .16, delay: d * 1000 + 900 + Math.random() * 1500, duration: 1200 + Math.random() * 1200, yoyo: true, repeat: -1 }); };
    const J = (a: number) => (Math.random() - .5) * a, many = b.me ? 1.35 : 1;
    for (let i = 0; i < Math.round(15 * many); i++) { const u = .3 + .7 * (i + Math.random()) / (15 * many), p = pt(S.p, u); bloom(p[0] + J(20), p[1] - 7 + J(20), b.at + u * .7, .9); }
    S.t.forEach((T: number[][]) => { const k = b.me ? 5 : 4; for (let i = 0; i < k; i++) { const p = pt(T, .25 + .75 * i / (k - 1)); bloom(p[0] + J(12), p[1] + J(12), b.at + .5 + i * .1, i === k - 1 ? 1.25 : .9); } });
    const k = Math.min(b.n, 12); for (let i = 0; i < k; i++) { const u = k === 1 ? .8 : .36 + .6 * i / (k - 1), p = pt(S.p, u), me = b.me && i === k - 1, y = p[1] + 6;
      const L = this.add.container(p[0], y).setDepth(6).setAlpha(0), gl = this.add.image(0, 34, 'mtGlow').setTint(b.col).setBlendMode('ADD').setScale(me ? .95 : .55).setAlpha(.7), la = this.add.image(0, 0, 'mtLamp').setOrigin(.5, 0).setScale(me ? .72 : .5); L.add([gl, la]); if (!me) la.setTint(Phaser.Display.Color.ValueToColor(b.col).lighten(30).color);
      this.tweens.add({ targets: L, alpha: 1, delay: (b.at + .75 + i * .07) * 1000, duration: 500 }); this.tweens.add({ targets: L, angle: { from: -5, to: 5 }, duration: 1700 + Math.random() * 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); this.tweens.add({ targets: gl, alpha: .4, duration: 900 + Math.random() * 700, yoyo: true, repeat: -1 }); }
    this.lamps += k;
  }
  async talk() {
    const bt = BT(), solo = this.lamps <= 2;
    await this.lines(solo ? ['yao|现在树上只有我们俩的灯。', 'yao|等更多人走到这里，它会越长越大、越来越亮。', 'yao|学什么的都有——每一个都是闪闪发光的。'] : ['yao|你看，每一盏灯都是一个走到这里的人。', 'yao|这么多不同领域的人，平时可能一辈子都碰不到一起。', 'yao|希望有一天，大家能互相认识，一起学习，一起进步。', 'yao|每一盏都在自己发光。你也是。']);
    this.ready = true; this.add.text(W / 2, H - 46, '空格 / 点击 继续', F(24, '#c8d4f0', { strokeThickness: 0 })).setOrigin(.5);
    this.input.once('pointerdown', () => this.finish());
  }
  // Dream speaks in the small bubble at the bottom, one line at a time, so nothing on the map is covered
  async lines(L: string[]) { const bt = BT(); for (const l of L) { if (!this.sys || !this.sys.isActive()) return; const t = l.replace(/^yao\|/, ''); const ms = Math.max(2600, t.length * (EASY && (window as any).__EN ? 65 : 160)); bt.bark(t, 'yao', ms / 1000); await new Promise<void>(r => { const go = () => r(); this.time.delayedCall(ms, go); if (EASY) { this.input.once('pointerdown', go); this.keys.SPACE.once('down', go); } /* guest edition: a click or space goes on to the next line */ }); } }
  update(_t: number, dms: number) {
    if (!this.t0) this.t0 = performance.now(); this.t = (performance.now() - this.t0) / 1000; const g = this.g, T = this.t, dt = Math.min(.05, dms / 1000); g.clear();
    // light climbs the trunk, then runs out along each limb that has someone on it
    const line = (P: number[][], k: number, w: number, c: number, a: number, up = 0) => { const q = k * (P.length - 1); g.lineStyle(w, c, a).beginPath().moveTo(P[0][0], P[0][1] - up); for (let i = 1; i <= Math.floor(q); i++) g.lineTo(P[i][0], P[i][1] - up); const i = Math.floor(q), f = q - i; if (f > 0 && P[i + 1]) g.lineTo(P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f - up); g.strokePath(); };
    if (this.br.length) { const k = Math.min(1, T / 1.3), P = this.trunk; for (const [w, a] of [[46, .05], [24, .09], [8, .2], [2.5, .42]]) line(P, k, w, 0xffdf9a, a * (.85 + .15 * Math.sin(T * 1.7))); }
    for (const b of this.br) { const k = Phaser.Math.Clamp((T - b.at) / .8, 0, 1); if (k <= 0) continue; const S = TREE.slots[b.slot], pu = .8 + .2 * Math.sin(T * 2 + b.slot), m = b.me ? 1.5 : 1;
      for (const [w, a] of [[34, .05], [16, .12], [5, .4], [2, .8]]) line(S.p, k, w * (b.me ? 1.15 : 1), w > 3 ? b.col : 0xffffff, Math.min(1, a * pu * m), 5);
      const kt = Phaser.Math.Clamp((T - b.at - .5) / .5, 0, 1); if (kt > 0) for (const q of S.t) { line(q, kt, 8, b.col, .12 * m); line(q, kt, 2, b.col, .7); }
      if (k >= 1) for (let j = 0; j < (b.me ? 3 : 1); j++) { const u = (T * .33 + j / 3 + b.slot * .13) % 1, i = u * (S.p.length - 1), a = Math.floor(i), f = i - a, x = S.p[a][0] + (S.p[a + 1][0] - S.p[a][0]) * f, y = S.p[a][1] + (S.p[a + 1][1] - S.p[a][1]) * f - 5; g.fillStyle(0xffffff, .9 * Math.sin(u * Math.PI)).fillCircle(x, y, 3.2); g.fillStyle(b.col, .35 * Math.sin(u * Math.PI)).fillCircle(x, y, 10); } }
    // petals of light drifting off the lit limbs
    if (this.br.length && T > 2 && !this.calm) { this.pt -= dt; if (this.pt <= 0 && this.petals.length < 46) { this.pt = .14; const b = this.br[Math.floor(Math.random() * this.br.length)], S = TREE.slots[b.slot], q = S.t.length ? S.t[Math.floor(Math.random() * S.t.length)][2] : S.p[10]; const im = this.add.image(q[0], q[1], 'mtPetal').setTint(b.col).setScale(.35 + Math.random() * .4).setDepth(7).setAlpha(0); this.petals.push({ im, v: 24 + Math.random() * 30, p: Math.random() * 6, l: 0 }); } }
    this.petals = this.petals.filter(p => { p.l += dt; p.im.x += Math.sin(T * 1.4 + p.p) * 26 * dt + 10 * dt; p.im.y += p.v * dt; p.im.angle += 60 * dt; p.im.setAlpha(Math.min(1, p.l * 2, (9 - p.l) / 2)); if (p.l > 9 || p.im.y > 985) { p.im.destroy(); return false; } return true; });
    if (this.star) { const k = Phaser.Math.Clamp((T - 1.2) / .6, 0, 1); this.star.setScale(k * (.62 + .04 * Math.sin(T * 3))).setAngle(Math.sin(T * .8) * 5); this.starG.setScale(k * (1.9 + .25 * Math.sin(T * 2))).setAlpha(k * .8); }
    if (this.ready && Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.finish();
  }
  finish() { if (this.done) return; this.done = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (quick()) { BT().guest.done(); return; } if (this.from) { this.game.events.emit('overlay-done', {}); this.scene.stop(); this.scene.resume(this.from); } }
}
