// PROLOGUE — 实验室的最后一夜 · Last Night in the Robotics Lab (MECD), Christmas Eve 23:05.
// A small top-down room rendered in 3D (assets/cg/labBg + labFront, tools/cg.html) with robotics mini-games:
// PID tuning (required), TurtleBot route programming, a 2-link arm pick-and-place, a whiteboard quiz.
import Phaser from 'phaser';
import { texTexture } from '../math';
import { makeTownTextures, autoWalk } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
// projected from the 3D scene (tools/labrun.py → labmarks.json)
const MK: Record<string, [number, number]> = { pid: [480, 838], arm: [266, 449], bot: [1241, 770], board: [768, 361], door: [1728, 332], coffee: [1787, 799], tree: [1521, 439], dog: [842, 770], window: [1440, 342], spawn: [620, 692] };
const SOLID = [[1093, 517, 59, 39], [7, 273, 1906, 61], [74, 371, 162, 414], [273, 300, 266, 83], [938, 300, 266, 83], [369, 756, 222, 68], [1817, 424, 103, 419], [1462, 322, 133, 88], [687, 846, 369, 63], [812, 707, 59, 34]].map(([x, y, w, h]) => ({ x, y, w, h }));
const LAB_TL = { jump: '运行', shoot: null, dash: '删除', act: '互动', throw: null, finisher: null, tactic: null, swap: null, swappos: null };
const FONT = '"Fredoka","Kuaile",sans-serif', STORY = '"Wenkai",serif';

type Mini = { update(dt: number): void; destroy(): void };

export class Lab extends Phaser.Scene {
  constructor() { super('Lab'); }
  tok = 0; busy = true; mini: Mini | null = null; keys: any; prevHeld: Record<string, boolean> = {};
  p: any = { x: 620, y: 692, fx: 1, fy: 0 }; npcs: any[] = []; obj!: Phaser.GameObjects.Text; prompt!: Phaser.GameObjects.Text; clock!: Phaser.GameObjects.Text;
  done: Record<string, boolean> = {}; minute = 5; leaving = false; quizBest = 0;

  preload() { const K = (window as any).K_CG || {}; for (const k of ['labBg', 'labFront']) if (K[k] && !this.textures.exists(k)) this.load.image(k, K[k]); }
  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels(LAB_TL); this.legend(); this.tok = bt.tok(); makeTownTextures(this);
    this.add.image(0, 0, 'labBg').setOrigin(0).setDisplaySize(W, H).setDepth(-10);
    if (this.textures.exists('labFront')) this.add.image(684, 718, 'labFront').setOrigin(0).setDepth(912);
    // soft warm vignette + snow glow from the windows
    const v = this.add.graphics().setDepth(5000); v.fillStyle(0x0a0820, .18); v.fillRect(0, 0, W, 90); v.fillRect(0, H - 40, W, 40);
    const g = (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe');
    this.p = { x: MK.spawn[0], y: MK.spawn[1], fx: 1, fy: 0, spr: this.add.image(MK.spawn[0], MK.spawn[1], g).setOrigin(.5, .92).setScale(1.25) };
    const N = (key: string, x: number, y: number, name: string, lines: () => string[], flip = false) => { const spr = this.add.image(x, y, key).setOrigin(.5, .92).setDepth(y).setScale(1.2).setFlipX(flip); this.tweens.add({ targets: spr, scaleY: 1.23, duration: 900 + Math.random() * 300, yoyo: true, repeat: -1 }); this.npcs.push({ x, y, name, lines, spr, n: 0 }); };
    N('nMate1', 560, 470, '实验课坐你旁边的同学', () => this.done.pid
      ? ['|同学：调好了？给我看看曲线——', '|同学：……超调这么小？你偷偷加了前馈吧。', '|同学：我的 Gazebo 刚刚又崩了。今晚就到这里吧，圣诞快乐！']
      : ['|同学：colcon build，第七次了。', '|同学：每次都是同一个包挂掉，我怀疑它在针对我。', '|同学：对了，你的机械臂还在抖？积分项记得限幅，不然会饱和。']);
    N('nMate2', 1640, 880, '收拾背包的同学', () => ['|同学：我先撤了，明天一早的飞机回家。', '|同学：白板上大家都留了话，你也去写一句吧。', '|同学：Semester 2 见！别熬太晚。'], true);
    N('nTA', 1000, 470, '助教', () => this.done.pid
      ? ['|助教：曲线我看到了，很干净。', '|助教：比我当年交的那份好看多了。……这句不许说出去。', '|助教：走之前记得把机械臂回零位。']
      : ['|助教：还没走？', '|助教：手调 PID 有顺序：先 P，再 D，最后 I。', '|助教：每次只动一个旋钮，看曲线怎么变。乱拧三个一起动，一晚上也调不出来。']);
    N('nTech', 1560, 520, '实验室管理员', () => ['|管理员：十一点半我就锁门了哦。', '|管理员：Oxford Road 的末班车是 23:48，从这儿走过去要十分钟。', '|管理员：别让我把你锁在里面过圣诞。'], true);
    const st = { fontFamily: FONT, fontSize: '30px', color: '#2a2a5a', backgroundColor: '#ffffffd8', padding: { x: 16, y: 10 } };
    this.obj = this.add.text(40, 40, '', st).setDepth(9000).setVisible(false);
    this.clock = this.add.text(36, 150, '', { ...st, color: '#ffffff', backgroundColor: '#22314ed8' }).setOrigin(0, 0).setDepth(9000);
    this.prompt = this.add.text(960, 1000, '', { ...st, color: '#ffffff', backgroundColor: '#2a2a5ad8' }).setOrigin(.5).setDepth(9000).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,J,K,SPACE,ENTER,ESC,BACKSPACE,X,SHIFT,F,C,TAB,R', false);
    bt.AU.play('lab', 1.2); bt.AU.wind(.02); this.tick(); this.intro();
  }
  tick() { const m = this.minute; this.clock.setText(`23:${String(m).padStart(2, '0')}`); }
  async intro() {
    const bt = BT(), tok = this.tok;
    { const saved = (bt.sub && bt.sub.get('labDone')) || {}; this.done = new Proxy({ ...saved }, { set: (o: any, k: any, v: any) => { o[k] = v; const b = BT(); if (b.sub) b.sub.set('labDone', { ...o }); return true; } });
      if (Object.keys(saved).length) { await bt.fade(0, .8); if (!bt.alive(tok)) return; await bt.say(['|你回到实验室，上次做到的都还在。']); if (!bt.alive(tok)) return; this.busy = false; this.setObj(this.done.pid ? '23:48 的末班车！去门口（有时间的话可以四处看看）' : '去周三实验课常坐的那张桌子，把 PID 调好'); return; } }
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('PROLOGUE', '实验室的最后一夜', 'Last Night in the Lab', 2.8); if (!bt.alive(tok)) return;
    { const who = bt.who ? bt.who() : { robo: true, label: 'Robotics 硕士' }; await bt.say(who.robo ? ['|平安夜，晚上十一点零五分。曼彻斯特大学，工程楼的机器人实验室。', '|你是曼大 ' + who.label + ' 的学生。', '|窗外的雪越下越大。你借了实验室的机械臂，想在放假前亲手把 Week 9 讲的 PID 调一遍。', 'me|……再试最后一次就走。', '|这句话你三个小时前就说过了。'] : ['|平安夜，晚上十一点零五分。曼彻斯特大学，工程楼的机器人实验室。', '|你是曼大 ' + who.label + ' 的学生——不是这个实验室的人。', '|你的 Robotics 朋友今晚的飞机回家，走之前塞给你一张门禁卡：「帮我把最后一个 PID 实验跑完，拜托拜托，回来请你吃饭！」', '|于是，你在一间全是机器人的实验室里，对着一台机械臂发呆。', 'me|……再试最后一次就走。', '|这句话你三个小时前就说过了。']); } if (!bt.alive(tok)) return;
    this.busy = false; this.setObj('去周三实验课常坐的那张桌子，把 PID 调好');
  }
  setObj(t: string) { this.obj.setText('◆ ' + t).setVisible(!!t); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  jd(k: string) { return Phaser.Input.Keyboard.JustDown(this.keys[k]); }

  // H: a hint for exactly where you are now (the mini-game you are in, or what is left to do)
  hintNow(): string | null {
    const m: any = this.mini;
    if (m instanceof PidGame) return m.hint();
    if (m instanceof BotGame) { const SOL = [['FFFFFF', ''], ['FFLFFRFFRFFLF', ''], ['PPPPF', 'FLFR'], ['PRFRRPLF', 'FRFF']][m.lv] || ['', ''];
      const nm = (q: string) => [...q].map(c => ({ F: '↑', L: '←', R: '→', P: 'F（调用 P）' } as any)[c]).join(' ');
      return '这一关的一种三星解法：' + (SOL[1] ? '先按 C 切到 P 那一行，输入 ' + nm(SOL[1]) + '；再切回主程序输入 ' + nm(SOL[0]) : '输入 ' + nm(SOL[0])) + '，然后按 J 运行。（按 R 可以清空当前这一行）'; }
    if (m instanceof ArmGame) return m.ik ? '用方向键把夹爪移到发光的东西上面按 J 夹住，再移到树上的发光圈里按 J 放下。绕开树枝：先往上抬，再横着过去。' : '先按 C 打开 IK（逆运动学）：之后方向键直接移动夹爪，不用一个个转关节。再把夹爪移到发光的东西上按 J。';
    if (!this.done.pid) return '去左边那张有显示器的桌子按 E，把 PID 调好——这是离开实验室的唯一条件。';
    return '已经可以走了：去右上角的门口按 E 出发。';
  }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05);
    if (bt.paused()) return;
    if (this.mini) { this.mini.update(dt); return; }
    const busy = this.busy || bt.UI.active();
    if (!busy) this.move(dt);
    this.p.spr.setPosition(this.p.x, this.p.y).setDepth(this.p.y).setFlipX(this.p.fx < 0);
    autoWalk(this.p, this.p.spr, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'), this.time.now / 1000);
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
    const spots: [string, string][] = [['pid', this.done.pid ? '周三实验课的桌子' : '周三实验课的桌子 · 调 PID'], ['bot', 'TurtleBot 场地 · 圣诞快递'], ['board', '白板'], ['dog', '戴圣诞帽的机器狗'], ['coffee', '咖啡机'], ['tree', '圣诞树'], ['window', '窗外'], ['door', this.done.pid ? '出门 · 去赶末班车' : '门口']];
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
      case 'tree': await bt.say(['|有人从市集买回来的小圣诞树。树顶还空着，没有星星。', '|……等今晚结束了，再来给它找一颗星星吧。']); break;
      case 'window': await bt.say(['|窗外，Oxford Road 上的路灯被雪包成了一团团暖黄色。', '|今年是第一次在这里过圣诞。九月来的时候，你连去实验室的路都会走错。', '|我们专业没有固定工位，可每周三的实验课，你总坐在这张桌子前。现在闭着眼都能找到它。']); break;
      case 'door': if (!this.done.pid) { await bt.say(['me|……不行，参数还没调好。', '|你回头看了一眼桌上还在抖的机械臂。']); } else { await this.leave(); return; } break;
    }
    if (!ok()) return; this.busy = false;
  }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>E</b> 互动'); }
  runMini(m: Mini & { result?: Promise<any> }) { const bt = BT(); const help = (m as any).P?.texts?.[1]?.text; if (help && bt.keyLegend) bt.keyLegend(help.replace(/(^|[ ·/])([A-Z]|←→|↑↓|空格|Space|Backspace|回车|Enter)(?=[ /·])/g, '$1<b>$2</b>')); return new Promise<void>(res => { this.mini = m; (m as any).onDone = () => { m.destroy(); this.mini = null; this.legend(); res(); }; }); }
  advance(min: number) { this.minute = Math.min(29, this.minute + min); this.tick(); }
  async board() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    await bt.say(['|白板上写满了公式，角落里贴着几张便利贴。', '|黄色便利贴：「Gazebo 今天崩了七次。我回家了。—— 周三 3 号桌」', '|粉色便利贴：「谁拿了我的六角扳手，请放回工具箱。真的。」', '|蓝色便利贴：「Semester 2 见！Merry Christmas!」', '|绿色便利贴：「ROS 2 Jazzy 装好了吗？装好了。colcon build 过了吗？……」', '|白板右下角是老师的字：「祝大家圣诞快乐。记住：先仿真，再上真机；先按急停，再找原因。」', '|下面还有一行小字：「deadline 不会因为下雪延期 :)」']); if (!ok()) return;
    const c = await bt.choose(['在白板上留一句话', '做一下角落里的「机器人小测验」', '走开']); if (!ok()) return;
    if (c === 0) { const w = await bt.choose(['「第一个圣诞，在曼城，在实验室。」', '「致所有一起熬夜装环境、debug 的人：辛苦了。」', '「谢谢老师们，这学期学到好多。」']); if (!ok()) return; await bt.say(['|你在空白的角落写下这句话，画了一个小小的机械臂。', '|它看起来有点像一只长颈鹿。']); (bt.G.cho = bt.G.cho || {}).labNote = w; bt.save(); }
    else if (c === 1) await this.quiz();
  }
  async quiz() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    // questions follow the semester-1 units (Robotic Systems, Software for Robotics, Cognitive Robotics & CV); 6 of 10 per try
    const ALL: [string, string[], number, string][] = [
      ['【Robotic Systems · PID】D（微分）项主要的作用是？', ['增加阻尼，减小超调', '消除稳态误差', '让系统跑得更快'], 0, 'D 看的是误差变化的趋势，相当于给系统加阻尼。'],
      ['【Robotic Systems · 运动学】已知末端要到的位置，反过来求各关节角，叫？', ['逆运动学', '正运动学', '动力学'], 0, '逆运动学（IK）。正运动学是反过来：知道关节角，求末端位置。'],
      ['【Robotic Systems · 状态估计】把运动模型的预测和传感器测量融合起来，最经典的方法是？', ['傅里叶变换', '卡尔曼滤波', '梯度下降'], 1, '卡尔曼滤波：先预测，再用测量修正，按两边的不确定度加权。'],
      ['【Robotic Systems · 路径规划】A* 比 Dijkstra 多用了什么？', ['更多的内存', '随机采样', '启发函数（估计到终点的代价）'], 2, '有了启发函数，A* 会优先往终点方向搜，通常快很多。'],
      ['【Software for Robotics】ROS 2 里，节点之间最常用的通信方式是？', ['共享一个全局变量', '发邮件', '话题（Topic）的发布与订阅'], 2, 'publisher 发、subscriber 收，中间是 DDS。'],
      ['【Software for Robotics】要执行很久、能中途汇报进度、还能取消的任务，ROS 2 用？', ['Action', 'Topic', 'Parameter'], 0, 'Action = goal + feedback + result，还能 cancel。导航到某个点就是典型的 Action。'],
      ['【Software for Robotics】ROS 2 里负责维护各个坐标系之间关系的是？', ['rosbag', 'tf2', 'colcon'], 1, 'tf2 管坐标变换树：base_link、odom、map……RViz 里那一堆坐标轴就是它。'],
      ['【Cognitive Robotics & CV】SIFT 特征最大的优点是？', ['计算特别快', '对尺度和旋转不变', '只需要彩色图像'], 1, '尺度和旋转都变了也能匹配上，所以特别适合物体识别。'],
      ['【Cognitive Robotics & CV】双目相机估计深度，靠的是左右两张图之间的？', ['视差', '亮度差', '色差'], 0, '视差越大，物体越近：Z = f·B / d。'],
      ['【实验室安全】机械臂突然出现危险动作，第一件事是？', ['先截图发群里', '按急停', '再调一次参数看看'], 1, '永远先按急停。白板上老师都写了。'],
    ];
    const Q = ALL.slice().sort(() => Math.random() - .5).slice(0, 6);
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
    const extra = ['bot', 'quiz'].filter(k => k === 'quiz' ? this.quizBest > 0 : this.done[k]).length;
    await bt.say(['|你把机械臂回到零位，关掉显示器，按下了实验室的总电源。', ...(extra >= 2 ? ['|今晚做的事比 coursework 多得多。不过，挺开心的。'] : []), `|管理员在门口晃了晃钥匙：「23:${String(this.minute).padStart(2, '0')} 了，快跑。」`, 'me|谢谢！圣诞快乐！']); if (!ok()) return;
    bt.G.arrive = 23 * 60 + this.minute + 12; bt.save && bt.save(); // the walk through the snow takes about twelve minutes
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
// ===== PID claw machine: the claw rides a rail under PID control and drops when the timer runs out — tune it to land on the prize =====
// x'' = u − b·x' + F,  u = Kp·e + Ki·∫e − Kd·x'. Round 1: P only. Round 2: drops early, needs D. Round 3: a draught pushes back, needs I.
const CLAW_KP = [1, 2, 4, 8, 16, 32], CLAW_KD = [0, 1, 2, 4, 6, 8], CLAW_KI = [0, 1, 2, 4, 8, 16];
const CLAW_R = [
  { b: 4, F: 0, T: 2.5, un: 1, prize: '小雪人玩偶', col: 0xf4f8ff, t: '第 1 关 · 只有 P', ask: '爪子自己滑向礼物，2.5 秒后落下；冲过头超过 10% 会撞到旁边的娃娃。别乱试——先看下面的读数：阻尼比 ζ 在 0.6～1 之间、到位时间比落爪早，就一定抓得到。' },
  { b: 1, F: 0, T: 1.2, un: 2, prize: '红色礼物盒', col: 0xe84a5a, t: '第 2 关 · 加上 D（只给 1.2 秒）', ask: '只给 1.2 秒。要快，固有频率 ωn = √Kp 就得大；可 Kp 一大 ζ 就变小、会晃——D 会把 ζ 拉回来：ζ = (b + Kd) / (2√Kp)。' },
  { b: 1, F: -3, T: 3, un: 3, prize: '白羊座毛绒公仔', col: 0xffd890, t: '第 3 关 · 加上 I（有风）', ask: '窗缝漏风，一直把爪子往回吹。只用 P 和 D，爪子会停在差一点的地方：误差 ≈ 风力 / Kp。I 把这点误差一直累加，直到把它顶回零。' },
];
class PidGame implements Mini {
  sc: Lab; P: Panel; step = 0; onDone?: () => void; lv = [0, 0, 0]; lock = false; sel = 0; tokens = 5; miss = 0; total = 0; ftok = 0; fimg: Phaser.GameObjects.GameObject[] = [];
  anim = -1; path: { x: number; v: number }[] = []; res: any = null; phase: 'idle' | 'move' | 'drop' | 'lift' = 'idle'; pt = 0; caught = false; won: number[] = []; last: number[] = []; arm = 0;
  title!: Phaser.GameObjects.Text; ask!: Phaser.GameObjects.Text; tip!: Phaser.GameObjects.Text; info!: Phaser.GameObjects.Text; names: Phaser.GameObjects.Text[] = []; read: Phaser.GameObjects.Text[] = []; vals: Phaser.GameObjects.Text[] = []; ann: Phaser.GameObjects.Text[] = [];
  constructor(sc: Lab) {
    this.sc = sc; this.P = new Panel(sc, '周三实验课 · PID 娃娃机（Robotic Systems · Week 9）', '↑↓ 选旋钮 · ←→ 调档位 · J / 空格 投币开始 · E 离开'); const P = this.P;
    this.title = P.text(200, 186, '', 28, '#ffe7b0');
    this.ask = P.text(1180, 186, '', 22, '#dfe8ff', { lineSpacing: 8, wordWrap: { width: 550 } });
    ['Kp  比例', 'Kd  微分', 'Ki  积分'].forEach((n, i) => { this.names.push(P.text(1180, 400 + i * 54, n, 24, '#dfe8ff')); this.vals.push(P.text(1720, 400 + i * 54, '', 24, '#ffffff').setOrigin(1, 0)); });
    this.info = P.text(1180, 572, '', 22, '#ffe7b0'); this.tip = P.text(200, 886, '', 22, '#ffd0b0', { wordWrap: { width: 900 } });
    for (let i = 0; i < 3; i++) this.read.push(P.text(1180, 612 + i * 32, '', 21, '#dfe8ff'));
    for (let i = 0; i < 3; i++) this.ann.push(P.text(0, 0, '', 18, '#ffffff').setVisible(false));
    // progress inside the claw machine survives leaving the panel (its own key, so saves from the older PID puzzles don't skip rounds)
    { const c0 = Math.min(2, (BT().sub && BT().sub.get('clawStep')) | 0); this.setStep(c0); if (c0 > 0) { this.won = [0, 1].slice(0, c0); BT().bark('接着上次的进度：从第 ' + (c0 + 1) + ' 关开始（前面的已经抓到了）。'); } }
  }
  get R() { return CLAW_R[this.step]; }
  K() { return [CLAW_KP[this.lv[0]], CLAW_KI[this.lv[2]], CLAW_KD[this.lv[1]]]; }
  async formulas(lines: string[], y0: number) { const tok = ++this.ftok; this.fimg.forEach(o => o.destroy()); this.fimg = []; let y = y0;
    for (const L of lines) { const key = await texTexture(this.sc, L, '#bfe4ff', 28); if (tok !== this.ftok || !this.sc.sys.isActive()) return; if (!key) continue; const o = this.sc.add.image(1180, y, key).setOrigin(0, 0).setScale(.5).setDepth(9403); if (o.displayWidth > 550) o.setScale(.5 * 550 / o.displayWidth); y += o.displayHeight + 10; this.fimg.push(o); } }
  setStep(s: number) { this.step = s; const bt = BT(); if (bt.sub) bt.sub.set('clawStep', s); this.tokens = 5; this.sel = 0; this.phase = 'idle'; this.lock = false; this.path = []; this.res = null; this.tip.setText(''); this.last = [];
    if (s < 1) this.lv[1] = 0; if (s < 2) this.lv[2] = 0;
    this.title.setText(this.R.t + ' · 目标：' + this.R.prize); this.ask.setText(this.R.ask);
    this.formulas([['u = K_p\\,e', 'u = K_p\\,e - K_d\\,\\dot x', 'u = K_p\\,e + K_i\\!\\int e\\,dt - K_d\\,\\dot x'][s], 'e = x_{\\text{prize}} - x'], 290); }
  sim(K: number[], T = this.R.T, dt = .002) { const [Kp, Ki, Kd] = K, { b, F } = this.R; let x = 0, v = 0, I = 0; const out: { x: number; v: number }[] = []; for (let i = 0; i <= T / dt; i++) { const e = 1 - x; I += e * dt; const u = Phaser.Math.Clamp(Kp * e + Ki * I - Kd * v, -80, 80); v += (u - b * v + F) * dt; x += v * dt; if (i % 5 === 0) out.push({ x, v }); } return out; }
  ok(r: { x: number; v: number }, path?: { x: number }[]) { return Math.abs(r.x - 1) < .06 && Math.abs(r.v) < .35 && (!path || Math.max(...path.map(p => p.x)) <= 1.1); }
  // what a control engineer would read off the gains before spending a coin
  theory() { const [Kp, Ki, Kd] = this.K(), { b, F, T } = this.R, wn = Math.sqrt(Kp), z = (b + Kd) / (2 * wn);
    const os = z < 1 ? Math.exp(-z * Math.PI / Math.sqrt(1 - z * z)) * 100 : 0, rate = z < 1 ? z * wn : wn * (z - Math.sqrt(z * z - 1)), ts = 3.5 / rate, ess = F ? Math.abs(F) / Kp * 100 : 0;
    return { wn, z, os, ts, T, ess, Ki }; }
  hint() { const keep = this.lv.slice(); let best: number[] | null = null, bd = 99;
    for (let a = 0; a < 6; a++) for (let d = 0; d < (this.step >= 1 ? 6 : 1); d++) for (let i = 0; i < (this.step >= 2 ? 6 : 1); i++) { this.lv = [a, d, i]; const p = this.sim(this.K()); if (this.ok(p[p.length - 1], p)) { const dist = Math.abs(a - keep[0]) + Math.abs(d - keep[1]) + Math.abs(i - keep[2]); if (dist < bd) { bd = dist; best = [a, d, i]; } } }
    this.lv = keep; if (!best) return '先把 Kp 放到中间档。'; const N = ['Kp', 'Kd', 'Ki'], V = [CLAW_KP, CLAW_KD, CLAW_KI]; const ch = [0, 1, 2].filter(j => best![j] !== keep[j]);
    if (!ch.length) return '现在这组就能抓到，按 J 投币！'; return ch.map(j => '把 ' + N[j] + ' 调到 ' + V[j][best![j]]).join('，') + '，然后按 J。'; }
  go() { if (this.phase !== 'idle' || this.lock) return; const bt = BT(); this.total++; this.tokens--; this.path = this.sim(this.K()); this.res = this.path[this.path.length - 1]; this.caught = this.ok(this.res, this.path); this.phase = 'move'; this.pt = 0; this.tip.setText(''); bt.AU.sfx('uiSelect'); }
  judge() { const bt = BT(), r = this.res, mx = Math.max(...this.path.map(p => p.x)); this.last = this.path.map(p => p.x);
    if (this.caught) { bt.AU.sfx('perfect'); this.won.push(this.step); this.phase = 'idle'; this.lock = true; this.tip.setText(['✔ 抓到了！P 一个人就够把它推过去——前提是不太猛。', '✔ 抓到了！Kp 大、跑得快，D 像刹车一样把晃动压住。', '✔ 抓到了！风一直在吹，是 I 把那点误差攒起来，顶了回去。'][this.step]);
      this.sc.time.delayedCall(2200, () => { if (this.step < 2) this.setStep(this.step + 1); else this.finish(); }); return; }
    this.miss++; bt.AU.sfx('uiErr');
    let why = Math.abs(r.v) >= .35 || mx > 1.1 ? '爪子还在晃就落下去了——冲过头了。' + (this.step === 0 ? 'Kp 小一点。' : 'Kp 小一点，或者 Kd 大一点。') : r.x < .94 ? (this.R.F < 0 && this.lv[2] === 0 ? '被风顶住了，停在差一点的地方——这正是 I 的活，调大 Ki。' : this.R.F < 0 ? '还是被风顶住了一点——Ki 再大一档。' : '太慢了，落爪的时候还没到——Kp 大一点。') : '停在礼物旁边了——再微调一档。';
    if (this.tokens <= 0) { this.tokens = 5; why += '（Dream 又往机子里塞了 5 个币。）'; }
    this.tip.setText(why); this.phase = 'idle'; }
  async finish() { const bt = BT(), sc = this.sc; sc.done.pid = true; sc.advance(14); bt.addAch('pid'); const stars = this.miss <= 1 ? 3 : this.miss <= 4 ? 2 : 1; bt.coins(5 + stars * 5);
    bt.UI.toast('PID 娃娃机通关', '★'.repeat(stars) + '☆'.repeat(3 - stars) + ' · 投了 ' + this.total + ' 个币');
    await new Promise(res => sc.time.delayedCall(800, res)); this.onDone?.();
    await bt.say(['|爪子稳稳停在公仔正上方，一抓就中。', '|先用 P 把它推过去，用 D 压住晃动，最后用 I 顶住那股风。', 'yao|三个娃娃都归你了？……这个白羊座的给我。', 'me|……好。走了。']);
    if (!bt.alive(sc.tok)) return; sc.setObj('23:48 的末班车！去门口（还有时间的话，可以再逛逛）'); }
  update(dt: number) {
    const sc = this.sc, I = inp(sc), bt = BT();
    if (this.phase === 'idle') { const un = this.R.un; if (I.up) { this.sel = (this.sel + un - 1) % un; bt.AU.sfx('uiHover'); } if (I.down) { this.sel = (this.sel + 1) % un; bt.AU.sfx('uiHover'); }
      if (I.left) { this.lv[this.sel] = Math.max(0, this.lv[this.sel] - 1); bt.AU.sfx('uiHover', .4); } if (I.right) { this.lv[this.sel] = Math.min(5, this.lv[this.sel] + 1); bt.AU.sfx('uiHover', .4); }
      if (I.run) this.go(); if (I.exit) { this.onDone?.(); return; } }
    else { this.pt += dt; if (this.phase === 'move' && this.pt >= this.R.T) { this.phase = 'drop'; this.pt = 0; bt.AU.sfx('dash', .5); } else if (this.phase === 'drop' && this.pt >= .7) { this.phase = 'lift'; this.pt = 0; bt.AU.sfx(this.caught ? 'pickup' : 'miss', .6); } else if (this.phase === 'lift' && this.pt >= .8) { this.judge(); } }
    this.draw();
  }
  draw() { const g = this.P.g; g.clear(); this.ann.forEach(a => a.setVisible(false)); const t = this.sc.time.now / 1000;
    // the cabinet
    const L = 220, Rr = 1120, top = 240, bot = 840, x0 = 320, xT = 900, X = (x: number) => Phaser.Math.Clamp(x0 + x * (xT - x0), L + 30, Rr - 30);
    g.fillStyle(0xd84a6a, 1).fillRoundedRect(L - 20, top - 20, Rr - L + 40, bot - top + 40, 24); g.fillStyle(0x0a1430, 1).fillRect(L, top, Rr - L, bot - top); g.fillStyle(0x1a2a5a, .5).fillRect(L, top, 60, bot - top);
    for (let i = 0; i < 12; i++) g.fillStyle([0xffd23a, 0x8affc0, 0xff8ad8][i % 3], .5 + .5 * Math.sin(t * 4 + i)).fillCircle(L + 20 + i * 76, top - 10, 6);
    g.fillStyle(0x8a9ab8, 1).fillRect(L, top + 40, Rr - L, 10);
    // prize pile, the target prize glowing
    for (let i = 0; i < 9; i++) { const px = L + 60 + i * 100, py = bot - 40 - (i % 2) * 20; g.fillStyle([0x6ad86a, 0x4ac0ff, 0xc87aff, 0xffd23a][i % 4], .7).fillCircle(px, py, 34); }
    const prizeY = bot - 90, held = this.phase === 'lift' && this.caught; if (!held && !this.won.includes(this.step)) { g.fillStyle(0xffe7b0, .25 + .15 * Math.sin(t * 5)).fillCircle(xT, prizeY, 70); this.prize(g, xT, prizeY, this.step); }
    g.lineStyle(2, 0xffe7b0, .5); for (let y = top + 60; y < prizeY - 60; y += 22) g.lineBetween(xT, y, xT, y + 10);
    // the claw
    let cx = x0, cy = top + 90; if (this.phase === 'move') { const i = Math.min(this.path.length - 1, Math.floor(this.pt / this.R.T * (this.path.length - 1))); cx = X(this.path[i].x); }
    else if (this.phase !== 'idle') { cx = X(this.res.x); const k = this.phase === 'drop' ? Math.min(1, this.pt / .6) : 1 - Math.min(1, this.pt / .7); cy = top + 90 + k * (prizeY - 40 - top - 90); }
    g.fillStyle(0xbfc8e0, 1).fillRect(cx - 40, top + 30, 80, 30); g.lineStyle(4, 0xdfe8ff, 1).lineBetween(cx, top + 60, cx, cy); const open = this.phase === 'drop' && this.pt < .6 ? 1 : .35;
    g.lineStyle(8, 0xdfe8ff, 1).lineBetween(cx, cy, cx - 34 * open - 10, cy + 40).lineBetween(cx, cy, cx + 34 * open + 10, cy + 40).lineBetween(cx - 34 * open - 10, cy + 40, cx - 20 * open - 4, cy + 56).lineBetween(cx + 34 * open + 10, cy + 40, cx + 20 * open + 4, cy + 56);
    if (held) this.prize(g, cx, cy + 70, this.step);
    // timer bar
    const tl = this.phase === 'move' ? 1 - this.pt / this.R.T : this.phase === 'idle' ? 1 : 0; g.fillStyle(0x1a2648, 1).fillRoundedRect(L, bot + 26, Rr - L, 10, 5); g.fillStyle(tl < .3 ? 0xff6a6a : 0x8affc0, 1).fillRoundedRect(L, bot + 26, (Rr - L) * tl, 10, 5);
    this.ann[0].setPosition(L + 70, top + 60).setText('落爪倒计时 ' + (this.phase === 'move' ? Math.max(0, this.R.T - this.pt).toFixed(1) : this.R.T.toFixed(1)) + ' s').setColor('#bfe4ff').setVisible(true);
    if (this.R.F < 0) { for (let i = 0; i < 5; i++) { const y = top + 120 + i * 90, x = Rr - 40 - ((t * 300 + i * 120) % 500); g.lineStyle(3, 0xbfe4ff, .5).lineBetween(x, y, x - 60, y); } this.ann[1].setPosition(Rr - 140, top + 70).setText('← 风').setColor('#bfe4ff').setVisible(true); }
    // knobs
    const V = [CLAW_KP, CLAW_KD, CLAW_KI];
    for (let i = 0; i < 3; i++) { const y = 432 + i * 54, un = i < this.R.un, on = i === this.sel && this.phase === 'idle'; for (let j = 0; j < 6; j++) { g.fillStyle(!un ? 0x1a2240 : j <= this.lv[i] ? (on ? 0xffd47a : 0x6a8ad8) : 0x1a2648, 1).fillRoundedRect(1180 + j * 70, y, 60, 14, 7); }
      this.names[i].setColor(un ? (on ? '#ffd47a' : '#dfe8ff') : '#4a5a8a'); this.vals[i].setText(un ? String(V[i][this.lv[i]]) : '下一关解锁').setColor(un ? (on ? '#ffd47a' : '#ffffff') : '#4a5a8a').setFontSize(un ? 24 : 18); }
    this.info.setText('剩余游戏币 ' + '●'.repeat(this.tokens) + '○'.repeat(5 - this.tokens) + '    已抓到 ' + this.won.length + ' / 3');
    // little response plot of the last try
    const gx = 1180, gy = 716, gw = 550, gh = 150; g.fillStyle(0x08102a, 1).fillRect(gx, gy, gw, gh); const Y = (v: number) => gy + gh - 12 - v * (gh - 60); g.fillStyle(0x8affc0, .12).fillRect(gx, Y(1.06), gw, Y(.94) - Y(1.06)); g.lineStyle(2, 0xff6a6a, .5).lineBetween(gx, Y(1.1), gx + gw, Y(1.1)); g.lineStyle(2, 0x8affc0, .8); for (let x = gx; x < gx + gw; x += 14) g.lineBetween(x, Y(1), x + 7, Y(1));
    const curve = this.phase === 'move' ? this.path.slice(0, Math.floor(this.pt / this.R.T * this.path.length)).map(p => p.x) : this.last;
    if (curve.length > 1) { g.lineStyle(3, 0xffd86a, 1); g.beginPath(); const n = this.path.length || curve.length; curve.forEach((v, i) => { const x = gx + i / (n - 1) * gw, y = Phaser.Math.Clamp(Y(v), gy, gy + gh); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.strokePath(); }
    this.ann[2].setPosition(gx + 8, gy + 6).setText('上一次：位置随时间 · 绿带 = 能抓到 · 红线 = 撞到旁边').setColor('#9fb0d8').setVisible(true);
    // live readouts: change a knob and the numbers move before you spend a coin
    { const th = this.theory(), good = (b: boolean) => b ? '#9affb0' : '#ff9a8a', zOk = th.z >= .6 && th.z <= 1.05, tOk = th.ts < th.T;
      this.read[0].setText('阻尼比 ζ = ' + th.z.toFixed(2) + (th.z < .6 ? '  → 会冲过头、来回晃（超调约 ' + Math.round(th.os) + '%）' : th.z > 1.05 ? '  → 太“黏”，慢吞吞' : '  → 又快又稳 ✓')).setColor(good(zOk));
      this.read[1].setText('到位时间 ≈ ' + (th.ts > 20 ? '很久' : th.ts.toFixed(1) + ' s') + '  /  落爪 ' + th.T.toFixed(1) + ' s' + (tOk ? '  ✓' : '  → 来不及')).setColor(good(tOk));
      this.read[2].setText(this.R.F ? (th.Ki > 0 ? '风：I 正在把误差攒起来顶回去（Ki 太大也会晃）' : '风造成的误差 ≈ ' + th.ess.toFixed(0) + '%（要小于 6% 才抓得到）→ 需要 I') : 'ωn = √Kp = ' + th.wn.toFixed(1) + '：越大越快').setColor(this.R.F ? good(th.Ki > 0 || th.ess < 6) : '#bfd0f0'); }
  }
  prize(g: Phaser.GameObjects.Graphics, x: number, y: number, k: number) {
    if (k === 0) { g.fillStyle(0xf4f8ff, 1).fillCircle(x, y + 14, 30).fillCircle(x, y - 24, 22); g.fillStyle(0x1a1a2a, 1).fillCircle(x - 7, y - 28, 3).fillCircle(x + 7, y - 28, 3); g.fillStyle(0xff8a1a, 1).fillTriangle(x, y - 22, x + 14, y - 20, x, y - 17); g.fillStyle(0xd8202a, 1).fillRect(x - 22, y - 8, 44, 8); }
    else if (k === 1) { g.fillStyle(0xe84a5a, 1).fillRoundedRect(x - 32, y - 26, 64, 56, 6); g.fillStyle(0xffd23a, 1).fillRect(x - 6, y - 26, 12, 56).fillRect(x - 32, y - 4, 64, 10); g.fillCircle(x - 12, y - 32, 10).fillCircle(x + 12, y - 32, 10); }
    else { g.fillStyle(0xfff4e0, 1).fillCircle(x, y + 6, 34); for (let i = 0; i < 8; i++) g.fillCircle(x + Math.cos(i * .8) * 30, y + 6 + Math.sin(i * .8) * 30, 12); g.fillStyle(0xd8a868, 1).fillCircle(x, y, 20); g.lineStyle(6, 0xb88a48, 1); g.beginPath(); g.arc(x - 22, y - 16, 12, Math.PI * .2, Math.PI * 1.6); g.strokePath(); g.beginPath(); g.arc(x + 22, y - 16, 12, Math.PI * 1.4, Math.PI * 2.8); g.strokePath(); g.fillStyle(0x1a1a2a, 1).fillCircle(x - 7, y - 2, 3).fillCircle(x + 7, y - 2, 3); }
  }
  destroy() { this.fimg.forEach(o => o.destroy()); this.ftok++; this.P.destroy(); }
}

// ---------- TurtleBot · Christmas delivery: a little programming puzzle (Lightbot style) ----------
// Collect the gifts, end on the charging dock. Later levels add a subroutine P (write it once, call it many times)
// and ice tiles that make the robot slide until something stops it. Three stars per level.
type BLv = { name: string; m: string[]; max: number; pmax?: number; par: number; tip: string };
const BLVS: BLv[] = [
  { name: '热身', m: ['.......', '.......', 'S..g..D', '.......', '.......'], max: 8, par: 6, tip: '↑ 前进 · ← → 原地转向。把礼物捡上，停在充电桩上。' },
  { name: '绕路', m: ['..g....', '.#.#...', 'S..#.D.', '.#...#.', '.......'], max: 12, par: 12, tip: '礼物不在最短的路上，主程序也刚好只够——一步都不能浪费。' },
  { name: '函数 P', m: ['.....D.', '...g.#.', '....#..', '..g#...', 'S.#....'], max: 5, pmax: 4, par: 9, tip: '主程序只有 5 格！把重复的动作写进 P（按 C 切换到 P 那一行），主程序里按 F 调用它。' },
  { name: '冰面', m: ['S~~~~..', '#####.#', 'g~~~~..', '#####.#', '......D'], max: 8, pmax: 3, par: 11, tip: '冰面（浅蓝）上会一直滑，直到前面被挡住。滑过去，再滑回来。主程序只有 8 格。' },
  { name: '冰之螺旋', m: ['S~~~~~g', '.~~~~.~', '~.~~D~~', '~.~~~.~', 'g~~~~~.'], max: 9, pmax: 2, par: 11, tip: '主程序 9 格，P 只有 2 格。冰面会一路滑到拐角——每个拐角做的事都一样。' },
  { name: '终极快递', m: ['D.#.~~g', '.~....~', '#.~...~', 'g~g#~##', 'S#...~.'], max: 9, pmax: 4, par: 13, tip: '三份礼物，主程序 9 格，P 4 格。先找出路线里反复出现的那一段，再写进 P。' },
];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
class BotGame implements Mini {
  sc: Lab; P: Panel; lv = 0; main: string[] = []; sub: string[] = []; row = 0; run: { x: number; y: number; d: number }[] = []; ri = -1; t = 0; onDone?: () => void;
  bot = { x: 0, y: 0, d: 0, ax: 0, ay: 0, ad: 0 }; got = new Set<string>(); info!: Phaser.GameObjects.Text; title!: Phaser.GameObjects.Text; stars: number[] = []; won = false; trail: [number, number][] = []; pops: any[] = []; flatIdx: [number, number][] = [];
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, 'TurtleBot · 圣诞快递（Path Planning · Week 11）', '↑ 前进 · ← → 转向 · ↓ 删除 · F 调用 P · C 切换行 · J / 空格 运行 · E 离开');
    this.title = this.P.text(1180, 186, '', 30, '#ffe7b0'); this.info = this.P.text(1180, 236, '', 24, '#dfe8ff', { lineSpacing: 10 });
    BT().touchLabels && BT().touchLabels({ jump: '运行', act: '离开', dash: '删除', throw: '调用 P', tactic: '切换行', shoot: null, finisher: null, swap: null, swappos: null });
    { const sv = (this.sc as any).botStars || []; this.stars = BLVS.map((_, i) => sv[i] | 0); } this.lv = Math.min(BLVS.length - 1, (BT().sub && BT().sub.get('botLv')) | 0); this.load(); }
  get L() { return BLVS[this.lv]; }
  cell(x: number, y: number) { const m = this.L.m; return y < 0 || y >= m.length || x < 0 || x >= m[0].length ? '#' : m[y][x]; }
  // after a crash or a wrong stop: show why, then put the robot back where this level starts (the program stays)
  failAt = 0; failMsg = '';
  failBack(msg: string) { this.say(msg); this.failAt = 1.1; this.failMsg = msg; }
  load() { this.failAt = 0; const m = this.L.m; for (let y = 0; y < m.length; y++) for (let x = 0; x < m[y].length; x++) if (m[y][x] === 'S') Object.assign(this.bot, { x, y, d: 0, ax: x, ay: y, ad: 0 }); this.ri = -1; this.got.clear(); this.trail = []; this.say(); }
  gifts() { const r: string[] = []; this.L.m.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'g') r.push(x + ',' + y); })); return r; }
  say(extra = '') { const L = this.L, s = this.stars[this.lv]; this.title.setText(`第 ${this.lv + 1} / ${BLVS.length} 关 · ${L.name}    ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`);
    this.info.setText(L.tip.replace(/(.{18})/g, '$1\n') + `\n\n主程序 ${this.main.length} / ${L.max}` + (L.pmax ? `    P ${this.sub.length} / ${L.pmax}` : '') + `\n礼物 ${this.got.size} / ${this.gifts().length}    三星：指令 ≤ ${L.par} 且礼物全收` + (extra ? '\n\n' + extra : '')); }
  // expand P calls and simulate, recording every cell (ice slides add several)
  simulate() { const seq: [string, number, number][] = []; this.main.forEach((c, i) => { if (c === 'P') this.sub.forEach((s, j) => seq.push([s, 1, j])); else seq.push([c, 0, i]); });
    const st: { x: number; y: number; d: number; c: string; src: [number, number]; crash?: boolean; gift?: string }[] = []; let { x, y } = this.bot, d = 0; { const m = this.L.m; for (let yy = 0; yy < m.length; yy++) for (let xx = 0; xx < m[yy].length; xx++) if (m[yy][xx] === 'S') { x = xx; y = yy; } }
    for (const [c, r, i] of seq) { if (c === 'L') { d = (d + 3) % 4; st.push({ x, y, d, c, src: [r, i] }); continue; } if (c === 'R') { d = (d + 1) % 4; st.push({ x, y, d, c, src: [r, i] }); continue; }
      let nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (this.cell(nx, ny) === '#') { st.push({ x, y, d, c, src: [r, i], crash: true }); return st; }
      x = nx; y = ny; st.push({ x, y, d, c, src: [r, i] }); while (this.cell(x, y) === '~') { nx = x + DIRS[d][0]; ny = y + DIRS[d][1]; if (this.cell(nx, ny) === '#') break; x = nx; y = ny; st.push({ x, y, d, c: '~', src: [r, i] }); } }
    return st; }
  steps: any[] = [];
  update(dt: number) {
    const I = inp(this.sc), bt = BT(), L = this.L, sc = this.sc;
    if (this.failAt > 0) { this.failAt -= dt; if (this.failAt <= 0) { const m = this.failMsg; this.load(); this.say(m + '（小车回到起点了）'); } }
    if (this.ri < 0 && !this.won) {
      const rowArr = this.row === 0 ? this.main : this.sub, lim = this.row === 0 ? L.max : (L.pmax || 0);
      const add = (c: string) => { if (rowArr.length < lim) { rowArr.push(c); bt.AU.sfx('uiHover'); this.say(); } else { bt.AU.sfx('uiErr'); this.say('这一行已经写满了' + (L.pmax && this.row === 0 ? '——把重复的动作放进 P 吧。' : '。')); } };
      if (I.up) add('F'); if (I.left) add('L'); if (I.right) add('R');
      if ((sc.jd('F') || sc.edge('throw')) && L.pmax) { if (this.row === 0) add('P'); else { bt.AU.sfx('uiErr'); this.say('P 里面不能再调用 P。'); } }
      if ((sc.jd('C') || sc.jd('TAB') || sc.edge('tactic')) && L.pmax) { this.row = 1 - this.row; bt.AU.sfx('uiSelect'); }
      if ((I.down || I.del) && rowArr.length) { rowArr.pop(); bt.AU.sfx('uiClose'); this.say(); }
      if (sc.jd('R')) { rowArr.length = 0; this.say(); }
      if (I.run && this.main.length) { this.load(); this.steps = this.simulate(); this.ri = 0; this.t = 0; bt.AU.sfx('uiSelect'); }
      if (I.exit) { (this.sc as any).botStars = this.stars; this.onDone?.(); return; }
    } else if (this.ri >= 0) {
      const s = this.steps[this.ri]; const spd = s && s.c === '~' ? .09 : .26; this.t += dt; const k = Math.min(1, this.t / spd), b = this.bot;
      if (!s) { this.ri = -1; this.finish(); return this.draw(); }
      if (s.crash) { const D = DIRS[b.d]; b.ax = b.x + D[0] * .3 * Math.sin(k * Math.PI); b.ay = b.y + D[1] * .3 * Math.sin(k * Math.PI); if (k >= 1) { bt.AU.sfx('hit'); this.sc.cameras.main.shake(160, .004); this.ri = -1; this.failBack('✘ 撞上了！改一改再试。'); } return this.draw(); }
      let td = s.d; if (td - b.d > 2) td -= 4; if (b.d - td > 2) td += 4;
      b.ax = b.x + (s.x - b.x) * k; b.ay = b.y + (s.y - b.y) * k; b.ad = b.d + (td - b.d) * k;
      if (k >= 1) { b.x = s.x; b.y = s.y; b.d = s.d; b.ad = s.d; this.t = 0; this.ri++; this.trail.push([s.x, s.y]); if (this.trail.length > 30) this.trail.shift();
        const key = s.x + ',' + s.y; if (this.cell(s.x, s.y) === 'g' && !this.got.has(key)) { this.got.add(key); bt.AU.sfx('coin'); this.pops.push({ x: s.x, y: s.y, t: 1 }); this.say(); } else if (s.c !== 'L' && s.c !== 'R') bt.AU.sfx('step', .4); }
    }
    this.draw();
  }
  async finish() { const bt = BT(), sc = this.sc, L = this.L; const b = this.bot;
    if (this.cell(b.x, b.y) !== 'D') { bt.AU.sfx('uiErr'); this.failBack('程序跑完了，可还没停在充电桩上。'); return; }
    const all = this.got.size === this.gifts().length, n = this.main.length + this.sub.length; const st = 1 + (all ? 1 : 0) + (all && n <= L.par ? 1 : 0);
    this.stars[this.lv] = Math.max(this.stars[this.lv], st); this.won = true; bt.AU.sfx(st === 3 ? 'perfect' : 'coin');
    this.say(`✔ 到站！${'★'.repeat(st)}${'☆'.repeat(3 - st)}` + (st < 3 ? (all ? `（三星要 ≤ ${L.par} 条指令，你用了 ${n} 条）` : '（还有礼物没捡）') : '') + '\n马上进入下一关 · 想留下来刷三星就按 ↓');
    // moves on by itself after a moment; ↓ keeps you here to try again
    await new Promise<void>(res => { let left = 2.2; const ev = sc.time.addEvent({ delay: 30, loop: true, callback: () => { const I = inp(sc); left -= .03; if (I.run || left <= 0) { ev.remove(); res(); } else if (I.down || I.del) { ev.remove(); this.won = false; this.load(); res(); } else if (I.exit) { ev.remove(); res(); } } }); });
    if (!bt.alive(sc.tok) || sc.mini !== this) return; if (!this.won) return; this.won = false;
    if (this.lv < BLVS.length - 1) { this.lv++; { const b = BT(); if (b.sub) b.sub.set('botLv', this.lv); } this.main = []; this.sub = []; this.row = 0; this.load(); return; }
    const total = this.stars.reduce((a, b) => a + b, 0); (sc as any).botStars = this.stars;
    if (!sc.done.bot) { sc.done.bot = true; bt.addAch('turtle'); sc.advance(4); } bt.coins(total * 2); this.onDone?.();
    await bt.say(['|四台 TurtleBot 背着礼物排队回到了充电桩，绿灯一盏一盏亮起来。', `|总共 ${total} / ${BLVS.length * 3} 颗星。` + (total >= 11 ? '——干净利落，像真的会写 ROS 的人。' : ' 回头还可以再来刷三星。'), 'me|晚安，小家伙们。']); }
  draw() { const g = this.P.g; g.clear(); const m = this.L.m, cs = 124, ox = 205, oy = 200, t = this.sc.time.now / 1000;
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m[0].length; x++) { const c = m[y][x], X = ox + x * cs, Y = oy + y * cs;
      g.fillStyle(c === '#' ? 0xe8a040 : c === '~' ? 0xbfe8ff : 0x3a4258, 1).fillRect(X + 3, Y + 3, cs - 6, cs - 6);
      if (c === '#') { g.fillStyle(0xc8802a, 1).fillRect(X + 3, Y + cs - 30, cs - 6, 27); g.lineStyle(3, 0xa86a20, 1).lineBetween(X + 10, Y + 10, X + cs - 10, Y + cs - 36); }
      if (c === '~') { g.lineStyle(3, 0xffffff, .8).lineBetween(X + 20, Y + 30, X + 60, Y + 70).lineBetween(X + 60, Y + 30, X + 90, Y + 60); }
      if (c === 'D') { g.fillStyle(0x1a1a20, 1).fillRect(X + 26, Y + 26, cs - 52, cs - 52); g.fillStyle(0x4affb0, .6 + .4 * Math.sin(t * 4)).fillCircle(X + cs / 2, Y + cs / 2, 12); }
      if (c === 'g' && !this.got.has(x + ',' + y)) { const by = Y + cs / 2 + Math.sin(t * 3 + x) * 4; g.fillStyle(0xd83a3a, 1).fillRect(X + 38, by - 22, 48, 44); g.fillStyle(0xffd23a, 1).fillRect(X + 58, by - 22, 8, 44).fillRect(X + 38, by - 4, 48, 8); g.fillStyle(0xffd23a, 1).fillCircle(X + 54, by - 26, 7).fillCircle(X + 70, by - 26, 7); } }
    g.lineStyle(5, 0xffd23a, 1).strokeRect(ox, oy, m[0].length * cs, m.length * cs);
    this.trail.forEach(([x, y], i) => g.fillStyle(0x6ad8ff, .08 + i / this.trail.length * .25).fillCircle(ox + (x + .5) * cs, oy + (y + .5) * cs, 16));
    const b = this.bot, cx = ox + (b.ax + .5) * cs, cy = oy + (b.ay + .5) * cs, a = b.ad * Math.PI / 2; g.fillStyle(0x000000, .3).fillCircle(cx + 4, cy + 6, 42); g.fillStyle(0x2a2a30, 1).fillCircle(cx, cy, 42); g.lineStyle(3, 0x5a5a64, 1).strokeCircle(cx, cy, 42); g.fillStyle(0x6ad8ff, 1).fillCircle(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 9); g.fillStyle(0x4aff9a, 1).fillCircle(cx, cy, 6);
    if (this.got.size) { g.fillStyle(0xd83a3a, 1).fillRect(cx - 14, cy - 14, 28, 22); g.fillStyle(0xffd23a, 1).fillRect(cx - 3, cy - 14, 6, 22); }
    for (const p of this.pops) { p.t -= .03; g.fillStyle(0xffe7b0, Math.max(0, p.t)).fillCircle(ox + (p.x + .5) * cs, oy + (p.y + .5) * cs - (1 - p.t) * 60, 10 + (1 - p.t) * 20); } this.pops = this.pops.filter(p => p.t > 0);
    // program rows
    const cur = this.ri >= 0 && this.steps[this.ri] ? this.steps[this.ri].src : null;
    const rowDraw = (arr: string[], lim: number, y: number, r: number) => { g.fillStyle(this.row === r && this.ri < 0 ? 0x2a3a6a : 0x141c38, 1).fillRoundedRect(1180, y - 8, 64 + Math.min(lim, 8) * 58, 66 + (Math.ceil(lim / 8) - 1) * 58, 10); g.fillStyle(0xffe7b0, 1); for (let i = 0; i < lim; i++) { const x = 1236 + (i % 8) * 58, y2 = y + Math.floor(i / 8) * 58, act = cur && cur[0] === r && cur[1] === i; const c = arr[i]; g.fillStyle(act ? 0xffd47a : c ? 0x22314e : 0x0c1430, 1).fillRoundedRect(x, y2, 50, 50, 8); if (!c) continue; g.fillStyle(act ? 0x3a2008 : c === 'P' ? 0xff9ac8 : 0xffffff, 1); const mx = x + 25, my = y2 + 25;
        if (c === 'F') g.fillTriangle(mx, my - 14, mx - 12, my + 10, mx + 12, my + 10); else if (c === 'L') { g.fillTriangle(mx - 14, my, mx + 4, my - 12, mx + 4, my + 12); g.fillRect(mx + 2, my - 4, 12, 8); } else if (c === 'R') { g.fillTriangle(mx + 14, my, mx - 4, my - 12, mx - 4, my + 12); g.fillRect(mx - 14, my - 4, 12, 8); } else { g.fillRoundedRect(mx - 14, my - 14, 28, 28, 6); g.fillStyle(0x3a1028, 1).fillRect(mx - 6, my - 8, 4, 16).fillRect(mx - 6, my - 8, 12, 4).fillRect(mx + 4, my - 8, 4, 10).fillRect(mx - 6, my, 12, 4); } } };
    rowDraw(this.main, this.L.max, 600, 0); if (this.L.pmax) rowDraw(this.sub, this.L.pmax, 600 + Math.ceil(this.L.max / 8) * 58 + 30, 1);
    this.rowLbl = this.rowLbl || [this.P.text(1196, 612, '主', 22, '#ffe7b0'), this.P.text(1200, 0, 'P', 22, '#ff9ac8')]; this.rowLbl[1].setVisible(!!this.L.pmax).setY(612 + Math.ceil(this.L.max / 8) * 58 + 30);
  }
  rowLbl: Phaser.GameObjects.Text[] | null = null;
  destroy() { this.P.destroy(); BT().touchLabels && BT().touchLabels(LAB_TL); }
}

// ---------- Robot arm · decorate the tree: forward kinematics first, then switch on inverse kinematics ----------
// FK: ←→ / ↑↓ turn the two joints. IK (press C): move the gripper directly; the game solves the joint angles
// for you and shows them — the same thing the real arm in the lab does. Three ornaments, don't hit the tree.
const ORN = [{ k: 'ball', n: '红色彩球', col: 0xe8403a, gx: 1215, gy: 690 }, { k: 'bell', n: '金色铃铛', col: 0xffd23a, gx: 1395, gy: 600 }, { k: 'star', n: '树顶的星星', col: 0xffe27a, gx: 1300, gy: 400 }];
class ArmGame implements Mini {
  sc: Lab; P: Panel; t1 = 1.4; t2 = -1.9; grip = false; ik = false; ikUsed = false; base = { x: 820, y: 830 }; L1 = 360; L2 = 330; onDone?: () => void; info!: Phaser.GameObjects.Text; head!: Phaser.GameObjects.Text;
  items: { k: string; n: string; col: number; gx: number; gy: number; x: number; y: number; held: boolean; placed: boolean }[] = []; time = 0; bumps = 0; flash = 0; done = false;
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, '机械臂 · 装饰圣诞树（FK / IK · Week 4）', 'FK：←→ 肩关节 · ↑↓ 肘关节    IK：方向键直接移动夹爪    C 切换 FK / IK · J 夹 / 放 · E 离开');
    this.head = this.P.text(200, 186, '', 26, '#ffe7b0'); this.info = this.P.text(200, 226, '', 22, '#b8c6e8');
    this.items = ORN.map((o, i) => ({ ...o, x: 1000 + i * 90, y: 812, held: false, placed: false }));
    BT().touchLabels && BT().touchLabels({ jump: '夹 / 放', act: '离开', tactic: 'FK / IK', dash: null, throw: null, shoot: null, finisher: null, swap: null, swappos: null }); }
  fk(t1 = this.t1, t2 = this.t2) { const b = this.base; const x1 = b.x + Math.cos(t1) * this.L1, y1 = b.y - Math.sin(t1) * this.L1; return { x1, y1, x: x1 + Math.cos(t1 + t2) * this.L2, y: y1 - Math.sin(t1 + t2) * this.L2 }; }
  // analytic 2-link IK (elbow up); clamps unreachable targets to the edge of the workspace
  solve(x: number, y: number) { const b = this.base; let dx = x - b.x, dy = b.y - y; const r = Math.hypot(dx, dy), max = this.L1 + this.L2 - 2, min = Math.abs(this.L1 - this.L2) + 2; const rr = Phaser.Math.Clamp(r, min, max); dx *= rr / r; dy *= rr / r;
    const c2 = Phaser.Math.Clamp((dx * dx + dy * dy - this.L1 ** 2 - this.L2 ** 2) / (2 * this.L1 * this.L2), -1, 1); const t2 = -Math.acos(c2); const t1 = Math.atan2(dy, dx) - Math.atan2(this.L2 * Math.sin(t2), this.L1 + this.L2 * Math.cos(t2)); return { t1, t2 }; }
  inTree(x: number, y: number) { // the tree is three stacked triangles around x=1300; the target rings are safe
    if (this.items.some(o => !o.placed && Math.hypot(x - o.gx, y - o.gy) < 46)) return false;
    for (let k = 0; k < 3; k++) { const w = 260 - k * 64, yb = 780 - k * 100, yt = yb - 150; if (y < yt || y > yb) continue; const half = w / 2 * (y - yt) / (yb - yt); if (Math.abs(x - 1300) < half - 6) return true; } return false; }
  update(dt: number) {
    const I = inp(this.sc), bt = BT(), sc = this.sc; if (this.done) return this.draw(); this.time += dt; this.flash = Math.max(0, this.flash - dt * 2);
    if (sc.jd('C') || sc.jd('TAB') || sc.edge('tactic')) { this.ik = !this.ik; bt.AU.sfx('uiSelect'); if (this.ik) this.ikUsed = true; }
    const prev = { t1: this.t1, t2: this.t2 };
    if (this.ik) { const e = this.fk(), v = 360 * dt; const tx = e.x + ((I.hr ? 1 : 0) - (I.hl ? 1 : 0)) * v, ty = e.y + ((I.hd ? 1 : 0) - (I.hu ? 1 : 0)) * v; if (tx !== e.x || ty !== e.y) { const s = this.solve(tx, ty); this.t1 = s.t1; this.t2 = s.t2; } }
    else { const s = 1.1 * dt; if (I.hl) this.t1 += s; if (I.hr) this.t1 -= s; if (I.hu) this.t2 += s; if (I.hd) this.t2 -= s; this.t2 = Phaser.Math.Clamp(this.t2, -2.9, 2.9); }
    this.t1 = Phaser.Math.Clamp(this.t1, .02, 3.1);
    { const e = this.fk(); if (e.y > 815 || e.y1 > 815) { this.t1 = prev.t1; this.t2 = prev.t2; } }
    const e = this.fk(); const held = this.items.find(o => o.held);
    if (this.inTree(e.x, e.y) || (held && this.inTree(e.x, e.y + 20))) { this.t1 = prev.t1; this.t2 = prev.t2; if (this.flash <= 0) { this.bumps++; this.flash = 1; bt.AU.sfx('hit', .5); this.sc.cameras.main.shake(120, .003); if (held) { held.held = false; held.x = 1000 + this.items.indexOf(held) * 90; held.y = 812; this.grip = false; bt.bark('撞到树枝了——掉回桌上了。'); } } }
    if (I.grip) { this.grip = !this.grip; bt.AU.sfx(this.grip ? 'uiSelect' : 'uiClose'); const e2 = this.fk();
      if (this.grip && !held) { const o = this.items.find(o => !o.placed && Math.hypot(e2.x - o.x, e2.y - o.y) < 50); if (o) o.held = true; }
      if (!this.grip && held) { held.held = false; if (Math.hypot(e2.x - held.gx, e2.y - held.gy) < 46) { held.placed = true; held.x = held.gx; held.y = held.gy; bt.AU.sfx('perfect', .7); bt.bark(held.n + '挂上去了！'); if (this.items.every(o => o.placed)) this.win(); } else { held.x = 1000 + this.items.indexOf(held) * 90; held.y = 812; bt.AU.sfx('miss', .5); } } }
    const h2 = this.items.find(o => o.held); if (h2) { const e3 = this.fk(); h2.x = e3.x; h2.y = e3.y + 14; }
    if (I.exit) { this.onDone?.(); return; }
    const n = this.items.filter(o => o.placed).length; const nx = this.items.find(o => !o.placed);
    this.head.setText(`${this.ik ? 'IK 模式 · 你移动夹爪，关节角度由程序解出来' : 'FK 模式 · 你直接转关节'}      已挂 ${n} / 3      用时 ${this.time.toFixed(0)} s      碰树 ${this.bumps} 次`).setColor(this.ik ? '#8affc0' : '#ffe7b0');
    const ee = this.fk(); this.info.setText(`θ1 = ${(this.t1 * 57.3).toFixed(0)}°   θ2 = ${(this.t2 * 57.3).toFixed(0)}°   →   夹爪 (${((ee.x - this.base.x) / 300).toFixed(2)}, ${((this.base.y - ee.y) / 300).toFixed(2)}) m      ` + (h2 ? '送到发光的圆圈里，按 J 放下。别碰到树枝。' : nx ? `下一个：${nx.n}。把夹爪移到它上面，按 J 夹住。` : '') + (!this.ik && this.time > 20 && !this.ikUsed ? '   （太难控制？按 C 打开 IK）' : ''));
    this.draw();
  }
  async win() { const bt = BT(), sc = this.sc; this.done = true; const st = 1 + (this.time < 75 ? 1 : 0) + (this.bumps <= 1 ? 1 : 0); bt.AU.sfx('perfect');
    this.head.setText(`装饰完成！${'★'.repeat(st)}${'☆'.repeat(3 - st)}   用时 ${this.time.toFixed(0)} s · 碰树 ${this.bumps} 次`).setColor('#ffe7b0');
    await new Promise(r => sc.time.delayedCall(1600, r)); if (!bt.alive(sc.tok) || sc.mini !== this) return;
    if (!sc.done.ik) { sc.done.ik = true; bt.addAch('ik'); sc.advance(4); } bt.coins(st * 3); this.onDone?.();
    await bt.say(['|彩球、铃铛，最后是星星。圣诞树终于完整了。', ...(this.ikUsed ? ['me|转关节一个一个凑，真的太难了。', '|打开逆运动学以后，你只管说「去那里」，角度它自己算。', '|实验室那台真机械臂，每天都在做同样的事。'] : ['|你全程手动转关节完成的。', 'me|……正运动学战士。', '|（其实按 C 可以打开逆运动学，会轻松很多。）'])]); }
  draw() { const g = this.P.g; g.clear(); const b = this.base, e = this.fk(), t = this.sc.time.now / 1000;
    g.fillStyle(0x1a2648, 1).fillRect(200, 830, 1520, 40); g.fillStyle(0x6a4a3a, 1).fillRect(960, 826, 300, 10);
    g.lineStyle(2, 0x8affc0, this.ik ? .25 : .08).strokeCircle(b.x, b.y, this.L1 + this.L2);
    const tx = 1300; g.fillStyle(0x5a3a2a, 1).fillRect(tx - 18, 770, 36, 60); for (let k = 0; k < 3; k++) { const w = 260 - k * 64, yb = 780 - k * 100; g.fillStyle(this.flash > 0 ? 0x3aa86a : 0x2a7a4a, 1).fillTriangle(tx - w / 2, yb, tx + w / 2, yb, tx, yb - 150); g.fillStyle(0xeef3ff, .9).fillTriangle(tx - w * .2, yb - 100, tx + w * .2, yb - 100, tx, yb - 150); }
    for (const o of this.items) if (!o.placed) { g.lineStyle(3, o.col, .5 + .4 * Math.sin(t * 4)).strokeCircle(o.gx, o.gy, 40); }
    g.fillStyle(0x2a3a5a, 1).fillRect(b.x - 70, b.y - 20, 140, 40); g.lineStyle(34, 0x9ab0c8, 1).lineBetween(b.x, b.y, e.x1, e.y1); g.lineStyle(26, 0xf0a050, 1).lineBetween(e.x1, e.y1, e.x, e.y);
    g.fillStyle(0x2a3a5a, 1).fillCircle(b.x, b.y, 28).fillCircle(e.x1, e.y1, 22); const a = -(this.t1 + this.t2), o2 = this.grip ? 10 : 24; for (const s of [-1, 1]) { const nx = Math.cos(a + Math.PI / 2) * s * o2, ny = Math.sin(a + Math.PI / 2) * s * o2; g.lineStyle(8, 0x3a3a44, 1).lineBetween(e.x + nx, e.y + ny, e.x + nx + Math.cos(a) * 30, e.y + ny + Math.sin(a) * 30); }
    if (this.ik) { g.lineStyle(2, 0x8affc0, .8).strokeCircle(e.x, e.y, 18); g.lineBetween(e.x - 26, e.y, e.x + 26, e.y).lineBetween(e.x, e.y - 26, e.x, e.y + 26); }
    for (const o of this.items) { const x = o.x, y = o.y; if (o.k === 'star') { g.fillStyle(o.col, 1).beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 30, an = -Math.PI / 2 + i * Math.PI / 5; i ? g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } g.closePath().fillPath(); }
      else if (o.k === 'bell') { g.fillStyle(o.col, 1).fillTriangle(x - 20, y + 16, x + 20, y + 16, x, y - 22).fillCircle(x, y + 18, 6); }
      else { g.fillStyle(o.col, 1).fillCircle(x, y, 20); g.fillStyle(0xffffff, .6).fillCircle(x - 7, y - 7, 5); }
      if (o.placed) g.fillStyle(0xfff0b0, .18).fillCircle(x, y, 44); }
  }
  destroy() { this.P.destroy(); BT().touchLabels && BT().touchLabels(LAB_TL); }
}
