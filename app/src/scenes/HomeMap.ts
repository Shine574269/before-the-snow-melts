// 想家地图 · the homesick wall at Piccadilly: find your home on a world map, pin it, leave a memory of it.
// Everyone's pins are shared (Google Sheet on the GitHub build, the host page's database on the embedded version).
import Phaser from 'phaser';
import LAND from '../land.json';
import { CITIES } from '../cities';
import { overlay, el, limit } from '../domui';
import { EASY, quick, demoNote } from '../core';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, K0 = W / 360, CY = 590, TOPLAT = 84, BOTLAT = -58, TW = 4096, TPD = TW / 360;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Kuaile","Fredoka",sans-serif', fontSize: s + 'px', color: c, stroke: '#0a1430', strokeThickness: 5, ...x });
type Pin = { id: string; name: string; city: string; lat: number; lon: number; msg: string; wish?: string; tree?: number };

export function makeLand(scene: Phaser.Scene, key = 'worldLand', pal = { sea: '#12284e', grid: 'rgba(160,190,240,.12)', land: '#35558c', line: '#7fa4e0' }) {
  if (scene.textures.exists(key)) return; // land outlines (Natural Earth 1:50m via world-atlas) drawn once into a big texture
    const c = document.createElement('canvas'); c.width = TW; c.height = Math.round((TOPLAT - BOTLAT) * TPD); const x = c.getContext('2d')!;
    x.fillStyle = pal.sea; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = pal.grid; x.lineWidth = 2; for (let lo = -180; lo <= 180; lo += 30) { x.beginPath(); x.moveTo((lo + 180) * TPD, 0); x.lineTo((lo + 180) * TPD, c.height); x.stroke(); } for (let la = -60; la <= 80; la += 20) { x.beginPath(); x.moveTo(0, (TOPLAT - la) * TPD); x.lineTo(c.width, (TOPLAT - la) * TPD); x.stroke(); }
    x.fillStyle = pal.land; x.strokeStyle = pal.line; x.lineWidth = 1.6; x.lineJoin = 'round';
    for (const r of LAND as number[][]) { const lo: number[] = []; let acc = 0; for (let i = 0; i < r.length; i += 2) { let l = r[i] / 5 + acc; if (i) { const d = l - lo[lo.length - 1]; if (d > 180) { acc -= 360; l -= 360; } else if (d < -180) { acc += 360; l += 360; } } lo.push(l); } const mn = Math.min(...lo), mx = Math.max(...lo); const offs = [0]; if (mx > 180) offs.push(-360); if (mn < -180) offs.push(360);
    for (const off of offs) { x.beginPath(); for (let i = 0; i < r.length; i += 2) { const px = (lo[i / 2] + off + 180) * TPD, py = (TOPLAT - r[i + 1] / 5) * TPD; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.closePath(); x.fill(); x.stroke(); } }
    scene.textures.addCanvas(key, c);
  }

export class HomeMap extends Phaser.Scene {
  constructor() { super('HomeMap'); }
  from = ''; story = false; cl = 20; ca = 20; z = 1; img!: Phaser.GameObjects.Image; g!: Phaser.GameObjects.Graphics; ui!: Phaser.GameObjects.Graphics; labels: Phaser.GameObjects.Text[] = []; tip!: Phaser.GameObjects.Text; head!: Phaser.GameObjects.Text; sub!: Phaser.GameObjects.Text;
  pins: Pin[] = []; mine: Pin | null = null; pend: { lat: number; lon: number } | null = null; down: { x: number; y: number; cl: number; ca: number } | null = null; drag = false; keys: any; dom: any; form: HTMLElement | null = null; finished = false; uid = 'me'; t0 = 0;
  init(d: any) { this.from = d && d.from || ''; this.story = !!(d && d.story) || !!quick(); this.finished = false; this.form = null; this.pend = null; }
  create() {
    const bt = BT(); (window as any).__noClock = true; bt.AU && bt.AU.play('silent', 1.5);
    makeLand(this);
    this.add.rectangle(0, 0, W, H, 0x0b1a38).setOrigin(0);
    this.img = this.add.image(0, 0, 'worldLand').setOrigin(0);
    this.g = this.add.graphics(); this.ui = this.add.graphics().setDepth(10);
    for (let i = 0; i < 46; i++) this.labels.push(this.add.text(0, 0, '', F(18, '#dfe8ff', { strokeThickness: 4 })).setOrigin(.5, 1).setVisible(false).setDepth(5));
    this.head = this.add.text(60, 34, '想家地图', F(44, '#ffe7b0')).setDepth(11);
    this.sub = this.add.text(60, 96, '', F(22, '#c8d4f0', { strokeThickness: 0 })).setDepth(11);
    this.tip = this.add.text(0, 0, '', F(22, '#ffffff', { backgroundColor: '#0c1734ee', padding: { x: 14, y: 10 }, strokeThickness: 0, wordWrap: { width: 520 }, lineSpacing: 6 })).setDepth(12).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,Z,X,ESC', false);
    this.input.on('wheel', (p: any, _o: any, _dx: number, dy: number) => this.zoomAt(dy < 0 ? 2 : .5, p.x, p.y));
    this.input.on('pointerdown', (p: any) => { this.down = { x: p.x, y: p.y, cl: this.cl, ca: this.ca }; this.drag = false; });
    this.input.on('pointermove', (p: any) => { if (this.down && p.isDown) { const dx = p.x - this.down.x, dy = p.y - this.down.y; if (Math.hypot(dx, dy) > 8) this.drag = true; if (this.drag) { this.cl = this.down.cl - dx / (K0 * this.z); this.ca = this.down.ca + dy / (K0 * this.z); this.clamp(); } } });
    this.input.on('pointerup', (p: any) => { if (this.down && !this.drag && !this.form && p.y > 150 && p.y < 1000) { const [lon, lat] = this.toLL(p.x, p.y); if (lat < TOPLAT && lat > BOTLAT) this.pick(lat, lon); } this.down = null; });
    demoNote(this); this.dom = overlay(this); this.buildSearch(); bt.touchKeys && bt.touchKeys({ joy: false, esc: this.story ? null : '离开', throw: ['放大 ＋', 'KeyZ'], finisher: ['缩小 －', 'KeyX'] });
    if (!this.story && !this.from) { const row = el('div', this.dom.root); row.style.cssText = 'position:absolute;left:40px;bottom:14px;display:flex;gap:14px;pointer-events:auto';
      const a = el('button', row, '', '← 回标题'); a.onclick = () => this.finish(); const b = el('button', row, 'main', '去许愿树 →'); b.onclick = () => { (window as any).__noClock = false; this.scene.start('WishTree'); }; }
    bt.keyLegend && bt.keyLegend('点地图 = 钉下你的家 · 滚轮 / <b>Z</b> <b>X</b> 放大缩小 · 拖动 / <b>↑↓←→</b> 移动 · 右上角可以搜城市' + (this.story ? '' : ' · <b>Esc</b> 离开'));
    this.uid = bt.homes ? bt.homes.uid() : 'me'; this.loadPins(); this.clamp();
  }
  async loadPins() { const bt = BT(); try { this.pins = ((await bt.homes.load()) || []).filter((p: any) => p.city || p.lat || p.lon || p.msg); } catch (e) { this.pins = []; } this.uid = bt.homes.uid(); this.mine = this.pins.find(p => p.id === this.uid) || bt.homes.mine() || null;
    if (this.mine && !this.pins.includes(this.mine)) this.pins.push(this.mine); this.setSub(); }
  setSub() { const n = this.pins.filter(p => p.city || p.msg).length, mode = BT().homes.mode();
    this.sub.setText((this.mine ? '你的家：' + (this.mine.city || '已钉好') + '（点地图可以重新钉）' : '在地图上点一下你家的位置。不想说得太细，钉在城市或者国家附近就好。') + '\n' + (mode === 'local' ? (EASY ? '其他图钉是演示用的例子，移上去可以看。' : '这里只能存在这台设备上。') : n ? `已经有 ${n} 位同学在这面墙上留下了家。` : '你是第一个在这面墙上留下家的人。')); }
  toXY(lon: number, lat: number) { return [W / 2 + (lon - this.cl) * K0 * this.z, CY + (this.ca - lat) * K0 * this.z]; }
  toLL(x: number, y: number) { return [this.cl + (x - W / 2) / (K0 * this.z), this.ca - (y - CY) / (K0 * this.z)]; }
  clamp() { const hw = 180 / this.z, hh = 420 / (K0 * this.z); this.cl = this.z <= 1 ? 0 : Phaser.Math.Clamp(this.cl, -180 + hw, 180 - hw); const mid = (TOPLAT + BOTLAT) / 2; this.ca = (TOPLAT - BOTLAT) / 2 <= hh ? mid : Phaser.Math.Clamp(this.ca, BOTLAT + hh, TOPLAT - hh); }
  zoomAt(f: number, x = W / 2, y = CY) { const nz = Phaser.Math.Clamp(this.z * f, 1, 16); if (nz === this.z) return; const [lon, lat] = this.toLL(x, y); this.z = nz; this.cl = lon - (x - W / 2) / (K0 * this.z); this.ca = lat + (y - CY) / (K0 * this.z); this.clamp(); }
  nearestCity(lat: number, lon: number, maxDeg = 3) { let best: any = null, bd = maxDeg; for (const c of CITIES) { const d = Math.hypot((c[3] - lon) * Math.cos(lat * Math.PI / 180), c[2] - lat); if (d < bd) { bd = d; best = c; } } return best; }
  buildSearch() {
    const card = el('div', this.dom.root, 'card'); card.style.cssText = 'right:30px;top:168px;width:420px;padding:14px 16px';
    const inp = el('input', card); inp.placeholder = '搜城市（中文或英文）'; const res = el('div', card, 'res');
    inp.addEventListener('input', () => { res.textContent = ''; const q = inp.value.trim().toLowerCase(); if (!q) return; CITIES.filter(c => (c[0] && c[0].includes(q)) || c[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).slice(0, 6).forEach(c => { const b = el('button', res, '', ((c[0] && !(window as any).__EN) ? c[0] + ' · ' : '') + c[1]); b.onclick = () => { inp.value = ''; res.textContent = ''; inp.blur(); this.z = 6; this.cl = c[3]; this.ca = c[2]; this.clamp(); this.pick(c[2], c[3], EASY && (window as any).__EN ? c[1] : c[0] || c[1]); }; }); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = res.querySelector('button') as HTMLButtonElement | null; if (b) b.click(); } if (e.key === 'Escape') inp.blur(); });
  }
  pick(lat: number, lon: number, city?: string) {
    if (this.form) return; this.pend = { lat, lon }; BT().AU.sfx('pickup', .5);
    const near = city || ((n: any) => n ? (EASY && (window as any).__EN ? n[1] : n[0] || n[1]) : '')(this.nearestCity(lat, lon)); const bt = BT();
    const card = el('div', this.dom.root, 'card'); card.style.cssText = 'left:50%;bottom:110px;transform:translateX(-50%);width:820px'; this.form = card;
    el('h3', card, '', '钉在这里？');
    el('label', card, '', '你的名字（会显示在图钉上，可以写昵称）'); const nm = el('input', card); nm.value = (this.mine && this.mine.name) || bt.homes.name() || ''; limit(nm, 20);
    el('label', card, '', '这是哪里（城市、省份或者国家都行）'); const ct = el('input', card); ct.value = (this.mine && this.pend && this.mine.city && !city && Math.hypot(this.mine.lat - lat, this.mine.lon - lon) < .5) ? this.mine.city : near; limit(ct, 30);
    el('label', card, '', '关于家，你最想念的一件事'); const ms = el('textarea', card); ms.placeholder = EASY ? '比如：厨房里的灯，或者一条熟悉的街。' : '比如：楼下那家早餐店的豆浆油条。'; ms.value = (this.mine && this.mine.msg) || ''; const cnt = el('div', card, 'count'); limit(ms, 120, cnt);
    el('p', card, '', EASY ? '只存在这台设备上，不会上传。' : '同学们都能看到你的名字、这个地点和这句话。');
    const row = el('div', card, 'row'); const back = el('button', row, '', '换个地方'); const ok = el('button', row, 'main', '钉上去');
    back.onclick = () => { this.closeForm(); this.pend = null; };
    ok.onclick = async () => { const rec = { name: nm.value.trim().slice(0, 12) || (EASY ? '访客' : '匿名同学'), city: ct.value.trim().slice(0, 30), msg: ms.value.trim().slice(0, 120), lat: +lat.toFixed(2), lon: +lon.toFixed(2) };
      try { localStorage.setItem('btsm-name' + ((window as any).__GUEST ? '-guest' : ''), rec.name); } catch (e) { }
      ok.disabled = true; ok.textContent = '钉上去……'; const r = await bt.homes.save(rec); if (!this.scene.isActive()) return;
      this.mine = Object.assign({ id: this.uid }, this.mine || {}, rec) as Pin; this.pins = (bt.homes.mode() === 'local' ? this.pins : (await bt.homes.load().catch(() => this.pins)) || this.pins).filter((p: Pin) => p.id !== this.uid && p.id !== 'me').concat([this.mine]);
      this.closeForm(); this.pend = null; this.setSub(); bt.AU.sfx('perfect', .6); bt.UI.toast(r === 'ok' ? '钉好了' : '钉在这台设备上了', rec.city || '你的家');
      if (this.story) this.time.delayedCall(1600, () => this.finish()); };
    if (!BT().coarse) setTimeout(() => (ms.value ? ok : ct).focus(), 30); // on a phone this would throw the keyboard over the form
    ms.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ok.click(); } });
    if (this.story) { const skip = el('button', row, '', '先不留了'); row.insertBefore(skip, back); skip.onclick = () => { this.closeForm(); this.finish(); }; }
  }
  closeForm() { this.form?.remove(); this.form = null; (document.activeElement as HTMLElement)?.blur?.(); }
  finish() { if (this.finished) return; this.finished = true; BT().touchKeys && BT().touchKeys(null); (window as any).__noClock = false; const city = this.mine ? this.mine.city : ''; if (quick()) { BT().guest.done({ city }); return; }
    if (this.from) { this.game.events.emit('overlay-done', { city }); this.scene.stop(); this.scene.resume(this.from); } else (window as any).__toTitle && (window as any).__toTitle(); }
  update(_t: number, dms: number) {
    const dt = Math.min(dms / 1000, .05), k = this.keys, JD = Phaser.Input.Keyboard.JustDown, typing = !!(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName));
    if (!typing) { const sp = 600 * dt / (K0 * this.z); if (k.LEFT.isDown || k.A.isDown) this.cl -= sp; if (k.RIGHT.isDown || k.D.isDown) this.cl += sp; if (k.UP.isDown || k.W.isDown) this.ca += sp; if (k.DOWN.isDown || k.S.isDown) this.ca -= sp; this.clamp();
      if (JD(k.Z)) this.zoomAt(2); if (JD(k.X)) this.zoomAt(.5); if (JD(k.ESC)) { if (this.form) { this.closeForm(); this.pend = null; } else if (!this.story) this.finish(); } }
    // map image follows the view
    const s = K0 * this.z / TPD, [ix, iy] = this.toXY(-180, TOPLAT); this.img.setPosition(ix, iy).setScale(s);
    const g = this.g, t = this.time.now / 1000; g.clear(); this.labels.forEach(l => l.setVisible(false));
    // city names once zoomed in, skipping ones that would collide
    if (this.z >= 4) { const used: number[][] = []; let li = 0; for (const c of CITIES) { const [x, y] = this.toXY(c[3], c[2]); if (x < 20 || x > W - 20 || y < 170 || y > 990) continue; if (used.some(u => Math.abs(u[0] - x) < 110 && Math.abs(u[1] - y) < 30)) continue; used.push([x, y]); g.fillStyle(0xdfe8ff, .8).fillCircle(x, y, 3); const l = this.labels[li++]; if (!l) break; l.setText((window as any).__EN ? c[1] : (c[0] || c[1])).setPosition(x, y - 6).setVisible(true); } }
    // everyone's pins; yours is the red one
    const p0 = this.input.activePointer, px = p0.x, py = p0.y; let hov: Pin | null = null, hd = 22;
    for (const p of this.pins) { if (!p || (p.lat === 0 && p.lon === 0)) continue; const [x, y] = this.toXY(p.lon, p.lat); if (x < -20 || x > W + 20 || y < 140 || y > 1010) continue; const me = this.mine && p.id === this.mine.id;
      const glow = .35 + .25 * Math.sin(t * 2.5 + p.lat); g.fillStyle(me ? 0xff5a6a : 0xffd47a, glow).fillCircle(x, y, me ? 18 : 12); g.fillStyle(me ? 0xff5a6a : 0xffd47a, 1).fillCircle(x, y - 14, me ? 9 : 7); g.lineStyle(3, me ? 0xff5a6a : 0xffd47a, 1).lineBetween(x, y - 8, x, y); g.fillStyle(0xffffff, .9).fillCircle(x - 2, y - 16, 2.5);
      const d = Math.hypot(px - x, py - y + 10); if (d < hd) { hd = d; hov = p; } }
    if (this.pend) { const [x, y] = this.toXY(this.pend.lon, this.pend.lat), b = Math.abs(Math.sin(t * 4)) * 10; g.fillStyle(0xff5a6a, 1).fillCircle(x, y - 22 - b, 12); g.lineStyle(4, 0xff5a6a, 1).lineBetween(x, y - 12 - b, x, y); g.lineStyle(2, 0xffffff, .7).strokeCircle(x, y, 16 + (t * 30) % 20); }
    if (hov && !this.form) { const tx = [hov.name || '匿名同学', hov.city ? ' · ' + hov.city : ''].join(''); this.tip.setText(tx + (hov.msg ? '\n「' + hov.msg + '」' : '')).setVisible(true); this.tip.setPosition(Math.min(px + 24, W - this.tip.width - 20), Math.max(160, py - this.tip.height - 20)); }
    else if (!this.form && py > 150 && py < 1000) { const [lon, lat] = this.toLL(px, py), c = this.nearestCity(lat, lon, 18 / (K0 * this.z) * 3); if (c && this.z < 4) { this.tip.setText(c[0] + ' · ' + c[1]).setVisible(true).setPosition(px + 20, py - 50); } else this.tip.setVisible(false); }
    else this.tip.setVisible(false);
    const u = this.ui; u.clear(); u.fillStyle(0x0b1a38, 1).fillRect(0, 0, W, 150).fillRect(0, 1010, W, 70); u.fillStyle(0xffd47a, .6).fillRect(0, 150, W, 2).fillRect(0, 1008, W, 2);
    if (this.story) { const hint = this.mine ? '' : '提示：先用右上角搜一下你的城市，或者滚轮放大再点。'; this.labels[45].setText(hint).setPosition(W / 2, 1052).setOrigin(.5).setVisible(!!hint); }
  }
}
