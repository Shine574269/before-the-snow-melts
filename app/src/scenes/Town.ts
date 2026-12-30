// CHAPTER 01 — 错过末班车 · a bright, walkable slice of Manchester on Christmas Eve.
// Free roaming, NPC testimonies, hidden bees, and two physical mini-games at the market.
import { alive } from '../art/alive';
import { EASY } from '../core';
import Phaser from 'phaser';
import { MiniArt, booth } from '../art/miniArt';
import { requireMini } from './Arcade';
import { prop, makeTownTextures, building , autoWalk } from '../townArt';
import { Night } from '../night';
import { TopArt } from '../art/topArt';
import { Shop } from '../shop';

const TODUCK = '去东北边的圣诞市集，找捞小鸭的摊位（路上可以和路人聊聊、找找蜜蜂）';
const BT = () => (window as any).BT;
const WW = 4000, WH = 2800;
type Box = { x: number; y: number; w: number; h: number };
interface Npc { key: string; x: number; y: number; spr: Phaser.GameObjects.Image; name: string; lines: string[][]; i: number; testimony?: string; }

const quest = (k: string, v?: any) => BT().quest(k, v);
export class Town extends Phaser.Scene {
  constructor() { super('Town'); }
  ambT = 0;
  tok = 0; p: any; d: any; keys: any; solid: Box[] = []; npcs: Npc[] = []; props: { x: number; y: number; r: number; k: string; spr?: any; done?: boolean }[] = [];
  night!: Night; tramLight: any; lightQ: [number, number, number, number, number][] = [];
  state = 'arrive'; busy = true; obj!: Phaser.GameObjects.Text; prompt!: Phaser.GameObjects.Text; tram: any; bees = 0; mini: any = null; prevHeld: Record<string, boolean> = {};

  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels(TOWN_TL); this.legend(); this.tok = bt.tok(); makeTownTextures(this);
    Object.assign(this, { state: 'arrive', busy: true, bees: 0, mini: null, solid: [], npcs: [], props: [] });
    this.lightQ = []; this.cameras.main.setBounds(0, 0, WW, WH).setBackgroundColor('#0b1440');
    const art = new TopArt(this, ['top_things', 'town_things'], ['top_snow', 'top_pave', 'top_road', 'top_bank', 'top_canal']), old: Phaser.GameObjects.GameObject[] = [], keep = <T extends Phaser.GameObjects.GameObject>(o: T) => { old.push(o); return o; };
    keep(this.add.tileSprite(0, 0, WW, WH, 'tSnow').setOrigin(0).setDepth(-100));
    // streets
    const road = (x: number, y: number, w: number, h: number) => { keep(this.add.tileSprite(x - 40, y - 40, w + 80, h + 80, 'tPave').setOrigin(0).setDepth(-90)); keep(this.add.tileSprite(x, y, w, h, 'tRoad').setOrigin(0).setDepth(-80)); art.on(() => { art.tile('top_pave', x - 40, y - 40, w + 80, h + 80, -90); art.tile('top_road', x, y, w, h, -80); }); };
    road(1500, 0, 300, WH); road(0, 1300, WW, 260); road(1800, 1100, 1900, 200);
    // the canal with a bridge
    keep(this.add.tileSprite(0, 1160, 1460, 110, 'tWater').setOrigin(0).setDepth(-85)); this.solid.push({ x: 0, y: 1160, w: 1460, h: 110 });
    keep(this.add.rectangle(0, 1150, 1460, 12, 0xffffff).setOrigin(0).setDepth(-84)); keep(this.add.rectangle(0, 1268, 1460, 12, 0xffffff).setOrigin(0).setDepth(-84));
    // tram line
    for (const y of [1424, 1446]) keep(this.add.rectangle(0, y, WW, 6, 0x5a5a7a).setOrigin(0).setDepth(-79));
    art.on(() => { old.forEach(o => o.destroy()); art.tile('top_snow', 0, 0, WW, WH, -100); art.tile('top_canal', 0, 1112, 1460, 187, -77);
      for (const y of [1416, 1452]) { this.add.rectangle(0, y, WW, 9, 0x1c2142).setOrigin(0).setDepth(-79); this.add.rectangle(0, y + 1, WW, 3, 0xaab6e0).setOrigin(0).setDepth(-79); }
      for (const [s, x, y, n] of [['w', 1460, 0, 1112], ['w', 1460, 1600, WH - 1600], ['e', 1840, 0, 1060], ['e', 1840, 1600, WH - 1600], ['n', 1840, 1060, 1900], ['e', 3740, 1060, 200], ['n', 3740, 1260, WW - 3740], ['s', 0, 1600, 1460], ['s', 1840, 1600, WW - 1840]] as ['n' | 's' | 'w' | 'e', number, number, number][]) art.bank(s, x, y, n); });
    this.tram = { spr: art.swap(this.add.image(-600, 1440, 'tTram').setOrigin(.5, .85).setDepth(1440), 'tram', -600, 1462), x: -600, v: 520 };
    // buildings
    const B = (key: string, x: number, y: number, w: number, h: number, style: string, label?: string) => { building(this, key, w, h, style, label); art.swap(this.add.image(x, y, key).setOrigin(0).setDepth(y + h), key, x + w / 2, y + h - 10); art.pool(x + w / 2, y + h + 20, Math.min(420, w * .5), 0xffa850, .28); if (label) art.on(() => this.add.text(x + w / 2, y + h - Math.min(h * .55, 260) * .5 - 10, label, { fontFamily: '"Wenkai",serif', fontSize: '26px', color: '#ffe9b8', backgroundColor: '#2a1a1edd', padding: { x: 14, y: 6 } }).setOrigin(.5).setDepth(y + h)); { const face = Math.min(h * .55, 260), roofH = h - face, cols = Math.max(2, Math.floor(w / 70)), rows = Math.max(1, Math.floor((face - 60) / 70)); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r * 7 + c * 3 + x) % 5) this.lightQ.push([x + (c + .5) * w / cols, y + roofH + 48 + r * 70, 70, 0xffc070, .3]); this.lightQ.push([x + w / 2, y + h - 20, 150, 0xffb060, .2]); } this.solid.push({ x: x + 6, y: y + h * .35, w: w - 12, h: h * .65 - 6 }); };
    B('bStation', 240, 2160, 1100, 420, 'station', 'Oxford Road 站');
    B('bMain', 1950, 1640, 820, 560, 'stone', '曼大主楼');
    B('bEng', 2900, 1700, 760, 500, 'glass', 'MECD 工程楼 · Robotics');
    B('bChina', 380, 560, 560, 420, 'red', '唐人街');
    B('bPub', 20, 1640, 460, 380, 'brick', 'The Old Wellington');
    B('bLib', 3720, 1640, 260, 520, 'stone');
    B('bMill', 40, 120, 560, 360, 'brick', 'Ancoats 纺织厂');
    // a Chinatown arch over the street
    const gate = [this.add.rectangle(980, 700, 18, 260, 0xd8202a).setOrigin(.5, 1).setDepth(700), this.add.rectangle(1260, 700, 18, 260, 0xd8202a).setOrigin(.5, 1).setDepth(700),
    this.add.rectangle(1120, 460, 360, 44, 0xffc828).setDepth(701), this.add.rectangle(1120, 440, 400, 20, 0xd8202a).setDepth(702)]; art.on(() => { gate.forEach(o => o.destroy()); art.put('arch', 1120, 700, 701); });
    for (let i = 0; i < 5; i++) { this.lightQ.push([1000 + i * 60, 520, 120, 0xff5a3a, .6]); const l = this.add.ellipse(1000 + i * 60, 520, 34, 42, 0xff3a2a).setDepth(703), sway = (o: any) => this.tweens.add({ targets: o, angle: 6, duration: 900 + i * 90, yoyo: true, repeat: -1 }); sway(l); art.on(() => { l.destroy(); const o = art.put('lant', 1000 + i * 60, 550, 703, .9); o.setOrigin(.5, 0).setY(496); sway(o); }); }
    { const t = this.add.text(1120, 460, '唐 人 街', { fontFamily: '"Wenkai",serif', fontSize: '28px', color: '#8a1010' }).setOrigin(.5).setDepth(704); art.on(() => t.setY(467).setFontSize(24).setColor('#ffd86a')); }
    // Christmas market
    art.swap(this.add.image(2840, 760, 'tXmas').setOrigin(.5, 1).setDepth(760), 'xmas', 2840, 712); art.pool(2840, 740, 480, 0xffb860, .4); this.lightQ.push([2840, 560, 520, 0xffc870, .3], [2780, 480, 160, 0xff5a7a, 1], [2900, 600, 160, 0x5ac8ff, 1], [2840, 300, 180, 0xffe08a, .5]); this.solid.push({ x: 2730, y: 660, w: 220, h: 100 });
    const stalls: [string, number, number, string][] = [['stRing', 2300, 520, 'ring'], ['stFood', 3380, 520, 'food'], ['stGift', 3380, 980, 'gift'], ['stFood', 2300, 980, 'cracker']];
    for (const [k, x, y, id] of stalls) { art.swap(this.add.image(x, y, k).setOrigin(.5, 1).setDepth(y), id === 'cracker' ? 'stCracker' : k, x, y - 12); art.pool(x, y + 40, 330); this.lightQ.push([x, y - 140, 360, 0xffb868, .4]); this.solid.push({ x: x - 120, y: y - 110, w: 240, h: 100 }); this.props.push({ x, y: y + 40, r: 120, k: id }); }
    this.add.text(2300, 700, '拉炮摊 · Christmas Crackers', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffe7b0', stroke: '#3a1a1a', strokeThickness: 7 }).setOrigin(.5).setDepth(2000);
    this.add.text(2840, 220, '圣诞市集 · Christmas Markets', { fontFamily: '"Wenkai",serif', fontSize: '44px', color: '#d8202a', stroke: '#ffffff', strokeThickness: 10 }).setOrigin(.5).setDepth(5);
    // street furniture
    const R = new Phaser.Math.RandomDataGenerator(['manc']);
    for (let i = 0; i < 46; i++) { const x = R.between(60, WW - 60), y = R.between(60, WH - 60); if (this.blocked(x, y, 120) || (x > 1440 && x < 1860) || (y > 1240 && y < 1620)) continue; { const k = R.realInRange(.8, 1.2); art.swap(this.add.image(x, y, 'tTree').setOrigin(.5, .95).setDepth(y).setScale(k), 'fir' + (1 + i % 3), x, y - 14, k); } this.solid.push({ x: x - 30, y: y - 40, w: 60, h: 40 }); }
    // holiday props: presents under the big tree, a reindeer by the market, benches along the road, snowmen in the open snow
    for (const [k, x, y, sc] of [['hGiftA', 2740, 790, .55], ['hGiftB', 2950, 795, .5], ['hGiftC', 2850, 815, .5], ['hReindeer', 3120, 830, .75], ['hNut', 3290, 1120, .7], ['hGinger', 3480, 640, .5], ['hSled', 2560, 1180, .7], ['hWreath', 2480, 620, .45]] as [string, number, number, number][]) prop(this, k, x, y, sc, this.solid);
    for (let y = 300; y < WH; y += 720) { const b = prop(this, 'hBench', 1560, y, .6, this.solid); if (b) art.swap(b, 'bench', 1560, y - 6); }
    { let n = 0; for (let i = 0; i < 60 && n < 7; i++) { const x = R.between(200, WW - 200), y = R.between(200, WH - 200); if (this.blocked(x, y, 140) || (x > 1400 && x < 1900)) continue; prop(this, n % 3 ? 'hSnowman2' : 'hSnowman', x, y, .75, this.solid); n++; } }
    for (let y = 120; y < WH; y += 360) for (const x of [1460, 1840]) { art.swap(this.add.image(x, y, 'tLamp').setOrigin(.5, 1).setDepth(y), 'lamp', x, y - 6); art.pool(x, y, 230); this.lightQ.push([x, y - 170, 330, 0xffc070, .5]); }
    art.swap(this.add.image(1360, 2120, 'tBoard').setOrigin(.5, 1).setDepth(2120), 'board', 1360, 2112); this.props.push({ x: 1360, y: 2150, r: 110, k: 'board' });
    this.add.text(1650, 40, '↑ Albert Square · 市政厅', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#3a3a6a', backgroundColor: '#ffffffcc', padding: { x: 12, y: 6 } }).setOrigin(.5, 0).setDepth(9);
    // hidden Manchester bees
    const beeSpots = [[160, 1080], [1100, 2050], [3900, 1250], [2050, 1580], [700, 300], [3600, 120], [3150, 2650], [180, 2700]];
    beeSpots.forEach(([x, y]) => { const s = this.add.image(x, y, 'tBee').setDepth(y).setScale(.9); this.tweens.add({ targets: s, y: y - 10, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1 }); this.props.push({ x, y, r: 70, k: 'bee', spr: s }); });
    // side-quest props and the hidden alley behind Chinatown
    { const cat = this.add.ellipse(3620, 2480, 60, 36, 0xd8904a).setDepth(2480); this.add.circle(3646, 2466, 16, 0xd8904a).setDepth(2481); this.add.triangle(3640, 2448, 0, 12, 6, 0, 12, 12, 0xd8904a).setDepth(2482); this.tweens.add({ targets: cat, scaleX: 1.05, duration: 600, yoyo: true, repeat: -1 }); this.props.push({ x: 3620, y: 2480, r: 90, k: 'cat', spr: cat });
      const nb = this.add.rectangle(3300, 160, 34, 44, 0x6a3a2a).setDepth(160).setStrokeStyle(3, 0xffd47a); this.props.push({ x: 3300, y: 160, r: 80, k: 'notebook', spr: nb });
      this.add.rectangle(300, 1040, 120, 60, 0x1a1020).setDepth(1040); this.add.ellipse(300, 1000, 24, 30, 0xff4a2a).setDepth(1041); this.lightQ.push([300, 1000, 110, 0xff5a3a, 1]); this.props.push({ x: 300, y: 1060, r: 90, k: 'secret' }); }
    // NPCs (each has a testimony about the clock)
    const N = (key: string, x: number, y: number, name: string, lines: string[][], testimony?: string) => { const spr = this.add.image(x, y, key).setOrigin(.5, .92).setDepth(y).setScale(1.25); this.tweens.add({ targets: spr, scaleY: 1.29, duration: 900 + Math.random() * 400, yoyo: true, repeat: -1 }); this.npcs.push({ key, x, y, spr, name, lines, i: 0, testimony }); this.solid.push({ x: x - 26, y: y - 20, w: 52, h: 24 }); };
    N('nGuard', 1650, 220, '市政厅守夜人', [['|守夜人：我在市政厅看了四十年的钟。', '|守夜人：每年平安夜，它都会慢上那么一点点。今年……慢得特别多。', 'yao|……钟会慢？'], ['|守夜人：九月有个凌晨，钟停过一下。三点十七分。我记在本子上了。']], 'guard');
    N('nGran', 1300, 1110, '运河边的奶奶', [['|奶奶：小姑娘，你这顶帽子真好看。', '|奶奶：我年轻时候，平安夜大家都在运河边唱歌，等钟楼敲十二下。', '|奶奶：今年秋天开始，这钟就老是慢。九月有一天凌晨，我听见它停了一下。'], ['|奶奶：快去吧，年轻人。别像我一样，等一个不响的钟。']], 'gran');
    N('nBusk', 2600, 1060, '街头艺人', [['|街头艺人正在弹一首跑调的 Last Christmas。', '|艺人：我每晚都在这儿弹。昨晚弹到一半，所有人突然都不动了——就一秒钟。', '|艺人：像唱片卡住了。你们感觉到了吗？'], ['|艺人：这首歌送给你们俩，祝你们赶上车。']], 'busk');
    N('nOwner', 2420, 600, '捞小鸭摊老板', [['|老板：捞小鸭！一镑八次！牌子上写什么就送什么！', '|老板：金色那只？那可是镇摊之宝——游得最快，忽快忽慢，还会潜水。十几年没人捞到过。']]);
    N('nKid', 2700, 840, '小朋友', [['|小朋友：姐姐，你知道曼彻斯特为什么到处都是蜜蜂吗？', '|小朋友：因为以前这里的工厂工人像蜜蜂一样勤快！城里藏着好多蜜蜂，我找到三只了！']]);
    N('nProf', 2360, 2280, '路过的教授', [['|教授：学生吧？这么晚还没回宿舍？', '|教授：你们知道吗，1948 年曼大造出了世界上第一台能存储程序的计算机——就在那栋楼里。', '|教授：Turing 也在这儿写过程序。……扯远了，圣诞快乐。']]);
    N('nChef', 700, 1040, '中餐馆老板', [['|老板：要不要来点热的？今晚冷。', 'yao|辣椒炒肉，再来个番茄炒蛋。不要香菜。', '|老板：……小姑娘懂行。'], ['|老板：春节再来，整条街都是舞龙。']]);
    // player & Dream
    const g = (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe');
    this.p = { x: 760, y: 2120, fx: 0, fy: -1, spr: this.add.image(760, 2120, g).setOrigin(.5, .92).setScale(1.3) };
    this.d = { x: 1120, y: 2060, spr: this.add.image(1120, 2060, 'tDream').setOrigin(.5, .92).setScale(1.3), follow: false };
    this.cameras.main.startFollow(this.p.spr, true, .12, .12);
    const kb = this.input.keyboard!; this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,J,SPACE,ENTER,ONE,TWO,THREE,R,SHIFT', false);
    // HUD
    const st = { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#2a2a5a', backgroundColor: '#ffffffd8', padding: { x: 16, y: 10 } };
    this.obj = this.add.text(40, 40, '', st).setScrollFactor(0).setDepth(9000).setVisible(false);
    this.prompt = this.add.text(960, 980, '', { ...st, color: '#ffffff', backgroundColor: '#2a2a5ad8' }).setOrigin(.5).setScrollFactor(0).setDepth(9000).setVisible(false);
    this.night = new Night(this, 'snow'); art.night(this.night); for (const [x, y, r, c, f] of this.lightQ) this.night.add(x, y, r, c, f); this.tramLight = this.night.add(-600, 1400, 300, 0xfff0c0, 0);
    bt.AU.play('town', 1.2); bt.AU.wind(.06); this.events.once('shutdown', () => bt.AU.amb && bt.AU.amb(null));
    this.intro();
  }

  async intro() {
    const bt = BT(), tok = this.tok; if (bt.hall?.at) { this.state = 'met'; this.busy = false; this.startMini(bt.hall.at === 'ring' ? new RingToss(this) : new Crackers(this)); await bt.fade(0, .5); return; }
    { const at = bt.sub && bt.sub.get('town'); if (at) { // left after meeting Dream, or after the duck: go on from there
      this.state = 'met'; this.d.follow = true; this.setObj(TODUCK); if (at === 'met') { this.p.x = this.d.x + 120; this.p.y = this.d.y; }
      if (at !== 'met') { this.candy(at === 'mine'); return; } await bt.fade(0, .8); if (!bt.alive(tok)) return; this.busy = false; return; } }
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 01', '错过末班车', 'The Last Train', 2.8); if (!bt.alive(tok)) return;
    await bt.say(['|平安夜，深夜。Oxford Road 站。', '|最后一班列车的尾灯，消失在了雪里。', '|告示牌上写着：暴风雪预警，本站今夜停运。圣诞节当天，本站不开放。', 'me|……不是吧。']);
    if (!bt.alive(tok)) return; this.busy = false; this.setObj('站台外面好像有个人。过去看看');
  }
  setObj(t: string) { this.obj.setText('◆ ' + t).setVisible(!!t); }

  // ---------- update ----------
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05);
    if (bt.paused()) return; if (this.mini && this.obj.visible) this.obj.setVisible(false);
    this.tram.x += this.tram.v * dt; if (this.tram.x > WW + 700) this.tram.x = -700; this.tram.spr.x = this.tram.x;
    if (this.mini) { this.mini.update(dt); return; }
    // the market crowd gets louder as you walk towards the stalls
    this.ambT = (this.ambT || 0) - dt; if (this.ambT <= 0 && this.p) { this.ambT = .4; const d = Math.hypot(this.p.x - 2840, (this.p.y - 780) * .8), v = .3 * Phaser.Math.Clamp(1.3 - d / 1500, 0, 1); bt.AU.amb && bt.AU.amb(v > .015 ? 'market' : null, v); }
    const busy = this.busy || bt.UI.active();
    if (!busy) this.move(dt);
    this.followDream(dt);
    this.p.spr.setPosition(this.p.x, this.p.y).setDepth(this.p.y).setFlipX(this.p.fx < 0);
    if (this.tramLight) { this.tramLight.x = this.tram.x + 280; this.tramLight.glow.setPosition(this.tramLight.x, 1400); }
    this.night?.update([{ x: this.p.x, y: this.p.y - 70, r: 200 }, { x: this.d.x, y: this.d.y - 70, r: 150 }]);
    this.d.spr.setPosition(this.d.x, this.d.y).setDepth(this.d.y).setFlipX(this.p.x < this.d.x);
    { const t = this.time.now / 1000; autoWalk(this.p, this.p.spr, (BT().G.gender === 'f' ? 'tMeF' : BT().G.gender === 'n' ? 'tMeN' : 'tMe'), t); autoWalk(this.d, this.d.spr, 'tDream', t); }
    if (!busy) this.interact();
  }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  move(dt: number) {
    const k = this.keys, h = BT().held; const ax = (k.D.isDown || k.RIGHT.isDown || h('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || h('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || h('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || h('up') ? 1 : 0);
    const len = Math.hypot(ax, ay) || 1, sp = (k.SHIFT.isDown || h('dash') ? 620 : 420) * dt; if (ax || ay) { this.p.fx = ax / len; this.p.fy = ay / len; }
    const nx = this.p.x + ax / len * sp, ny = this.p.y + ay / len * sp;
    if (!this.blocked(nx, this.p.y, 22)) this.p.x = Phaser.Math.Clamp(nx, 30, WW - 30);
    if (!this.blocked(this.p.x, ny, 22)) this.p.y = Phaser.Math.Clamp(ny, 60, WH - 20);
    this.p.spr.y = this.p.y + ((ax || ay) ? Math.sin(this.time.now / 70) * 3 : 0);
  }
  blocked(x: number, y: number, r: number) { return this.solid.some(b => x + r > b.x && x - r < b.x + b.w && y > b.y && y - 6 < b.y + b.h); }
  followDream(dt: number) { if (!this.d.follow) return; const tx = this.p.x - this.p.fx * 90 - 40, ty = this.p.y - this.p.fy * 60 + 10; const dd = Math.hypot(tx - this.d.x, ty - this.d.y); if (dd > 20) { this.d.x += (tx - this.d.x) * Math.min(1, dt * 3); this.d.y += (ty - this.d.y) * Math.min(1, dt * 3); } }

  interact() {
    const bt = BT(), p = this.p; let near: any = null, label = '';
    if (this.state === 'arrive' && Math.hypot(p.x - this.d.x, p.y - this.d.y) < 220) { this.meet(); return; }
    for (const n of this.npcs) if (Math.hypot(n.x - p.x, n.y - p.y) < 130) { near = n; label = '和' + n.name + '说话'; }
    for (const q of this.props) { if (q.done) continue; if ((q.k === 'cat' && quest('gran') !== 'asked') || (q.k === 'notebook' && quest('guard') !== 'asked')) continue; if (Math.hypot(q.x - p.x, q.y - p.y) < q.r) { if (q.k === 'bee') { this.getBee(q); return; } near = q; label = ({ board: '看告示栏', ring: '捞小鸭摊', cracker: '拉炮摊（英式冷笑话）', shoot: '射击摊', food: '热饮摊', gift: '礼品摊 · 商店', cat: '抱起那只猫', notebook: '捡起笔记本', secret: '……这条小巷里有光？' } as any)[q.k]; } }
    this.prompt.setVisible(!!near).setText(label + '  ·  E');
    if (near && (Phaser.Input.Keyboard.JustDown(this.keys.E) || this.edge('act'))) this.use(near);
  }
  shop: Shop | null = null;
  async use(t: any) {
    const bt = BT(), tok = this.tok; this.busy = true; this.prompt.setVisible(false);
    if (t.lines) { const n = t as Npc; if (!(await this.questTalk(n))) { await bt.say(n.lines[Math.min(n.i, n.lines.length - 1)]); n.i++; } if (n.testimony) { bt.G.testimony = Array.from(new Set([...(bt.G.testimony || []), n.testimony])); bt.save(); if (n.i === 1) bt.UI.toast('记下了证词', n.name); } }
    else if (t.k === 'board') { await bt.say(['sys|【城市小知识】1830 年，世界上第一条城际客运铁路从曼彻斯特开出，起点就是 Liverpool Road 站。', 'sys|【城市传说】冬至前后最长的那几夜，若市政厅钟楼的大钟停止跳动，曼彻斯特将被大雪永远掩埋。', 'yao|钟也会「跳动」？那它就是一个靠时钟信号运行的系统嘛。']); bt.addClue('legend'); t.done = true; }
    else if (t.k === 'food') { if (quest('busk') === 'asked' && !bt.hasItem('juice')) { await bt.say(['|热饮摊。', 'me|再要一杯热苹果汁，带走。（5 金币）']); if ((bt.G.coins || 0) >= 5) { bt.coins(-5); bt.giveItem('juice'); } else await bt.say(['|……钱不够。去捞小鸭或者找找蜜蜂吧。']); } else { await bt.say(['|热饮摊（无酒精版）。', 'yao|两杯热苹果汁，谢谢。……我请。', 'me|下次我请。', 'yao|那说好了。']); if (!bt.hasItem('cocoa')) bt.giveItem('cocoa'); } }
    else if (t.k === 'gift') { if (!this.giftTalked) { this.giftTalked = true; await bt.say(['|礼品摊上摆满了蜜蜂图案的毛线帽。', 'yao|曼城的蜜蜂到处都是。你要是能找齐藏在城里的八只，我就……请你吃辣椒炒肉。', 'me|那是奖励还是惩罚？']); } if (!bt.alive(tok)) return; this.busy = false; this.openShop('圣诞礼品摊', '「看看吧，都是保暖的好东西。」', [{ k: 'beehat', price: 60 }, { k: 'warmer', price: 50 }, { k: 'candy', price: 10 }, { k: 'cocoa', price: 15 }, { k: 'twinThread', price: 75 }]); return; }
    else if (t.k === 'secret') { if (!quest('secret')) { quest('secret', 1); bt.addAch('shopper'); await bt.say(['|小巷尽头有一扇挂着红灯笼的小门。', '|老陈：……能找到这儿的，都不是普通客人。', '|老陈：钟停之前，我得把这些东西卖给用得上的人。', 'yao|……我开学就住在唐人街旁边，三个月了都不知道有这家店。']); } if (!bt.alive(tok)) return; this.busy = false; this.openShop('老陈的杂货铺', '「冰、火、灯、时间——这里都有一点。」', [{ k: 'sword2', price: 80 }, { k: 'sword3', price: 160, need: 'sword2' }, { k: 'lantern2', price: 70 }, { k: 'keychain', price: 90 }, { k: 'bell', price: 70 }, { k: 'frostRing', price: 90 }, { k: 'emberCharm', price: 90 }, { k: 'glassHeart', price: 120 }]); return; }
    else if (t.k === 'cat') { t.done = true; t.spr.setVisible(false); quest('gran', 'cat'); await bt.say(['|一只橘猫缩在雪堆里，项圈上写着 Biscuit。', 'yao|找到了！快抱回去给奶奶。']); }
    else if (t.k === 'notebook') { t.done = true; t.spr.setVisible(false); quest('guard', 'found'); await bt.say(['|一本被雪埋了一半的皮面笔记本。封面写着：钟楼值夜记录。']); }
    else if (t.k === 'shoot') { if (this.state !== 'arrive' && !t.said) { t.said = true; await bt.say(['yao|射击摊！打准一点，别打到我的纸板。', 'me|……为什么会有你的纸板？', 'yao|刚才老板给我画的。像吧？']); } if (!bt.alive(tok)) return; this.busy = false; this.startMini(new Gallery(this)); return; }
    else if (t.k === 'cracker') { if (this.state === 'arrive') await bt.say(['|摊位还没开张。']); else { if (!t.said) { t.said = true; await bt.say(['yao|英国人过圣诞都要拉这个。来，一人拉一头。', 'me|会炸吗？', 'yao|就「啪」一声。里面还有纸皇冠和冷笑话。']); } if (!bt.alive(tok)) return; this.busy = false; this.startMini(new Crackers(this)); return; } }
    else if (t.k === 'ring') { if (this.state === 'arrive') await bt.say(['|摊位上的老板在打瞌睡。']); else { if (!bt.alive(tok)) return; this.busy = false; this.startMini(new RingToss(this)); return; } }
    if (!bt.alive(tok)) return; this.busy = false;
  }
  giftTalked = false;
  openShop(title: string, greet: string, goods: any[]) { this.shop = new Shop(this, title, greet, goods, () => { this.shop = null; this.mini = null; this.obj.setVisible(true); }); this.mini = this.shop; this.obj.setVisible(false); }
  async questTalk(n: Npc): Promise<boolean> {
    const bt = BT(), q = quest;
    if (n.key === 'nGran') { const s = q('gran');
      if (!s && n.i >= 1) { await bt.say(['|奶奶：……小姑娘，你们有没有看到一只橘猫？叫 Biscuit。', '|奶奶：雪一下大，它就跑不见了。它最怕冷了。', 'yao|我们帮您找！']); q('gran', 'asked'); return true; }
      if (s === 'cat') { await bt.say(['|奶奶把猫抱在怀里，眼眶一下子红了。', '|奶奶：谢谢你们……这条围巾是我给自己织的，你拿着吧，今晚会很冷。', '|奶奶：要是雪下大了，来运河边找我。我那儿有火。']); q('gran', 'done'); bt.giveItem('scarf'); bt.coins(30); this.kindCheck(); return true; } }
    if (n.key === 'nBusk') { const s = q('busk');
      if (!s && n.i >= 1) { await bt.say(['|艺人：……手冻僵了，弹不动了。', '|艺人：要是有杯热苹果汁就好了。热饮摊就在边上，可我走不开——一走开，地方就被占了。']); q('busk', 'asked'); return true; }
      if (s === 'asked' && bt.hasItem('juice')) { bt.takeItem('juice'); await bt.say(['|艺人捧着杯子，长长地呼出一口白气。', '|艺人：……活过来了。', '|艺人：广场那边今晚有音乐会。我会去的——给你们伴奏。']); q('busk', 'done'); bt.coins(20); this.kindCheck(); return true; } }
    if (n.key === 'nChef') { const s = q('chef');
      if (!s && n.i >= 1) { await bt.say(['|老板：那个弹吉他的小伙子，每晚都在市集弹到半夜，从来不吃饭。', '|老板：你们要是帮他一把，跟他说我这儿给他留了碗面。']); q('chef', 'asked'); return true; }
      if (s === 'asked' && q('busk') === 'done') { await bt.say(['|老板：听说你们给他买了热饮？好孩子。', '|老板：这张饭票拿着。今晚要是出什么事，来我店里——我会给你们留一盏灯。']); q('chef', 'done'); bt.giveItem('coupon'); bt.coins(20); this.kindCheck(); return true; } }
    if (n.key === 'nGuard') { const s = q('guard');
      if (!s && n.i >= 1) { await bt.say(['|守夜人：我的值夜记录本掉在北边了……里面记着这几年钟楼每一次的异常。', '|守夜人：老了，眼睛不好使。']); q('guard', 'asked'); return true; }
      if (s === 'found') { await bt.say(['|守夜人翻开本子，指着九月的一页：「9 月 20 日 03:17，钟停一秒。旁边有个拖着行李箱的女孩，看着像刚下飞机的新生。」', 'yao|……', '|守夜人：这本子你们拿着吧。我总觉得，你们比我更需要它。']); q('guard', 'done'); bt.giveItem('notebook'); bt.coins(20); return true; } }
    return false;
  }
  kindCheck() { const q = quest; if (q('gran') === 'done' && q('busk') === 'done' && q('chef') === 'done') BT().addAch('kind'); }
  getBee(q: any) { const bt = BT(); q.done = true; this.tweens.add({ targets: q.spr, y: q.y - 120, alpha: 0, duration: 500 }); this.bees++; bt.AU.sfx('pickup', .7); bt.UI.toast('曼彻斯特蜜蜂', this.bees + ' / 8'); bt.coins(15); if (this.bees === 8) { bt.addAch && bt.addAch('bees'); bt.giveItem('badge'); bt.bark('八只全找到了？！……辣椒炒肉，我请。'); } }
  async meet() {
    const bt = BT(), tok = this.tok; this.state = 'met'; this.busy = true; this.prompt.setVisible(false);
    { const a = (bt.G.arrive ?? 23 * 60 + 48) % 1440, hm = String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0'); bt.AU.sfx('whistleFar', .9); await bt.stage([['st1', ['|' + (a < 23 * 60 + 48 ? `${hm} · Oxford Road 站。电子屏在闪：因大雪，23:48 的末班车已提前发车。站台上只剩下两个人。` : `${hm} · Oxford Road 站。末班车刚刚开走，站台上只剩下两个人。`), 'yao|你也是来赶末班车的？', 'me|……我看起来像赶上了吗？', 'yao|不像。像刚跑完马拉松，发现终点线被人搬走了。'], 'station']]); } if (!bt.alive(tok)) return;
    await bt.say([...((bt.who ? bt.who() : { robo: true }).robo ? ['yao|等等——你是 Robotics 的吧？控制课坐第三排那个。', 'me|……你怎么知道？', 'yao|每周三的 lab，你都坐同一张桌子。想不注意都难。'] : (bt.who && bt.who().uom === false ? ['yao|等等——你不是曼大的吧？刚才在实验室帮人修电路板的那个？', 'me|……你怎么知道？', 'yao|我在隔壁桌收东西。看你对着电路板叹了一晚上气，想不注意都难。', 'yao|' + bt.who().school + ' 的？大老远来曼城，还帮朋友修电路板，挺仗义的。'] : ['yao|等等——你不是我们 Robotics 的吧？刚才在实验室帮人修电路板的那个？', 'me|……你怎么知道？', 'yao|我在隔壁桌收东西。看你对着电路板叹了一晚上气，想不注意都难。', 'yao|' + (bt.who ? bt.who().major : '') + ' 的？跨专业来修电路板，挺勇的。'])), 'yao|九月刚到曼城。在曼大的第一个学期、在曼城的第一个圣诞、第一次错过末班车——今晚全是第一次。', 'yao|叫我 Dream 就行。我名字的第二个字是「梦」，翻成英文就是 dream。', 'yao|我明早六点的飞机回家。打车软件说前面还排着一百四十个人……', 'yao|现在只剩一个办法：Piccadilly 凌晨 04:36 还有一班去机场的夜车。', 'yao|大路全被雪堵死了，得自己穿过整座城走过去。……你要不要一起？两个人走，总比一个人强。']); if (!bt.alive(tok)) return;
    await bt.stage([['st2', ['|她从口袋里摸出一块怀表看了一眼。表针停在 03:17。']]]); if (!bt.alive(tok)) return;
    bt.prop('watch'); await bt.say(['yao|……别看，坏了，懒得修。']); bt.prop(null); if (!bt.alive(tok)) return;
    await bt.show('mk'); if (!bt.alive(tok)) return; await bt.say(['yao|不过离 04:36 还早，先陪我逛逛圣诞市集？就在东北边。我请你捞小鸭。']);
    if (!bt.alive(tok)) return;
    { const c = await bt.choose(['好啊，反正也走不了。', '……你请客的话。', '先说好，我捞小鸭很菜。']); if (!bt.alive(tok)) return; bt.G.cho = bt.G.cho || {}; bt.G.cho.meet = c; bt.save();
      await bt.say([['yao|爽快。走！', 'yao|……你这人，第一句话就谈钱。行，我请。', 'yao|没事，我也很菜。菜鸡互啄，公平。'][c]]); if (!bt.alive(tok)) return; bt.show(null); } bt.addClue('watch'); bt.addMem('ticket'); bt.about('xmas', 'watch'); this.d.follow = true; this.busy = false; this.setObj(TODUCK); if (bt.sub) bt.sub.set('town', 'met');
  }
  helpOk() { return !!this.mini?.help && this.mini.done !== true && this.mini.mode !== 'end'; }
  helpStep() { this.mini?.help?.(); }
  skipGame() {
    const m = this.mini; if (m) { if (m.done === true || m.mode === 'end' || m === this.shop) return null; return () => { if (m.end) m.end(); else m.finish(); }; }
    if (this.busy) return null;
    return { go: () => { if (this.state === 'arrive') this.meet(); else { this.prompt.setVisible(false); this.startMini(new RingToss(this)); } } };
  }
  startMini(m: any) { this.mini = m; this.prompt.setVisible(false); this.obj.setVisible(false); }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>E</b> 互动'); }
  endMini() { BT().touchLabels && BT().touchLabels(TOWN_TL); this.mini = null; this.obj.setVisible(true); }
  async afterRing(won: string[], mine = false) {
    const bt = BT(), tok = this.tok; this.busy = true; if (bt.hall) { bt.hall.end({ note: mine ? '金色小鸭是你亲手捞上来的！' : '金色小鸭还是 Dream 顺手拿的。' }); return; }
    await bt.say(mine
      ? ['|你把金色小鸭稳稳地拉上了岸，赢得光明正大。老板瞪圆了眼睛：「这只……十几年没人捞上来过！」', '|老板：不行不行，镇摊之宝不能拿走，换个别的——', 'yao|牌子上写着：捞到什么就送什么！', '|老板反悔了，绕过水槽就来抢。Dream 一把抱起小鸭。', 'yao|明明是我们赢的！跑！']
      : ['|老板一回头，正好看见 Dream 伸手把那只金色小鸭直接「请」出了水槽。', '|老板：喂！你们俩——', 'yao|跑！', 'me|是你作弊的！', 'yao|那也是我们一起赢的！快跑——']);
    if (!bt.alive(tok)) return; bt.addMem('ring'); bt.bond && bt.bond(mine ? 6 : 3); if (mine) { bt.addAch && bt.addAch('goldduck'); bt.coins && bt.coins(60); bt.bark('真·镇摊之宝！默契 +6 · 金币 +60'); }
    if (bt.sub) bt.sub.set('town', mine ? 'mine' : 'dream'); await this.candy(mine);
  }
  // hiding behind the sweet stall
  async candy(mine: boolean) {
    const bt = BT(), tok = this.tok; this.busy = true; await bt.fade(0, .5); if (!bt.alive(tok)) return;
    await bt.say([...(mine ? ['|你们一头钻进隔壁糖果摊的帆布后面。摊主是个戴圣诞帽的老奶奶，刚才的事她全看见了。', '|奶奶：赢了就是赢了，他还想赖账。躲这儿，我帮你们。'] : ['|你们一头钻到隔壁糖果摊的帆布后面。摊主是个戴圣诞帽的老奶奶，看了你们一眼，什么都没问。']), '|她把一大盘被撞乱的糖果推过来：「老板要是找来，你们就装作一直在帮我理糖果。」', 'yao|……成交。', '|（消消乐：交换相邻的两块，横竖连成 3 个一样的就消掉。每关上方有目标和步数，8 关全部完成就能走。）']); if (!bt.alive(tok)) return;
    { const r = await requireMini(this, 'match'); if (!bt.alive(tok)) return; await bt.say([/奶奶放过|let you off/i.test(String(r.msg || '')) ? 'yao|奶奶摆摆手说剩下的她自己来，还往我们口袋里塞了两颗拐杖糖。' : r.score > 6000 ? 'yao|奶奶说她摆了四十年糖果摊，没见过这么快的。' : 'yao|理完了。奶奶塞给我们两颗拐杖糖。', '|帆布一掀，老板探进头来：「看见两个抱着鸭子的没有？」', '|奶奶头也不抬：「没有。这两个孩子一直在帮我理糖果。」', '|老板挠挠头，往运河那边追去了。', mine ? 'yao|小鸭是我们的了。……走，趁现在！' : 'yao|……走，趁现在！']); if (!bt.alive(tok)) return; }
    await bt.fade(1, .5); if (!bt.alive(tok)) return; bt.nextCh(2);
  }
}

// ================= hook-a-duck, Gold Miner style: the hook swings by itself, press to shoot it out and reel a duck in =================
const TOWN_TL = { jump: null, shoot: null, dash: null, act: '互动', tactic: null, throw: null, finisher: null, swap: null, swappos: null };
class RingToss {
  art!: MiniArt;
  s: Town; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; info: Phaser.GameObjects.Text; tags: Phaser.GameObjects.Text[] = [];
  ducks: { x: number; y: number; v: number; name: string; item: string; w: number; gold?: boolean; won?: boolean; bob: number; tv?: number; next?: number; dive?: number; diveIn?: number; wary?: number; yb?: number; yo?: number; cd?: number; dash?: number }[] = []; goldMine = false;
  ox = 960; oy = 250; ang = 0; len = 90; tension = 0; yankIn = 0; shake = 0; tLab!: Phaser.GameObjects.Text; mode: 'swing' | 'out' | 'back' = 'swing'; held: any = null; tries = 8; score = 0; won: string[] = []; done = false; tm = 0; tapQ = false;
  constructor(s: Town) {
    this.s = s; const W = 1920, H = 1080; BT().touchLabels && BT().touchLabels({ ...TOWN_TL, act: null, jump: '放钩', joy: false });
    this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(20000);
    this.c.add(s.add.rectangle(0, 0, W, H, 0x2a1a4a).setOrigin(0));
    this.art = new MiniArt(s, ['mini_pond', 'booth'], a => { const b = a.full('booth'); b.setPosition(0, -330); a.shade(0x0c0824, .3, 0, 0, W, 420); a.full('mini_pond'); a.still('ptable', W / 2, this.oy + 168, 104); a.still('pawn', W / 2, 180, 100); const u = s.add.container(0, 0); a.back.add(u); a.kit.into = u; }, this.c);
    this.g = s.add.graphics(); this.c.add(this.g);
    const F = (size: number, color: string) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: size + 'px', color, stroke: '#1a1030', strokeThickness: 5 });
    this.c.add(alive(s.add.image(this.ox - 120, this.oy + 6, (BT().G.gender === 'f' ? 'tMeF' : BT().G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, 1).setScale(.8), { hop: true }));
    this.c.add(alive(s.add.image(this.ox + 130, this.oy + 6, 'tDream').setOrigin(.5, 1).setScale(.8), { hop: true }));
    this.t = s.add.text(W / 2, 925, '捞小鸭 · 鱼钩自己左右摆，摆到想要的鸭子那边按 J（手机：点屏幕）· 越大的奖品拉得越慢', F(26, '#ffe7b0')).setOrigin(.5, 0); this.c.add(this.t);
    this.info = s.add.text(960, 985, '', F(32, '#ffffff')).setOrigin(.5, 0); this.c.add(this.info);
    const D = (name: string, item: string, w: number, gold = false) => this.ducks.push({ x: 0, y: 0, v: 0, name, item, w, gold, bob: Math.random() * 6 });
    D('糖果', 'candy', 1); D('暖手宝', 'warmer', 1.6); D('热可可券', 'cocoa', 1.2); D('白羊座钥匙扣', 'keychain', 1.8); D('金色小鸭（镇摊之宝）', 'ringmem', 2.6, true); D('小铃铛', 'bell', 2.2); D('糖果', 'candy', 1); D('蜜蜂毛线帽', 'beehat', 2.4);
    const spots = [[300, 520], [620, 670], [960, 540], [1300, 680], [1620, 520], [460, 770], [1140, 780], [1500, 790]]; Phaser.Utils.Array.Shuffle(spots);
    this.ducks.forEach((d, i) => { d.x = spots[i][0]; d.y = spots[i][1]; d.v = (Math.random() < .5 ? -1 : 1) * (30 + Math.random() * 40); });
    for (let i = 0; i < this.ducks.length; i++) { const tx = s.add.text(0, 0, '', F(22, '#ffffff')).setOrigin(.5); this.tags.push(tx); this.c.add(tx); }
    this.tLab = s.add.text(0, 0, '', F(24, '#ffffff')).setOrigin(.5).setVisible(false); this.c.add(this.tLab);
    this.c.add(s.add.zone(0, 0, W, H).setOrigin(0).setInteractive().on('pointerdown', () => { this.tapQ = true; }));
    BT().keyLegend && BT().keyLegend('<b>J</b> 放钩（鱼钩自己左右摆）');
    BT().bark('鱼钩自己在摆，对准了就按 J 甩出去。八次机会！');
  }
  tip() { return { x: this.ox + Math.sin(this.ang) * this.len, y: this.oy + Math.cos(this.ang) * this.len }; }
  update(dt: number) {
    const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT(); this.tm += dt;
    for (const d of this.ducks) { if (d.won || d === this.held) continue;
      if (d.gold) { // the prize duck is the liveliest thing in the pool: it wanders, dashes, feints, hops lanes, dives, and shies away from a hook coming at it
        if (d.yb === undefined) d.yb = d.y; d.cd = Math.max(0, (d.cd ?? 0) - dt); d.dash = Math.max(0, (d.dash ?? 0) - dt);
        d.next = (d.next ?? 0) - dt;
        if (d.next <= 0) { const r = Math.random(), sp = 1 + (d.wary || 0) * .25;
          if (r < .22) { d.dash = .4; d.tv = (Math.random() < .5 ? -1 : 1) * 460 * sp; d.next = .45; bt.AU.sfx('bubble', .4); } // sudden dash
          else if (r < .4) { d.tv = -Math.sign(d.v || 1) * (120 + Math.random() * 160) * sp; d.v *= .2; d.next = .5 + Math.random() * .5; } // stop dead and turn back
          else if (r < .55) { d.tv = 0; d.next = .35 + Math.random() * .4; } // hold still for a moment, as if it is watching you
          else { d.tv = (Math.random() < .5 ? -1 : 1) * (70 + Math.random() * 190) * sp; d.next = .6 + Math.random() * .9; }
          if (Math.random() < .45) d.yo = Phaser.Math.Clamp((d.yo ?? 0) + (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 60), -110, 110); } // hop to another lane
        // shy: a hook heading its way makes it bolt sideways (not always, and not again straight away)
        if (this.mode === 'out' && !d.cd) { const p = this.tip(); if (Math.abs(p.x - d.x) < 200 && d.y - p.y < 260 && d.y - p.y > 0) { d.cd = 2.6; if (Math.random() < .55 + (d.wary || 0) * .1) { d.dash = .35; d.tv = Math.sign(d.x - p.x || 1) * 420; d.yo = Phaser.Math.Clamp((d.yo ?? 0) + (Math.random() < .5 ? -70 : 70), -110, 110); bt.AU.sfx('whoosh', .4); } } }
        d.v += ((d.tv ?? d.v) - d.v) * Math.min(1, dt * (d.dash ? 9 : 3));
        const ty = d.yb + (d.yo ?? 0) + Math.sin(this.tm * 2.3 + d.bob) * 18; d.y += (ty - d.y) * Math.min(1, dt * 4);
        d.diveIn = (d.diveIn ?? 3 + Math.random() * 3) - dt; if (d.diveIn <= 0 && !(d.dive! > 0)) { d.dive = .9 + Math.random() * .6; d.diveIn = 3.5 + Math.random() * 3.5; } if (d.dive! > 0) d.dive! -= dt; }
      d.x += d.v * dt; if (d.x < 180 || d.x > 1740) { d.v *= -1; if (d.tv) d.tv *= -1; d.x = Phaser.Math.Clamp(d.x, 180, 1740); } }
    if (!this.done) {
      if (this.mode === 'swing') { this.ang = Math.sin(this.tm * 1.9) * 1.2; const fire = JD(k.J) || this.s.edge('shoot') || this.s.edge('jump') || this.tapQ; this.tapQ = false;
        if (fire && this.tries > 0) { this.mode = 'out'; this.tries--; bt.AU.sfx('uiSelect'); } }
      else if (this.mode === 'out') { this.len += 1000 * dt; const p = this.tip();
        const hit = this.ducks.find(d => !d.won && !(d.gold && (d.dive ?? 0) > 0) && Math.hypot(d.x - p.x, d.y - 10 - p.y) < 56);
        if (hit) { this.held = hit; this.mode = 'back'; bt.AU.sfx(hit.gold ? 'perfect' : 'pickup', .6); if (hit.gold) { this.tension = 0; this.yankIn = .6; bt.bark('钩住金色小鸭了！按住 J 收线；它会猛拽，线变红就松手，不然线会断！'); bt.keyLegend && bt.keyLegend('<b>按住 J</b> 收线 · 线变红就<b>松手</b>，别让它断'); } }
        else if (p.x < 80 || p.x > 1840 || p.y > 900) { this.mode = 'back'; bt.AU.sfx('miss', .4); } }
      else if (this.held && this.held.gold) { const d = this.held, pull = k.J.isDown || this.s.input.activePointer.isDown; this.tapQ = false;
        this.yankIn -= dt; if (this.yankIn <= 0) { this.yankIn = .7 + Math.random() * .9; this.tension += 12 + Math.random() * 10; this.len += 26; this.shake = .25; bt.AU.sfx('swish', .7); }
        if (pull) { this.len -= 300 * dt; this.tension += 30 * dt; } else { this.len += 50 * dt; this.tension = Math.max(0, this.tension - 60 * dt); }
        this.len = Math.min(this.len, 760); this.shake = Math.max(0, (this.shake || 0) - dt);
        const p = this.tip(), j = (this.shake || 0) > 0 ? Math.sin(this.tm * 60) * 10 : 0; d.x = p.x + j; d.y = p.y + 30;
        if (EASY) this.tension = Math.min(96, this.tension); // guest edition: the line never snaps
        if (this.tension >= 100) { // snap! the duck flops back into the pond, warier than before
          this.held = null; this.tension = 0; d.wary = (d.wary || 0) + 1; d.y = Phaser.Math.Clamp(d.y + 120, 520, 790); d.x = Phaser.Math.Clamp(d.x, 200, 1720); d.v = (Math.random() < .5 ? -1 : 1) * 200; d.next = 0; d.dive = 1.1;
          this.s.cameras.main.shake(180, .006); bt.AU.sfx('break', .8); bt.AU.sfx('lose', .6); bt.bark(['啪——线断了！金色小鸭扑腾着逃回水里，好像更警惕了。', '又断了！它游得更快了……下次早点松手。', '线又断了。Dream：「……要不，我来？」'][Math.min(2, d.wary - 1)]); bt.keyLegend && bt.keyLegend('<b>J</b> 放钩（鱼钩自己左右摆）'); }
        else if (this.len <= 90) { this.len = 90; this.mode = 'swing'; this.collect(); bt.keyLegend && bt.keyLegend('<b>J</b> 放钩（鱼钩自己左右摆）'); } }
      else { const sp = this.held ? 1000 / this.held.w : 1300; this.len -= sp * dt; if (this.held) { const p = this.tip(); this.held.x = p.x; this.held.y = p.y + 30; }
        if (this.len <= 90) { this.len = 90; this.mode = 'swing'; if (this.held) this.collect(); else if (this.tries <= 0) this.finish(); else bt.bark(Phaser.Utils.Array.GetRandom(['空的！等钩子摆到鸭子那边再按。', '差一点！钩子是直着甩出去的，看准方向。', '鸭子会游，提前一点点按。'])); } }
    }
    this.draw();
  }
  // one press puts the hook on the golden duck (then on the others) and reels it in
  help() { if (this.done) return; if (this.held) { this.tension = 0; this.len = Math.max(60, this.len - 220); return; } if (this.mode !== 'swing') return; if (this.goldMine) { this.finish(); return; }
    const d = this.ducks.find(q => q.gold)!; d.dive = 0; this.ang = Math.atan2(d.x - this.ox, d.y - this.oy); this.len = Math.hypot(d.x - this.ox, d.y - this.oy); this.held = d; this.mode = 'back'; this.tension = 0; this.yankIn = .6; this.tries = Math.max(0, this.tries - 1); BT().AU.sfx('perfect', .6); }
  collect() { const bt = BT(), d = this.held; this.held = null; d.won = true; this.score += { candy: 50, cocoa: 60, warmer: 120, keychain: 150, bell: 200, beehat: 200, ringmem: 400 }[d.item as 'candy'] || 50; this.won.push(d.item); if (d.gold) { this.goldMine = true; bt.bark('镇摊之宝！老板的下巴掉下来了。Dream 在旁边疯狂鼓掌。'); if (this.tries <= 0 || this.ducks.every(x => x.won)) this.finish(); return; } bt.bark(Phaser.Utils.Array.GetRandom(['捞到了：' + d.name + '！', d.name + '！手感不错嘛！', '可以啊，' + d.name + '归你了。'])); if (this.tries <= 0 || this.ducks.every(x => x.won)) this.finish(); }
  finish() {
    if (this.done) return; this.done = true; const bt = BT();
    if (!this.goldMine) { bt.bark('金色那只没捞到？……看我的——老板转过去了！'); const gold = this.ducks.find(d => d.gold)!; this.s.time.delayedCall(700, () => { gold.won = true; this.won.push('ringmem'); bt.AU.sfx('perfect', .6); }); }
    const items = this.won.filter(x => x !== 'ringmem'); items.forEach(k => bt.giveItem(k, true)); bt.coins(Math.round(this.score / 20)); if (bt.setDone('manc')) bt.addAch('setmanc');
    this.s.time.delayedCall(1700, () => { this.c.destroy(); this.s.endMini(); this.s.legend(); this.s.afterRing(this.won, this.goldMine); });
  }
  duck(x: number, y: number, s: number, gold: boolean, face: number) { const g = this.g, f = face < 0 ? -1 : 1; g.fillStyle(0x000000, .15).fillEllipse(x, y + 34 * s, 110 * s, 20 * s);
    g.fillStyle(gold ? 0xffc21a : 0xffe03a, 1).fillEllipse(x, y + 10 * s, 110 * s, 60 * s); g.fillTriangle(x - f * 55 * s, y, x - f * 80 * s, y - 14 * s, x - f * 48 * s, y + 18 * s);
    g.fillStyle(gold ? 0xffd860 : 0xffec7a, 1).fillEllipse(x - f * 6 * s, y + 2 * s, 60 * s, 26 * s); g.fillStyle(gold ? 0xffc21a : 0xffe03a, 1).fillCircle(x + f * 34 * s, y - 34 * s, 30 * s);
    g.fillStyle(0xff8a1a, 1).fillEllipse(x + f * 66 * s, y - 28 * s, 30 * s, 14 * s); g.fillStyle(0x1a1a2a, 1).fillCircle(x + f * 42 * s, y - 42 * s, 5 * s); g.fillStyle(0xffffff, 1).fillCircle(x + f * 44 * s, y - 44 * s, 2 * s);
    if (gold) { g.fillStyle(0xffffff, .9).fillCircle(x - f * 20 * s, y - 4 * s, 4 * s); g.fillCircle(x + f * 20 * s, y - 50 * s, 3 * s); } }
  draw() {
    const g = this.g; g.clear(); this.tags.forEach(t => t.setVisible(false));
    // stall: awning, pier, pond
    const art = this.art, on = art.ready; if (on) art.kit.begin(); else { g.fillStyle(0x3a2458, 1).fillRect(0, 120, 1920, 300); for (let i = 0; i < 24; i++) { g.fillStyle(i % 2 ? 0xffffff : 0xff3a4a, 1).fillRect(i * 80, 60, 80, 60); g.fillCircle(i * 80 + 40, 120, 40); }
    g.fillStyle(0x8a5a3a, 1).fillRect(700, this.oy, 520, 26); g.fillStyle(0x6a3a2a, 1).fillRect(720, this.oy + 26, 20, 140).fillRect(1180, this.oy + 26, 20, 140);
    g.fillStyle(0x2a6ab8, 1).fillRoundedRect(60, 420, 1800, 490, 40); g.fillStyle(0x4a9ae8, 1).fillRoundedRect(80, 440, 1760, 450, 30); }
    g.lineStyle(on ? 3 : 4, 0xbfe4ff, on ? .3 : .5); for (let i = 0; i < 18; i++) { const x = ((i * 110 + this.tm * 60) % (on ? 1700 : 1800)) + (on ? 90 : 60), y = 470 + (i % 5) * 85; g.lineBetween(x, y, x + 50, y); }
    if (!on) g.fillStyle(0x6a3a2a, 1).fillRect(0, 910, 1920, 170); if (!on) g.fillStyle(0x8a5a3a, 1).fillRect(0, 910, 1920, 14);
    // ducks + prize tags
    this.ducks.forEach((d, i) => { if (d.won && d !== this.held) return; const y = d.y + (d === this.held ? 0 : Math.sin(this.tm * 3 + d.bob) * 6), s = .7 + d.w * .15;
      if (d.gold && (d.dive ?? 0) > 0) { const g = this.g; for (let r = 0; r < 3; r++) g.lineStyle(3, 0xffe27a, .5 - r * .14).strokeEllipse(d.x, y + 30 * s, (60 + r * 30 + (1.1 - d.dive!) * 40) * s, (16 + r * 8) * s); this.tags[i].setPosition(d.x, y + 60 * s).setText('（潜下去了）').setColor('#ffd23a').setVisible(true); return; }
      if (d.gold && (d.dash ?? 0) > 0) { const g = this.g, dir = -Math.sign(d.v || 1); for (let k = 0; k < 4; k++) g.lineStyle(4, 0xffe9a0, .7 - k * .15).lineBetween(d.x + dir * (50 + k * 22) * s, y - 20 + k * 12, d.x + dir * (110 + k * 30) * s, y - 20 + k * 12); g.fillStyle(0xbfe8ff, .7); for (let k = 0; k < 5; k++) g.fillCircle(d.x + dir * (40 + Math.random() * 60), y + 26 * s + Math.random() * 10, 3 + Math.random() * 4); }
      if (on) { const k = art.kit, z = 78 * s; if (d !== this.held) k.put('r' + i, 'ripple', d.x, y + 26 * s, z); k.put('d' + i, d.gold ? 'duck1x' : 'duck0x', d.x, y + 30 * s, z).setFlipX(d.v < 0); } else this.duck(d.x, y, s, !!d.gold, d.v); this.tags[i].setPosition(d.x, y + 60 * s).setText(d.name).setColor(d.gold ? '#ffd23a' : '#ffffff').setVisible(true); });
    if (on) art.kit.end();
    // line and claw
    const p = this.tip(), tg = this.held && this.held.gold ? this.tension / 100 : 0;
    g.lineStyle(4 + tg * 2, tg > .7 ? 0xff4a3a : tg > .4 ? 0xffd23a : 0xffffff, .9).lineBetween(this.ox, this.oy, p.x, p.y);
    if (this.held && this.held.gold) { const bx = 1380, by = 300; g.fillStyle(0x1a1030, .85).fillRoundedRect(bx - 10, by - 40, 380, 80, 16); g.fillStyle(0x3a2a5a, 1).fillRoundedRect(bx, by, 360, 24, 12);
      g.fillStyle(tg > .7 ? 0xff4a3a : tg > .4 ? 0xffd23a : 0x6aff9a, 1).fillRoundedRect(bx, by, Math.max(24, 360 * tg), 24, 12); g.lineStyle(3, 0xff4a3a, 1).lineBetween(bx + 360 * .85, by - 6, bx + 360 * .85, by + 30);
      this.tLab.setPosition(bx + 180, by - 18).setText(tg > .7 ? '快松手！' : '线的张力').setColor(tg > .7 ? '#ff8a7a' : '#ffffff').setVisible(true); } else this.tLab.setVisible(false); g.fillStyle(0xdfe8ff, 1).fillCircle(this.ox, this.oy, 12);
    const a = this.ang, cs = Math.cos(a), sn = Math.sin(a); g.lineStyle(8, 0xdfe8ff, 1);
    g.lineBetween(p.x, p.y, p.x + (sn * 22 + cs * 20), p.y + (cs * 22 - sn * 20)); g.lineBetween(p.x, p.y, p.x + (sn * 22 - cs * 20), p.y + (cs * 22 + sn * 20));
    if (this.mode === 'swing' && !this.done && this.tries > 0) { g.lineStyle(3, 0xffe066, .5); for (let r = 140; r < 700; r += 40) g.lineBetween(this.ox + sn * r, this.oy + cs * r, this.ox + sn * (r + 18), this.oy + cs * (r + 18)); }
    for (let i = 0; i < 8; i++) { g.fillStyle(i < this.tries ? 0xffe066 : 0x4a3a6a, 1).fillCircle(80 + i * 46, 990, 16); }
    this.info.setText(this.done ? '' : `剩余 ${this.tries} 次    得分 ${this.score}    已捞到 ${this.won.length}`);
  }
}

// ================= Christmas crackers: pull one with Dream, then guess the punchline of the terrible joke inside =================
const JOKES: [string, string, string, string, string][] = [
  ['What do you call a snowman with a six-pack?', 'An abdominal snowman.', 'A cold athlete.', 'Frosty the gym bro.', 'abdominal（腹肌的）和 abominable snowman（传说里的雪怪）读起来几乎一样。'],
  ['What do you call an old snowman?', 'Water.', 'Grandpa Frost.', 'A retired snowman.', '雪人老了就化了——变成水。就这。英式冷笑话就是这么冷。'],
  ['Why did the turkey join the band?', 'Because it had the drumsticks.', 'Because it could carry a tune.', 'Because Christmas needed music.', 'drumstick 既是鼓槌，也是火鸡腿。'],
  ['What do you get if you cross a snowman with a vampire?', 'Frostbite.', 'A very pale snowman.', 'A cold-blooded monster.', 'frostbite（冻伤）= frost（霜）+ bite（咬）。吸血鬼会咬人嘛。'],
  ['Why is it getting harder to buy Advent calendars?', 'Their days are numbered.', 'They sell out in November.', 'The chocolate keeps vanishing.', 'their days are numbered 本来是"好日子不多了"；降临节日历上的日子又真的编了号。'],
  ['Why are Christmas trees so bad at knitting?', 'They always drop their needles.', "They haven't got any hands.", 'They are too busy being decorated.', 'needles 既是织毛衣的针，也是松针。drop a needle = 织漏一针 / 掉松针。'],
  ['What do elves learn at school?', 'The elf-abet.', 'How to wrap presents.', 'Toy engineering.', 'elf-abet 读起来就是 alphabet（字母表）。'],
  ['What do you call a cat on the beach at Christmas?', 'Sandy Claws.', 'A summer kitten.', "Santa's holiday pet.", 'Sandy Claws（沙滩上的爪子）读起来就是 Santa Claus。'],
  ['Why was the robot so tired after Christmas?', 'It had a hard drive.', 'Its battery was flat.', 'It wrapped too many presents.', 'hard drive 是硬盘，也可以是"一趟很累的车程"——圣诞回家的路上堵死了。'],
  ["Why don't robots ever panic?", 'They have nerves of steel.', 'They were never told how.', 'Their code has no fear.', 'nerves of steel 形容人很镇定——机器人的"神经"是真的钢做的。'],
  ["Riddle: what has keys but can't open a single lock?", 'A keyboard.', 'A broken door.', 'A lost caretaker.', '谜语：key 既是钥匙，也是键盘上的键。'],
  ['Riddle: what gets wetter the more it dries?', 'A towel.', 'The rain.', 'Manchester.', '谜语：毛巾帮别人擦干，自己越来越湿。（选 Manchester 也情有可原。）'],
];
class Crackers {
  art!: MiniArt;
  s: Town; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; q: Phaser.GameObjects.Text; opts: Phaser.GameObjects.Text[] = []; info: Phaser.GameObjects.Text; ex: Phaser.GameObjects.Text;
  list: typeof JOKES = []; round = 0; mode: 'pull' | 'bang' | 'ask' | 'reveal' | 'end' = 'pull'; bar = 0; tm = 0; sel = 0; order: number[] = []; right = 0; hats = 0; won = false; wait = 0; hatCol = [0xff4a5a, 0x4ac0ff, 0xffd23a, 0x6ad86a, 0xc87aff];
  constructor(s: Town) {
    this.s = s; const W = 1920, H = 1080; BT().touchLabels && BT().touchLabels({ ...TOWN_TL, act: null, shoot: '拉 / 选' }); this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(20000);
    this.c.add(s.add.rectangle(0, 0, W, H, 0x241436).setOrigin(0)); this.art = booth(s, .5, this.c); this.g = s.add.graphics(); this.c.add(this.g);
    const F = (size: number, color: string, extra: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: size + 'px', color, stroke: '#140a20', strokeThickness: 5, ...extra });
    this.c.add(alive(s.add.image(560, 540, (BT().G.gender === 'f' ? 'tMeF' : BT().G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, 1).setScale(1.3), { hop: true }));
    this.c.add(alive(s.add.image(1360, 540, 'tDream').setOrigin(.5, 1).setScale(1.3).setFlipX(true), { hop: true }));
    this.q = s.add.text(W / 2, 590, '', F(40, '#ffffff', { align: 'center', wordWrap: { width: 1500 } })).setOrigin(.5, 0); this.c.add(this.q);
    for (let i = 0; i < 3; i++) { const t = s.add.text(W / 2, 670 + i * 60, '', F(32, '#ffe7b0')).setOrigin(.5, 0); this.opts.push(t); this.c.add(t); }
    this.ex = s.add.text(W / 2, 860, '', F(28, '#bfe8ff', { align: 'center', wordWrap: { width: 1600 } })).setOrigin(.5, 0); this.c.add(this.ex);
    this.info = s.add.text(W / 2, 40, '', F(30, '#ffe7b0')).setOrigin(.5, 0); this.c.add(this.info);
    this.list = Phaser.Utils.Array.Shuffle(JOKES.slice()).slice(0, 5);
    BT().keyLegend && BT().keyLegend('<b>J</b> / <b>空格</b> 拉 · 确认 · <b>↑↓</b> 选答案');
    BT().bark('英国圣诞传统：两个人各拉一头，「啪」一声，抢到大半边的人拿纸皇冠和里面那个冷笑话。黄条走到中间绿色那格时按 J！');
  }
  update(dt: number) {
    const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT(); this.tm += dt; this.wait -= dt;
    const go = JD(k.J) || this.s.edge('shoot') || this.hgo, up = JD(k.UP) || JD(k.W) || this.s.edge('up'), down = JD(k.DOWN) || JD(k.S) || this.s.edge('down');
    const J = this.list[this.round]; this.hgo = false;
    if (this.mode === 'pull') { this.bar = Math.sin(this.tm * 2.6) ; if (go) { this.won = Math.abs(this.bar) < .28; this.mode = 'bang'; this.sel = 0; this.order = Phaser.Utils.Array.Shuffle([1, 2, 3]); this.wait = 1; bt.AU.sfx('boom', .5); this.s.cameras.main.shake(150, .006); if (this.won) this.hats++; } }
    else if (this.mode === 'bang') { if (this.wait <= 0) { this.mode = 'ask'; bt.bark(this.won ? '大半边是你的！纸皇冠戴上，笑话你来念。' : '大半边被 Dream 抢走了——她戴着皇冠，清了清嗓子给你念笑话。'); } }
    else if (this.mode === 'ask') { if (up) this.sel = (this.sel + 2) % 3; if (down) this.sel = (this.sel + 1) % 3;
      const kb = this.s.input.keyboard as any; for (let i = 0; i < 3; i++) { const key = kb.addKey(49 + i, false); if (JD(key)) { this.sel = i; this.pick(); } }
      if (go) this.pick(); }
    else if (this.mode === 'reveal') { if (go && this.wait <= 0) { this.round++; if (this.round >= this.list.length) { const hall = !!bt.hall; this.end(); if (hall) return; /* the arcade has already closed this scene */ } else { this.mode = 'pull'; this.tm = 0; this.ex.setText(''); } } }
    this.draw(J);
  }
  hgo = false;
  help() { if (this.mode === 'pull') { this.tm = 0; this.hgo = true; } else if (this.mode === 'ask') { this.sel = this.order.indexOf(1); this.pick(); } else if (this.mode === 'reveal') this.hgo = this.wait <= 0; }
  pick() { const bt = BT(), J = this.list[this.round], ok = this.order[this.sel] === 1; this.mode = 'reveal'; this.wait = .5;
    if (ok) { this.right++; bt.AU.sfx('perfect', .5); bt.coins(3); bt.bark(Phaser.Utils.Array.GetRandom(['……哈。哈哈。这个好冷。（但我笑了。）', '答对了。我们都输了。', '你怎么连这个都猜得到？你是英国人吗？', '对……我宣布这是今晚最烂的笑话。'])); }
    else { bt.AU.sfx('miss', .5); bt.bark('答案是「' + J[1] + '」。……不好笑对吧？这就对了。'); }
    this.ex.setText(J[4]); }
  async end() { const bt = BT(); this.mode = 'end'; bt.addKill && bt.addKill(160, 40, this.right * 80); if (bt.addAch && this.right >= 4) bt.addAch('cracker'); if (bt.hall) { bt.hall.end({ note: '猜中了 ' + this.right + ' / 5 个冷笑话' }); return; }
    await bt.say(['|五个拉炮拉完。你头上戴着 ' + this.hats + ' 顶纸皇冠，猜中了 ' + this.right + ' 个冷笑话。', 'yao|英国人每年圣诞都要听一遍这些笑话，然后一起翻白眼。这才是传统。', 'yao|……明年圣诞我们都毕业了。那今年多拉几个。']);
    if (!bt.alive(this.s.tok)) return; this.c.destroy(); this.s.endMini(); this.s.legend(); }
  draw(J: any) { const g = this.g; g.clear(); const W = 1920;
    this.info.setText(`第 ${Math.min(this.round + 1, 5)} / 5 个拉炮    猜中 ${this.right}    纸皇冠 ${this.hats}`);
    // string lights
    const art = this.art, on = art.ready; if (on) art.kit.begin(); else for (let i = 0; i < 24; i++) { const x = 40 + i * 80, y = 110 + Math.sin(i * .8) * 12; g.fillStyle(this.hatCol[i % 5], .6 + .4 * Math.sin(this.tm * 3 + i)).fillCircle(x, y, 9); }
    // the cracker between you
    const cy = 380, open = this.mode !== 'pull';
    // the rendered cracker: white paper tinted with this round's colour, gold bands on top; torn in two it is mirrored so that the winner holds the larger part
    const pic = (id: string, part: string, x: number, flip: boolean, col: number) => { for (const [k, c] of [['crkp', col], ['crkbx', 0xffffff]] as const) { const im = art.kit.put(id + k, k + part, x, cy + 58, 116).setTint(c).setFlipX(flip); im.setOrigin(flip ? 1 - im.originX : im.originX, im.originY); } };
    const piece = (x0: number, x1: number, col: number) => { if (on) return; g.fillStyle(col, 1).fillRoundedRect(x0, cy - 34, x1 - x0, 68, 16); g.fillStyle(0xffd23a, 1).fillRect(x0 + (x1 - x0) * .3, cy - 34, 10, 68).fillRect(x0 + (x1 - x0) * .7, cy - 34, 10, 68); };
    const col = this.hatCol[this.round % 5];
    if (!open) { piece(700, 1220, col); if (on) pic('w', '', 960, false, col); else g.fillStyle(0xffffff, .9).fillTriangle(690, cy - 50, 690, cy + 50, 650, cy).fillTriangle(1230, cy - 50, 1230, cy + 50, 1270, cy);
      // timing bar
      const bx = 660, bw = 600, by = 290; g.fillStyle(0x140a20, 1).fillRoundedRect(bx, by, bw, 26, 13); g.fillStyle(0x6ad86a, 1).fillRect(bx + bw / 2 - bw * .14, by, bw * .28, 26); g.fillStyle(0xffd23a, 1).fillCircle(bx + bw / 2 + this.bar * bw / 2, by + 13, 18);
      this.q.setText('黄点走到中间绿色那格时按 J——抢到大半边！'); this.opts.forEach(o => o.setText('')); }
    else { const big = this.won ? 0 : 1; piece(this.won ? 600 : 760, this.won ? 1010 : 900, col); piece(this.won ? 1060 : 910, this.won ? 1200 : 1320, col); if (on) { pic('a', 'A', this.won ? 900 : 1020, !this.won, col); pic('b', 'B', this.won ? 1010 : 910, !this.won, col); }
      if (this.mode === 'bang') { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 60 + (1 - Math.max(0, this.wait)) * 160; g.fillStyle(this.hatCol[i % 5], 1).fillCircle(1035 + Math.cos(a) * r, cy + Math.sin(a) * r, 8); } }
      const hx = this.won ? 560 : 1360; g.fillStyle(col, 1); for (let i = 0; i < 5; i++) g.fillTriangle(hx - 60 + i * 24, 236, hx - 48 + i * 24, 196, hx - 36 + i * 24, 236); g.fillRect(hx - 62, 234, 124, 18); void big;
      this.q.setText(J ? J[0] : '');
      this.opts.forEach((o, i) => { const idx = this.order[i]; const txt = J ? J[idx] : ''; const ok = idx === 1; let c = i === this.sel ? '#ffd47a' : '#c8d4f0';
        if (this.mode === 'reveal') c = ok ? '#8affb0' : i === this.sel ? '#ff8a8a' : '#6a7a9a'; o.setText((i === this.sel && this.mode === 'ask' ? '▶ ' : '   ') + (i + 1) + '. ' + txt).setColor(c); });
      if (this.mode === 'reveal' && this.wait <= 0) this.info.setText(this.info.text + '    （按 J 拉下一个）'); }
    if (on) art.kit.end();
  }
}

// ================= shooting gallery: weapons, weak points, friendlies, multiplier, ammo =================
class Gallery {
  s: Town; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; info: Phaser.GameObjects.Text; cx = 960; cy = 540; t = 40; wp = 0; mag = [6, 20, 4]; ammo = [6, 20, 4]; reserve = 48; rel = 0; cd = 0; recoil = 0; mult = 1; score = 0; hits = 0; shots = 0; tg: any[] = []; spawnT = 0; done = false; bolts: any[] = [];
  W = ['手枪 · 精准', '连发 · 快速', '弹射弩 · 反弹'];
  constructor(s: Town) {
    BT().touchLabels && BT().touchLabels({ ...TOWN_TL, act: null, shoot: '射击', dash: '装填', tactic: '换枪' }); this.s = s; this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(20000);
    this.c.add(s.add.rectangle(0, 0, 1920, 1080, 0x1a2a5a).setOrigin(0)); this.g = s.add.graphics(); this.c.add(this.g);
    this.c.add(s.add.text(960, 30, '射击摊 · 方向键/鼠标瞄准 · J/点击射击 · 1/2/3 换枪 · R 装填 · 别打到 Dream 的纸板和小朋友！', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#ffe7b0' }).setOrigin(.5, 0));
    this.info = s.add.text(60, 84, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffffff' }); this.c.add(this.info);
    s.input.on('pointermove', (p: any) => { if (this.done) return; this.cx = p.x; this.cy = p.y; });
    s.input.on('pointerdown', () => this.fire());
    BT().bark('射击摊！准确的一枪比乱打十枪更值钱——不过速度也算分。');
  }
  spawn() {
    const lane = Phaser.Math.Between(0, 3), y = [260, 430, 600, 770][lane], dir = lane % 2 ? -1 : 1; const r = Math.random();
    const kind = r < .12 ? 'friend' : r < .3 ? 'disc' : r < .42 ? 'armor' : 'duck';
    this.tg.push({ kind, x: dir > 0 ? -80 : 2000, y, v: dir * Phaser.Math.Between(220, 380) * (kind === 'disc' ? .6 : 1), ang: 0, hp: kind === 'armor' ? 1 : 1, face: Math.random() < .5 ? 1 : -1 });
  }
  fire() {
    if (this.done || this.rel > 0 || this.cd > 0) return; const bt = BT();
    if (this.ammo[this.wp] <= 0) { this.reload(); return; }
    this.ammo[this.wp]--; this.shots++; this.cd = [.25, .08, .45][this.wp];
    const spread = this.wp === 1 ? this.recoil * 60 : this.wp === 0 ? this.recoil * 10 : 0; this.recoil = Math.min(1, this.recoil + [.3, .18, .2][this.wp]);
    const x = this.cx + Phaser.Math.FloatBetween(-spread, spread), y = this.cy + Phaser.Math.FloatBetween(-spread, spread);
    bt.AU.sfx('shoot', .4);
    if (this.wp === 2) { this.bolts.push({ x: 960, y: 1000, vx: (x - 960) / .35, vy: (y - 1000) / .35, life: 1.2, b: 0 }); return; }
    this.hitAt(x, y, false);
  }
  hitAt(x: number, y: number, ric: boolean) {
    const bt = BT(); let hit = false;
    for (const t of this.tg) { if (t.dead) continue; const dx = x - t.x, dy = y - t.y;
      if (Math.hypot(dx, dy) < 56) { hit = true;
        if (t.kind === 'friend') { this.score -= 200; this.mult = 1; bt.bark('喂！那是我的纸板！'); t.dead = true; bt.AU.sfx('hurt', .5); }
        else if (t.kind === 'armor' && !ric) { bt.AU.sfx('block', .5); this.pop('叮——正面打不穿，用弹射弩从侧面！'); }
        else { let pts = 100; if (t.kind === 'disc') { const weak = Math.cos(t.ang) > .7 && Math.hypot(dx, dy) < 18; pts = weak ? 400 : 60; if (weak) this.pop('弱点！×4'); } if (t.kind === 'armor') pts = 350; if (ric) pts += 100;
          this.score += Math.round(pts * this.mult); this.mult = Math.min(5, this.mult + .25); this.hits++; t.dead = true; bt.AU.sfx('kill', .4); }
        break; } }
    if (!hit) this.mult = 1;
  }
  reload() { if (this.rel > 0 || this.reserve <= 0) return; this.rel = [1, 1.6, 1.3][this.wp]; BT().AU.sfx('gate', .3); }
  help() { const t = this.tg.find(q => !q.dead && q.kind !== 'friend' && q.x > 60 && q.x < 1860); if (!t) return; this.cx = t.x; this.cy = t.y; this.shots++; BT().AU.sfx('shoot', .4); t.ang = 0; this.hitAt(t.x, t.y, true); }
  pop(t: string) { BT().UI.toast('射击摊', t); }
  update(dt: number) {
    const s = this.s, k = s.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT(); if (this.done) return;
    this.t -= dt; this.cd -= dt; this.recoil = Math.max(0, this.recoil - dt * 1.6); this.spawnT -= dt;
    if (this.rel > 0) { this.rel -= dt; if (this.rel <= 0) { const need = this.mag[this.wp] - this.ammo[this.wp], got = Math.min(need, this.reserve); this.ammo[this.wp] += got; this.reserve -= got; } }
    const sp = 900 * dt; if (k.LEFT.isDown || k.A.isDown || bt.held('left')) this.cx -= sp; if (k.RIGHT.isDown || k.D.isDown || bt.held('right')) this.cx += sp; if (k.UP.isDown || k.W.isDown || bt.held('up')) this.cy -= sp; if (k.DOWN.isDown || k.S.isDown || bt.held('down')) this.cy += sp;
    this.cx = Phaser.Math.Clamp(this.cx, 0, 1920); this.cy = Phaser.Math.Clamp(this.cy, 120, 960);
    if (JD(k.ONE)) this.wp = 0; if (JD(k.TWO)) this.wp = 1; if (JD(k.THREE)) this.wp = 2; if (s.edge('tactic')) this.wp = (this.wp + 1) % 3; if (JD(k.R) || s.edge('dash')) this.reload();
    if (k.J.isDown || bt.held('shoot')) { if (this.wp === 1 || JD(k.J) || s.edge('shoot')) this.fire(); } else s.edge('shoot');
    if (this.spawnT <= 0) { this.spawnT = Phaser.Math.FloatBetween(.35, .8); this.spawn(); }
    for (const t of this.tg) { t.x += t.v * dt; t.ang += dt * 2.2; } this.tg = this.tg.filter(t => !t.dead && t.x > -120 && t.x < 2040);
    for (const b of this.bolts) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if ((b.y < 160 || b.y > 900) && b.b < 1) { b.vy *= -1; b.b++; } if ((b.x < 0 || b.x > 1920) && b.b < 1) { b.vx *= -1; b.b++; } for (const t of this.tg) if (!t.dead && Math.hypot(b.x - t.x, b.y - t.y) < 50) { this.hitAt(t.x, t.y, b.b > 0 || t.kind === 'armor' && Math.sign(b.vx) !== Math.sign(t.v)); b.life = 0; } }
    this.bolts = this.bolts.filter(b => b.life > 0);
    if (this.t <= 0 || (this.reserve <= 0 && this.ammo.every(a => a <= 0))) this.finish();
    this.draw();
  }
  finish() {
    this.done = true; const bt = BT(); const acc = this.shots ? this.hits / this.shots : 0;
    bt.G.shootBest = Math.max(bt.G.shootBest || 0, this.score); if (bt.G.run) bt.G.run.shoot = Math.max(bt.G.run.shoot || 0, this.score);
    const steady = this.score >= 2500 || acc >= .7; if (steady) bt.giveItem('steady'); bt.coins(Math.max(0, Math.round(this.score / 40)));
    bt.save();
    bt.say(['|得分 ' + this.score + '，命中率 ' + Math.round(acc * 100) + '%。', steady ? 'yao|这枪法……列车上要是有怪物，就靠你了。（获得「稳定准星」：之后的射击伤害提高）' : 'yao|还行吧。下次瞄准一点再开枪。']).then(() => { this.c.destroy(); this.s.input.off('pointermove'); this.s.input.off('pointerdown'); this.s.endMini(); });
  }
  draw() {
    const g = this.g; g.clear();
    for (let i = 0; i < 4; i++) { const y = [260, 430, 600, 770][i]; g.fillStyle(i % 2 ? 0x2a3a7a : 0x24346e, 1).fillRect(0, y + 40, 1920, 30); }
    for (const t of this.tg) {
      if (t.kind === 'duck') { g.fillStyle(0xffd23a, 1).fillEllipse(t.x, t.y, 90, 60).fillCircle(t.x + 30 * Math.sign(t.v), t.y - 30, 22); g.fillStyle(0xff8a2a, 1).fillTriangle(t.x + 50 * Math.sign(t.v), t.y - 30, t.x + 70 * Math.sign(t.v), t.y - 24, t.x + 50 * Math.sign(t.v), t.y - 20); }
      if (t.kind === 'disc') { const w = Math.abs(Math.cos(t.ang)) * 110 + 4; g.fillStyle(0xffffff, 1).fillEllipse(t.x, t.y, w, 110); if (Math.cos(t.ang) > .7) { g.fillStyle(0xff3a4a, 1).fillEllipse(t.x, t.y, w * .6, 66); g.fillStyle(0xffffff, 1).fillEllipse(t.x, t.y, w * .3, 34); g.fillStyle(0xff3a4a, 1).fillCircle(t.x, t.y, 12); } }
      if (t.kind === 'armor') { g.fillStyle(0x8a9ab8, 1).fillRoundedRect(t.x - 50, t.y - 50, 100, 100, 16); g.fillStyle(0xbfe8ff, 1).fillRect(t.x + (t.v > 0 ? 40 : -50), t.y - 50, 10, 100); g.fillStyle(0xff3a4a, 1).fillCircle(t.x, t.y, 16); }
      if (t.kind === 'friend') { g.fillStyle(0xfff4ea, 1).fillRoundedRect(t.x - 36, t.y - 20, 72, 80, 20); g.fillStyle(0xffe2cc, 1).fillCircle(t.x, t.y - 40, 30); g.fillStyle(0xffffff, 1).fillCircle(t.x, t.y - 56, 28); g.fillStyle(0xff4a3a, 1).fillRect(t.x - 30, t.y - 20, 60, 12); }
    }
    for (const b of this.bolts) g.fillStyle(0xbfe8ff, 1).fillCircle(b.x, b.y, 8);
    const sp = this.wp === 1 ? this.recoil * 60 : 0; g.lineStyle(4, 0xffffff, 1).strokeCircle(this.cx, this.cy, 26 + sp).lineBetween(this.cx - 40 - sp, this.cy, this.cx - 12, this.cy).lineBetween(this.cx + 12, this.cy, this.cx + 40 + sp, this.cy).lineBetween(this.cx, this.cy - 40 - sp, this.cx, this.cy - 12).lineBetween(this.cx, this.cy + 12, this.cx, this.cy + 40 + sp);
    this.info.setText(`${this.W[this.wp]}   弹匣 ${this.ammo[this.wp]}/${this.mag[this.wp]}${this.rel > 0 ? '（装填中）' : ''}   备弹 ${this.reserve}   倍率 ×${this.mult.toFixed(2)}   得分 ${this.score}   剩余 ${Math.ceil(this.t)} 秒`);
  }
}
