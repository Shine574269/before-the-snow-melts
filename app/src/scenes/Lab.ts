// PROLOGUE — 实验室的最后一夜 · Last Night in the Robotics Lab (MECD), Christmas Eve 23:05.
// A small top-down room rendered in 3D (assets/cg/labBg + labFront, tools/cg.html) with robotics mini-games:
// PID tuning (required), TurtleBot route programming, a 2-link arm pick-and-place, a whiteboard quiz.
import Phaser from 'phaser';
import { makeTownTextures, autoWalk } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
// projected from the 3D scene (tools/labrun.py → labmarks.json)
const MK: Record<string, [number, number]> = { pid: [480, 838], arm: [266, 449], bot: [1241, 770], board: [768, 361], door: [1728, 332], coffee: [1787, 799], tree: [1521, 439], dog: [842, 770], window: [1440, 342], spawn: [620, 692] };
const SOLID = [[1093, 517, 59, 39], [7, 273, 1906, 61], [74, 371, 162, 414], [273, 300, 266, 83], [938, 300, 266, 83], [369, 756, 222, 68], [1817, 424, 103, 419], [1462, 322, 133, 88], [687, 846, 369, 63], [812, 707, 59, 34]].map(([x, y, w, h]) => ({ x, y, w, h }));
const FONT = '"Fredoka","Kuaile",sans-serif', STORY = '"Wenkai",serif';

type Mini = { update(dt: number): void; destroy(): void };

export class Lab extends Phaser.Scene {
  constructor() { super('Lab'); }
  tok = 0; busy = true; mini: Mini | null = null; keys: any; prevHeld: Record<string, boolean> = {};
  p: any = { x: 620, y: 692, fx: 1, fy: 0 }; npcs: any[] = []; obj!: Phaser.GameObjects.Text; prompt!: Phaser.GameObjects.Text; clock!: Phaser.GameObjects.Text;
  done: Record<string, boolean> = {}; minute = 5; leaving = false; quizBest = 0;

  preload() { const K = (window as any).K_CG || {}; for (const k of ['labBg', 'labFront']) if (K[k] && !this.textures.exists(k)) this.load.image(k, K[k]); }
  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: '运行', shoot: null, dash: '删除', act: '互动', throw: null, finisher: null, tactic: null, swap: null, swappos: null }); this.tok = bt.tok(); makeTownTextures(this);
    this.add.image(0, 0, 'labBg').setOrigin(0).setDisplaySize(W, H).setDepth(-10);
    if (this.textures.exists('labFront')) this.add.image(684, 718, 'labFront').setOrigin(0).setDepth(912);
    // soft warm vignette + snow glow from the windows
    const v = this.add.graphics().setDepth(5000); v.fillStyle(0x0a0820, .18); v.fillRect(0, 0, W, 90); v.fillRect(0, H - 40, W, 40);
    const g = bt.G.gender === 'f' ? 'tMeF' : 'tMe';
    this.p = { x: MK.spawn[0], y: MK.spawn[1], fx: 1, fy: 0, spr: this.add.image(MK.spawn[0], MK.spawn[1], g).setOrigin(.5, .92).setScale(1.25) };
    const N = (key: string, x: number, y: number, name: string, lines: () => string[], flip = false) => { const spr = this.add.image(x, y, key).setOrigin(.5, .92).setDepth(y).setScale(1.2).setFlipX(flip); this.tweens.add({ targets: spr, scaleY: 1.23, duration: 900 + Math.random() * 300, yoyo: true, repeat: -1 }); this.npcs.push({ x, y, name, lines, spr, n: 0 }); };
    N('nMate1', 560, 470, '隔壁工位的同学', () => this.done.pid
      ? ['|同学：调好了？给我看看曲线——', '|同学：……超调这么小？你偷偷加了前馈吧。', '|同学：我的 Gazebo 刚刚又崩了。今晚就到这里吧，圣诞快乐！']
      : ['|同学：colcon build，第七次了。', '|同学：每次都是同一个包挂掉，我怀疑它在针对我。', '|同学：对了，你的机械臂还在抖？积分项记得限幅，不然会饱和。']);
    N('nMate2', 1640, 880, '收拾背包的同学', () => ['|同学：我先撤了，明天一早的飞机回家。', '|同学：白板上大家都留了话，你也去写一句吧。', '|同学：Semester 2 见！别熬太晚。'], true);
    N('nTA', 1000, 470, '助教', () => this.done.pid
      ? ['|助教：曲线我看到了，很干净。', '|助教：比我当年交的那份好看多了。……这句不许说出去。', '|助教：走之前记得把机械臂回零位。']
      : ['|助教：还没走？', '|助教：手调 PID 有顺序：先 P，再 D，最后 I。', '|助教：每次只动一个旋钮，看曲线怎么变。乱拧三个一起动，一晚上也调不出来。']);
    N('nTech', 1560, 520, '实验室管理员', () => ['|管理员：十一点半我就锁门了哦。', '|管理员：Oxford Road 的末班车是 23:48，从这儿走过去要十分钟。', '|管理员：别让我把你锁在里面过圣诞。'], true);
    const st = { fontFamily: FONT, fontSize: '30px', color: '#2a2a5a', backgroundColor: '#ffffffd8', padding: { x: 16, y: 10 } };
    this.obj = this.add.text(40, 40, '', st).setDepth(9000).setVisible(false);
    this.clock = this.add.text(W - 150, 40, '', { ...st, color: '#ffffff', backgroundColor: '#22314ed8' }).setOrigin(1, 0).setDepth(9000);
    this.prompt = this.add.text(960, 1000, '', { ...st, color: '#ffffff', backgroundColor: '#2a2a5ad8' }).setOrigin(.5).setDepth(9000).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,J,K,SPACE,ENTER,ESC,BACKSPACE,X,SHIFT', false);
    bt.AU.play('meet', 1.2); bt.AU.wind(.02); this.tick(); this.intro();
  }
  tick() { const m = this.minute; this.clock.setText(`23:${String(m).padStart(2, '0')}`); }
  async intro() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('PROLOGUE', '实验室的最后一夜', 'Last Night in the Lab', 2.8); if (!bt.alive(tok)) return;
    await bt.say(['|平安夜，晚上十一点零五分。工程楼的机器人实验室。', '|窗外的雪越下越大。这学期最后一份 coursework 的 demo 在一月，可你的机械臂还在抖。', 'me|……再调最后一次参数就走。', '|这句话你三个小时前就说过了。']); if (!bt.alive(tok)) return;
    this.busy = false; this.setObj('去自己的工位，把 PID 调好');
  }
  setObj(t: string) { this.obj.setText('◆ ' + t).setVisible(!!t); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  jd(k: string) { return Phaser.Input.Keyboard.JustDown(this.keys[k]); }

  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05);
    if (bt.paused()) return;
    if (this.mini) { this.mini.update(dt); return; }
    const busy = this.busy || bt.UI.active();
    if (!busy) this.move(dt);
    this.p.spr.setPosition(this.p.x, this.p.y).setDepth(this.p.y).setFlipX(this.p.fx < 0);
    autoWalk(this.p, this.p.spr, bt.G.gender === 'f' ? 'tMeF' : 'tMe', this.time.now / 1000);
    for (const n of this.npcs) n.spr.setFlipX(n.x > this.p.x);
    if (!busy) this.interact(); else this.prompt.setVisible(false);
  }
  move(dt: number) {
    const k = this.keys, h = BT().held; const ax = (k.D.isDown || k.RIGHT.isDown || h('right') ? 1 : 0) - (k.A.isDown || k.LEFT.isDown || h('left') ? 1 : 0), ay = (k.S.isDown || k.DOWN.isDown || h('down') ? 1 : 0) - (k.W.isDown || k.UP.isDown || h('up') ? 1 : 0);
    const len = Math.hypot(ax, ay) || 1, sp = (k.SHIFT.isDown || h('dash') ? 560 : 380) * dt; if (ax || ay) { this.p.fx = ax / len; this.p.fy = ay / len; }
    const nx = this.p.x + ax / len * sp, ny = this.p.y + ay / len * sp;
    if (!this.blocked(nx, this.p.y)) this.p.x = Phaser.Math.Clamp(nx, 60, W - 60);
    if (!this.blocked(this.p.x, ny)) this.p.y = Phaser.Math.Clamp(ny, 350, H - 24);
  }
  blocked(x: number, y: number) { return SOLID.some(b => x + 22 > b.x && x - 22 < b.x + b.w && y > b.y && y - 8 < b.y + b.h) || this.npcs.some(n => Math.abs(n.x - x) < 34 && Math.abs(n.y - y) < 18); }
  interact() {
    const p = this.p; let near: any = null, label = '';
    for (const n of this.npcs) if (Math.hypot(n.x - p.x, n.y - p.y) < 120) { near = { npc: n }; label = '和' + n.name + '说话'; }
    const spots: [string, string][] = [['pid', this.done.pid ? '你的工位' : '你的工位 · 调 PID'], ['bot', 'TurtleBot 场地 · 编路线'], ['arm', '机械臂 · 把星星放上树'], ['board', '白板'], ['dog', '戴圣诞帽的机器狗'], ['coffee', '咖啡机'], ['tree', '圣诞树'], ['window', '窗外'], ['door', this.done.pid ? '出门 · 去赶末班车' : '门口']];
    for (const [k, l] of spots) { const [x, y] = MK[k]; if (Math.hypot(x - p.x, y - p.y) < 120) { near = { k }; label = l; } }
    if (Math.hypot(560 - p.x, 820 - p.y) < 90 && !this.done.duck) { near = { k: 'duck' }; label = '桌上的小黄鸭'; }
    this.prompt.setVisible(!!near).setText(label + '  ·  E');
    if (near && (this.jd('E') || this.jd('ENTER') || this.edge('act'))) this.use(near);
  }
  async use(t: any) {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok); this.busy = true; this.prompt.setVisible(false);
    if (t.npc) { await bt.say(t.npc.lines()); }
    else switch (t.k) {
      case 'pid': if (this.done.pid) await bt.say(['|屏幕上是你调好的那条阶跃响应：一次上冲，然后稳稳停在目标线上。', 'me|……真好看。']); else await this.runMini(new PidGame(this)); break;
      case 'bot': await this.runMini(new BotGame(this)); break;
      case 'arm': await this.runMini(new ArmGame(this)); break;
      case 'board': await this.board(); break;
      case 'duck': await this.duck(); break;
      case 'dog': await bt.say(this.done.dog ? ['|机器狗歪了一下头。圣诞帽又掉下来一点。'] : ['|一只四足机器狗，有人给它戴了一顶圣诞帽。', '|你摸了摸它的头。它的 IMU 好像以为自己被推了，往旁边踏了两步，站稳了。', 'me|……平衡控制不错嘛。']); this.done.dog = true; break;
      case 'coffee': await bt.say(this.done.coffee ? ['|咖啡机：今日已罢工。'] : ['|咖啡机上贴着一张纸：「圣诞假期暂停服务。去喝热巧克力吧。」', '|你按了一下按钮。它吐出半杯热水，然后熄灭了。', 'me|……谢谢。']); this.done.coffee = true; break;
      case 'tree': await bt.say(['|有人从市集买回来的小圣诞树。树顶还空着，没有星星。', ...(this.done.ik ? ['|现在有了——机械臂放上去的那颗。'] : ['|旁边的机械臂好像够得着。'])]); break;
      case 'window': await bt.say(['|窗外，Oxford Road 上的路灯被雪包成了一团团暖黄色。', '|今年是第一次在这里过圣诞。九月来的时候，你连去实验室的路都会走错。', '|现在你闭着眼都能找到这张工位。']); break;
      case 'door': if (!this.done.pid) { await bt.say(['me|……不行，参数还没调好。', '|你回头看了一眼工位上还在抖的机械臂。']); } else { await this.leave(); return; } break;
    }
    if (!ok()) return; this.busy = false;
  }
  runMini(m: Mini & { result?: Promise<any> }) { return new Promise<void>(res => { this.mini = m; (m as any).onDone = () => { m.destroy(); this.mini = null; res(); }; }); }
  advance(min: number) { this.minute = Math.min(29, this.minute + min); this.tick(); }
  async board() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    await bt.say(['|白板上写满了公式，角落里贴着几张便利贴。', '|黄色便利贴：「Gazebo 今天崩了七次。我回家了。—— 工位 3」', '|粉色便利贴：「谁拿了我的六角扳手，请放回工具箱。真的。」', '|蓝色便利贴：「Semester 2 见！Merry Christmas!」', '|白板右下角是老师的字：「祝大家圣诞快乐。记住：先仿真，再上真机；先按急停，再找原因。」', '|下面还有一行小字：「deadline 不会因为下雪延期 :)」']); if (!ok()) return;
    const c = await bt.choose(['在白板上留一句话', '做一下角落里的「机器人小测验」', '走开']); if (!ok()) return;
    if (c === 0) { const w = await bt.choose(['「第一个圣诞，在曼城，在实验室。」', '「致所有一起熬夜调参的人：辛苦了。」', '「谢谢老师们，这学期学到好多。」']); if (!ok()) return; await bt.say(['|你在空白的角落写下这句话，画了一个小小的机械臂。', '|它看起来有点像一只长颈鹿。']); (bt.G.cho = bt.G.cho || {}).labNote = w; bt.save(); }
    else if (c === 1) await this.quiz();
  }
  async quiz() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    const Q: [string, string[], number, string][] = [
      ['PID 里的 D（微分）项，主要作用是？', ['增加阻尼，减小超调', '消除稳态误差', '让系统跑得更快'], 0, '对，D 看的是误差变化的趋势，相当于给系统加阻尼。'],
      ['SLAM 的全称是？', ['Smart Laser Array Mapping', 'Simultaneous Localization and Mapping', 'Sensor Link And Motion'], 1, '同时定位与建图——一边画地图，一边知道自己在地图哪里。'],
      ['ROS 2 里，节点之间最常用的通信方式是？', ['共享一个全局变量', '发邮件', '话题（Topic）的发布与订阅'], 2, '没错，publisher 发、subscriber 收，中间是 DDS。'],
      ['已知末端要到达的位置，反过来求各关节角度，叫？', ['逆运动学', '正运动学', '动力学'], 0, '逆运动学（IK）。正运动学是反过来：知道关节角，求末端位置。'],
      ['1948 年在曼彻斯特大学跑起来的、世界上第一台存储程序计算机叫？', ['ENIAC', 'Colossus', 'Manchester Baby'], 2, 'Manchester Baby（SSEM）。就在离这里不远的地方。'],
      ['机械臂突然出现危险动作，第一件事是？', ['先截图发群里', '按急停', '再调一次参数看看'], 1, '永远先按急停。白板上老师都写了。'],
    ];
    let score = 0;
    for (const [q, opts, ans, why] of Q) { await bt.say(['|' + q]); if (!ok()) return; const c = await bt.choose(opts); if (!ok()) return; if (c === ans) { score++; bt.AU.sfx('uiOk'); await bt.say(['|✔ ' + why]); } else { bt.AU.sfx('uiErr'); await bt.say(['|✘ 正确答案是「' + opts[ans] + '」。' + why]); } if (!ok()) return; }
    this.quizBest = Math.max(this.quizBest, score); await bt.say([`|小测验：${score} / ${Q.length}。` + (score === Q.length ? '满分！可以去当助教了。' : score >= 4 ? '不错，下学期继续。' : '……寒假记得复习。')]);
    if (score === Q.length) bt.addAch('robotquiz'); bt.coins(score * 2); this.advance(3);
  }
  async duck() {
    const bt = BT(), tok = this.tok; this.done.duck = true;
    await bt.say(['|桌上有一只小黄鸭。实验室的传统：代码跑不通的时候，就把问题一句一句讲给它听。', 'me|好吧。我的机械臂会往目标转，但总是差一点点到不了……', 'me|因为有重力。比例项越接近目标，力就越小，最后跟重力打平了……', 'me|……所以需要积分项，把那一点点误差一直累积起来。', '|小黄鸭什么也没说。', 'me|谢谢你。']);
    if (!bt.alive(tok)) return; bt.addAch('duck');
  }
  async leave() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok); this.leaving = true;
    const extra = ['bot', 'ik', 'quiz'].filter(k => k === 'quiz' ? this.quizBest > 0 : this.done[k]).length;
    await bt.say(['|你把机械臂回到零位，关掉显示器，按下了实验室的总电源。', ...(extra >= 2 ? ['|今晚做的事比 coursework 多得多。不过，挺开心的。'] : []), '|管理员在门口晃了晃钥匙：「23:38，快跑。」', 'me|谢谢！圣诞快乐！']); if (!ok()) return;
    bt.AU.sfx('door'); await bt.fade(1, .8); if (!ok()) return;
    await bt.say(['|你冲出工程楼。Oxford Road 上的雪已经没过了鞋面。', '|站台就在前面——']); if (!ok()) return;
    bt.nextCh(1);
  }
}

// ---------- shared panel ----------
class Panel {
  g: Phaser.GameObjects.Graphics; texts: Phaser.GameObjects.Text[] = []; sc: Lab;
  constructor(sc: Lab, title: string, help: string) {
    this.sc = sc; const bg = sc.add.graphics().setDepth(9400); bg.fillStyle(0x050a1c, .72); bg.fillRect(0, 0, W, H); bg.fillStyle(0x0c1734, .97); bg.fillRoundedRect(150, 90, 1620, 900, 24); bg.lineStyle(4, 0xffd47a, .9); bg.strokeRoundedRect(150, 90, 1620, 900, 24);
    this.texts.push(sc.add.text(200, 120, title, { fontFamily: STORY, fontSize: '44px', color: '#ffe7b0' }).setDepth(9401) as any);
    this.texts.push(sc.add.text(960, 950, help, { fontFamily: FONT, fontSize: '24px', color: '#b8c6e8' }).setOrigin(.5).setDepth(9401));
    (this as any).bg = bg; this.g = sc.add.graphics().setDepth(9402);
  }
  text(x: number, y: number, s: string, size = 28, color = '#eef3ff', o?: any) { const t = this.sc.add.text(x, y, s, { fontFamily: FONT, fontSize: size + 'px', color, ...(o || {}) }).setDepth(9403); this.texts.push(t); return t; }
  destroy() { (this as any).bg.destroy(); this.g.destroy(); this.texts.forEach(t => t.destroy()); }
}
const inp = (sc: Lab) => { const k = sc.keys, h = BT().held; const j = sc.jd('J') || sc.jd('SPACE') || sc.edge('jump') || sc.edge('shoot'); return {
  up: sc.jd('UP') || sc.jd('W') || sc.edge('up'), down: sc.jd('DOWN') || sc.jd('S') || sc.edge('down'), left: sc.jd('LEFT') || sc.jd('A') || sc.edge('left'), right: sc.jd('RIGHT') || sc.jd('D') || sc.edge('right'),
  hl: k.LEFT.isDown || k.A.isDown || h('left'), hr: k.RIGHT.isDown || k.D.isDown || h('right'), hu: k.UP.isDown || k.W.isDown || h('up'), hd: k.DOWN.isDown || k.S.isDown || h('down'),
  run: j, exit: sc.jd('E') || sc.jd('ESC') || sc.edge('act'), del: sc.jd('BACKSPACE') || sc.jd('X') || sc.edge('dash'), grip: j }; };

// ---------- PID tuning, taught the way people actually tune by hand: P first, then D, then I ----------
// Plant: shoulder joint, J·θ'' = u − b·θ' − g (constant gravity load). The ghost curve updates live while you
// turn a knob, so cause and effect are visible before you press Run. Each step unlocks one gain.
const PID_STEPS = [
  { t: '第 1 步 · 只用 P（比例）', unlock: [0], why: ['P 的力 = Kp × 误差。离目标越远，推得越用力。', '但重力一直往下拉：越接近目标，P 的力越小，', '最后会停在「差一点」的地方——这就是稳态误差。', 'Kp 越大，停得越近；可是也会冲过头。'], goal: '目标：稳态误差 ≤ 10%（把 Kp 调大，看虚线离目标多近）', pass: (m: any) => m.ess <= 10.05, fx: ['Kp ↑ ：更快 · 更接近目标 · 超调变大'] },
  { t: '第 2 步 · 加上 D（微分）', unlock: [2], why: ['D 看的是误差变化得有多快，像一个阻尼器：', '机械臂冲得越快，D 往回拉得越狠。', '用它把第 1 步的超调压下去。Kp 保持不动。'], goal: '目标：超调 < 5%，同时稳态误差 ≤ 10%', pass: (m: any) => m.os < 5 && m.ess <= 10.05, fx: ['Kd ↑ ：超调变小 · 更稳 · 太大会变慢'] },
  { t: '第 3 步 · 加上 I（积分）', unlock: [1], why: ['I 把误差一直累加起来：只要还差一点，它就越推越用力，', '直到把重力完全抵消——稳态误差就没了。', 'I 太大又会冲过头、来回晃。这时可以回去再加一点 D。'], goal: '目标：超调 < 10% · 调节时间 < 2.5 s · 稳态误差 < 2%', pass: (m: any) => m.os < 10 && m.ts < 2.5 && m.ess < 2, fx: ['Ki ↑ ：消掉稳态误差 · 超调变大', 'Kd ↑ ：把 I 带来的超调压回去'] },
];
class PidGame implements Mini {
  sc: Lab; P: Panel; k = [0, 0, 0]; step = 0; sel = 0; ghost: number[] = []; run: number[] | null = null; anim = -1; rep = 0; arm = 0; onDone?: () => void;
  vals: Phaser.GameObjects.Text[] = []; names: Phaser.GameObjects.Text[] = []; met!: Phaser.GameObjects.Text; tip!: Phaser.GameObjects.Text; title!: Phaser.GameObjects.Text; why!: Phaser.GameObjects.Text; goal!: Phaser.GameObjects.Text; fx!: Phaser.GameObjects.Text; ann: Phaser.GameObjects.Text[] = []; m: any = null;
  static RANGE = [[0, 30, 1], [0, 30, 1], [0, 6, .5]];
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, '你的工位 · 调 PID', '↑↓ 选参数 · ←→ 调数值（虚线会跟着变）· J / 空格 运行 · E 离开'); const P = this.P;
    this.title = P.text(200, 186, '', 28, '#ffe7b0');
    this.why = P.text(1180, 186, '', 22, '#c8d4f0', { lineSpacing: 8 }); this.goal = P.text(1180, 340, '', 22, '#ffe7b0', { wordWrap: { width: 540, useAdvancedWrap: true } }); this.fx = P.text(1180, 400, '', 20, '#9fb0d8', { lineSpacing: 6 });
    ['Kp  比例', 'Ki  积分', 'Kd  微分'].forEach((n, i) => { this.names.push(P.text(1180, 480 + i * 82, n, 26, '#dfe8ff')); this.vals.push(P.text(1720, 480 + i * 82, '', 28, '#ffffff').setOrigin(1, 0)); });
    this.met = P.text(1180, 730, '', 24, '#b8c6e8', { lineSpacing: 8 }); this.tip = P.text(200, 868, '', 22, '#ffd0b0');
    for (let i = 0; i < 3; i++) this.ann.push(P.text(0, 0, '', 20, '#ffffff', { backgroundColor: '#0c1734cc', padding: { x: 6, y: 2 } }).setVisible(false));
    this.setStep(0); }
  get S() { return PID_STEPS[this.step]; }
  unlocked(i: number) { return PID_STEPS.slice(0, this.step + 1).some(s => s.unlock.includes(i)); }
  setStep(s: number) { this.step = s; this.sel = this.S.unlock[0]; this.run = null; this.m = null; this.title.setText(this.S.t); this.why.setText(this.S.why.join('\n')); this.goal.setText(this.S.goal); this.fx.setText(this.S.fx.join('\n')); this.met.setText('按 J 运行，看机械臂实际怎么动').setColor('#b8c6e8'); this.tip.setText(''); this.ghost = this.sim(); this.draw(); }
  sim(T = 5, dt = .002) { const [Kp, Ki, Kd] = this.k; let th = 0, w = 0, I = 0; const ys: number[] = []; for (let i = 0; i < T / dt; i++) { const e = 1 - th; I = Phaser.Math.Clamp(I + e * dt, -3, 3); const u = Phaser.Math.Clamp(Kp * e + Ki * I - Kd * w, -60, 60); w += (u - 3 * w - 1.5) * dt; th += w * dt; if (i % 5 === 0) ys.push(th); } return ys; }
  metrics(ys: number[]) { const dt = .01, pk = Math.max(...ys), pi = ys.indexOf(pk); const os = Math.max(0, pk - 1) * 100; const tail = ys.slice(-20); const fin = tail.reduce((a, b) => a + b, 0) / tail.length; const ess = Math.abs(1 - fin) * 100; let ts = 99; for (let i = ys.length - 1; i >= 0; i--) if (Math.abs(ys[i] - 1) > .03) { ts = i === ys.length - 1 ? 99 : (i + 1) * dt; break; } if (ts === 99 && ys.every(y => Math.abs(y - 1) <= .03)) ts = 0; return { os, ts, ess, fin, pk, pi }; }
  update(dt: number) {
    const sc = this.sc, I = inp(sc), bt = BT(); if (this.anim < 0) {
      const un = [0, 1, 2].filter(i => this.unlocked(i)); const si = un.indexOf(this.sel);
      if (I.up && un.length > 1) { this.sel = un[(si + un.length - 1) % un.length]; bt.AU.sfx('uiHover'); } if (I.down && un.length > 1) { this.sel = un[(si + 1) % un.length]; bt.AU.sfx('uiHover'); }
      const dir = (I.hr ? 1 : 0) - (I.hl ? 1 : 0); if (dir) { this.rep -= dt; if (I.left || I.right || this.rep <= 0) { const [a, b, s] = PidGame.RANGE[this.sel]; const v = Phaser.Math.Clamp(Math.round((this.k[this.sel] + dir * s) / s) * s, a, b); if (v !== this.k[this.sel]) { this.k[this.sel] = v; this.ghost = this.sim(); bt.AU.sfx('uiHover', .4); } this.rep = I.left || I.right ? .35 : .08; } } else this.rep = 0;
      if (I.run) { this.run = this.sim(); this.anim = 0; this.m = this.metrics(this.run); bt.AU.sfx('uiSelect'); }
      if (I.exit) { this.onDone?.(); return; }
    } else { this.anim += dt * 1.8; const ys = this.run!; this.arm = ys[Math.min(ys.length - 1, Math.floor(this.anim / 5 * ys.length))]; if (this.anim >= 5) { this.anim = -1; this.report(); } }
    this.draw();
  }
  async report() { const m = this.m, bt = BT(), S = this.S; const c = (ok: boolean) => ok ? '✔' : '✘';
    this.met.setText(`${c(m.os < (this.step === 1 ? 5 : 10))} 超调 ${m.os.toFixed(1)}%\n${c(m.ts < 2.5)} 调节时间 ${m.ts >= 99 ? '没稳下来' : m.ts.toFixed(2) + ' s'}\n${c(m.ess < (this.step === 2 ? 2 : 10.05))} 稳态误差 ${m.ess.toFixed(1)}%`).setColor('#dfe8ff');
    const [Kp, Ki, Kd] = this.k; let tip = '';
    if (!S.pass(m)) { if (this.step === 0) tip = m.ess > 10 ? `还差 ${m.ess.toFixed(0)}%：重力在跟 P 打平。把 Kp 再调大一些。` : '';
      else if (this.step === 1) tip = m.ess > 10.05 ? '别动 Kd 以外的旋钮：Kp 变小了，稳态误差又回来了。' : m.os >= 5 ? '还在冲过头：再加一点 Kd。' : '';
      else tip = m.ess >= 2 ? (Ki === 0 ? '虚线最后还是差一点：这正是 I 要解决的。把 Ki 调上去。' : '误差还没消完：Ki 再大一点。') : m.os >= 10 ? 'I 推过头了：要么 Ki 小一点，要么 Kd 大一点。' : m.ts >= 2.5 ? '来回晃得太久：加一点 Kd 让它更快稳住。' : ''; }
    this.tip.setText(tip);
    if (!S.pass(m)) { bt.AU.sfx('uiErr'); return; }
    bt.AU.sfx('perfect'); const sc = this.sc;
    if (this.step < 2) { this.tip.setText(this.step === 0 ? `✔ 稳态误差 ${m.ess.toFixed(0)}%。可是超调 ${m.os.toFixed(0)}%——冲过头了。下一步：用 D 把它压住。` : `✔ 超调没了。可是最后那 ${m.ess.toFixed(0)}% 的误差还在——下一步：用 I 消掉它。`).setColor('#8affc0'); await new Promise(r => sc.time.delayedCall(2200, r)); if (!BT().alive(sc.tok) || sc.mini !== this) return; this.tip.setColor('#ffd0b0'); this.setStep(this.step + 1); return; }
    sc.done.pid = true; sc.advance(14); bt.addAch('pid'); bt.coins(10);
    await new Promise(res => sc.time.delayedCall(900, res)); this.onDone?.();
    await bt.say(['|曲线一次上冲，然后稳稳停在了目标线上。', '|先用 P 把它拉过去，用 D 压住晃动，最后用 I 吃掉重力留下的那一点误差。', '|机械臂转到位，安安静静地停住了。不抖了。', 'me|……成了！', `|你看了一眼时间：23:${String(sc.minute).padStart(2, '0')}。`, 'me|糟了，末班车。']);
    if (!bt.alive(sc.tok)) return; sc.setObj('23:48 的末班车！去门口（还有时间的话，可以再逛逛）'); }
  draw() { const g = this.P.g; g.clear(); const gx = 200, gy = 240, gw = 940, gh = 600; this.ann.forEach(a => a.setVisible(false));
    g.fillStyle(0x08102a, 1).fillRect(gx, gy, gw, gh); g.lineStyle(1, 0x2a3a6a, 1); for (let i = 1; i < 5; i++) g.lineBetween(gx + i * gw / 5, gy, gx + i * gw / 5, gy + gh);
    const Y = (v: number) => gy + gh - 50 - v * (gh - 190), X = (i: number, n: number) => gx + i / n * gw;
    g.fillStyle(0x8affc0, .12).fillRect(gx, Y(1.03), gw, Y(.97) - Y(1.03)); g.lineStyle(2, 0x8affc0, .9); for (let x = gx; x < gx + gw; x += 18) g.lineBetween(x, Y(1), x + 9, Y(1));
    g.lineStyle(1, 0x5a6a9a, 1).lineBetween(gx, Y(0), gx + gw, Y(0));
    const curve = (ys: number[], n: number, w: number, col: number, a: number, dash = false) => { g.lineStyle(w, col, a); if (dash) { for (let i = 0; i < n - 3; i += 6) g.lineBetween(X(i, ys.length), Phaser.Math.Clamp(Y(ys[i]), gy, gy + gh), X(i + 3, ys.length), Phaser.Math.Clamp(Y(ys[i + 3]), gy, gy + gh)); return; } g.beginPath(); for (let i = 0; i < n; i++) { const x = X(i, ys.length), y = Phaser.Math.Clamp(Y(ys[i]), gy, gy + gh); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokePath(); };
    curve(this.ghost, this.ghost.length, 3, 0xbfd0ff, .55, true);
    if (this.run) { const n = this.anim >= 0 ? Math.floor(this.anim / 5 * this.run.length) : this.run.length; curve(this.run, n, 4, 0xffd86a, 1); }
    // annotate the ghost (what you'd get): overshoot peak and steady-state gap
    const m = this.metrics(this.ghost); if (m.os > .5) { const px = X(m.pi, this.ghost.length), py = Y(m.pk); g.fillStyle(0xff8a6a, 1).fillCircle(px, py, 7); this.ann[0].setPosition(px + 12, py - 30).setText(`超调 ${m.os.toFixed(0)}%`).setColor('#ffb0a0').setVisible(true); }
    if (m.ess > 1) { const x = gx + gw - 60; g.lineStyle(3, 0xffd86a, 1).lineBetween(x, Y(1), x, Y(m.fin)); g.lineBetween(x - 8, Y(1), x + 8, Y(1)).lineBetween(x - 8, Y(m.fin), x + 8, Y(m.fin)); this.ann[1].setPosition(x - 210, (Y(1) + Y(m.fin)) / 2 - 14).setText(`稳态误差 ${m.ess.toFixed(0)}%`).setColor('#ffe7a0').setVisible(true); }
    this.ann[2].setPosition(gx + 10, Y(1) - 34).setText('目标').setColor('#8affc0').setVisible(true);
    // arm sketch with gravity
    const ax = 1620, ay = 880, a = -this.arm * Math.PI / 2; g.fillStyle(0x2a3a5a, 1).fillRect(ax - 40, ay, 80, 16); g.lineStyle(14, 0x9ab0c8, 1).lineBetween(ax, ay, ax + Math.cos(a) * 120, ay + Math.sin(a) * 120); g.fillStyle(0xffd86a, 1).fillCircle(ax, ay, 12); g.lineStyle(2, 0x8affc0, .7).strokeCircle(ax, ay - 120, 8);
    const ex = ax + Math.cos(a) * 120, ey = ay + Math.sin(a) * 120; g.lineStyle(3, 0xff8a6a, .9).lineBetween(ex, ey + 10, ex, ey + 50); g.fillStyle(0xff8a6a, .9).fillTriangle(ex - 8, ey + 44, ex + 8, ey + 44, ex, ey + 58);
    this.k.forEach((v, i) => { const [a0, b0] = PidGame.RANGE[i]; const y = 524 + i * 82, x0 = 1180, w = 540, un = this.unlocked(i); g.fillStyle(0x1a2648, 1).fillRoundedRect(x0, y, w, 14, 7); if (un) { g.fillStyle(i === this.sel ? 0xffd47a : 0x6a8ad8, 1).fillRoundedRect(x0, y, w * (v - a0) / (b0 - a0), 14, 7).fillCircle(x0 + w * (v - a0) / (b0 - a0), y + 7, i === this.sel ? 14 : 10); }
      this.vals[i].setText(un ? (i === 2 ? v.toFixed(1) : String(v)) : '稍后解锁').setColor(!un ? '#5a6a9a' : i === this.sel ? '#ffd47a' : '#ffffff').setFontSize(un ? 28 : 20); this.names[i].setColor(un ? '#dfe8ff' : '#5a6a9a'); });
  }
  destroy() { this.P.destroy(); }
}

// ---------- TurtleBot: program a route to the charging dock ----------
const LV = [{ m: ['.......', '.......', '.S...D.', '.......', '.......'], max: 8 }, { m: ['.......', '...#...', '.S.#.D.', '...#...', '.......'], max: 12 }, { m: ['..#....', '.S#.#D.', '..#.#..', '....#..', '.......'], max: 16 }];
class BotGame implements Mini {
  sc: Lab; P: Panel; lv = 0; prog: string[] = []; run = -1; t = 0; bot = { x: 0, y: 0, d: 0, ax: 0, ay: 0, ad: 0 }; onDone?: () => void; info!: Phaser.GameObjects.Text; crash = 0; won = false;
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, 'TurtleBot · 编一段回充电桩的路线', '↑ 前进 · ← 左转 · → 右转 · ↓ 删掉最后一步 · J / 空格 运行 · E 离开'); this.info = this.P.text(1180, 200, '', 26, '#dfe8ff', { lineSpacing: 12, wordWrap: { width: 520 } }); this.reset(); }
  get L() { return LV[this.lv]; }
  reset() { const m = this.L.m; for (let y = 0; y < m.length; y++) for (let x = 0; x < m[y].length; x++) if (m[y][x] === 'S') Object.assign(this.bot, { x, y, d: 0, ax: x, ay: y, ad: 0 }); this.run = -1; this.t = 0; this.say(); }
  say() { this.info.setText(`第 ${this.lv + 1} / ${LV.length} 关\n\n指令 ${this.prog.length} / ${this.L.max}\n\n机器人朝右出发。\n开到亮绿灯的充电桩上，\n别撞到箱子和墙。` + (this.crash ? '\n\n✘ 撞上了！改一改再试。' : '')); }
  cell(x: number, y: number) { const m = this.L.m; return y < 0 || y >= m.length || x < 0 || x >= m[0].length ? '#' : m[y][x]; }
  update(dt: number) {
    const I = inp(this.sc), bt = BT();
    if (this.run < 0 && !this.won) {
      const add = (c: string) => { if (this.prog.length < this.L.max) { this.prog.push(c); bt.AU.sfx('uiHover'); this.crash = 0; this.say(); } else bt.AU.sfx('uiErr'); };
      if (I.up) add('F'); if (I.left) add('L'); if (I.right) add('R'); if ((I.down || I.del) && this.prog.length) { this.prog.pop(); bt.AU.sfx('uiClose'); this.say(); }
      if (I.run && this.prog.length) { this.reset(); this.run = 0; this.t = 0; bt.AU.sfx('uiSelect'); }
      if (I.exit) { this.onDone?.(); return; }
    } else if (this.run >= 0) {
      this.t += dt; const b = this.bot; const k = Math.min(1, this.t / .32); const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      const c = this.prog[this.run]; const tx = c === 'F' ? b.x + D[b.d][0] : b.x, ty = c === 'F' ? b.y + D[b.d][1] : b.y; const td = c === 'L' ? b.d - 1 : c === 'R' ? b.d + 1 : b.d;
      b.ax = b.x + (tx - b.x) * k; b.ay = b.y + (ty - b.y) * k; b.ad = b.d + (td - b.d) * k;
      if (c === 'F' && k > .5 && this.cell(tx, ty) === '#') { this.crash++; this.run = -1; bt.AU.sfx('hit'); this.sc.cameras.main.shake(160, .004); this.reset(); this.say(); return this.draw(); }
      if (k >= 1) { b.x = tx; b.y = ty; b.d = (td + 4) % 4; b.ad = b.d; this.t = 0; this.run++; bt.AU.sfx('step', .5);
        if (this.cell(b.x, b.y) === 'D') { this.run = -1; this.win(); }
        else if (this.run >= this.prog.length) { this.run = -1; bt.AU.sfx('uiErr'); this.info.setText(this.info.text + '\n\n程序跑完了，\n但还没到充电桩。'); } }
    }
    this.draw();
  }
  async win() { const bt = BT(), sc = this.sc; bt.AU.sfx('coin'); this.won = true; this.say(); this.info.setText(`第 ${this.lv + 1} 关 ✔  用了 ${this.prog.length} 条指令`).setColor('#8affc0');
    await new Promise(r => sc.time.delayedCall(1100, r)); if (!bt.alive(sc.tok)) return;
    if (this.lv < LV.length - 1) { this.lv++; this.prog = []; this.won = false; this.info.setColor('#dfe8ff'); this.reset(); }
    else { if (!sc.done.bot) { sc.done.bot = true; bt.addAch('turtle'); bt.coins(8); sc.advance(4); } this.onDone?.(); await bt.say(['|三台 TurtleBot 排着队回到了充电桩，绿灯一盏一盏亮起来。', 'me|晚安，小家伙们。']); } }
  draw() { const g = this.P.g; g.clear(); const m = this.L.m, cs = 128, ox = 210, oy = 220;
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m[0].length; x++) { const c = m[y][x]; g.fillStyle(c === '#' ? 0xe8a040 : 0x3a4258, 1); g.fillRect(ox + x * cs + 3, oy + y * cs + 3, cs - 6, cs - 6); if (c === '#') { g.fillStyle(0xc8802a, 1); g.fillRect(ox + x * cs + 3, oy + y * cs + cs - 30, cs - 6, 27); } if (c === 'D') { g.fillStyle(0x1a1a20, 1); g.fillRect(ox + x * cs + 30, oy + y * cs + 30, cs - 60, cs - 60); g.fillStyle(0x4affb0, 1); g.fillCircle(ox + x * cs + cs / 2, oy + y * cs + cs / 2, 10); } }
    g.lineStyle(5, 0xffd23a, 1); g.strokeRect(ox, oy, m[0].length * cs, m.length * cs);
    const b = this.bot, cx = ox + (b.ax + .5) * cs, cy = oy + (b.ay + .5) * cs, a = b.ad * Math.PI / 2; g.fillStyle(0x000000, .3); g.fillCircle(cx + 4, cy + 6, 44); g.fillStyle(0x2a2a30, 1); g.fillCircle(cx, cy, 44); g.lineStyle(3, 0x5a5a64, 1); g.strokeCircle(cx, cy, 44); g.fillStyle(0x6ad8ff, 1); g.fillCircle(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 9); g.fillStyle(0x4aff9a, 1); g.fillCircle(cx, cy, 6);
    // program strip
    const px = 210, py = 900; this.prog.forEach((c, i) => { const x = px + i * 58, act = i === this.run; g.fillStyle(act ? 0xffd47a : 0x22314e, 1); g.fillRoundedRect(x, py - 40, 50, 50, 8); g.fillStyle(act ? 0x3a2008 : 0xffffff, 1); const mx = x + 25, my = py - 15;
      if (c === 'F') g.fillTriangle(mx, my - 14, mx - 12, my + 10, mx + 12, my + 10); else if (c === 'L') { g.fillTriangle(mx - 14, my, mx + 4, my - 12, mx + 4, my + 12); g.fillRect(mx + 2, my - 4, 12, 8); } else { g.fillTriangle(mx + 14, my, mx - 4, my - 12, mx - 4, my + 12); g.fillRect(mx - 14, my - 4, 12, 8); } });
  }
  destroy() { this.P.destroy(); }
}

// ---------- 2-link arm: put the star on the Christmas tree ----------
class ArmGame implements Mini {
  sc: Lab; P: Panel; t1 = 1.2; t2 = -1.6; grip = false; star = { x: 1080, y: 812, held: false, placed: false }; onDone?: () => void; info!: Phaser.GameObjects.Text;
  base = { x: 820, y: 830 }; L1 = 360; L2 = 320; goal = { x: 1300, y: 432 };
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, '机械臂 · 把星星放到圣诞树顶', '←→ 肩关节 θ1 · ↑↓ 肘关节 θ2 · J / 空格 张开/合上夹爪 · E 离开'); this.info = this.P.text(200, 190, '', 24, '#b8c6e8'); }
  ee() { const b = this.base; const x1 = b.x + Math.cos(-this.t1) * this.L1, y1 = b.y + Math.sin(-this.t1) * this.L1; const a2 = -(this.t1 + this.t2); return { x1, y1, x: x1 + Math.cos(a2) * this.L2, y: y1 + Math.sin(a2) * this.L2 }; }
  update(dt: number) {
    const I = inp(this.sc), bt = BT(); if (this.star.placed) return this.draw();
    const s = 1.1 * dt; if (I.hl) this.t1 += s; if (I.hr) this.t1 -= s; if (I.hu) this.t2 += s; if (I.hd) this.t2 -= s; this.t1 = Phaser.Math.Clamp(this.t1, .05, 3.0); this.t2 = Phaser.Math.Clamp(this.t2, -2.7, 2.7);
    const e = this.ee(); if (e.y > 812) { this.t1 -= (e.y - 812) * .002; }
    if (I.grip) { this.grip = !this.grip; bt.AU.sfx(this.grip ? 'uiSelect' : 'uiClose');
      if (this.grip && !this.star.held && Math.hypot(e.x - this.star.x, e.y - this.star.y) < 46) this.star.held = true;
      if (!this.grip && this.star.held) { this.star.held = false; if (Math.hypot(e.x - this.goal.x, e.y - this.goal.y) < 50) { this.star.placed = true; this.star.x = this.goal.x; this.star.y = this.goal.y; this.win(); } else { this.star.y = 812; bt.AU.sfx('hit', .5); } } }
    if (this.star.held) { this.star.x = e.x; this.star.y = e.y; }
    if (I.exit) { this.onDone?.(); return; }
    this.info.setText(`θ1 = ${(this.t1 * 57.3).toFixed(0)}°   θ2 = ${(this.t2 * 57.3).toFixed(0)}°   →   末端 (x, y) = (${((e.x - this.base.x) / 300).toFixed(2)}, ${((this.base.y - e.y) / 300).toFixed(2)}) m      ` + (this.star.held ? '夹住了！送到树顶的圆圈里，再按 J 松开。' : '把夹爪移到星星上，按 J 夹住。'));
    this.draw();
  }
  async win() { const bt = BT(), sc = this.sc; bt.AU.sfx('perfect'); this.info.setText('★ 放上去了！').setColor('#ffe7b0'); await new Promise(r => sc.time.delayedCall(1300, r)); if (!bt.alive(sc.tok)) return;
    if (!sc.done.ik) { sc.done.ik = true; bt.addAch('ik'); bt.coins(8); sc.advance(4); } this.onDone?.(); await bt.say(['|星星稳稳地立在了树顶。', 'me|这就是所谓的……正运动学的胜利。', '|（其实你一直在凭手感调关节角。逆运动学的作业留到寒假吧。）']); }
  draw() { const g = this.P.g; g.clear(); const b = this.base, e = this.ee();
    g.fillStyle(0x1a2648, 1); g.fillRect(200, 830, 1520, 40); g.fillStyle(0x6a4a3a, 1); g.fillRect(960, 830, 260, 14);
    // tree
    const tx = 1300; g.fillStyle(0x5a3a2a, 1); g.fillRect(tx - 18, 760, 36, 70); for (let k = 0; k < 3; k++) { const w = 240 - k * 60, y = 770 - k * 96; g.fillStyle(0x2a7a4a, 1); g.fillTriangle(tx - w / 2, y, tx + w / 2, y, tx, y - 140); g.fillStyle(0xeef3ff, .9); g.fillTriangle(tx - w * .2, y - 96, tx + w * .2, y - 96, tx, y - 140); }
    for (let k = 0; k < 14; k++) { g.fillStyle([0xff5a5a, 0xffd86a, 0x6ad0ff, 0xffffff][k % 4], 1); g.fillCircle(tx - 80 + (k * 53) % 160, 750 - (k * 37) % 230, 7); }
    if (!this.star.placed) { g.lineStyle(3, 0xffd47a, .7); g.strokeCircle(this.goal.x, this.goal.y, 50); }
    // arm
    g.fillStyle(0x2a3a5a, 1); g.fillRect(b.x - 70, b.y - 20, 140, 40); g.lineStyle(34, 0x9ab0c8, 1); g.lineBetween(b.x, b.y, e.x1, e.y1); g.lineStyle(26, 0xf0a050, 1); g.lineBetween(e.x1, e.y1, e.x, e.y);
    g.fillStyle(0x2a3a5a, 1); g.fillCircle(b.x, b.y, 28); g.fillCircle(e.x1, e.y1, 22); const a = -(this.t1 + this.t2), o = this.grip ? 10 : 24; for (const s of [-1, 1]) { const nx = Math.cos(a + Math.PI / 2) * s * o, ny = Math.sin(a + Math.PI / 2) * s * o; g.lineStyle(8, 0x3a3a44, 1); g.lineBetween(e.x + nx, e.y + ny, e.x + nx + Math.cos(a) * 30, e.y + ny + Math.sin(a) * 30); }
    // star
    const sx = this.star.x, sy = this.star.y; g.fillStyle(0xffd86a, 1); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 34, an = -Math.PI / 2 + i * Math.PI / 5; i ? g.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r) : g.moveTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); } g.closePath(); g.fillPath();
    if (this.star.placed) { g.fillStyle(0xfff0b0, .25); g.fillCircle(sx, sy, 70); }
  }
  destroy() { this.P.destroy(); }
}
