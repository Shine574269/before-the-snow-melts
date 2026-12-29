// 邀请函 · at the very end Dream hands you an envelope: an invitation to travel the world together after graduation.
// The route starts from your home pin and visits classmates' homes from the homesick wall.
import Phaser from 'phaser';
import { makeLand } from './HomeMap';
import { CITIES } from '../cities';
import { EASY, quick } from '../core';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, TOPLAT = 84, BOTLAT = -58;
const INK = { fontFamily: '"Wenkai","Kuaile",serif', color: '#4a3420' };
type Stop = { n: string; why: string; lat: number; lon: number };

export class Invite extends Phaser.Scene {
  constructor() { super('Invite'); }
  from = ''; phase: 'env' | 'open' | 'read' | 'done' = 'env'; t0 = 0; stops: Stop[] = []; g!: Phaser.GameObjects.Graphics; paper!: Phaser.GameObjects.Container; map!: Phaser.GameObjects.Image; texts: Phaser.GameObjects.Text[] = []; hint!: Phaser.GameObjects.Text; stamp!: Phaser.GameObjects.Container; keys: any; plane = 0; finished = false; MX = 0; MY = 0; MW = 760; MH = 300;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true; makeLand(this); this.phase = 'env'; this.texts = []; this.finished = false;
    this.add.rectangle(0, 0, W, H, 0x0b1430, .92).setOrigin(0); this.g = this.add.graphics();
    this.keys = this.input.keyboard!.addKeys('J,SPACE,ENTER,E', false);
    this.hint = this.add.text(W / 2, 1010, 'Dream 递过来一个信封 · 按空格 / 点击 打开', { fontFamily: '"Kuaile",sans-serif', fontSize: '30px', color: '#ffe7b0', stroke: '#0a1430', strokeThickness: 5 }).setOrigin(.5).setDepth(20);
    this.input.on('pointerdown', () => this.next()); BT().touchKeys && BT().touchKeys({ joy: false, esc: null });
    bt.keyLegend && bt.keyLegend('<b>空格</b> / 点击 继续');
    this.buildStops();
  }
  buildStops() { // no fixed list of places: from Manchester to your home, then a loop round the world that trails off
    const bt = BT(), mine = bt.homes && bt.homes.mine(); const S: Stop[] = [];
    if (mine && (mine.lat || mine.lon)) S.push({ n: mine.city || '你家', why: '', lat: mine.lat, lon: mine.lon });
    const base = S.length ? S[0].lon : 60; for (let i = 1; i <= 5; i++) S.push({ n: '', why: '', lat: 20 + Math.sin(i * 1.3) * 35, lon: ((base + i * 62 + 180) % 360) - 180 });
    this.stops = S; }
  next() { const bt = BT();
    if (this.phase === 'env') { this.phase = 'open'; this.t0 = this.time.now; bt.AU.sfx('blip', .6); this.hint.setText(''); this.time.delayedCall(1300, () => this.showLetter()); }
    else if (this.phase === 'read') this.accept();
    else if (this.phase === 'done') this.finish(); }
  showLetter() {
    const bt = BT(); this.phase = 'read'; const name = EASY ? '今晚的队友' : (bt.homes && bt.homes.name()) || '队友';
    const c = this.add.container(W / 2, H / 2 + 30).setDepth(10).setScale(.3).setAlpha(0); this.paper = c;
    const pg = this.add.graphics(); pg.fillStyle(0x000000, .25).fillRoundedRect(-700 + 12, -470 + 16, 1400, 900, 18); pg.fillStyle(0xf6ead0, 1).fillRoundedRect(-700, -470, 1400, 900, 18); pg.lineStyle(3, 0xc8a06a, 1).strokeRoundedRect(-680, -450, 1360, 860, 12); pg.lineStyle(1, 0xc8a06a, .7).strokeRoundedRect(-670, -440, 1340, 840, 10); c.add(pg);
    const T = (x: number, y: number, s: string, size: number, extra: any = {}) => { const t = this.add.text(x, y, s, { ...INK, fontSize: size + 'px', ...extra }); const mx = x === 200 ? 450 : x === -620 ? 790 : 0; if (mx && t.width > mx) t.setScale(mx / t.width); /* the English lines are longer: keep them on the paper */ c.add(t); return t; };
    T(0, -420, '邀 请 函', 54, { color: '#8a3a2a' }).setOrigin(.5, 0);
    T(-620, -330, '致 ' + name + '：', 30);
    T(-620, -280, '今晚我们从 Oxford Road 一路跑到了钟楼，\n可是世界比曼彻斯特大得多。\n从今往后，和我一起去环游世界吧。', 28, { lineSpacing: 12 });
    // the route, on a little world map
    this.MX = -620; this.MY = -110; const mp = this.add.image(this.MX, this.MY, 'worldLand').setOrigin(0).setDisplaySize(this.MW, this.MH).setAlpha(.85); c.add(mp); this.map = mp;
    const frame = this.add.graphics(); frame.lineStyle(3, 0x8a6a40, 1).strokeRect(this.MX, this.MY, this.MW, this.MH); c.add(frame);
    const route = this.add.graphics(); c.add(route); (this as any).route = route;
    T(200, -300, '目的地：', 30, { color: '#6a2a1a' }); const dl = this.add.graphics(); dl.lineStyle(2, 0xc8a06a, 1); for (let i = 0; i < 3; i++) dl.lineBetween(200, -220 + i * 52, 620, -220 + i * 52); c.add(dl);
    T(200, -90, '（空着。世界上的地方太多了，\n一张纸写不下。）\n\n想去哪儿，到时候再说——\n反正有的是时间。', 24, { color: '#7a6040', lineSpacing: 14 });
    T(620, 230, '—— Dream\n圣诞节清晨 · Piccadilly', 28, { align: 'right', lineSpacing: 8 }).setOrigin(1, 0);
    T(-620, 230, '附：机票还没买，路线也没定。\n但你答应了，就不许反悔。', 22, { color: '#7a6040', lineSpacing: 8 });
    this.tweens.add({ targets: c, scale: 1, alpha: 1, y: H / 2, duration: 700, ease: 'Back.Out' });
    this.hint.setText('按空格 / 点击 接受邀请');
    bt.keyLegend && bt.keyLegend('<b>空格</b> / 点击 接受邀请');
  }
  accept() {
    const bt = BT(); this.phase = 'done'; bt.AU.sfx('block'); bt.AU.sfx('perfect', .7);
    const st = this.add.container(470, 120).setDepth(11); const sg = this.add.graphics(); sg.lineStyle(8, 0xd0302a, .9).strokeCircle(0, 0, 110); sg.lineStyle(3, 0xd0302a, .9).strokeCircle(0, 0, 92); st.add(sg);
    st.add(this.add.text(0, -16, '已接受', { fontFamily: '"Kuaile",sans-serif', fontSize: '50px', color: '#d0302a' }).setOrigin(.5)); st.add(this.add.text(0, 40, 'ACCEPTED', { fontFamily: '"Fredoka",sans-serif', fontSize: '26px', color: '#d0302a' }).setOrigin(.5));
    st.setRotation(-.25).setScale(2.4).setAlpha(0); this.paper.add(st); this.tweens.add({ targets: st, scale: 1, alpha: .92, duration: 260, ease: 'Quad.In', onComplete: () => this.cameras.main.shake(120, .004) });
    bt.addMem && bt.addMem('trip'); bt.G.trip = 1; bt.save && bt.save();
    this.hint.setText('按空格 / 点击 继续'); bt.keyLegend && bt.keyLegend('<b>空格</b> / 点击 继续');
  }
  finish() { if (this.finished) return; this.finished = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (quick()) { BT().guest.done(); return; } if (this.from) { this.game.events.emit('overlay-done', { stops: this.stops.map(s => s.n) }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const dt = Math.min(dms / 1000, .05), k = this.keys, JD = Phaser.Input.Keyboard.JustDown, t = this.time.now / 1000;
    if (JD(k.SPACE)) this.next();
    const g = this.g; g.clear();
    if (this.phase === 'env' || this.phase === 'open') { // the envelope
      const op = this.phase === 'open' ? Math.min(1, (this.time.now - this.t0) / 900) : 0, bob = this.phase === 'env' ? Math.sin(t * 2) * 8 : 0, x = W / 2, y = H / 2 + bob;
      g.fillStyle(0x000000, .3).fillRoundedRect(x - 330 + 14, y - 200 + 18, 660, 420, 14);
      g.fillStyle(0xe8d2a6, 1).fillRoundedRect(x - 330, y - 200, 660, 420, 14);
      if (op > 0) { g.fillStyle(0xf6ead0, 1).fillRect(x - 280, y - 180 - op * 160, 560, 300); }
      g.fillStyle(0xdcc292, 1).fillTriangle(x - 330, y + 220, x + 330, y + 220, x, y + 10); g.fillStyle(0xd2b682, 1).fillTriangle(x - 330, y - 200, x - 330, y + 220, x - 40, y + 20).fillTriangle(x + 330, y - 200, x + 330, y + 220, x + 40, y + 20);
      const fy = y - 200 + (1 - op * 2) * 230; g.fillStyle(0xe2c896, 1).fillTriangle(x - 330, y - 200, x + 330, y - 200, x, op < .5 ? fy : y - 200 - (op - .5) * 2 * 230);
      if (op < .5) { g.fillStyle(0xb02a22, 1).fillCircle(x, y + 30 - op * 60, 40); g.fillStyle(0xd8403a, 1).fillCircle(x - 6, y + 24 - op * 60, 28); }
    }
    if ((this.phase === 'read' || this.phase === 'done') && this.paper) { // draw the route in letter coordinates, with a little plane on it
      const r: Phaser.GameObjects.Graphics = (this as any).route; r.clear(); const P = (s: { lat: number; lon: number }) => [this.MX + (s.lon + 180) / 360 * this.MW, this.MY + (TOPLAT - s.lat) / (TOPLAT - BOTLAT) * this.MH];
      const bt = BT(), all = ((bt.homes && bt.homes.list && bt.homes.list()) || []) as any[]; for (const h of all) if (h && (h.lat || h.lon)) { const [hx, hy] = P(h); r.fillStyle(0xd08a3a, .8).fillCircle(hx, hy, 4); }
      const pts = [{ lat: 53.48, lon: -2.24 }, ...this.stops].map(P); this.plane = (this.plane + dt * .35) % (pts.length - 1);
      for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * .25;
        for (let k2 = 0; k2 < 24; k2 += 2) { const a = k2 / 24, b = (k2 + 1) / 24, q = (u: number) => [(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2]; const [ax, ay] = q(a), [bx, by] = q(b); r.lineStyle(3, 0xc0402a, Math.max(.12, .9 - Math.max(0, i - 1) * .18)).lineBetween(ax, ay, bx, by); }
        if (Math.floor(this.plane) === i) { const u = this.plane - i, px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2; r.fillStyle(0x2a3a6a, 1).fillTriangle(px + 10, py, px - 8, py - 7, px - 8, py + 7); } }
      pts.forEach(([x, y], i) => { if (i > 1 || (i === 1 && !this.stops[0].n)) return; r.fillStyle(i === 0 ? 0x2a5aa8 : 0xd0302a, 1).fillCircle(x, y, 7); r.fillStyle(0xffffff, 1).fillCircle(x, y, 2.5); });
    }
  }
}
