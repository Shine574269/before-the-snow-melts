// CHAPTER 01 — 错过末班车 · a bright, walkable slice of Manchester on Christmas Eve.
// Free roaming, NPC testimonies, hidden bees, and two physical mini-games at the market.
import Phaser from 'phaser';
import { prop, makeTownTextures, building , autoWalk } from '../townArt';
import { Night } from '../night';
import { Shop } from '../shop';

const BT = () => (window as any).BT;
const WW = 4000, WH = 2800;
type Box = { x: number; y: number; w: number; h: number };
interface Npc { key: string; x: number; y: number; spr: Phaser.GameObjects.Image; name: string; lines: string[][]; i: number; testimony?: string; }

const quest = (k: string, v?: any) => BT().quest(k, v);
export class Town extends Phaser.Scene {
  constructor() { super('Town'); }
  tok = 0; p: any; d: any; keys: any; solid: Box[] = []; npcs: Npc[] = []; props: { x: number; y: number; r: number; k: string; spr?: any; done?: boolean }[] = [];
  night!: Night; tramLight: any; lightQ: [number, number, number, number, number][] = [];
  state = 'arrive'; busy = true; obj!: Phaser.GameObjects.Text; prompt!: Phaser.GameObjects.Text; tram: any; bees = 0; mini: any = null; prevHeld: Record<string, boolean> = {};

  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: '跳', shoot: '射击 / 投', dash: '换弹', act: '互动', throw: null, finisher: null, tactic: '切换', swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>E</b> 互动 · 套圈：<b>J</b> 点两下（方向、力度）· 射击摊：<b>↑↓←→</b> 准星 · <b>J</b> 射击 · <b>K</b> 换弹'); this.tok = bt.tok(); makeTownTextures(this);
    Object.assign(this, { state: 'arrive', busy: true, bees: 0, mini: null, solid: [], npcs: [], props: [] });
    this.lightQ = []; this.cameras.main.setBounds(0, 0, WW, WH).setBackgroundColor('#0b1440');
    this.add.tileSprite(0, 0, WW, WH, 'tSnow').setOrigin(0).setDepth(-100);
    // streets
    const road = (x: number, y: number, w: number, h: number) => { this.add.tileSprite(x - 40, y - 40, w + 80, h + 80, 'tPave').setOrigin(0).setDepth(-90); this.add.tileSprite(x, y, w, h, 'tRoad').setOrigin(0).setDepth(-80).setAngle(0); };
    road(1500, 0, 300, WH); road(0, 1300, WW, 260); road(1800, 1100, 1900, 200);
    // the canal with a bridge
    this.add.tileSprite(0, 1160, 1460, 110, 'tWater').setOrigin(0).setDepth(-85); this.solid.push({ x: 0, y: 1160, w: 1460, h: 110 });
    this.add.rectangle(0, 1150, 1460, 12, 0xffffff).setOrigin(0).setDepth(-84); this.add.rectangle(0, 1268, 1460, 12, 0xffffff).setOrigin(0).setDepth(-84);
    // tram line
    this.add.rectangle(0, 1424, WW, 6, 0x5a5a7a).setOrigin(0).setDepth(-79); this.add.rectangle(0, 1446, WW, 6, 0x5a5a7a).setOrigin(0).setDepth(-79);
    this.tram = { spr: this.add.image(-600, 1440, 'tTram').setOrigin(.5, .85).setDepth(1440), x: -600, v: 520 };
    // buildings
    const B = (key: string, x: number, y: number, w: number, h: number, style: string, label?: string) => { building(this, key, w, h, style, label); this.add.image(x, y, key).setOrigin(0).setDepth(y + h); { const face = Math.min(h * .55, 260), roofH = h - face, cols = Math.max(2, Math.floor(w / 70)), rows = Math.max(1, Math.floor((face - 60) / 70)); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r * 7 + c * 3 + x) % 5) this.lightQ.push([x + (c + .5) * w / cols, y + roofH + 48 + r * 70, 70, 0xffc070, .3]); this.lightQ.push([x + w / 2, y + h - 20, 150, 0xffb060, .2]); } this.solid.push({ x: x + 6, y: y + h * .35, w: w - 12, h: h * .65 - 6 }); };
    B('bStation', 240, 2160, 1100, 420, 'station', 'Oxford Road 站');
    B('bMain', 1950, 1640, 820, 560, 'stone', '曼大主楼');
    B('bEng', 2900, 1700, 760, 500, 'glass', 'MECD 工程楼 · Robotics');
    B('bChina', 380, 560, 560, 420, 'red', '唐人街');
    B('bPub', 20, 1640, 460, 380, 'brick', 'The Old Wellington');
    B('bLib', 3720, 1640, 260, 520, 'stone');
    B('bMill', 40, 120, 560, 360, 'brick', 'Ancoats 纺织厂');
    // a Chinatown arch over the street
    this.add.rectangle(980, 700, 18, 260, 0xd8202a).setOrigin(.5, 1).setDepth(700); this.add.rectangle(1260, 700, 18, 260, 0xd8202a).setOrigin(.5, 1).setDepth(700);
    this.add.rectangle(1120, 460, 360, 44, 0xffc828).setDepth(701); this.add.rectangle(1120, 440, 400, 20, 0xd8202a).setDepth(702);
    for (let i = 0; i < 5; i++) { this.lightQ.push([1000 + i * 60, 520, 120, 0xff5a3a, .6]); const l = this.add.ellipse(1000 + i * 60, 520, 34, 42, 0xff3a2a).setDepth(703); this.tweens.add({ targets: l, angle: 6, duration: 900 + i * 90, yoyo: true, repeat: -1 }); }
    this.add.text(1120, 460, '唐 人 街', { fontFamily: '"Wenkai",serif', fontSize: '28px', color: '#8a1010' }).setOrigin(.5).setDepth(704);
    // Christmas market
    this.add.image(2840, 760, 'tXmas').setOrigin(.5, 1).setDepth(760); this.lightQ.push([2840, 560, 520, 0xffc870, .3], [2780, 480, 160, 0xff5a7a, 1], [2900, 600, 160, 0x5ac8ff, 1], [2840, 300, 180, 0xffe08a, .5]); this.solid.push({ x: 2730, y: 660, w: 220, h: 100 });
    const stalls: [string, number, number, string][] = [['stRing', 2300, 520, 'ring'], ['stShoot', 2300, 980, 'shoot'], ['stFood', 3380, 520, 'food'], ['stGift', 3380, 980, 'gift']];
    for (const [k, x, y, id] of stalls) { this.add.image(x, y, k).setOrigin(.5, 1).setDepth(y); this.lightQ.push([x, y - 140, 360, 0xffb868, .4]); this.solid.push({ x: x - 120, y: y - 110, w: 240, h: 100 }); this.props.push({ x, y: y + 40, r: 120, k: id }); }
    this.add.text(2840, 220, '圣诞市集 · Christmas Markets', { fontFamily: '"Wenkai",serif', fontSize: '44px', color: '#d8202a', stroke: '#ffffff', strokeThickness: 10 }).setOrigin(.5).setDepth(5);
    // street furniture
    const R = new Phaser.Math.RandomDataGenerator(['manc']);
    for (let i = 0; i < 46; i++) { const x = R.between(60, WW - 60), y = R.between(60, WH - 60); if (this.blocked(x, y, 120) || (x > 1440 && x < 1860) || (y > 1240 && y < 1620)) continue; this.add.image(x, y, 'tTree').setOrigin(.5, .95).setDepth(y).setScale(R.realInRange(.8, 1.2)); this.solid.push({ x: x - 30, y: y - 40, w: 60, h: 40 }); }
    // holiday props: presents under the big tree, a reindeer by the market, benches along the road, snowmen in the open snow
    for (const [k, x, y, sc] of [['hGiftA', 2740, 790, .55], ['hGiftB', 2950, 795, .5], ['hGiftC', 2850, 815, .5], ['hReindeer', 3120, 830, .75], ['hNut', 3290, 1120, .7], ['hGinger', 3480, 640, .5], ['hSled', 2560, 1180, .7], ['hWreath', 2480, 620, .45]] as [string, number, number, number][]) prop(this, k, x, y, sc, this.solid);
    for (let y = 300; y < WH; y += 720) prop(this, 'hBench', 1560, y, .6, this.solid);
    { let n = 0; for (let i = 0; i < 60 && n < 7; i++) { const x = R.between(200, WW - 200), y = R.between(200, WH - 200); if (this.blocked(x, y, 140) || (x > 1400 && x < 1900)) continue; prop(this, n % 3 ? 'hSnowman2' : 'hSnowman', x, y, .75, this.solid); n++; } }
    for (let y = 120; y < WH; y += 360) for (const x of [1460, 1840]) { this.add.image(x, y, 'tLamp').setOrigin(.5, 1).setDepth(y); this.lightQ.push([x, y - 170, 330, 0xffc070, .5]); }
    this.add.image(1360, 2120, 'tBoard').setOrigin(.5, 1).setDepth(2120); this.props.push({ x: 1360, y: 2150, r: 110, k: 'board' });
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
    N('nGuard', 1650, 220, '市政厅守夜人', [['|守夜人：我在市政厅看了四十年的钟。', '|守夜人：每年平安夜，它都会慢上那么一点点。今年……慢得特别多。', 'yao|……钟会慢？'], ['|守夜人：九月有个凌晨，钟停过一下。四点零八分。我记在本子上了。']], 'guard');
    N('nGran', 1300, 1110, '运河边的奶奶', [['|奶奶：小姑娘，你这顶帽子真好看。', '|奶奶：我年轻时候，平安夜大家都在运河边唱歌，等钟楼敲十二下。', '|奶奶：今年秋天开始，这钟就老是慢。九月有一天凌晨，我听见它停了一下。'], ['|奶奶：快去吧，年轻人。别像我一样，等一个不响的钟。']], 'gran');
    N('nBusk', 2600, 1060, '街头艺人', [['|街头艺人正在弹一首跑调的 Last Christmas。', '|艺人：我每晚都在这儿弹。昨晚弹到一半，所有人突然都不动了——就一秒钟。', '|艺人：像唱片卡住了。你们感觉到了吗？'], ['|艺人：这首歌送给你们俩，祝你们赶上车。']], 'busk');
    N('nOwner', 2420, 600, '套圈摊老板', [['|老板：套圈！一镑三个！奖品全是好东西！', '|老板：最远那排的竹圈？那可是镇摊之宝，没人套中过。']]);
    N('nKid', 2700, 840, '小朋友', [['|小朋友：姐姐，你知道曼彻斯特为什么到处都是蜜蜂吗？', '|小朋友：因为以前这里的工厂工人像蜜蜂一样勤快！城里藏着好多蜜蜂，我找到三只了！']]);
    N('nProf', 2360, 2280, '路过的教授', [['|教授：MSc Robotics 的？这么晚还没回宿舍？', '|教授：你们知道吗，1948 年曼大造出了世界上第一台能存储程序的计算机——就在那栋楼里。', '|教授：Turing 也在这儿写过程序。……扯远了，圣诞快乐。']]);
    N('nChef', 700, 1040, '中餐馆老板', [['|老板：要不要来点热的？今晚冷。', 'yao|辣椒炒肉，再来个番茄炒蛋。不要香菜。', '|老板：……小姑娘懂行。'], ['|老板：春节再来，整条街都是舞龙。']]);
    // player & Dream
    const g = bt.G.gender === 'f' ? 'tMeF' : 'tMe';
    this.p = { x: 760, y: 2120, fx: 0, fy: -1, spr: this.add.image(760, 2120, g).setOrigin(.5, .92).setScale(1.3) };
    this.d = { x: 1120, y: 2060, spr: this.add.image(1120, 2060, 'tDream').setOrigin(.5, .92).setScale(1.3), follow: false };
    this.cameras.main.startFollow(this.p.spr, true, .12, .12);
    const kb = this.input.keyboard!; this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,J,SPACE,ENTER,ONE,TWO,THREE,R,SHIFT', false);
    // HUD
    const st = { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#2a2a5a', backgroundColor: '#ffffffd8', padding: { x: 16, y: 10 } };
    this.obj = this.add.text(40, 40, '', st).setScrollFactor(0).setDepth(9000).setVisible(false);
    this.prompt = this.add.text(960, 980, '', { ...st, color: '#ffffff', backgroundColor: '#2a2a5ad8' }).setOrigin(.5).setScrollFactor(0).setDepth(9000).setVisible(false);
    this.night = new Night(this, 'snow'); for (const [x, y, r, c, f] of this.lightQ) this.night.add(x, y, r, c, f); this.tramLight = this.night.add(-600, 1400, 300, 0xfff0c0, 0);
    bt.AU.play('town', 1.2); bt.AU.wind(.06);
    this.intro();
  }

  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('CHAPTER 01', '错过末班车', 'The Last Train', 2.8); if (!bt.alive(tok)) return;
    await bt.say(['|平安夜，晚上十一点四十八分。Oxford Road 站。', '|最后一班列车的尾灯，消失在了雪里。', '|告示牌上写着：暴风雪预警，今夜所有列车停运。明天圣诞节，全线无列车服务。', 'me|……不是吧。']);
    if (!bt.alive(tok)) return; this.busy = false; this.setObj('站台外面好像有个人。过去看看');
  }
  setObj(t: string) { this.obj.setText('◆ ' + t).setVisible(!!t); }

  // ---------- update ----------
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05);
    if (bt.paused()) return;
    this.tram.x += this.tram.v * dt; if (this.tram.x > WW + 700) this.tram.x = -700; this.tram.spr.x = this.tram.x;
    if (this.mini) { this.mini.update(dt); return; }
    const busy = this.busy || bt.UI.active();
    if (!busy) this.move(dt);
    this.followDream(dt);
    this.p.spr.setPosition(this.p.x, this.p.y).setDepth(this.p.y).setFlipX(this.p.fx < 0);
    if (this.tramLight) { this.tramLight.x = this.tram.x + 280; this.tramLight.glow.setPosition(this.tramLight.x, 1400); }
    this.night?.update([{ x: this.p.x, y: this.p.y - 70, r: 200 }, { x: this.d.x, y: this.d.y - 70, r: 150 }]);
    this.d.spr.setPosition(this.d.x, this.d.y).setDepth(this.d.y).setFlipX(this.p.x < this.d.x);
    { const t = this.time.now / 1000; autoWalk(this.p, this.p.spr, BT().G.gender === 'f' ? 'tMeF' : 'tMe', t); autoWalk(this.d, this.d.spr, 'tDream', t); }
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
    for (const q of this.props) { if (q.done) continue; if ((q.k === 'cat' && quest('gran') !== 'asked') || (q.k === 'notebook' && quest('guard') !== 'asked')) continue; if (Math.hypot(q.x - p.x, q.y - p.y) < q.r) { if (q.k === 'bee') { this.getBee(q); return; } near = q; label = ({ board: '看告示栏', ring: '套圈摊', shoot: '射击摊', food: '热饮摊', gift: '礼品摊 · 商店', cat: '抱起那只猫', notebook: '捡起笔记本', secret: '……这条小巷里有光？' } as any)[q.k]; } }
    this.prompt.setVisible(!!near).setText(label + '  ·  E');
    if (near && (Phaser.Input.Keyboard.JustDown(this.keys.E) || this.edge('act'))) this.use(near);
  }
  shop: Shop | null = null;
  async use(t: any) {
    const bt = BT(), tok = this.tok; this.busy = true; this.prompt.setVisible(false);
    if (t.lines) { const n = t as Npc; if (!(await this.questTalk(n))) { await bt.say(n.lines[Math.min(n.i, n.lines.length - 1)]); n.i++; } if (n.testimony) { bt.G.testimony = Array.from(new Set([...(bt.G.testimony || []), n.testimony])); bt.save(); if (n.i === 1) bt.UI.toast('记下了证词', n.name); } }
    else if (t.k === 'board') { await bt.say(['sys|【城市小知识】1830 年，世界上第一条城际客运铁路从曼彻斯特开出，起点就是 Liverpool Road 站。', 'sys|【城市传说】冬至最长的夜里，若市政厅钟楼的大钟停止跳动，曼彻斯特将被大雪永远掩埋。', 'yao|钟也会「跳动」？那它就是一个靠时钟信号运行的系统嘛。']); bt.addClue('legend'); t.done = true; }
    else if (t.k === 'food') { if (quest('busk') === 'asked' && !bt.hasItem('juice')) { await bt.say(['|热饮摊。', 'me|再要一杯热苹果汁，带走。（5 金币）']); if ((bt.G.coins || 0) >= 5) { bt.coins(-5); bt.giveItem('juice'); } else await bt.say(['|……钱不够。去套圈或者找找蜜蜂吧。']); } else { await bt.say(['|热饮摊（无酒精版）。', 'yao|两杯热苹果汁，谢谢。……我请。', 'me|下次我请。', 'yao|那说好了。']); if (!bt.hasItem('cocoa')) bt.giveItem('cocoa'); } }
    else if (t.k === 'gift') { if (!this.giftTalked) { this.giftTalked = true; await bt.say(['|礼品摊上摆满了蜜蜂图案的毛线帽。', 'yao|曼城的蜜蜂到处都是。你要是能找齐藏在城里的八只，我就……请你吃辣椒炒肉。', 'me|那是奖励还是惩罚？']); } if (!bt.alive(tok)) return; this.busy = false; this.openShop('圣诞礼品摊', '「看看吧，都是保暖的好东西。」', [{ k: 'beehat', price: 60 }, { k: 'warmer', price: 50 }, { k: 'candy', price: 10 }, { k: 'cocoa', price: 15 }, { k: 'twinThread', price: 75 }]); return; }
    else if (t.k === 'secret') { if (!quest('secret')) { quest('secret', 1); bt.addAch('shopper'); await bt.say(['|小巷尽头有一扇挂着红灯笼的小门。', '|老陈：……能找到这儿的，都不是普通客人。', '|老陈：钟停之前，我得把这些东西卖给用得上的人。', 'yao|……我开学就住在唐人街旁边，三个月了都不知道有这家店。']); } if (!bt.alive(tok)) return; this.busy = false; this.openShop('老陈的杂货铺', '「冰、火、灯、时间——这里都有一点。」', [{ k: 'sword2', price: 80 }, { k: 'sword3', price: 160, need: 'sword2' }, { k: 'lantern2', price: 70 }, { k: 'keychain', price: 90 }, { k: 'bell', price: 70 }, { k: 'frostRing', price: 90 }, { k: 'emberCharm', price: 90 }, { k: 'glassHeart', price: 120 }]); return; }
    else if (t.k === 'cat') { t.done = true; t.spr.setVisible(false); quest('gran', 'cat'); await bt.say(['|一只橘猫缩在雪堆里，项圈上写着 Biscuit。', 'yao|找到了！快抱回去给奶奶。']); }
    else if (t.k === 'notebook') { t.done = true; t.spr.setVisible(false); quest('guard', 'found'); await bt.say(['|一本被雪埋了一半的皮面笔记本。封面写着：钟楼值夜记录。']); }
    else if (t.k === 'shoot') { if (!bt.alive(tok)) return; this.busy = false; this.startMini(new Gallery(this)); return; }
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
      if (s === 'found') { await bt.say(['|守夜人翻开本子，指着九月的一页：「9 月 20 日 04:08，钟停一秒。旁边有个拖着行李箱的女孩，看着像刚下飞机的新生。」', 'yao|……', '|守夜人：这本子你们拿着吧。我总觉得，你们比我更需要它。']); q('guard', 'done'); bt.giveItem('notebook'); bt.coins(20); return true; } }
    return false;
  }
  kindCheck() { const q = quest; if (q('gran') === 'done' && q('busk') === 'done' && q('chef') === 'done') BT().addAch('kind'); }
  getBee(q: any) { const bt = BT(); q.done = true; this.tweens.add({ targets: q.spr, y: q.y - 120, alpha: 0, duration: 500 }); this.bees++; bt.AU.sfx('pickup', .7); bt.UI.toast('曼彻斯特蜜蜂', this.bees + ' / 8'); bt.coins(15); if (this.bees === 8) { bt.addAch && bt.addAch('bees'); bt.giveItem('badge'); bt.bark('八只全找到了？！……辣椒炒肉，我请。'); } }
  async meet() {
    const bt = BT(), tok = this.tok; this.state = 'met'; this.busy = true; this.prompt.setVisible(false);
    await bt.cg('station', '23:48 · Oxford Road 站。末班车刚刚开走，站台上只剩下两个人。'); if (!bt.alive(tok)) return;
    await bt.say(['yao|你也是来赶末班车的？', 'me|……我看起来像赶上了吗？', 'yao|不像。像刚跑完马拉松，发现终点线被人搬走了。', 'yao|等等——你是 MSc Robotics 的吧？控制课坐第三排那个。', 'me|……你也是第一年？', 'yao|嗯，九月才到。第一个学期、第一个圣诞、第一次错过末班车——今晚全是第一次。', 'yao|我叫 Dream。别问为什么，我爸妈取的。', 'yao|我明早六点的飞机回家。今晚没车了……打车软件说要排一百四十个人。', '|她从口袋里摸出一块怀表看了一眼。表针停在 04:08。', 'yao|……别看，坏了，懒得修。', 'yao|反正也走不了，陪我逛逛圣诞市集？就在东北边。我请你套圈。']);
    if (!bt.alive(tok)) return;
    { const c = await bt.choose(['好啊，反正也走不了。', '……你请客的话。', '先说好，我套圈很菜。']); if (!bt.alive(tok)) return; bt.G.cho = bt.G.cho || {}; bt.G.cho.meet = c; bt.save();
      await bt.say([['yao|爽快。走！', 'yao|……你这人，第一句话就谈钱。行，我请。', 'yao|没事，我也很菜。菜鸡互啄，公平。'][c]]); if (!bt.alive(tok)) return; } bt.addClue('watch'); bt.addMem('ticket'); this.d.follow = true; this.busy = false; this.setObj('去东北边的圣诞市集，找套圈摊（路上可以和路人聊聊、找找蜜蜂）');
  }
  startMini(m: any) { this.mini = m; this.prompt.setVisible(false); this.obj.setVisible(false); }
  endMini() { this.mini = null; this.obj.setVisible(true); }
  async afterRing(won: string[]) {
    const bt = BT(), tok = this.tok; this.busy = true;
    await bt.say(['|老板一回头，正好看见 Dream 把最后一个圈直接「放」在了竹圈上。', '|老板：喂！你们俩——', 'yao|跑！', 'me|是你作弊的！', 'yao|是「我们」！多智能体协作！快跑——']);
    if (!bt.alive(tok)) return; bt.addMem('ring'); bt.bond && bt.bond(3);
    await bt.fade(1, .5); if (!bt.alive(tok)) return; bt.nextCh(2);
  }
}

// ================= ring toss: angle, power, spin, wind, ring size =================
class RingToss {
  s: Town; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; info: Phaser.GameObjects.Text;
  pegs: { x: number; d: number; v: number; name: string; item: string; won?: boolean; mv?: number }[] = [];
  aim = 0; spin = 0; power = 0; charging = false; wind = 0; ringsBig = 6; ringsSmall = 0; big = true; phase: 'aim' | 'power' = 'aim'; tm2 = 0; tapQ = false; fly: any = null; turn = 'me'; score = 0; won: string[] = []; dreamTurn = 0; done = false; tm = 0; cheat = false;
  constructor(s: Town) {
    this.s = s; const W = 1920, H = 1080;
    this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(20000);
    this.c.add(s.add.rectangle(0, 0, W, H, 0x2a1a4a).setOrigin(0));
    this.g = s.add.graphics(); this.c.add(this.g);
    this.t = s.add.text(W / 2, 40, '套圈 · 第一下：箭头摆到想套的那一排时按 J / 空格（手机点「跳」或点屏幕）· 第二下：力度条到合适位置再按一次', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '28px', color: '#ffe7b0' }).setOrigin(.5, 0); this.c.add(this.t);
    this.info = s.add.text(960, 96, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffffff' }).setOrigin(.5, 0); this.c.add(this.info);
    const P = (x: number, d: number, v: number, name: string, item: string, mv = 0) => this.pegs.push({ x, d, v, name, item, mv });
    P(-.35, .3, 50, '糖果', 'candy'); P(.05, .3, 50, '热可可券', 'cocoa'); P(.4, .3, 50, '糖果', 'candy');
    P(-.25, .58, 120, '暖手宝', 'warmer'); P(.15, .58, 150, '白羊座钥匙扣', 'keychain', 1);
    P(-.4, .86, 300, '小铃铛', 'bell'); P(.0, .86, 400, '竹圈（镇摊之宝）', 'ringmem'); P(.38, .86, 300, '蜜蜂毛线帽', 'beehat');
    this.wind = 0; this.c.add(s.add.zone(0, 0, W, H).setOrigin(0).setInteractive().on('pointerdown', () => { this.tapQ = true; })); BT().bark('看准箭头，点一下；再看力度，点一下。你先来！');
  }
  newWind() { this.wind = 0; }
  proj(x: number, d: number, h = 0) { const sc = 1 - d * .55; return { x: 960 + x * 1300 * sc, y: 900 - d * 620 - h * 260 * sc, sc }; }
  update(dt: number) {
    const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT(); this.tm += dt;
    for (const p of this.pegs) if (p.mv) p.x = Math.sin(this.tm * 1.3) * .32;
    // the classic two-tap throw: 1st tap locks the swinging arrow (direction), 2nd tap locks the power bar
    if (!this.fly && !this.done && this.turn === 'me') {
      const tap = JD(k.J) || JD(k.SPACE) || this.s.edge('shoot') || this.s.edge('jump') || this.tapQ; this.tapQ = false;
      if (this.phase === 'aim') { this.aim = Math.sin(this.tm * 1.5); if (tap) { this.phase = 'power'; this.tm2 = 0; bt.AU.sfx('uiSelect'); } }
      else { this.tm2 += dt; this.power = (1 - Math.cos(this.tm2 * 2.6)) / 2; if (tap) { this.phase = 'aim'; this.throw('me', this.aim * .55, .18 + this.power * .78, 0, true); } }
    }
    if (this.fly) {
      const f = this.fly; f.t += dt / 1.0; const u = Math.min(1, f.t);
      f.d = f.d0 * u; f.x = f.x0 + (f.ax * f.d) + this.wind * .25 * u + f.sp * .18 * u * u; f.h = Math.sin(u * Math.PI) * .9;
      if (u >= 1) this.land(f);
    }
    this.draw();
  }
  throw(who: string, ax: number, d: number, sp: number, big: boolean) {
    if (who === 'me') { if (big) this.ringsBig--; else this.ringsSmall--; if (!big && this.ringsSmall <= 0) this.big = true; }
    this.fly = { who, x0: 0, ax, d0: d, sp, big, t: 0, x: 0, d: 0, h: 0 }; BT().AU.sfx('shoot', .4);
  }
  land(f: any) {
    const bt = BT(); this.fly = null; const tolX = .085, tolD = .075; let hit = null;
    for (const p of this.pegs) if (!p.won && Math.abs(p.x - f.x) < tolX && Math.abs(p.d - f.d) < tolD) hit = p;
    if (hit) { hit.won = true; const pts = hit.v * (f.big ? 1 : 2); this.score += pts; this.won.push(hit.item); bt.AU.sfx('perfect', .6); bt.bark(f.who === 'me' ? Phaser.Utils.Array.GetRandom(['可以啊，有点东西。', '套中了！' + hit.name + '！', '手感不错嘛！']) : 'Dream 套中了：' + hit.name + '！'); if (f.who === 'dream' && this.lastMe) { this.score += 100; bt.bark('连续两人都中——组合奖励！'); } }
    else { bt.AU.sfx('miss', .5); if (f.who === 'me') bt.bark(f.d < .3 ? '力度太小了，多等一会儿再按。' : Phaser.Utils.Array.GetRandom(['差一点点。', '方向偏了——等箭头正对再按。', '不是吧，这都能偏？'])); }
    if (f.who === 'me') this.lastMe = !!hit;
    this.newWind();
    const left = this.ringsBig + this.ringsSmall;
    if (f.who === 'me') { this.turn = 'dream'; this.s.time.delayedCall(900, () => this.dreamThrow()); }
    else this.turn = 'me';
    if (f.who === 'dream' && left <= 0) this.finish();
  }
  lastMe = false;
  dreamThrow() {
    if (this.ringsBig + this.ringsSmall <= 0 && !this.cheat) { this.cheat = true; BT().bark('看我的——老板转过去了！'); const tgt = this.pegs.find(p => p.item === 'ringmem')!; tgt.won = true; this.won.push('ringmem'); this.s.time.delayedCall(800, () => this.finish()); return; }
    const free = this.pegs.filter(p => !p.won); const p = Phaser.Utils.Array.GetRandom(free); const err = Math.random() < .45 ? 0 : Phaser.Math.FloatBetween(-.12, .12);
    this.throw('dream', (p.x - this.wind * .25 + err) / Math.max(.2, p.d), p.d, 0, true); this.fly.ax = (p.x - this.wind * .25 + err) / p.d;
  }
  finish() {
    if (this.done) return; this.done = true; const bt = BT(); const items = this.won.filter(x => x !== 'ringmem');
    items.forEach(k => bt.giveItem(k, true)); bt.coins(Math.round(this.score / 20)); if (bt.setDone('manc')) bt.addAch('setmanc');
    this.s.time.delayedCall(800, () => { this.c.destroy(); this.s.endMini(); this.s.afterRing(this.won); });
  }
  draw() {
    const g = this.g; g.clear();
    // booth floor in perspective
    g.fillStyle(0x6a3a2a, 1).fillPoints([{ x: 200, y: 920 } as any, { x: 1720, y: 920 }, { x: 1300, y: 330 }, { x: 620, y: 330 }], true);
    for (let i = 0; i < 6; i++) { const a = this.proj(-.6, i / 5), b = this.proj(.6, i / 5); g.lineStyle(3, 0x8a5a3a, 1).lineBetween(a.x, a.y, b.x, b.y); }
    g.fillStyle(0xff3a4a, 1); for (let i = 0; i < 12; i++) g.fillRect(560 + i * 70, 200, 35, 80); g.fillStyle(0xffffff, 1); for (let i = 0; i < 12; i++) g.fillRect(595 + i * 70, 200, 35, 80);
    const pegs = [...this.pegs].sort((a, b) => b.d - a.d);
    for (const p of pegs) { const q = this.proj(p.x, p.d); g.fillStyle(0x3a2a1a, 1).fillRect(q.x - 4 * q.sc, q.y - 60 * q.sc, 8 * q.sc, 60 * q.sc); if (!p.won) { g.fillStyle([0xffd23a, 0x3ac8ff, 0xff8ad8, 0x9aff7a][Math.floor(p.v / 100) % 4], 1).fillRoundedRect(q.x - 34 * q.sc, q.y - 110 * q.sc, 68 * q.sc, 50 * q.sc, 10 * q.sc); } else { g.lineStyle(6 * q.sc, 0xffd47a, 1).strokeEllipse(q.x, q.y - 10 * q.sc, 70 * q.sc, 24 * q.sc); } }
    // aim line preview
    if (!this.fly && this.turn === 'me' && !this.done) { const pw = this.phase === 'power' ? this.power : .55; for (let i = 1; i < 14; i++) { const u = i / 14, d = (.18 + pw * .78) * u; const q = this.proj(this.aim * .55 * d, d, Math.sin(u * Math.PI) * .9); g.fillStyle(this.phase === 'aim' ? 0xffffff : 0xffd47a, this.phase === 'aim' ? .35 : .7).fillCircle(q.x, q.y, 6 * q.sc); }
      const o = this.proj(0, 0); g.lineStyle(10, 0x3ac8ff, 1).lineBetween(o.x, o.y + 40, o.x + this.aim * 260, o.y - 140); g.fillStyle(0x3ac8ff, 1).fillCircle(o.x + this.aim * 260, o.y - 140, 16); }
    if (this.fly) { const f = this.fly, q = this.proj(f.x, f.d, f.h); g.lineStyle((f.big ? 12 : 8) * q.sc, f.who === 'me' ? 0x3ac8ff : 0xff6a4a, 1).strokeEllipse(q.x, q.y, (f.big ? 90 : 60) * q.sc, (f.big ? 30 : 20) * q.sc); }
    // wind & power UI
        g.fillStyle(0x1a1030, 1).fillRect(1760, 300, 60, 600); g.fillStyle(this.phase === 'power' ? 0xffd47a : 0x5a5a7a, 1).fillRect(1760, 900 - 600 * this.power, 60, 600 * this.power); g.lineStyle(3, 0xffffff, .6).strokeRect(1760, 300, 60, 600);
    this.info.setText(`${this.turn === 'dream' ? 'Dream 在扔……' : this.phase === 'aim' ? '第一下：定方向' : '第二下：定力度（远处的奖品要更大的力）'}    剩余圈 ${this.ringsBig}    得分 ${this.score}`);
  }
}

// ================= shooting gallery: weapons, weak points, friendlies, multiplier, ammo =================
class Gallery {
  s: Town; c: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; info: Phaser.GameObjects.Text; cx = 960; cy = 540; t = 40; wp = 0; mag = [6, 20, 4]; ammo = [6, 20, 4]; reserve = 48; rel = 0; cd = 0; recoil = 0; mult = 1; score = 0; hits = 0; shots = 0; tg: any[] = []; spawnT = 0; done = false; bolts: any[] = [];
  W = ['手枪 · 精准', '连发 · 快速', '弹射弩 · 反弹'];
  constructor(s: Town) {
    this.s = s; this.c = s.add.container(0, 0).setScrollFactor(0).setDepth(20000);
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
  pop(t: string) { BT().UI.toast('射击摊', t); }
  update(dt: number) {
    const s = this.s, k = s.keys, JD = Phaser.Input.Keyboard.JustDown, bt = BT(); if (this.done) return;
    this.t -= dt; this.cd -= dt; this.recoil = Math.max(0, this.recoil - dt * 1.6); this.spawnT -= dt;
    if (this.rel > 0) { this.rel -= dt; if (this.rel <= 0) { const need = this.mag[this.wp] - this.ammo[this.wp], got = Math.min(need, this.reserve); this.ammo[this.wp] += got; this.reserve -= got; } }
    const sp = 900 * dt; if (k.LEFT.isDown || k.A.isDown || bt.held('left')) this.cx -= sp; if (k.RIGHT.isDown || k.D.isDown || bt.held('right')) this.cx += sp; if (k.UP.isDown || k.W.isDown || bt.held('up')) this.cy -= sp; if (k.DOWN.isDown || k.S.isDown || bt.held('down')) this.cy += sp;
    this.cx = Phaser.Math.Clamp(this.cx, 0, 1920); this.cy = Phaser.Math.Clamp(this.cy, 120, 960);
    if (JD(k.ONE)) this.wp = 0; if (JD(k.TWO)) this.wp = 1; if (JD(k.THREE)) this.wp = 2; if (s.edge('tactic')) this.wp = (this.wp + 1) % 3; if (JD(k.R) || s.edge('dash')) this.reload();
    if (k.J.isDown || bt.held('shoot')) { if (this.wp === 1 || JD(k.J)) this.fire(); }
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
