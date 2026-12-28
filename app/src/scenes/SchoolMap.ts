// 拼搏地图 · the ending's school map: every player's school is a red lantern on a night-ink world map,
// all the Chinese students scattered across the world, each one striving in their own city.
import Phaser from 'phaser';
import { makeLand } from './HomeMap';
import { placeSchool } from '../schools';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, MX = 0, MY = 150, PX = W / 360; // map: whole world, 1920 wide; latitude 84 → -58
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#1a0806', strokeThickness: 5, ...x });
const xy = (lat: number, lon: number) => ({ x: MX + (lon + 180) * PX, y: MY + (84 - lat) * PX });
type Spot = { label: string; n: number; me: boolean; x: number; y: number; ph: number };

export function schoolSpots() {
  const bt = BT(); const raw: string[] = []; let mineRaw = String(bt.G.school || '').trim() || '曼彻斯特大学 University of Manchester';
  try { const hs = (bt.homes && bt.homes.list && bt.homes.list()) || [], mine = bt.homes.mine && bt.homes.mine(); for (const r of hs) { if (mine && r.id === mine.id) continue; const s = String((r && r.school) || '').trim(); if (s) raw.push(s); } } catch (e) { /* none */ }
  raw.push('曼彻斯特大学 University of Manchester'); // Dream
  raw.push(mineRaw);
  const by = new Map<string, Spot & { key: string }>(), lost = new Map<string, number>(); const mp = placeSchool(mineRaw);
  for (const s of raw) { const p = placeSchool(s); if (!p) { const k = s.replace(/\s+[A-Za-z].*$/, '') || s; lost.set(k, (lost.get(k) || 0) + 1); continue; }
    const o = by.get(p.key) || { key: p.key, label: p.label, n: 0, me: false, ...xy(p.lat, p.lon), ph: Math.random() * 6 }; o.n++; if (mp && mp.key === p.key) o.me = true; by.set(p.key, o); }
  return { spots: [...by.values()], lost: [...lost.entries()].sort((a, b) => b[1] - a[1]), people: raw.length };
}

export class SchoolMap extends Phaser.Scene {
  constructor() { super('SchoolMap'); }
  from = ''; t0 = 0; T = 0; g!: Phaser.GameObjects.Graphics; spots: Spot[] = []; ready = false; done = false; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true;
    makeLand(this, 'worldInk', { sea: '#140b10', grid: 'rgba(216,160,80,.08)', land: '#3b2622', line: '#c8904e' });
    this.add.rectangle(0, 0, W, H, 0x140b10).setOrigin(0);
    // the world map in night ink with a warm tint, faint
    const img = this.add.image(MX, MY, 'worldInk').setOrigin(0).setDisplaySize(360 * PX, (84 + 58) * PX).setAlpha(.95);
    void img;
    const sky = this.add.graphics(); for (let i = 0; i < 140; i++) sky.fillStyle(0xffe7c0, .1 + Math.random() * .35).fillCircle(Math.random() * W, Math.random() * H, Math.random() * 1.4 + .3);
    this.g = this.add.graphics();
    this.add.text(W / 2, 34, '散落世界各地 · 一起拼搏', F(54, '#ffd47a')).setOrigin(.5, 0);
    this.add.text(W / 2, 104, '每一盏灯笼，是一位在那所学校拼搏的中国留学生', F(26, '#f3d9c0', { strokeThickness: 0 })).setOrigin(.5, 0);
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['继续', 'Space'] }); bt.keyLegend && bt.keyLegend('<b>空格</b> 继续'); this.keys = this.input.keyboard!.addKeys('SPACE', false);
    this.prep().then(() => this.build(), () => this.build());
  }
  // make sure everyone's latest schools are here and ours is on the shared list (no names on the map); never waits more than 4 s
  async prep() {
    const bt = BT(); if (!bt.homes) return; const tm = new Promise(r => setTimeout(r, 4000));
    const job = (async () => { try { await bt.homes.load(); } catch (e) { } const m = bt.homes.mine && bt.homes.mine(); const want = String(bt.G.school || '').trim() || '曼彻斯特大学 University of Manchester';
      if (bt.homes.mode() !== 'local' && (!m || m.school !== want)) { try { await bt.homes.save({}); } catch (e) { } } })();
    await Promise.race([job, tm]);
  }
  build() {
    if (!this.sys || !this.sys.isActive()) return; this.t0 = performance.now();
    const { spots, lost, people } = schoolSpots(); this.spots = spots;
    // labels: biggest schools first, each placed beside its lantern where it overlaps nothing already placed
    const placed: Phaser.Geom.Rectangle[] = [new Phaser.Geom.Rectangle(W / 2 - 600, 20, 1200, 130), new Phaser.Geom.Rectangle(24, 754, 452, 320)];
    const order = [...spots].sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || b.n - a.n);
    order.forEach((s, i) => {
      const txt = s.label + (s.n > 1 ? ' · ' + s.n + ' 位同胞' : '') + (s.me ? '（你）' : '');
      const t = this.add.text(0, 0, txt, F(s.me ? 24 : 20, s.me ? '#ffd47a' : '#ffe9d6', { strokeThickness: 4 })).setAlpha(0);
      const cand = [[18, -14, 0, .5], [-18, -14, 1, .5], [0, -46, .5, 1], [0, 22, .5, 0], [18, 14, 0, .5], [-18, 14, 1, .5]];
      let ok = false; for (const [dx, dy, ox, oy] of cand) { t.setOrigin(ox, oy).setPosition(s.x + dx, s.y + dy); const b = t.getBounds(); const r = new Phaser.Geom.Rectangle(b.x - 8, b.y - 3, b.width + 16, b.height + 6);
        if (r.x < 6 || r.right > W - 6 || r.y < 6 || r.bottom > H - 6) continue; if (placed.some(p => Phaser.Geom.Intersects.RectangleToRectangle(p, r))) continue; placed.push(r); ok = true; break; }
      if (!ok) t.destroy(); else this.tweens.add({ targets: t, alpha: 1, delay: 700 + i * 120, duration: 500 });
    });
    // a ranking on the right, so crowded places (a lot of the UK) still show their numbers
    const top = order.slice(0, 8); let y = 780; const panelH = 40 + top.length * 30 + (lost.length ? 34 : 0);
    const pb = this.add.graphics(); pb.fillStyle(0x1a0806, .72).fillRoundedRect(30, y - 20, 440, panelH, 16); pb.lineStyle(2, 0xd8a050, .6).strokeRoundedRect(30, y - 20, 440, panelH, 16);
    this.add.text(50, y - 8, `一共 ${people} 位 · ${spots.length} 所学校`, F(22, '#ffd47a', { strokeThickness: 0 }));
    top.forEach((s, i) => { const t = this.add.text(50, y + 26 + i * 30, `${i + 1}. ${s.label}`, F(19, s.me ? '#ffd47a' : '#f3e3d0', { strokeThickness: 0 })); if (t.width > 330) t.setFontSize(Math.max(13, Math.floor(19 * 330 / t.width))); this.add.text(450, y + 26 + i * 30, `${s.n}`, F(19, '#ffd47a', { strokeThickness: 0 })).setOrigin(1, 0); });
    if (lost.length) { const t = this.add.text(50, y + 30 + top.length * 30, '还有：' + lost.map(l => l[0]).slice(0, 4).join('、') + (lost.length > 4 ? ' 等' : ''), F(16, '#d8c0a8', { strokeThickness: 0 })); if (t.width > 410) t.setFontSize(Math.max(11, Math.floor(16 * 410 / t.width))); }
    this.time.delayedCall(900 + Math.min(order.length, 12) * 120, () => this.talk(people));
  }
  async talk(people: number) {
    const bt = BT();
    await this.lines(people <= 2 ? ['yao|现在地图上只有我们俩的灯笼。', 'yao|等更多人来，这张地图会慢慢亮起来——在世界各地拼的人，其实比想象的多。']
      : ['yao|你看，这些灯笼都是跟我们一样、离家很远的人。', 'yao|在不同的城市、不同的学校，大家都在拼。', 'yao|赶不完的作业，凌晨还亮着的台灯，视频里那句「我挺好的」。', 'yao|可是抬头一看，原来有这么多人跟我们一起亮着。', 'yao|散落在世界各地的中国留学生——我们都不是一个人在拼。']);
    this.ready = true; this.add.text(W / 2, H - 40, '空格 / 点击 继续', F(24, '#f3d9c0', { strokeThickness: 0 })).setOrigin(.5);
    this.input.once('pointerdown', () => this.finish());
  }
  // Dream speaks in the small bubble at the bottom, one line at a time, so nothing on the map is covered
  async lines(L: string[]) { const bt = BT(); for (const l of L) { if (!this.sys || !this.sys.isActive()) return; const t = l.replace(/^yao\|/, ''); bt.bark(t, 'yao', Math.max(2.6, t.length * .16)); await new Promise(r => this.time.delayedCall(Math.max(2600, t.length * 160), r)); } }
  update() {
    if (!this.t0) return; const T = this.T = (performance.now() - this.t0) / 1000, g = this.g; g.clear();
    const on = Math.min(this.spots.length, Math.floor(Math.max(0, T - .3) * 14));
    for (let i = 0; i < on; i++) { const s = this.spots[i], k = Math.min(1, (T - .3 - i / 14) * 2), bob = Math.sin(T * 1.6 + s.ph) * 3, sz = (s.me ? 1.35 : 1) * (1 + Math.min(1.2, Math.log2(s.n) * .35)), x = s.x, y = s.y - 8 * k + bob, fl = .8 + .2 * Math.sin(T * 7 + s.ph * 3);
      g.fillStyle(0xff8a3a, .14 * fl * k).fillCircle(x, y, 26 * sz); g.fillStyle(0xffb060, .22 * fl * k).fillCircle(x, y, 15 * sz);
      g.lineStyle(1.5, 0xffd47a, .5 * k).lineBetween(x, y + 9 * sz, x, y + 15 * sz);                                     // tassel
      g.fillStyle(0xc8231c, .95 * k).fillEllipse(x, y, 15 * sz, 18 * sz); g.fillStyle(0xff5a3a, .55 * fl * k).fillEllipse(x - 2 * sz, y - 1 * sz, 7 * sz, 12 * sz); // body + glow
      g.fillStyle(0xffd47a, k).fillRect(x - 5 * sz, y - 10 * sz, 10 * sz, 3 * sz).fillRect(x - 5 * sz, y + 7 * sz, 10 * sz, 3 * sz); // gold caps
      if (s.me) { g.lineStyle(2, 0xffd47a, .6 + .4 * Math.sin(T * 4)).strokeCircle(x, y, 22 * sz); } }
    if (this.ready && Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.finish();
  }
  finish() { if (this.done) return; this.done = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (this.from) { this.game.events.emit('overlay-done', {}); this.scene.stop(); this.scene.resume(this.from); } }
}
