// More arcade games: a memory card game, Christmas maths olympiad questions, and brain teasers (脑筋急转弯).
import { EASY } from '../core';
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
  // guest edition's hint button: turns over a matching pair
  help() { if (this.between) { this.next(); return; } if (this.over || this.wait > 0) return; if (this.peek > 0) { this.big.setText(''); this.peek = .001; return; }
    const f = this.open.length ? this.open[0] : this.cards.findIndex(c => !c.got && !c.up); if (f < 0) return; const g2 = this.cards.findIndex((c, i) => i !== f && !c.got && c.k === this.cards[f].k), at = (i: number) => { this.cx = i % this.L.c; this.cy = Math.floor(i / this.L.c); this.flip(); }; if (!this.open.length) at(f); at(g2); }
  click(p: any) { if (this.between) { this.next(); return; } const L = this.L, x = Math.floor((p.x * W / this.s.scale.width - this.ox) / this.cs), y = Math.floor((p.y * H / this.s.scale.height - this.oy) / this.cs); if (x < 0 || y < 0 || x >= L.c || y >= L.r) return; this.cx = x; this.cy = y; this.flip(); }
  flip() { if (this.over || this.between || this.peek > 0 || this.wait > 0) return; const i = this.cy * this.L.c + this.cx, c = this.cards[i]; if (!c || c.up || c.got) return;
    c.up = true; c.flip = 0; this.open.push(i); BT().AU.sfx('flip', 1);
    if (this.open.length === 2) { const [a, b] = this.open; if (this.cards[a].k === this.cards[b].k) { this.cards[a].got = this.cards[b].got = true; this.open = []; this.combo++; this.score += 50 + this.combo * 10; BT().AU.sfx('ding', .8); if (this.combo >= 2) BT().AU.sfx('combo', this.combo);
        if (this.cards.every(q => q.got)) this.clear(); }
      else { this.miss++; this.combo = 0; this.wait = .8; BT().AU.sfx('miss', .3); } } }
  clear() { const n = this.cards.length / 2, st = this.miss <= n * .4 ? 3 : this.miss <= n ? 2 : 1, bonus = Math.max(0, Math.round((n * 6 - this.used) * 10)) + Math.max(0, (n - this.miss) * 30); this.score += bonus; this.stars.push(st);
    this.between = true; const last = this.lv >= capOf(this.s, MEM_LV.length) - 1; this.big.setText('第 ' + (this.lv + 1) + ' 关过了！ ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n翻错 ' + this.miss + ' 次 · 用时 ' + this.used.toFixed(1) + ' 秒 · 奖励 +' + bonus + '\n' + (last ? '' : '按空格 / 点击 进入下一关')); BT().AU.sfx('win', 1);
    if (last) { this.over = true; const s = this.stars.reduce((a, b) => a + b, 0); this.done(this.score, (this.lv + 1) + ' 关全部记住了！★ ' + s + ' / ' + (this.lv + 1) * 3); } }
  next() { if (this.over || !this.between) return; this.lv++; this.deal(); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown, L = this.L;
    if (this.between) { if (JD(k.SPACE)) this.next(); }
    else { if (JD(k.LEFT) || JD(k.A)) this.cx = Math.max(0, this.cx - 1); if (JD(k.RIGHT) || JD(k.D)) this.cx = Math.min(L.c - 1, this.cx + 1); if (JD(k.UP) || JD(k.W)) this.cy = Math.max(0, this.cy - 1); if (JD(k.DOWN) || JD(k.S)) this.cy = Math.min(L.r - 1, this.cy + 1); if (JD(k.J)) this.flip();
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
  [{ q: '驯鹿、雪橇犬（都是 4 条腿）和小精灵（2 条腿）一共 20 个，72 条腿；驯鹿比雪橇犬多 4 只。驯鹿有几只？', o: ['10', '8', '12', '6'], a: 0, why: '假设 20 个都是小精灵，只有 40 条腿；多出的 32 条腿每只四脚动物多 2 条，所以驯鹿 + 雪橇犬 = 16。和 16、差 4：驯鹿 (16 + 4) ÷ 2 = 10 只。' },
   { q: '2026 年 12 月 25 日是星期五。2027 年 12 月 25 日是星期几？', o: ['星期六', '星期五', '星期日', '星期四'], a: 0, why: '中间隔了 365 天（2027 年不是闰年），365 = 52 × 7 + 1，所以往后推 1 天：星期六。' },
   { q: '从 1 一直写到 100，一共写了多少个数字（数码）？', o: ['192', '190', '189', '200'], a: 0, why: '一位数 9 个写 9 个数码；两位数 90 个写 180 个；100 写 3 个。9 + 180 + 3 = 192。' },
   { q: '一盒圣诞糖，3 颗 3 颗地数余 2，5 颗 5 颗地数余 3，7 颗 7 颗地数余 2。这盒糖最少有几颗？', o: ['23', '38', '53', '128'], a: 0, why: '除以 3 和 7 都余 2，所以是 21 的倍数加 2：2、23、44……其中除以 5 余 3 的最小是 23。' }],
  [{ q: '你和 Dream 在一圈 400 米的冰场上同时同地同向出发，你每分钟滑 220 米，她每分钟滑 180 米。你第一次从后面追上她要几分钟？', o: ['10 分钟', '20 分钟', '8 分钟', '5 分钟'], a: 0, why: '追上就是比她多滑一整圈 400 米；每分钟多 40 米，400 ÷ 40 = 10 分钟。' },
   { q: '一副扑克牌 54 张（含大小王），闭着眼睛至少抽几张，才能保证有 4 张同花色？', o: ['15', '13', '14', '17'], a: 0, why: '最倒霉：先抽到两张王，再每种花色各 3 张，共 2 + 12 = 14 张还凑不齐；再抽一张一定凑齐，所以 15 张。' },
   { q: '1/(1×2) + 1/(2×3) + 1/(3×4) + …… + 1/(99×100) = ？', o: ['99/100', '1', '1/100', '49/50'], a: 0, why: '每一项都能拆开：1/(n(n+1)) = 1/n − 1/(n+1)。中间全部抵消，只剩 1 − 1/100 = 99/100。' },
   { q: '用 0、1、2、3、4 五张数字卡，能组成多少个没有重复数字的三位偶数？', o: ['30', '24', '36', '48'], a: 0, why: '个位是 0：百位 4 种、十位 3 种，12 个；个位是 2 或 4：百位不能是 0 也不能和个位重复，3 种，十位 3 种，每种 9 个，共 18 个。12 + 18 = 30。' }],
];
export const RIDDLE: Q[][] = [
  [{ q: '什么东西，你从里面拿走得越多，它反而越大？', o: ['洞', '雪球', '礼物袋', '气球'], a: 0, why: '洞里的土挖走越多，洞就越大。' },
   { q: '下着大雨，一个人出门没带伞、没戴帽子，头上也没有任何遮挡，可他一根头发都没湿。为什么？', o: ['他是光头', '他跑得很快', '雨是假的', '他坐在车里'], a: 0, why: '没有头发，自然湿不了头发。' },
   { q: '什么东西别人热情地请你吃，你却一点也不想吃？', o: ['闭门羹', '苦瓜', '芥末', '感冒药'], a: 0, why: '「吃闭门羹」就是被拒之门外。' },
   { q: '有一个字，所有人都会把它念错。是哪个字？', o: ['错', '难', '念', '字'], a: 0, why: '「错」这个字，谁念都是「错」。' }],
  [{ q: '什么「书」在书店里永远买不到？', o: ['秘书', '天书', '情书', '日记'], a: 0, why: '秘书是人，不是书。' },
   { q: '什么门永远都关不上？', o: ['球门', '冰箱门', '心门', '旋转门'], a: 0, why: '球门只有框，没有门板。' },
   { q: '你走进一间漆黑的小木屋，手里只有一根火柴。屋里有蜡烛、油灯和壁炉，你最先点燃的是什么？', o: ['火柴', '蜡烛', '壁炉', '油灯'], a: 0, why: '不先点燃火柴，什么都点不着。' },
   { q: '两个爸爸和两个儿子去买圣诞帽，每人一顶，结果只买了三顶。为什么？', o: ['他们是爷爷、爸爸和儿子', '有人不戴帽子', '有一顶是送的', '店里只剩三顶'], a: 0, why: '中间那位既是爸爸又是儿子，一共只有三个人。' }],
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
  startLv() { this.qi = 0; this.lvRight = 0; this.between = false; this.big.setText(this.title + ' · 第 ' + (this.lv + 1) + ' / ' + capOf(this.s, this.set.length) + ' 轮\n' + ['进阶', '挑战'][this.lv] + ' · ' + this.set[this.lv].length + ' 题'); this.s.time.delayedCall(1300, () => { this.big.setText(''); this.ask(); }); this.answered = -2; }
  ask() { this.order = Phaser.Utils.Array.Shuffle([0, 1, 2, 3]); this.sel = 0; this.answered = -1; this.tl = Math.round(this.limit * [1.2, 1][this.lv] || this.limit); this.why.setText(''); }
  pos(i: number) { return { x: W / 2 + (i % 2 ? 360 : -360), y: 560 + Math.floor(i / 2) * 150 }; }
  click(p: any) { if (this.between) { this.nextLv(); return; } const x = p.x * W / this.s.scale.width, y = p.y * H / this.s.scale.height;
    if (this.answered >= 0) { this.next(); return; } for (let i = 0; i < 4; i++) { const q = this.pos(i); if (Math.abs(x - q.x) < 330 && Math.abs(y - q.y) < 62) { this.sel = i; this.answer(i); } } }
  help() { if (this.between) this.nextLv(); else if (this.answered === -1) { this.sel = this.order.indexOf(this.Q.a); this.answer(this.sel); } else if (this.answered >= 0) this.next(); } // guest edition's hint button
  answer(i: number) { if (this.answered !== -1 || this.over) return; this.answered = i; this.total++; const ok = this.order[i] === this.Q.a, bt = BT();
    if (ok) { this.right++; this.lvRight++; this.streak++; const pts = 100 + Math.round(this.tl * 6) + Math.min(5, this.streak) * 20; this.score += pts; bt.AU.sfx('ding', 1); if (this.streak >= 2) bt.AU.sfx('combo', this.streak); this.why.setText('✓ 答对了 +' + pts + '\n' + this.Q.why + '\n（按 J / 点一下 继续）'); }
    else { this.streak = 0; bt.AU.sfx('miss', .5); this.why.setText('✗ 正确答案是「' + this.Q.o[this.Q.a] + '」\n' + this.Q.why + '\n（按 J / 点一下 继续）'); } }
  next() { if (this.answered < 0) return; this.qi++; if (this.qi < this.set[this.lv].length) { this.ask(); return; }
    const n = this.set[this.lv].length, st = this.lvRight >= n ? 3 : this.lvRight >= n - 1 ? 2 : this.lvRight >= Math.ceil(n / 2) ? 1 : 0; const last = this.lv >= capOf(this.s, this.set.length) - 1; this.between = true; this.answered = -2; this.why.setText('');
    this.big.setText('第 ' + (this.lv + 1) + ' 轮：答对 ' + this.lvRight + ' / ' + n + '  ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n' + (last ? '' : '按空格 / 点击 进入下一轮'));
    if (last) { this.over = true; this.done(this.score, '一共答对 ' + this.right + ' / ' + this.total + ' 题'); } }
  nextLv() { if (this.over || !this.between) return; this.lv++; this.startLv(); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown;
    if (this.between) { if (JD(k.SPACE)) this.nextLv(); }
    else if (this.answered === -1) { if (!EASY) this.tl = Math.max(0, this.tl - dt); [k.ONE, k.TWO, k.THREE, k.FOUR].forEach((q: any, i: number) => { if (q && JD(q)) { this.sel = i; this.answer(i); } });
      if (JD(k.LEFT) || JD(k.A)) this.sel = this.sel % 2 ? this.sel - 1 : this.sel; if (JD(k.RIGHT) || JD(k.D)) this.sel = this.sel % 2 ? this.sel : this.sel + 1; if (JD(k.UP) || JD(k.W)) this.sel = this.sel >= 2 ? this.sel - 2 : this.sel; if (JD(k.DOWN) || JD(k.S)) this.sel = this.sel >= 2 ? this.sel : this.sel + 2;
      if (JD(k.J)) this.answer(this.sel); if (this.tl <= 0) { this.answered = 9; this.total++; this.streak = 0; BT().AU.sfx('miss', .5); this.why.setText('⏰ 时间到！正确答案是「' + this.Q.o[this.Q.a] + '」\n' + this.Q.why + '\n（按 J / 点一下 继续）'); } }
    else if (this.answered >= 0) { if (JD(k.SPACE)) this.next(); }
    this.big.setVisible(this.big.text !== '');
    const g = this.g; g.clear(); const show = this.answered !== -2 && !this.between;
    this.qt.setText(show ? (this.qi + 1) + '. ' + this.Q.q : '').setVisible(show);
    for (let i = 0; i < 4; i++) { const p = this.pos(i), o = this.ops[i]; o.setVisible(show); if (!show) continue; const oi = this.order[i], isA = oi === this.Q.a, done = this.answered !== -1;
      const col = done ? (isA ? 0x8affb0 : i === this.answered ? 0xff9a9a : 0xd8d4e8) : i === this.sel ? 0xffe7a0 : 0xf4f0ff;
      g.fillStyle(0x000000, .3).fillRoundedRect(p.x - 330, p.y - 56, 660, 120, 20); g.fillStyle(col, 1).fillRoundedRect(p.x - 330, p.y - 62, 660, 120, 20); if (i === this.sel && !done) g.lineStyle(6, 0xffd47a, 1).strokeRoundedRect(p.x - 334, p.y - 66, 668, 128, 22);
      o.setText(String(this.Q.o[oi])).setPosition(p.x, p.y); }
    if (show && this.answered === -1) { const u = this.tl / Math.max(1, Math.round(this.limit * [1, .8, .6][this.lv] || this.limit)); g.fillStyle(0x2a2458, 1).fillRoundedRect(W / 2 - 500, 440, 1000, 14, 7); g.fillStyle(u > .3 ? 0x8affb0 : 0xff8a8a, 1).fillRoundedRect(W / 2 - 500, 440, 1000 * u, 14, 7); }
    this.t.setText(`${this.title} · 第 ${this.lv + 1} / ${capOf(this.s, this.set.length)} 轮 · 第 ${Math.min(this.qi + 1, this.set[this.lv].length)} / ${this.set[this.lv].length} 题    答对 ${this.right}    分数 ${this.score}${this.streak >= 2 ? '    连对 ×' + this.streak : ''}\n答得越快分越高 · 连对有加成`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.g.destroy(); this.t.destroy(); this.qt.destroy(); this.ops.forEach(o => o.destroy()); this.why.destroy(); this.big.destroy(); }
}

// ---------- 脑筋急转弯 · fill-in brain teasers: type the answer (an HTML box, so Chinese input works); two tries, a hint after the first miss ----------
type FQ = { q: string; a: string[]; hint: string; show: string; why: string };
export const RIDDLE_FILL: FQ[][] = [
  [{ q: '什么东西，你从里面拿走得越多，它反而越大？', a: ['洞', '坑', 'hole', 'pit'], hint: '一个字，地上挖出来的。', show: '洞', why: '洞里的土挖走越多，洞就越大。' },
   { q: '下着大雨，一个人出门没带伞、没戴帽子，头上也没有任何遮挡，可他一根头发都没湿。为什么？', a: ['光头', '秃', '没有头发', '没头发', 'bald', 'nohair'], hint: '问题出在「头发」本身。', show: '他是光头', why: '没有头发，自然湿不了头发。' },
   { q: '什么东西别人热情地「请你吃」，你却一点也不想吃？（三个字）', a: ['闭门羹', '亏', '苦头', '拳头', '耳光', '巴掌', '官司', 'coldshoulder'], hint: '去别人家，门没开……', show: '闭门羹', why: '「吃闭门羹」就是被拒之门外。' },
   { q: '有一个字，所有人都会把它念错。是哪个字？', a: ['错', 'wrong'], hint: '答案就藏在题目里。', show: '错', why: '「错」这个字，谁念都是「错」。' }],
  [{ q: '什么「书」在书店里永远买不到？', a: ['秘书', '遗书', '证书', '天书', 'bookworm', 'bookkeeper'], hint: '它会接电话、排日程。', show: '秘书', why: '秘书是人，不是书。' },
   { q: '什么「门」永远都关不上？', a: ['球门', '足球门', 'goal'], hint: '绿茵场上有两个。', show: '球门', why: '球门只有框，没有门板。' },
   { q: '你走进一间漆黑的小木屋，手里只有一根火柴。屋里有蜡烛、油灯和壁炉，你最先点燃的是什么？', a: ['火柴', 'match'], hint: '别急着看屋里的东西，先看你手里。', show: '火柴', why: '不先点燃火柴，什么都点不着。' },
   { q: '两个爸爸和两个儿子去买圣诞帽，每人一顶，结果只买了三顶。他们一共几个人？是什么关系？', a: ['爷', '祖孙', '三个人', '3个人', '三代', 'grand', 'three', '3'], hint: '中间那个人有两个身份。', show: '三个人：爷爷、爸爸和儿子', why: '中间那位既是爸爸又是儿子，一共只有三个人。' }],
];
export class FillQuiz implements Mini {
  s: any; done: any; set: FQ[][]; g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text; qt: Phaser.GameObjects.Text; why: Phaser.GameObjects.Text; big: Phaser.GameObjects.Text; box: HTMLDivElement; inp: HTMLInputElement;
  lv = 0; qi = 0; tries = 0; state: 'ask' | 'shown' | 'between' | 'intro' | 'over' = 'intro'; tl = 40; score = 0; right = 0; lvRight = 0; streak = 0;
  constructor(s: any, done: any, set: FQ[][]) { this.s = s; this.done = done; this.set = set; this.g = s.add.graphics(); this.t = s.add.text(40, 30, '', F(28, '#ffffff', { lineSpacing: 6 }));
    this.qt = s.add.text(W / 2, 330, '', F(46, '#ffffff', { align: 'center', wordWrap: { width: 1500, useAdvancedWrap: true }, lineSpacing: 14 })).setOrigin(.5);
    this.why = s.add.text(W / 2, 800, '', F(32, '#ffe7b0', { align: 'center', wordWrap: { width: 1600, useAdvancedWrap: true }, lineSpacing: 10 })).setOrigin(.5);
    this.big = s.add.text(W / 2, H / 2, '', F(54, '#ffe7b0', { align: 'center', lineSpacing: 14 })).setOrigin(.5).setBackgroundColor('#140f30f2').setPadding(48, 28, 48, 28).setDepth(5);
    // the answer box sits over the canvas, centred under the question
    const box = this.box = document.createElement('div'); box.className = 'ovl'; box.style.cssText = 'position:fixed;left:50%;top:58%;transform:translate(-50%,-50%);z-index:50;display:none;gap:10px;align-items:center';
    const inp = this.inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 24; inp.placeholder = '在这里输入答案，按回车提交'; inp.autocomplete = 'off';
    inp.style.cssText = 'font:600 ' + (BT().coarse ? 21 : 26) + 'px/1.2 "Fredoka","Kuaile",system-ui,sans-serif;padding:14px 18px;width:' + (BT().coarse ? 'min(420px,48vw)' : 'min(520px,60vw)') + ';border-radius:14px;border:3px solid #ffd47a;background:#fffbe8;color:#2a1a10;outline:none';
    const btn = document.createElement('button'); btn.textContent = '提交'; btn.style.cssText = 'font:700 24px "Fredoka","Kuaile",system-ui,sans-serif;padding:14px 22px;border-radius:14px;border:0;background:#ffd47a;color:#2a1a10;cursor:pointer';
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !(e as any).isComposing) { e.preventDefault(); this.submit(); } else if (e.key === 'Escape' && !(e as any).isComposing) { inp.blur(); s.quitGame(); } });
    if (BT().coarse) { inp.addEventListener('focus', () => { box.style.top = '15%'; }); inp.addEventListener('blur', () => { box.style.top = '58%'; }); } /* above the question, clear of the phone's keyboard */ btn.addEventListener('click', () => this.submit()); box.append(inp, btn); document.body.appendChild(box);
    BT().keyLegend && BT().keyLegend('在框里打字回答 · <b>回车</b> 提交 · 答错一次会给提示，两次机会 · 答完按 <b>J</b> 下一题 · <b>Esc</b> 退出');
    s.input.on('pointerdown', this.click, this); this.startLv(); }
  get Q() { return this.set[this.lv][this.qi]; }
  startLv() { this.qi = 0; this.lvRight = 0; this.state = 'intro'; this.box.style.display = 'none'; this.big.setText('脑筋急转弯 · 第 ' + (this.lv + 1) + ' / ' + capOf(this.s, this.set.length) + ' 轮\n填空题 · ' + this.set[this.lv].length + ' 题'); this.s.time.delayedCall(1300, () => { if (this.state === 'intro') { this.big.setText(''); this.ask(); } }); }
  ask() { this.state = 'ask'; this.tries = 0; this.tl = 40; this.why.setText(''); this.inp.value = ''; this.box.style.display = 'flex'; setTimeout(() => { try { this.inp.focus(); } catch (e) { } }, 50); }
  // guest edition's hint button: fills the right answer in, then moves on
  help() { if (this.state === 'ask') { const A = this.Q.a; this.inp.value = ((window as any).__EN && A.find(a => /^[a-z]/.test(a))) || A[0]; this.submit(); } else this.click(); }
  norm(x: string) { return x.toLowerCase().replace(/[\s，。！？、,.!?"'“”‘’「」：:；;（）()]/g, ''); }
  submit() { if (this.state !== 'ask') return; const v = this.norm(this.inp.value); if (!v) return; const ok = this.Q.a.some(a => v.includes(this.norm(a))), bt = BT();
    if (ok) { const pts = (this.tries ? 60 : 120) + Math.round(this.tl * 4) + Math.min(5, this.streak) * 20; this.score += pts; this.right++; this.lvRight++; this.streak++; bt.AU.sfx('ding', 1); if (this.streak >= 2) bt.AU.sfx('combo', this.streak); this.reveal('✓ 答对了 +' + pts); return; }
    this.tries++; this.streak = 0; bt.AU.sfx('miss', .5);
    if (this.tries >= 2) { this.reveal('✗ 两次都没猜中'); return; }
    this.why.setText('不对哦，再想想。提示：' + this.Q.hint); this.inp.select(); }
  reveal(head: string) { this.state = 'shown'; this.box.style.display = 'none'; try { this.inp.blur(); } catch (e) { } this.why.setText(head + '\n答案：' + this.Q.show + '\n' + this.Q.why + '\n（按 J / 点一下 继续）'); }
  next() { if (this.state !== 'shown') return; this.qi++; if (this.qi < this.set[this.lv].length) { this.ask(); return; }
    const n = this.set[this.lv].length, st = this.lvRight >= n ? 3 : this.lvRight >= n - 1 ? 2 : this.lvRight >= Math.ceil(n / 2) ? 1 : 0, last = this.lv >= capOf(this.s, this.set.length) - 1; this.state = 'between'; this.why.setText('');
    this.big.setText('第 ' + (this.lv + 1) + ' 轮：答对 ' + this.lvRight + ' / ' + n + '  ' + '★'.repeat(st) + '☆'.repeat(3 - st) + '\n' + (last ? '' : '按空格 / 点击 进入下一轮'));
    if (last) { this.state = 'over'; this.done(this.score, '一共猜中 ' + this.right + ' 题'); } }
  click() { if (this.state === 'between') { this.lv++; this.startLv(); } else if (this.state === 'shown') this.next(); }
  update(dt: number) { const k = this.s.keys, JD = Phaser.Input.Keyboard.JustDown; const typing = document.activeElement === this.inp;
    if (!typing && (JD(k.SPACE))) { if (this.state === 'between') { this.lv++; this.startLv(); } else if (this.state === 'shown') this.next(); }
    if (this.state === 'ask') { if (!EASY) this.tl = Math.max(0, this.tl - dt); if (this.tl <= 0) this.reveal('⏰ 时间到'); }
    this.big.setVisible(this.big.text !== ''); const g = this.g; g.clear(); const show = this.state === 'ask' || this.state === 'shown';
    this.qt.setText(show ? (this.qi + 1) + '. ' + this.Q.q : '').setVisible(show);
    if (this.state === 'ask') { const u = this.tl / 40; g.fillStyle(0x2a2050, 1).fillRoundedRect(W / 2 - 400, 470, 800, 16, 8); g.fillStyle(u > .3 ? 0x9affb0 : 0xff8a8a, 1).fillRoundedRect(W / 2 - 400, 470, 800 * u, 16, 8); }
    this.t.setText(`脑筋急转弯 · 第 ${this.lv + 1} / ${capOf(this.s, this.set.length)} 轮 · 第 ${Math.min(this.qi + 1, this.set[this.lv].length)} / ${this.set[this.lv].length} 题    猜中 ${this.right}    分数 ${this.score}${this.streak >= 2 ? '    连对 ×' + this.streak : ''}\n一次猜中分更高 · 答错会给提示`); }
  destroy() { this.s.input.off('pointerdown', this.click, this); this.box.remove(); this.g.destroy(); this.t.destroy(); this.qt.destroy(); this.why.destroy(); this.big.destroy(); }
}
