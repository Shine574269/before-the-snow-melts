// More arcade games: a memory card game, Christmas maths olympiad questions, and brain teasers (脑筋急转弯).
import Phaser from 'phaser';
import { icon, TILE_BG, capOf } from './Arcade';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#ffffff', x: any = {}) => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, stroke: '#101830', strokeThickness: 5, ...x });
interface Mini { update(dt: number): void; destroy(): void }

// ---------- 翻牌记忆 · memory: five levels, more pairs, shorter peeks, and from level 4 two cards swap after a miss ----------
const MEM_LV = [{ c: 4, r: 3, peek: 2.2 }, { c: 4, r: 4, peek: 1.8 }, { c: 5, r: 4, peek: 1.5 }, { c: 6, r: 4, peek: 1.2, swap: true }, { c: 6, r: 5, peek: .8, swap: true, swap2: true }];
export class Memory implements Mini {
  s: any; done: any; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text; lv = 0; cards: { k: number; up: boolean; got: boolean; flip: number }[] = []; open: number[] = []; cx = 0; cy = 0; cs = 150; ox = 0; oy = 0;
  peek = 0; wait = 0; miss = 0; used = 0; score = 0; over = false; between = false; stars: number[] = []; combo = 0;
  constructor(s: any, done: any) { this.s = s; this.done = done; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28, '#ffffff', { lineSpacing: 6 }));
    this.big = s.add.text(W / 2, H / 2, '', F(54, '#ffe7b0', { align: 'center', lineSpacing: 14 })).setOrigin(.5).setBackgroundColor('#140f30f2').setPadding(48, 28, 48, 28).setDepth(5);
    BT().keyLegend && BT().keyLegend('<b>↑↓←→</b> 移动 · <b>J</b> 翻牌 · 也可以直接点 · <b>Esc</b> 退出'); s.input.on('pointerdown', this.click, this); this.deal(); }
  get L() { return MEM_LV[this.lv]; }
  deal() { const L = this.L, n = L.c * L.r / 2, ks: number[] = []; for (let i = 0; i < n; i++) ks.push(i % 8 + (i >= 8 ? 0 : 0), i % 8); // 8 pictures; bigger boards reuse pictures, so look closely at which copy you saw
    Phaser.Utils.Array.Shuffle(ks); this.cards = ks.map(k => ({ k, up: true, got: false, flip: 1 })); this.open = []; this.cs = Math.min(170, Math.floor(760 / L.r)); this.ox = (W - L.c * this.cs) / 2; this.oy = 200 + (780 - L.r * this.cs) / 2; this.cx = 0; this.cy = 0;
    this.peek = L.peek; this.miss = 0; this.used = 0; this.combo = 0; this.between = false; this.big.setText('第 ' + (this.lv + 1) + ' / ' + capOf(this.s, MEM_LV.length) + ' 关\n先记住 ' + L.peek + ' 秒……' + (L.swap ? '\n这一关：翻错以后，有两张牌会偷偷换位置！' : '')); this.s.time.delayedCall(1200, () => this.big.setText('')); }
  click(p: any) { if (this.between) { this.next(); return; } const L = this.L, x = Math.floor((p.x * W / this.s.scale.width - this.ox) / this.cs), y = Math.floor((p.y * H / this.s.scale.height - this.oy) / this.cs); if (x < 0 || y < 0 || x >= L.c || y >= L.r) return; this.cx = x; this.cy = y; this.flip(); }
  flip() { if (this.over || this.between || this.peek > 0 || this.wait > 0) return; const i = this.cy * this.L.c + this.cx, c = this.cards[i]; if (!c || c.up || c.got) return;
    c.up = true; c.flip = 0; this.open.push(i); BT().AU.sfx('flip', 1);
    if (this.open.length === 2) { const [a, b] = this.open; if (this.cards[a].k === this.cards[b].k) { this.cards[a].got = this.cards[b].got = true; this.open = []; this.combo++; this.score += 50 + this.combo * 10; BT().AU.sfx('ding', .8); if (this.combo >= 2) BT().AU.sfx('combo', this.combo);
        if (this.cards.every(q => q.got)) this.clear(); }
      else { this.miss++; this.combo = 0; this.wait = .8; BT().AU.sfx('miss', .3); } } }
  clear() { const n = this.cards.length / 2, st = this.miss <= n * .4 ? 3 : this.miss <= n ? 2 : 1, bonus = Math.max(0, Math.round((n * 6 - this.used) * 10)) + Math.max(0, (n - this.miss) * 30); this.score += bonus; this.stars.push(st);
    this.between = true; const last = this.lv >= capOf(this.s, MEM_LV.length) - 1; this.big.setText('第 ' + (this.lv + 1) + ' 关过了！ ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n翻错 ' + this.miss + ' 次 · 用时 ' + this.used.toFixed(1) + ' 秒 · 奖励 +' + bonus + '\n' + (last ? '' : '按 J / 点击 进入下一关')); BT().AU.sfx('win', 1);
    if (last) { this.over = true; const s = this.stars.reduce((a, b) => a + b, 0); this.done(this.score, (this.lv + 1) + ' 关全部记住了！★ ' + s + ' / ' + (this.lv + 1) * 3); } }
  next() { if (this.over || !this.between) return; this.lv++; this.deal(); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown, L = this.L;
    if (this.between) { if (JD(k.J) || JD(k.SPACE) || JD(k.ENTER)) this.next(); }
    else { if (JD(k.LEFT) || JD(k.A)) this.cx = Math.max(0, this.cx - 1); if (JD(k.RIGHT) || JD(k.D)) this.cx = Math.min(L.c - 1, this.cx + 1); if (JD(k.UP) || JD(k.W)) this.cy = Math.max(0, this.cy - 1); if (JD(k.DOWN) || JD(k.S)) this.cy = Math.min(L.r - 1, this.cy + 1); if (JD(k.J) || JD(k.SPACE)) this.flip();
      if (this.peek > 0 && !this.big.text) { this.peek -= dt; if (this.peek <= 0) this.cards.forEach(c => { c.up = false; c.flip = 0; }); }
      else if (this.peek <= 0) this.used += dt;
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { const [a, b] = this.open; this.cards[a].up = this.cards[b].up = false; this.cards[a].flip = this.cards[b].flip = 0; this.open = [];
          if (L.swap) { const hid = this.cards.map((c, i) => i).filter(i => !this.cards[i].got); if (hid.length >= 2) { for (let rep = 0; rep < ((L as any).swap2 ? 2 : 1); rep++) { const [p, q] = Phaser.Utils.Array.Shuffle(hid.slice()).slice(0, 2); [this.cards[p], this.cards[q]] = [this.cards[q], this.cards[p]]; } BT().UI && BT().UI.toast('有两张牌换了位置', '记忆要更新了'); } } } } }
    this.big.setVisible(this.big.text !== '');
    const g = this.g, cs = this.cs; g.clear(); g.fillStyle(0x16123a, 1).fillRoundedRect(this.ox - 20, this.oy - 20, L.c * cs + 40, L.r * cs + 40, 24);
    this.cards.forEach((c, i) => { c.flip = Math.min(1, c.flip + dt * 6); const x = this.ox + (i % L.c) * cs + cs / 2, y = this.oy + Math.floor(i / L.c) * cs + cs / 2, w = (cs - 16) * Math.abs(Math.cos((1 - c.flip) * Math.PI / 2)) || 2, h = cs - 16;
      g.fillStyle(0x000000, .3).fillRoundedRect(x - w / 2 + 4, y - h / 2 + 6, w, h, 14);
      if (c.up || c.got) { g.fillStyle(TILE_BG[c.k % TILE_BG.length], c.got ? .55 : 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14); if (c.flip > .5) icon(g, c.k, x, y, cs / 130 * (c.got ? .8 : 1)); }
      else { g.fillStyle(0x3a5aa8, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14); g.lineStyle(4, 0xffffff, .5).strokeRoundedRect(x - w / 2 + 8, y - h / 2 + 8, w - 16, h - 16, 10); if (w > 40) { g.fillStyle(0xffffff, .7).fillCircle(x, y, 10); } } });
    if (!this.between) g.lineStyle(6, 0xffd47a, 1).strokeRoundedRect(this.ox + this.cx * cs + 4, this.oy + this.cy * cs + 4, cs - 8, cs - 8, 16);
    this.t.setText(`翻牌记忆 · 第 ${this.lv + 1} / ${capOf(this.s, MEM_LV.length)} 关    ${this.peek > 0 ? '记住它们！' + Math.ceil(this.peek) : '翻错 ' + this.miss + ' 次 · 用时 ' + this.used.toFixed(1) + ' 秒'}    分数 ${this.score}${this.combo >= 2 ? '    连对 ×' + this.combo : ''}\n翻开两张一样的就消掉 · 翻错越少、越快分越高 · ${this.stars.map(n => '★'.repeat(n) + '☆'.repeat(3 - n)).join(' ')}`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.t.destroy(); this.big.destroy(); }
}

// ---------- quiz games: maths olympiad questions and brain teasers ----------
type Q = { q: string; o: string[]; a: number; why: string };
// answers checked by hand (and the arithmetic by script); option 0 in each list is the right one, shuffled on screen
export const MATH: Q[][] = [
  [{ q: '圣诞老人的队伍里有驯鹿和小精灵，一共 10 个头、32 条腿。驯鹿有几只？', o: ['6', '4', '5', '8'], a: 0, why: '假设 10 个都是小精灵，只有 20 条腿；每把一个换成驯鹿多 2 条腿，差 12 条，所以驯鹿 6 只。' },
   { q: '一条 40 米长的路，每隔 5 米种一棵圣诞树，两头都种。一共种几棵？', o: ['9', '8', '10', '7'], a: 0, why: '40 ÷ 5 = 8 个间隔，两头都种，棵数 = 间隔数 + 1 = 9。' },
   { q: '把 1 到 20 写在礼物标签上，一共写了多少个数字「1」？', o: ['12', '11', '10', '13'], a: 0, why: '个位是 1：1、11 共 2 个；十位是 1：10～19 共 10 个；合起来 12 个（11 里有两个 1）。' },
   { q: '一个数乘 3 再加 4 等于 70，这个数是多少？', o: ['22', '24', '21', '23'], a: 0, why: '倒着算：70 − 4 = 66，66 ÷ 3 = 22。' },
   { q: '一盒巧克力，Dream 先吃了一半，你又吃了剩下的一半，还剩 6 块。原来有几块？', o: ['24', '12', '18', '30'], a: 0, why: '倒推：你吃之前有 6 × 2 = 12 块，Dream 吃之前有 12 × 2 = 24 块。' }],
  [{ q: '圣诞彩灯按「红、黄、绿、蓝、白」的顺序循环亮。第 2026 盏是什么颜色？', o: ['红', '黄', '白', '蓝'], a: 0, why: '5 个一循环，2026 ÷ 5 = 405 余 1，余 1 就是每组第一个：红。' },
   { q: '爸爸今年 36 岁，儿子 8 岁。几年后爸爸的年龄正好是儿子的 3 倍？', o: ['6 年', '4 年', '8 年', '10 年'], a: 0, why: '年龄差永远是 28 岁。爸爸是儿子 3 倍时，差是儿子的 2 倍，儿子 14 岁，14 − 8 = 6 年后。' },
   { q: '两架雪橇从相距 120 千米的两地同时相向出发，每小时分别走 25 千米和 35 千米。几小时后相遇？', o: ['2 小时', '3 小时', '4 小时', '1.5 小时'], a: 0, why: '每小时一共靠近 25 + 35 = 60 千米，120 ÷ 60 = 2 小时。' },
   { q: '圣诞袜里有红、绿、白三种颜色的糖各 10 颗。闭着眼睛至少摸几颗，才能保证有两颗同色？', o: ['4 颗', '3 颗', '2 颗', '11 颗'], a: 0, why: '抽屉原理：最倒霉的情况是前 3 颗颜色都不同，第 4 颗一定和其中一颗同色。' },
   { q: '1 + 2 + 3 + …… + 100 = ？', o: ['5050', '5000', '5100', '4950'], a: 0, why: '首尾配对：1 + 100、2 + 99……每对都是 101，一共 50 对，101 × 50 = 5050。' }],
  [{ q: '大礼盒每盒装 5 块饼干，小礼盒每盒装 3 块。12 个盒子一共装了 46 块。大礼盒有几个？', o: ['5', '6', '4', '7'], a: 0, why: '假设全是小盒：12 × 3 = 36 块，少了 10 块；每换一个大盒多 2 块，10 ÷ 2 = 5 个大盒。' },
   { q: '找规律：1，1，2，3，5，8，13，？', o: ['21', '18', '20', '26'], a: 0, why: '每个数都是前两个数的和（斐波那契数列）：8 + 13 = 21。' },
   { q: '圣诞派对上有 8 个人，每两个人都碰一次杯。一共碰几次？', o: ['28', '56', '16', '36'], a: 0, why: '每人和另外 7 人碰，8 × 7 = 56，但每次碰杯被两个人各算了一次，56 ÷ 2 = 28。' },
   { q: '包一锅饺子，Dream 一个人要 6 小时，你一个人要 3 小时。两人一起包要几小时？', o: ['2 小时', '4.5 小时', '3 小时', '1.5 小时'], a: 0, why: 'Dream 每小时包 1/6，你每小时包 1/3，一起每小时 1/6 + 1/3 = 1/2，所以要 2 小时。' },
   { q: '用 1、2、3、4 四张数字卡，能组成多少个没有重复数字的三位数？', o: ['24', '12', '64', '36'], a: 0, why: '百位 4 种选法，十位剩 3 种，个位剩 2 种：4 × 3 × 2 = 24。' }],
];
export const RIDDLE: Q[][] = [
  [{ q: '什么东西越洗越脏？', o: ['水', '毛巾', '盘子', '袜子'], a: 0, why: '东西洗干净了，脏的是洗过的水。' },
   { q: '什么人一年只上一天班？', o: ['圣诞老人', '守夜人', '烟花师傅', '邮递员'], a: 0, why: '他只在平安夜出门送礼物。' },
   { q: '什么动物最没有方向感？', o: ['麋鹿', '企鹅', '蜗牛', '海鸥'], a: 0, why: '麋鹿 = 「迷路」。' },
   { q: '一只鸡和一只鹅一起放进冰箱，鸡冻死了，鹅却活得好好的。为什么？', o: ['那是只企鹅', '鹅的毛更厚', '鹅在冰箱门上', '鸡太小了'], a: 0, why: '企鹅也是「鹅」，而且不怕冷。' }],
  [{ q: '小明的妈妈有三个儿子：老大叫大毛，老二叫二毛，老三叫什么？', o: ['小明', '三毛', '四毛', '小毛'], a: 0, why: '题目一开头就说了，是「小明的妈妈」。' },
   { q: '一年里哪个月有 28 天？', o: ['每个月都有', '只有二月', '二月和八月', '一个都没有'], a: 0, why: '每个月都至少有 28 天。' },
   { q: '冬天开得最多的是什么花？', o: ['雪花', '梅花', '水仙花', '圣诞花'], a: 0, why: '一下雪，满天都是。' },
   { q: '什么路最窄？', o: ['冤家路窄', '小巷', '独木桥', '下水道'], a: 0, why: '成语「冤家路窄」。' }],
  [{ q: '什么东西天气越热，它爬得越高？', o: ['温度计里的液柱', '藤蔓', '太阳', '风筝'], a: 0, why: '天气越热，温度计的读数越高。' },
   { q: '一个人从飞机上跳下来，没带降落伞，却一点事都没有。为什么？', o: ['飞机停在地上', '他跳进了雪堆', '他会飞', '他穿了羽绒服'], a: 0, why: '飞机还没起飞呢。' },
   { q: '什么东西有很多牙齿，却从来不咬人？', o: ['梳子', '拉链', '齿轮', '鲨鱼玩偶'], a: 0, why: '梳子的「齿」只梳头发。' },
   { q: '什么时候 1 + 1 不等于 2？', o: ['算错的时候', '在晚上', '在英国', '下雪的时候'], a: 0, why: '只要算错了，1 + 1 就不等于 2。' }],
];
export class Quiz implements Mini {
  s: any; done: any; set: Q[][]; title: string; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; qt: Phaser.GameObjects.Text; ops: Phaser.GameObjects.Text[] = []; why: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text;
  lv = 0; qi = 0; order: number[] = []; sel = 0; answered = -1; tl = 0; limit = 25; score = 0; right = 0; total = 0; over = false; between = false; lvRight = 0; streak = 0;
  constructor(s: any, done: any, set: Q[][], title: string, limit: number) { this.s = s; this.done = done; this.set = set; this.title = title; this.limit = limit; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28, '#ffffff', { lineSpacing: 6 }));
    this.qt = s.add.text(W / 2, 300, '', F(42, '#ffffff', { align: 'center', wordWrap: { width: 1500, useAdvancedWrap: true }, lineSpacing: 12 })).setOrigin(.5);
    for (let i = 0; i < 4; i++) this.ops.push(s.add.text(0, 0, '', F(36, '#1a1a2a', { strokeThickness: 0, align: 'center', wordWrap: { width: 640, useAdvancedWrap: true } })).setOrigin(.5).setDepth(2));
    this.why = s.add.text(W / 2, 900, '', F(30, '#ffe7b0', { align: 'center', wordWrap: { width: 1600, useAdvancedWrap: true }, lineSpacing: 8 })).setOrigin(.5);
    this.big = s.add.text(W / 2, H / 2, '', F(54, '#ffe7b0', { align: 'center', lineSpacing: 14 })).setOrigin(.5).setBackgroundColor('#140f30f2').setPadding(48, 28, 48, 28).setDepth(5);
    BT().keyLegend && BT().keyLegend('<b>1</b>–<b>4</b> 或 <b>↑↓←→</b> + <b>J</b> 选答案 · 也可以直接点 · 答完按 <b>J</b> 下一题 · <b>Esc</b> 退出'); s.input.on('pointerdown', this.click, this); this.startLv(); }
  get Q() { return this.set[this.lv][this.qi]; }
  startLv() { this.qi = 0; this.lvRight = 0; this.between = false; this.big.setText(this.title + ' · 第 ' + (this.lv + 1) + ' / ' + capOf(this.s, this.set.length) + ' 轮\n' + ['热身', '进阶', '挑战'][this.lv] + ' · ' + this.set[this.lv].length + ' 题'); this.s.time.delayedCall(1300, () => { this.big.setText(''); this.ask(); }); this.answered = -2; }
  ask() { this.order = Phaser.Utils.Array.Shuffle([0, 1, 2, 3]); this.sel = 0; this.answered = -1; this.tl = Math.round(this.limit * [1, .8, .6][this.lv] || this.limit); this.why.setText(''); }
  pos(i: number) { return { x: W / 2 + (i % 2 ? 360 : -360), y: 560 + Math.floor(i / 2) * 150 }; }
  click(p: any) { if (this.between) { this.nextLv(); return; } const x = p.x * W / this.s.scale.width, y = p.y * H / this.s.scale.height;
    if (this.answered >= 0) { this.next(); return; } for (let i = 0; i < 4; i++) { const q = this.pos(i); if (Math.abs(x - q.x) < 330 && Math.abs(y - q.y) < 62) { this.sel = i; this.answer(i); } } }
  answer(i: number) { if (this.answered !== -1 || this.over) return; this.answered = i; this.total++; const ok = this.order[i] === this.Q.a, bt = BT();
    if (ok) { this.right++; this.lvRight++; this.streak++; const pts = 100 + Math.round(this.tl * 6) + Math.min(5, this.streak) * 20; this.score += pts; bt.AU.sfx('ding', 1); if (this.streak >= 2) bt.AU.sfx('combo', this.streak); this.why.setText('✓ 答对了 +' + pts + '\n' + this.Q.why + '\n（按 J / 点一下 继续）'); }
    else { this.streak = 0; bt.AU.sfx('miss', .5); this.why.setText('✗ 正确答案是「' + this.Q.o[this.Q.a] + '」\n' + this.Q.why + '\n（按 J / 点一下 继续）'); } }
  next() { if (this.answered < 0) return; this.qi++; if (this.qi < this.set[this.lv].length) { this.ask(); return; }
    const n = this.set[this.lv].length, st = this.lvRight >= n ? 3 : this.lvRight >= n - 1 ? 2 : this.lvRight >= Math.ceil(n / 2) ? 1 : 0; const last = this.lv >= capOf(this.s, this.set.length) - 1; this.between = true; this.answered = -2; this.why.setText('');
    this.big.setText('第 ' + (this.lv + 1) + ' 轮：答对 ' + this.lvRight + ' / ' + n + '  ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n' + (last ? '' : '按 J / 点击 进入下一轮'));
    if (last) { this.over = true; this.done(this.score, '一共答对 ' + this.right + ' / ' + this.total + ' 题'); } }
  nextLv() { if (this.over || !this.between) return; this.lv++; this.startLv(); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown;
    if (this.between) { if (JD(k.J) || JD(k.SPACE) || JD(k.ENTER)) this.nextLv(); }
    else if (this.answered === -1) { this.tl = Math.max(0, this.tl - dt); [k.ONE, k.TWO, k.THREE, k.FOUR].forEach((q: any, i: number) => { if (q && JD(q)) { this.sel = i; this.answer(i); } });
      if (JD(k.LEFT) || JD(k.A)) this.sel = this.sel % 2 ? this.sel - 1 : this.sel; if (JD(k.RIGHT) || JD(k.D)) this.sel = this.sel % 2 ? this.sel : this.sel + 1; if (JD(k.UP) || JD(k.W)) this.sel = this.sel >= 2 ? this.sel - 2 : this.sel; if (JD(k.DOWN) || JD(k.S)) this.sel = this.sel >= 2 ? this.sel : this.sel + 2;
      if (JD(k.J) || JD(k.SPACE) || JD(k.ENTER)) this.answer(this.sel); if (this.tl <= 0) { this.answered = 9; this.total++; this.streak = 0; BT().AU.sfx('miss', .5); this.why.setText('⏰ 时间到！正确答案是「' + this.Q.o[this.Q.a] + '」\n' + this.Q.why + '\n（按 J / 点一下 继续）'); } }
    else if (this.answered >= 0) { if (JD(k.J) || JD(k.SPACE) || JD(k.ENTER)) this.next(); }
    this.big.setVisible(this.big.text !== '');
    const g = this.g; g.clear(); const show = this.answered !== -2 && !this.between;
    this.qt.setText(show ? (this.qi + 1) + '. ' + this.Q.q : '').setVisible(show);
    for (let i = 0; i < 4; i++) { const p = this.pos(i), o = this.ops[i]; o.setVisible(show); if (!show) continue; const oi = this.order[i], isA = oi === this.Q.a, done = this.answered !== -1;
      const col = done ? (isA ? 0x8affb0 : i === this.answered ? 0xff9a9a : 0xd8d4e8) : i === this.sel ? 0xffe7a0 : 0xf4f0ff;
      g.fillStyle(0x000000, .3).fillRoundedRect(p.x - 330, p.y - 56, 660, 120, 20); g.fillStyle(col, 1).fillRoundedRect(p.x - 330, p.y - 62, 660, 120, 20); if (i === this.sel && !done) g.lineStyle(6, 0xffd47a, 1).strokeRoundedRect(p.x - 334, p.y - 66, 668, 128, 22);
      o.setText((i + 1) + '　' + this.Q.o[oi]).setPosition(p.x, p.y); }
    if (show && this.answered === -1) { const u = this.tl / Math.max(1, Math.round(this.limit * [1, .8, .6][this.lv] || this.limit)); g.fillStyle(0x2a2458, 1).fillRoundedRect(W / 2 - 500, 440, 1000, 14, 7); g.fillStyle(u > .3 ? 0x8affb0 : 0xff8a8a, 1).fillRoundedRect(W / 2 - 500, 440, 1000 * u, 14, 7); }
    this.t.setText(`${this.title} · 第 ${this.lv + 1} / ${capOf(this.s, this.set.length)} 轮 · 第 ${Math.min(this.qi + 1, this.set[this.lv].length)} / ${this.set[this.lv].length} 题    答对 ${this.right}    分数 ${this.score}${this.streak >= 2 ? '    连对 ×' + this.streak : ''}\n答得越快分越高 · 连对有加成`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.t.destroy(); this.qt.destroy(); this.ops.forEach(o => o.destroy()); this.why.destroy(); this.big.destroy(); }
}
