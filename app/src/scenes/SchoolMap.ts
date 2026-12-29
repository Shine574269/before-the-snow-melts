// 拼搏地图 · the ending's school map: every player's school is a red lantern on a night-ink world map,
// all the Chinese students, at home and abroad, each one striving in their own city.
// After the whole world it moves in on China and then the UK when those are crowded, so the schools there can be told apart.
import Phaser from 'phaser';
import LAND from '../land.json';
import { makeLand } from './HomeMap';
import { placeSchool, zhPart } from '../schools';
import { EASY, quick, demoNote } from '../core';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, MX = 0, MY = 150, PX = W / 360; // map: whole world, 1920 wide; latitude 84 → -58
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Wenkai","Kuaile",serif', fontSize: s + 'px', color: c, stroke: '#1a0806', strokeThickness: 5, ...x });
const xy = (lat: number, lon: number, v: View) => ({ x: W / 2 + (lon - v.lon) * PX * v.z, y: H / 2 + (v.lat - lat) * PX * v.z });
type Spot = { label: string; n: number; me: boolean; lat: number; lon: number; x: number; y: number; ph: number };
type View = { lon: number; lat: number; z: number }; // what is at the middle of the screen, and how close
const WORLD: View = { lon: 0, lat: 84 - (H / 2 - MY) / PX, z: 1 };
const AREAS: { v: View; in: [number, number, number, number] }[] = [ // lat from-to, lon from-to
  { v: { lon: 111, lat: 33.5, z: 4.6 }, in: [18, 50, 85, 135] }, { v: { lon: -4, lat: 54.2, z: 14 }, in: [49.5, 59, -11, 2.2] }];

// the same land redrawn for one close-up, coast smoothed (the world texture goes blocky that near)
function makeNear(scene: Phaser.Scene, key: string, v: View) {
  if (scene.textures.exists(key)) return; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!;
  x.fillStyle = '#140b10'; x.fillRect(0, 0, W, H); x.fillStyle = '#3b2622'; x.strokeStyle = '#c8904e'; x.lineWidth = 2.5; x.lineJoin = 'round';
  for (const r of LAND as number[][]) for (const off of [-360, 0, 360]) { /* outlines that cross the date line may start a whole turn away */ const P: { x: number; y: number }[] = []; let acc = 0, last = 0; for (let i = 0; i < r.length; i += 2) { let l = r[i] / 5 + acc; if (i) { if (l - last > 180) { acc -= 360; l -= 360; } else if (l - last < -180) { acc += 360; l += 360; } } last = l; P.push(xy(r[i + 1] / 5, l + off, v)); }
    if (P.length < 3 || P.every(p => p.x < 0) || P.every(p => p.x > W) || P.every(p => p.y < 0) || P.every(p => p.y > H)) continue;
    const n = P.length, mid = (i: number) => ({ x: (P[i % n].x + P[(i + 1) % n].x) / 2, y: (P[i % n].y + P[(i + 1) % n].y) / 2 }); let m = mid(0); x.beginPath(); x.moveTo(m.x, m.y); for (let i = 1; i <= n; i++) { m = mid(i); x.quadraticCurveTo(P[i % n].x, P[i % n].y, m.x, m.y); } x.closePath(); x.fill(); x.stroke(); }
  scene.textures.addCanvas(key, c);
}

export function schoolSpots() {
  const bt = BT(); const raw: string[] = []; let mineRaw = String(bt.G.school || '').trim() || '曼彻斯特大学 University of Manchester';
  try { const hs = (bt.homes && bt.homes.list && bt.homes.list()) || [], mine = bt.homes.mine && bt.homes.mine(); for (const r of hs) { if (mine && r.id === mine.id) continue; const s = String((r && r.school) || '').trim(); if (s) raw.push(s); } } catch (e) { /* none */ }
  raw.push('曼彻斯特大学 University of Manchester'); // Dream
  raw.push(mineRaw);
  const by = new Map<string, Spot & { key: string }>(), lost = new Map<string, number>(); const mp = placeSchool(mineRaw);
  for (const s of raw) { const p = placeSchool(s); if (!p) { const k = zhPart(s); lost.set(k, (lost.get(k) || 0) + 1); continue; }
    const o = by.get(p.key) || { key: p.key, label: p.label, n: 0, me: false, lat: p.lat, lon: p.lon, x: 0, y: 0, ph: Math.random() * 6 }; o.n++; if (mp && mp.key === p.key) o.me = true; by.set(p.key, o); }
  return { spots: [...by.values()], lost: [...lost.entries()].sort((a, b) => b[1] - a[1]), people: raw.length };
}

export class SchoolMap extends Phaser.Scene {
  constructor() { super('SchoolMap'); }
  from = ''; t0 = 0; T = 0; g!: Phaser.GameObjects.Graphics; spots: Spot[] = []; img!: Phaser.GameObjects.Image; near: { v: View; im: Phaser.GameObjects.Image }[] = []; view: View = { ...WORLD }; shift: { x: number; y: number }[] = []; k = 1; labels: Phaser.GameObjects.Text[] = []; under!: Phaser.GameObjects.Container; ready = false; done = false; keys: any;
  init(d: any) { this.from = d && d.from || ''; }
  create() {
    const bt = BT(); (window as any).__noClock = true;
    makeLand(this, 'worldInk', { sea: '#140b10', grid: 'rgba(216,160,80,.08)', land: '#3b2622', line: '#c8904e' });
    this.add.rectangle(0, 0, W, H, 0x140b10).setOrigin(0);
    // the world map in night ink with a warm tint, faint
    this.img = this.add.image(MX, MY, 'worldInk').setOrigin(0).setDisplaySize(360 * PX, (84 + 58) * PX).setAlpha(.95); this.view = { ...WORLD }; this.labels = []; this.near = [];
    this.under = this.add.container(0, 0);
    const sky = this.add.graphics(); for (let i = 0; i < 140; i++) sky.fillStyle(0xffe7c0, .1 + Math.random() * .35).fillCircle(Math.random() * W, Math.random() * H, Math.random() * 1.4 + .3);
    this.g = this.add.graphics();
    const hd = this.add.graphics().setDepth(4); hd.fillGradientStyle(0x140b10, 0x140b10, 0x140b10, 0x140b10, .95, .95, 0, 0).fillRect(0, 0, W, 190);
    this.add.text(W / 2, 34, '散落世界各地 · 一起拼搏', F(54, '#ffd47a')).setOrigin(.5, 0).setDepth(5);
    this.add.text(W / 2, 104, EASY ? '每一盏灯笼，是一位在那所学校读书或工作的人' : '每一盏灯笼，是一位在那所学校拼搏的中国学生', F(26, '#f3d9c0', { strokeThickness: 0 })).setOrigin(.5, 0).setDepth(5);
    bt.touchKeys && bt.touchKeys({ joy: false, esc: null, jump: ['继续', 'Space'] }); bt.keyLegend && bt.keyLegend('<b>空格</b> 继续'); this.keys = this.input.keyboard!.addKeys('SPACE', false);
    demoNote(this); this.prep().then(() => this.build(), () => this.build());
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
    const order = [...spots].sort((a, b) => b.n - a.n); this.tour();
    // a ranking on the right, so crowded places (a lot of the UK) still show their numbers
    const top = order.slice(0, 8).map((s, i) => ({ s, i })), mi = order.findIndex(s => s.me); if (mi > 7) top[7] = { s: order[mi], i: mi }; // yours is always on the list
    let y = 780; const panelH = 40 + top.length * 30 + (lost.length ? 34 : 0);
    const pb = this.add.graphics().setDepth(5); pb.fillStyle(0x1a0806, .88).fillRoundedRect(30, y - 20, 440, panelH, 16); pb.lineStyle(2, 0xd8a050, .6).strokeRoundedRect(30, y - 20, 440, panelH, 16);
    this.add.text(50, y - 8, `一共 ${people} 位 · ${spots.length} 所学校`, F(22, '#ffd47a', { strokeThickness: 0 })).setDepth(5);
    top.forEach(({ s, i: rank }, i) => { const t = this.add.text(50, y + 26 + i * 30, `${rank + 1}. ${s.label}`, F(19, s.me ? '#ffd47a' : '#f3e3d0', { strokeThickness: 0 })).setDepth(5); if (t.width > 330) t.setFontSize(Math.max(13, Math.floor(19 * 330 / t.width))); this.add.text(450, y + 26 + i * 30, `${s.n}`, F(19, '#ffd47a', { strokeThickness: 0 })).setOrigin(1, 0).setDepth(5); });
    if (lost.length) { const t = this.add.text(50, y + 30 + top.length * 30, '还有：' + lost.map(l => l[0]).slice(0, 4).join('、') + (lost.length > 4 ? ' 等' : ''), F(16, '#d8c0a8', { strokeThickness: 0 })).setDepth(5); if (t.width > 410) t.setFontSize(Math.max(11, Math.floor(16 * 410 / t.width))); }
    this.time.delayedCall(900 + Math.min(order.length, 12) * 120, () => this.talk(people));
  }
  // the world, then each crowded area up close, then the world again
  async tour() {
    const hold = (ms: number) => new Promise<void>(r => this.time.delayedCall(ms, () => r())), ok = () => !this.done && this.sys && this.sys.isActive();
    const inside = (s: Spot, a: typeof AREAS[0]) => s.lat > a.in[0] && s.lat < a.in[1] && s.lon > a.in[2] && s.lon < a.in[3];
    const stops = AREAS.filter(a => this.spots.filter(s => inside(s, a)).length >= 4).map(a => a.v);
    this.shift = this.spread(WORLD); this.place(); this.label(WORLD, 700); if (!stops.length) return;
    for (const v of stops) { const key = 'ink' + v.lon; makeNear(this, key, v); const im = this.add.image(0, 0, key).setOrigin(0).setAlpha(0); this.under.add(im); this.near.push({ v, im }); }
    await hold(5200);
    for (const v of [...stops, WORLD]) { if (!ok()) return; await this.glide(v); if (!ok()) return; this.label(v, 0); await hold(6500); }
  }
  // lanterns that would sit on top of each other are nudged apart (up close only; on the world map they stay where they are)
  spread(v: View) {
    const p = this.spots.map(s => xy(s.lat, s.lon, v)), o = p.map(q => ({ ...q })), D = 30;
    if (v.z > 1) for (let it = 0; it < 60; it++) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { let dx = p[j].x - p[i].x, dy = p[j].y - p[i].y, d = Math.hypot(dx, dy); if (d >= D) continue; if (d < .5) { const a = (i * 7 + j * 3) % 6.28; dx = Math.cos(a); dy = Math.sin(a); d = 1; } const m = (D - Math.min(d, D)) / 2 / d * .6; p[i].x -= dx * m; p[i].y -= dy * m; p[j].x += dx * m; p[j].y += dy * m; }
    return p.map((q, i) => ({ x: q.x - o[i].x, y: q.y - o[i].y }));
  }
  place(from = this.shift, f = 1) { // put the map and the lanterns where the current view has them
    const v = this.view, c = xy(84, -180, v); this.img.setPosition(c.x, c.y).setDisplaySize(360 * PX * v.z, (84 + 58) * PX * v.z);
    for (const { v: a, im } of this.near) { const q = v.z / a.z, h = PX * a.z, o = xy(a.lat + H / 2 / h, a.lon - W / 2 / h, v); im.setPosition(o.x, o.y).setScale(q).setAlpha(Phaser.Math.Clamp((q - .7) * 3.4, 0, 1)); }
    this.k = Phaser.Math.Linear(Phaser.Math.Clamp(9 / Math.sqrt(this.spots.length), .55, 1), 1, Math.min(1, (v.z - 1) / 3)); // smaller lanterns on a crowded world map
    this.spots.forEach((s, i) => { const q = xy(s.lat, s.lon, v), a = from[i], b = this.shift[i]; s.x = q.x + a.x + (b.x - a.x) * f; s.y = q.y + a.y + (b.y - a.y) * f; });
  }
  glide(to: View) {
    const a = { ...this.view }, was = this.shift; this.shift = this.spread(to); const old = this.labels; this.labels = []; this.tweens.killTweensOf(old); this.tweens.add({ targets: old, alpha: 0, duration: 250, onComplete: () => old.forEach(t => t.destroy()) });
    return new Promise<void>(res => this.tweens.addCounter({ from: 0, to: 1, duration: 1800, ease: 'Sine.easeInOut', onUpdate: tw => {
      const f = tw.getValue() as number, z = a.z * Math.pow(to.z / a.z, f), h = Math.abs(1 / to.z - 1 / a.z) < 1e-6 ? f : (1 / z - 1 / a.z) / (1 / to.z - 1 / a.z); // pan in step with the zoom, so the target stays in sight
      this.view = { z, lon: a.lon + (to.lon - a.lon) * h, lat: a.lat + (to.lat - a.lat) * h }; this.place(was, f); }, onComplete: () => { this.view = { ...to }; this.place(); res(); } }));
  }
  // names: yours first, then the biggest schools, each beside its lantern where it covers no other name or lantern
  label(v: View, wait: number) {
    const near = v.z > 1, R = Phaser.Geom.Rectangle, hit = Phaser.Geom.Intersects.RectangleToRectangle, see = this.spots.filter(s => s.x > 20 && s.x < W - 20 && s.y > 160 && s.y < H - 60);
    const placed = [new R(W / 2 - 600, 0, 1200, 150), new R(24, 754, 452, 320), new R(W / 2 - 640, 905, 1280, 175)], lan = see.map(s => new R(s.x - 9, s.y - 18, 18, 22));
    const order = [...see].sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || b.n - a.n), step = Math.min(120, 1500 / Math.max(1, order.length));
    order.forEach((s, i) => {
      if (!near && !s.me && see.filter(o => Math.hypot(o.x - s.x, o.y - s.y) < 34).length > 5) return; // too crowded from far away: named up close
      const txt = s.label + (s.n > 1 ? ' · ' + s.n + (EASY ? ' 位' : ' 位同胞') : '') + (s.me ? '（你）' : '');
      const t = this.add.text(0, 0, txt, F(s.me ? 24 : near ? 18 : 20, s.me ? '#ffd47a' : '#ffe9d6', { strokeThickness: 4 })).setAlpha(0).setDepth(s.me ? 3 : 2);
      const cand = [[18, -8, 0, .5], [-18, -8, 1, .5], [0, -28, .5, 1], [0, 12, .5, 0], [18, 14, 0, .5], [-18, 14, 1, .5], [18, -28, 0, .5], [-18, -28, 1, .5]];
      let ok = false; for (const strict of s.me ? [true, false] : [true]) { for (const [dx, dy, ox, oy] of cand) { t.setOrigin(ox, oy).setPosition(s.x + dx, s.y + dy); const b = t.getBounds(), r = new R(b.x - 4, b.y + 1, b.width + 8, b.height - 2);
        if (r.x < 6 || r.right > W - 6 || r.y < 6 || r.bottom > H - 6 || placed.some(p => hit(p, r))) continue; if (strict && near && lan.some((l, j) => see[j] !== s && hit(l, r))) continue; placed.push(r); ok = true; break; } if (ok) break; }
      if (!ok) t.destroy(); else { this.labels.push(t); this.tweens.add({ targets: t, alpha: 1, delay: wait + i * step, duration: 400 }); }
    });
  }
  async talk(people: number) {
    const bt = BT();
    await this.lines(people <= 2 ? ['yao|现在地图上只有我们俩的灯笼。', 'yao|等更多人来，这张地图会慢慢亮起来——在各地拼的人，其实比想象的多。']
      : [EASY ? 'yao|你看，这些灯笼都是跟我们一样的人。有的离家近，有的离家很远。' : 'yao|你看，这些灯笼都是跟我们一样的人。有的在国内上学，有的在国外。', 'yao|在不同的城市、不同的学校，大家都在拼。', 'yao|赶不完的作业，凌晨还亮着的台灯，视频里那句「我挺好的」。', 'yao|可是抬头一看，原来有这么多人跟我们一起亮着。', EASY ? 'yao|不管在哪儿，我们都不是一个人在拼。' : 'yao|不管在国内还是国外，我们都不是一个人在拼。']);
    this.ready = true; this.add.text(W / 2, H - 40, '空格 / 点击 继续', F(24, '#f3d9c0', { strokeThickness: 0 })).setOrigin(.5).setDepth(5);
    this.input.once('pointerdown', () => this.finish());
  }
  // Dream speaks in the small bubble at the bottom, one line at a time, so nothing on the map is covered
  async lines(L: string[]) { const bt = BT(); for (const l of L) { if (!this.sys || !this.sys.isActive()) return; const t = l.replace(/^yao\|/, ''); const ms = Math.max(2600, t.length * (EASY && (window as any).__EN ? 65 : 160)); bt.bark(t, 'yao', ms / 1000); await new Promise<void>(r => { const go = () => r(); this.time.delayedCall(ms, go); if (EASY) { this.input.once('pointerdown', go); this.keys.SPACE.once('down', go); } /* guest edition: a click or space goes on to the next line */ }); } }
  update() {
    if (!this.t0) return; const T = this.T = (performance.now() - this.t0) / 1000, g = this.g; g.clear();
    const rate = Math.max(14, this.spots.length / 3), on = Math.min(this.spots.length, Math.floor(Math.max(0, T - .3) * rate));
    for (let i = 0; i < on; i++) { const s = this.spots[i], k = Math.min(1, (T - .3 - i / rate) * 2), bob = Math.sin(T * 1.6 + s.ph) * 3, sz = this.k * (s.me ? 1.35 : 1) * (1 + Math.min(1.2, Math.log2(s.n) * .35)), x = s.x, y = s.y - 8 * k + bob, fl = .8 + .2 * Math.sin(T * 7 + s.ph * 3);
      g.fillStyle(0xff8a3a, .14 * fl * k).fillCircle(x, y, 26 * sz * (this.k < 1 ? .8 : 1)); g.fillStyle(0xffb060, .22 * fl * k).fillCircle(x, y, 15 * sz);
      g.lineStyle(1.5, 0xffd47a, .5 * k).lineBetween(x, y + 9 * sz, x, y + 15 * sz);                                     // tassel
      g.fillStyle(0xc8231c, .95 * k).fillEllipse(x, y, 15 * sz, 18 * sz); g.fillStyle(0xff5a3a, .55 * fl * k).fillEllipse(x - 2 * sz, y - 1 * sz, 7 * sz, 12 * sz); // body + glow
      g.fillStyle(0xffd47a, k).fillRect(x - 5 * sz, y - 10 * sz, 10 * sz, 3 * sz).fillRect(x - 5 * sz, y + 7 * sz, 10 * sz, 3 * sz); // gold caps
      if (s.me) { g.lineStyle(2, 0xffd47a, .6 + .4 * Math.sin(T * 4)).strokeCircle(x, y, 22 * sz); } }
    if (this.ready && Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.finish();
  }
  finish() { if (this.done) return; this.done = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; if (quick()) { BT().guest.done(); return; } if (this.from) { this.game.events.emit('overlay-done', {}); this.scene.stop(); this.scene.resume(this.from); } }
}
