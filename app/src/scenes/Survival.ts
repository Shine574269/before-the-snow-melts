// CHAPTER 06 — 失散 · alone in the blizzard. Body heat, lantern fuel and health pull against each other.
// Light drives the shades away but draws the moths in; the tall one can only be avoided.
import Phaser from 'phaser';
import { requireMini } from './Arcade';
import { DuoHud, reaction, ruleCard, EASY } from '../core';
import { TopArt } from '../art/topArt';
import { prop, makeTownTextures, building , autoWalk } from '../townArt';

const BT = () => (window as any).BT;
const WW = 4400, WH = 4400, TOWER = { x: 2200, y: 380 };
interface Mon { frz?: number; kind: 'shade' | 'moth' | 'tall'; x: number; y: number; vx: number; vy: number; t: number; spr: Phaser.GameObjects.Container; path?: [number, number][]; pi?: number; alert?: number; }

const nm = () => String(BT().G.name || '').trim() || '我的搭档';
export class Survival extends Phaser.Scene {
  constructor() { super('Survival'); }
  tok = 0; duo: any; p: any; keys: any; solid: { x: number; y: number; w: number; h: number }[] = []; temp = 100; fuel = 70; hp = 5; lightK = 1; lamp = true; shelters: any[] = []; shops: any[] = []; lamps: any[] = []; mons: Mon[] = []; prints: any[] = []; dark!: Phaser.GameObjects.RenderTexture; light!: Phaser.GameObjects.Image; hud: any = {}; busy = true; phase = 0; wind = 0; snow!: Phaser.GameObjects.Graphics; flakes: any[] = []; prevHeld: Record<string, boolean> = {}; inv = 0; panel: Phaser.GameObjects.Container | null = null; ended = false; tips = new Set<string>();

  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: null, shoot: '冰', dash: '火', act: '互动', throw: '开关灯', finisher: null, tactic: '技能', swap: null, swappos: '制作台' }); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>J</b> 冰封怪物 · <b>K</b> 烧灯取暖 · <b>E</b> 搜店 / 互动 · <b>F</b> 开关灯 · （进阶：<b>V</b> 制作 · <b>C</b> 技能）'); this.tok = bt.tok(); makeTownTextures(this);
    Object.assign(this, { temp: 100, fuel: 70, hp: 5, lamp: true, solid: [], shelters: [], shops: [], lamps: [], mons: [], prints: [], busy: true, phase: 0, panel: null, ended: false }); this.tips.clear();
    { const jm = BT().jr ? BT().jr.mods() : { warm: 80, hp: 0, light: 1 }; this.temp = Math.round(45 + jm.warm * .55); this.hp = Math.max(2, 5 + jm.hp); this.lightK = jm.light; } // the night so far: how warm you arrived, how much battery is left
    this.cameras.main.setBounds(0, 0, WW, WH).setBackgroundColor('#c8d4ee');
    const art = this.art = new TopArt(this, ['bliz_things', 'top_things'], ['top_snow', 'top_pave', 'top_road', 'top_bank']), old: Phaser.GameObjects.GameObject[] = [], keep = <T extends Phaser.GameObjects.GameObject>(o: T) => { old.push(o); return o; };
    keep(this.add.tileSprite(0, 0, WW, WH, 'tSnow').setOrigin(0).setDepth(-100).setTint(0xb8c4e8)); art.on(() => { old.forEach(o => o.destroy()); this.streets(); });
    for (let i = 0; i < 5; i++) { keep(this.add.tileSprite(0, 700 + i * 800, WW, 220, 'tRoad').setOrigin(0).setDepth(-90).setTint(0x9aa4c8)); keep(this.add.tileSprite(500 + i * 850, 0, 220, WH, 'tRoad').setOrigin(0).setDepth(-90).setTint(0x9aa4c8)); }
    // city blocks between the streets
    const R = new Phaser.Math.RandomDataGenerator(['blizzard']); const styles = ['brick', 'stone', 'glass', 'red'];
    for (let bx = 0; bx < 5; bx++) for (let by = 0; by < 5; by++) { const x = bx * 850 + 780, y = by * 800 + 980; if (x > WW - 200 || y > WH - 300) continue; if (Math.abs(x + 220 - TOWER.x) < 500 && y < 1000) continue;
      const w = R.between(380, 520), h = R.between(380, 480), key = 'sv' + bx + by; { const st = R.pick(styles); building(this, key, w, h, st); const im = this.add.image(x, y, key).setOrigin(0).setDepth(y + h).setTint(0x9aa8d0), n = ({ brick: 'ster', stone: 'ssto', glass: 'bPub', red: 'bMill' } as Record<string, string>)[st]; art.on(() => art.look(im, n, x + w / 2, y + h - 10, w / (n === 'bMill' ? 570 : 470)).setTint(0xc4ccf0)); art.pool(x + w / 2, y + h + 14, w * .45, 0xffa850, .2); } this.solid.push({ x: x + 6, y: y + h * .35, w: w - 12, h: h * .65 }); }
    building(this, 'svTower', 600, 620, 'stone', '市政厅钟楼'); art.swap(this.add.image(TOWER.x - 300, 40, 'svTower').setOrigin(0).setDepth(660), 'stower', TOWER.x, 652, 1.04); this.solid.push({ x: TOWER.x - 300, y: 260, w: 600, h: 400 });
    // shelters with fire barrels (safe & warm), shops to search, lamps Dream lit along her way
    const S = [[560, 4100], [1450, 3260], [2420, 2480], [1420, 1640], [2480, 980], [3300, 2460]];
    for (const [x, y] of S) { const g = this.add.graphics().setDepth(y); g.fillStyle(0x3a4a7a, 1).fillRoundedRect(x - 110, y - 120, 220, 30, 10).fillStyle(0x6a8ad8, .35).fillRect(x - 100, y - 90, 200, 90); g.fillStyle(0x4a3a2a, 1).fillRect(x - 20, y - 30, 40, 40); const fb = this.add.image(x, y - 40, 'fireball'); art.on(() => { g.destroy(); art.put('sshel', x, y + 8, y); fb.setY(y - 60).setAlpha(.7); this.tweens.add({ targets: fb, scale: 1.7, duration: 420, yoyo: true, repeat: -1 }); }); art.pool(x, y + 10, 260, 0xff8a3a, .5); fb.setDepth(y + 1).setScale(1.4).setBlendMode(Phaser.BlendModes.ADD); this.shelters.push({ x, y }); }
    // people you helped earlier keep a fire going for you
    const q = (k: string) => bt.quest(k);
    if (q('gran') === 'done') { this.shelters.push({ x: 1450, y: 3260, who: 'gran' }); this.add.image(1520, 3240, 'nGran').setOrigin(.5, .92).setDepth(3240); }
    if (bt.hasItem('coupon')) { this.shelters.push({ x: 2420, y: 2480, who: 'chef' }); this.add.image(2490, 2460, 'nChef').setOrigin(.5, .92).setDepth(2460); }
    const shopSpots: [number, number, string][] = [[800, 3600, 'fuel'], [1300, 2850, 'note1'], [2050, 3300, 'med'], [1800, 2300, 'glove'], [2900, 2900, 'fuel'], [2300, 1700, 'note2'], [1000, 1900, 'warm'], [3100, 1500, 'fuel'], [1900, 1250, 'med']];
    for (const [x, y, item] of shopSpots) { const g = this.add.graphics().setDepth(y); g.fillStyle(0x7a5a8a, 1).fillRoundedRect(x - 70, y - 100, 140, 100, 10).fillStyle(0xffe8a0, .25).fillRect(x - 50, y - 80, 100, 50); const sign = this.add.text(x, y - 120, '🏪 废弃小店', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '24px', color: '#ffe7b0', backgroundColor: '#2a2040dd', padding: { x: 8, y: 3 } }).setOrigin(.5).setDepth(5001); art.on(() => { g.destroy(); art.put('sshop', x, y + 4, y, .92); sign.active && sign.setY(y - 236); }); this.shops.push({ x, y, item, done: false, sign }); }
    this.searched = 0; this.shopTot = this.shops.length; // signs sit above the darkness so you can spot them from afar
    const L = [[620, 3900], [640, 3400], [1000, 3200], [1450, 3000], [1700, 2700], [2100, 2550], [2250, 2100], [1900, 1850], [1700, 1500], [2000, 1300], [2300, 1100], [2400, 800]];
    { const R2 = new Phaser.Math.RandomDataGenerator(['props']); for (let i = 0; i < 40; i++) { const x = R2.between(300, WW - 300), y = R2.between(600, WH - 300); if (this.solid.some(b => x + 90 > b.x && x - 90 < b.x + b.w && y + 40 > b.y && y - 160 < b.y + b.h)) continue; prop(this, R2.pick(['hSnowman', 'hSnowman2', 'hSnowPile', 'hSnowPile', 'hPine', 'hRocks', 'hSled']), x, y, R2.realInRange(.6, .9)); } } if (!art.ready) this.children.list.filter(o => (o as any).texture?.key === 'hPine').forEach((o: any, i) => art.swap(o, 'fir' + (1 + i % 3), o.x, o.y - 6, .9));
    L.forEach(([x, y], i) => { art.swap(this.add.image(x, y, 'tLamp').setOrigin(.5, 1).setDepth(y), 'lamp', x, y - 4); const glow = this.add.image(x, y - 170, 'tGlow').setDepth(4000).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6); this.lamps.push({ x, y: y - 170, on: true, glow, i }); });
    // monsters by phase
    const mk = (kind: Mon['kind'], x: number, y: number, path?: [number, number][]) => { const c = this.add.container(x, y).setDepth(y); const g = this.add.graphics(); const s = kind === 'tall' ? 2.2 : kind === 'moth' ? .8 : 1.1;
      g.fillStyle(kind === 'moth' ? 0xd8c8ff : kind === 'tall' ? 0x10142a : 0x2a3050, kind === 'tall' ? .95 : .85); g.fillEllipse(0, -60 * s, 70 * s, 130 * s); if (kind === 'moth') { g.fillStyle(0xffffff, .6).fillEllipse(-40, -70, 60, 30).fillEllipse(40, -70, 60, 30); }
      g.fillStyle(kind === 'tall' ? 0xff3a3a : 0x9fd8ff, 1).fillCircle(-12 * s, -80 * s, 6 * s).fillCircle(12 * s, -80 * s, 6 * s); c.add(g); this.monArt(c, g, kind); this.mons.push({ kind, x, y, vx: 0, vy: 0, t: Math.random() * 6, spr: c, path, pi: 0, alert: 0 }); };
    for (const [x, y] of [[900, 3700], [1600, 3400], [1100, 3000], [2000, 2900], [1500, 2600], [2600, 2200], [1600, 2000], [2100, 1500], [1300, 1400]]) mk('shade', x, y);
    for (const [x, y] of [[1700, 2900], [2300, 2700], [1900, 2100], [2500, 1800], [1500, 1700], [2600, 1300]]) mk('moth', x, y);
    mk('tall', 1500, 2300, [[1200, 2350], [2300, 2350], [2300, 1800], [1200, 1800]]); mk('tall', 2400, 1350, [[1500, 1250], [2900, 1250]]);
    const side = bt.mode() === 'dreamside'; this.side = side; const g = side ? 'tDream' : (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe');
    if (side) { this.time.delayedCall(50, () => { this.duo.t1.setText('J  （冰不归我管）'); this.duo.t2.setText('K  火焰驱散（耗灯油）'); }); this.lamps.forEach(q => { q.on = false; q.glow.setVisible(false); }); this.shops.forEach(q => q.sign && q.sign.destroy()); this.shops = []; this.shelters.forEach(s => { s.who = null; }); }
    this.p = { x: 560, y: 4200, fx: 0, fy: -1, spr: this.add.image(0, 0, g).setOrigin(.5, .92).setScale(1.2), lan: this.add.image(0, 0, 'lantern').setScale(1.6), pt: 0 };
    this.cameras.main.startFollow(this.p.spr, true, .1, .1);
    this.snow = this.add.graphics().setScrollFactor(0).setDepth(6000); for (let i = 0; i < 260; i++) this.flakes.push({ x: Math.random() * 1920, y: Math.random() * 1080, z: Math.random() });
    this.dark = this.add.renderTexture(0, 0, 1920, 1080).setOrigin(0).setScrollFactor(0).setDepth(5000); this.light = this.make.image({ key: 'light', add: false }).setOrigin(.5);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,F,L,C,J,K,V,ONE,TWO,THREE,SHIFT', false); this.duo = new DuoHud(this, '冰封（耗体温）', '烧灯取暖（耗灯油）', 5, 4); this.duo.t2.setText('K  烧灯取暖（耗灯油）'); this.duo.t1.setX(1500); this.duo.t2.setX(1720); this.duo.fit();
    const st = (s: number, c = '#ffffff') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#0a0c18', strokeThickness: 6 });
    this.hud.g = this.add.graphics().setScrollFactor(0).setDepth(7000); this.hud.t = this.add.text(40, 40, '', st(26)).setScrollFactor(0).setDepth(7001).setLineSpacing(14); this.hud.p = this.add.text(960, 940, '', st(30, '#ffe7b0')).setOrigin(.5).setScrollFactor(0).setDepth(7001);
    bt.AU.play('night', 2); bt.AU.wind(.4); bt.AU.amb && bt.AU.amb('storm', .45); this.events.once('shutdown', () => bt.AU.amb && bt.AU.amb(null)); this.intro();
  }
  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, 1); if (!bt.alive(tok)) return;
    if (this.side) { await bt.card('番外', '那几盏灯', 'Dream, Alone in the Blizzard', 2.6); if (!bt.alive(tok)) return;
      await bt.say(['|【番外 · Dream 视角】雪崩过后，Dream 一个人醒在另一条街上。', 'yao|……人呢？', `yao|提灯在${nm()}手里。至少那边是亮的。`, `yao|我看不见${nm()}。可灯是看得见的。`, 'yao|——那我就把回钟楼的路，一盏一盏点亮。']); if (!bt.alive(tok)) return;
      this.busy = false; return; }
    await bt.card('CHAPTER 06', '失散', 'Alone in the Blizzard', 2.6); if (!bt.alive(tok)) return;
    await bt.say(['|雪崩过后，你一个人醒在陌生的街口。', '|Dream 不见了。手里只剩她塞给你的提灯。', '|风雪里，远处有一盏灯亮着。又一盏。——是她点的吗？', 'me|……Dream？']); if (!bt.alive(tok)) return;
    await ruleCard('surv', ['Dream 不在身边，但她的火在你手里的提灯里。这一章，冰和火变成了三样要分配的资源：体温、灯油、光。', '按 J：冰封。把身边的怪物冻住几秒——但寒气会带走你的体温。', '按 K：把灯油倒进提灯里猛烧一阵，体温大幅回升——但灯油是照明用的。', '开着灯安全，但会引来飞蛾、更费油；按 F 关灯省油，但影子会靠近。怎么分，由你决定。', '目标：跟着亮着的路灯（Dream 一路点的）走到最上面的钟楼。右上角的小罗盘一直指着钟楼。', '冷了就进有火桶的避风处（怪物进不来）；路边的「废弃小店」站在门口按住 E 能搜到灯油、药和材料——9 家全搜完是本章挑战。红眼睛的高个子打不过，关灯绕开它。']); if (!bt.alive(tok)) return;
    this.busy = false; this.tip('temp', '好冷……体温在往下掉。前面有个避风处，里面有火。');
  }
  art!: TopArt;
  monArt(c: Phaser.GameObjects.Container, g: Phaser.GameObjects.Graphics, kind: Mon['kind']) { const n = kind === 'tall' ? 'stall' : kind === 'moth' ? 'smoth' : 'sshade'; this.art.on(() => { if (!c.active) return; g.destroy(); if (kind !== 'moth') for (const [a, b] of [[-4, 0], [4, 0], [0, -4], [0, 3]]) c.add(this.art.look(this.add.image(0, 0, '__WHITE'), n, a, b).setTintFill(kind === 'tall' ? 0xff9a9a : 0xb8d4ff).setAlpha(.6)); /* a pale rim: dark shapes in a dark storm */ const im = this.art.look(this.add.image(0, 0, '__WHITE'), n, 0, 0, kind === 'moth' ? .9 : 1); c.add(im); if (kind === 'moth') this.tweens.add({ targets: im, scaleX: im.scaleX * .62, duration: 150 + Math.random() * 60, yoyo: true, repeat: -1 }); }); }
  // snowed-in streets in the rendered look: paving, cobbles, and ragged snow lying over every kerb between the crossings
  streets() {
    const art = this.art; art.tile('top_snow', 0, 0, WW, WH, -100).setTint(0xc8d0f0); const xs = [0, 1, 2, 3, 4].map(i => 500 + i * 850), ys = [0, 1, 2, 3, 4].map(i => 700 + i * 800);
    for (const y of ys) art.tile('top_pave', 0, y - 40, WW, 300, -92); for (const x of xs) art.tile('top_pave', x - 40, 0, 300, WH, -92); for (const y of ys) art.tile('top_road', 0, y, WW, 220, -90).setTint(0xc4ccec); for (const x of xs) art.tile('top_road', x, 0, 220, WH, -90).setTint(0xc4ccec);
    const cut = (v: number[], end: number) => { const o: [number, number][] = []; let a = 0; for (const q of v) { if (q - 40 > a) o.push([a, q - 40]); a = q + 260; } if (a < end) o.push([a, end]); return o; };
    const bank = (side: 'n' | 's' | 'w' | 'e', x: number, y: number, len: number) => { if (len < 40) return; const im = this.add.image(x, y, 'top_bank').setDepth(-88), w = im.frame.width; len = Math.min(len + 20, w); const o = Math.floor(Math.abs(Math.sin(x * 7 + y * 3)) * (w - len)); im.setCrop(o, 0, len, 96).setOrigin(o / w, .3).setTint(0xd4dcf8); if (side === 's') im.setAngle(180).setPosition(x + len, y); else if (side === 'w') im.setAngle(-90).setPosition(x, y + len); else if (side === 'e') im.setAngle(90); };
    for (const [a, b] of cut(xs, WW)) for (const y of ys) { bank('n', a - 10, y - 40, b - a); bank('s', a - 10, y + 260, b - a); } for (const [a, b] of cut(ys, WH)) for (const x of xs) { bank('w', x - 40, a - 10, b - a); bank('e', x + 260, a - 10, b - a); }
  }
  tip(id: string, line: string) { if (this.tips.has(id)) return; this.tips.add(id); BT().bark(line, 'me'); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05); this.wind = Math.sin(this.time.now / 4000) * .6 + .4;
    this.drawSnow(dt);
    if (bt.paused() || this.panel) { this.render(); return; } const busy = this.busy || bt.UI.active();
    if (!busy) this.tick(dt);
    this.updMons(busy ? 0 : dt); this.render();
  }
  tick(dt: number) {
    const p = this.p, k = this.keys, bt = BT(), JD = Phaser.Input.Keyboard.JustDown;
    const ax = (k.D.isDown || k.RIGHT.isDown || bt.held('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || bt.held('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || bt.held('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || bt.held('up') ? 1 : 0); const l = Math.hypot(ax, ay) || 1;
    if (ax || ay) { p.fx = ax / l; p.fy = ay / l; }
    const cold = this.temp < 25 ? .6 : 1, sp = 300 * cold * dt; const nx = Phaser.Math.Clamp(p.x + ax / l * sp - this.wind * 20 * dt, 40, WW - 40), ny = Phaser.Math.Clamp(p.y + ay / l * sp, 40, WH - 40);
    const hit = (x: number, y: number) => this.solid.some(b => x + 22 > b.x && x - 22 < b.x + b.w && y > b.y && y - 6 < b.y + b.h); if (!hit(nx, p.y)) p.x = nx; if (!hit(p.x, ny)) p.y = ny;
    if ((ax || ay) && (p.pt -= dt) <= 0) { p.pt = .22; const pr = this.add.ellipse(p.x + (Math.random() - .5) * 14, p.y, 16, 9, 0x6a7ab0, .5).setDepth(-50); this.prints.push({ s: pr, t: 9 }); }
    for (const q of this.prints) { q.t -= dt * (1 + this.wind); q.s.setAlpha(Math.max(0, q.t / 9) * .5); } this.prints = this.prints.filter(q => { if (q.t <= 0) { q.s.destroy(); return false; } return true; });
    if (JD(k.F) || this.edge('throw')) { this.lamp = !this.lamp && this.fuel > 0; bt.AU.sfx('blip', this.lamp ? 1200 : 600); if (this.lamp) this.tip('moth', '……那些发着白光的东西在往灯这边飞？'); else this.tip('dark', '关了灯，那些黑影就会靠近。'); }
    if ((JD(k.C) || this.edge('tactic')) && !this.panel) this.skillPanel();
    if (!this.side && (JD(k.V) || this.edge('swappos'))) this.toggleBench(); if (this.bench) { [k.ONE, k.TWO, k.THREE].forEach((q: any, i: number) => { if (JD(q)) this.craft(i); }); }
    this.duo.update(dt);
    if (this.side) { this.sideStep(JD(k.E) || this.edge('act'), JD(k.K) || this.edge('dash'), JD(k.J) || this.edge('shoot')); }
    else if ((JD(k.J) || this.edge('shoot')) && !this.busy) { if (!this.duo.ready(this.duo.ice)) this.tip('icecd', '手还冻着……等一下。'); else if (this.temp < 15) this.tip('icecold', '太冷了，再用冰会冻僵的。'); else {
      this.duo.use(this.duo.ice); this.temp -= 12; let n = 0; for (const m of this.mons) if (Math.hypot(m.x - p.x, m.y - p.y) < 420) { m.frz = m.kind === 'tall' ? 2 : 4; n++; } bt.AU.sfx('frost', .9); this.cameras.main.flash(120, 160, 220, 255); reaction(this, p.x, p.y - 160, n ? '冰封 ×' + n : '冰封', '#bfe8ff'); } }
    if (!this.side && (JD(k.K) || this.edge('dash')) && !this.busy) { if (!this.duo.ready(this.duo.fire)) this.tip('firecd', '灯芯还在烧……'); else if (this.fuel < 15) this.tip('fuelno', '灯油不够了。'); else {
      this.duo.use(this.duo.fire); this.fuel -= 15; this.temp = Math.min(100, this.temp + 35); for (const m of this.mons) if (Math.hypot(m.x - p.x, m.y - p.y) < 300 && (m.frz || 0) > 0) { m.frz = 0; m.x -= (p.x - m.x) * .6; m.y -= (p.y - m.y) * .6; reaction(this, m.x, m.y - 80, '融化 · 逃散', '#ffb060', 34); } bt.AU.sfx('boom', .4); reaction(this, p.x, p.y - 160, '烧灯取暖 +35', '#ffb060'); } }
    // resources
    const shelter = this.shelters.find(s => Math.hypot(s.x - p.x, s.y - p.y) < 150);
    { const hs = this.shelters.find(s => s.who && !s.met && Math.hypot(s.x - p.x, s.y - p.y) < 170); if (hs && !this.busy) { hs.met = true; this.helper(hs.who); } } /* helpers are checked on their own, so an ordinary fire barrel nearby can't swallow them */ const nearLamp = this.lamps.some(q => q.on && Math.hypot(q.x - p.x, q.y + 170 - p.y) < 160);
    const gear = { hat: bt.equipped('beehat'), scarf: bt.equipped('scarf'), lan: bt.equipped('lantern2') };
    if (this.lamp) { this.fuel = Math.max(0, this.fuel - dt * 2.2 * (gear.lan ? .6 : 1)); if (this.fuel <= 0) { this.lamp = false; bt.bark('灯……灭了。', 'me'); } }
    this.temp = Phaser.Math.Clamp(this.temp + (shelter ? 18 : nearLamp ? 2 : -(1.5 + this.wind * 1.6) * BT().diff().temp * ((BT().G.cho || {}).glove === 0 && (BT().G.mem || []).includes('glove') ? .85 : 1) * (gear.hat ? .7 : 1) * (gear.scarf ? .8 : 1) + (this.lamp ? .6 : 0)) * dt, 0, 100);
    if (shelter && !this.tips.has('sh')) { this.tips.add('sh'); bt.bark('火……好暖。在这里怪物进不来。', 'me'); }
    if (this.temp <= 0) { this.inv -= dt; if (this.inv <= 0) { this.inv = 2; this.hurt(); } } if (this.temp < 30) this.tip('cold', '手指冻得没知觉了……得找火。');
    // search shops
    const shop = this.shops.find(s => !s.done && Math.hypot(s.x - p.x, s.y - p.y) < 120);
    this.hud.p.setText(shop ? '按住 E 搜索废弃小店' : shelter ? '避风处 · 体温回升中' : '');
    if (shop && (k.E.isDown || bt.held('act'))) { shop.t = (shop.t || 0) + dt; this.hud.p.setText('搜索中… ' + '▮'.repeat(Math.ceil(shop.t / 1.1 * 10)) + '▯'.repeat(Math.max(0, 10 - Math.ceil(shop.t / 1.1 * 10)))); if (shop.t > 1.1) this.loot(shop); } else if (shop) shop.t = 0;
    // phases & ending
    const prog = 1 - (p.y - 600) / 3600; this.phase = prog > .75 ? 3 : prog > .45 ? 2 : prog > .2 ? 1 : 0;
    if (Math.hypot(p.x - TOWER.x, p.y - 760) < 260 && !this.ended) { if (this.side) this.sideEnd(); else this.ambush(); }
  }
  async loot(s: any) {
    const bt = BT(), tok = this.tok; s.done = true; bt.AU.sfx('pickup', .6);
    if (!this.linked) { this.linked = true; this.busy = true; await bt.say(['|店里的货架被风吹倒了，东西全混在一起。', 'me|……灯油肯定在里面。先把一样的两两理出来。', '|（连连看：两个一样的图案，路线最多拐两个弯就能连掉。越快分越高，完成 6 轮就能找到东西。）']); if (!bt.alive(tok)) return; await requireMini(this, 'link'); if (!bt.alive(tok)) return; this.busy = false; } if (s.sign) s.sign.setText('✓ 搜过了').setColor('#9aa8c8'); this.searched = (this.searched || 0) + 1;
    { const M = this.mat; const got: string[] = []; const keys = ['wood', 'cloth', 'oil']; const sure = keys[Phaser.Math.Between(0, 2)]; for (const k of keys) if (k === sure || Math.random() < .55) { const n = 1 + (Math.random() < .35 ? 1 : 0); M[k] += n; got.push({ wood: '木条', cloth: '布', oil: '油' }[k] + ' +' + n); }
      this.time.delayedCall(1200, () => bt.UI.toast('材料（第 ' + this.searched + ' / ' + this.shopTot + ' 家）', got.join(' · ') + '（按 V 制作火把、暖宝宝、灯油瓶）')); }
    if (this.searched >= this.shopTot) { bt.addAch && bt.addAch('scavenger'); this.time.delayedCall(2400, () => bt.UI.toast('搜遍了全部小店', '本章挑战完成')); }
    const L: Record<string, () => Promise<void>> = {
      fuel: async () => { this.fuel = Math.min(100, this.fuel + 45); bt.UI.toast('找到了', '灯油 +45'); },
      med: async () => { this.hp = Math.min(5, this.hp + 2); bt.UI.toast('找到了', '急救包 · 生命 +2'); },
      warm: async () => { this.temp = Math.min(100, this.temp + 40); bt.UI.toast('找到了', '暖宝宝 · 体温 +40'); },
      glove: async () => { this.busy = true; await bt.say(['|柜台上放着一只手套。', '|是 Dream 借你的那只……不，这是另一只。她把自己剩下的那只也留在这儿了。', '|手套里塞着一张纸条：「戴上。别冻着。」']); bt.addMem('glove'); const c = await bt.choose(['戴上。（体温回满）', '揣进口袋，留着当面还给她。']); bt.G.cho = bt.G.cho || {}; bt.G.cho.glove = c; bt.save(); if (c === 0) this.temp = 100; else { bt.bond(3); bt.bark('……手冻得发疼。但还是想亲手还给她。'); } this.busy = false; },
      note1: async () => { this.fuel = Math.min(100, this.fuel + 20); bt.UI.toast('还找到了', '半罐灯油 · 灯油 +20'); this.busy = true; await bt.say(['|门上贴着一张纸条，字迹被冻得有点抖。', '|「这边好黑。我把灯一盏一盏点着，你应该看得到吧。顺着灯走。」', '|「其实我有点怕黑。……不许笑。」']); bt.about('dark'); this.busy = false; },
      note2: async () => { this.temp = Math.min(100, this.temp + 25); bt.UI.toast('还找到了', '一包暖宝宝 · 体温 +25'); this.busy = true; await bt.say(['|一张旧一点的纸条，像是在口袋里放了很久。', '|「九月刚到曼城那晚，飞机晚点，我拖着箱子迷了路，一个人都不认识。」', '|「凌晨的时候我走到市政厅底下，对着钟楼说了一句话……那天钟好像也停了一下。还是我记错了？」', '|下面一行新写的字：「……骗你的，不怕黑。快点来。」']); bt.addClue('lastyear'); bt.about('wish'); this.busy = false; },
    };
    await L[s.item](); if (!bt.alive(tok)) return;
  }
  async helper(who: string) {
    const bt = BT(), tok = this.tok; this.busy = true;
    if (who === 'gran') await bt.say(['|运河边，一扇窗户里亮着炉火。是那位奶奶。', '|奶奶：是你呀！Biscuit 一直蹲在窗台上等你。', '|奶奶：进来烤烤火。这罐灯油和药你拿着——我一个老太太用不上。', 'me|谢谢您……']);
    else await bt.say(['|中餐馆的灯还亮着。老板站在门口，手里拎着一罐灯油。', '|老板：说了给你们留灯的。', '|老板：那个姑娘刚才跑过去了，往钟楼那边。快去吧，面我给你们热着。']);
    if (!bt.alive(tok)) return; this.fuel = 100; this.hp = Math.min(5, this.hp + 2); this.temp = 100; bt.UI.toast('好心有好报', '灯油满 · 生命 +2 · 体温回满'); this.busy = false;
  }
  hurt() { const bt = BT(); if (EASY) { bt.AU.sfx('shield'); return; } this.hp--; bt.AU.sfx('hurt'); this.cameras.main.shake(200, .01); this.cameras.main.flash(120, 255, 80, 80); if (this.hp === 2) bt.bark('……要是她在就好了。她一定会说「你行不行啊」。', 'me'); if (this.hp <= 0) { bt.fail && bt.fail(); this.down(); } }
  async down() {
    const bt = BT(), tok = this.tok; this.busy = true; await bt.fade(1, .6); if (!bt.alive(tok)) return;
    const sh = this.shelters.filter(s => s.y > this.p.y - 200).sort((a, b) => Math.hypot(a.x - this.p.x, a.y - this.p.y) - Math.hypot(b.x - this.p.x, b.y - this.p.y))[0] || this.shelters[0];
    this.p.x = sh.x; this.p.y = sh.y + 40; this.hp = 3; this.temp = 70; this.fuel = Math.max(this.fuel, 30); await bt.fade(0, .6); if (!bt.alive(tok)) return; bt.bark('……在火边醒过来了。不能再硬撑了。', 'me'); this.busy = false;
  }
  updMons(dt: number) {
    const p = this.p, bt = BT(); const R = this.lamp ? 380 : 140;
    for (const m of this.mons) { if ((m.frz || 0) > 0) { m.frz! -= dt; m.spr.setAlpha(.5); continue; } m.t += dt; const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1; const safe = this.shelters.some(s => Math.hypot(s.x - p.x, s.y - p.y) < 150);
      if (m.kind === 'shade') { if (this.lamp && d < R + 40) { m.vx = -dx / d * 260; m.vy = -dy / d * 260; } else if (d < 700 && !safe) { m.vx = dx / d * (this.lamp ? 90 : 170); m.vy = dy / d * (this.lamp ? 90 : 170); } else { m.vx = Math.cos(m.t * .5) * 40; m.vy = Math.sin(m.t * .4) * 40; } }
      if (m.kind === 'moth') { if (this.lamp && d < 900 && !safe) { m.vx = dx / d * 230 + Math.cos(m.t * 6) * 80; m.vy = dy / d * 230 + Math.sin(m.t * 6) * 80; if (d < 600) this.tip('moth2', '它们是冲着灯来的——关灯！'); } else { m.vx = Math.cos(m.t) * 60; m.vy = Math.sin(m.t * 1.3) * 60; } }
      if (m.kind === 'tall') { const tgt = m.path![m.pi!]; const tx = tgt[0] - m.x, ty = tgt[1] - m.y, td = Math.hypot(tx, ty); if (td < 20) m.pi = (m.pi! + 1) % m.path!.length; const see = d < (this.lamp ? 520 : 260) && !safe; m.alert = see ? Math.min(1.5, m.alert! + dt) : Math.max(0, m.alert! - dt); const chase = m.alert! > .8;
        if (chase) { m.vx = dx / d * 250; m.vy = dy / d * 250; this.tip('tall', '那个高的……打不过。躲开它的视线，关灯，绕路！'); } else { m.vx = tx / (td || 1) * 110; m.vy = ty / (td || 1) * 110; } }
      m.x += m.vx * dt; m.y += m.vy * dt; m.spr.setPosition(m.x, m.y + Math.sin(m.t * 3) * 6).setDepth(m.y).setAlpha(m.kind === 'tall' && m.alert! > .8 ? 1 : .85);
      if (dt > 0 && d < (m.kind === 'tall' ? 90 : 60) && !safe) { this.inv -= dt; if (this.inv <= 0) { this.inv = 1.2; this.hurt(); if (m.kind !== 'tall') { m.x -= dx / d * 200; m.y -= dy / d * 200; } } } }
  }
  skillPanel() {
    const bt = BT(); const sk: string[] = bt.G.skills || []; const c = this.add.container(0, 0).setScrollFactor(0).setDepth(20000); this.panel = c;
    c.add(this.add.rectangle(0, 0, 1920, 1080, 0x05070f, .85).setOrigin(0)); c.add(this.add.text(960, 140, '技能', { fontFamily: '"Wenkai",serif', fontSize: '56px', color: '#ffe7b0' }).setOrigin(.5));
    const DREAM = ['烈焰辣椒', '凤凰突袭', '余温手套', '永冬提灯', 'Dream 的火（E）', '联合终结技（Q）', '冰火风暴', '时空共振', '极限救援'];
    DREAM.forEach((n, i) => c.add(this.add.text(560 + (i % 3) * 400, 320 + Math.floor(i / 3) * 120, n, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '34px', color: '#5a5a6a', backgroundColor: '#1a1a24', padding: { x: 18, y: 12 } }).setOrigin(.5)));
    c.add(this.add.text(960, 760, 'Dream 不在身边。这些能力都用不了了。' + (sk.length ? '\n你只剩下冰霜和机械：' + sk.filter(s => ['parry', 'frost', 'hook', 'rewind'].includes(s)).length + ' 项。' : ''), { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '34px', color: '#c8d0e8', align: 'center' }).setOrigin(.5));
    c.add(this.add.text(960, 940, '按 C 关闭（或点一下屏幕）', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#8a9ac8' }).setOrigin(.5));
    const shut = () => { this.input.keyboard!.off('keydown', close); c.destroy(); this.panel = null; }; const close = (e: KeyboardEvent) => { if (e.code === 'KeyC' || e.code === 'Escape') shut(); }; this.input.keyboard!.on('keydown', close);
    (c.list[0] as any).setInteractive().on('pointerdown', shut);
  }
  side = false; linked = false; litN = 0; searched = 0; shopTot = 9; mat: Record<string, number> = { wood: 1, cloth: 1, oil: 0 }; bench: any = null; torches: any[] = [];
  // 制作: scarce materials, three recipes, each one a different trade (a permanent light on the map / heat now / fuel later)
  RECIPES = [{ n: '火把', need: { wood: 1, cloth: 1 }, d: '插在脚下：一处永久的光和暖，影子不敢靠近' }, { n: '暖宝宝', need: { cloth: 1, oil: 1 }, d: '体温 +40' }, { n: '灯油瓶', need: { oil: 2 }, d: '灯油 +35' }];
  toggleBench() { if (this.bench) { this.bench.destroy(); this.bench = null; return; } const st = { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#ffe7b0', stroke: '#0a0c18', strokeThickness: 6, lineSpacing: 12 } as any;
    this.bench = this.add.text(960, 520, '', st).setOrigin(.5).setScrollFactor(0).setDepth(9900).setInteractive({ useHandCursor: true }).on('pointerdown', (ptr: any) => { const ly = ptr.y - (this.bench.y - this.bench.height / 2); const i = Math.floor((ly - 80) / 52); if (i >= 0 && i < 3) this.craft(i); }); this.paintBench(); }
  paintBench() { if (!this.bench) return; const M = this.mat; this.bench.setText('制作台    木条 ' + M.wood + ' · 布 ' + M.cloth + ' · 油 ' + M.oil + '\n\n' + this.RECIPES.map((r, i) => (i + 1) + '  ' + r.n + '（' + Object.entries(r.need).map(([k, v]) => ({ wood: '木条', cloth: '布', oil: '油' } as any)[k] + '×' + v).join(' ') + '）  ' + r.d).join('\n') + '\n\n按 1/2/3 制作 · V 关闭'); }
  craft(i: number) { const r = this.RECIPES[i], M = this.mat, bt = BT(); if (!Object.entries(r.need).every(([k, v]) => M[k] >= (v as number))) { bt.AU.sfx('miss', .4); return; } for (const [k, v] of Object.entries(r.need)) M[k] -= v as number; bt.AU.sfx('pickup', .6);
    if (i === 0) { const p = this.p; this.add.image(p.x, p.y, 'tLamp').setOrigin(.5, 1).setDepth(p.y).setScale(.6); const glow = this.add.image(p.x, p.y - 100, 'tGlow').setDepth(4000).setBlendMode(Phaser.BlendModes.ADD).setScale(1.2); this.lamps.push({ x: p.x, y: p.y - 100, on: true, glow, i: 99 }); this.shelters.push({ x: p.x, y: p.y, torch: true }); reaction(this, p.x, p.y - 160, '火把', '#ffb060'); }
    if (i === 1) this.temp = Math.min(100, this.temp + 40); if (i === 2) this.fuel = Math.min(100, this.fuel + 35); this.paintBench(); }
  sideStep(light: boolean, fire: boolean, ice: boolean) {
    const p = this.p, bt = BT(); if (this.busy) return; this.temp = Math.min(100, this.temp + .02); // she runs warm
    if (ice) this.tip('noice', '冰不归我管。我只会烧。');
    if (light) { const q = this.lamps.find(q => !q.on && Math.hypot(q.x - p.x, q.y + 170 - p.y) < 190); if (q) { q.on = true; q.glow.setVisible(true); this.litN++; bt.AU.sfx('pickup', .7); this.cameras.main.flash(120, 255, 200, 120);
        const L = ['……走散了。还好提灯留在那边，应该不会有事吧。', '我点一盏灯，那边就能少走一段黑路。', '九月刚来的时候，我也是这样，一个人在路灯下面找路。', '那时候没人给我点灯。所以这次，换我来。', '手套……我把剩下那只也留在小店里了。会被看到的吧。', '一定会跟着灯走过来的。比任何定位算法都准。', '……其实我有点怕黑。别说出去。', '要是走错了路呢？……那就多点几盏。', '再往前就是钟楼了。'];
        bt.bark(L[Math.min(L.length - 1, this.litN - 1)], 'yao', 3.5); } }
    if (fire) { if (!this.duo.ready(this.duo.fire)) return; if (this.fuel < 10) { this.tip('nofuel2', '火……快烧不动了。'); return; } this.duo.use(this.duo.fire); this.fuel -= 10;
      let n = 0; for (const m of this.mons) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < 460) { m.frz = 2.5; m.x += (m.x - p.x) / (d || 1) * 220; m.y += (m.y - p.y) / (d || 1) * 220; n++; } }
      bt.AU.sfx('boom', .5); this.cameras.main.flash(160, 255, 150, 70); reaction(this, p.x, p.y - 160, n ? '火焰驱散 ×' + n : '火焰', '#ffb060'); }
  }
  async sideEnd() {
    const bt = BT(), tok = this.tok; this.ended = true; this.busy = true;
    await bt.say(['|钟楼底下。Dream 回头看了一眼——一路点过来的灯，像一条发光的线。', this.litN >= 10 ? `yao|……都点上了。这下${nm()}想走错都难。` : 'yao|还有几盏没点上……希望够了。', `yao|我就在这里等${nm()}。`, 'yao|要是没人来呢？', `yao|……${nm()}会来的。`, '|远处，有一盏小小的提灯，正跟着灯光一点一点靠近。']); if (!bt.alive(tok)) return;
    await bt.fade(1, 1.2); bt.modeDone('dreamside', {});
  }
  skipGame() { return this.busy || this.ended || this.side || this.panel ? null : !this.linked ? { go: () => this.loot(this.shops.find((s: any) => !s.done)) } : () => { this.p.x = TOWER.x; this.p.y = 900; this.ambush(); }; }
  async ambush() {
    const bt = BT(), tok = this.tok; this.ended = true; this.busy = true; bt.AU.sfx('rumble', .6); this.cameras.main.shake(600, .01);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const c = this.add.container(this.p.x + Math.cos(a) * 300, this.p.y + Math.sin(a) * 220).setDepth(this.p.y); const g = this.add.graphics(); g.fillStyle(0x2a3050, .9).fillEllipse(0, -60, 70, 130).fillStyle(0x9fd8ff, 1).fillCircle(-12, -80, 6).fillCircle(12, -80, 6); c.add(g); this.monArt(c, g, 'shade'); this.tweens.add({ targets: c, x: this.p.x + Math.cos(a) * 140, y: this.p.y + Math.sin(a) * 100, duration: 2400 }); this.time.delayedCall(4200, () => { this.tweens.add({ targets: c, alpha: 0, duration: 400 }); }); }
    await bt.say(['|钟楼底下，雪魇从四面八方围了过来。', '|提灯的火苗缩成了一粒豆。', 'me|……被包围了。']); if (!bt.alive(tok)) return;
    this.cameras.main.flash(500, 255, 160, 80); bt.AU.sfx('boom', .8); this.lamp = true; this.fuel = 100; this.temp = 100;
    await new Promise(r => this.time.delayedCall(900, r)); if (!bt.alive(tok)) return;
    await bt.cg('reunion', '一道火光从背后扫过来。有人提着灯，跑了回来。'); if (!bt.alive(tok)) return;
    bt.bond(4); bt.about('lamps'); await bt.say(['|一道火光从背后扫过来，雪魇尖叫着散开。', 'yao|怎么又把自己搞成这样？', 'yao|在钟楼下面等你半天，看你那盏灯一直不动，就跑回来了。', ...((bt.G.cho?.glove === 1) ? ['|你从口袋里掏出那只手套，塞回她手里。', 'yao|……你没戴？手都冻紫了！', 'me|说好了要当面还的。', 'yao|笨蛋。……谢谢。'] : ['me|手套。你剩下的那只，你也留给我了。', 'yao|……你一路捡过来的？留着吧，到站再还。']), 'yao|我就知道你会跟着灯走。比任何导航都准。', '|你打开技能界面——那些灰掉的格子，一格一格重新亮了起来。', 'yao|钟楼的大门被冰封死了。……市政厅地下有维多利亚时代的检修隧道，一直通到钟楼底部。', 'yao|我提灯，你开路。']);
    if (!bt.alive(tok)) return; await bt.fade(1, .6); bt.nextCh(7);
  }
  drawSnow(dt: number) { const g = this.snow; g.clear(); for (const f of this.flakes) { f.x -= (300 + this.wind * 900) * dt * (.5 + f.z); f.y += (120 + f.z * 200) * dt; if (f.x < 0) f.x += 1920; if (f.y > 1080) f.y -= 1080; g.fillStyle(0xffffff, .5 + f.z * .5).fillRect(f.x, f.y, 2 + f.z * 6 + this.wind * 8, 2 + f.z * 2); } }
  render() {
    const p = this.p, cam = this.cameras.main; p.spr.setPosition(p.x, p.y).setDepth(p.y).setFlipX(p.fx < 0).setAlpha(this.inv > .8 ? .6 : 1);
    autoWalk(p, p.spr, this.side ? 'tDream' : (BT().G.gender === 'f' ? 'tMeF' : BT().G.gender === 'n' ? 'tMeN' : 'tMe'), this.time.now / 1000); p.lan.setPosition(p.x + 34 * (p.fx < 0 ? -1 : 1), p.y - 70).setDepth(p.y + 1).setVisible(true).setTint(this.lamp ? 0xffffff : 0x5a5a6a);
    const rt = this.dark, L = this.light; rt.clear(); rt.fill(0x05070f, .78 + this.wind * .1);
    const stamp = (x: number, y: number, s: number) => { L.setScale(s); rt.erase(L, x - cam.scrollX, y - cam.scrollY); };
    stamp(p.x, p.y - 60, (this.lamp ? 3.4 * (BT().equipped('lantern2') ? 1.3 : 1) * (.6 + .4 * this.fuel / 100) : 1.1) * this.lightK);
    for (const q of this.lamps) if (q.on) stamp(q.x, q.y, 2.2 + Math.sin(this.time.now / 200 + q.i) * .1);
    for (const s of this.shelters) stamp(s.x, s.y - 40, 2.6);
    const g = this.hud.g; g.clear(); const bar = (y: number, v: number, c: number) => { g.fillStyle(0x10141f, .8).fillRect(40, y, 360, 18); g.fillStyle(c, 1).fillRect(40, y, 360 * v, 18); };
    bar(50, this.temp / 100, this.temp < 30 ? 0x6ab8ff : 0xffb060); bar(100, this.fuel / 100, 0xffd47a); bar(150, this.hp / 5, 0xff6a7a);
    this.hud.t.setText(`        体温 ${Math.round(this.temp)}\n        灯油 ${Math.round(this.fuel)}${this.lamp ? '' : '（灯已关）'}\n        生命 ${this.hp}/5${this.shopTot ? '\n        小店 ' + this.searched + '/' + this.shopTot : ''}`).setPosition(400, 40);
    // where to go: an arrow next to you pointing at the clock tower, and one line saying what matters right now
    { const ang2 = Math.atan2(TOWER.y - p.y, TOWER.x - p.x), dist = Math.hypot(TOWER.x - p.x, TOWER.y - p.y); const cam = this.cameras.main, sx = p.x - cam.scrollX, sy = p.y - cam.scrollY - 60;
      if (dist > 500 && !this.busy) { const ax = sx + Math.cos(ang2) * 170, ay = sy + Math.sin(ang2) * 170; g.fillStyle(0xffd47a, .9).fillTriangle(ax + Math.cos(ang2) * 26, ay + Math.sin(ang2) * 26, ax + Math.cos(ang2 + 2.4) * 20, ay + Math.sin(ang2 + 2.4) * 20, ax + Math.cos(ang2 - 2.4) * 20, ay + Math.sin(ang2 - 2.4) * 20); }
      if (!this.hud.goal) { this.hud.goal = this.add.text(960, 250, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#ffe7b0', stroke: '#05070f', strokeThickness: 6, align: 'center', backgroundColor: '#05070fb0', padding: { x: 14, y: 6 } }).setOrigin(.5, 0).setScrollFactor(0).setDepth(7001); }
      const near = (arr: any[], r: number) => arr.some((q: any) => Math.hypot(q.x - p.x, q.y - p.y) < r);
      let tip = '目标：去市政厅钟楼——跟着你身边的黄色箭头走（还有 ' + Math.round(dist / 10) + ' 米）';
      if (this.temp < 40) tip = '体温很低！去最近的避风处（有橘色火光的棚子）站一会儿就会回暖';
      else if (this.fuel < 8 && this.lamp) tip = '灯油快没了：按 F 先关灯省油，路边的小店按住 E 能搜到灯油';
      else if (this.mons.some((m: any) => !m.dead && Math.hypot(m.x - p.x, m.y - p.y) < 360)) tip = '有东西靠近了！按 J 冰封它（会掉一点体温），或者开着灯别让它靠太近';
      else if (near(this.shops, 200)) tip = '这是一家废弃小店：站在门口按住 E 搜材料（灯油、暖宝宝、药）';
      this.hud.goal.setText(this.busy ? '' : tip); }
    // compass: wind and the clock tower
    const ang = Math.atan2(TOWER.y - p.y, TOWER.x - p.x); g.fillStyle(0x10141f, .7).fillCircle(1820, 100, 60); g.lineStyle(5, 0xffd47a, .45).lineBetween(1820, 100, 1820 + Math.cos(ang) * 50, 100 + Math.sin(ang) * 50); g.fillStyle(0xffffff, .8).fillCircle(1820 - this.wind * 40, 100, 6);
  }
}
