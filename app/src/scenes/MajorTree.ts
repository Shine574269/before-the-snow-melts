// 专业之树 · at the end, everyone's major grows into one tree: each player is a light on the branch of their field.
// People from very different fields, each one shining on their own, hoping to meet and learn from each other one day.
import Phaser from 'phaser';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, TX = 960, TY0 = 1000, TY1 = 300;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Kuaile","Fredoka",sans-serif', fontSize: s + 'px', color: c, stroke: '#0a1430', strokeThickness: 5, ...x });
const COLS = [0xffd47a, 0xff8ab0, 0x9affb0, 0x8ad8ff, 0xdcc8ff, 0xffb27a, 0xbff0e2, 0xfff09a];
type Branch = { label: string; n: number; me: boolean; side: number; y: number; x0: number; y0: number; x1: number; y1: number; col: number };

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
  from = ''; t = 0; t0 = 0; done = false; g!: Phaser.GameObjects.Graphics; lamps: { x: number; y: number; c: number; p: number; me: boolean }[] = []; br: Branch[] = []; ready = false; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true;
    this.add.rectangle(0, 0, W, H, 0x081028).setOrigin(0);
    const sky = this.add.graphics(); for (let i = 0; i < 180; i++) sky.fillStyle(0xffffff, .15 + Math.random() * .45).fillCircle(Math.random() * W, Math.random() * H * .9, Math.random() * 1.5 + .4);
    this.g = this.add.graphics();
    this.add.text(70, 40, '专业之树', F(46, '#ffe7b0'));
    this.add.text(70, 104, '每一盏灯是一个走到这里的人，枝条是 TA 的专业。', F(24, '#c8d4f0', { strokeThickness: 0 }));
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['继续', 'Space'] }); bt.keyLegend && bt.keyLegend('<b>空格</b> 继续'); this.keys = this.input.keyboard!.addKeys('SPACE', false);
    this.prep().then(() => this.build(), () => this.build());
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
    const MAX = 14; if (groups.length > MAX) { const rest = groups.slice(MAX - 1); groups = groups.slice(0, MAX - 1); groups.push({ label: '还有 ' + rest.length + ' 个专业', n: rest.reduce((a, b) => a + b.n, 0), me: false }); }
    // branches alternate left / right, evenly spaced up the trunk so no two labels can touch
    const L = groups.filter((_, i) => i % 2 === 0), R = groups.filter((_, i) => i % 2 === 1);
    const place = (arr: typeof groups, side: number) => { const n = arr.length; arr.forEach((o, i) => {
      const y = n === 1 ? 560 : 300 + (i * (840 - 300)) / (n - 1); const y0 = Math.min(TY0 - 120, y + 140); const x1 = TX + side * (330 + 90 * Math.sin(i * 1.7) ** 2);
      this.br.push({ label: o.label, n: o.n, me: o.me, side, y, x0: TX, y0, x1, y1: y, col: COLS[this.br.length % COLS.length] }); }); };
    place(L, -1); place(R, 1);
    for (const b of this.br) {
      const t = this.add.text(b.x1 + b.side * 26, b.y1, b.label + (b.n > 1 ? '  ×' + b.n : ''), F(26, b.me ? '#ffe7b0' : '#eef3ff')).setOrigin(b.side < 0 ? 1 : 0, .5).setAlpha(0);
      if (t.width > 380) t.setFontSize(Math.max(16, Math.floor(26 * 380 / t.width)));
      this.tweens.add({ targets: t, alpha: 1, delay: 600 + this.br.indexOf(b) * 160, duration: 500 });
      if (b.me) { const you = this.add.text(b.x1 + b.side * 26, b.y1 + 28, '你在这里', F(20, '#ffd47a', { strokeThickness: 3 })).setOrigin(b.side < 0 ? 1 : 0, 0).setAlpha(0); this.tweens.add({ targets: you, alpha: 1, delay: 1400, duration: 500 }); }
      const k = Math.min(b.n, 12); for (let i = 0; i < k; i++) { const u = .45 + .55 * (k === 1 ? 1 : i / (k - 1)); const p = this.bez(b, u); this.lamps.push({ x: p.x + (Math.random() - .5) * 18, y: p.y - 12 - Math.random() * 16, c: b.col, p: Math.random() * 6, me: b.me && i === k - 1 }); }
    }
    this.time.delayedCall(900 + this.br.length * 160, () => this.talk());
  }
  bez(b: Branch, u: number) { const cx = (b.x0 + b.x1) / 2, cy = Math.min(b.y0, b.y1) - 60; const a = 1 - u; return { x: a * a * b.x0 + 2 * a * u * cx + u * u * b.x1, y: a * a * b.y0 + 2 * a * u * cy + u * u * b.y1 }; }
  async talk() {
    const bt = BT(), solo = this.lamps.length <= 2;
    await this.lines(solo ? ['yao|现在树上只有我们俩的灯。', 'yao|等更多人走到这里，它会越长越大、越来越亮。', 'yao|学什么的都有——每一个都是闪闪发光的。'] : ['yao|你看，每一盏灯都是一个走到这里的人。', 'yao|这么多不同领域的人，平时可能一辈子都碰不到一起。', 'yao|希望有一天，大家能互相认识，一起学习，一起进步。', 'yao|每一盏都在自己发光。你也是。']);
    this.ready = true; this.add.text(W / 2, H - 46, '空格 / 点击 继续', F(24, '#c8d4f0', { strokeThickness: 0 })).setOrigin(.5);
    this.input.once('pointerdown', () => this.finish());
  }
  // Dream speaks in the small bubble at the bottom, one line at a time, so nothing on the map is covered
  async lines(L: string[]) { const bt = BT(); for (const l of L) { if (!this.sys || !this.sys.isActive()) return; const t = l.replace(/^yao\|/, ''); bt.bark(t, 'yao', Math.max(2.6, t.length * .16)); await new Promise(r => this.time.delayedCall(Math.max(2600, t.length * 160), r)); } }
  update(_t: number, dms: number) {
    if (!this.t0) this.t0 = performance.now(); this.t = (performance.now() - this.t0) / 1000; void dms; const g = this.g, T = this.t; g.clear();
    const grow = Math.min(1, T / 1.2);
    g.fillStyle(0x5a3a22, 1).fillTriangle(TX - 34, TY0, TX + 34, TY0, TX, TY0 - (TY0 - TY1 + 40) * grow);
    this.br.forEach((b, i) => { const k = Phaser.Math.Clamp((T - .5 - i * .16) / .6, 0, 1); if (k <= 0) return; g.lineStyle(9 - 4 * k, 0x6a4a2a, 1); let px = b.x0, py = b.y0; for (let s = 1; s <= 16 * k; s++) { const p = this.bez(b, s / 16); g.lineBetween(px, py, p.x, p.y); px = p.x; py = p.y; } });
    const on = Math.min(this.lamps.length, Math.floor(Math.max(0, T - 1) * 18));
    for (let i = 0; i < on; i++) { const L = this.lamps[i], tw = .65 + .35 * Math.sin(T * 2.4 + L.p); const r = L.me ? 13 + 3 * Math.sin(T * 5) : 8; g.fillStyle(L.c, .18 * tw).fillCircle(L.x, L.y, r * 2.6); g.fillStyle(L.c, .9 * tw).fillCircle(L.x, L.y, r); g.fillStyle(0xffffff, tw).fillCircle(L.x, L.y, r * .35); }
    if (grow >= 1) { const s = 26 + 3 * Math.sin(T * 3); g.fillStyle(0xffd47a, 1); g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .45 : s; const x = TX + Math.cos(a) * rr, y = TY1 - 40 + Math.sin(a) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fillPath(); }
    if (this.ready && Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.finish();
  }
  finish() { if (this.done) return; this.done = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (this.from) { this.game.events.emit('overlay-done', {}); this.scene.stop(); this.scene.resume(this.from); } }
}
