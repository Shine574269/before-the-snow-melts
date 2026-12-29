// A small shop overlay: ↑↓ choose, J buy, E leave. Goods are item keys from the shared ITEMS table.
import Phaser from 'phaser';
const BT = () => (window as any).BT;
export interface Good { k: string; price: number; once?: boolean; need?: string; }
export class Shop {
  s: Phaser.Scene; c: Phaser.GameObjects.Container; rows: Phaser.GameObjects.Text[] = []; info: Phaser.GameObjects.Text; sel = 0; goods: Good[]; done: () => void; prev: Record<string, boolean> = {};
  constructor(s: Phaser.Scene, title: string, greet: string, goods: Good[], done: () => void) { BT().AU.sfx('door');
    this.s = s; this.goods = goods; this.done = done; const bt = BT();
    this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(30000);
    this.c.add(s.add.rectangle(0, 0, 1920, 1080, 0x05070f, .72).setOrigin(0));
    // a parchment shop sign: cream panel with brown corners and a red ribbon title (Kenney UI Pack Adventure)
    const sk = s.textures.exists('uPanelCream') && s.textures.exists('uBanner');
    if (sk) this.c.add(s.add.nineslice(960, 545, 'uPanelCream', undefined, 1120, 780, 34, 34, 34, 34)); else this.c.add(s.add.rectangle(960, 540, 1100, 760, 0x2a1a24, .96).setStrokeStyle(6, 0xffd47a, .8));
    if (sk) this.c.add(s.add.image(960, 196, 'uBanner').setDisplaySize(620, 120));
    const f = (sz: number, c = sk ? '#4a2a10' : '#ffe7b0') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: sz + 'px', color: c });
    this.c.add(s.add.text(960, 188, title, { ...f(44, '#fff8ea'), fontFamily: '"Wenkai",serif', stroke: '#8a2a22', strokeThickness: 6 }).setOrigin(.5));
    { const gt = s.add.text(960, 270, greet, { ...f(26, sk ? '#8a5a2a' : '#c8b8a8'), align: 'center', wordWrap: { width: 780, useAdvancedWrap: true } }).setOrigin(.5); if (gt.height > 40) gt.setFontSize(22).setY(285); this.c.add(gt); } // a long line wraps clear of the leave button
    const gap = goods.length > 6 ? 58 : 70; goods.forEach((g, i) => { const t = s.add.text(480, 320 + i * gap, '', f(goods.length > 6 ? 29 : 32)); t.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.sel === i) this.tapBuy = true; this.sel = i; this.paint(); }); this.rows.push(t); this.c.add(t); });
    this.info = s.add.text(960, 840, '', { ...f(26, sk ? '#5a3a1a' : '#e8d8c8'), align: 'center', wordWrap: { width: 980 } }).setOrigin(.5); this.c.add(this.info);
    this.c.add(s.add.text(960, 892, '↑↓ 选择 · J 购买 · Esc 离开 · 手机：点一下选中，再点一下购买', f(22, sk ? '#9a7a5a' : '#a89888')).setOrigin(.5));
    const leave = s.add.text(1440, 290, '✕ 离开', f(30, sk ? '#a03a2a' : '#ffd47a')).setOrigin(.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.tapOut = true; }); this.c.add(leave);
    this.paint();
  }
  tapBuy = false; tapOut = false;
  ed(a: string) { const v = !!BT().held(a); const w = !!this.prev[a]; this.prev[a] = v; return v && !w; }
  owned(g: Good) { return g.once !== false && BT().hasItem(g.k); }
  paint() {
    const bt = BT(); this.goods.forEach((g, i) => { const it = bt.ITEMS[g.k]; const lock = g.need && !bt.hasItem(g.need); this.rows[i].setText((i === this.sel ? '▶ ' : '   ') + it.n + '    ' + (this.owned(g) ? '已拥有' : lock ? '需要先拥有「' + bt.ITEMS[g.need!].n + '」' : g.price + ' 金币')).setColor(i === this.sel ? '#c0402a' : this.owned(g) || lock ? '#a8988a' : '#4a2a10').setFontStyle(i === this.sel ? '700' : '400'); });
    const g = this.goods[this.sel], it = bt.ITEMS[g.k]; this.info.setText(it.kind + ' · ' + it.d + '\n你有 ' + (bt.G.coins || 0) + ' 枚金币');
  }
  update() {
    const k = (this.s as any).keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT();
    const up = JD(k.UP) || JD(k.W) || this.ed('up'), dn = JD(k.DOWN) || JD(k.S) || this.ed('down'), buy = JD(k.J) || this.ed('shoot') || this.tapBuy, out = (k.ESC || (k.ESC = (this.s as any).input.keyboard.addKey('ESC', false))) && JD(k.ESC) || this.ed('act') || this.tapOut; this.tapBuy = false; this.tapOut = false;
    if (up) { this.sel = (this.sel + this.goods.length - 1) % this.goods.length; bt.AU.sfx('uiHover'); } if (dn) { this.sel = (this.sel + 1) % this.goods.length; bt.AU.sfx('uiHover'); }
    if (buy) { const g = this.goods[this.sel]; if (this.owned(g)) bt.AU.sfx('uiErr'); else if (g.need && !bt.hasItem(g.need)) bt.AU.sfx('uiErr'); else if ((bt.G.coins || 0) < g.price) { bt.AU.sfx('uiErr'); this.info.setText('金币不够……捞小鸭、找蜜蜂、帮路人都能赚到金币。'); return; } else { bt.coins(-g.price); bt.giveItem(g.k); bt.AU.sfx('uiOk'); if (bt.setDone('manc')) bt.addAch('setmanc'); } }
    if (up || dn || buy) this.paint();
    if (out) { BT().AU.sfx('doorClose'); this.c.destroy(); this.done(); }
  }
}
