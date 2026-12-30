// CHAPTER 07 — 钟楼地下 · The Frozen Undercroft
// A top-down roguelite floor beneath Manchester Town Hall: random rooms, elemental combat with Dream,
// skill cards that each carry a shared memory, and the Gearwarden at the bottom.
import Phaser from 'phaser';
import { playerTextures } from '../textures';
import { punch, impact, edgeFlash, slowmo } from '../fx';
import { vfx, vfxFor } from '../vfx';
import { offer, SIDE_COL, SIDE_NAME, Skill, SKILLS } from '../skills';
import { ruleCard, EASY } from '../core';
import { Kit } from '../art/kit';
import { FRAMES } from '../atlas/und';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, WL = 112, WT = 150, DOOR = 220;
const RX0 = WL, RX1 = W - WL, RY0 = WT, RY1 = H - WL;
type Dir = 'n' | 's' | 'e' | 'w';
const DV: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const OPP: Record<Dir, Dir> = { n: 's', s: 'n', e: 'w', w: 'e' };
const RANKS = ['D', 'C', 'B', 'A', 'S', 'SS'], RANK_AT = [0, 25, 60, 110, 170, 250];
const RANK_COL = ['#9aa8c8', '#8ad0ff', '#9affb0', '#ffd47a', '#ff9a5a', '#ff5a8a'];

interface Room { gx: number; gy: number; kind: 'start' | 'fight' | 'elite' | 'treasure' | 'boss'; cleared: boolean; doors: Partial<Record<Dir, boolean>>; seed: number; depth: number; }
interface Foe { spr: Phaser.GameObjects.Image; kind: string; x: number; y: number; vx: number; vy: number; r: number; hp: number; max: number; poise: number; maxPoise: number; broken: number; frost: number; frozen: number; burn: number; burnTick: number; cd: number; wind: number; lunge: number; stun: number; hurt: number; dead: boolean; boss?: boolean; ang?: number; phase?: number; elite?: string; tag?: any; aim?: { x: number; y: number }; windMax?: number; cast?: number; castKind?: string; }
interface Shot { spr: Phaser.GameObjects.Image; x: number; y: number; vx: number; vy: number; life: number; dmg: number; kind: 'snow' | 'fire' | 'enemy' | 'reflect' | 'orb'; r: number; pierce?: boolean; hit?: Set<Foe>; el?: 'ice' | 'fire'; ang?: number; }

export class Undercroft extends Phaser.Scene {
  constructor() { super('Undercroft'); }
  // state
  kit!: Kit; flat: Phaser.GameObjects.GameObject[] = []; face: Phaser.GameObjects.Image | null = null; // flat: the drawn floor and walls, hidden once the rendered room is there
  rooms = new Map<string, Room>(); cur!: Room; skills = new Map<string, number>();
  p: any; d: any; foes: Foe[] = []; shots: Shot[] = []; obst: { x: number; y: number; r: number; spr: Phaser.GameObjects.Image }[] = [];
  hp = 5; maxHp = 5; inv = 0; shield = 0; shieldCd = 0; emberUsed = false; rewindUsed = false; rescueUsed = false; hist: any[] = [];
  fireG = 0; jointG = 0; style = 0; best = 0; combo = 0; comboT = 0; slow = 0; resoT = 0; stormT = 0; freeze = 0; busy = true; picking = false; doorsOpen = false; spawnLeft = 0; spawnT = 0; wave = 0;
  atk = { cd: 0, chain: 0, chainT: 0, hold: 0, rec: 0 }; dash = { t: 0, cd: 0, dx: 1, dy: 0, perfectChk: 0 }; parry = { t: 0, cd: 0 }; throwCd = 0; dreamCd = 0; fdashCd = 4; frostZones: any[] = [];
  buff: any = { dmg: 1, dashCd: 1, pudding: false, fireRate: 1, set: false }; candy = 0; puddingUsed = false;
  style2 = 'tacit'; careUsed = false;
  teleG: any; warn: any = null; habit = { melee: 0, ranged: 0, hurt: 0 }; habitT = 20; manualT = 0; dangerCd = 0; openCd = 8;
  keys: any; ctrlD = false; swapCd = 0; ctlMark: any; posCd = 0; chainN = 0; chainT = 0; grabCd = 22; caughtTx: any; tactic = 0; healCd = 0; interceptCd = 0; pending = 0; prevHeld: Record<string, boolean> = {}; dark!: Phaser.GameObjects.RenderTexture; lightImg!: Phaser.GameObjects.Image; hud: any = {}; layer!: Phaser.GameObjects.Container; torches: { x: number; y: number }[] = []; tok = 0; kills = 0; bossFoe: Foe | null = null; deaths = 0;

  create() {
    const bt = BT(); if (!bt.hall && !bt.mode() && bt.sub) bt.sub.set('at', 'Undercroft'); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>J</b> 砍 · <b>K</b> 闪避 · <b>E</b> Dream 放火 · （进阶：<b>空格</b> 弹反 · <b>L</b> 雪球 · <b>Q</b> 合击）'); this.tok = bt.tok();
    this.rooms.clear(); this.skills.clear(); this.foes = []; this.shots = []; this.obst = []; this.frostZones = [];
    Object.assign(this, { hp: 5, maxHp: 5, emberUsed: false, fireG: 0, jointG: 0, style: 0, combo: 0, busy: true, picking: false, kills: 0, deaths: 0, bossFoe: null, _fg: undefined, _jg: undefined });
    const lv = bt.G.skillLv || {}; (bt.G.skills || []).forEach((k: string) => this.skills.set(k, lv[k] || 1)); // skills learned earlier carry over, with their levels
    this.tactic = 0; this.healCd = 0; this.interceptCd = 0; this.pending = 0; this.prevHeld = {};
    { // what you made at the market and won at the stalls follows you down here
      const F = bt.G.food || {}, has = (k: string) => (bt.G.items || []).includes(k), ch = bt.G.cho || {}; const notes: string[] = [];
      if (F['酸甜苦辣汤']) { this.skills.set('frate', (this.skills.get('frate') || 0) + 1); (this as any)._soup = 1; notes.push('酸甜苦辣汤：Dream 火力 +35%'); }
      const gq = this.calcGear(); this.buff = gq.buff; this.maxHp = gq.maxHp; this.hp = this.maxHp; notes.push(...gq.notes); this.eqv = bt.eqv();
      // one-off things that happen as you walk in (they don't change if you re-equip later)
      if (F['热可可'] || has('cocoa')) { this.fireG = 1; notes.push('热可可：Dream 的火满格'); }
      if (this.buff.set) { this.shield = 1; notes.push('曼城圣诞套装：开局护盾 +1'); }
      this.style2 = ['tacit', 'rival', 'care'][ch.meet ?? 0] || 'tacit'; this.careUsed = false; this.tactic = this.style2 === 'care' ? 3 : 0;
      if (ch.glove === 0) { this.shield = Math.max(this.shield, 1); notes.push('戴着她的手套：开局护盾 +1'); }
      if (ch.glove === 1) { this.fireG = 1; notes.push('手套当面还给了她：Dream 的火满格'); }
      if (has('candy')) this.candy = 1; if (notes.length) this.time.delayedCall(4000, () => bt.UI.toast('今晚带来的东西', notes.join(' · '))); }
    playerTextures(this); this.genFloor();
    const fl = this.add.tileSprite(0, 0, W, H, 'floor').setOrigin(0).setDepth(-10); this.flat = []; this.face = null;
    this.kit = new Kit(this, ['und_things', 'uroom0', 'uroom1', 'uroom2', 'bgear', 'bface'], 'und_things', FRAMES, () => { fl.destroy(); this.kit.ready = true; if (this.cur) { this.dress(this.cur); this.foes.forEach(f => this.foeArt(f.spr, f.kind)); } });
    this.layer = this.add.container(0, 0).setDepth(0);
    this.p = { x: W / 2, y: H / 2 + 200, fx: 0, fy: -1, spr: this.add.image(0, 0, (bt.G.gender === 'f' ? 'meF' : bt.G.gender === 'n' ? 'meN' : 'me')).setOrigin(.5, .9).setScale(1.5) };
    this.d = { x: W / 2 - 80, y: H / 2 + 260, spr: this.add.image(0, 0, 'dream').setOrigin(.5, .9).setScale(1.5), lan: this.add.image(0, 0, 'lantern').setScale(1.2) };
    this.p.ring = this.add.circle(0, 0, 56).setStrokeStyle(4, 0xbfe8ff, .9).setVisible(false);
    this.p.shieldFx = this.add.circle(0, 0, 50, 0xff8a3a, .16).setStrokeStyle(3, 0xffb060, .8).setVisible(false);
    this.dark = this.add.renderTexture(0, 0, W, H).setOrigin(0).setDepth(5000);
    this.lightImg = this.make.image({ key: 'light', add: false }).setOrigin(.5);
    this.makeHud();
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,E,Q,C,V,SPACE,SHIFT,ONE,TWO,THREE,FOUR,ENTER', false); this.ctrlD = false; this.swapCd = 0; this.posCd = 0; this.chainN = 0; this.chainT = 0; this.grabCd = 22; this.d.caught = null; this.caughtTx = this.add.text(0, 0, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffe7b0', stroke: '#0a0618', strokeThickness: 6, align: 'center' }).setOrigin(.5).setDepth(8950); this.ctlMark = this.add.text(0, 0, '▼', { fontSize: '34px', color: '#ffd47a', stroke: '#1a0a20', strokeThickness: 6 }).setOrigin(.5).setDepth(8900).setAlpha(0); // the name tags above the heads already say who you control
    kb.removeAllListeners(); // keep legacy keys working too
    bt.AU.play('mystery', 1.2); bt.AU.wind(.15); bt.AU.amb('gears', .16); this.events.once('shutdown', () => bt.AU.amb(null));
    this.enterRoom(this.rooms.get('0,0')!, null);
    this.intro();
  }

  async intro() {
    const bt = BT(), tok = this.tok;
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    if (bt.mode() === 'endless') { const md = bt.modeData(); await bt.card('ENDLESS', '地牢无尽 · 第 ' + md.floor + ' 层', 'The Undercroft Goes Deeper', 2); if (!bt.alive(tok)) return; this.busy = false; return; }
    await bt.card('CHAPTER 08 · III', '钟楼之心', 'The Heart of the Clock', 2.8); if (!bt.alive(tok)) return;
    await bt.say(['|记忆锁后面不是钟面，而是一道螺旋楼梯，一直往下，通向钟楼的地基。砖墙上结满了霜。', '|齿轮转动的回声从最深处传上来——钟楼的指针在顶上，钟芯却埋在最下面。', 'yao|守着钟芯的东西，就在最里面那间。', 'yao|我提灯，你开路。别离我太远——灯照不到的地方，什么都可能有。', 'me|你手心那团火，还在吗？', 'yao|在。好像……比刚才更热了。']);
    if (!bt.alive(tok)) return;
    await ruleCard('undercroft', ['你操作的是穿蓝外套的自己。Dream（白外套、红围巾、拿着灯）会自己跟着你打，不用管她。', '只要记住三个键：J 砍（按住蓄力重击），K 闪避，E 让 Dream 放火。', '冰 + 火 = 「融化」：先砍几下，敌人身上变蓝（被冻住），这时按 E 让 Dream 烧，伤害最高。', '清完一个房间，门才会开；跟着带 ★ 的门走到守卫房。其他键（空格弹反、Q 合击……）都是加分项，不会也能通关。']); if (!bt.alive(tok)) return;
    this.busy = false;
  }

  // ---------- floor generation ----------
  genFloor() {
    const key = (x: number, y: number) => x + ',' + y; const cells: [number, number][] = [[0, 0]]; const set = new Set(['0,0']);
    while (cells.length < 8) { const [x, y] = cells[Math.floor(Math.random() * cells.length)]; const d = (['n', 's', 'e', 'w'] as Dir[])[Math.floor(Math.random() * 4)]; const nx = x + DV[d][0], ny = y + DV[d][1]; if (Math.abs(nx) > 3 || Math.abs(ny) > 3 || set.has(key(nx, ny))) continue; const nb = (['n', 's', 'e', 'w'] as Dir[]).filter(q => set.has(key(nx + DV[q][0], ny + DV[q][1]))).length; if (nb > 1 && Math.random() < .7) continue; set.add(key(nx, ny)); cells.push([nx, ny]); }
    // depth via BFS
    const dist = new Map<string, number>([['0,0', 0]]); const q = ['0,0'];
    while (q.length) { const c = q.shift()!; const [x, y] = c.split(',').map(Number); for (const d of ['n', 's', 'e', 'w'] as Dir[]) { const k = key(x + DV[d][0], y + DV[d][1]); if (set.has(k) && !dist.has(k)) { dist.set(k, dist.get(c)! + 1); q.push(k); } } }
    const sorted = [...dist.entries()].sort((a, b) => b[1] - a[1]); const bossK = sorted[0][0];
    const deadEnds = cells.map(c => key(...c)).filter(k => k !== '0,0' && k !== bossK && (['n', 's', 'e', 'w'] as Dir[]).filter(d => { const [x, y] = k.split(',').map(Number); return set.has(key(x + DV[d][0], y + DV[d][1])); }).length === 1);
    const treasureK = deadEnds[0] || sorted[Math.floor(sorted.length / 2)][0];
    const eliteK = sorted.find(([k]) => k !== bossK && k !== treasureK && k !== '0,0' && dist.get(k)! >= 2)?.[0];
    for (const [x, y] of cells) {
      const k = key(x, y); const doors: any = {}; for (const d of ['n', 's', 'e', 'w'] as Dir[]) if (set.has(key(x + DV[d][0], y + DV[d][1]))) doors[d] = true;
      this.rooms.set(k, { gx: x, gy: y, kind: k === '0,0' ? 'start' : k === bossK ? 'boss' : k === treasureK ? 'treasure' : k === eliteK ? 'elite' : 'fight', cleared: k === '0,0' || k === treasureK, doors, seed: Math.random() * 1e6 | 0, depth: dist.get(k)! });
    }
  }

  // ---------- rooms ----------
  enterRoom(r: Room, from: Dir | null) {
    (r as any).visited = true;
    this.cur = r; this.puddingUsed = false; this.careUsed = false; this.pending = 0; this.time.removeAllEvents(); this.layer.removeAll(true); this.foes.forEach(f => { f.spr.destroy(); f.tag?.destroy(); }); this.foes = []; this.shots.forEach(s => s.spr.destroy()); this.shots = []; this.obst = []; this.torches = []; this.frostZones.forEach(z => z.g.destroy()); this.frostZones = []; this.rewindUsed = false; this.rescueUsed = false; this.hist = []; this.bossFoe = null;
    const L = this.layer; this.flat = []; this.face?.destroy(); this.face = null;
    // walls with door gaps
    const wall = (x: number, y: number, w: number, h: number) => { const t = this.add.tileSprite(x, y, w, h, 'brick').setOrigin(0); L.add(t); this.flat.push(t); };
    const gapX = [W / 2 - DOOR / 2, W / 2 + DOOR / 2], gapY = [H / 2 - DOOR / 2, H / 2 + DOOR / 2];
    if (r.doors.n) { wall(0, 0, gapX[0], WT); wall(gapX[1], 0, W - gapX[1], WT); } else wall(0, 0, W, WT);
    if (r.doors.s) { wall(0, H - WL, gapX[0], WL); wall(gapX[1], H - WL, W - gapX[1], WL); } else wall(0, H - WL, W, WL);
    if (r.doors.w) { wall(0, 0, WL, gapY[0]); wall(0, gapY[1], WL, H - gapY[1]); } else wall(0, 0, WL, H);
    if (r.doors.e) { wall(W - WL, 0, WL, gapY[0]); wall(W - WL, gapY[1], WL, H - gapY[1]); } else wall(W - WL, 0, WL, H);
    L.add(this.add.rectangle(0, WT - 10, W, 10, 0x000010, .35).setOrigin(0));
    // torches on the top wall
    for (const tx of [W * .22, W * .78]) { { const s = this.add.image(tx, WT - 40, 'torch').setScale(1.4); L.add(s); this.flat.push(s); } this.torches.push({ x: tx, y: WT - 70 }); const fl = this.add.image(tx, WT - 74, 'fireball').setScale(.9).setBlendMode(Phaser.BlendModes.ADD); L.add(fl); this.tweens.add({ targets: fl, scale: 1.1, duration: 180, yoyo: true, repeat: -1 }); }
    // obstacles from a seeded template
    const rng = new Phaser.Math.RandomDataGenerator([String(r.seed)]);
    if (r.kind !== 'boss' && r.kind !== 'start') {
      const tpl = rng.pick(['pillars4', 'crates', 'ring', 'lanes', 'empty']);
      const put = (x: number, y: number, k: string, rad: number) => { const s = this.add.image(x, y, k).setOrigin(.5, .88).setScale(1.2).setDepth(y); this.obst.push({ x, y: y - 20, r: rad, spr: s }); L.add(s); };
      if (tpl === 'pillars4') for (const [x, y] of [[.3, .35], [.7, .35], [.3, .72], [.7, .72]]) put(W * x, H * y, 'pillar', 52);
      if (tpl === 'crates') for (let i = 0; i < 5; i++) put(rng.between(RX0 + 200, RX1 - 200), rng.between(RY0 + 150, RY1 - 150), 'crate', 46);
      if (tpl === 'ring') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; put(W / 2 + Math.cos(a) * 330, H / 2 + 40 + Math.sin(a) * 210, 'pillar', 48); }
      if (tpl === 'lanes') for (const x of [.36, .64]) for (const y of [.3, .5, .7]) put(W * x, H * y + 40, 'crate', 44);
    }
    // closed doors (ice) until the room is cleared
    this.doorsOpen = r.cleared;
    this.hud.doors = []; this.hud.doorLabels = [];
    for (const d of Object.keys(r.doors) as Dir[]) {
      const [x, y, rot] = d === 'n' ? [W / 2, WT - 32, 0] : d === 's' ? [W / 2, H - WL + 32, 0] : d === 'w' ? [WL - 32, H / 2, Math.PI / 2] : [W - WL + 32, H / 2, Math.PI / 2];
      const s = this.add.image(x, y, 'door').setRotation(rot).setScale(1.38, 1).setVisible(!r.cleared); L.add(s); this.hud.doors.push(s);
      const nb = this.rooms.get((r.gx + DV[d][0]) + ',' + (r.gy + DV[d][1]));
      const [lx, ly] = d === 'n' ? [W / 2, WT + 46] : d === 's' ? [W / 2, H - WL - 46] : d === 'w' ? [WL + 110, H / 2 - 60] : [W - WL - 110, H / 2 - 60];
      const lt = this.add.text(lx, ly, '', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '26px', color: '#ffe7b0', stroke: '#05070f', strokeThickness: 6, align: 'center' }).setOrigin(.5).setDepth(6500); L.add(lt);
      (lt as any).dir = d; (lt as any).nb = nb; this.hud.doorLabels.push(lt);
    }
    this.labelDoors();
    { const dg = this.add.graphics().setDepth(6400); L.add(dg); this.hud.doorG = dg; }
    // place player
    if (from) { const [dx, dy] = DV[OPP[from]]; this.p.x = W / 2 + dx * (W / 2 - WL - 90); this.p.y = H / 2 + 30 + dy * (H / 2 - WL - 90); this.d.x = this.p.x - dx * 70; this.d.y = this.p.y - dy * 70; }
    if (r.kind === 'treasure' && !r['looted' as any]) this.spawnTreasure(r);
    if (!r.cleared) this.time.delayedCall(700, () => this.startCombat());
    this.drawMap(); this.dress(r);
  }
  // the rendered room: one picture, with a piece of the open-door and iced-door pictures laid over each door; obstacles and foes keep their places and sizes
  dress(r: Room) {
    if (!this.kit.ready) return; const L = this.layer; this.flat.forEach(o => o.destroy()); this.flat = [];
    const CUT: Record<Dir, number[]> = { n: [800, 0, 320, 172], s: [800, 904, 320, 176], w: [0, 330, 142, 340], e: [1778, 330, 142, 340] }, cut = (im: Phaser.GameObjects.Image, d: Dir) => { const [x, y, w, h] = CUT[d], k = im.frame.width / W; return im.setRotation(0).setOrigin(0).setPosition(0, 0).setDisplaySize(W, H).setCrop(x * k, y * k, w * k, h * k); };
    const back = [this.add.image(0, 0, 'uroom0').setOrigin(0).setDisplaySize(W, H)]; const dim = r.kind === 'boss' ? 0x988cbc : 0xa2a8cc; back[0].setTint(dim); // the floor steps back, so foes, shots and warnings stand out
    (Object.keys(r.doors) as Dir[]).forEach((d, i) => { const o = cut(this.add.image(0, 0, 'uroom1'), d); o.setTint(dim); back.push(o); const s = this.hud.doors[i]; if (s) cut(s.setTexture('uroom2'), d).setTint(dim); });
    L.addAt(back, 0);
    for (const o of this.obst) { const k = o.spr.texture.key, n = k === 'pillar' ? 'upil' : k === 'crate' ? (o.spr === (r as any).chestSpr ? 'uch0' : 'ucrt') : ''; if (n) this.look(o.spr, n, n === 'upil' ? 1.12 : n === 'ucrt' ? 1.08 : 1).clearTint(); }
  }
  look(im: Phaser.GameObjects.Image, n: string, k = 1) { const f = FRAMES[n]; return im.setTexture('und_things', n).setOrigin(f[4], f[5]).setScale(k * 100 / f[6]); }
  foeArt(spr: Phaser.GameObjects.Image, kind: string) {
    const n = ({ wraith: 'gwraith', spitter: 'uspit', shell: 'garmor', knight: 'uknight' } as Record<string, string>)[kind], big = spr.scale;
    if (n) this.look(spr, n, kind === 'knight' ? 1.05 : 1.1).setScale((kind === 'knight' ? .85 : .95) * big / (kind === 'knight' ? 2.2 : 1.25));
    else if (kind === 'boss') { spr.setTexture('bgear').setDisplaySize(448, 448); this.face = this.add.image(spr.x, spr.y, 'bface').setDisplaySize(318, 318).setDepth(10.5); }
  }

  startCombat() {
    const r = this.cur, bt = BT();
    if (r.kind === 'boss') { this.spawnBoss(); return; }
    this.wave = 0; this.spawnLeft = 0; this.nextWave();
    if (r.kind === 'elite') bt.bark('这间屋子……温度低得不正常。小心。');
  }
  nextWave() {
    const r = this.cur, depth = r.depth, elite = r.kind === 'elite';
    const waves = elite ? 3 : depth >= 3 ? 2 : 1; if (this.wave >= waves) return false;
    this.wave++; const n = 4 + depth + (elite ? 3 : 0) + this.wave;
    this.pending += n;
    for (let i = 0; i < n; i++) this.time.delayedCall(i * 260, () => {
      this.pending--;
      const roll = Math.random(); const kind = elite && i === 0 ? 'knight' : roll < .16 + depth * .03 ? 'shell' : roll < .42 ? 'spitter' : roll < .58 ? 'wisp' : 'wraith';
      const side = Math.floor(Math.random() * 4); const x = side === 0 ? Phaser.Math.Between(RX0 + 80, RX1 - 80) : side === 1 ? RX1 - 70 : side === 2 ? Phaser.Math.Between(RX0 + 80, RX1 - 80) : RX0 + 70; const y = side === 0 ? RY0 + 60 : side === 2 ? RY1 - 60 : Phaser.Math.Between(RY0 + 80, RY1 - 80);
      this.spawnFoe(kind, x, y);
    });
    return true;
  }
  spawnFoe(kind: string, x: number, y: number) {
    const tex = kind === 'knight' ? 'shell' : kind; const stats: any = { wraith: [4, 3, 34], spitter: [3, 2, 32], shell: [7, 8, 38], wisp: [1, 1, 18], knight: [22, 16, 56] }[kind];
    const spr = this.add.image(x, y, tex).setOrigin(.5, .8).setScale(kind === 'knight' ? 2.2 : kind === 'wisp' ? 1.6 : 1.25).setAlpha(0); this.tweens.add({ targets: spr, alpha: 1, duration: 300 });
    if (kind === 'knight') spr.setTint(0xb8d8ff); if (this.kit.ready) this.foeArt(spr, kind);
    this.foes.push({ spr, kind, x, y, vx: 0, vy: 0, r: stats[2], hp: stats[0] * BT().diff().foe, max: stats[0] * BT().diff().foe, poise: stats[1], maxPoise: stats[1], broken: 0, frost: 0, frozen: 0, burn: 0, burnTick: 0, cd: Phaser.Math.FloatBetween(.8, 2), wind: 0, lunge: 0, stun: 0, hurt: 0, dead: false });
    this.burst(x, y, 0xbfe8ff, 12);
    const cur = this.cur; if (kind !== 'wisp' && cur && ((cur.depth >= 2 && Math.random() < .2) || (cur.kind === 'elite' && kind !== 'knight' && Math.random() < .5))) this.makeElite(this.foes[this.foes.length - 1]);
  }
  // 精英词缀: each one asks for a different answer from the ice/fire toolkit
  makeElite(f: Foe) {
    const A: Record<string, [string, number, string]> = { blaze: ['炽热', 0xffa060, '它身上带火——火伤害减半，用冰去碎它！'], frostclad: ['寒甲', 0x7ad8ff, '寒甲冻不住，但怕火——交给我！'], swift: ['迅捷', 0x9affb0, '它好快——盯住它头上的红光，看准了再闪。'], stalwart: ['坚韧', 0xffd47a, '它扛得住普通攻击，出招时还不会被打断——弹反或者重击！'], split: ['分裂', 0xd8a0ff, '打碎它会裂成小的——用范围的火一起烧掉。'] };
    const k = Phaser.Utils.Array.GetRandom(Object.keys(A)); const [n, col, tip] = A[k]; f.elite = k; f.hp *= 1.8; f.max *= 1.8; f.spr.setScale(f.spr.scale * 1.2).setTint(col); if (k === 'stalwart') { f.poise *= 2; f.maxPoise *= 2; }
    f.tag = this.add.text(f.x, f.y - 140, '精英 · ' + n, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '26px', color: '#' + col.toString(16).padStart(6, '0'), stroke: '#0a0618', strokeThickness: 6 }).setOrigin(.5).setDepth(8800);
    const seen = (this as any)._eliteSeen = (this as any)._eliteSeen || {}; if (!seen[k]) { seen[k] = 1; this.time.delayedCall(500, () => BT().bark(tip)); }
  }
  spawnBoss() {
    const bt = BT(); const spr = this.add.image(W / 2, H / 2 - 40, 'gear').setScale(1.4); if (this.kit.ready) this.foeArt(spr, 'boss');
    const f: Foe = { spr, kind: 'boss', x: W / 2, y: H / 2 - 40, vx: 0, vy: 0, r: 190, hp: 260 * BT().diff().foe, max: 260 * BT().diff().foe, poise: 40, maxPoise: 40, broken: 0, frost: 0, frozen: 0, burn: 0, burnTick: 0, cd: 2, wind: 0, lunge: 0, stun: 0, hurt: 0, dead: false, boss: true, ang: 0, phase: 1 };
    this.foes.push(f); this.bossFoe = f; bt.AU.play('battle', 1); bt.AU.sfx('toll');
    this.busy = true; const tok = this.tok;
    bt.say(['|隧道尽头是一个巨大的圆形机房。正中央，一枚裂开的黄铜齿轮悬在半空，钟面冻成了冰。', 'yao|齿轮守卫……它在守着钟芯。', 'yao|冰会让它变脆，火会让它融化。你冻住它，我来烧——', 'me|冰火两重天。', 'yao|对。打出「融化」！']).then(() => { if (bt.alive(tok)) this.busy = false; });
  }
  spawnTreasure(r: Room) {
    const bt = BT(); const L = this.layer;
    const chest = this.add.image(W / 2, H / 2, 'crate').setScale(1.4).setTint(0xffe0a0); L.add(chest);
    const gl = this.add.image(W / 2, H / 2 - 30, 'gWarm').setScale(2).setBlendMode(Phaser.BlendModes.ADD).setAlpha(this.kit.ready ? .45 : 1); L.add(gl);
    this.obst.push({ x: W / 2, y: H / 2, r: 50, spr: chest }); (r as any).chestSpr = chest;
    (r as any).chest = { x: W / 2, y: H / 2, open: false };
    bt.bark('那边有个箱子，上面落着很厚的灰。');
  }

  roomCleared() {
    const r = this.cur, bt = BT(); if (r.cleared) return; r.cleared = true; this.doorsOpen = true;
    this.hud.doors.forEach((s: any) => this.tweens.add({ targets: s, alpha: 0, duration: 400, onComplete: () => s.setVisible(false) }));
    bt.AU.sfx('gate'); this.drawMap(); this.labelDoors();
    if (r.kind === 'boss') { this.bossDown(); return; }
    this.bond(r.kind === 'elite' ? 4 : 2);
    this.time.delayedCall(600, () => this.offerCards(r.kind === 'elite'));
  }

  // ---------- skill cards ----------
  offerCards(elite: boolean) {
    const bt = BT(); const opts = offer(this.skills, bt.G.mem || [], 3); if (!opts.length) return;
    this.picking = true; let sel = 0; const cont = this.add.container(0, 0).setDepth(9000);
    cont.add(this.add.rectangle(0, 0, W, H, 0x02040a, .72).setOrigin(0));
    cont.add(this.add.text(W / 2, 170, elite ? '精英房间 · 选择一项能力' : '选择一项能力', { fontFamily: '"Wenkai",serif', fontSize: '54px', color: '#ffe7b0' }).setOrigin(.5));
    cont.add(this.add.text(W / 2, 236, '每一种能力背后，都有一段和 Dream 一起经历的事', { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '26px', color: '#b8c6e8' }).setOrigin(.5));
    const cards = opts.map((k: Skill, i) => {
      const x = W / 2 + (i - (opts.length - 1) / 2) * 520, y = 600; const c = this.add.container(x, y);
      const bg = this.add.rectangle(0, 0, 460, 560, SIDE_COL[k.side], .95).setStrokeStyle(4, 0xffe7b0, .3);
      const side = this.add.text(0, -236, SIDE_NAME[k.side], { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '24px', color: '#ffe7b0' }).setOrigin(.5);
      const nm = this.add.text(0, -170, k.name + (this.skills.has(k.id) ? ' +' : ''), { fontFamily: '"Wenkai",serif', fontSize: '42px', color: '#ffffff', align: 'center', wordWrap: { width: 400 } }).setOrigin(.5);
      const ds = this.add.text(0, 10, k.desc, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '27px', color: '#e8eefc', align: 'center', wordWrap: { width: 390, useAdvancedWrap: true }, lineSpacing: 10 }).setOrigin(.5, 0);
      const ky = this.add.text(0, 240, String(i + 1), { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '30px', color: '#ffe7b0' }).setOrigin(.5);
      c.add([bg, side, nm, ds, ky]); c.setSize(460, 560).setInteractive({ useHandCursor: true }).on('pointerdown', () => choose(i)).on('pointerover', () => { sel = i; paint(); });
      cont.add(c); return { c, bg };
    });
    const paint = () => cards.forEach((o, i) => { o.bg.setStrokeStyle(i === sel ? 8 : 4, 0xffe7b0, i === sel ? 1 : .3); o.c.setScale(i === sel ? 1.04 : 1); });
    paint();
    const kb = this.input.keyboard!;
    const onKey = (e: KeyboardEvent) => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') { sel = (sel + opts.length - 1) % opts.length; paint(); } else if (e.code === 'ArrowRight' || e.code === 'KeyD') { sel = (sel + 1) % opts.length; paint(); } else if (/Digit[1-3]/.test(e.code)) { const i = +e.code.slice(-1) - 1; if (i < opts.length) choose(i); } else if (e.code === 'KeyJ' || e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') choose(sel); };
    const choose = (i: number) => { kb.off('keydown', onKey); const k = opts[i]; this.learn(k); cont.destroy(); this.picking = false; };
    kb.on('keydown', onKey);
  }
  learn(k: Skill) {
    const bt = BT(); this.skills.set(k.id, (this.skills.get(k.id) || 0) + 1);
    if (k.id === 'hp') { this.maxHp++; this.hp = this.maxHp; }
    { const lv: any = Object.fromEntries(this.skills); if ((this as any)._soup && lv.frate) { lv.frate--; if (lv.frate <= 0) delete lv.frate; } bt.G.skillLv = lv; bt.G.skills = Object.keys(lv); } bt.save(); bt.AU.sfx('perfect', .7); bt.UI.toast('获得能力', k.name);
    const lines: Record<string, string> = { parry: '冰霜剑？你什么时候练的。', hook: '钩索……别拽我啊，拽它们！', rewind: '那块怀表……刚才是不是走了一秒？', fdash: '辣椒的力量！', phoenix: '我觉得我能飞。', shield: '手套还热着吧？', ember: '灯在，我就在。', storm: '冰和火，一起上！', reso: '对上节拍了。', rescue: '有我在，你倒不下。' };
    if (lines[k.id]) bt.bark(lines[k.id]);
    this.refreshHud();
  }

  // ---------- update ----------
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return;
    if (bt.paused() || this.picking) { this.renderDark(); return; }
    if (bt.eqv() !== this.eqv) this.regear();
    // open doorways glow, with an arrow pointing out (gold = the ★ route), so it's obvious where the way on is
    { const dg = this.hud.doorG; if (dg) { dg.clear(); if (this.cur.cleared) { const rt = this.route(), t = this.time.now / 1000, p = .5 + .5 * Math.sin(t * 5);
      for (const d of Object.keys(this.cur.doors) as Dir[]) { const gold = rt.dir === d && this.cur.kind !== 'boss', col = gold ? 0xffd47a : 0xdfe8ff;
        const [x, y] = d === 'n' ? [W / 2, WT + 20] : d === 's' ? [W / 2, H - WL - 20] : d === 'w' ? [WL + 20, H / 2] : [W - WL - 20, H / 2];
        const [vx, vy] = DV[d]; const w = d === 'n' || d === 's'; dg.fillStyle(col, .12 + .1 * p); if (w) dg.fillRect(x - 130, y - 30, 260, 60); else dg.fillRect(x - 30, y - 130, 60, 260);
        const ax = x + vx * (14 + p * 10), ay = y + vy * (14 + p * 10), px = -vy, py = vx; dg.fillStyle(col, .7 + .3 * p).fillTriangle(ax + vx * 34, ay + vy * 34, ax + px * 30, ay + py * 30, ax - px * 30, ay - py * 30); } } } }
    let dt = Math.min(dms / 1000, .05);
    if (this.freeze > 0) { this.freeze -= dt; this.renderDark(); return; }
    const busy = this.busy || bt.UI.active();
    const pdt = dt, edt = dt * (this.slow > 0 ? .3 : 1) * (this.resoT > 0 ? .4 : 1);
    this.slow = Math.max(0, this.slow - dt); this.resoT = Math.max(0, this.resoT - dt);
    this.swapCd -= dt; this.posCd -= dt; this.chainT -= dt; if (this.chainT <= 0) this.chainN = 0;
    if (!busy && (Phaser.Input.Keyboard.JustDown(this.keys.V) || this.edge('swappos'))) this.swapPos();
    if (!busy) this.updGrab(dt);
    if (!busy && (Phaser.Input.Keyboard.JustDown(this.keys.C) || this.edge('swap'))) this.swap();
    if (!busy) { if (this.ctrlD) { this.updDreamCtl(pdt); this.updKnightAI(pdt); } else { this.updPlayer(pdt); this.updDream(pdt); } }
    this.updFoes(busy ? 0 : edt); this.updShots(busy ? 0 : edt, pdt);
    this.updZones(edt);
    // style / combo rank decay
    this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; this.style = Math.max(0, this.style - dt * (6 + this.style * .03));
    // room flow
    if (!busy && !this.cur.cleared && this.pending <= 0 && this.foes.length && this.foes.every(f => f.dead)) { this.foes.forEach(f => { f.spr.destroy(); f.tag?.destroy(); }); this.foes = []; if (!this.nextWave()) this.roomCleared(); }
    if (!busy && this.doorsOpen) this.checkExit();
    const chest = (this.cur as any).chest; if (chest && !chest.open && Phaser.Math.Distance.Between(this.p.x, this.p.y, chest.x, chest.y) < 130) this.openChest(chest);
    { const b = this.buff, a = this as any; if (a._fg !== undefined && this.fireG > a._fg) this.fireG = Math.min(1, a._fg + (this.fireG - a._fg) * (b.fireGain || 1)); if (a._jg !== undefined && this.jointG > a._jg) this.jointG = Math.min(1, a._jg + (this.jointG - a._jg) * (b.jointGain || 1)); a._fg = this.fireG; a._jg = this.jointG; }
    this.place(); this.renderDark(); this.refreshHud();
  }

  axis() { const k = this.keys, h = BT().held; return [(k.D.isDown || k.RIGHT.isDown || h('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || h('left') ? 1 : 0), (k.S.isDown || k.DOWN.isDown || h('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || h('up') ? 1 : 0)]; }
  edge(a: string) { const v = !!BT().held(a); const was = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !was; }
  nearest(x: number, y: number, max = 9999) { let b: Foe | null = null, bd = max; for (const f of this.foes) { if (f.dead) continue; const d = Phaser.Math.Distance.Between(x, y, f.x, f.y) - f.r; if (d < bd) { bd = d; b = f; } } return b; }

  updPlayer(dt: number) {
    const p = this.p, k = this.keys, JD0 = Phaser.Input.Keyboard.JustDown, JU0 = Phaser.Input.Keyboard.JustUp, bt0 = BT();
    const T = { dash: this.edge('dash'), parry: this.edge('jump'), act: this.edge('act'), fin: this.edge('finisher'), shootDown: !!bt0.held('shoot'), throwDown: !!bt0.held('throw') };
    const JD = (key: any) => JD0(key) || (key === k.K && T.dash) || (key === k.SPACE && T.parry) || (key === k.E && T.act) || (key === k.Q && T.fin);
    const swordDown = k.J.isDown || T.shootDown; const swordUp = JU0(k.J) || (!T.shootDown && this.prevHeld['_sword'] && !k.J.isDown); this.prevHeld['_sword'] = T.shootDown;
    this.inv -= dt; this.atk.cd -= dt; this.atk.rec -= dt; this.atk.chainT -= dt; this.dash.cd -= dt; this.parry.cd -= dt; this.parry.t -= dt; this.throwCd -= dt;
    if (this.atk.chainT <= 0) this.atk.chain = 0;
    const [ax, ay] = this.axis(); const len = Math.hypot(ax, ay) || 1; if (ax || ay) { p.fx = ax / len; p.fy = ay / len; }
    // dash (also cancels attack recovery)
    if (JD(k.K) && this.dash.cd <= 0) {
      if (this.atk.rec > 0) { this.addStyle(8, '取消'); this.atk.rec = 0; }
      this.dash.t = .2; this.dash.cd = .55 * this.buff.dashCd; this.dash.dx = ax || ay ? ax / len : p.fx; this.dash.dy = ax || ay ? ay / len : p.fy; this.dash.perfectChk = .16; this.inv = Math.max(this.inv, .24); BT().AU.sfx('dash', .6);
      if (this.skills.has('hook')) { const f = this.nearest(p.x, p.y, 520); if (f && !f.boss) { this.tweens.add({ targets: f, x: p.x + this.dash.dx * 90, y: p.y + this.dash.dy * 90, duration: 160 }); f.stun = 1.2; this.addFrost(f, 2); this.line(p.x, p.y - 40, f.x, f.y - 30, 0xd8c08a); } }
      if (this.skills.has('frost')) this.time.delayedCall(200, () => this.addZone(p.x, p.y));
    }
    if (this.dash.t > 0) { this.dash.t -= dt; this.move(p, this.dash.dx * 1500 * dt, this.dash.dy * 1500 * dt, 30); if (this.dash.perfectChk > 0) { this.dash.perfectChk -= dt; if (this.threatNear(p.x, p.y, 110)) { this.dash.perfectChk = 0; this.slow = 1.1; this.addStyle(20, '完美闪避'); this.jointG = Math.min(1, this.jointG + .12); BT().AU.sfx('perfect', .5); this.cameras.main.flash(120, 140, 200, 255); } } }
    else { const sp = (this.atk.hold > .1 ? 260 : 470) * (this.atk.rec > 0 ? .35 : 1); this.move(p, ax / len * sp * dt * (ax || ay ? 1 : 0), ay / len * sp * dt * (ax || ay ? 1 : 0), 30); }
    // parry
    if (JD(k.SPACE) && this.parry.cd <= 0) { this.parry.t = this.skills.has('parry') ? .34 : .22; this.parry.cd = .55; BT().AU.sfx('shield', .5); }
    p.ring.setVisible(this.parry.t > 0);
    // sword: tap combo / hold heavy
    if (swordDown) this.atk.hold += dt;
    if (swordUp) { if (this.atk.hold > .35) this.swing(true); else if (this.atk.cd <= 0) this.swing(false); this.atk.hold = 0; }
    // snowball
    if ((k.L.isDown || T.throwDown) && this.throwCd <= 0) { this.throwCd = .3 / (1 + .25 * (this.skills.get('rate') || 0)); this.throwSnow(); }
    // Dream's tactic
    const TK = [k.ONE, k.TWO, k.THREE, k.FOUR]; TK.forEach((q: any, i: number) => { if (q && JD0(q)) { this.manualT = this.time.now; this.setTactic(i); } }); if (this.edge('tactic')) { this.manualT = this.time.now; this.setTactic((this.tactic + 1) % 4); }
    // Dream skill & joint finisher
    if (this.d.caught) { if (JD(k.E) && Phaser.Math.Distance.Between(p.x, p.y, this.d.x, this.d.y) < 170) this.rescueTap(); }
    else if (JD(k.E) && this.fireG >= 1) this.dreamBurst();
    if (JD(k.Q) && this.jointG >= 1) this.finisher();
    // shield regen
    if (this.skills.has('shield') && this.shield <= 0) { this.shieldCd -= dt; if (this.shieldCd <= 0) { this.shield = 1; } }
    p.shieldFx.setVisible(this.shield > 0);
    // history for the 0408 watch
    this.hist.push({ x: p.x, y: p.y, hp: this.hp, t: this.time.now }); while (this.hist.length && this.time.now - this.hist[0].t > 3000) this.hist.shift();
  }
  threatNear(x: number, y: number, r: number) { return this.shots.some(s => s.kind === 'enemy' && Phaser.Math.Distance.Between(x, y, s.x, s.y) < r) || this.foes.some(f => !f.dead && f.lunge > 0 && Phaser.Math.Distance.Between(x, y, f.x, f.y) < r + f.r); }

  aimAt(range: number) { const p = this.p, f = this.nearest(p.x, p.y, range); if (f) { const a = Math.atan2(f.y - 20 - (p.y - 30), f.x - p.x); return [Math.cos(a), Math.sin(a)]; } return [p.fx, p.fy]; }
  swing(heavy: boolean) {
    this.habit.melee++;
    BT().AU.sfx(heavy ? 'swordBig' : 'sword', heavy ? .9 : .75);
    const p = this.p, bt = BT(); const [dx, dy] = this.aimAt(heavy ? 260 : 200); p.fx = dx; p.fy = dy;
    const chain = heavy ? 0 : this.atk.chain; const reach = heavy ? 230 : 170 + chain * 15, arc = heavy ? 1.6 : 1.15, dmg = (heavy ? 4 : chain === 2 ? 2.2 : 1.2) * this.buff.dmg, poise = heavy ? 7 : 1.5 + chain;
    this.atk.cd = heavy ? .5 : chain === 2 ? .38 : .17; this.atk.rec = heavy ? .3 : .14; this.atk.chain = heavy ? 0 : (chain + 1) % 3; this.atk.chainT = .6;
    // slash arc visual
    const g = this.add.graphics().setDepth(4000).setBlendMode(Phaser.BlendModes.ADD); const a0 = Math.atan2(dy, dx); g.lineStyle(heavy ? 22 : 12, heavy ? 0xbfe8ff : 0xe8f6ff, .85); g.beginPath(); g.arc(p.x, p.y - 30, reach * .8, a0 - arc / 2, a0 + arc / 2); g.strokePath();
    this.tweens.add({ targets: g, alpha: 0, duration: heavy ? 260 : 150, onComplete: () => g.destroy() });
    bt.AU.sfx(heavy ? 'crash' : 'shoot', heavy ? .5 : .4); let hits = 0;
    for (const f of this.foes) { if (f.dead) continue; const d = Phaser.Math.Distance.Between(p.x, p.y - 30, f.x, f.y - 20); if (d > reach + f.r) continue; let da = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(f.y - 20 - (p.y - 30), f.x - p.x) - a0)); if (da > arc / 2 + .25 && d > f.r + 20) continue;
      hits++; let m = dmg; if (f.frozen > 0 && heavy) { m *= 3; f.frozen = 0; this.react(f, '碎冰', 0xbfe8ff, 18); BT().AU.sfx('iceBreak', .8); } this.hit(f, m, poise, 'ice', heavy ? 1 : .5); impact(this, f.x, f.y - 30, 0xbfe8ff, heavy, f.y + 50); if (f.boss) BT().AU.sfx('clang', heavy ? .9 : .5);
      if (!f.boss) { const kb = heavy ? 260 : 90; f.vx += dx * kb; f.vy += dy * kb; } }
    if (hits) { if (heavy) punch(this, .035, 110); this.freeze = heavy ? .07 : .035; this.cameras.main.shake(heavy ? 120 : 60, heavy ? .006 : .002); }
  }
  throwSnow() {
    this.habit.ranged++;
    const p = this.p; const [dx, dy] = this.aimAt(1100); const n = 1 + (this.skills.get('multi') || 0); const a0 = Math.atan2(dy, dx);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .14; this.addShot(p.x + Math.cos(a) * 30, p.y - 40, Math.cos(a) * 1100, Math.sin(a) * 1100, 'snow', .7, 1, 14); }
    BT().AU.sfx('shoot', .3);
  }

  setTactic(i: number, why = '') { if (i === this.tactic) return; this.tactic = i; const bt = BT(); bt.AU.sfx('blip', 900 + i * 150); bt.bark(why || ['进攻！危险的那几个交给我。', '防守！我帮你挡子弹。', '配合！你先冻住它们，我来融化。', '救援！我盯着你的血量。'][i]); }
  updDream(dt: number) {
    if (this.d.caught) return;
    this.dreamBrain(dt);
    const d = this.d, p = this.p, T = this.tactic; this.healCd -= dt; this.interceptCd -= dt;
    // positioning: attack roams ahead, defend stands between you and danger, support/rescue stays close
    const threat = this.nearest(p.x, p.y, 700); let tx = p.x - p.fx * 90 - 40, ty = p.y - p.fy * 90 + 30;
    if (T === 0 && threat) { tx = (p.x + threat.x) / 2 + 60; ty = (p.y + threat.y) / 2; }
    if (T === 1 && threat) { const a = Math.atan2(threat.y - p.y, threat.x - p.x); tx = p.x + Math.cos(a) * 110; ty = p.y + Math.sin(a) * 110; }
    if (T === 3) { tx = p.x - 70; ty = p.y + 20; }
    tx = Phaser.Math.Clamp(tx, RX0 + 40, RX1 - 40); ty = Phaser.Math.Clamp(ty, RY0 + 40, RY1 - 20);
    if (!d.dashing) { d.x += (tx - d.x) * Math.min(1, dt * 3.2); d.y += (ty - d.y) * Math.min(1, dt * 3.2); }
    this.dreamCd -= dt; this.fdashCd -= dt * (T === 0 ? 1.5 : 1);
    const rate = (1 + .35 * (this.skills.get('frate') || 0)) * [1.3, .6, 1, .5][T];
    // target choice depends on the tactic
    const live = this.foes.filter(q => !q.dead && Phaser.Math.Distance.Between(d.x, d.y, q.x, q.y) < 1000);
    const danger = (q: Foe) => ({ boss: 5, knight: 4, spitter: 3, shell: 2, wraith: 1, wisp: 1 } as any)[q.kind] * 300 - Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y) * .3;
    let f: Foe | null = null;
    if (T === 0) f = live.sort((a, b) => danger(b) - danger(a))[0] || null;
    else if (T === 2) f = live.find(q => q.frozen > 0 || q.broken > 0) || null;
    else f = this.nearest(d.x, d.y, 950);
    if (T === 2 && !f) this.fireG = Math.min(1, this.fireG + dt * .03);
    if (f && this.dreamCd <= 0) { this.dreamCd = 1.05 / rate; const a = Math.atan2(f.y - 20 - (d.y - 40), f.x - d.x); this.addShot(d.x, d.y - 40, Math.cos(a) * 720, Math.sin(a) * 720, 'fire', 1.4, 1.3 * (T === 2 ? 1.4 : 1), 18 + 4 * (this.skills.get('frate') || 0)); }
    // defend: burn enemy bullets that come close
    if (T === 1 && this.interceptCd <= 0) { for (const s of this.shots) if (s.kind === 'enemy' && (Phaser.Math.Distance.Between(s.x, s.y, d.x, d.y - 40) < 170 || Phaser.Math.Distance.Between(s.x, s.y, p.x, p.y - 30) < 120)) { s.life = 0; this.burst(s.x, s.y, 0xff8a3a, 6); this.interceptCd = .18; break; } }
    // rescue: throws candy when you are hurt
    if (T === 3 && this.style2 !== 'rival' && this.hp < this.maxHp && this.healCd <= 0) { this.healCd = this.hp <= 1 ? 4 : 9; this.hp++; this.pop(p.x, p.y - 120, '+1 糖果', '#ff9ab0', 34); BT().AU.sfx('pickup', .6); }
    if (this.skills.has('fdash') && this.fdashCd <= 0 && f && !d.dashing) {
      this.fdashCd = 5.5; d.dashing = true; const ex = f.x + (f.x - d.x) * .4, ey = f.y + (f.y - d.y) * .4; const sx = d.x, sy = d.y; BT().AU.sfx('dash', .5);
      this.tweens.add({ targets: d, x: Phaser.Math.Clamp(ex, RX0 + 40, RX1 - 40), y: Phaser.Math.Clamp(ey, RY0 + 40, RY1 - 40), duration: 260, onUpdate: () => { for (const q of this.foes) if (!q.dead && Phaser.Math.Distance.Between(d.x, d.y, q.x, q.y) < q.r + 50 && !(q as any)._fd) { (q as any)._fd = 1; this.hit(q, 2.5, 3, 'fire', .6); } }, onComplete: () => { d.dashing = false; this.foes.forEach(q => (q as any)._fd = 0); this.line(sx, sy - 30, d.x, d.y - 30, 0xff8a3a); } });
    }
    // rescue / candy
    if (this.hp === 1 && this.skills.has('rescue') && !this.rescueUsed) { this.rescueUsed = true; this.hp = this.maxHp; BT().bark('有我在，你倒不下。'); this.burst(p.x, p.y - 40, 0xff9ab0, 24); BT().AU.sfx('pickup'); this.bond(2); }
  }

  // Equipment, school, food and difficulty → combat numbers. Read on entry and again every time you close the pause menu after changing gear or difficulty.
  eqv = '';
  calcGear() {
    const bt = BT(), F = bt.G.food || {}, eq = (k: string) => bt.equipped(k), sch = (x: string) => bt.schoolOn(x), ch = bt.G.cho || {}; const notes: string[] = [];
    const style = ['tacit', 'rival', 'care'][ch.meet ?? 0] || 'tacit';
    const buff: any = { dmg: Math.min(2.2, (1 + (F['变态辣拉面'] ? .25 : 0) + (eq('sword3') ? .6 : eq('sword2') ? .3 : 0)) * (eq('emberCharm') ? .85 : 1)), dashCd: F['番茄鸡蛋面'] ? .75 : 1, pudding: !!F['约克郡布丁'], fireRate: (eq('scarf') ? 1.25 : 1) * (ch.glove === 1 ? 1.2 : 1), set: bt.setDone('manc'),
      all: eq('glassHeart') ? 1.25 : 1, fdmg: (eq('frostRing') ? .85 : 1) * (sch('fire') ? 1.25 : 1) * (style === 'rival' ? 1.2 : 1), thread: eq('twinThread'), frostNeed: eq('frostRing') ? 1 : 0, ice: sch('ice'), fire: sch('fire'), twin: sch('twin'),
      fireGain: (eq('emberCharm') ? 1.4 : 1) * (sch('fire') ? 1.25 : 1), jointGain: (sch('twin') ? 1.25 : 1) * (style === 'tacit' ? 1.15 : 1) * (1 + .25 * (bt.G.harmony || 0)), jointDmg: sch('twin') ? 1.4 : 1 };
    const maxHp = Math.max(2, 5 + (this.skills.get('hp') || 0) + (eq('warmer') ? 1 : 0) + (F['饺子'] ? 1 : 0) - (eq('glassHeart') ? 1 : 0) + bt.diff().hp);
    if (eq('glassHeart')) notes.push('玻璃心：伤害 +25%、生命 -1'); if (F['饺子']) notes.push('饺子：生命 +1'); if (F['变态辣拉面']) notes.push('变态辣拉面：伤害 +25%');
    if (eq('sword2') || eq('sword3')) notes.push((eq('sword3') ? '寒铁' : '淬火') + '冰霜剑'); for (const x of ['ice', 'fire', 'twin']) if (sch(x)) notes.push('流派「' + bt.SCHOOL[x].n + '」：' + bt.SCHOOL[x].d);
    if (bt.G.harmony) notes.push('音乐会和声 ' + Math.round(bt.G.harmony * 100) + '%：联合槽蓄能 +' + Math.round(25 * bt.G.harmony) + '%');
    notes.push(['搭档风格「默契」：Dream 主动进攻，联合槽蓄能 +15%', '搭档风格「较劲」：Dream 火力 +20%，但她不会主动给你糖', '搭档风格「照顾」：Dream 默认救援，每个房间第一次濒危时拉你一把'][ch.meet ?? 0] || '');
    return { buff, maxHp, notes: notes.filter(Boolean) };
  }
  regear() {
    const bt = BT(), g = this.calcGear(); const d = g.maxHp - this.maxHp; this.buff = g.buff; this.maxHp = g.maxHp; if (d > 0) this.hp += d; this.hp = Math.max(1, Math.min(this.hp, this.maxHp)); this.eqv = bt.eqv();
    bt.UI.toast('装备已生效', '新的装备和难度从现在开始计算（敌人血量从下一波起）');
  }

  // ---------- character switch: you can take Dream's hands for a while; the hand-off itself is an attack ----------
  swap(force = false) {
    const bt = BT(), p = this.p, d = this.d; if (force) { this.ctrlD = false; return; } if (this.d.caught) { this.pop(p.x, p.y - 140, 'Dream 被缠住了——先救她！', '#ff9ab0', 28); return; } if (this.swapCd > 0) { this.pop(p.x, p.y - 140, '接力冷却中', '#8a9ac8', 26); return; } this.swapCd = 2.5; this.ctrlD = !this.ctrlD;
    const o = this.ctrlD ? d : p, col = this.ctrlD ? 0xff8a3a : 0x9fd8ff, el = this.ctrlD ? 'fire' : 'ice';
    const c = this.add.circle(o.x, o.y - 30, 30, col, .45).setDepth(4500).setBlendMode(Phaser.BlendModes.ADD); this.tweens.add({ targets: c, radius: 280, alpha: 0, duration: 380, onComplete: () => c.destroy() });
    let n = 0; for (const f of this.foes) if (!f.dead && Phaser.Math.Distance.Between(o.x, o.y, f.x, f.y) < 280 + f.r) { n++; if (el === 'ice') { this.addFrost(f, 3); this.hit(f, 1.5, 4, 'ice'); } else this.hit(f, 2.5, 4, 'fire'); }
    if (n) { this.addStyle(12 + n * 4, this.ctrlD ? '接力 · 炎' : '接力 · 霜'); this.jointG = Math.min(1, this.jointG + .08 + n * .02); punch(this, .03, 100); }
    bt.AU.sfx(this.ctrlD ? 'boom' : 'shield', .5);
    if (!(this as any)._swapTip) { (this as any)._swapTip = 1; bt.hint('现在你在操作 Dream：<kbd>WASD</kbd> 移动 · 按住 <kbd>J</kbd> 连射火球 · <kbd>K</kbd> 火焰冲刺 · <kbd>C</kbd> 换回来（换人瞬间会放一次接力技）', 7); bt.bark('喂——你拿我的手干嘛！……行吧，借你一会儿。'); }
  }
  updDreamCtl(dt: number) {
    if (this.d.caught) { this.swap(true); return; }
    const d = this.d, k = this.keys, bt = BT(); this.inv -= dt; this.atk.cd -= dt; this.dash.cd -= dt; this.parry.cd -= dt; this.parry.t -= dt; this.throwCd -= dt; this.dreamCd -= dt; this.fdashCd -= dt; this.healCd -= dt;
    const [ax, ay] = this.axis(); const len = Math.hypot(ax, ay) || 1; if (ax || ay) { d.fx = ax / len; d.fy = ay / len; }
    if (!d.dashing) this.move(d, ax / len * 400 * dt * (ax || ay ? 1 : 0), ay / len * 400 * dt * (ax || ay ? 1 : 0), 26);
    const rate = 1 + .35 * (this.skills.get('frate') || 0);
    if ((k.J.isDown || bt.held('shoot')) && this.dreamCd <= 0) { this.dreamCd = .3 / rate; const f = this.nearest(d.x, d.y, 900); const a = f ? Math.atan2(f.y - 20 - (d.y - 40), f.x - d.x) : Math.atan2(d.fy || 0, d.fx || 1); this.addShot(d.x, d.y - 40, Math.cos(a) * 760, Math.sin(a) * 760, 'fire', 1.4, 1.1, 18 + 4 * (this.skills.get('frate') || 0)); }
    if ((Phaser.Input.Keyboard.JustDown(k.K) || this.edge('dash')) && this.fdashCd <= 0 && !d.dashing) { this.fdashCd = .9; d.dashing = true; const sx = d.x, sy = d.y; bt.AU.sfx('dash', .5);
      this.tweens.add({ targets: d, x: Phaser.Math.Clamp(d.x + (d.fx || 1) * 300, RX0 + 40, RX1 - 40), y: Phaser.Math.Clamp(d.y + (d.fy || 0) * 300, RY0 + 40, RY1 - 40), duration: 180, onUpdate: () => { for (const q of this.foes) if (!q.dead && Phaser.Math.Distance.Between(d.x, d.y, q.x, q.y) < q.r + 50 && !(q as any)._fd) { (q as any)._fd = 1; this.hit(q, 1.5, 3, 'fire', .4); } }, onComplete: () => { d.dashing = false; this.foes.forEach(q => (q as any)._fd = 0); this.line(sx, sy - 30, d.x, d.y - 30, 0xff8a3a); } }); }
    if ((Phaser.Input.Keyboard.JustDown(k.E) || this.edge('act')) && this.fireG >= 1) this.dreamBurst();
    if ((Phaser.Input.Keyboard.JustDown(k.Q) || this.edge('finisher')) && this.jointG >= 1) this.finisher();
    this.p.ring.setVisible(false); this.p.shieldFx.setVisible(this.shield > 0);
    this.hist.push({ x: this.p.x, y: this.p.y, hp: this.hp, t: this.time.now }); while (this.hist.length && this.time.now - this.hist[0].t > 3000) this.hist.shift();
  }
  updKnightAI(dt: number) {
    const p = this.p, d = this.d; this.atk.rec -= dt; this.atk.chainT -= dt; if (this.atk.chainT <= 0) this.atk.chain = 0;
    const f = this.nearest(d.x, d.y, 600); let tx = d.x + 110, ty = d.y + 20;
    if (f) { const a = Math.atan2(f.y - d.y, f.x - d.x); tx = d.x + Math.cos(a) * 150; ty = d.y + Math.sin(a) * 150; }
    tx = Phaser.Math.Clamp(tx, RX0 + 40, RX1 - 40); ty = Phaser.Math.Clamp(ty, RY0 + 40, RY1 - 20);
    const dx = tx - p.x, dy = ty - p.y, l = Math.hypot(dx, dy); if (l > 20) { this.move(p, dx / l * Math.min(l * 3.5, 380) * dt, dy / l * Math.min(l * 3.5, 380) * dt, 30); p.fx = dx / l; p.fy = dy / l; }
    const near = this.nearest(p.x, p.y, 160); if (near && this.atk.cd <= 0 && this.atk.rec <= 0) this.swing(false);
    if (this.threatNear(p.x, p.y, 120) && this.parry.cd <= 0) { this.parry.t = .22; this.parry.cd = 1.2; }
  }

  // ---------- Dream's own judgement ----------
  dreamBrain(dt: number) {
    const p = this.p, d = this.d, bt = BT(); this.dangerCd -= dt; if (this.warn) this.warn.t -= dt;
    // 1 · she watches what you can't: a wind-up aimed at you from behind / off to the side, or a shot coming from behind
    if (this.dangerCd <= 0) { const face = Math.atan2(p.fy || 0, p.fx || 1); let hit: { a: number } | null = null;
      for (const f of this.foes) { if (f.dead) continue; const aimed = (f.wind > 0 && f.aim && Math.hypot(f.aim.x - p.x, f.aim.y - p.y) < 140) || ((f.cast || 0) > 0 && Math.hypot(f.x - p.x, f.y - p.y) < 650); if (!aimed) continue; const a = Math.atan2(f.y - p.y, f.x - p.x); if (Math.abs(Phaser.Math.Angle.Wrap(a - face)) > 1.9) { hit = { a }; break; } }
      if (!hit) for (const s of this.shots) { if (s.kind !== 'enemy') continue; const dx = p.x - s.x, dy = p.y - 30 - s.y, dd = Math.hypot(dx, dy); if (dd > 320 || dd < 60) continue; if ((s.vx * dx + s.vy * dy) / (dd * (Math.hypot(s.vx, s.vy) || 1)) < .9) continue; const a = Math.atan2(-dy, -dx); if (Math.abs(Phaser.Math.Angle.Wrap(a - face)) > 1.9) { hit = { a }; break; } }
      if (hit) { this.warn = { a: hit.a, t: 1.1 }; this.dangerCd = 5; bt.bark(Math.abs(Phaser.Math.Angle.Wrap(hit.a - face)) > 2.5 ? '身后！' : (Math.cos(hit.a) < 0 ? '左边——小心！' : '右边——小心！'), 'yao', 1.2); } }
    // 2 · she reads how you play and adapts (unless you picked a tactic yourself in the last 30 s)
    this.habitT -= dt; if (this.habitT <= 0) { this.habitT = 18; const h = this.habit; if (this.time.now - this.manualT > 30000 && !this.ctrlD) {
        let want = this.tactic, why = ''; if (h.hurt >= 3) { want = 3; why = '你挨打有点多……我改成救援，盯着你的血。'; } else if (h.ranged > h.melee * 1.5 && h.ranged >= 6) { want = 0; why = '你喜欢远远地扔——那我冲前面帮你吸引火力。'; } else if (h.melee > h.ranged * 2 && h.melee >= 10) { want = 1; why = '你老是贴脸砍，我在后面帮你挡子弹。'; } else if (h.melee + h.ranged >= 8) { want = 2; why = '你冻、我烧——就这么配合。'; }
        if (want !== this.tactic) this.setTactic(want, why); }
      this.habit = { melee: 0, ranged: 0, hurt: 0 }; }
    // 3 · she makes openings: when you're trading blows with something that still has its guard up, she cracks it
    this.openCd -= dt; if (this.openCd <= 0 && this.tactic !== 3 && this.atk.chainT > 0) { const f = this.foes.find(q => !q.dead && q.broken <= 0 && q.poise > q.maxPoise * .5 && Phaser.Math.Distance.Between(q.x, q.y, p.x, p.y) < 240);
      if (f) { this.openCd = 11; this.line(d.x, d.y - 40, f.x, f.y - 30, 0xff8a3a); this.hit(f, .5, f.maxPoise * .7, 'fire'); this.pop(f.x, f.y - f.r - 140, '牵制', '#ffb060', 34); bt.bark('我给它开个口子——上！', 'yao', 1.6); } }
  }

  // ---------- combat core ----------
  hit(f: Foe, dmg: number, poise: number, el: 'ice' | 'fire' | null, frost = 0) {
    if (f.dead) return; const bt = BT();
    if (f.kind === 'shell' && el === 'ice' && f.broken <= 0 && f.frozen <= 0) dmg *= .35;
    if (f.broken > 0) dmg *= 1.5;
    if (f.elite === 'blaze') dmg *= el === 'fire' ? .5 : 1.3; if (f.elite === 'frostclad' && el === 'fire') dmg *= 1.5;
    { // equipment multipliers, capped so no stack runs away (the sword's own bonus counts toward the cap)
      const b = this.buff; let m = b.all || 1; if (b.thread) m *= Phaser.Math.Distance.Between(this.p.x, this.p.y, this.d.x, this.d.y) < 280 ? 1.2 : .85;
      if (el === 'fire') m = Math.min(2, m * (b.fdmg || 1)); else { if (b.ice && f.frozen > 0) m *= 1.2; m = Math.min(m, 2 / Math.max(1, b.dmg || 1)); } dmg *= m; }
    if (el === 'fire') {
      if (f.frozen > 0 && this.atk.hold > .2 && !this.ctrlD && (this as any)._sorry !== Math.floor(this.time.now / 30000)) { (this as any)._sorry = Math.floor(this.time.now / 30000); BT().bark('啊——抱歉！烧早了，你那下重击没吃到……', 'yao', 2); }
      if (f.frozen > 0) { dmg *= 2.5; f.frozen = 0; f.frost = 0; this.react(f, '融化', 0xffb060, 16); }
      f.burn = 3;
    }
    if (el === 'ice') {
      if (f.burn > 0 && frost > 0) { f.burn = 0; this.react(f, '蒸汽', 0xdfe8ff, 10); for (const q of this.foes) if (!q.dead && q !== f && Phaser.Math.Distance.Between(q.x, q.y, f.x, f.y) < 200) { q.stun = Math.max(q.stun, .8); q.hp -= 1; } }
      else if (frost) this.addFrost(f, frost);
    }
    f.hp -= dmg; f.hurt = .1; f.poise -= poise * (this.slow > 0 ? 1.5 : 1);
    // 受击硬直三级: light hits flinch and can interrupt a wind-up; heavy hits knock back; broken guard = long stagger.
    // knights and 坚韧 elites have super armour while attacking — only heavy hits, parries or a broken guard stop them.
    if (!f.boss && !f.dead) { const armour = (f.wind > 0 || f.lunge > 0 || (f.cast || 0) > 0) && (f.kind === 'knight' || f.elite === 'stalwart'); const tier = f.broken > 0 ? 3 : poise >= 6 ? 2 : 1;
      if (!armour || tier >= 2) { if ((f.wind > 0 || (f.cast || 0) > 0) && tier >= (armour ? 2 : 1)) { f.wind = 0; f.cast = 0; this.pop(f.x, f.y - f.r - 100, '打断', '#ffffff', 30); this.addStyle(6, ''); } f.stun = Math.max(f.stun, tier === 3 ? 0 : tier === 2 ? .42 : .12); }
      else if (!(this as any)._armTip) { (this as any)._armTip = 1; this.pop(f.x, f.y - f.r - 100, '霸体', '#ffd47a', 30); BT().bark('它出招的时候打不动——重击、弹反，或者先破它的防！'); } }
    if (f.poise <= 0 && f.broken <= 0) { f.broken = f.boss ? 3.5 : 2.5; f.stun = f.broken; f.lunge = 0; f.wind = 0; this.pop(f.x, f.y - f.r - 60, '破防！', '#ffd47a', 40); impact(this, f.x, f.y - 30, 0xffd47a, true, f.y + 60); punch(this, .05, 140); this.addStyle(14, ''); bt.AU.sfx('break', .6); this.jointG = Math.min(1, this.jointG + .1); }
    this.pop(f.x + Phaser.Math.Between(-20, 20), f.y - f.r - 20, String(Math.round(dmg * 10) / 10), el === 'fire' ? '#ffb070' : '#dff2ff', 26);
    this.combo++; this.comboT = 2.2; this.addStyle(2 + Math.min(this.combo, 30) * .15, '');
    this.fireG = Math.min(1, this.fireG + .02 * (this.buff.set ? 1.3 : 1) * this.buff.fireRate);
    bt.AU.sfx('hit', .35);
    if (f.hp <= 0) this.kill(f);
  }
  addFrost(f: Foe, n: number) { if (f.frozen > 0 || f.elite === 'frostclad') return; f.frost += n; if (f.frost >= (f.boss ? 10 : 3) - (this.buff.frostNeed || 0)) { f.frost = 0; f.frozen = (f.boss ? 2.2 : 2.6) * (this.buff.ice ? 1.5 : 1); f.stun = Math.max(f.stun, f.frozen); this.pop(f.x, f.y - f.r - 50, '冻结', '#bfe8ff', 34); BT().AU.sfx('frost', .7); } }
  react(f: Foe, name: string, col: number, style: number) { this.explain(name);
    { const k = vfxFor(name); vfx(this, k || 'spark', f.x, f.y - 40, 1.1, f.y + 80); }
    // 元素连锁: reactions landed within 2.5 s of each other stack — each link hurts more, the third sets off 冰火交融
    this.chainN++; this.chainT = 2.5; const n = this.chainN;
    if (n >= 2) { const extra = .6 * (n - 1) * (this.buff.all || 1); f.hp -= extra; this.pop(f.x, f.y - f.r - 130, '元素连锁 ×' + n, '#ffd47a', 34 + Math.min(n, 6) * 3); this.addStyle(6 * n, ''); }
    if (n >= 3 && n % 3 === 0) { const R = 300; const c = this.add.circle(f.x, f.y - 30, 30, 0xffe0b0, .5).setDepth(4500).setBlendMode(Phaser.BlendModes.ADD); this.tweens.add({ targets: c, radius: R, alpha: 0, duration: 420, onComplete: () => c.destroy() });
      for (const q of this.foes) if (!q.dead && q !== f && Phaser.Math.Distance.Between(q.x, q.y, f.x, f.y) < R + q.r) { q.hp -= 2 * (this.buff.all || 1); q.stun = Math.max(q.stun, 1); q.burn = 2; this.addFrost(q, 1); }
      this.pop(f.x, f.y - f.r - 180, '冰火交融', '#ffe0b0', 56); punch(this, .05, 160); edgeFlash(this, 0xffe0b0, 260); BT().AU.sfx('joint', .7); if (!(this as any)._chainTip) { (this as any)._chainTip = 1; BT().bark('冻住、烧化、再冻——一口气连起来，伤害会越滚越大！'); } }
    this.pop(f.x, f.y - f.r - 80, name + '！', '#' + col.toString(16).padStart(6, '0'), 46); this.addStyle(style, ''); this.jointG = Math.min(1, this.jointG + .14); this.fireG = Math.min(1, this.fireG + .06); this.burst(f.x, f.y - 30, col, 26); this.cameras.main.shake(90, .004); if (!(this as any)._reactTip) { (this as any)._reactTip = 1; BT().bark('看到了吗？你冻住，我来烧——融化的伤害高得多！'); } }
  kill(f: Foe) {
    const bt = BT(); f.dead = true; this.kills++; bt.addKill(160, 40, f.boss ? 3000 : f.kind === 'knight' ? 600 : 100);
    this.burst(f.x, f.y - 30, f.frozen > 0 ? 0xbfe8ff : 0xffffff, f.boss ? 80 : 20); this.tweens.add({ targets: f.spr, alpha: 0, scale: f.spr.scale * 1.3, duration: 260 }); this.fireG = Math.min(1, this.fireG + .07);
    if (f.boss) { this.roomCleared(); }
    if (f.tag) { f.tag.destroy(); f.tag = null; } if (f.elite) { bt.coins(15); if (f.elite === 'split') for (let i = 0; i < 2; i++) this.spawnFoe('wisp', f.x + (i ? 60 : -60), f.y); }
  }
  hurtPlayer(n: number, fromX: number, fromY: number) {
    this.habit.hurt++;
    const bt = BT(); if (this.inv > 0 || this.busy) return; if (EASY) { this.inv = 1; this.burst(this.p.x, this.p.y - 40, 0xffb060, 12); bt.AU.sfx('shield'); return; }
    if (this.buff.pudding && !this.puddingUsed) { this.puddingUsed = true; this.inv = .6; this.pop(this.p.x, this.p.y - 120, '约克郡布丁挡了一下', '#ffe7b0', 28); return; }
    if (this.style2 === 'care' && !this.careUsed && this.hp - n <= 1 && this.hp - n > 0) { this.careUsed = true; this.time.delayedCall(300, () => { if (this.hp < this.maxHp) { this.hp++; this.pop(this.p.x, this.p.y - 120, 'Dream：抓住我！ +1', '#ff9ab0', 30); BT().AU.sfx('pickup', .6); } }); }
    if (this.hp - n <= 1 && this.candy > 0) { this.candy = 0; this.hp = Math.min(this.maxHp, this.hp + 1); this.pop(this.p.x, this.p.y - 120, '+1 糖果', '#ff9ab0', 30); }
    if (this.shield > 0) { this.shield = 0; this.shieldCd = 9; this.inv = .6; this.burst(this.p.x, this.p.y - 40, 0xffb060, 20); bt.AU.sfx('shield'); return; }
    this.hp -= n; this.inv = 1; this.style *= .5; this.combo = 0; bt.AU.sfx('hurt'); this.cameras.main.shake(160, .01); this.cameras.main.flash(100, 255, 80, 80); edgeFlash(this, 0xff3a3a, 300);
    const a = Math.atan2(this.p.y - fromY, this.p.x - fromX); this.move(this.p, Math.cos(a) * 60, Math.sin(a) * 60, 30);
    if (this.hp <= 0) {
      if (this.skills.has('rewind') && !this.rewindUsed && this.hist.length) { this.rewindUsed = true; const h = this.hist[0]; this.p.x = h.x; this.p.y = h.y; this.hp = Math.max(2, h.hp); this.inv = 1.5; this.cameras.main.flash(300, 255, 230, 160); bt.bark('……怀表刚才倒着走了三秒。'); this.shots.filter(s => s.kind === 'enemy').forEach(s => s.life = 0); return; }
      if (this.skills.has('ember') && !this.emberUsed) { this.emberUsed = true; this.hp = this.maxHp; this.inv = 2; bt.bark('灯在，我就在。起来！'); this.burst(this.p.x, this.p.y - 40, 0xffd47a, 40); this.bond(3); return; }
      this.die();
    } else if (this.hp <= 2 && !(this as any)._lowTip) { (this as any)._lowTip = 1; bt.bark('你行不行啊？……靠近我一点。'); }
  }
  async die() {
    const bt = BT(), tok = this.tok; this.busy = true; this.deaths++; bt.AU.sfx('crash'); await bt.fade(1, .5); if (!bt.alive(tok)) return;
    if (bt.mode() === 'endless') { const md = bt.modeData(); bt.modeDone('endless', { floor: md.floor, kills: md.kills + this.kills }); return; }
    this.hp = this.maxHp; this.emberUsed = false; this.cur.cleared = false; this.fireG = .5; this.enterRoom(this.cur, null); this.p.x = W / 2; this.p.y = RY1 - 120; this.d.x = this.p.x - 80; this.d.y = this.p.y; this.inv = 1.5;
    await bt.fade(0, .5); if (!bt.alive(tok)) return; bt.bark(bt.failLine()); this.busy = false;
  }
  dreamBurst() {
    const bt = BT(), d = this.d, ph = this.skills.has('phoenix'); this.fireG = 0; const R = ph ? 560 : 340, dmg = ph ? 9 : 5;
    bt.bark(ph ? '凤凰突袭——让开！' : '……手心又烫起来了。退后！'); bt.AU.sfx('boom', .7); this.cameras.main.shake(260, .012); this.freeze = .08; punch(this, .05, 160); edgeFlash(this, 0xff8a3a);
    const c = this.add.circle(d.x, d.y - 30, 20, 0xff8a3a, .5).setDepth(4500).setBlendMode(Phaser.BlendModes.ADD); this.tweens.add({ targets: c, radius: R, alpha: 0, duration: 420, onComplete: () => c.destroy() });
    for (const f of this.foes) if (!f.dead && Phaser.Math.Distance.Between(d.x, d.y, f.x, f.y) < R + f.r) this.hit(f, dmg, 6, 'fire');
    this.shots.filter(s => s.kind === 'enemy' && Phaser.Math.Distance.Between(d.x, d.y, s.x, s.y) < R).forEach(s => s.life = 0);
    this.bond(1);
  }
  async finisher() {
    const bt = BT(), tok = this.tok; this.jointG = 0; this.freeze = .3; bt.AU.sfx('joint', 1.2);
    this.cameras.main.flash(250, 200, 230, 255); bt.bark('现在！一起——');
    const live = this.foes.filter(f => !f.dead);
    live.forEach(f => { f.frozen = 1; f.stun = 1; this.burst(f.x, f.y - 30, 0xbfe8ff, 14); });
    await new Promise(r => this.time.delayedCall(450, r)); if (!bt.alive(tok)) return;
    bt.AU.sfx('boom', 1); this.cameras.main.shake(400, .02); this.cameras.main.flash(200, 255, 170, 90); punch(this, .09, 220); edgeFlash(this, 0xffd47a, 420); slowmo(this, .4, 420);
    live.forEach(f => impact(this, f.x, f.y - 30, 0xffb060, true, 9000));
    const fuse = !this.d.caught && Phaser.Math.Distance.Between(this.p.x, this.p.y, this.d.x, this.d.y) < 320;
    live.forEach(f => { if (!f.dead) this.hit(f, (f.boss ? 30 : 12) * (this.buff.jointDmg || 1) * (fuse ? 1.5 : 1), 20, 'fire'); });
    this.pop(W / 2, H / 2 - 200, fuse ? '冰火融合 · 终结' : '冰火终结', '#ffd47a', 90); if (fuse) { this.pop(W / 2, H / 2 - 110, '并肩 ×1.5', '#ffe0b0', 44); } else if (!(this as any)._fuseTip) { (this as any)._fuseTip = 1; bt.bark('下次站在我旁边放——两个人贴着打，伤害高一半。'); } this.addStyle(40, ''); this.bond(3);
    if (this.skills.has('storm')) { this.stormT = 6; for (let i = 0; i < 8; i++) this.addShot(this.p.x, this.p.y, 0, 0, 'orb', 6, 2, 22, i % 2 ? 'fire' : 'ice', i / 8 * 6.283); }
    if (this.skills.has('reso')) { this.resoT = 5; bt.bark('……对上节拍了。它们慢下来了。'); }
  }

  updFoes(dt: number) {
    const p = this.p, d = this.d;
    for (const f of this.foes) {
      if (f.dead) continue; f.hurt -= dt; f.cd -= dt; f.stun -= dt; f.frozen -= dt; f.broken -= dt;
      if (f.broken <= 0 && f.poise <= 0) f.poise = f.maxPoise;
      if (f.burn > 0) { f.burn -= dt; f.burnTick -= dt; if (f.burnTick <= 0) { f.burnTick = .5; f.hp -= .5; if (f.hp <= 0) { this.kill(f); continue; } } }
      // frost zones
      let zoneSlow = 1; for (const z of this.frostZones) if (Phaser.Math.Distance.Between(z.x, z.y, f.x, f.y) < z.r) { zoneSlow = .45; z.tick -= dt; if (z.tick <= 0) { z.tick = .4; this.addFrost(f, 1); f.hp -= .3; } }
      if (f.boss) { this.bossAI(f, dt); continue; }
      const sp = ({ wraith: 210, spitter: 150, shell: 120, wisp: 330, knight: 170 } as any)[f.kind] * zoneSlow * (f.elite === 'swift' ? 1.4 : 1); const wq = f.elite === 'swift' ? .7 : 1;
      if (f.tag) f.tag.setPosition(f.x, f.y - f.r - 120);
      const tgt = (f.kind === 'wisp' && Math.random() < .002) ? d : p; const dx = tgt.x - f.x, dy = tgt.y - f.y, dist = Math.hypot(dx, dy) || 1;
      if (f.stun > 0) { f.vx *= .85; f.vy *= .85; }
      else if (f.kind === 'spitter') { const want = dist < 380 ? -1 : dist > 560 ? 1 : 0; f.vx += (dx / dist * sp * want - f.vx) * dt * 4; f.vy += (dy / dist * sp * want - f.vy) * dt * 4;
        if ((f.cast || 0) > 0) { f.cast! -= dt; f.vx *= .7; f.vy *= .7; if (f.cast! <= 0) { const a = Math.atan2(f.aim!.y - f.y, f.aim!.x - f.x); for (let i = -1; i <= 1; i++) this.addShot(f.x, f.y - 30, Math.cos(a + i * .2) * 420, Math.sin(a + i * .2) * 420, 'enemy', 3, 1, 12); } }
        else if (f.cd <= 0) { f.cd = 2.1; f.cast = .45 * wq; f.castKind = 'fan'; f.aim = { x: tgt.x, y: tgt.y }; } }
      else if (f.kind === 'knight') {
        if (f.lunge > 0) { f.lunge -= dt; }
        else if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { f.lunge = .4; const a = Math.atan2(f.aim!.y - f.y, f.aim!.x - f.x); f.vx = Math.cos(a) * 900; f.vy = Math.sin(a) * 900; } else { f.vx *= .8; f.vy *= .8; } }
        else if ((f.cast || 0) > 0) { f.cast! -= dt; f.vx *= .8; f.vy *= .8; if (f.cast! <= 0) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; this.addShot(f.x, f.y - 40, Math.cos(a) * 330, Math.sin(a) * 330, 'enemy', 3, 1, 12); } }
        else { f.vx += (dx / dist * sp - f.vx) * dt * 3; f.vy += (dy / dist * sp - f.vy) * dt * 3; if (dist < 360 && f.cd <= 0) { f.cd = 2.4; f.wind = f.windMax = .6 * wq; f.aim = { x: tgt.x, y: tgt.y }; } if (f.cd <= 0 && dist >= 360) { f.cd = 2.6; f.cast = .6 * wq; f.castKind = 'ring'; } }
      }
      else { // wraith / shell / wisp: wind-up then lunge (parryable)
        if (f.lunge > 0) f.lunge -= dt;
        else if (f.wind > 0) { f.wind -= dt; f.vx *= .85; f.vy *= .85; if (f.wind <= 0) { f.lunge = .3; const ax = f.aim!.x - f.x, ay = f.aim!.y - f.y, al = Math.hypot(ax, ay) || 1; f.vx = ax / al * sp * 3.2; f.vy = ay / al * sp * 3.2; } }
        else { f.vx += (dx / dist * sp - f.vx) * dt * 3; f.vy += (dy / dist * sp - f.vy) * dt * 3; if (dist < 240 && f.cd <= 0 && f.kind !== 'wisp') { f.cd = 1.8; f.wind = f.windMax = .45 * wq; f.aim = { x: tgt.x, y: tgt.y }; } }
      }
      if (f.lunge <= 0 && f.wind <= 0 && f.stun <= 0) { const m = Math.hypot(f.vx, f.vy); if (m > sp * 1.2) { f.vx *= .9; f.vy *= .9; } }
      this.move(f, f.vx * dt, f.vy * dt, f.r * .7);
      // separation
      for (const q of this.foes) if (q !== f && !q.dead && !q.boss) { const sx = f.x - q.x, sy = f.y - q.y, sd = Math.hypot(sx, sy); if (sd > 0 && sd < f.r + q.r) { f.x += sx / sd * 2; f.y += sy / sd * 2; } }
      // contact
      const cd = Math.hypot(p.x - f.x, p.y - f.y);
      if (cd < f.r + 26 && f.stun <= 0) {
        if (this.parry.t > 0 && (f.lunge > 0 || f.wind > 0)) { this.parried(f); }
        else if (f.lunge > 0 || f.kind === 'wisp') { this.hurtPlayer(1, f.x, f.y); f.lunge = 0; if (f.kind === 'wisp') { f.hp = 0; this.kill(f); } }
      }
    }
  }
  parried(f: Foe) {
    const bt = BT(); this.parry.t = 0; f.lunge = 0; f.wind = 0; f.poise = -1; f.broken = 2.5; f.stun = 2.5; const a = Math.atan2(f.y - this.p.y, f.x - this.p.x); f.vx = Math.cos(a) * 400; f.vy = Math.sin(a) * 400;
    this.pop(f.x, f.y - f.r - 70, '弹反！', '#bfe8ff', 48); this.addStyle(24, ''); this.jointG = Math.min(1, this.jointG + .18); this.freeze = .12; punch(this, .06, 130); impact(this, f.x, f.y - 30, 0xbfe8ff, true, 9000); edgeFlash(this, 0x9fd8ff, 200); bt.AU.sfx('perfect', .7); this.cameras.main.shake(120, .008); this.addFrost(f, 2);
    if (!(this as any)._parryTip) { (this as any)._parryTip = 1; bt.bark('漂亮！它破防了——现在打它伤害更高！'); }
    // 联合反击: if Dream is close and free, she answers your parry with fire
    const d = this.d; if (!d.caught && Phaser.Math.Distance.Between(d.x, d.y, this.p.x, this.p.y) < (this.style2 === 'tacit' ? 460 : 340)) this.time.delayedCall(140, () => { if (f.dead) return; this.line(d.x, d.y - 40, f.x, f.y - 30, 0xff8a3a); impact(this, f.x, f.y - 30, 0xff9a4a, true, 9000); this.hit(f, 3 * (this.buff.jointDmg || 1), 4, 'fire'); this.pop(f.x, f.y - f.r - 120, '联合反击', '#ffb060', 40); this.addStyle(16, ''); bt.AU.sfx('boom', .4); if (!(this as any)._ctTip) { (this as any)._ctTip = 1; bt.bark('你挡，我烧！——站近一点弹反，我就能跟上。'); } });
  }
  // 交换位置: you and Dream trade places in a flash; whatever was aimed at you hits empty air
  swapPos() {
    const bt = BT(), p = this.p, d = this.d; if (d.caught) return; if (this.posCd > 0) { this.pop(p.x, p.y - 140, '换位冷却中', '#8a9ac8', 26); return; } this.posCd = 4;
    const px = p.x, py = p.y; this.line(p.x, p.y - 40, d.x, d.y - 40, 0xffd47a); p.x = d.x; p.y = d.y; d.x = px; d.y = py; this.inv = Math.max(this.inv, .5); bt.AU.sfx('dash', .7);
    let n = 0; for (const s of this.shots) if (s.kind === 'enemy' && Phaser.Math.Distance.Between(s.x, s.y, px, py - 30) < 200) { s.life = 0; n++; }
    for (const f of this.foes) if (!f.dead && Phaser.Math.Distance.Between(f.x, f.y, px, py) < 220) { this.hit(f, 1.5, 3, 'fire'); this.addFrost(f, 1); }
    this.pop(p.x, p.y - 150, n ? '换位 · 躲开 ' + n + ' 发' : '换位', '#ffd47a', 34); this.addStyle(10 + n * 4, ''); this.jointG = Math.min(1, this.jointG + .06);
    if (!(this as any)._posTip) { (this as any)._posTip = 1; bt.hint('<kbd>V</kbd> 和 Dream 交换位置：瞬间躲开瞄准你的攻击，原地留下冰火爆炸（4 秒冷却）', 6); }
  }
  // 伙伴救援: now and then a foe pins Dream down — her fire stops until you reach her and pull her free (E ×3), or break the one holding her
  updGrab(dt: number) {
    const d = this.d, bt = BT(); const live = this.foes.filter(f => !f.dead && !f.boss);
    if (!d.caught) { if (this.cur.cleared || live.length < 2) return; this.grabCd -= dt; if (this.grabCd > 0) return; this.grabCd = 28 + Math.random() * 14;
      const f = live.sort((a, b) => Phaser.Math.Distance.Between(a.x, a.y, d.x, d.y) - Phaser.Math.Distance.Between(b.x, b.y, d.x, d.y))[0];
      d.caught = { f, t: 7, n: 0 }; f.x = d.x + 70; f.y = d.y; f.stun = 0; bt.AU.sfx('crash', .5); bt.bark('呀——它抓住我了！过来拉我一把！'); this.cameras.main.shake(160, .006); if (this.ctrlD) this.swap(true); return; }
    const c = d.caught; c.t -= dt; c.f.x = d.x + 70; c.f.y = d.y;
    this.caughtTx.setText('Dream 被缠住了 · 靠近按 E ' + (3 - c.n) + ' 次\n或打破抓住她的敌人').setPosition(d.x, d.y - 230).setVisible(true);
    if (c.f.dead || c.f.broken > 0 || c.f.frozen > 0) { this.freeDream(true); return; }
    if (c.t <= 0) { d.caught = null; this.caughtTx.setVisible(false); this.fireG = 0; this.jointG = Math.max(0, this.jointG - .3); bt.bark('……我自己挣开了。火全散了。'); bt.AU.sfx('miss', .5); }
  }
  rescueTap() { const c = this.d.caught; if (!c) return; c.n++; BT().AU.sfx('blip', 700 + c.n * 150); this.burst(this.d.x, this.d.y - 40, 0xffd47a, 8); if (c.n >= 3) this.freeDream(false); }
  freeDream(byHit: boolean) {
    const d = this.d, bt = BT(), c = d.caught; if (!c) return; d.caught = null; this.caughtTx.setVisible(false); if (!c.f.dead) { c.f.stun = 2; c.f.vx = 500; this.addFrost(c.f, 2); }
    this.jointG = Math.min(1, this.jointG + .2); this.fireG = Math.min(1, this.fireG + .3); this.bond(1); this.addStyle(20, ''); impact(this, d.x, d.y - 40, 0xffd47a, true, 9000);
    this.pop(d.x, d.y - 170, byHit ? '打断 · 救下 Dream' : '伙伴救援', '#ffd47a', 42); bt.bark(byHit ? '漂亮！它松手了！' : '……谢了。手都被它冻麻了。'); bt.AU.sfx('pickup', .7);
  }
  bossAI(f: Foe, dt: number) {
    const bt = BT(); const p = this.p; f.ang! += dt * (f.frozen > 0 ? .1 : f.phase === 2 ? 1.6 : 1); f.spr.setRotation(f.ang!);
    if (f.phase === 1 && f.hp < f.max * .5) { f.phase = 2; bt.bark('它转得更快了——别贪刀！'); bt.AU.sfx('toll'); this.cameras.main.shake(300, .01); }
    if (f.stun > 0) return;
    if (f.cd <= 0) {
      const ph = f.phase!; const pat = Math.floor(Math.random() * (ph === 2 ? 4 : 3));
      if (pat === 0) { f.cd = ph === 2 ? 1.5 : 2; const n = ph === 2 ? 28 : 20; const off = Math.random(); for (let i = 0; i < n; i++) { const a = (i + off) / n * 6.283; this.addShot(f.x + Math.cos(a) * 150, f.y + Math.sin(a) * 150, Math.cos(a) * 300, Math.sin(a) * 300, 'enemy', 5, 1, 13); } }
      else if (pat === 1) { f.cd = 2.2; for (let w = 0; w < 3; w++) this.time.delayedCall(w * 180, () => { const a = Math.atan2(p.y - f.y, p.x - f.x); for (let i = -2; i <= 2; i++) this.addShot(f.x, f.y, Math.cos(a + i * .12) * 520, Math.sin(a + i * .12) * 520, 'enemy', 4, 1, 13); }); }
      else if (pat === 2) { f.cd = 2.6; let k = 0; const ev = this.time.addEvent({ delay: 70, repeat: 30, callback: () => { const a = f.ang! * 2 + k * .35; k++; for (const s of [0, Math.PI]) this.addShot(f.x, f.y, Math.cos(a + s) * 380, Math.sin(a + s) * 380, 'enemy', 4, 1, 12); } }); }
      else { f.cd = 3; for (let i = 0; i < 3; i++) this.spawnFoe(i ? 'wisp' : 'wraith', f.x + Phaser.Math.Between(-250, 250), f.y + 260); bt.bark('它在召唤帮手！'); }
    }
    if (Math.hypot(p.x - f.x, p.y - f.y) < f.r * .8) this.hurtPlayer(1, f.x, f.y);
  }

  addShot(x: number, y: number, vx: number, vy: number, kind: Shot['kind'], life: number, dmg: number, r: number, el?: 'ice' | 'fire', ang?: number) {
    const key = kind === 'snow' ? 'ball' : kind === 'fire' ? 'fireball' : kind === 'orb' ? (el === 'fire' ? 'fireball' : 'wisp') : kind === 'reflect' ? 'wisp' : 'eshot';
    const spr = this.add.image(x, y, key).setDepth(4200).setScale(kind === 'fire' ? r / 18 : kind === 'enemy' ? 1.3 : 1.2); if (kind !== 'snow') spr.setBlendMode(Phaser.BlendModes.ADD);
    this.shots.push({ spr, x, y, vx, vy, life, dmg, kind, r, el, ang, hit: new Set() });
  }
  updShots(edt: number, pdt: number) {
    const p = this.p;
    for (const s of this.shots) {
      const dt = s.kind === 'enemy' ? edt : pdt; if (dt === 0) continue; s.life -= dt;
      if (s.kind === 'orb') { s.ang! += dt * 3; s.x = p.x + Math.cos(s.ang!) * 170; s.y = p.y - 30 + Math.sin(s.ang!) * 120; }
      else { s.x += s.vx * dt; s.y += s.vy * dt; }
      if (s.kind !== 'orb' && (s.x < RX0 - 20 || s.x > RX1 + 20 || s.y < RY0 - 60 || s.y > RY1 + 20 || this.obst.some(o => Math.hypot(o.x - s.x, o.y - s.y) < o.r))) { s.life = 0; continue; }
      if (s.kind === 'enemy') {
        const d = Math.hypot(p.x - s.x, p.y - 30 - s.y);
        if (this.parry.t > 0 && d < 80) { s.kind = 'reflect'; s.vx *= -1.6; s.vy *= -1.6; s.dmg = this.skills.has('parry') ? 4 : 2; s.life = 1.5; s.spr.setTexture('wisp'); this.addStyle(10, ''); this.jointG = Math.min(1, this.jointG + .05); BT().AU.sfx('block', .5); if (!(this as any)._refTip) { (this as any)._refTip = 1; this.pop(p.x, p.y - 120, '反弹！', '#bfe8ff', 40); } continue; }
        if (d < s.r + 20) { s.life = 0; this.hurtPlayer(1, s.x, s.y); }
        continue;
      }
      for (const f of this.foes) {
        if (f.dead || s.life <= 0 || s.hit!.has(f)) continue;
        if (Math.hypot(f.x - s.x, f.y - 30 - s.y) < f.r + s.r) {
          if (s.kind === 'snow') { this.hit(f, s.dmg, .6, 'ice', 1); s.life = 0; }
          else if (s.kind === 'fire') { this.hit(f, s.dmg, 1, 'fire'); s.life = 0; this.burst(s.x, s.y, 0xff8a3a, 8); }
          else if (s.kind === 'reflect') { this.hit(f, s.dmg, 4, 'ice', 1); s.life = 0; }
          else if (s.kind === 'orb') { this.hit(f, s.dmg, 2, s.el!, 1); s.hit!.add(f); this.time.delayedCall(400, () => s.hit!.delete(f)); }
        }
      }
    }
    this.shots = this.shots.filter(s => { if (s.life <= 0 || (s.kind === 'orb' && this.stormT <= 0)) { s.spr.destroy(); return false; } s.spr.setPosition(s.x, s.y); if (s.kind === 'snow' || s.kind === 'enemy') s.spr.rotation += .2; return true; });
    this.stormT = Math.max(0, this.stormT - pdt);
  }
  addZone(x: number, y: number) { const g = this.add.ellipse(x, y, 320, 200, 0xbfe8ff, .18).setStrokeStyle(3, 0xe8f8ff, .6).setDepth(1); this.frostZones.push({ x, y, r: 150, t: 3, tick: 0, g }); }
  updZones(dt: number) { for (const z of this.frostZones) { z.t -= dt; z.g.setAlpha(Math.min(1, z.t)); } this.frostZones = this.frostZones.filter(z => { if (z.t <= 0) { z.g.destroy(); return false; } return true; }); }

  move(o: any, dx: number, dy: number, r: number) {
    o.x += dx; o.y += dy;
    const inGapX = Math.abs(o.x - W / 2) < DOOR / 2 - r * .5, inGapY = Math.abs(o.y - H / 2) < DOOR / 2 - r * .5; const open = this.doorsOpen && o === this.p;
    const d = this.cur.doors;
    if (!(open && d.n && inGapX)) o.y = Math.max(o.y, RY0 + r * .4);
    if (!(open && d.s && inGapX)) o.y = Math.min(o.y, RY1 - r * .2);
    if (!(open && d.w && inGapY)) o.x = Math.max(o.x, RX0 + r);
    if (!(open && d.e && inGapY)) o.x = Math.min(o.x, RX1 - r);
    for (const ob of this.obst) { const sx = o.x - ob.x, sy = o.y - ob.y, sd = Math.hypot(sx, sy), m = ob.r + r * .8; if (sd < m && sd > 0) { o.x = ob.x + sx / sd * m; o.y = ob.y + sy / sd * m; } }
  }
  checkExit() {
    const p = this.p; let dir: Dir | null = null;
    if (p.y < RY0 - 40) dir = 'n'; else if (p.y > RY1 + 40) dir = 's'; else if (p.x < RX0 - 40) dir = 'w'; else if (p.x > RX1 + 40) dir = 'e';
    if (!dir) return; const nr = this.rooms.get((this.cur.gx + DV[dir][0]) + ',' + (this.cur.gy + DV[dir][1])); if (!nr) return;
    this.busy = true; const bt = BT(), tok = this.tok; this.cameras.main.fadeOut(160, 2, 4, 10);
    this.cameras.main.once('camerafadeoutcomplete', () => { if (!bt.alive(tok)) return; this.enterRoom(nr, dir!); this.cameras.main.fadeIn(200, 2, 4, 10); this.busy = false; if (nr.kind === 'boss' && !nr.cleared) this.busy = true; });
  }
  async openChest(chest: any) {
    const bt = BT(), tok = this.tok; chest.open = true; { const s = (this.cur as any).chestSpr; if (s?.active && this.kit.ready) this.look(s, 'uch1'); } (this.cur as any).looted = true; this.busy = true; bt.AU.sfx('gate');
    await bt.say(['|箱子里是一捆备用的灯芯，还有半块包着锡纸的巧克力。', 'yao|……谁会把巧克力藏在钟楼底下啊。', 'yao|一人一半。吃完继续。']);
    if (!bt.alive(tok)) return; this.hp = this.maxHp; this.fireG = 1; this.busy = false; this.bond(2);
  }
  skipGame() { return this.busy || this.picking || !this.cur ? null : () => { this.busy = true; this.time.removeAllEvents(); this.foes.forEach(f => { f.spr.destroy(); f.tag?.destroy(); }); this.foes = []; this.pending = 0; this.cur.cleared = true; this.bossDown(); }; }
  async bossDown() {
    const bt = BT(), tok = this.tok; if (bt.mode() === 'endless') { const md = bt.modeData(); md.floor++; md.kills += this.kills; this.busy = true; bt.coins(30); await bt.fade(1, .6); if (!bt.alive(tok)) return; (bt.G.skills || []); this.scene.restart(); return; } if (this.best >= 5) bt.addAch('ss'); bt.coins(60 + this.kills * 2); this.busy = true; this.shots.forEach(s => s.life = 0); bt.AU.sfx('boom', 1); this.cameras.main.shake(800, .02); this.cameras.main.flash(500, 255, 240, 200); punch(this, .12, 300); slowmo(this, .3, 700);
    this.bond(5); bt.G.bestRank = Math.max(bt.G.bestRank || 0, this.best); bt.save();
    await new Promise(r => this.time.delayedCall(1400, r)); if (!bt.alive(tok)) return;
    await bt.say(['|齿轮守卫碎成了一地黄铜和冰。它身后，那枚裂开的钟芯慢慢合上了。', 'yao|呼……刚才那一下融化，你看到了吗？', 'me|看到了。冰火两重天。', '|你的技能：' + ([...this.skills.keys()].length) + ' 项 · 最高评价：' + RANKS[this.best]]); if (!bt.alive(tok)) return;
    // the clock-tower top is the last fight again: climb up to the five-phase heartbeat boss
    await bt.say(['|可钟楼还是没有响。头顶传来一声沉闷的「咔」——像是什么东西卡住了指针。', '|机房深处，一道螺旋楼梯一直通向钟楼顶端。']); if (!bt.alive(tok)) return; await bt.stage([['tn3', ['yao|上面……还有东西。', 'me|最后一段了。', 'yao|嗯。这次一起上去。']]]); if (!bt.alive(tok)) return;
    await bt.fade(1, .8); if (!bt.alive(tok)) return; if (bt.hall) { bt.hall.end(); return; } this.scene.start('Boss');
  }

  // ---------- presentation ----------
  bond(n: number) { BT().bond(n); }
  addStyle(n: number, label: string) { this.style += n; if (label) this.pop(this.p.x, this.p.y - 140, label, '#ffe7b0', 30); }
  rankIdx() { let i = 0; for (let k = 0; k < RANK_AT.length; k++) if (this.style >= RANK_AT[k]) i = k; if (i > this.best) this.best = i; return i; }
  popSeen = new Set<string>(); tagMe: any = null; tagDr: any = null;
  explain(t: string) { const EXP: [string, string][] = [['破防', '它的防御被打破了——接下来几秒打它伤害更高！'], ['霸体', '它现在打不断：别硬砍，按 K 躲开，等它出完招。'], ['打断', '打断了它的招——在敌人蓄力时砍它就能打断。'], ['弹反', '弹反：敌人攻击快打到你时按空格，能把攻击弹回去。'], ['冻结', '变蓝 = 被冻住了。现在按 E，我来烧它！'], ['融化', '冰被火烧 = 融化，伤害翻好几倍。'], ['碎冰', '冻住的敌人吃你的重击（按住 J）会碎冰，也很痛。'], ['蒸汽', '火 + 冰 = 蒸汽，会烫到旁边的敌人。'], ['元素连锁', '冻、烧、再冻……连着来伤害会越来越高。'], ['冰火交融', '你的冰和我的火同时打中，额外伤害！']]; for (const [k, e] of EXP) if (t.includes(k) && !this.popSeen.has(k)) { this.popSeen.add(k); BT().bark(e); break; } }
  pop(x: number, y: number, t: string, col: string, size: number) { this.explain(t); const tx = this.add.text(x, y, t, { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: size + 'px', fontStyle: '700', color: col, stroke: '#0a0c18', strokeThickness: 6 }).setOrigin(.5).setDepth(6000); this.tweens.add({ targets: tx, y: y - 60, alpha: 0, duration: 800, ease: 'Cubic.easeOut', onComplete: () => tx.destroy() }); }
  burst(x: number, y: number, col: number, n: number) { const e = this.add.particles(x, y, 'spark', { speed: { min: 120, max: 420 }, lifespan: { min: 300, max: 700 }, scale: { start: 1.2, end: 0 }, tint: col, blendMode: 'ADD', emitting: false }).setDepth(4600); e.explode(n); this.time.delayedCall(800, () => e.destroy()); }
  line(x1: number, y1: number, x2: number, y2: number, col: number) { const g = this.add.graphics().setDepth(4400).setBlendMode(Phaser.BlendModes.ADD); g.lineStyle(10, col, .8); g.lineBetween(x1, y1, x2, y2); this.tweens.add({ targets: g, alpha: 0, duration: 350, onComplete: () => g.destroy() }); }

  // 出招预警: a red lane fills up during a wind-up (aimed where you WERE — move off it), rings for radial casts, a cone for the fan
  drawTele() {
    const g = this.teleG || (this.teleG = this.add.graphics().setDepth(4400)); g.clear(); const t = this.time.now / 1000;
    for (const f of this.foes) { if (f.dead || f.boss) continue;
      if (f.wind > 0 && f.aim) { const k = 1 - f.wind / (f.windMax || .5), a = Math.atan2(f.aim.y - f.y, f.aim.x - f.x), L = f.kind === 'knight' ? 520 : 300, w = f.kind === 'knight' ? 90 : 60;
        const cx = Math.cos(a), cy = Math.sin(a), nx = -cy * w / 2, ny = cx * w / 2; g.fillStyle(0xff3a3a, .12 + .25 * k).fillPoints([{ x: f.x + nx, y: f.y + ny }, { x: f.x + cx * L * k + nx, y: f.y + cy * L * k + ny }, { x: f.x + cx * L * k - nx, y: f.y + cy * L * k - ny }, { x: f.x - nx, y: f.y - ny }], true);
        g.lineStyle(3, 0xff5a5a, .8).strokePoints([{ x: f.x + nx, y: f.y + ny }, { x: f.x + cx * L + nx, y: f.y + cy * L + ny }, { x: f.x + cx * L - nx, y: f.y + cy * L - ny }, { x: f.x - nx, y: f.y - ny }], true);
        g.fillStyle(0xff4a4a, .7 + .3 * Math.sin(t * 30)).fillTriangle(f.x - 14, f.y - f.r - 70, f.x + 14, f.y - f.r - 70, f.x, f.y - f.r - 40); }
      if ((f.cast || 0) > 0) { if (f.castKind === 'ring') { g.lineStyle(6, 0xff5a5a, .8).strokeCircle(f.x, f.y - 40, 60 + (1 - f.cast! / .6) * 260); }
        else if (f.aim) { const a = Math.atan2(f.aim.y - f.y, f.aim.x - f.x); g.fillStyle(0xffb04a, .25).slice(f.x, f.y - 30, 420, a - .3, a + .3).fillPath(); }
        g.fillStyle(0xffb04a, .9).fillTriangle(f.x - 14, f.y - f.r - 70, f.x + 14, f.y - f.r - 70, f.x, f.y - f.r - 40); } }
    const w = this.warn; if (w && w.t > 0) { const p = this.p, R = 120; const x = p.x + Math.cos(w.a) * R, y = p.y - 40 + Math.sin(w.a) * R; g.fillStyle(0xffd47a, .9).fillTriangle(x + Math.cos(w.a) * 30, y + Math.sin(w.a) * 30, x + Math.cos(w.a + 2.4) * 22, y + Math.sin(w.a + 2.4) * 22, x + Math.cos(w.a - 2.4) * 22, y + Math.sin(w.a - 2.4) * 22); }
  }
  place() {
    this.drawTele();
    const p = this.p, d = this.d, t = this.time.now / 1000;
    const flick = this.inv > 0 && Math.floor(this.inv * 14) % 2 === 0; p.spr.setPosition(p.x, p.y + Math.sin(t * 10) * (Math.hypot(...this.axis()) ? 3 : 0)).setDepth(p.y).setAlpha(flick ? .4 : 1).setFlipX(p.fx < 0);
    { const o = this.ctrlD ? d : p; this.ctlMark.setPosition(o.x, o.y - 125 + Math.sin(t * 6) * 6).setColor(this.ctrlD ? '#ffb070' : '#9fd8ff').setVisible(!this.busy); }
    p.ring.setPosition(p.x, p.y - 40).setDepth(p.y + 1); p.shieldFx.setPosition(p.x, p.y - 40).setDepth(p.y + 2);
    if (!this.tagMe) { const st = { fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: '22px', color: '#bfe8ff', stroke: '#05070f', strokeThickness: 5 }; this.tagMe = this.add.text(0, 0, '你（你在操作）', st).setOrigin(.5); this.tagDr = this.add.text(0, 0, 'Dream（自动跟着打）', { ...st, color: '#ffc8a0' }).setOrigin(.5); }
    this.tagMe.setPosition(p.x, p.y - 236).setDepth(9000).setText(this.ctrlD ? '你（自动）' : '你（你在操作）'); this.tagDr.setPosition(d.x, d.y - 236).setDepth(9000).setText(this.ctrlD ? 'Dream（你在操作）' : 'Dream（自动跟着打）');
    d.spr.setPosition(d.x, d.y + Math.sin(t * 6) * 2).setDepth(d.y).setFlipX(this.ctrlD ? (d.fx || 0) < 0 : p.x < d.x); d.lan.setPosition(d.x + (p.x < d.x ? -30 : 30), d.y - 50 + Math.sin(t * 3) * 3).setDepth(d.y + 1);
    for (const f of this.foes) { if (f.dead) continue; const wob = f.boss ? 0 : Math.sin(t * 4 + f.x) * 4; f.spr.setPosition(f.x, f.y + wob).setDepth(f.boss ? 10 : f.y);
      f.spr.setTint(f.hurt > 0 ? 0xffffff : f.frozen > 0 ? 0x8fd8ff : f.broken > 0 ? 0xffe08a : f.burn > 0 ? 0xffb090 : f.wind > 0 ? (Math.floor(t * 20) % 2 ? 0xff7a7a : 0xffffff) : f.kind === 'knight' ? 0xb8d8ff : 0xffffff); }
    if (this.face) { const b = this.bossFoe; if (!b || b.dead) { this.face.destroy(); this.face = null; } else this.face.setPosition(b.x, b.y).setTint(b.spr.tintTopLeft); }
  }
  renderDark() {
    const rt = this.dark, p = this.p, d = this.d, L = this.lightImg; if (!rt) return; rt.clear(); rt.fill(0x03050c, this.cur.kind === 'boss' ? .55 : .8);
    const stamp = (x: number, y: number, s: number) => { L.setScale(s); rt.erase(L, x, y); };
    const lantern = this.skills.has('ember') ? 1.25 : 1; stamp(d.x, d.y - 40, 4.6 * lantern + Math.sin(this.time.now / 140) * .08); stamp(p.x, p.y - 40, 2.4);
    for (const t of this.torches) stamp(t.x, t.y, 2.6 + Math.sin(this.time.now / 90 + t.x) * .1);
    for (const s of this.shots) if (s.kind === 'fire' || s.kind === 'orb') stamp(s.x, s.y, .9);
    if (this.bossFoe && !this.bossFoe.dead) stamp(this.bossFoe.x, this.bossFoe.y, 5);
    const ch = (this.cur as any).chest; if (ch && !ch.open) stamp(ch.x, ch.y, 1.6);
  }
  makeHud() {
    const st = (s: number, c = '#ffe7b0') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#05070f', strokeThickness: 5 });
    this.hud.hearts = []; for (let i = 0; i < 9; i++) this.hud.hearts.push(this.add.image(60 + i * 48, 52, 'heart').setDepth(7000).setScale(.95));
    this.hud.shield = this.add.text(60, 84, '', st(22, '#ffb060')).setDepth(7000);
    this.hud.fireBg = this.add.rectangle(40, H - 70, 360, 18, 0x1a1010).setOrigin(0, .5).setDepth(7000); this.hud.fire = this.add.rectangle(40, H - 70, 360, 18, 0xff8a3a).setOrigin(0, .5).setDepth(7001);
    this.hud.fireT = this.add.text(40, H - 112, '', st(24)).setDepth(7000);
    this.hud.jBg = this.add.rectangle(W - 400, H - 70, 360, 18, 0x101a28).setOrigin(0, .5).setDepth(7000); this.hud.j = this.add.rectangle(W - 400, H - 70, 360, 18, 0xbfe8ff).setOrigin(0, .5).setDepth(7001);
    this.hud.jT = this.add.text(W - 40, H - 112, '', st(24, '#bfe8ff')).setOrigin(1, 0).setDepth(7000);
    this.hud.rank = this.add.text(W - 60, 200, '', { fontFamily: '"Wenkai",serif', fontSize: '110px', fontStyle: '700', color: '#ffd47a', stroke: '#05070f', strokeThickness: 8 }).setOrigin(1, .5).setDepth(7000);
    this.hud.combo = this.add.text(W - 60, 280, '', st(28)).setOrigin(1, .5).setDepth(7000);
    this.hud.boss = this.add.rectangle(W / 2 - 400, 60, 800, 20, 0xff7a6a).setOrigin(0, .5).setDepth(7001).setVisible(false); this.hud.bossBg = this.add.rectangle(W / 2 - 400, 60, 800, 20, 0x1a1020).setOrigin(0, .5).setDepth(7000).setVisible(false);
    this.hud.bossT = this.add.text(W / 2, 96, '齿轮守卫', st(28, '#ffb0a0')).setOrigin(.5, 0).setDepth(7000).setVisible(false);
    this.hud.map = this.add.graphics().setDepth(7000);
    this.hud.mapT = this.add.text(W - 220, H - 170, '地图：黄 = 你 · 红 = 守卫\n紫 = 精英 · 金 = 宝箱', st(18, '#c8d0e8')).setOrigin(.5, 0).setDepth(7000);
    this.hud.route = this.add.text(W / 2, H - 40, '', st(22, '#ffe7b0')).setOrigin(.5, 1).setDepth(7000);
    this.hud.sk = this.add.text(40, 150, '', st(20, '#bfe8ff')).setDepth(7000).setLineSpacing(4);
    this.hud.bond = this.add.text(40, 108, '', st(22, '#ffc8d8')).setDepth(7000);
  }
  refreshHud() {
    const h = this.hud; if (!h.hearts) return;
    if (h.sk) { const names = [...this.skills.keys()].map(id => { const sk = SKILLS.find(q => q.id === id); const n = this.skills.get(id) || 1; return sk ? '· ' + sk.name + (n > 1 ? ' ×' + n : '') : ''; }).filter(Boolean); h.sk.setText(names.length ? '已有能力：\n' + names.join('\n') : '清完房间可以选能力'); }
    h.hearts.forEach((im: any, i: number) => { im.setVisible(i < this.maxHp).setTexture(i < this.hp ? 'heart' : 'heartE'); });
    h.shield.setText(this.shield > 0 ? '余温护盾' : '');
    h.fire.width = 360 * this.fireG; h.fireT.setText(this.fireG >= 1 ? 'Dream 的火 · 按 E！' : 'Dream 的火'); h.fire.fillColor = this.fireG >= 1 ? 0xffd47a : 0xff8a3a;
    h.j.width = 360 * this.jointG; h.jT.setText(this.jointG >= 1 ? '联合终结技 · 按 Q！' : '默契 · 联合终结技');
    const ri = this.rankIdx(); h.rank.setText(this.style > 3 ? RANKS[ri] : '').setColor(RANK_COL[ri]); h.combo.setText(this.combo > 1 ? this.combo + ' 连击' : '');
    const b = this.bossFoe; const showB = !!b && !b.dead; h.boss.setVisible(showB); h.bossBg.setVisible(showB); h.bossT.setVisible(showB); if (showB) h.boss.width = 800 * Math.max(0, b!.hp / b!.max);
    const bond = BT().G.bond || 0; const tier = bond >= 100 ? '共享心跳' : bond >= 75 ? '并肩作战' : bond >= 50 ? '默契搭档' : bond >= 25 ? '逐渐熟悉' : '临时队友'; h.bond.setText('默契 ' + Math.round(bond) + ' · ' + tier + '      Dream 战术：' + ['进攻', '防守', '配合', '救援'][this.tactic] + '（1-4 切换）');
  }
  // shortest way (in rooms) from here to the guardian, and the first door to take
  route() { const start = this.cur.gx + ',' + this.cur.gy; const prev = new Map<string, string | null>([[start, null]]); const q = [start]; let goal = '';
    while (q.length) { const k = q.shift()!; const r = this.rooms.get(k)!; if (r.kind === 'boss') { goal = k; break; } for (const d of Object.keys(r.doors) as Dir[]) { const nk = (r.gx + DV[d][0]) + ',' + (r.gy + DV[d][1]); if (!prev.has(nk) && this.rooms.has(nk)) { prev.set(nk, k); q.push(nk); } } }
    if (!goal) return { n: 0, dir: null as Dir | null }; let n = 0, k = goal, first = goal; while (prev.get(k)) { first = k; k = prev.get(k)!; n++; }
    const fr = this.rooms.get(first)!; const dir = (['n', 's', 'e', 'w'] as Dir[]).find(d => this.cur.gx + DV[d][0] === fr.gx && this.cur.gy + DV[d][1] === fr.gy) || null; return { n, dir }; }
  hintNow(): string | null { if (this.busy) return null; const DN: Record<string, string> = { n: '上面', s: '下面', w: '左边', e: '右边' };
    if (!this.cur.cleared) { const left = this.foes.filter(f => !f.dead).length; return '先打完这间的 ' + left + ' 个敌人。冻住（J / L）再按 E 让 Dream 烧最快；被围了按 K 冲刺出去。'; }
    if (this.cur.kind === 'boss') return '守卫：先用冰霜剑和雪球把它冻住，再按 E 烧。它转得快的时候别贪刀，按 K 躲开。';
    const rt = this.route(); return rt.dir ? '走' + DN[rt.dir] + '那扇带 ★ 的门，再走 ' + rt.n + ' 间就到守卫房。' : '去还没走过的门看看。'; }
  labelDoors() { const KN: Record<string, string> = { start: '入口', fight: '战斗', elite: '精英 · 必得能力', treasure: '宝箱', boss: '守卫（Boss）' };
    const rt = this.route(); const open = this.cur.cleared;
    for (const lt of (this.hud.doorLabels || []) as any[]) { const nb = lt.nb as Room | undefined; if (!nb) continue; const onRoute = rt.dir === lt.dir && this.cur.kind !== 'boss';
      lt.setText(onRoute ? '★ 去守卫走这边' + ((nb as any).visited ? '\n（要先穿过走过的房间）' : '') + '\n还有 ' + rt.n + ' 间' : KN[nb.kind] + ((nb as any).visited && nb.kind !== 'boss' ? '（走过了）' : '')).setColor(onRoute ? '#ffd47a' : nb.kind === 'boss' ? '#ff9a8a' : nb.kind === 'elite' ? '#d8b0ff' : '#c8d0e8').setAlpha(open ? 1 : .45); }
    if (this.hud.route) this.hud.route.setText(this.cur.kind === 'boss' ? '' : open ? '路线：走带 ★ 的门，一路走到守卫房（红色）。路上的精英房（紫色）一定给能力。' : '路线：先清掉这间的敌人，门才会打开。'); }
  drawMap() {
    const g = this.hud.map; if (!g) return; g.clear(); const cx = W - 220, cy = H - 300, s = 26;
    for (const r of this.rooms.values()) { const vis = r === this.cur || r.cleared || r.kind === 'boss' || [...this.rooms.values()].some(o => o.cleared && Math.abs(o.gx - r.gx) + Math.abs(o.gy - r.gy) === 1); if (!vis) continue;
      g.fillStyle(r === this.cur ? 0xffe7b0 : r.kind === 'boss' ? 0xff6a5a : r.kind === 'treasure' ? 0xffd47a : r.kind === 'elite' ? 0xc08aff : r.cleared ? 0x6a7aa8 : 0x2a3450, 1); g.fillRect(cx + r.gx * s - 10, cy + r.gy * s - 8, 20, 16); }
  }
}
