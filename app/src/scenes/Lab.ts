// PROLOGUE — 实验室的最后一夜 · Last Night in the Robotics Lab (MECD), Christmas Eve 23:05.
// A small top-down room rendered in 3D (assets/cg/labBg + labFront, tools/cg.html) with robotics mini-games:
// PID tuning (required), TurtleBot route programming, a 2-link arm pick-and-place, a whiteboard quiz.
import Phaser from 'phaser';
import { texTexture } from '../math';
import { celebrate } from '../fx';
import { makeTownTextures, autoWalk } from '../townArt';

const BT = () => (window as any).BT;
// guest edition only: which stop of the short tour is running ('' everywhere else)
const guestStop = (): string => { const g = BT().guest; return g ? g.stop : ''; };
const W = 1920, H = 1080;
// projected from the 3D scene (tools/labrun.py → labmarks.json)
const MK: Record<string, [number, number]> = { pid: [480, 838], arm: [266, 449], bot: [1241, 770], board: [768, 361], door: [1728, 332], coffee: [1787, 799], tree: [1521, 439], dog: [842, 770], window: [1440, 342], spawn: [620, 692] };
const SOLID = [[1093, 517, 59, 39], [7, 273, 1906, 61], [74, 371, 162, 414], [273, 300, 266, 83], [938, 300, 266, 83], [369, 756, 222, 68], [1817, 424, 103, 419], [1462, 322, 133, 88], [687, 846, 369, 63], [812, 707, 59, 34]].map(([x, y, w, h]) => ({ x, y, w, h }));
const LAB_TL = { jump: null, shoot: null, dash: null, act: '互动', throw: null, finisher: null, tactic: null, swap: null, swappos: null };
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
      ? ['|同学：修好了？给我看看——', '|同学：……一盏都没漏？你是不是偷看了答案。', '|同学：我的仿真又崩了。今晚就到这里吧，圣诞快乐！']
      : ['|同学：编译，第七次了。', '|同学：每次都是同一个包挂掉，我怀疑它在针对我。', '|同学：对了，那几块电路板还没接通？先从角落下手。']);
    N('nMate2', 1640, 880, '收拾背包的同学', () => ['|同学：我先撤了，明天一早的飞机回家。', '|同学：白板上大家都留了话，你也去写一句吧。', '|同学：Semester 2 见！别熬太晚。'], true);
    N('nTA', 1000, 470, '助教', () => this.done.pid
      ? ['|助教：灯串是你修好的？那几块板子坏了一个星期了。', '|助教：比我当年修得快多了。……这句不许说出去。', '|助教：走之前记得把机械臂回零位。']
      : ['|助教：还没走？', '|助教：那几块电路板，先从角落和边上的格子下手——它们能转的方向最少。', '|助教：每次只动一块，看哪儿亮了。乱转一气，一晚上也接不通。']);
    N('nTech', 1560, 520, '实验室管理员', () => ['|管理员：十一点半我就锁门了哦。', '|管理员：Oxford Road 的末班车是 23:48，从这儿走过去要十分钟。', '|管理员：别让我把你锁在里面过圣诞。'], true);
    const st = { fontFamily: FONT, fontSize: '30px', color: '#2a2a5a', backgroundColor: '#ffffffd8', padding: { x: 16, y: 10 } };
    this.obj = this.add.text(40, 40, '', st).setDepth(9000).setVisible(false);
    this.clock = this.add.text(36, 150, '', { ...st, color: '#ffffff', backgroundColor: '#22314ed8' }).setOrigin(0, 0).setDepth(9000);
    this.prompt = this.add.text(960, 1000, '', { ...st, color: '#ffffff', backgroundColor: '#2a2a5ad8' }).setOrigin(.5).setDepth(9000).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,J,K,Q,SPACE,ENTER,ESC,BACKSPACE,X,SHIFT,F,C,TAB,R', false);
    bt.AU.play('lab', 1.2); bt.AU.wind(.02); this.tick(); this.intro();
  }
  tick() { const m = this.minute; this.clock.setText(`23:${String(m).padStart(2, '0')}`); }
  async intro() {
    const bt = BT(), tok = this.tok;
    { const saved = (bt.sub && bt.sub.get('labDone')) || {}; this.done = new Proxy({ ...saved }, { set: (o: any, k: any, v: any) => { o[k] = v; const b = BT(); if (b.sub) b.sub.set('labDone', { ...o }); return true; } });
      if (Object.keys(saved).length) { await bt.fade(0, .8); if (!bt.alive(tok)) return; await bt.say(['|你回到实验室，上次做到的都还在。']); if (!bt.alive(tok)) return; this.busy = false; this.setObj(this.done.pid ? '23:48 的末班车！去门口（有时间的话可以四处看看）' : '去周三实验课常坐的那张桌子，修好那块电路板'); return; } }
    { const gs = guestStop(); if (gs) { await bt.fade(0, .5); if (!bt.alive(tok)) return; await this.runMini(gs === 'bot' ? new BotGame(this) : new PidGame(this)); if (bt.alive(tok)) bt.guest.done(); return; } }
    await bt.fade(0, .8); if (!bt.alive(tok)) return;
    await bt.card('PROLOGUE', '实验室的最后一夜', 'Last Night in the Lab', 2.8); if (!bt.alive(tok)) return;
    { const who = bt.who ? bt.who() : { robo: true, label: 'Robotics 硕士' }; await bt.say(who.robo ? ['|平安夜，晚上十一点零五分。曼彻斯特大学，工程楼的机器人实验室。', '|你是曼大 ' + who.label + ' 的学生。', '|窗外的雪越下越大。你借了实验室的机械臂，想在放假前把实验台上那几块坏了的电路板修好。', 'me|……再试最后一次就走。', '|这句话你三个小时前就说过了。'] : ['|平安夜，晚上十一点零五分。曼彻斯特大学，工程楼的机器人实验室。', ...((who as any).uom === false ? ['|你是' + (who as any).school + ' ' + who.label + ' 的学生——不是曼大的，今晚来曼城找朋友。'] : ['|你是曼大 ' + who.label + ' 的学生——不是这个实验室的人。']), '|你的 Robotics 朋友今晚的飞机回家，走之前塞给你一张门禁卡：「帮我把实验台上那几块电路板修好，拜托拜托，回来请你吃饭！」', '|于是，你在一间全是机器人的实验室里，对着几块电路板发呆。', 'me|……再试最后一次就走。', '|这句话你三个小时前就说过了。']); } if (!bt.alive(tok)) return;
    this.busy = false; this.setObj('去周三实验课常坐的那张桌子，把电路板修好');
  }
  setObj(t: string) { this.obj.setText('◆ ' + t).setVisible(!!t); }
  edge(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  leaveTap = false; tapLeave() { const v = this.leaveTap; this.leaveTap = false; return v; }
  jd(k: string) { return Phaser.Input.Keyboard.JustDown(this.keys[k]); }

  helpStep() { const m: any = this.mini; if (m && m.helpStep) m.helpStep(); }
  // H: a hint for exactly where you are now (the mini-game you are in, or what is left to do)
  hintNow(): string | null {
    const m: any = this.mini;
    if (m instanceof PidGame) return m.hint();
    if (m instanceof BotGame) { // three-star answers found by an exhaustive search over programs (main + P) for every level
      const SOL = BOT_SOL[m.lv]; if (!SOL) return '把礼物都捡上，最后停在充电桩上。';
      // spelled out in words (前进 = ↑ key, 左转 = ←, 右转 = →, 调用 P = F key): arrow glyphs don't show in every font
      const nm = (q: string) => { const W: any = { F: '前进', L: '左转', R: '右转', P: '调用 P' }, out: string[] = []; for (let i = 0; i < q.length;) { let j = i; while (j < q.length && q[j] === q[i]) j++; out.push('「' + W[q[i]] + (j - i > 1 ? ' ×' + (j - i) : '') + '」'); i = j; } return out.join(' '); };
      return '这一关的一种三星解法：' + (SOL[1] ? '先按 C 切到 P 那一行，输入 ' + nm(SOL[1]) + '；再切回主程序输入 ' + nm(SOL[0]) : '输入 ' + nm(SOL[0])) + '，然后按 J 运行。（按 R 可以清空当前这一行）'; }
    if (m instanceof ArmGame) return m.ik ? '用方向键把夹爪移到发光的东西上面按 J 夹住，再移到树上的发光圈里按 J 放下。绕开树枝：先往上抬，再横着过去。' : '先按 C 打开 IK（逆运动学）：之后方向键直接移动夹爪，不用一个个转关节。再把夹爪移到发光的东西上按 J。';
    if (!this.done.pid) return '去左边那张有显示器的桌子按 E，修电路板：三块都接通，才能离开实验室。';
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
    const spots: [string, string][] = [['pid', this.done.pid ? '周三实验课的桌子' : '周三实验课的桌子 · 修电路板'], ['bot', 'TurtleBot 场地 · 圣诞快递'], ['board', '白板'], ['dog', '戴圣诞帽的机器狗'], ['coffee', '咖啡机'], ['tree', '圣诞树'], ['window', '窗外'], ['door', this.done.pid ? '出门 · 去赶末班车' : '门口']];
    for (const [k, l] of spots) { const [x, y] = MK[k]; if (Math.hypot(x - p.x, y - p.y) < 120) { near = { k }; label = l; } }
    if (Math.hypot(560 - p.x, 820 - p.y) < 90 && !this.done.duck) { near = { k: 'duck' }; label = '桌上的小黄鸭'; }
    this.prompt.setVisible(!!near).setText(label + '  ·  E');
    if (near && (this.jd('E') || this.edge('act'))) this.use(near);
  }
  async use(t: any) {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok); this.busy = true; this.prompt.setVisible(false);
    if (t.npc) { await bt.say(t.npc.lines()); }
    else switch (t.k) {
      case 'pid': if (this.done.pid) await bt.say(['|电路板上的小灯一闪一闪，天花板上的圣诞灯串也亮着。', 'me|……真好看。']); else await this.runMini(new PidGame(this)); break;
      case 'bot': await this.runMini(new BotGame(this)); break;
      case 'arm': await this.runMini(new ArmGame(this)); break;
      case 'board': await this.board(); break;
      case 'duck': await this.duck(); break;
      case 'dog': await bt.say(this.done.dog ? ['|机器狗歪了一下头。圣诞帽又掉下来一点。'] : ['|一只四足机器狗，有人给它戴了一顶圣诞帽。', '|你摸了摸它的头。它好像以为自己被推了，往旁边踏了两步，站稳了。', 'me|……站得还挺稳。']); this.done.dog = true; break;
      case 'coffee': await bt.say(this.done.coffee ? ['|咖啡机：今日已罢工。'] : ['|咖啡机上贴着一张纸：「圣诞假期暂停服务。去喝热巧克力吧。」', '|你按了一下按钮。它吐出半杯热水，然后熄灭了。', 'me|……谢谢。']); this.done.coffee = true; break;
      case 'tree': await bt.say(['|有人从市集买回来的小圣诞树。树顶还空着，没有星星。', '|……等今晚结束了，再来给它找一颗星星吧。']); break;
      case 'window': await bt.say(['|窗外，Oxford Road 上的路灯被雪包成了一团团暖黄色。', '|今年是第一次在这里过圣诞。九月来的时候，你连去实验室的路都会走错。', '|我们专业没有固定工位，可每周三的实验课，你总坐在这张桌子前。现在闭着眼都能找到它。']); break;
      case 'door': if (!this.done.pid) { await bt.say(['me|……不行，电路板还没修好。', '|你回头看了一眼桌上那块一盏灯都没亮的板子。']); } else { await this.leave(); return; } break;
    }
    if (!ok()) return; this.busy = false;
  }
  legend() { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 走 · <b>E</b> 互动'); }
  runMini(m: Mini & { result?: Promise<any> }) { const bt = BT(); const help = (m as any).P?.texts?.[1]?.text; if (help && bt.keyLegend) bt.keyLegend(help.split(' · ').filter((x: string) => !/鼠标|右键|左键/.test(x)).join(' · ').replace(/(^|[ ·/])([A-Z]|←→|↑↓|空格|Space|Backspace|回车|Enter)(?=[ /·])/g, '$1<b>$2</b>')); return new Promise<void>(res => { this.mini = m; (m as any).onDone = () => { m.destroy(); this.mini = null; this.legend(); res(); }; }); }
  skipGame() {
    const m: any = this.mini; if (m) return m.onDone ? () => { if (m.finishing !== undefined) this.done.pid = true; m.onDone(); } : null;
    if (this.busy || this.leaving) return null;
    return { go: () => { if (!this.done.pid) this.use({ k: 'pid' }); else { this.busy = true; this.prompt.setVisible(false); this.leave(); } } };
  }
  advance(min: number) { this.minute = Math.min(29, this.minute + min); this.tick(); }
  async board() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    await bt.say(['|白板上写满了公式，角落里贴着几张便利贴。', '|黄色便利贴：「仿真软件今天崩了七次。我回家了。—— 周三 3 号桌」', '|粉色便利贴：「谁拿了我的六角扳手，请放回工具箱。真的。」', '|蓝色便利贴：「Semester 2 见！Merry Christmas!」', '|绿色便利贴：「环境装好了吗？装好了记得在群里说一声。」', '|白板右下角是老师的字：「祝大家圣诞快乐。记住：先仿真，再上真机；先按急停，再找原因。」', '|下面还有一行小字：「deadline 不会因为下雪延期 :)」']); if (!ok()) return;
    const c = await bt.choose(['在白板上留一句话', '做一下角落里的「圣诞冷知识小测验」', '走开']); if (!ok()) return;
    if (c === 0) { const w = await bt.choose(['「第一个圣诞，在曼城，在实验室。」', '「写给组员：谢谢你们陪我一起熬夜装环境、debug、赶 demo——和你们一组，真好。」', '「谢谢老师们，这学期学到好多。」']); if (!ok()) return; await bt.say(['|你在空白的角落写下这句话，画了一个小小的机械臂。', '|它看起来有点像一只长颈鹿。']); (bt.G.cho = bt.G.cho || {}).labNote = w; bt.save(); }
    else if (c === 1) await this.quiz();
  }
  async quiz() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    // general winter / Manchester / everyday-science trivia anyone can play (no coursework jargon); 6 of 10 per try
    const ALL: [string, string[], number, string][] = [
      ['【冷知识】雪花几乎都是几重对称的？', ['四重', '六重', '八重'], 1, '六重。水分子结冰时排成六边形的格子，雪花就顺着这六个方向长。'],
      ['【曼城】1948 年在曼彻斯特大学跑起来的世界第一台「存储程序」电子计算机，昵称叫？', ['Baby', 'Colossus', 'ENIAC'], 0, '「Manchester Baby」。Colossus 在布莱切利园，ENIAC 在美国，都不存程序。'],
      ['【曼城】2004 年第一次被分离出来的石墨烯，是在哪里？', ['剑桥', '曼彻斯特', '牛津'], 1, '曼彻斯特大学，用的是透明胶带。2010 年拿了诺贝尔物理学奖。'],
      ['【电路】两个灯泡串联，拧掉其中一个，另一个会？', ['更亮', '不变', '熄灭'], 2, '串联只有一条路，断了一处，整条路都没电。刚才那块电路板就是这个道理。'],
      ['【电路】圣诞灯串里的 LED，L 代表？', ['Light', 'Laser', 'Line'], 0, 'Light-Emitting Diode，发光二极管。'],
      ['【冷知识】二进制的 1010 等于十进制的？', ['8', '10', '12'], 1, '8 + 2 = 10。'],
      ['【冷知识】阳光从太阳走到地球，大约要多久？', ['8 秒', '8 分钟', '8 小时'], 1, '大约 8 分 20 秒。你现在看到的太阳，是 8 分钟前的太阳。'],
      ['【冷知识】声音在哪里传得最快？', ['空气', '水', '钢铁'], 2, '越硬越密的东西传得越快：空气约 340 m/s，水约 1500，钢约 5000。'],
      ['【冷知识】0 °C 等于多少华氏度？', ['0 °F', '32 °F', '100 °F'], 1, '°F = °C × 9/5 + 32。'],
      ['【实验室安全】设备突然冒烟、乱动，第一件事是？', ['先拍照发群里', '断电 / 按急停', '再试一次看看'], 1, '永远先断电、按急停。白板上老师都写了。'],
    ];
    const Q = ALL.slice().sort(() => Math.random() - .5).slice(0, 6);
    let score = 0;
    for (const [q, opts, ans, why] of Q) { await bt.say(['|' + q]); if (!ok()) return; const c = await bt.choose(opts); if (!ok()) return; if (c === ans) { score++; bt.AU.sfx('uiOk'); await bt.say(['|✔ ' + why]); } else { bt.AU.sfx('uiErr'); await bt.say(['|✘ 正确答案是「' + opts[ans] + '」。' + why]); } if (!ok()) return; }
    this.quizBest = Math.max(this.quizBest, score); await bt.say([`|小测验：${score} / ${Q.length}。` + (score === Q.length ? '满分！可以去当助教了。' : score >= 4 ? '不错，下学期继续。' : '……寒假记得复习。')]);
    if (score === Q.length) bt.addAch('robotquiz'); bt.coins(score * 2); this.advance(3);
  }
  async duck() {
    const bt = BT(), tok = this.tok; this.done.duck = true;
    await bt.say(['|桌上有一只小黄鸭。实验室的传统：代码跑不通的时候，就把问题一句一句讲给它听。', 'me|好吧。这块板子我每一格都转过了，可最后那盏灯就是不亮……', 'me|……等等。我一直在转中间那几块。角落那块只有一个方向接得上，我根本没碰过它。', 'me|……所以要先从能转的方向最少的地方下手。', '|小黄鸭什么也没说。', 'me|谢谢你。']);
    if (!bt.alive(tok)) return; bt.addAch('duck');
  }
  async leave() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok); this.leaving = true;
    const extra = ['bot', 'quiz'].filter(k => k === 'quiz' ? this.quizBest > 0 : this.done[k]).length;
    await bt.say(['|你把机械臂回到零位，关掉显示器，按下了实验室的总电源。', ...(extra >= 2 ? ['|今晚做的事比原计划多得多。不过，挺开心的。'] : []), `|管理员在门口晃了晃钥匙：「23:${String(this.minute).padStart(2, '0')} 了，快跑。」`, 'me|谢谢！圣诞快乐！']); if (!ok()) return;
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
    // a button as well as the key: in full screen some browsers keep Esc for themselves
    sc.leaveTap = false; const x = sc.add.text(1735, 122, '✕ 离开', { fontFamily: FONT, fontSize: '28px', color: '#ffe7b0', backgroundColor: '#2a3a6a', padding: { x: 16, y: 8 } }).setOrigin(1, 0).setDepth(9404).setInteractive({ useHandCursor: true }); x.on('pointerdown', () => { sc.leaveTap = true; }); this.texts.push(x);
    (this as any).bg = bg; this.g = sc.add.graphics().setDepth(9402);
  }
  text(x: number, y: number, s: string, size = 28, color = '#eef3ff', o?: any) { const t = this.sc.add.text(x, y, s, { fontFamily: FONT, fontSize: size + 'px', color, ...(o || {}) }).setDepth(9403); this.texts.push(t); return t; }
  destroy() { (this as any).bg.destroy(); this.g.destroy(); this.texts.forEach(t => t.destroy()); }
}
const inp = (sc: Lab) => { const k = sc.keys, h = BT().held; const j = sc.jd('J') || sc.edge('shoot'); return {
  up: sc.jd('UP') || sc.jd('W') || sc.edge('up'), down: sc.jd('DOWN') || sc.jd('S') || sc.edge('down'), left: sc.jd('LEFT') || sc.jd('A') || sc.edge('left'), right: sc.jd('RIGHT') || sc.jd('D') || sc.edge('right'),
  hl: k.LEFT.isDown || k.A.isDown || h('left'), hr: k.RIGHT.isDown || k.D.isDown || h('right'), hu: k.UP.isDown || k.W.isDown || h('up'), hd: k.DOWN.isDown || k.S.isDown || h('down'),
  run: j, next: sc.jd('SPACE') || sc.edge('jump'), exit: sc.jd('ESC') || sc.edge('act') || sc.tapLeave(), del: sc.jd('X') || sc.edge('dash'), grip: j }; };

// ===== Fix the circuit board: rotate the wire tiles until power from the battery reaches every bulb =====
// Each board is a random spanning tree (so exactly one way to connect everything, up to symmetric tiles), then every tile is turned a random amount.
// J / Space or a click turns the tile under the cursor clockwise, K turns it back. Three boards: 5×5, 6×6, 7×7.
const CIRC_R = [{ n: 5, t: '第 1 块 · 热身', ask: '把每一块电线转到对的方向，让电池（左边亮黄色那格）的电流流到所有灯泡。左键点一下顺时针转，右键逆时针转。' },
  { n: 6, t: '第 2 块 · 绕一点', ask: '先找「只有一种转法」的格子：角落、边上的格子能转的方向最少，从它们开始推。' },
  { n: 7, t: '第 3 块 · 灯串', ask: '最后一块：所有灯泡都亮，实验室的圣诞灯串就修好了。卡住了按 H 看提示。' }];
const CD = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left (bit 1, 2, 4, 8)
const rot = (m: number, k: number) => { k = ((k % 4) + 4) % 4; for (let i = 0; i < k; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
class PidGame implements Mini {
  sc: Lab; P: Panel; step = 0; last = guestStop() ? 0 : CIRC_R.length - 1; onDone?: () => void; moves = 0; movesAll = 0; won = false; n = 5; cell = 100; ox = 0; oy = 0; src = [0, 0];
  sol: number[][] = []; cur: number[][] = []; noMenu: any = null; hints = 0; hintT: { x: number; y: number; lv: number } | null = null; cx = 0; cy = 0; lit: boolean[][] = []; flash = 0; par = 0; stars: number[] = [];
  title!: Phaser.GameObjects.Text; ask!: Phaser.GameObjects.Text; info!: Phaser.GameObjects.Text; tip!: Phaser.GameObjects.Text; pd: (p: any) => void;
  constructor(sc: Lab) {
    this.sc = sc; this.P = new Panel(sc, '周三实验课 · 修电路板', '鼠标左键 顺时针转 · 右键 逆时针转 · 方向键 选格子 · J 顺时针 · K 逆时针 · R 重来这块 · Esc 离开'); const P = this.P;
    this.title = P.text(1290, 230, '', 34, '#ffe7b0'); this.ask = P.text(1290, 285, '', 25, '#eef3ff', { wordWrap: { width: 430, useAdvancedWrap: true }, lineSpacing: 8 });
    this.info = P.text(1290, 560, '', 26, '#bfe8ff', { lineSpacing: 10 }); this.tip = P.text(1290, 720, '', 26, '#9affb0', { wordWrap: { width: 430, useAdvancedWrap: true }, lineSpacing: 8 });
    BT().touchLabels && BT().touchLabels({ joy: false, jump: '下一块', shoot: null, dash: null, act: null, tactic: null, throw: null, finisher: null, swap: null, swappos: null }); this.pd = (p: any) => this.click(p); sc.input.on('pointerdown', this.pd); this.noMenu = (e: Event) => e.preventDefault(); sc.game.canvas.addEventListener('contextmenu', this.noMenu);
    const c0 = Math.min(2, (BT().sub && BT().sub.get('circStep')) | 0); this.setStep(c0); if (c0 > 0) BT().bark('接着上次的进度：从第 ' + (c0 + 1) + ' 块电路板开始。');
  }
  setStep(s: number) { this.step = s; const bt = BT(); if (bt.sub) bt.sub.set('circStep', s); const R = CIRC_R[s]; this.n = R.n; this.cell = Math.floor(640 / R.n); this.ox = 720 - this.cell * R.n / 2; this.oy = 570 - this.cell * R.n / 2;
    this.gen(); this.moves = 0; this.hints = 0; this.hintT = null; this.won = false; this.cx = this.src[0]; this.cy = this.src[1]; this.title.setText(R.t); this.ask.setText(R.ask); this.tip.setText(''); this.power(); }
  gen() { const n = this.n; const m: number[][] = Array.from({ length: n }, () => Array(n).fill(0)); this.src = [0, Math.floor(n / 2)];
    // random spanning tree (randomised depth-first search), biased away from long straight runs
    const seen = Array.from({ length: n }, () => Array(n).fill(false)); const st: number[][] = [this.src]; seen[this.src[1]][this.src[0]] = true;
    while (st.length) { const [x, y] = st[st.length - 1]; const opts = [0, 1, 2, 3].filter(d => { const nx = x + CD[d][0], ny = y + CD[d][1]; return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny][nx]; });
      if (!opts.length) { st.pop(); continue; } const d = opts[Math.floor(Math.random() * opts.length)], nx = x + CD[d][0], ny = y + CD[d][1]; m[y][x] |= 1 << d; m[ny][nx] |= 1 << ((d + 2) % 4); seen[ny][nx] = true; if (Math.random() < .35) st.push([nx, ny]); else st.push([nx, ny]); }
    this.sol = m.map(r => r.slice()); this.par = 0;
    this.cur = m.map(r => r.map(v => { const k = Math.floor(Math.random() * 4); return rot(v, k); }));
    // fewest clicks needed (symmetric tiles may need fewer turns than they were given)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let k = 0; while (rot(this.cur[y][x], k) !== this.sol[y][x] && k < 4) k++; this.par += Math.min(k, 4 - k); }
    if (this.par < n) this.gen(); }
  power() { const n = this.n, L = Array.from({ length: n }, () => Array(n).fill(false)); const q = [this.src]; L[this.src[1]][this.src[0]] = true; let c = 1;
    while (q.length) { const [x, y] = q.shift()!; for (let d = 0; d < 4; d++) { if (!(this.cur[y][x] & (1 << d))) continue; const nx = x + CD[d][0], ny = y + CD[d][1]; if (nx < 0 || ny < 0 || nx >= n || ny >= n || L[ny][nx]) continue; if (!(this.cur[ny][nx] & (1 << ((d + 2) % 4)))) continue; L[ny][nx] = true; c++; q.push([nx, ny]); } }
    this.lit = L; return c === n * n; }
  turn(x: number, y: number, k: number) { if (this.won) return; this.cur[y][x] = rot(this.cur[y][x], k); this.moves++; this.movesAll++; BT().AU.sfx('blip', 900 + (this.moves % 4) * 120); if (this.power()) this.win(); }
  click(p: any) { if (this.won) return; const x = Math.floor((p.x - this.ox) / this.cell), y = Math.floor((p.y - this.oy) / this.cell); if (x < 0 || y < 0 || x >= this.n || y >= this.n) return; this.cx = x; this.cy = y; this.turn(x, y, p.rightButtonDown && p.rightButtonDown() ? -1 : 1); }
  helpStep() { if (this.finishing) return; if (this.won) { if (this.step < this.last) this.setStep(this.step + 1); else this.finish(); return; }
    for (let i = 0; i < 3 && !this.won; i++) { this.hintT = null; this.hint(); const h: any = this.hintT; if (!h) return; this.cur[h.y][h.x] = this.sol[h.y][h.x]; this.hintT = null; this.moves++; this.movesAll++; BT().AU.sfx('blip', 1100 + i * 120); if (this.power()) this.win(); } this.hints = 0; }
  hint() { if (this.won) return '这一块已经修好了，按空格去下一块。'; const n = this.n; const wrong = (x: number, y: number) => this.cur[y][x] !== this.sol[y][x];
    if (this.hintT && !wrong(this.hintT.x, this.hintT.y)) this.hintT = null;
    if (this.hintT && this.hintT.lv === 2) return `第 ${this.hintT.y + 1} 行第 ${this.hintT.x + 1} 列：转成虚线画的那个样子。`;
    if (this.hintT && this.hintT.lv === 1) { this.hintT.lv = 2; this.hints++; this.cx = this.hintT.x; this.cy = this.hintT.y; return `第 ${this.hintT.y + 1} 行第 ${this.hintT.x + 1} 列：转成虚线画的那个样子。`; }
    // pick a wrong tile that touches the powered part, so the hint moves the current forward
    let pick: number[] | null = null; for (let y = 0; y < n && !pick; y++) for (let x = 0; x < n && !pick; x++) if (wrong(x, y) && (this.lit[y][x] || CD.some(([dx, dy]) => this.lit[y + dy]?.[x + dx]))) pick = [x, y];
    if (!pick) for (let y = 0; y < n && !pick; y++) for (let x = 0; x < n && !pick; x++) if (wrong(x, y)) pick = [x, y];
    if (!pick) return '每一块都转对了，看看还有没有没亮的灯泡。'; this.hintT = { x: pick[0], y: pick[1], lv: 1 }; this.hints++; this.cx = pick[0]; this.cy = pick[1];
    return `看看第 ${pick[1] + 1} 行第 ${pick[0] + 1} 列（闪烁的那块），它的方向不对。还想不出来就再按一次 H。`; }
  win() { const bt = BT(); this.won = true; this.flash = 1; celebrate((this as any).sc, false); const st = Math.max(1, (this.moves <= this.par + 2 ? 3 : this.moves <= this.par * 1.6 + 2 ? 2 : 1) - Math.floor(this.hints / 2)); this.stars[this.step] = st; bt.AU.sfx('win', 1); bt.AU.sfx('sparkle', .8);
    this.tip.setText('✔ 通电了！' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n用了 ' + this.moves + ' 下（最少 ' + this.par + ' 下）' + (this.hints ? ' · 提示 ' + this.hints + ' 次' : '') + '\n\n' + (this.step < this.last ? '按空格去下一块' : '按空格完成'));
    if (this.step >= this.last) { const bt2 = BT(); if (bt2.sub) bt2.sub.set('circStep', 0); } }
  finishing = false;
  async finish() { if (this.finishing) return; this.finishing = true; const bt = BT(), sc = this.sc; sc.done.pid = true; sc.advance(14); const tot = this.stars.reduce((a, b) => a + (b || 0), 0); if (tot >= 9) bt.addAch('pid'); bt.coins(5 + tot * 2);
    bt.UI.toast('电路板修好了', '★ ' + tot + ' / ' + (this.last + 1) * 3 + ' · 一共转了 ' + this.movesAll + ' 下');
    await new Promise(res => sc.time.delayedCall(800, res)); this.onDone?.();
    await bt.say(['|最后一块电路板接通的那一刻，实验室天花板上那串坏了好几天的圣诞灯，一盏接一盏地亮了起来。', '|红的、绿的、金的，一路亮到门口。', 'me|……好了。这下真的可以走了。']); }
  update(dt: number) { const I = inp(this.sc), sc = this.sc; this.flash = Math.max(0, this.flash - dt);
    // (inp() has already read the Esc key this frame: asking for it a second time always says no, which is why Esc did nothing here)
    if (I.exit && !this.finishing) { if (!this.won) { this.onDone?.(); return; } if (this.step < this.last) { BT().sub && BT().sub.set('circStep', this.step + 1); this.onDone?.(); } else this.finish(); return; } const cw = I.run, ccw = sc.jd('K');
    if (this.won) { if (I.next) { if (this.step < this.last) this.setStep(this.step + 1); else this.finish(); } this.draw(); return; }
    if (I.left) this.cx = (this.cx + this.n - 1) % this.n; if (I.right) this.cx = (this.cx + 1) % this.n; if (I.up) this.cy = (this.cy + this.n - 1) % this.n; if (I.down) this.cy = (this.cy + 1) % this.n;
    if (cw) this.turn(this.cx, this.cy, 1); if (ccw) this.turn(this.cx, this.cy, -1); if (sc.jd('R')) { const s = this.step; this.setStep(s); }
    this.draw(); }
  draw() { const g = this.P.g, n = this.n, c = this.cell, t = this.sc.time.now / 1000; g.clear();
    g.fillStyle(0x0f3a2a, 1).fillRoundedRect(this.ox - 24, this.oy - 24, c * n + 48, c * n + 48, 18); g.lineStyle(3, 0x2a6a4a, 1).strokeRoundedRect(this.ox - 24, this.oy - 24, c * n + 48, c * n + 48, 18);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = this.ox + x * c, Y = this.oy + y * c, m = this.cur[y][x], on = this.lit[y][x], mx = X + c / 2, my = Y + c / 2;
      g.fillStyle(0x14503a, 1).fillRoundedRect(X + 3, Y + 3, c - 6, c - 6, 10);
      const col = on ? (this.won ? [0xffd47a, 0xff7a8a, 0x9affb0, 0x8ad8ff][(x + y + Math.floor(t * 4)) % 4] : 0xffd47a) : 0x6a8a7a, w = Math.max(6, c * .14);
      if (on) { g.lineStyle(w + 8, col, .18); for (let d = 0; d < 4; d++) if (m & (1 << d)) g.lineBetween(mx, my, mx + CD[d][0] * c / 2, my + CD[d][1] * c / 2); }
      g.lineStyle(w, col, 1); for (let d = 0; d < 4; d++) if (m & (1 << d)) g.lineBetween(mx, my, mx + CD[d][0] * c / 2, my + CD[d][1] * c / 2);
      g.fillStyle(col, 1).fillCircle(mx, my, w * .7);
      const deg = [1, 2, 4, 8].filter(b => m & b).length;
      if (x === this.src[0] && y === this.src[1]) { g.fillStyle(0xffc83a, 1).fillRoundedRect(mx - c * .28, my - c * .18, c * .56, c * .36, 6); g.fillStyle(0x2a1a0a, 1).fillRect(mx + c * .28, my - c * .07, c * .06, c * .14); g.fillStyle(0x2a1a0a, 1).fillRect(mx - c * .12, my - c * .03, c * .1, c * .06); }
      else if (deg === 1) { const r = c * .2; g.fillStyle(on ? 0xfff3b0 : 0x3a4a44, 1).fillCircle(mx, my, r); if (on) { g.fillStyle(0xffe27a, .25 + .15 * Math.sin(t * 6 + x)).fillCircle(mx, my, r * 1.9); } g.lineStyle(3, 0x2a3a34, 1).strokeCircle(mx, my, r); } }
    if (!this.won) { const X = this.ox + this.cx * c, Y = this.oy + this.cy * c; g.lineStyle(5, 0xffffff, .5 + .4 * Math.sin(t * 6)).strokeRoundedRect(X + 2, Y + 2, c - 4, c - 4, 12); }
    if (this.hintT && !this.won) { const hx = this.hintT.x, hy = this.hintT.y, X = this.ox + hx * c, Y = this.oy + hy * c, mx = X + c / 2, my = Y + c / 2;
      if (this.cur[hy][hx] === this.sol[hy][hx]) this.hintT = null; else { g.lineStyle(6, 0x9affb0, .5 + .5 * Math.sin(t * 8)).strokeRoundedRect(X + 1, Y + 1, c - 2, c - 2, 12);
        if (this.hintT.lv === 2) { const m = this.sol[hy][hx]; for (let d = 0; d < 4; d++) if (m & (1 << d)) { const ex = mx + CD[d][0] * c / 2, ey = my + CD[d][1] * c / 2; for (let q = 0; q < 5; q++) { const a = q / 5, b = (q + .5) / 5; g.lineStyle(Math.max(4, c * .08), 0x9affb0, .95).lineBetween(mx + (ex - mx) * a, my + (ey - my) * a, mx + (ex - mx) * b, my + (ey - my) * b); } } } } }
    if (this.flash > 0) { g.fillStyle(0xffe7b0, this.flash * .25).fillRoundedRect(this.ox - 24, this.oy - 24, c * n + 48, c * n + 48, 18); }
    const lit = this.lit.flat().filter(Boolean).length, bulbs = this.cur.flat().filter((m, i) => [1, 2, 4, 8].filter(b => m & b).length === 1 && !(i % n === this.src[0] && Math.floor(i / n) === this.src[1])).length;
    const litB = this.cur.flat().filter((m, i) => [1, 2, 4, 8].filter(b => m & b).length === 1 && this.lit[Math.floor(i / n)][i % n] && !(i % n === this.src[0] && Math.floor(i / n) === this.src[1])).length;
    this.info.setText('第 ' + (this.step + 1) + ' / ' + (this.last + 1) + ' 块\n通电 ' + lit + ' / ' + n * n + ' 格\n灯泡亮了 ' + litB + ' / ' + bulbs + '\n转了 ' + this.moves + ' 下（最少 ' + this.par + ' 下）' + (this.hints ? '\n用了提示 ' + this.hints + ' 次' : ''));
    // stack the side texts so they never overlap, whatever their length (Chinese or English)
    this.info.y = Math.max(470, this.ask.y + this.ask.height + 26); this.tip.y = this.info.y + this.info.height + 22; }
  destroy() { BT().touchLabels && BT().touchLabels(LAB_TL); this.sc.input.off('pointerdown', this.pd); if (this.noMenu) this.sc.game.canvas.removeEventListener('contextmenu', this.noMenu); this.P.destroy(); }
}

// ---------- TurtleBot · Christmas delivery: a little programming puzzle (Lightbot style) ----------
// Collect the gifts, end on the charging dock. Later levels add a subroutine P (write it once, call it many times)
// and ice tiles that make the robot slide until something stops it. Three stars per level.
type BLv = { name: string; m: string[]; max: number; pmax?: number; par: number; tip: string };
const BLVS: BLv[] = [
  { name: '热身', m: ['...###.', '##..#.#', '#.g....', '.g#...#', '..S..D.'], max: 14, par: 14, tip: '两份礼物，主程序只有 14 格，刚好够用——一步都不能浪费。↑ 前进 · ← → 原地转向。' },
  { name: '绕路', m: ['.#~g#..', '#~SD##.', '.g#..~.', '#.g....', '#.~.###'], max: 16, par: 16, tip: '冰面（浅蓝）会一直滑到被挡住为止。主程序 16 格，正好是最短路线的长度。' },
  { name: '函数 P', m: ['...D.Sg', '..g##..', '#...#g.', '..#....', '.......'], max: 8, pmax: 3, par: 11, tip: '主程序只有 8 格！把重复的那段动作写进 P（按 C 切到 P 那一行），主程序里按 F 调用它。' },
  { name: '冰面', m: ['~.#..S.', 'g.D.#..', '.~...~#', '.~..g.~', 'g.~.#..'], max: 8, pmax: 3, par: 11, tip: '冰面上会一直滑。主程序 8 格，P 3 格——先找出路线里重复的那一小段。' },
  { name: '三份礼物', m: ['#..g..#', '....#.#', '.g#....', 'D...S.#', '..g....'], max: 9, pmax: 4, par: 13, tip: '三份礼物，主程序 9 格，P 4 格。P 不一定要写成「一整段路」，也可以是「走两步再拐弯」。' },
  { name: '冰之迷宫', m: ['..g.g.~', '.#.~..D', '.~#.#S~', '......~', '.g..~..'], max: 10, pmax: 4, par: 14, tip: '冰面加墙，主程序 10 格，P 4 格。滑行会帮你省很多步——前提是你知道它会停在哪。' },
  { name: '四份礼物', m: ['#.g.D..', 'g..~..#', '....~.#', 'g~#~.S.', 'g.#....'], max: 10, pmax: 5, par: 15, tip: '四份礼物，主程序 10 格，P 5 格。先在纸上画出路线，再找重复。' },
  { name: '终极快递', m: ['....S..', '..#g#..', '.g...g.', '.g.....', '....D..'], max: 10, pmax: 4, par: 14, tip: '最后一关：四份礼物，主程序 10 格，P 4 格。最短的写法只有一种思路，想通了就很漂亮。' },
];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const BOT_SOL = [['LLFRFFRFFFFRFF', ''], ['LLFLFFLFFLFFFLLF', ''], ['PPLPPLPP', 'FRF'], ['PPLFPPFP', 'RFF'], ['PPFPFPLPF', 'FLFF'], ['LPFFPFPFFP', 'FFLF'], ['LFPPLPRFFF', 'FLFFF'], ['PPFPFRFPLP', 'FRFF']];
class BotGame implements Mini {
  sc: Lab; P: Panel; order = guestStop() ? [2] : BLVS.map((_, i) => i); lv = 0; main: string[] = []; sub: string[] = []; row = 0; run: { x: number; y: number; d: number }[] = []; ri = -1; t = 0; onDone?: () => void;
  bot = { x: 0, y: 0, d: 0, ax: 0, ay: 0, ad: 0 }; got = new Set<string>(); info!: Phaser.GameObjects.Text; title!: Phaser.GameObjects.Text; stars: number[] = []; won = false; trail: [number, number][] = []; pops: any[] = []; flatIdx: [number, number][] = [];
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, 'TurtleBot · 圣诞快递', '↑ 前进 · ← → 转向 · ↓ 删除 · F 调用 P · C 切换行 · J 运行 · Esc 离开');
    this.title = this.P.text(1180, 186, '', 30, '#ffe7b0'); this.info = this.P.text(1180, 236, '', 24, '#dfe8ff', { lineSpacing: 10, wordWrap: { width: 550 } });
    BT().touchLabels && BT().touchLabels({ jump: '运行', act: '离开', dash: '删除', throw: '调用 P', tactic: '切换行', shoot: null, finisher: null, swap: null, swappos: null });
    { const sv = (this.sc as any).botStars || []; this.stars = BLVS.map((_, i) => sv[i] | 0); } this.lv = Math.min(BLVS.length - 1, (BT().sub && BT().sub.get('botLv')) | 0); if (!this.order.includes(this.lv)) this.lv = this.order[0]; this.load(); }
  get L() { return BLVS[this.lv]; }
  cell(x: number, y: number) { const m = this.L.m; return y < 0 || y >= m.length || x < 0 || x >= m[0].length ? '#' : m[y][x]; }
  // after a crash or a wrong stop: show why, then put the robot back where this level starts (the program stays)
  failAt = 0; failMsg = '';
  failBack(msg: string) { this.say(msg); this.failAt = 1.1; this.failMsg = msg; }
  load() { this.failAt = 0; const m = this.L.m; for (let y = 0; y < m.length; y++) for (let x = 0; x < m[y].length; x++) if (m[y][x] === 'S') Object.assign(this.bot, { x, y, d: 0, ax: x, ay: y, ad: 0 }); this.ri = -1; this.got.clear(); this.trail = []; this.say(); }
  gifts() { const r: string[] = []; this.L.m.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'g') r.push(x + ',' + y); })); return r; }
  say(extra = '') { const L = this.L, s = this.stars[this.lv]; this.title.setText(`第 ${this.order.indexOf(this.lv) + 1} / ${this.order.length} 关 · ${L.name}    ${'★'.repeat(s)}${'☆'.repeat(3 - s)}`);
    this.info.setText(((window as any).__EN ? L.tip : L.tip.replace(/(.{18})/g, '$1\n')) + `\n\n主程序 ${this.main.length} / ${L.max}` + (L.pmax ? `    P ${this.sub.length} / ${L.pmax}` : '') + `\n礼物 ${this.got.size} / ${this.gifts().length}    三星：指令 ≤ ${L.par} 且礼物全收` + (extra ? '\n\n' + extra : '')); }
  // expand P calls and simulate, recording every cell (ice slides add several)
  simulate() { const seq: [string, number, number][] = []; this.main.forEach((c, i) => { if (c === 'P') this.sub.forEach((s, j) => seq.push([s, 1, j])); else seq.push([c, 0, i]); });
    const st: { x: number; y: number; d: number; c: string; src: [number, number]; crash?: boolean; gift?: string }[] = []; let { x, y } = this.bot, d = 0; { const m = this.L.m; for (let yy = 0; yy < m.length; yy++) for (let xx = 0; xx < m[yy].length; xx++) if (m[yy][xx] === 'S') { x = xx; y = yy; } }
    for (const [c, r, i] of seq) { if (c === 'L') { d = (d + 3) % 4; st.push({ x, y, d, c, src: [r, i] }); continue; } if (c === 'R') { d = (d + 1) % 4; st.push({ x, y, d, c, src: [r, i] }); continue; }
      let nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (this.cell(nx, ny) === '#') { st.push({ x, y, d, c, src: [r, i], crash: true }); return st; }
      x = nx; y = ny; st.push({ x, y, d, c, src: [r, i] }); while (this.cell(x, y) === '~') { nx = x + DIRS[d][0]; ny = y + DIRS[d][1]; if (this.cell(nx, ny) === '#') break; x = nx; y = ny; st.push({ x, y, d, c: '~', src: [r, i] }); } }
    return st; }
  steps: any[] = [];
  // write the next command of a known answer, dropping anything that does not fit it; run it once it is complete
  helpStep() { if (this.ri >= 0 || this.failAt > 0) return; if (this.pop) { this.pop.t = 0; return; } if (this.won) return; const S = BOT_SOL[this.lv], bt = BT(); let k = 0;
    for (const [arr, want, r] of [[this.sub, S[1], 1], [this.main, S[0], 0]] as [string[], string, number][]) { while (arr.length && !want.startsWith(arr.join(''))) arr.pop(); while (k < 2 && arr.length < want.length) { arr.push(want[arr.length]); this.row = r; k++; } if (k) break; }
    if (k) { bt.AU.sfx('uiHover'); this.say(); return; } this.load(); this.steps = this.simulate(); this.ri = 0; this.t = 0; bt.AU.sfx('uiSelect'); }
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
    this.stars[this.lv] = Math.max(this.stars[this.lv], st); this.won = true; bt.AU.sfx(st === 3 ? 'perfect' : 'coin'); celebrate(sc, st === 3);
    this.say('');
    // a pop-up in the middle of the board: moves on by itself after a few seconds; ↓ keeps you here to try for three stars
    const last = this.lv === this.order[this.order.length - 1];
    this.pop = { t: 3.5, max: 3.5, txt: `✔ 到站！  ${'★'.repeat(st)}${'☆'.repeat(3 - st)}\n` + (st < 3 ? (all ? `三星要 ≤ ${L.par} 条指令，你用了 ${n} 条` : '还有礼物没捡') : '完美！') + (last ? '\n\n空格 继续' : '\n\n空格 进入下一关　·　↓ 留在这关再试') };
    await new Promise<void>(res => { const ev = sc.time.addEvent({ delay: 30, loop: true, callback: () => { const I = inp(sc); if (this.pop) this.pop.t -= .03; if (I.next || !this.pop || this.pop.t <= 0) { ev.remove(); this.pop = null; res(); } else if (!last && (I.down || I.del)) { ev.remove(); this.pop = null; this.won = false; this.load(); res(); } else if (I.exit) { ev.remove(); this.pop = null; res(); } } }); });
    if (!bt.alive(sc.tok) || sc.mini !== this) return; if (!this.won) return; this.won = false;
    if (!last) { this.lv = this.order[this.order.indexOf(this.lv) + 1]; { const b = BT(); if (b.sub) b.sub.set('botLv', this.lv); } this.main = []; this.sub = []; this.row = 0; this.load(); return; }
    const total = this.stars.reduce((a, b) => a + b, 0); (sc as any).botStars = this.stars;
    if (!sc.done.bot) { sc.done.bot = true; bt.addAch('turtle'); sc.advance(4); } bt.coins(total * 2); const tour = guestStop(); this.onDone?.(); if (tour) return;
    await bt.say(['|四台 TurtleBot 背着礼物排队回到了充电桩，绿灯一盏一盏亮起来。', `|总共 ${total} / ${BLVS.length * 3} 颗星。` + (total >= 11 ? '——干净利落，像真的会写代码的人。' : ' 回头还可以再来刷三星。'), 'me|晚安，小家伙们。']); }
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
    if (!this.popTx) this.popTx = this.P.text(640, 500, '', 32, '#ffffff', { align: 'center', lineSpacing: 10 }).setOrigin(.5).setDepth(9410);
    if (this.pop) { const pg = this.P.g; pg.fillStyle(0x050a1c, .6).fillRect(190, 180, 960, 680); pg.fillStyle(0x1c2a5a, 1).fillRoundedRect(330, 360, 620, 280, 24); pg.lineStyle(4, 0xffd47a, 1).strokeRoundedRect(330, 360, 620, 280, 24);
      pg.fillStyle(0x0c1430, 1).fillRoundedRect(370, 600, 540, 14, 7); pg.fillStyle(0x9affb0, 1).fillRoundedRect(370, 600, 540 * Math.max(0, this.pop.t / this.pop.max), 14, 7); this.popTx.setText(this.pop.txt).setVisible(true); } else this.popTx.setVisible(false);
    rowDraw(this.main, this.L.max, 600, 0); if (this.L.pmax) rowDraw(this.sub, this.L.pmax, 600 + Math.ceil(this.L.max / 8) * 58 + 30, 1);
    this.rowLbl = this.rowLbl || [this.P.text(1196, 612, '主', 22, '#ffe7b0'), this.P.text(1200, 0, 'P', 22, '#ff9ac8')]; this.rowLbl[1].setVisible(!!this.L.pmax).setY(612 + Math.ceil(this.L.max / 8) * 58 + 30);
  }
  rowLbl: Phaser.GameObjects.Text[] | null = null; pop: { t: number; max: number; txt: string } | null = null; popTx: Phaser.GameObjects.Text | null = null;
  destroy() { this.P.destroy(); BT().touchLabels && BT().touchLabels(LAB_TL); }
}

// ---------- Robot arm · decorate the tree: forward kinematics first, then switch on inverse kinematics ----------
// FK: ←→ / ↑↓ turn the two joints. IK (press C): move the gripper directly; the game solves the joint angles
// for you and shows them — the same thing the real arm in the lab does. Three ornaments, don't hit the tree.
const ORN = [{ k: 'ball', n: '红色彩球', col: 0xe8403a, gx: 1215, gy: 690 }, { k: 'bell', n: '金色铃铛', col: 0xffd23a, gx: 1395, gy: 600 }, { k: 'star', n: '树顶的星星', col: 0xffe27a, gx: 1300, gy: 400 }];
class ArmGame implements Mini {
  sc: Lab; P: Panel; t1 = 1.4; t2 = -1.9; grip = false; ik = false; ikUsed = false; base = { x: 820, y: 830 }; L1 = 360; L2 = 330; onDone?: () => void; info!: Phaser.GameObjects.Text; head!: Phaser.GameObjects.Text;
  items: { k: string; n: string; col: number; gx: number; gy: number; x: number; y: number; held: boolean; placed: boolean }[] = []; time = 0; bumps = 0; flash = 0; done = false;
  constructor(sc: Lab) { this.sc = sc; this.P = new Panel(sc, '机械臂 · 装饰圣诞树', 'FK：←→ 肩关节 · ↑↓ 肘关节    IK：方向键直接移动夹爪    C 切换 FK / IK · J 夹 / 放 · Esc 离开');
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
      if (!this.grip && held) { held.held = false; if (Math.hypot(e2.x - held.gx, e2.y - held.gy) < 46) { held.placed = true; held.x = held.gx; held.y = held.gy; bt.AU.sfx('perfect', .7); bt.bark(`${held.n}挂上去了！`); if (this.items.every(o => o.placed)) this.win(); } else { held.x = 1000 + this.items.indexOf(held) * 90; held.y = 812; bt.AU.sfx('miss', .5); } } }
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
