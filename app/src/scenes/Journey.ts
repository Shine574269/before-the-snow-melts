// Between chapters: the map of the night. Grade of the last chapter, the clock against Dream's 04:36 train,
// warmth / battery / bond, and one detour to choose. The choice and the state carry into the next chapter.
import Phaser from 'phaser';
import { makeTownTextures, autoWalk } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const FONT = '"Fredoka","Kuaile",sans-serif', STORY = '"Wenkai",serif';
// node positions projected from the 3D map (tools/maprun.py → mapmarks.json)
const P: Record<number, [number, number]> = { 1: [282, 825], 2: [508, 654], 3: [226, 388], 4: [960, 616], 5: [1327, 255], 6: [1609, 483], 7: [870, 473], 8: [1028, 340], 9: [1638, 787] };
const HX = 1372;
const GCOL: Record<string, number> = { S: 0xffd24a, A: 0x8affc0, B: 0x8ad0ff, C: 0xffa08a };

export class Journey extends Phaser.Scene {
  constructor() { super('Journey'); }
  tok = 0; n = 1; hud!: Phaser.GameObjects.Graphics; route!: Phaser.GameObjects.Graphics; txt: Record<string, Phaser.GameObjects.Text> = {}; party: any = { x: 0, y: 0 }; me!: Phaser.GameObjects.Image; yao!: Phaser.GameObjects.Image;
  shown = { t: 0, warm: 80, bat: 70, bond: 0, coins: 0 }; pick = -1; cards: any[] = []; keys: any; prev: Record<string, boolean> = {}; resolve: ((k: string) => void) | null = null; pulse = 0;

  preload() { const K = (window as any).K_CG || {}; if (K.mapNight && !this.textures.exists('mapNight')) this.load.image('mapNight', K.mapNight); }
  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: '确定', shoot: null, dash: null, act: '确定', throw: null, finisher: null, tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>←→</b> 选择 · <b>E</b>/<b>空格</b> 确定'); this.tok = bt.tok(); makeTownTextures(this); this.cards = []; this.pick = -1; this.resolve = null; this.txt = {};
    this.n = bt.jr.next() || 1; const J = bt.jr.state();
    this.shown = { t: J.t, warm: J.warm, bat: J.bat, bond: bt.G.bond || 0, coins: bt.G.coins || 0 };
    if (J.last && this.n > 1) { const l = J.last; this.shown.t = J.t - l.dt; this.shown.warm = Math.min(100, J.warm + l.cold); this.shown.bat = Math.min(100, J.bat + l.bat); this.shown.coins = (bt.G.coins || 0) - l.coins; }
    if (this.textures.exists('mapNight')) this.add.image(0, 0, 'mapNight').setOrigin(0).setDisplaySize(W, H); else this.add.rectangle(0, 0, W, H, 0x0a1230).setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x060a20, .4).setOrigin(0);
    this.route = this.add.graphics().setDepth(5); this.hud = this.add.graphics().setDepth(50);
    const from = P[Math.max(1, this.n - 1)]; this.party = { x: from[0], y: from[1], fx: 1, fy: 0 };
    const g = (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe');
    this.me = this.add.image(from[0] - 20, from[1], g).setOrigin(.5, .92).setScale(.62).setDepth(30); this.yao = this.add.image(from[0] + 22, from[1], 'tDream').setOrigin(.5, .92).setScale(.62).setDepth(30);
    for (let k = 1; k <= 9; k++) { const [x, y] = P[k], nd = bt.jr.NODES[k]; const side = k === 5; /* node 5 sits right next to the HUD panel: put its name on the left */ this.txt['n' + k] = this.add.text(side ? x - 30 : x, side ? y : y + 28, nd[0], { fontFamily: FONT, fontSize: '22px', color: '#ffffff', stroke: '#0a1230', strokeThickness: 6 }).setOrigin(side ? 1 : .5, side ? .5 : 0).setDepth(20); }
    const st = (size: number, color = '#eef3ff', fam = FONT) => ({ fontFamily: fam, fontSize: size + 'px', color });
    this.txt.clock = this.add.text(HX - 2, 50, '', st(78, '#ffffff')).setDepth(51);
    this.txt.goal = this.add.text(HX, 146, '', st(24, '#b8c6e8')).setDepth(51);
    this.txt.left = this.add.text(HX, 184, '', st(24, '#ffe7b0')).setDepth(51);
    ['体温', '电量', '默契'].forEach((s, i) => this.txt['l' + i] = this.add.text(HX, 244 + i * 50, s, st(24)).setDepth(51));
    this.txt.coins = this.add.text(HX, 396, '', st(24, '#ffd86a')).setDepth(51);
    this.txt.fc = this.add.text(HX, 432, '', st(22, '#8affc0')).setDepth(51);
    this.keys = this.input.keyboard!.addKeys('LEFT,RIGHT,A,D,E,J,SPACE,ENTER', false);
    bt.AU.play('journey', 1.5); bt.AU.wind(.03);
    // if anything in the map goes wrong, never leave the player on a black screen: go straight on to the chapter
    this.run().catch((e: any) => { console.error('journey', e); try { bt.fade(0, .3); bt.jr.go(this.n); } catch (_) { } });
  }
  forecast(t: number) { const bt = BT(); let f = t; for (let k = this.n; k <= 8; k++) f += bt.jr.CH[k].base + 6; return f; }
  wait(s: number) { return new Promise(r => this.time.delayedCall(s * 1000, r)); }
  async run() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok), J = bt.jr.state(), n = this.n;
    await bt.fade(0, .7); if (!ok()) return;
    if (n === 1) {
      await bt.say([`|${bt.jr.clock(0)}，Oxford Road 站。末班车的尾灯消失在雪里。`, '|这是今晚的地图。右下角是 Piccadilly——同学说，她要赶 04:36 去机场的夜车。', '|（每一章结束会打 S / A / B / C 的评价：打得越好，花的时间越少。）', '|（章与章之间可以绕路：吃点热的、给手机充电、帮帮路人……但都要花时间。）', '|（体温、电量和你们的默契会带进下一章。冻僵了生命会少，手机没电了手电照不远。）', '|（整局限时 2 小时，暂停时不计时；时间用完会直接进入结局。）', '|（完整通关能上排行榜：第 1 名 Dream 请吃一顿牛排，第 2–3 名请喝一杯饮料，所有通关的人都有一份圣诞祝福。标题页「排行榜」里能看到。）']); if (!ok()) return;
      return this.depart();
    }
    if (J.last) await this.gradeCard(J.last); if (!ok()) return;
    const offers: string[] = bt.jr.offers(n); const k = await this.choose(offers); if (!ok()) return;
    const d = bt.jr.D[k]; bt.jr.apply(k); bt.AU.sfx('uiOk');
    await bt.say(d.lines); if (!ok()) return;
    if (n === 9) { const t = bt.jr.state().t + 0; const on = t <= bt.jr.DEADLINE; if (on) bt.addAch('ontime'); if ((bt.jr.state().minWarm ?? 80) >= 30) bt.addAch('warmrun'); }
    this.depart();
  }
  async gradeCard(l: any) {
    const bt = BT(), G = bt.jr.GR[l.g]; const box = this.add.graphics().setDepth(80); const x = 960, y = 470;
    box.fillStyle(0x050a1c, .55).fillRect(0, 0, W, H); box.fillStyle(0x0c1734, .97).fillRoundedRect(x - 460, y - 250, 920, 500, 26); box.lineStyle(4, GCOL[G], 1).strokeRoundedRect(x - 460, y - 250, 920, 500, 26);
    const T: Phaser.GameObjects.Text[] = [];
    T.push(this.add.text(x, y - 215, `第 ${l.n} 章 · ${bt.jr.NODES[l.n][1]}`, { fontFamily: STORY, fontSize: '36px', color: '#ffe7b0' }).setOrigin(.5, 0));
    const big = this.add.text(x - 230, y + 20, G, { fontFamily: FONT, fontSize: '220px', color: '#' + GCOL[G].toString(16).padStart(6, '0'), fontStyle: 'bold' }).setOrigin(.5).setScale(2.2).setAlpha(0); T.push(big);
    // how the grade was worked out, line by line, then what it costs the night
    const parts: [string, number][] = l.parts || []; parts.forEach((p, i) => { T.push(this.add.text(x - 40, y - 150 + i * 40, p[0], { fontFamily: FONT, fontSize: '26px', color: '#c8d4f0' })); T.push(this.add.text(x + 390, y - 150 + i * 40, i === 0 ? String(p[1]) : (p[1] > 0 ? '+' : p[1] < 0 ? '−' : '±') + Math.abs(p[1]), { fontFamily: FONT, fontSize: '26px', color: p[1] > 0 && i ? '#8affb0' : p[1] < 0 ? '#ff9a8a' : '#c8d4f0' }).setOrigin(1, 0)); });
    { const yy = y - 150 + parts.length * 40 + 6; const ln = this.add.graphics().setDepth(81); ln.lineStyle(2, 0x5a6a9a, 1).lineBetween(x - 40, yy, x + 390, yy); T.push(this.add.text(x - 40, yy + 8, '总分 ' + (l.sc ?? '') + '（S ≥ 90 · A ≥ 76 · B ≥ 58）', { fontFamily: FONT, fontSize: '26px', color: '#ffe7b0' })); T.push(this.add.text(x - 40, yy + 52, `夜里过去 ${l.dt} 分钟 · 体温 ${l.cold > 0 ? '−' + l.cold : '+' + (-l.cold)} · 电量 −${l.bat} · 金币 +${l.coins}`, { fontFamily: FONT, fontSize: '22px', color: '#8a9ac8' })); (this as any).gradeLn = ln; }
    T.push(this.add.text(x, y + 215, '评价越高，夜里花的时间越少 · 按 E / 点击继续', { fontFamily: FONT, fontSize: '22px', color: '#8a9ac8' }).setOrigin(.5));
    T.forEach(t => t.setDepth(81)); bt.AU.sfx(l.g >= 2 ? 'perfect' : 'uiOpen');
    this.tweens.add({ targets: big, scale: 1, alpha: 1, duration: 420, ease: 'Back.Out' });
    this.tweens.add({ targets: this.shown, t: bt.jr.state().t, warm: bt.jr.state().warm, bat: bt.jr.state().bat, coins: bt.G.coins || 0, duration: 1400, delay: 400 });
    await this.waitPress(8); box.destroy(); T.forEach(t => t.destroy()); (this as any).gradeLn?.destroy();
  }
  waitPress(max: number) { return new Promise<void>(res => { let done = false; const fin = () => { if (done) return; done = true; this.input.off('pointerdown', fin); res(); }; this.time.delayedCall(700, () => { this.input.once('pointerdown', fin); this.pressCb = fin; }); this.time.delayedCall(max * 1000, fin); }); }
  pressCb: (() => void) | null = null;
  choose(offers: string[]) {
    const bt = BT(); const T: any[] = []; const cw = 480, ch = 330, gap = 40, x0 = 960 - (offers.length * cw + (offers.length - 1) * gap) / 2, y0 = 700;
    T.push(this.add.text(960, y0 - 70, '下一段路，怎么走？', { fontFamily: STORY, fontSize: '40px', color: '#ffe7b0', stroke: '#0a1230', strokeThickness: 8 }).setOrigin(.5).setDepth(91));
    offers.forEach((k, i) => { const d = bt.jr.D[k]; const x = x0 + i * (cw + gap); const c: any = { k, x, y: y0, g: this.add.graphics().setDepth(90) }; c.zone = this.add.zone(x, y0, cw, ch).setOrigin(0).setInteractive({ useHandCursor: true }).setDepth(95);
      c.zone.on('pointerover', () => { this.pick = i; }); c.zone.on('pointerdown', () => { this.pick = i; this.confirm(); });
      if (this.textures.exists(d.ic)) T.push(this.add.image(x + 70, y0 + 72, d.ic).setDisplaySize(96, 96).setDepth(92));
      T.push(this.add.text(x + 130, y0 + 34, d.n, { fontFamily: FONT, fontSize: '30px', color: '#ffffff', wordWrap: { width: cw - 150, useAdvancedWrap: true } }).setDepth(92));
      T.push(this.add.text(x + 130, y0 + 112, d.p, { fontFamily: FONT, fontSize: '22px', color: '#9fb0d8' }).setDepth(92));
      const chips: [string, number][] = []; const t = d.t || 0; chips.push([t > 0 ? `时间 +${t} 分` : t < 0 ? `时间 −${-t} 分` : '时间 +0', t > 0 ? 0xffa08a : 0x8affc0]);
      if (d.warm) chips.push([`体温 ${d.warm > 0 ? '+' : '−'}${Math.abs(d.warm)}`, d.warm > 0 ? 0x8affc0 : 0xffa08a]); if (d.bat) chips.push([`电量 ${d.bat > 0 ? '+' : '−'}${Math.abs(d.bat)}`, d.bat > 0 ? 0x8affc0 : 0xffa08a]);
      if (d.coins) chips.push([`金币 ${d.coins > 0 ? '+' : '−'}${Math.abs(d.coins)}`, d.coins > 0 ? 0x8affc0 : 0xffd86a]); if (d.bond) chips.push([`默契 +${d.bond}`, 0xff9ac8]);
      chips.forEach(([s, col], j) => { const cx = x + 30 + (j % 2) * 215, cy = y0 + 170 + Math.floor(j / 2) * 52; c.g.fillStyle(col, .18).fillRoundedRect(cx, cy, 200, 40, 20); T.push(this.add.text(cx + 100, cy + 20, s, { fontFamily: FONT, fontSize: '22px', color: '#' + col.toString(16).padStart(6, '0') }).setOrigin(.5).setDepth(92)); });
      this.cards.push(c); });
    T.push(this.add.text(960, y0 + ch + 34, '← → 选择 · E / 点击 确定', { fontFamily: FONT, fontSize: '22px', color: '#8a9ac8', stroke: '#0a1230', strokeThickness: 6 }).setOrigin(.5).setDepth(91));
    this.pick = 0; bt.AU.sfx('uiOpen');
    return new Promise<string>(res => { this.resolve = (k: string) => { this.cards.forEach(c => { c.g.destroy(); c.zone.destroy(); }); this.cards = []; T.forEach(t => t.destroy()); this.resolve = null; res(k); }; });
  }
  confirm() { if (this.resolve && this.cards[this.pick]) this.resolve(this.cards[this.pick].k); }
  edge(a: string) { const v = !!BT().held(a), w = !!this.prev[a]; this.prev[a] = v; return v && !w; }
  async depart() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok), n = this.n, to = P[n], J = bt.jr.state();
    this.tweens.add({ targets: this.shown, t: J.t, warm: J.warm, bat: J.bat, bond: bt.G.bond || 0, coins: bt.G.coins || 0, duration: 900 });
    const from = { x: this.party.x, y: this.party.y }; const dist = Math.hypot(to[0] - from.x, to[1] - from.y);
    this.tweens.add({ targets: this.party, x: to[0], y: to[1], duration: Math.max(900, dist * 3.2), ease: 'Sine.InOut' }); this.walking = true;
    await this.wait(Math.max(.9, dist * .0032) + .2); if (!ok()) return; this.walking = false;
    const mods = bt.jr.mods(); const late = J.t > bt.jr.DEADLINE;
    const lines: string[] = [`|下一站：${bt.jr.NODES[n][0]} · 第 ${n} 章「${bt.jr.NODES[n][1]}」`];
    if (n === 9) lines.splice(0, 1, late ? `|${bt.jr.clock(J.t)}。你们冲进 Piccadilly 的时候，04:36 已经过去了。` : `|${bt.jr.clock(J.t)}。Piccadilly 的灯就在眼前——比 04:36 早了 ${bt.jr.DEADLINE - J.t} 分钟。`);
    else if (mods.tags.length) lines.push('|（' + mods.tags.join('；') + '）');
    await bt.say(lines); if (!ok()) return;
    await bt.fade(1, .6); if (!ok()) return; bt.jr.go(n);
  }
  walking = false;
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05), t = this.time.now / 1000; this.pulse += dt;
    // party
    const px = this.party.x, py = this.party.y; this.me.setPosition(px - 20, py).setDepth(30); this.yao.setPosition(px + 22, py);
    const mv = this.walking ? 1 : 0; autoWalk({ ...this.party, fx: mv, fy: 0 }, this.me, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'), t); autoWalk({ ...this.party, fx: mv, fy: 0 }, this.yao, 'tDream', t);
    // route
    const g = this.route; g.clear(); for (let k = 1; k < 9; k++) { const [a, b] = P[k], [c, d] = P[k + 1]; const done = k + 1 < this.n || (k + 1 === this.n && !this.walking && false); const segs = 22; for (let s = 0; s < segs; s += 2) { const u0 = s / segs, u1 = (s + 1) / segs; g.lineStyle(done ? 8 : 6, k + 1 < this.n ? 0xffd47a : k + 1 === this.n ? 0xffffff : 0x8a9ac8, k + 1 <= this.n ? .95 : .5); g.lineBetween(a + (c - a) * u0, b + (d - b) * u0, a + (c - a) * u1, b + (d - b) * u1); } }
    for (let k = 1; k <= 9; k++) { const [x, y] = P[k]; const past = k < this.n, cur = k === this.n; const r = cur ? 20 + Math.sin(this.pulse * 4) * 4 : 14; g.fillStyle(0x0a1230, .8).fillCircle(x, y, r + 6); g.fillStyle(past ? 0xffd47a : cur ? 0xffffff : 0x6a7ab0, 1).fillCircle(x, y, r); if (cur) { g.lineStyle(4, 0xffffff, .5).strokeCircle(x, y, r + 14 + Math.sin(this.pulse * 4) * 6); } const gr = (bt.jr.state().grades || {})[k]; if (gr != null && past) { const G = bt.jr.GR[gr]; g.fillStyle(GCOL[G], 1).fillCircle(x + 22, y - 22, 16); } }
    // hud
    const s = this.shown, h = this.hud; h.clear(); h.fillStyle(0x0a1230, .88).fillRoundedRect(HX - 32, 30, 540, 450, 22); h.lineStyle(3, 0xffd47a, .7).strokeRoundedRect(HX - 32, 30, 540, 450, 22);
    const left = bt.jr.DEADLINE - s.t; this.txt.clock.setText(bt.jr.clock(s.t)); this.txt.goal.setText('Dream 的机场夜车 · Piccadilly 04:36');
    this.txt.left.setText(left >= 0 ? `还剩 ${Math.floor(left / 60)} 小时 ${Math.round(left % 60)} 分` : `已经晚了 ${Math.round(-left)} 分钟`).setColor(left >= 30 ? '#ffe7b0' : left >= 0 ? '#ffb08a' : '#ff8a8a');
    h.fillStyle(0x1a2648, 1).fillRoundedRect(HX, 222, 476, 10, 5); h.fillStyle(left >= 30 ? 0xffd47a : 0xff8a6a, 1).fillRoundedRect(HX, 222, 476 * Phaser.Math.Clamp(s.t / bt.jr.DEADLINE, 0, 1), 10, 5);
    const bar = (i: number, v: number, col: number) => { const y = 252 + i * 50; h.fillStyle(0x1a2648, 1).fillRoundedRect(HX + 96, y, 380, 18, 9); h.fillStyle(col, 1).fillRoundedRect(HX + 96, y, Math.max(0, 380 * v / 100), 18, 9); };
    bar(0, s.warm, s.warm < 30 ? 0x8ad0ff : 0xff9a5a); bar(1, s.bat, s.bat < 25 ? 0xff6a6a : 0x6ae0a0); bar(2, Math.min(100, s.bond), 0xff8ac0);
    this.txt.coins.setText(`金币 ${Math.round(s.coins)}`);
    const fc = this.forecast(s.t); this.txt.fc.setText(this.n <= 8 ? `照这个速度，预计 ${bt.jr.clock(fc)} 到站` : '').setColor(fc <= bt.jr.DEADLINE ? '#8affc0' : '#ffb08a');
    // card input
    if (this.cards.length) { const k = this.keys; if (Phaser.Input.Keyboard.JustDown(k.LEFT) || Phaser.Input.Keyboard.JustDown(k.A) || this.edge('left')) { this.pick = (this.pick + this.cards.length - 1) % this.cards.length; bt.AU.sfx('uiHover'); }
      if (Phaser.Input.Keyboard.JustDown(k.RIGHT) || Phaser.Input.Keyboard.JustDown(k.D) || this.edge('right')) { this.pick = (this.pick + 1) % this.cards.length; bt.AU.sfx('uiHover'); }
      this.cards.forEach((c, i) => { const on = i === this.pick; c.g.clear(); c.g.fillStyle(on ? 0x1a2a5a : 0x0c1734, .96).fillRoundedRect(c.x, c.y, 480, 330, 22); c.g.lineStyle(on ? 5 : 2, on ? 0xffd47a : 0x5a6a9a, 1).strokeRoundedRect(c.x, c.y, 480, 330, 22); });
      if (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.J) || Phaser.Input.Keyboard.JustDown(k.SPACE) || this.edge('act') || this.edge('jump')) this.confirm(); }
    else if (this.pressCb) { const k = this.keys; if (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.SPACE) || this.edge('act') || this.edge('jump')) { const f = this.pressCb; this.pressCb = null; f(); } }
  }
}
