// 许愿树 · the Christmas tree in the station hall. Pick one of three little programs — each draws a different tree —
// hang ornaments on it, put the star on top, then write a Christmas wish and hang it next to everyone else's.
import Phaser from 'phaser';
import { overlay, el, limit } from '../domui';
import { EASY, quick, demoNote } from '../core';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, AX = 960, AY = 250, BY = 870, BW = 330; // the tree fits in this triangle
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Kuaile","Fredoka",sans-serif', fontSize: s + 'px', color: c, stroke: '#0a1430', strokeThickness: 5, ...x });
const MONO = { fontFamily: '"JetBrains Mono","Fira Code",Menlo,Consolas,monospace', fontSize: '21px', color: '#dfe8ff', lineSpacing: 6 };
const CODES = [
  { n: '递归 · 分形树', d: '树干往上长，每一节分出两根侧枝。', code: 'def fir(n, l):\n    forward(l)\n    if n > 0:\n        left(72)\n        fir(n - 1, l * 0.58)\n        right(144)\n        fir(n - 1, l * 0.58)\n        left(72)\n        fir(n - 1, l * 0.78)\n    back(l)' },
  { n: '循环 · 三角松树', d: '一层比一层宽的三角形叠起来。', code: 'for i in range(4):\n    top   = 260 + 140 * i\n    width = 150 + 110 * i\n    triangle(top, width,\n             color="green")\ntrunk(width=60)\nsnow_on_edges()' },
  { n: '三角函数 · 螺旋灯带', d: '一圈圈往上绕，半径越来越小。', code: 'for k in range(240):\n    t = k * 0.21\n    r = 300 * (1 - k / 240)\n    x = r * cos(t)\n    y = 860 - 2.5 * k\n    light(x, y,\n          color=k % 4)' },
];
const ORN = [{ n: '红彩球', c: 0xe8403a }, { n: '蓝彩球', c: 0x4a8ae8 }, { n: '金铃铛', c: 0xffd23a }, { n: '拐杖糖', c: 0xffffff }, { n: '雪花', c: 0xbfe8ff }, { n: '小灯', c: 0xff9ad8 }];
type Wish = { id: string; name: string; wish: string; tree?: number };

export class WishTree extends Phaser.Scene {
  constructor() { super('WishTree'); }
  from = ''; story = false; phase: 'choose' | 'grow' | 'decorate' | 'star' | 'wish' | 'show' = 'choose'; sel = 0; pick = 0; growT = 0; starT = 0; cur = { x: AX, y: 600 }; orn = 0; placed: { x: number; y: number; k: number }[] = [];
  g!: Phaser.GameObjects.Graphics; head!: Phaser.GameObjects.Text; sub!: Phaser.GameObjects.Text; codes: Phaser.GameObjects.Text[] = []; names: Phaser.GameObjects.Text[] = []; tip!: Phaser.GameObjects.Text; keys: any; dom: any; wishes: Wish[] = []; mine: Wish | null = null; finished = false; uid = 'me'; pool: Phaser.GameObjects.Text[] = [];
  init(d: any) { this.from = d && d.from || ''; this.story = !!(d && d.story) || !!quick(); if (EASY) { this.finished = false; this.placed = []; } }
  create() {
    const bt = BT(); (window as any).__noClock = true; if (bt.AU && bt.AU.cur !== 'silent') bt.AU.play('silent', 1.5);
    this.add.rectangle(0, 0, W, H, 0x10183a).setOrigin(0); this.g = this.add.graphics();
    this.head = this.add.text(60, 34, '许愿树', F(44, '#ffe7b0')); this.sub = this.add.text(60, 96, '', F(22, '#c8d4f0', { strokeThickness: 0, wordWrap: { width: 1800 } }));
    CODES.forEach((c, i) => { const x = 90 + i * 600; this.names.push(this.add.text(x + 270, 200, '代码 ' + 'ABC'[i], F(34, '#ffe7b0', { strokeThickness: 0 })).setOrigin(.5, 0)); this.codes.push(this.add.text(x + 20, 290, c.code, { ...MONO, fontSize: '23px', lineSpacing: 10 })); });
    for (let i = 0; i < 12; i++) this.pool.push(this.add.text(0, 0, '', F(22)).setOrigin(.5).setVisible(false).setDepth(5));
    this.tip = this.add.text(0, 0, '', F(22, '#2a1a10', { backgroundColor: '#fff4dcf2', padding: { x: 14, y: 10 }, strokeThickness: 0, wordWrap: { width: 480 }, lineSpacing: 6 })).setDepth(20).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,J,SPACE,ENTER,Z,E,ESC,ONE,TWO,THREE,FOUR,FIVE,SIX', false);
    this.input.on('pointerdown', (p: any) => this.click(p.x, p.y));
    demoNote(this); this.dom = overlay(this); this.setPhase('choose');
    bt.homes.load().then((l: any[]) => { if (!this.scene.isActive()) return; this.uid = bt.homes.uid(); this.wishes = (l || []).filter(r => r.wish).map(r => ({ id: r.id, name: r.name, wish: r.wish, tree: r.tree })); const m = bt.homes.mine(); if (m && m.wish) this.mine = { id: this.uid, name: m.name, wish: m.wish, tree: m.tree }; }).catch(() => { });
  }
  setPhase(p: WishTree['phase']) { this.phase = p; const bt = BT(), ch = p === 'choose'; bt.touchKeys && bt.touchKeys({ joy: false, esc: this.story ? null : '离开', throw: p === 'decorate' ? ['撤销', 'KeyZ'] : null });
    this.codes.forEach((t, i) => t.setVisible(ch)); this.names.forEach(t => t.setVisible(ch));
    const L: Record<string, [string, string]> = {
      choose: ['三段代码，会画出三棵不一样的树。先读读代码，猜猜它会画出什么样的树，再选一段运行。', '<b>←→</b> 选代码 · <b>J</b> / 点击 运行'],
      grow: ['运行中……', ''],
      decorate: ['挂装饰：选一种（1–6 或点下面的按钮），再点树上的位置。挂够三个，按空格（或点右下角）放上树顶的星星。', '点树 = 挂装饰 · <b>1</b>–<b>6</b> 换装饰 · 方向键 + <b>J</b> 也能挂 · <b>Z</b> 撤销 · 挂够 3 个后按 <b>空格</b> 放星星'],
      star: ['', ''], wish: [EASY ? '写一个圣诞愿望，挂到树上。树上已经有几张例子，移上去就能看到。' : '写一个圣诞愿望，挂到树上。同学们挂的愿望也在树上——鼠标移上去就能看到。', ''],
      show: ['树上每一张小纸条都是一个愿望。鼠标移上去看看大家写了什么。', (this.story ? '<b>J</b> / 点击右下角 继续' : '<b>Esc</b> 离开')] };
    this.sub.setText(L[p][0]); if (L[p][1]) bt.keyLegend && bt.keyLegend(L[p][1]);
    if (p === 'wish') this.wishForm(); if (p === 'show') this.showButtons(); }
  inside(x: number, y: number) { if (y < AY + 30 || y > BY - 10) return false; const half = (y - AY) / (BY - AY) * BW; return Math.abs(x - AX) < half - 12; }
  click(x: number, y: number) {
    if (this.phase === 'choose') { for (let i = 0; i < 3; i++) if (x > 70 + i * 600 && x < 650 + i * 600 && y > 160 && y < 900) { if (this.sel === i) this.run(); else this.sel = i; } return; }
    if (this.phase === 'decorate') { if (y > 950) { const i = Math.floor((x - (W / 2 - 3 * 190)) / 190); if (i >= 0 && i < 6) this.orn = i; if (x > 1560 && this.placed.length >= 3) this.putStar(); return; } if (this.inside(x, y)) this.place(x, y); return; }
    if (this.phase === 'show' && this.story && x > 1560 && y > 960) this.finish();
  }
  run() { this.pick = this.sel; this.growT = 0; BT().AU.sfx('uiSelect'); this.setPhase('grow'); }
  place(x: number, y: number) { if (this.placed.length >= 40) return; this.placed.push({ x, y, k: this.orn }); BT().AU.sfx('blip', .5); }
  putStar() { this.setPhase('star'); this.starT = 0; BT().AU.sfx('perfect', .7); BT().addAch && BT().addAch('ik'); }
  wishForm() {
    const bt = BT(), card = el('div', this.dom.root, 'card'); card.style.cssText = 'right:50px;top:200px;width:560px';
    el('h3', card, '', '我的圣诞愿望'); const ta = el('textarea', card); ta.placeholder = EASY ? '比如：希望新的一年，想见的人都能见到。' : '比如：希望明年的这个时候，大家都拿到了想要的 offer。'; ta.value = (this.mine && this.mine.wish) || ''; const cnt = el('div', card, 'count'); limit(ta, 120, cnt);
    el('label', card, '', '署名（可以写昵称）'); const nm = el('input', card); nm.value = (this.mine && this.mine.name) || bt.homes.name() || ''; limit(nm, 20);
    el('p', card, '', EASY ? '只存在这台设备上，不会上传。' : '同学们都能看到你的署名和这个愿望。');
    const row = el('div', card, 'row'); const skip = el('button', row, '', '不写了'); const ok = el('button', row, 'main', '挂上去');
    skip.onclick = () => { card.remove(); this.setPhase('show'); };
    ok.onclick = async () => { const wish = ta.value.trim().slice(0, 120); if (!wish) { ta.focus(); return; } const name = nm.value.trim().slice(0, 12) || (EASY ? '访客' : '匿名同学'); try { localStorage.setItem('btsm-name' + ((window as any).__GUEST ? '-guest' : ''), name); } catch (e) { }
      ok.disabled = true; ok.textContent = '挂上去……'; const r = await bt.homes.save({ wish, name, tree: this.pick }); if (!this.scene.isActive()) return;
      this.mine = { id: this.uid, name, wish, tree: this.pick }; this.wishes = this.wishes.filter(w => w.id !== this.uid && w.id !== 'me'); card.remove(); bt.AU.sfx('pickup', .7); bt.UI.toast(r === 'ok' ? '愿望挂好了' : '愿望挂在这台设备上了', '圣诞快乐'); this.setPhase('show'); };
    if (!BT().coarse) setTimeout(() => ta.focus(), 30); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ok.click(); } });
  }
  showButtons() { if (!this.story) return; const b = el('button', this.dom.root, 'main', '继续'); b.style.cssText = 'position:absolute;right:60px;bottom:40px;pointer-events:auto;font-size:30px;padding:14px 40px;border-radius:16px;border:0;background:#e8a83a;color:#1a1020;cursor:pointer;font-family:inherit'; b.onclick = () => this.finish(); }
  finish() { if (this.finished) return; this.finished = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (quick()) { BT().guest.done(); return; } if (this.from) { this.game.events.emit('overlay-done', { wish: this.mine?.wish || '' }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  // ---- the three trees; k in 0..1 is how much of it has been drawn ----
  drawTree(g: Phaser.GameObjects.Graphics, which: number, cx: number, base: number, sc: number, k: number, t: number) {
    if (which === 0) { // recursive fir: the trunk keeps growing upwards, every step sprouts two shorter side branches
      let budget = Math.floor(k * 1200); const br = (x: number, y: number, a: number, len: number, n: number) => { if (budget-- <= 0) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineStyle(Math.max(1.5, n * 1.5 * sc), n > 5 ? 0x6a4a2a : 0x2f8a4a, 1).lineBetween(x, y, x2, y2); if (n > 0) { br(x2, y2, a - 1.26, len * .58, n - 1); br(x2, y2, a + 1.26, len * .58, n - 1); br(x2, y2, a, len * .78, n - 1); } else if (n === 0 && budget % 3 === 0) { g.fillStyle(0xeef6ff, .9).fillCircle(x2, y2, 2 * sc); } };
      br(cx, base, -Math.PI / 2, 150 * sc, 6); }
    else if (which === 1) { // stacked triangles
      const layers = Math.min(4, Math.ceil(k * 4)); g.fillStyle(0x6a4a2a, 1).fillRect(cx - 30 * sc, base - 60 * sc, 60 * sc, 60 * sc);
      for (let i = 3; i >= 4 - layers; i--) { const top = base - (600 - 130 * i) * sc, w = (150 + 105 * i) * sc; g.fillStyle([0x2f8a4a, 0x2a7a42, 0x24703c, 0x1f6436][i], 1).fillTriangle(cx, top, cx - w, top + 220 * sc, cx + w, top + 220 * sc); g.lineStyle(6 * sc, 0xeef6ff, .9).lineBetween(cx - w, top + 220 * sc, cx - w * .45, top + 200 * sc).lineBetween(cx + w, top + 220 * sc, cx + w * .45, top + 200 * sc); } }
    else { // spiral of lights
      const n = Math.floor(k * 240); g.lineStyle(2 * sc, 0x2f8a4a, .5); g.beginPath(); for (let i = 0; i < n; i++) { const tt = i * .21, r = 300 * (1 - i / 240) * sc, x = cx + r * Math.cos(tt), y = base - 2.5 * i * sc; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.strokePath();
      for (let i = 0; i < n; i++) { const tt = i * .21, r = 300 * (1 - i / 240) * sc, x = cx + r * Math.cos(tt), y = base - 2.5 * i * sc, front = Math.sin(tt) > 0; g.fillStyle([0xff5a6a, 0xffd23a, 0x6ac8ff, 0x8affb0][i % 4], front ? .5 + .5 * Math.abs(Math.sin(t * 3 + i)) : .35).fillCircle(x, y, (front ? 6 : 4) * sc); } }
  }
  ornament(g: Phaser.GameObjects.Graphics, k: number, x: number, y: number, t: number, s = 1) {
    const c = ORN[k].c; if (k <= 1) { g.lineStyle(2, 0xdfe8ff, .7).lineBetween(x, y - 22 * s, x, y - 14 * s); g.fillStyle(c, 1).fillCircle(x, y, 14 * s); g.fillStyle(0xffffff, .6).fillCircle(x - 5 * s, y - 5 * s, 4 * s); }
    else if (k === 2) { g.fillStyle(c, 1).fillTriangle(x, y - 16 * s, x - 14 * s, y + 10 * s, x + 14 * s, y + 10 * s); g.fillCircle(x, y - 4 * s, 10 * s); g.fillStyle(0x8a5a1a, 1).fillCircle(x, y + 12 * s, 4 * s); }
    else if (k === 3) { g.lineStyle(7 * s, 0xffffff, 1); g.beginPath(); g.arc(x + 5 * s, y - 8 * s, 7 * s, Math.PI, 0); g.strokePath(); g.lineBetween(x + 12 * s, y - 8 * s, x + 12 * s, y + 16 * s); g.lineStyle(3 * s, 0xe8303a, 1).lineBetween(x + 9 * s, y, x + 15 * s, y + 3 * s).lineBetween(x + 9 * s, y + 8 * s, x + 15 * s, y + 11 * s); }
    else if (k === 4) { g.lineStyle(3 * s, c, 1); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.lineBetween(x - Math.cos(a) * 14 * s, y - Math.sin(a) * 14 * s, x + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s); } }
    else { g.fillStyle(c, .4 + .6 * Math.abs(Math.sin(t * 4 + x))).fillCircle(x, y, 9 * s); g.fillStyle(0xffffff, .8).fillCircle(x, y, 3 * s); }
  }
  star(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, a = 1) { const p: { x: number; y: number }[] = []; for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr }); } g.fillStyle(0xffe27a, a).fillPoints(p, true); }
  tagPos(i: number, n: number) { // spread the wish tags over the tree
    const row = Math.floor(Math.sqrt(i * 2)), y = AY + 120 + (i * 97 % 520), half = (y - AY) / (BY - AY) * BW - 30; const x = AX + ((i * 0.618 % 1) * 2 - 1) * half; return { x, y: y + row * 0 }; }
  update(_t: number, dms: number) {
    const dt = Math.min(dms / 1000, .05), k = this.keys, JD = Phaser.Input.Keyboard.JustDown, t = this.time.now / 1000, typing = !!(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName));
    const g = this.g; g.clear(); this.pool.forEach(p => p.setVisible(false)); let pi = 0; const P = (x: number, y: number, s: string, size = 22, c = '#ffffff') => { const o = this.pool[pi++]; if (o) o.setPosition(x, y).setText(s).setFontSize(size).setColor(c).setStroke('#0a1430', c === '#1a1020' ? 0 : 5).setVisible(true); };
    // a soft snowy hall
    for (let i = 0; i < 60; i++) { const x = (i * 211 + t * 20 * (1 + i % 3)) % W, y = (i * 137 + t * 40 * (1 + i % 2)) % H; g.fillStyle(0xffffff, .25).fillCircle(x, y, 2 + i % 3); }
    if (!typing && JD(k.ESC) && !this.story) { this.finish(); return; }
    if (this.phase === 'choose') {
      if (!typing) { if (JD(k.LEFT) || JD(k.A)) this.sel = (this.sel + 2) % 3; if (JD(k.RIGHT) || JD(k.D)) this.sel = (this.sel + 1) % 3; if (JD(k.SPACE)) { this.run(); return; } }
      CODES.forEach((_, i) => { const x = 70 + i * 600, on = i === this.sel; g.fillStyle(on ? 0x22306a : 0x18224e, 1).fillRoundedRect(x, 160, 580, 820, 22); g.lineStyle(on ? 6 : 2, on ? 0xffd47a : 0x4a5a9a, 1).strokeRoundedRect(x, 160, 580, 820, 22);         g.fillStyle(0x0a1230, 1).fillRoundedRect(x + 14, 270, 552, 620, 12); });
      return;
    }
    // the chosen tree, big
    if (this.phase === 'grow') { this.growT += dt / 2.6; if (this.growT >= 1) { this.growT = 1; this.setPhase('decorate'); } }
    g.fillStyle(0x6a4a3a, 1).fillRoundedRect(AX - 200, BY + 6, 400, 30, 10);
    this.drawTree(g, this.pick, AX, BY, 1, this.phase === 'grow' ? this.growT : 1, t);
    for (const o of this.placed) this.ornament(g, o.k, o.x, o.y, t);
    // everyone's wish tags (yours glows), then the star
    const showTags = this.phase === 'wish' || this.phase === 'show'; let hov: Wish | null = null;
    if (showTags) { const list = this.wishes.slice(0, 36).concat(this.mine ? [this.mine] : []); const p0 = this.input.activePointer;
      list.forEach((w, i) => { const me = w === this.mine, pos = me ? { x: AX + 70, y: 560 } : this.tagPos(i, list.length); const sway = Math.sin(t * 1.5 + i) * .08;
        g.lineStyle(2, 0xdfe8ff, .7).lineBetween(pos.x, pos.y - 14, pos.x, pos.y); g.fillStyle(me ? 0xffe27a : 0xfff4dc, 1).fillRoundedRect(pos.x - 22 + sway * 40, pos.y, 44, 30, 5); g.fillStyle(0xe8303a, 1).fillCircle(pos.x + sway * 40, pos.y + 5, 3);
        if (Math.abs(p0.x - pos.x) < 26 && p0.y > pos.y - 8 && p0.y < pos.y + 36) hov = w; }); }
    if (this.phase === 'star' || showTags) { if (this.phase === 'star') { this.starT += dt; const k2 = Math.min(1, this.starT / 1.2); this.star(g, AX, BY - (BY - AY + 10) * k2 - (1 - k2) * -40, 46 * (.6 + .4 * k2)); if (this.starT > 1.6) this.setPhase('wish'); } else { const r = 46 + Math.sin(t * 3) * 3; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + t * .3, l = r * (1.5 + .3 * Math.sin(t * 2 + i)); g.lineStyle(3, 0xffe27a, .35).lineBetween(AX + Math.cos(an) * r * .9, AY - 10 + Math.sin(an) * r * .9, AX + Math.cos(an) * l, AY - 10 + Math.sin(an) * l); } this.star(g, AX, AY - 10, r); } }
    if (hov) { const w: Wish = hov; this.tip.setText((w.name || '匿名同学') + '：\n' + w.wish).setVisible(true); const p0 = this.input.activePointer; this.tip.setPosition(Math.min(p0.x + 24, W - this.tip.width - 20), Math.max(150, p0.y - this.tip.height - 16)); } else this.tip.setVisible(false);
    if (this.phase === 'decorate') {
      if (!typing) { [k.ONE, k.TWO, k.THREE, k.FOUR, k.FIVE, k.SIX].forEach((q: any, i: number) => { if (JD(q)) this.orn = i; }); const sp = 420 * dt; if (k.LEFT.isDown || k.A.isDown) this.cur.x -= sp; if (k.RIGHT.isDown || k.D.isDown) this.cur.x += sp; if (k.UP.isDown || k.W.isDown) this.cur.y -= sp; if (k.DOWN.isDown || k.S.isDown) this.cur.y += sp;
        this.cur.x = Phaser.Math.Clamp(this.cur.x, AX - BW, AX + BW); this.cur.y = Phaser.Math.Clamp(this.cur.y, AY, BY);
        if (JD(k.Z) && this.placed.length) this.placed.pop();
        if (JD(k.J) && this.inside(this.cur.x, this.cur.y)) this.place(this.cur.x, this.cur.y);
        if (JD(k.SPACE) && this.placed.length >= 3) this.putStar(); }
      g.lineStyle(3, this.inside(this.cur.x, this.cur.y) ? 0xffd47a : 0x8a8aa8, 1).strokeCircle(this.cur.x, this.cur.y, 20); this.ornament(g, this.orn, this.cur.x, this.cur.y, t, .8);
      // palette
      for (let i = 0; i < 6; i++) { const x = W / 2 - 3 * 190 + i * 190 + 95, on = i === this.orn; g.fillStyle(on ? 0x2e3e74 : 0x1a2450, 1).fillRoundedRect(x - 85, 960, 170, 100, 16); g.lineStyle(on ? 4 : 2, on ? 0xffd47a : 0x4a5a9a, 1).strokeRoundedRect(x - 85, 960, 170, 100, 16); this.ornament(g, i, x, 996, t); P(x, 1040, (i + 1) + ' ' + ORN[i].n, 20, on ? '#ffe7b0' : '#c8d4f0'); }
      const ready = this.placed.length >= 3; g.fillStyle(ready ? 0xe8a83a : 0x2a3050, 1).fillRoundedRect(1580, 960, 300, 100, 16); P(1730, 1010, ready ? '放上星星 · 空格' : '再挂 ' + (3 - this.placed.length) + ' 个', 26, ready ? '#1a1020' : '#8a94b8');
      P(260, 1010, '已挂 ' + this.placed.length + ' 个', 24, '#c8d4f0');
    }
    if (this.phase === 'decorate' || this.phase === 'star' || this.phase === 'wish') P(330, 220, '代码 ' + 'ABC'[this.pick] + ' · ' + CODES[this.pick].n, 26, '#ffe7b0');
    if (this.phase === 'grow') { const lines = CODES[this.pick].code.split('\n'); const li = Math.floor(this.growT * lines.length * 2) % lines.length; P(330, 300, '>>> 运行 ' + CODES[this.pick].n, 26, '#8affb0'); P(330, 350, lines[li].trim(), 24, '#dfe8ff'); }
    if (this.phase === 'show') { const c = [0, 0, 0]; for (const w of this.wishes.concat(this.mine ? [this.mine] : [])) if (w.tree != null) c[(w.tree | 0) % 3]++; if (c[0] + c[1] + c[2] > 1) P(330, 980, `大家选的树：分形 ${c[0]} · 松树 ${c[1]} · 螺旋 ${c[2]}`, 22, '#c8d4f0'); if (!typing && JD(k.SPACE) && this.story) this.finish(); }
  }
}
