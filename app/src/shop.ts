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
    this.c.add(s.add.rectangle(960, 540, 1100, 760, 0x2a1a24, .96).setStrokeStyle(6, 0xffd47a, .8));
    const f = (sz: number, c = '#ffe7b0') => ({ fontFamily: '"Noto Sans SC",sans-serif', fontSize: sz + 'px', color: c });
    this.c.add(s.add.text(960, 200, title, { ...f(48), fontFamily: '"Noto Serif SC",serif' }).setOrigin(.5));
    this.c.add(s.add.text(960, 260, greet, f(26, '#c8b8a8')).setOrigin(.5));
    const gap = goods.length > 6 ? 58 : 70; goods.forEach((g, i) => { const t = s.add.text(480, 320 + i * gap, '', f(goods.length > 6 ? 29 : 32, '#ffffff')); t.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.sel === i) this.tapBuy = true; this.sel = i; this.paint(); }); this.rows.push(t); this.c.add(t); });
    this.info = s.add.text(960, 840, '', { ...f(26, '#e8d8c8'), align: 'center', wordWrap: { width: 980 } }).setOrigin(.5); this.c.add(this.info);
    this.c.add(s.add.text(960, 890, '↑↓ 选择 · J 购买 · E 离开 · 手机：点一下选中，再点一下购买', f(24, '#a89888')).setOrigin(.5));
    const leave = s.add.text(1460, 200, '✕ 离开', f(30, '#ffd47a')).setOrigin(.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.tapOut = true; }); this.c.add(leave);
    this.paint();
  }
  tapBuy = false; tapOut = false;
  ed(a: string) { const v = !!BT().held(a); const w = !!this.prev[a]; this.prev[a] = v; return v && !w; }
  owned(g: Good) { return g.once !== false && BT().hasItem(g.k); }
  paint() {
    const bt = BT(); this.goods.forEach((g, i) => { const it = bt.ITEMS[g.k]; const lock = g.need && !bt.hasItem(g.need); this.rows[i].setText((i === this.sel ? '▶ ' : '   ') + it.n + '    ' + (this.owned(g) ? '已拥有' : lock ? '需要先拥有「' + bt.ITEMS[g.need!].n + '」' : g.price + ' 金币')).setColor(i === this.sel ? '#ffe7b0' : this.owned(g) || lock ? '#7a6a6a' : '#ffffff'); });
    const g = this.goods[this.sel], it = bt.ITEMS[g.k]; this.info.setText(it.kind + ' · ' + it.d + '\n你有 ' + (bt.G.coins || 0) + ' 枚金币');
  }
  update() {
    const k = (this.s as any).keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT();
    const up = JD(k.UP) || JD(k.W) || this.ed('up'), dn = JD(k.DOWN) || JD(k.S) || this.ed('down'), buy = JD(k.J) || JD(k.SPACE) || this.ed('shoot') || this.tapBuy, out = JD(k.E) || this.ed('act') || this.tapOut; this.tapBuy = false; this.tapOut = false;
    if (up) { this.sel = (this.sel + this.goods.length - 1) % this.goods.length; bt.AU.sfx('uiHover'); } if (dn) { this.sel = (this.sel + 1) % this.goods.length; bt.AU.sfx('uiHover'); }
    if (buy) { const g = this.goods[this.sel]; if (this.owned(g)) bt.AU.sfx('uiErr'); else if (g.need && !bt.hasItem(g.need)) bt.AU.sfx('uiErr'); else if ((bt.G.coins || 0) < g.price) { bt.AU.sfx('uiErr'); this.info.setText('金币不够……套圈、射击、找蜜蜂、帮路人都能赚到金币。'); return; } else { bt.coins(-g.price); bt.giveItem(g.k); bt.AU.sfx('uiOk'); if (bt.setDone('manc')) bt.addAch('setmanc'); } }
    if (up || dn || buy) this.paint();
    if (out) { BT().AU.sfx('doorClose'); this.c.destroy(); this.done(); }
  }
}
