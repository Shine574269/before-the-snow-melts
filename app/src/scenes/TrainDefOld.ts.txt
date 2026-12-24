// CHAPTER 05 — 列车保卫战 · a side-view tactical defence across four freight cars.
// Protect the gift cars, repair, resupply, build turrets, rescue Dream — you can't do everything at once.
import Phaser from 'phaser';
import { makeTownTextures } from '../townArt';
import { Night } from '../night';
import { reaction, ruleCard } from '../core';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, CAR = 860, GAP = 90, ROOF = 640, WORLD = 4 * CAR + 3 * GAP + 200;
const CARS = [{ name: '车头', kind: 'engine' }, { name: '礼物车厢 A', kind: 'gift' }, { name: '礼物车厢 B', kind: 'gift' }, { name: '补给车厢', kind: 'supply' }];
interface Foe { frost?: number; frz?: number; kind: string; x: number; y: number; vx: number; vy: number; hp: number; max: number; face: number; t: number; cd: number; charge: number; car: number; armor: number; carry?: boolean; dead?: boolean; spr: Phaser.GameObjects.Container; bar?: Phaser.GameObjects.Rectangle; }

export class TrainDef extends Phaser.Scene {
  constructor() { super('TrainDef'); }
  tok = 0; g!: Phaser.GameObjects.Graphics; bg!: Phaser.GameObjects.Graphics; keys: any; p: any; d: any; foes: Foe[] = []; shots: any[] = []; eshots: any[] = [];
  cars: { x: number; hp: number; frozen: number; lurk: boolean; turret: number; tcd: number; tt?: string[]; scd?: number; tlv?: number }[] = []; steamOn = false; gifts = [100, 100]; ammo = 30; maxAmmo = 30; gArmor = 1; parts = 0; wave = 0; spawnQ: string[] = []; spawnT = 0; busy = true; scroll = 0; fireG = 0; hud: any = {}; dreamGrab: Foe | null = null; boss: Foe | null = null; prevHeld: Record<string, boolean> = {}; aimMouse = false; mx = 0; my = 0; done = false; tips = new Set<string>();

  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: '跳', shoot: '射击', dash: null, act: '修理', throw: '炮台', finisher: 'Dream 火', tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>←→</b> 走 · <b>空格</b> 跳 · <b>J</b> 射击（<b>↑↓</b> 调角度）· 按住 <b>E</b> 修理/补给 · <b>Q</b> Dream 的火 · <b>L</b> 炮台'); this.tok = bt.tok(); makeTownTextures(this);
    Object.assign(this, { foes: [], shots: [], eshots: [], gifts: [100, 100], ammo: 30, parts: 2, wave: 0, spawnQ: [], busy: true, fireG: .3, dreamGrab: null, boss: null, done: false }); this.tips.clear();
    this.cars = CARS.map((_, i) => ({ x: 100 + i * (CAR + GAP), hp: 100, frozen: 0, lurk: false, turret: 0, tcd: 0 }));
    this.cameras.main.setBounds(0, 0, WORLD, H);
    this.bg = this.add.graphics().setScrollFactor(0).setDepth(-20); this.g = this.add.graphics().setDepth(0);
    this.p = { x: 100 + 3 * (CAR + GAP) + 300, y: ROOF, vx: 0, vy: 0, g: true, face: -1, hp: 5, inv: 0, cd: 0, rep: 0, spr: this.add.image(0, 0, bt.G.gender === 'f' ? 'tMeF' : 'tMe').setOrigin(.5, .95).setDepth(50) };
    this.d = { x: 100 + 300, y: ROOF, face: 1, cd: 0, spr: this.add.image(0, 0, 'tDream').setOrigin(.5, .95).setDepth(49), grabbed: false };
    this.cameras.main.startFollow(this.p.spr, true, .1, .05);
    const kb = this.input.keyboard!; this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,E,SPACE,Q,R,ONE,TWO', false);
    this.input.on('pointermove', (pt: any) => { this.aimMouse = true; this.mx = pt.worldX; this.my = pt.worldY; });
    this.input.on('pointerdown', () => { this.aimMouse = true; this.fire(); });
    const st = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 6 });
    this.hud.t = this.add.text(30, 24, '', st(28)).setScrollFactor(0).setDepth(100); this.hud.c = this.add.text(1890, 1050, '', st(26, '#ffe7b0')).setOrigin(1, 1).setScrollFactor(0).setDepth(100);
    this.hud.goal = this.add.text(960, 196, '', st(26, '#ffffff')).setOrigin(.5, 0).setScrollFactor(0).setDepth(100).setAlign('center');
    this.hud.ctx = this.add.text(960, 980, '', st(32, '#ffd47a')).setOrigin(.5, 1).setScrollFactor(0).setDepth(100);
    this.hud.arrL = this.add.text(30, 560, '', st(30, '#ff9a8a')).setOrigin(0, .5).setScrollFactor(0).setDepth(100); this.hud.arrR = this.add.text(1890, 560, '', st(30, '#ff9a8a')).setOrigin(1, .5).setScrollFactor(0).setDepth(100);
    const SIGN = ['车头 · Dream 守这里', '礼物车厢 A · 守住它！', '礼物车厢 B · 守住它！', '补给车厢 · 按住 E 补子弹'];
    this.cars.forEach((c, i) => this.add.text(c.x + CAR / 2, ROOF - 150, SIGN[i], st(30, i === 1 || i === 2 ? '#9affb0' : i === 3 ? '#9fd8ff' : '#ffc8c8')).setOrigin(.5).setDepth(5));
    this.hud.g = this.add.graphics().setScrollFactor(0).setDepth(99); this.hud.w = this.add.text(960, 120, '', st(44, '#ffd47a')).setOrigin(.5).setScrollFactor(0).setDepth(100);
    { const n = new Night(this, 'snow'); n.rt.fillColor = 0x7a86c8; for (const c of this.cars) for (let w = 0; w < 5; w++) n.add(c.x + 110 + w * 160, ROOF + 85, 110, 0xffd890, .2); n.add(this.cars[0].x - 40, ROOF + 120, 420, 0xfff4c8, 0); n.add(1600, 160, 260, 0xdfe8ff, 0, true); }
    bt.AU.play('train', .8); bt.AU.wind(.4); this.intro();
  }
  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 05', '列车保卫战', 'Christmas Train Defence', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|你们穿过停摆的城市，在 Castlefield 的高架桥下跳上了一列货运列车。', '|中间两节车厢里，是今晚要送去 Piccadilly 的全部圣诞礼物。', 'yao|它们来了。这次不能只站着射——', 'yao|礼物车厢被打坏了就按住 E 修，没子弹了去最后一节补给车厢拿。拆下来的零件可以在车顶装炮台。', 'yao|我守车头。……要是我被抓走了，你得来救我。', 'me|知道了，指挥官。']);
    if (!bt.alive(tok)) return;
    { const ch = bt.G.cho || {}; this.gArmor = 1; this.maxAmmo = 30; if (ch.wish === 2) { this.gArmor = .7; this.maxAmmo = this.ammo = 40; await bt.say(['me|我刚才查过这趟车的货单——礼物箱外面有一层泡沫衬板，中间那节还有备用弹药。', 'yao|……你烟花底下问我飞机怎么办，原来是真的在想这些。', '|【你的选择】礼物受到的伤害 -30% · 弹药上限 40']); if (!bt.alive(tok)) return; } }
    await ruleCard('train', ['你的子弹是冰，Dream 的火球是火。', '同一个敌人中你 3 枪会被冻住：冻住的敌人不能动，盔甲也挡不住。', '冻住以后：你再开枪 = 碎冰（×1.8）；Dream 的火（Q）= 融化（×2.5）。', '用零件装炮台（L）：默认是冰炮台；Dream 站在同一节车厢时装，就是火炮台。一节车厢装满两座后，再按 L（3 个零件）升级，最高 3 级。', '冰炮台和火炮台放在相邻车厢，中间会定时喷出蒸汽，烫伤附近所有敌人。']); if (!bt.alive(tok)) return;
    bt.hint('<kbd>←→</kbd> 移动 · <kbd>空格</kbd> 跳（跨车厢）· 鼠标或 <kbd>↑↓</kbd> 瞄准，<kbd>J</kbd>/点击 射击 · 按住 <kbd>E</kbd> 修理/补给/赶走潜伏者 · <kbd>L</kbd> 用 2 个零件装炮台 · <kbd>Q</kbd> Dream 的火', 12);
    { const w0 = bt.sub ? (bt.sub.get('wave') | 0) : 0; if (w0 > 1) { this.wave = w0 - 1; this.parts += w0 - 1; bt.bark('从第 ' + (w0 >= 4 ? 3 : w0) + ' 波接着守！'); } }
    this.busy = false; this.nextWave();
  }
  nextWave() {
    const bt = BT(); this.wave++; if (bt.sub) bt.sub.set('wave', this.wave);
    const W: Record<number, [string, string[], string]> = {
      1: ['第 1 波 · 试探', ['walker', 'walker', 'flyer', 'walker', 'flyer', 'flyer', 'walker', 'flyer'], '飞的那种会绕弧线——往它要去的地方打，不是它现在在的地方！'],
      2: ['第 2 波 · 破甲', ['armor', 'bomber', 'walker', 'armor', 'bomber', 'flyer', 'bomber', 'armor'], '橙色的会自爆——先打它！装甲的正面打不动，绕到背后，或者让我烧！'],
      3: ['第 3 波 · 寒潮', ['mage', 'lurker', 'flyer', 'mage', 'walker', 'lurker', 'grabber', 'flyer', 'bomber'], '法师在蓄力的时候打断它！还有……车厢里有东西在动。'],
      4: ['第 4 波 · 总攻', ['armor', 'mage', 'bomber', 'flyer', 'flyer', 'lurker', 'armor', 'bomber', 'mage', 'walker', 'grabber', 'bomber'], '全部一起上了——想清楚先顾哪边！'],
    };
    if (this.wave === 3) this.wave = 4; if (this.wave > 4) { this.spawnBoss(); return; }
    const [title, q, line] = W[this.wave]; this.spawnQ = q.slice(); this.spawnT = 2; this.hud.w.setText(title).setAlpha(1); this.tweens.add({ targets: this.hud.w, alpha: 0, delay: 2000, duration: 800 }); bt.bark(line);
  }
  // ---------- foes ----------
  spawn(kind: string) {
    const fromLeft = Math.random() < .5; const car = Phaser.Math.Between(0, 3);
    const x = kind === 'lurker' ? this.cars[1 + Phaser.Math.Between(0, 1)].x + CAR / 2 : fromLeft ? this.cameras.main.scrollX - 80 : this.cameras.main.scrollX + W + 80;
    const y = ['flyer', 'mage', 'grabber'].includes(kind) ? Phaser.Math.Between(240, 420) : ROOF;
    const hp = ({ walker: 3, flyer: 2, armor: 6, bomber: 3, mage: 5, lurker: 4, grabber: 4, boss: 60 } as any)[kind];
    const c = this.add.container(x, y).setDepth(40); this.drawFoe(c, kind);
    { const TAG: Record<string, string> = { walker: '雪魇 · 打掉它', flyer: '飞行雪魇 · 往前方打', armor: '装甲 · 打背后 / 让 Dream 烧', bomber: '自爆！先打它', mage: '法师 · 蓄力时打断', lurker: '', grabber: '抓人的 · 会抓走 Dream', boss: '' };
      if (TAG[kind]) c.add(this.add.text(0, kind === 'boss' ? -260 : -150, TAG[kind], { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '24px', color: '#ffb0a0', stroke: '#101830', strokeThickness: 6 }).setOrigin(.5)); }
    const f: Foe = { kind, x, y, vx: 0, vy: 0, hp, max: hp, face: fromLeft ? 1 : -1, t: Math.random() * 6, cd: Phaser.Math.FloatBetween(1, 2.5), charge: 0, car, armor: kind === 'armor' ? 1 : 0, spr: c };
    if (kind === 'lurker') { this.cars[this.carOf(x)].lurk = true; c.setVisible(false); f.car = this.carOf(x); }
    this.foes.push(f); return f;
  }
  drawFoe(c: Phaser.GameObjects.Container, kind: string) {
    const g = this.add.graphics(); const col = ({ walker: 0xe8f0ff, flyer: 0xc8e8ff, armor: 0xb8c8e8, bomber: 0xffb07a, mage: 0xd8b8ff, lurker: 0xa8b8d8, grabber: 0xc8d8ff, boss: 0xe8f0ff } as any)[kind];
    const s = kind === 'boss' ? 2.6 : 1;
    g.fillStyle(col, .95); g.beginPath(); g.moveTo(-34 * s, 20 * s); g.lineTo(-30 * s, -40 * s); g.lineTo(0, -64 * s); g.lineTo(30 * s, -40 * s); g.lineTo(34 * s, 20 * s); g.lineTo(18 * s, 6 * s); g.lineTo(0, 22 * s); g.lineTo(-18 * s, 6 * s); g.closePath(); g.fillPath();
    g.fillStyle(kind === 'bomber' ? 0xff3a1a : kind === 'mage' ? 0x8a3aff : 0x2a5aff, 1).fillCircle(-12 * s, -30 * s, 6 * s).fillCircle(12 * s, -30 * s, 6 * s);
    if (kind === 'armor' || kind === 'boss') { g.fillStyle(0x8fd8ff, .95).fillRoundedRect(26 * s, -54 * s, 14 * s, 70 * s, 6); }
    if (kind === 'flyer' || kind === 'grabber') { g.fillStyle(0xffffff, .7).fillEllipse(-40, -40, 50, 18).fillEllipse(40, -40, 50, 18); }
    if (kind === 'mage') { g.fillStyle(0x6a3aaa, 1).fillTriangle(-24, -50, 24, -50, 0, -100); }
    if (kind === 'bomber') { g.fillStyle(0x3a2a2a, 1).fillCircle(0, -10, 14); g.fillStyle(0xffd23a, 1).fillRect(-2, -30, 4, 10); }
    c.add(g);
  }
  carOf(x: number) { for (let i = 0; i < 4; i++) if (x >= this.cars[i].x - GAP / 2 && x < this.cars[i].x + CAR + GAP / 2) return i; return x < this.cars[0].x ? 0 : 3; }
  onRoof(x: number) { return this.cars.some(c => x > c.x && x < c.x + CAR); }
  spawnBoss() {
    const bt = BT(); const f = this.spawn('boss'); f.y = 300; f.x = this.cameras.main.scrollX + W + 200; f.armor = 3; this.boss = f;
    bt.say(['|一团比车厢还大的雪魇从风雪里压了下来。它的冰甲一层一层地亮着。', 'yao|首领！它的甲太厚了——', 'yao|你打它的时候我在蓄火。甲一碎，我们一起打！']);
  }
  // ---------- update ----------
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05); this.scroll += dt * 900;
    this.drawBg();
    if (bt.paused()) return; const busy = this.busy || bt.UI.active();
    if (!busy) { this.updPlayer(dt); this.updDream(dt); this.updFoes(dt); this.updShots(dt); this.updCars(dt); this.flow(dt); }
    this.render();
  }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  updPlayer(dt: number) {
    const p = this.p, k = this.keys, bt = BT(), JD = Phaser.Input.Keyboard.JustDown;
    const ax = (k.D.isDown || k.RIGHT.isDown || bt.held('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || bt.held('left') ? 1 : 0); if (ax) p.face = ax;
    p.inv -= dt; p.cd -= dt; const frozen = this.cars[this.carOf(p.x)].frozen > 0;
    p.vx += (ax * (frozen ? 260 : 520) - p.vx) * Math.min(1, dt * (p.g ? 12 : 4));
    if ((JD(k.SPACE) || this.edge('jump')) && p.g) { p.vy = -820; p.g = false; bt.AU.sfx('jump'); }
    p.vy += 2400 * dt; p.x = Phaser.Math.Clamp(p.x + p.vx * dt, 60, WORLD - 60); p.y += p.vy * dt;
    if (p.y >= ROOF && p.vy >= 0) { if (this.onRoof(p.x)) { p.y = ROOF; p.vy = 0; p.g = true; } else p.g = false; }
    if (p.y > H + 100) { p.hp--; p.y = ROOF - 300; p.vy = 0; p.x = this.cars[this.carOf(p.x)].x + CAR / 2; p.inv = 1.2; bt.AU.sfx('hurt'); bt.bark('不是吧，这都能掉下去？'); if (p.hp <= 0) this.lose('你从车上掉了下去……'); }
    if ((k.J.isDown || bt.held('shoot')) && p.cd <= 0) this.fire();
    // hold E: repair / resupply / flush a lurker
    const car = this.cars[this.carOf(p.x)], ci = this.carOf(p.x);
    if ((k.E.isDown || bt.held('act')) && p.g) {
      p.rep += dt;
      if (car.lurk) { if (p.rep > 1.2) { p.rep = 0; car.lurk = false; const f = this.foes.find(q => q.kind === 'lurker' && q.car === ci && !q.dead); if (f) { f.spr.setVisible(true); f.y = ROOF - 10; f.vy = -500; bt.bark('它出来了——打它！'); } } }
      else if (CARS[ci].kind === 'supply' && this.ammo < this.maxAmmo) { if (p.rep > .5) { p.rep = 0; this.ammo = Math.min(this.maxAmmo, this.ammo + 6); bt.AU.sfx('gate', .3); } }
      else if (car.hp < 100) { car.hp = Math.min(100, car.hp + dt * 14); if (CARS[ci].kind === 'gift') this.gifts[ci - 1] = Math.min(100, this.gifts[ci - 1] + dt * 6); }
    } else p.rep = 0;
    if ((JD(k.L) || this.edge('throw')) && car.turret >= 2 && (car.tlv || 1) < 3 && this.parts >= 3) { this.parts -= 3; car.tlv = (car.tlv || 1) + 1; bt.AU.sfx('gate'); bt.bark('炮台升到 ' + car.tlv + ' 级了！射得更快、更痛。'); }
    else if ((JD(k.L) || this.edge('throw')) && this.parts >= 2 && car.turret < 2) { this.parts -= 2; car.turret++; const hot = !this.d.grabbed && this.carOf(this.d.x) === ci; car.tt = car.tt || []; car.tt.push(hot ? 'fire' : 'ice'); bt.AU.sfx('gate'); bt.bark(hot ? '我往里面塞了一团火——火炮台！' : '冰炮台装好了！打中的会慢慢冻住。'); this.checkSteam(); }
    if ((JD(k.Q) || this.edge('finisher')) && this.fireG >= 1 && !this.d.grabbed) this.dreamFire();
  }
  aim(): [number, number] {
    const p = this.p, k = this.keys, bt = BT(); const ox = p.x, oy = p.y - 70;
    if (this.aimMouse) { const a = Math.atan2(this.my - oy, this.mx - ox); return [Math.cos(a), Math.sin(a)]; }
    const up = k.UP.isDown || k.W.isDown || bt.held('up'), dn = k.DOWN.isDown || k.S.isDown || bt.held('down');
    const a = up ? -Math.PI / 4 : dn ? Math.PI / 8 : 0; return [Math.cos(a) * p.face, Math.sin(a)];
  }
  fire() {
    const p = this.p, bt = BT(); if (p.cd > 0 || this.busy) return; if (this.ammo <= 0) { if (!this.tips.has('ammo')) { this.tips.add('ammo'); bt.bark('没子弹了！去最后一节补给车厢，按住 E！'); } p.cd = .3; return; }
    const [ax, ay] = this.aim(); p.cd = .2; this.ammo--; const dmg = (bt.G.items || []).includes('steady') ? 1.3 : 1;
    this.shots.push({ x: p.x + ax * 40, y: p.y - 70 + ay * 40, vx: ax * 1500, vy: ay * 1500, life: .9, dmg, me: true }); bt.AU.sfx('shoot', .4);
  }
  isPair(a: any, b: any) { const A = a.tt || [], B = b.tt || []; return (A.includes('ice') && B.includes('fire')) || (A.includes('fire') && B.includes('ice')); }
  checkSteam() { const bt = BT(); for (let i = 0; i < this.cars.length - 1; i++) if (this.isPair(this.cars[i], this.cars[i + 1])) { if (!this.steamOn) { this.steamOn = true; bt.addAch('steamturret'); bt.bark('冰炮台挨着火炮台——它们之间会喷蒸汽！联合炮台！'); } return; } }
  dreamFire() {
    const bt = BT(); this.fireG = 0; bt.AU.sfx('boom', .7); this.cameras.main.shake(300, .01); bt.bark('……手心又烫起来了。烧！');
    for (const f of this.foes) { if (f.dead) continue; if (Math.abs(f.x - this.d.x) < 900) { if (f.armor > 0) { f.armor--; this.pop(f.x, f.y - 90, '破甲！', '#ffb060'); } this.hit(f, f.kind === 'boss' ? 6 : 3, true); } }
    this.eshots = [];
  }
  updDream(dt: number) {
    const d = this.d, bt = BT(); if (d.grabbed) return; d.cd -= dt; this.fireG = Math.min(1, this.fireG + dt / 22);
    const t = this.foes.filter(f => !f.dead && f.spr.visible && Math.abs(f.x - d.x) < 1100).sort((a, b) => (b.kind === 'bomber' ? 1 : 0) - (a.kind === 'bomber' ? 1 : 0) || Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0];
    if (t && d.cd <= 0) { d.cd = 1.1; const a = Math.atan2(t.y - 40 - (d.y - 80), t.x - d.x); this.shots.push({ x: d.x, y: d.y - 80, vx: Math.cos(a) * 1000, vy: Math.sin(a) * 1000, life: 1.2, dmg: 1, fire: true }); d.face = Math.sign(t.x - d.x) || 1; }
  }
  hit(f: Foe, dmg: number, fire = false, fromX?: number) {
    const bt = BT(); if (f.dead) return;
    if (f.armor > 0 && !fire && !((f.frz || 0) > 0)) { const front = fromX !== undefined && Math.sign(fromX - f.x) === f.face; if (front || f.kind === 'boss') { bt.AU.sfx('block', .4); if (!this.tips.has('armor')) { this.tips.add('armor'); this.pop(f.x, f.y - 100, '正面打不穿——绕到背后！', '#bfe8ff'); } if (f.kind === 'boss') { f.charge = Math.max(0, f.charge - .05); f.armor = Math.max(0, f.armor - .08); } return; } }
    // 冰火反应: your shots build frost; frozen foes take 碎冰 from ice or 融化 from fire, and their armour no longer protects them
    if ((f.frz || 0) > 0) { if (fire) { dmg *= 2.5; f.frz = 0; f.frost = 0; if (f.armor > 0) f.armor = 0; reaction(this, f.x, f.y - 120, '融化', '#ffb060'); this.fireG = Math.min(1, this.fireG + .05); } else { dmg *= 1.8; f.frz = 0; f.frost = 0; reaction(this, f.x, f.y - 120, '碎冰', '#bfe8ff'); } }
    else if (!fire) { f.frost = (f.frost || 0) + 1; if (f.frost >= (f.kind === 'boss' ? 14 : 3)) { f.frost = 0; f.frz = f.kind === 'boss' ? 1.5 : 2.4; reaction(this, f.x, f.y - 120, '冻结', '#9fd8ff', 38); if (!this.tips.has('frzTip')) { this.tips.add('frzTip'); bt.bark('冻住了！现在让我烧它（Q）——融化伤害翻倍，连盔甲都没用了！'); } } }
    if (f.kind === 'mage' && f.charge > 0) { f.charge = 0; this.pop(f.x, f.y - 110, '打断！', '#d8b8ff'); bt.AU.sfx('perfect', .4); }
    f.hp -= dmg / bt.diff().foe; bt.AU.sfx('hit', .3);
    if (f.hp <= 0) { f.dead = true; f.spr.destroy(); bt.addKill(160, 40, f.kind === 'boss' ? 2000 : 100); this.fireG = Math.min(1, this.fireG + .08); if (Math.random() < .45 || f.kind === 'armor' || f.kind === 'mage') { this.parts++; this.pop(f.x, f.y - 60, '+1 零件', '#ffd47a'); }
      if (f === this.dreamGrab) { this.dreamGrab = null; this.d.grabbed = false; this.d.x = Phaser.Math.Clamp(f.x, this.cars[0].x + 40, this.cars[3].x + CAR - 40); this.d.y = ROOF; bt.bark('……抓住你了。谢谢。'); bt.bond(3); }
      if (f.kind === 'boss') this.win(); }
  }
  updFoes(dt: number) {
    const p = this.p, bt = BT();
    for (const f of this.foes) {
      if (f.dead) continue; if ((f.frz || 0) > 0) { f.frz! -= dt; continue; } f.t += dt; f.cd -= dt;
      const tgtCar = this.cars[1 + (f.t % 20 < 10 ? 0 : 1)];
      if (f.kind === 'walker' || f.kind === 'armor') { if (Math.abs(f.y - ROOF) > 4) { f.vy += 2400 * dt; f.y = Math.min(ROOF, f.y + f.vy * dt); } const tx = p.x; f.face = Math.sign(tx - f.x) || f.face; f.x += f.face * (f.kind === 'armor' ? 120 : 190) * dt; if (Math.abs(p.x - f.x) < 60 && Math.abs(p.y - f.y) < 80) this.hurtP(f.x); }
      if (f.kind === 'bomber') { const tx = tgtCar.x + CAR / 2; f.face = Math.sign(tx - f.x) || 1; f.x += f.face * 230 * dt; f.y = ROOF; if (Math.abs(tx - f.x) < 30) { f.dead = true; f.spr.destroy(); const ci = this.carOf(f.x); this.cars[ci].hp -= 22; if (CARS[ci].kind === 'gift') this.gifts[ci - 1] -= 18 * this.gArmor; this.cameras.main.shake(300, .012); bt.AU.sfx('boom'); this.pop(f.x, ROOF - 120, CARS[ci].name + ' 受损！', '#ff8a6a'); } }
      if (f.kind === 'flyer') { f.x += f.face * 260 * dt; f.y = 320 + Math.sin(f.t * 2.2) * 150; if (f.cd <= 0) { f.cd = 2.4; const a = Math.atan2(p.y - 70 - f.y, p.x - f.x); this.eshots.push({ x: f.x, y: f.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, life: 3 }); } if (f.x < this.cameras.main.scrollX - 300 || f.x > this.cameras.main.scrollX + W + 300) f.face *= -1; }
      if (f.kind === 'mage') { const tx = tgtCar.x + CAR / 2; f.x += (tx - f.x) * dt * .5; f.y = 300 + Math.sin(f.t) * 30; if (f.charge > 0) { f.charge += dt / 3; if (f.charge >= 1) { f.charge = 0; f.cd = 4; const ci = this.carOf(f.x); this.cars[ci].frozen = 6; this.cars[ci].hp -= 10; bt.AU.sfx('crash', .5); this.pop(f.x, ROOF - 140, CARS[ci].name + ' 被冻住了！', '#bfe8ff'); } } else if (f.cd <= 0) { f.charge = .01; if (!this.tips.has('mage')) { this.tips.add('mage'); bt.bark('法师在蓄力——打断它！'); } } }
      if (f.kind === 'lurker') { if (!f.spr.visible) { f.cd -= 0; if (f.cd <= 0) { f.cd = 2; this.gifts[Math.max(0, f.car - 1)] -= 3 * this.gArmor; } } else { f.vy += 2400 * dt; f.y = Math.min(ROOF, f.y + f.vy * dt); f.face = Math.sign(p.x - f.x) || 1; f.x += f.face * 200 * dt; if (Math.abs(p.x - f.x) < 60 && Math.abs(p.y - f.y) < 80) this.hurtP(f.x); } }
      if (f.kind === 'grabber') { if (!this.d.grabbed && !this.dreamGrab) { f.x += (this.d.x - f.x) * dt * 1.2; f.y += (ROOF - 150 - f.y) * dt * 1.2; if (Math.abs(f.x - this.d.x) < 50) { this.dreamGrab = f; this.d.grabbed = true; bt.AU.sfx('hurt'); bt.bark('啊——它抓住我了！快来——！'); } } else if (f === this.dreamGrab) { f.x -= 160 * dt; f.y -= 40 * dt; this.d.x = f.x; this.d.y = f.y + 120; if (f.y < -50) { f.dead = true; f.spr.destroy(); this.dreamGrab = null; this.d.grabbed = false; this.d.x = this.cars[0].x + 300; this.d.y = ROOF; this.gifts[0] -= 15 * this.gArmor; this.gifts[1] -= 15 * this.gArmor; bt.bark('……我自己挣脱了。礼物被它们趁机抢了好多。'); } } else f.x += f.face * 200 * dt; }
      if (f.kind === 'boss') { f.x += ((p.x + 500 * f.face) - f.x) * dt * .3; f.y = 280 + Math.sin(f.t * .8) * 60; if (f.cd <= 0) { f.cd = 2.2; for (let i = -3; i <= 3; i++) { const a = Math.atan2(p.y - 70 - f.y, p.x - f.x) + i * .14; this.eshots.push({ x: f.x, y: f.y, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, life: 4 }); } if (Math.random() < .5) this.spawn(Phaser.Utils.Array.GetRandom(['bomber', 'flyer', 'walker'])); } if (f.armor <= 0 && !this.tips.has('bossBreak')) { this.tips.add('bossBreak'); bt.bark('甲碎了！现在——按 Q，我们一起！'); this.fireG = 1; } }
      f.spr.setPosition(f.x, f.y).setScale(f.face < 0 ? -1 : 1, 1); if (f.kind === 'mage') f.spr.setAlpha(f.charge > 0 ? .6 + .4 * Math.sin(f.t * 20) : 1);
    }
    this.foes = this.foes.filter(f => !f.dead);
  }
  hurtP(fx: number) { const p = this.p, bt = BT(); if (p.inv > 0) return; p.hp--; p.inv = 1.2; p.vx = Math.sign(p.x - fx) * 600; p.vy = -500; p.g = false; bt.AU.sfx('hurt'); this.cameras.main.shake(150, .008); if (p.hp === 2) bt.bark('你行不行啊？……接着，糖！'), p.hp++; if (p.hp <= 0) this.lose('你被雪魇打下了车。'); }
  updShots(dt: number) {
    for (const s of this.shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; for (const f of this.foes) if (!f.dead && f.spr.visible && s.life > 0 && Math.abs(f.x - s.x) < (f.kind === 'boss' ? 110 : 44) && Math.abs(f.y - 30 - s.y) < (f.kind === 'boss' ? 130 : 60)) { s.life = 0; this.hit(f, s.dmg, !!s.fire, s.x - s.vx * .05); } }
    for (const s of this.eshots) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (Math.abs(s.x - this.p.x) < 34 && Math.abs(s.y - (this.p.y - 70)) < 60) { s.life = 0; this.hurtP(s.x); } }
    this.shots = this.shots.filter(s => s.life > 0); this.eshots = this.eshots.filter(s => s.life > 0);
  }
  updCars(dt: number) {
    for (const [i, c] of this.cars.entries()) { c.frozen -= dt; c.tcd -= dt;
      if (c.turret && c.frozen <= 0 && c.tcd <= 0) { const t = this.foes.find(f => !f.dead && f.spr.visible && Math.abs(f.x - (c.x + CAR / 2)) < 700); if (t) { c.tcd = 1.2 / c.turret / (1 + .4 * ((c.tlv || 1) - 1)); const ox = c.x + CAR / 2, oy = ROOF - 60, a = Math.atan2(t.y - 30 - oy, t.x - ox); const el = (c.tt || [])[Math.floor(this.time.now / 1200) % Math.max(1, (c.tt || []).length)] || 'ice'; this.shots.push({ x: ox, y: oy, vx: Math.cos(a) * 1300, vy: Math.sin(a) * 1300, life: 1, dmg: .7 * (1 + .3 * ((c.tlv || 1) - 1)), fire: el === 'fire' }); } }
      if (this.steamOn && c.turret && i < this.cars.length - 1 && this.isPair(c, this.cars[i + 1])) { c.scd = (c.scd ?? 5) - dt; if (c.scd <= 0 && c.frozen <= 0) { c.scd = 5; const cx = c.x + CAR + GAP / 2; reaction(this, cx, ROOF - 260, '蒸汽爆发', '#e8f0ff', 52); this.cameras.main.shake(120, .004); BT().AU.sfx('boom', .4); for (const f of this.foes) if (!f.dead && f.spr.visible && Math.abs(f.x - cx) < 650) { this.hit(f, 1.6, true); f.cd += 1; } } } }
    if (this.gifts.some(g => g <= 0)) this.lose('一整节车厢的礼物都没了……');
  }
  flow(dt: number) {
    if (this.done) return; this.spawnT -= dt;
    if (this.spawnQ.length && this.spawnT <= 0) { this.spawnT = this.wave >= 3 ? 1.6 : 2.2; this.spawn(this.spawnQ.shift()!); }
    if (!this.spawnQ.length && !this.boss && this.foes.every(f => f.dead) && this.wave >= 1) { this.parts++; BT().bark(['这波守住了！', '可以啊，有点东西。', '礼物还在！下一波——'][this.wave % 3]); this.nextWave(); }
  }
  async lose(msg: string) {
    const bt = BT(), tok = this.tok; if (this.busy) return; this.busy = true; await bt.say(['|' + msg, 'yao|再来！这次想清楚先顾哪边。']); if (!bt.alive(tok)) return;
    this.foes.forEach(f => f.spr.destroy()); this.foes = []; this.eshots = []; this.gifts = [100, 100]; this.cars.forEach(c => { c.hp = 100; c.frozen = 0; c.lurk = false; }); this.p.hp = 5; this.ammo = this.maxAmmo; this.d.grabbed = false; this.dreamGrab = null; this.boss = null; this.p.x = this.cars[3].x + 300; this.p.y = ROOF; this.wave = Math.max(0, this.wave - 1); this.busy = false; this.nextWave();
  }
  async win() {
    const bt = BT(), tok = this.tok; if (bt.giveItem && !(bt.hasItem && bt.hasItem('steady'))) bt.giveItem('steady'); this.done = true; this.busy = true; this.cameras.main.flash(500, 255, 240, 220); bt.bond(5);
    await bt.say(['|首领消散的地方，叮当一声掉下一枚黄铜齿轮。上面刻着一只蜜蜂——曼彻斯特的标志。', 'yao|这是……钟楼里的零件？它们是从钟里出来的。', 'yao|礼物还剩 ' + Math.round((this.gifts[0] + this.gifts[1]) / 2) + '%。可以啊，有点东西。', 'yao|列车马上就要过运河上的那座桥了，过了桥就是——']); if (!bt.alive(tok)) return; bt.addClue('gear');
    bt.AU.sfx('rumble'); this.cameras.main.shake(1200, .02); await bt.say(['yao|……那是什么声音？', '|山坡上的积雪整片滑了下来，直直冲向桥面。', 'me|Dream！抓紧——']); if (!bt.alive(tok)) return;
    await bt.fade(1, .4, '#f4f8ff'); bt.nextCh(6);
  }
  pop(x: number, y: number, t: string, c: string) { const tx = this.add.text(x, y, t, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '36px', fontStyle: '700', color: c, stroke: '#101830', strokeThickness: 6 }).setOrigin(.5).setDepth(90); this.tweens.add({ targets: tx, y: y - 70, alpha: 0, duration: 1100, onComplete: () => tx.destroy() }); }
  // ---------- drawing ----------
  drawBg() {
    const g = this.bg; g.clear(); g.fillGradientStyle(0x2a3a9a, 0x2a3a9a, 0x9a8ad8, 0x9a8ad8, 1).fillRect(0, 0, W, H);
    g.fillStyle(0xffffff, .9).fillCircle(1600, 160, 60);
    for (let i = 0; i < 8; i++) { const x = ((i * 380 - this.scroll * .15) % (W + 400) + W + 400) % (W + 400) - 200; g.fillStyle(0x4a5ab8, 1).fillTriangle(x - 260, 760, x, 420 + (i % 3) * 40, x + 260, 760); g.fillStyle(0xffffff, 1).fillTriangle(x - 70, 520 + (i % 3) * 30, x, 420 + (i % 3) * 40, x + 70, 520 + (i % 3) * 30); }
    for (let i = 0; i < 14; i++) { const x = ((i * 200 - this.scroll * .5) % (W + 200) + W + 200) % (W + 200) - 100; g.fillStyle(0x1e9a6a, 1).fillTriangle(x - 50, 860, x, 700, x + 50, 860); g.fillStyle(0xffffff, 1).fillTriangle(x - 24, 760, x, 700, x + 24, 760); }
    g.fillStyle(0xf4f8ff, 1).fillRect(0, 860, W, 220); g.fillStyle(0x5a4a6a, 1).fillRect(0, 900, W, 30);
  }
  render() {
    const g = this.g; g.clear(); const t = this.time.now / 1000;
    for (const [i, c] of this.cars.entries()) {
      const kind = CARS[i].kind; const col = kind === 'engine' ? 0xd8303a : kind === 'gift' ? 0x2a8a5a : 0x3a5aa8;
      g.fillStyle(0x2a2a3a, 1).fillRect(c.x + 30, ROOF + 200, CAR - 60, 30); for (const wx of [80, 200, CAR - 200, CAR - 80]) g.fillStyle(0x3a3a4a, 1).fillCircle(c.x + wx, ROOF + 240, 34).fillStyle(0x8a8aa0, 1).fillCircle(c.x + wx, ROOF + 240, 12);
      g.fillStyle(col, 1).fillRoundedRect(c.x, ROOF, CAR, 210, 18); g.fillStyle(0xffffff, 1).fillRoundedRect(c.x - 6, ROOF - 10, CAR + 12, 22, 10);
      for (let w = 0; w < 5; w++) { const lit = !c.lurk || Math.sin(t * 12 + w) > 0; g.fillStyle(lit ? 0xffe8a0 : 0x5a3a3a, 1).fillRoundedRect(c.x + 60 + w * 160, ROOF + 50, 100, 70, 12); }
      if (kind === 'gift') for (let b = 0; b < 6; b++) g.fillStyle([0xff4a5a, 0xffd23a, 0x3ac8ff, 0xff8ad8][b % 4], 1).fillRoundedRect(c.x + 70 + b * 125, ROOF + 140, 70, 52, 8);
      if (c.frozen > 0) g.fillStyle(0xbfe8ff, .55).fillRoundedRect(c.x, ROOF - 10, CAR, 220, 18);
      g.fillStyle(0x1a1a2a, .7).fillRect(c.x + 20, ROOF + 18, CAR - 40, 12); g.fillStyle(c.hp > 50 ? 0x5aff9a : c.hp > 25 ? 0xffd23a : 0xff5a4a, 1).fillRect(c.x + 20, ROOF + 18, (CAR - 40) * Math.max(0, c.hp) / 100, 12);
      for (let k = 0; k < c.turret; k++) { const tx = c.x + CAR / 2 + (k ? 80 : -80), hot = (c.tt || [])[k] === 'fire'; g.fillStyle(hot ? 0x8a4a3a : 0x4a6a9a, 1).fillRoundedRect(tx - 30, ROOF - 60, 60, 50, 10).fillStyle(hot ? 0xffa04a : 0xbfe8ff, 1).fillRect(tx - 4, ROOF - 90, 8, 34); for (let s = 1; s < (c.tlv || 1); s++) g.fillStyle(0xffd47a, 1).fillCircle(tx - 14 + s * 10, ROOF - 102, 5); }
      if (c.lurk && !this.tips.has('lurk' + i)) { this.tips.add('lurk' + i); BT().bark(CARS[i].name + '的窗户在闪……里面藏着东西！去那节车厢按住 E 把它赶出来！'); }
    }
    for (const s of this.shots) g.fillStyle(s.fire ? 0xffa04a : 0xbfe8ff, 1).fillCircle(s.x, s.y, s.fire ? 12 : 9);
    for (const f of this.foes) if (!f.dead && f.spr.visible && (f.frz || 0) > 0) g.fillStyle(0x9fd8ff, .45).fillRoundedRect(f.x - 50, f.y - 120, 100, 130, 18);
    for (const s of this.eshots) g.fillStyle(0x9fc4ff, 1).fillCircle(s.x, s.y, 11).fillStyle(0xffffff, 1).fillCircle(s.x, s.y, 5);
    for (const f of this.foes) if (!f.dead && f.spr.visible) { if (f.kind === 'mage' && f.charge > 0) { g.fillStyle(0x1a1030, .8).fillRect(f.x - 50, f.y - 140, 100, 10).fillStyle(0xd8b8ff, 1).fillRect(f.x - 50, f.y - 140, 100 * f.charge, 10); } if (f.armor > 0) g.lineStyle(4, 0xbfe8ff, .8).strokeCircle(f.x, f.y - 30, f.kind === 'boss' ? 150 : 56); }
    const p = this.p; p.spr.setPosition(p.x, p.y).setFlipX(p.face < 0).setAlpha(p.inv > 0 && Math.floor(p.inv * 14) % 2 ? .4 : 1);
    this.d.spr.setPosition(this.d.x, this.d.y).setFlipX(this.d.face < 0).setAngle(this.d.grabbed ? Math.sin(t * 10) * 15 : 0);
    if (!this.aimMouse) { const [ax, ay] = this.aim(); g.lineStyle(3, 0xffffff, .5).lineBetween(p.x + ax * 50, p.y - 70 + ay * 50, p.x + ax * 160, p.y - 70 + ay * 160); }
    if (p.rep > 0) g.fillStyle(0xffd47a, 1).fillRect(p.x - 40, p.y - 190, 80 * Math.min(1, p.rep / 1.2), 10);
    const h = this.hud.g; h.clear();
    h.fillStyle(0x101830, .7).fillRoundedRect(20, 70, 520, 150, 14);
    for (let i = 0; i < 2; i++) { h.fillStyle(0x2a2a3a, 1).fillRect(40, 100 + i * 34, 300, 18); h.fillStyle(this.gifts[i] > 40 ? 0x5aff9a : 0xff5a4a, 1).fillRect(40, 100 + i * 34, 300 * Math.max(0, this.gifts[i]) / 100, 18); }
    h.fillStyle(0x2a1810, 1).fillRect(40, 176, 300, 14); h.fillStyle(this.fireG >= 1 ? 0xffd47a : 0xff8a3a, 1).fillRect(40, 176, 300 * this.fireG, 14);
    if (this.boss && !this.boss.dead) { h.fillStyle(0x1a1020, 1).fillRect(560, 40, 800, 20); h.fillStyle(0xff7a6a, 1).fillRect(560, 40, 800 * this.boss.hp / this.boss.max, 20); for (let i = 0; i < Math.ceil(this.boss.armor); i++) h.fillStyle(0xbfe8ff, 1).fillRect(560 + i * 30, 66, 24, 10); }
    this.hud.t.setText(`礼物 A / B${'　'.repeat(10)}生命 ${'♥'.repeat(Math.max(0, p.hp))}\n\n\nDream 的火 ${this.fireG >= 1 ? '· 按 Q' : ''}${this.d.grabbed ? '  ⚠ Dream 被抓走了！' : ''}`);
    { const alive = this.foes.filter(f => !f.dead), cx = this.cameras.main.scrollX; const L = alive.filter(f => f.spr.visible && f.x < cx).length, R = alive.filter(f => f.spr.visible && f.x > cx + W).length;
      this.hud.arrL.setText(L ? '◀ 敌人 ×' + L : ''); this.hud.arrR.setText(R ? '敌人 ×' + R + ' ▶' : '');
      const left = alive.length + this.spawnQ.length;
      this.hud.goal.setText(this.busy ? '' : '目标：打掉飞来的雪魇，别让它们抢走礼物车厢 A / B 的礼物\n' + (this.boss ? '打倒首领！' : '第 ' + (this.wave >= 4 ? 3 : this.wave) + ' / 3 波 · 这一波还剩 ' + left + ' 个'));
      const ci = this.carOf(p.x), car = this.cars[ci]; let tip = '';
      if (this.cars.some(c => c.lurk) ) tip = '有车厢的窗户在闪——走过去按住 E 把藏着的雪魇赶出来';
      if (this.d.grabbed) tip = 'Dream 被抓走了！靠近她打掉抓她的雪魇';
      else if (this.ammo <= 5) tip = ci === 3 ? '按住 E 补子弹' : '子弹快没了 → 往右走到「补给车厢」按住 E';
      else if (car && car.hp < 70 && CARS[ci].kind !== 'supply') tip = '这节车厢受损了：按住 E 修理';
      else if (this.fireG >= 1) tip = 'Dream 的火满了：按 Q 放大招';
      else if (this.parts >= 2 && !car.turret) tip = '零件够了：按 L 在这节车厢装炮台（会自动打）';
      this.hud.ctx.setText(this.busy ? '' : tip); }
    this.hud.c.setText(`子弹 ${this.ammo}/${this.maxAmmo}   零件 ${this.parts}（L 装炮台）   第 ${this.wave >= 4 ? 3 : this.wave}/3 波${this.boss ? ' · 首领' : ''}   当前：${CARS[this.carOf(p.x)].name}`);
  }
}
