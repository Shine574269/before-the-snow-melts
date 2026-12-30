// The clock tower's top room: a memory lock that asks whether you remember the journey,
// then an evidence board where you connect clues and testimonies yourself.
import { EASY } from '../core';
import Phaser from 'phaser';
import { pics } from '../art/kit';
import { requireMini } from './Arcade';

const BT = () => (window as any).BT;
const W = 1920, H = 1080;
const F = (s: number, c = '#3a2a1a') => ({ fontFamily: '"Fredoka","Kuaile",sans-serif', fontSize: s + 'px', color: c, align: 'center' as const, wordWrap: { width: 300, useAdvancedWrap: true } });
const ORDER = ['ticket', 'ring', 'musicbox', 'bell', 'soup', 'photo', 'firework', 'glove'];
const NAME: Record<string, string> = { ticket: '两张作废的车票', ring: '捞到的金色小鸭', musicbox: '修好的八音盒', bell: '屋顶的小铃铛', soup: '酸甜苦辣汤', photo: '失焦的极光照片', firework: '没放完的烟花', glove: '一只手套' };
// evidence: clue/testimony ids and the true links between them
const EV: Record<string, { n: string; d: string }> = {
  legend: { n: '钟楼传说', d: '若钟停止跳动，城市将被大雪掩埋' }, watch: { n: '停住的怀表', d: '表针停在凌晨三点十七分' }, huygens: { n: '惠更斯的两座钟', d: '同一根梁上的钟会自己同步' },
  fire: { n: 'Dream 手心的火', d: '今晚之前从没这样过' }, wish: { n: '烟花下的愿望', d: '「要是时间能停在这一刻」' }, gear: { n: '刻蜜蜂的齿轮', d: '从钟楼里掉出来的' },
  lastyear: { n: '九月的纸条', d: '「凌晨对着钟楼说了一句话」' }, blueprint: { n: '钟楼设计图', d: 'Two beats keep time.' },
  guard: { n: '守夜人的证词', d: '九月有个凌晨 03:17，钟停过一下' }, notebook: { n: '值夜记录本', d: '「9 月 20 日 03:17，钟停一秒，旁边有个拖着行李箱的女孩」' }, gran: { n: '奶奶的证词', d: '秋天开始钟总是慢，九月某个凌晨停过' }, busk: { n: '街头艺人的证词', d: '昨晚所有人突然不动了一秒' },
};
const LINKS: [string, string, string][] = [
  ['watch', 'guard', '怀表停住的那一分钟，就是九月那晚钟楼停下的那一分钟。'], ['lastyear', 'guard', '她说「那天钟好像停了一下，还是我记错了」——守夜人的本子证明她没记错。'],
  ['wish', 'lastyear', '今晚的愿望和九月那晚那句话是同一句：让时间停下。'], ['huygens', 'blueprint', '一座钟单独走会停下；设计上它本来就需要两个节拍。'],
  ['legend', 'wish', '传说说的「钟停」，其实是被一个愿望按住了。'], ['notebook', 'lastyear', '记录本里那个拖着行李箱的女孩，就是写纸条的人。'], ['notebook', 'watch', '本子上的时间和怀表停下的时间一模一样。'], ['fire', 'wish', '她的火是从今晚开始出现的——和愿望同一个晚上。'],
];

export class Archive extends Phaser.Scene {
  constructor() { super('Archive'); }
  tok = 0; c!: Phaser.GameObjects.Container; keys: any; prevHeld: Record<string, boolean> = {}; q: string | null = null;
  create() { const bt = BT(); if (!bt.hall && bt.sub) bt.sub.set('at', 'Archive'); bt.AU && bt.AU.play('clue', 1.2); bt.touchLabels && bt.touchLabels({ jump: '确定', shoot: null, dash: null, act: '确定', throw: null, finisher: null, tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>↑↓←→</b> 选择 · <b>空格</b> 确定'); this.tok = bt.tok(); this.keys = this.input.keyboard!.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,J,E,SPACE,ENTER,ONE,TWO,THREE,FOUR', false); const bg = this.add.rectangle(0, 0, W, H, 0x2a1a24).setOrigin(0); pics(this, ['adesk', 'acork'], full => { full('adesk', -1); bg.setVisible(false); }); this.run(); }
  snap(k: string) { const key = 'snap_' + k; if (!this.textures.exists(key)) { const cv = BT().memSnap(k); this.textures.addCanvas(key, cv); } return key; }
  // taps on cards / lanes queue an action, so every lock works on a phone too
  tap(o: any, fn: () => void) { o.setInteractive({ useHandCursor: true }).on('pointerdown', fn); }
  edgeT(a: string) { const v = !!BT().held(a); const w = !!this.prevHeld[a]; this.prevHeld[a] = v; return v && !w; }
  pressAny(): string | null { if (this.q) { const a = this.q; this.q = null; return a; }
    for (const a of ['left', 'right', 'up', 'down']) if (this.edgeT(a)) return a; if (this.edgeT('act') || this.edgeT('shoot') || this.edgeT('jump')) return 'ok';
    const k = this.keys, JD = Phaser.Input.Keyboard.JustDown; for (const [n, ks] of Object.entries({ left: [k.LEFT, k.A], right: [k.RIGHT, k.D], up: [k.UP, k.W], down: [k.DOWN, k.S], ok: [k.SPACE], n1: [k.ONE], n2: [k.TWO], n3: [k.THREE], n4: [k.FOUR] })) if ((ks as any[]).some(q => JD(q))) return n; return null; }
  waiting = false; skipQ = false;
  skipGame() { return this.waiting ? () => { this.skipQ = true; } : null; } // opens the lock you are at; Dream's lines and the reasoning still play
  wait(fn: () => boolean) { this.waiting = true; this.skipQ = false; return new Promise<void>(res => { const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => { if (this.skipQ || fn()) { this.waiting = false; ev.remove(); res(); } } }); }); }
  async run() {
    const bt = BT(), tok = this.tok; await bt.fade(0, .6); if (!bt.alive(tok)) return;
    await bt.say(['|钟楼顶层的门上没有锁孔，只有一圈发光的相框。', 'yao|记忆锁……它在问我们：还记得今晚吗？']); if (!bt.alive(tok)) return;
    let mistakes = 0; mistakes += await this.recognise(); if (!bt.alive(tok)) return; mistakes += await this.melody(); if (!bt.alive(tok)) return; mistakes += await this.order(); if (!bt.alive(tok)) return; mistakes += await this.detail(); if (!bt.alive(tok)) return;
    { this.frame('第五道锁 · 翻牌记忆'); await bt.say(['|最后一圈相框忽然全部翻了过去，背面朝外。', 'yao|它要我们把一样的两两找出来……今晚见过的东西，你记得住吗？', '|（翻牌记忆：先看几秒记住位置，再两张两张翻开，一样的就消掉。完成 5 关开锁。）']); if (!bt.alive(tok)) return; const r = await requireMini(this, 'memory'); if (!bt.alive(tok)) return; if (/★ (\d+)/.test(r.msg) && +RegExp.$1 < 9) mistakes++; }
    if (bt.G.run) bt.G.run.memg = Math.max(0, 4 - mistakes);
    await bt.say(['|咔哒。门开了。', mistakes === 0 ? 'yao|一次都没错。……你记得比我还清楚。' : 'yao|有几处记岔了。不过没关系，我记得。']); if (!bt.alive(tok)) return;
    await this.board();
  }
  hintFn: (() => string) | null = null; stepFn: (() => void) | null = null; // guest edition's hint button: do the next right step
  helpOk() { return !!this.stepFn && this.waiting; }
  helpStep() { this.stepFn?.(); }
  hintNow() { return this.hintFn ? this.hintFn() : null; }
  frame(title: string) { this.hintFn = this.stepFn = null; if (this.c) this.c.destroy(); this.c = this.add.container(0, 0); this.c.add(this.add.text(80, 56, title, { ...F(32, '#ffe7b0'), wordWrap: { width: 900, useAdvancedWrap: true }, lineSpacing: 6 }).setOrigin(0, 0)); return this.c; }
  // 1 · which of these really happened tonight?
  async recognise() {
    const bt = BT(); const have = ORDER.filter(k => (bt.G.mem || []).includes(k)); const real = Phaser.Utils.Array.Shuffle(have.slice()).slice(0, 3); while (real.length < 3) real.push(ORDER[real.length]);
    const fakes = [{ n: '赶上了末班车', k: 'fake_train' }, { n: '在图书馆通宵复习', k: 'fake_lib' }, { n: '一起坐了圣诞摩天轮', k: 'fake_wheel' }]; const fake = Phaser.Utils.Array.GetRandom(fakes); // drawn like real photos: you have to remember, not just spot the odd card
    const opts = Phaser.Utils.Array.Shuffle([...real.map(k => ({ k, real: true })), { k: 'fake', real: false }]); let sel = 0, done = false, wrong = 0;
    const c = this.frame('第一道锁 · 下面四张照片里，有一张不属于今晚。找出它。（←→ 选择 · 空格 确认 · 也可以直接点）');
    const cards = opts.map((o, i) => { const x = 360 + i * 400, y = 520; c.add(this.add.rectangle(x + 8, y + 12, 340, 320, 0x0a0608, .4)); const box = this.add.rectangle(x, y, 340, 320, 0xfbf7ee).setStrokeStyle(6, 0xffd47a, 0); c.add(box);
      if (o.real) c.add(this.add.image(x, y - 20, this.snap(o.k)).setDisplaySize(300, 225)); else c.add(this.add.image(x, y - 20, this.snap(fake.k)).setDisplaySize(300, 225));
      c.add(this.add.text(x, y + 130, o.real ? NAME[o.k] : fake.n, F(26)).setOrigin(.5)); return box; });
    const paint = () => cards.forEach((b, i) => b.setStrokeStyle(10, 0xd8303a, i === sel ? 1 : 0)); paint(); cards.forEach((b, i) => this.tap(b, () => { sel = i; this.q = 'ok'; }));
    this.stepFn = () => { sel = opts.findIndex(o => !o.real); this.q = 'ok'; };
    this.hintFn = () => '不属于今晚的是「' + fake.n + '」（第 ' + (opts.findIndex(o => !o.real) + 1) + ' 张）。用 ←→ 移过去按 J。';
    await this.wait(() => { const a = this.pressAny(); if (a === 'left') sel = (sel + 3) % 4; if (a === 'right') sel = (sel + 1) % 4; if (a) paint(); if (a === 'ok') { if (!opts[sel].real) { done = true; bt.AU.sfx('perfect', .6); bt.bark('对。那件事今晚根本没发生过。'); } else { wrong++; bt.AU.sfx('miss'); bt.bark('这张是真的……你忘啦？'); } } return done; });
    return wrong;
  }
  // 2 · play back the music box melody from the attic
  async melody() {
    const bt = BT(); const NOTES = [79, 76, 72, 76, 79, 84, 79, 76], KEYS = ['left', 'down', 'up', 'right'], PITCH: Record<number, number> = { 72: 0, 76: 1, 79: 2, 84: 3 };
    const c = this.frame('第二道锁 · 重现阁楼里那段八音盒旋律（先听一遍，然后用 ←↓↑→ 按音高从低到高弹出来）');
    const g = this.add.graphics(); c.add(g); const lane = (i: number, on: boolean) => { g.fillStyle(on ? 0xffd47a : 0x5a4a3a, 1).fillRoundedRect(560 + i * 220, 600, 180, 180, 24); };
    const AU = bt.AU; const play = (m: number) => { if (AU.ok && AU.ok()) bt.INS.box(AU.c.currentTime + .01, bt.mf(m), .14); };
    // hush the background music while you listen to the music box (it played on top of it)
    const prevMus = AU.cur; AU.cur = 'musicbox-lock'; AU.arr = null; if (AU.override && AU.ext) try { AU.ext.pause(); } catch (e) { }
    const restore = () => { AU.cur = ''; if (prevMus) AU.play(prevMus, 1.2); };
    for (let i = 0; i < 4; i++) { lane(i, false); const z = this.add.zone(560 + i * 220 + 90, 690, 180, 180); c.add(z); this.tap(z, () => { this.q = KEYS[i]; }); }
    c.add(this.add.text(W / 2, 860, '低  ·  ·  ·  高      （手机：直接点四个音块）', F(28, '#ffe7b0')).setOrigin(.5).setWordWrapWidth(1200));
    this.hintFn = () => '旋律是：' + NOTES.map(n => ['←', '↓', '↑', '→'][PITCH[n]]).join(' ') + '（←最低，→最高）';
    let wrong = 0; for (let attempt = 0; attempt < 3; attempt++) {
      for (const n of NOTES) { play(n); g.clear(); for (let i = 0; i < 4; i++) lane(i, i === PITCH[n]); await new Promise(r => this.time.delayedCall(420, r)); g.clear(); for (let i = 0; i < 4; i++) lane(i, false); await new Promise(r => this.time.delayedCall(80, r)); }
      const rec = (BT().G.cho || {}).attic === 0; if (rec && attempt === 0) bt.bark('你在阁楼录过它——我放给你听，跟着亮的那格弹。'); let idx = 0, fail = false; this.stepFn = () => { if (idx < NOTES.length) this.q = KEYS[PITCH[NOTES[idx]]]; }; if (rec) { g.clear(); for (let i = 0; i < 4; i++) lane(i, false); g.lineStyle(8, 0x9fd8ff, 1).strokeRoundedRect(560 + PITCH[NOTES[0]] * 220, 600, 180, 180, 24); }
      await this.wait(() => { const a = this.pressAny(); if (a && KEYS.includes(a)) { const want = PITCH[NOTES[idx]]; const got = KEYS.indexOf(a); play([72, 76, 79, 84][got]); g.clear(); for (let i = 0; i < 4; i++) lane(i, i === got); if (got === want) idx++; else fail = true; if (rec && idx < NOTES.length && !fail) g.lineStyle(8, 0x9fd8ff, 1).strokeRoundedRect(560 + PITCH[NOTES[idx]] * 220, 600, 180, 180, 24); } return idx >= NOTES.length || fail; });
      if (!fail) { bt.bark('就是它——《平安夜》。'); bt.AU.sfx('perfect', .6); restore(); return wrong; } wrong++; bt.bark('不太对……再听一遍。');
    }
    restore(); return wrong;
  }
  // 3 · put tonight's keepsakes in the order they happened
  async order() {
    const bt = BT(); const have = ORDER.filter(k => (bt.G.mem || []).includes(k)); const set = (have.length >= 4 ? have : ORDER).slice(0, 5); const shuffled = Phaser.Utils.Array.Shuffle(set.slice());
    const c = this.frame('第三道锁 · 按今晚发生的先后顺序，依次选出这些纪念品（←→ 选择 · 空格 选中）'); let sel = 0, picked: string[] = [], wrong = 0;
    const boxes = shuffled.map((k, i) => { const x = 280 + i * 340, y = 520; c.add(this.add.rectangle(x + 8, y + 12, 300, 300, 0x0a0608, .4)); const b = this.add.rectangle(x, y, 300, 300, 0xfbf7ee).setStrokeStyle(8, 0xffd47a, 0); c.add(b); c.add(this.add.image(x, y - 20, this.snap(k)).setDisplaySize(260, 195)); c.add(this.add.text(x, y + 120, NAME[k], F(24)).setOrigin(.5)); const num = this.add.text(x - 120, y - 130, '', F(40, '#d8303a')); c.add(num); return { b, num, k }; });
    const paint = () => boxes.forEach((o, i) => o.b.setStrokeStyle(10, 0xd8303a, i === sel ? 1 : 0)); paint(); boxes.forEach((o, i) => this.tap(o.b, () => { sel = i; this.q = 'ok'; }));
    const right = set.slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const guide = this.add.text(W / 2, 760, '', { ...F(28, '#ffe7b0'), align: 'center', wordWrap: { width: 1500 } }).setOrigin(.5, 0); c.add(guide);
    const upd = () => guide.setText((picked.length ? '已选：' + picked.map((k, i) => (i + 1) + '. ' + NAME[k]).join('  →  ') + '\n' : '') + '用 ←→ 把黄框移到下一件发生的事上，按 J 选中。今晚是从 Oxford Road 车站开始的。'); upd();
    this.stepFn = () => { sel = boxes.findIndex(o => o.k === right[picked.length]); this.q = 'ok'; };
    this.hintFn = () => '下一个是「' + NAME[right[picked.length]] + '」。完整顺序：' + right.map(k => NAME[k]).join(' → ');
    await this.wait(() => { const a = this.pressAny(); if (a === 'left') sel = (sel + boxes.length - 1) % boxes.length; if (a === 'right') sel = (sel + 1) % boxes.length; if (a) paint();
      if (a === 'ok' && !picked.includes(boxes[sel].k)) { const k = boxes[sel].k; if (k === right[picked.length]) { picked.push(k); boxes[sel].num.setText(String(picked.length)); bt.AU.sfx('blip', 900 + picked.length * 120); upd(); } else { wrong++; bt.AU.sfx('miss'); bt.bark('不对，那是后来的事。'); } } return picked.length === right.length; });
    return wrong;
  }
  // 4 · which detail belongs to which moment?
  async detail() {
    this.frame('第四道锁 · 回忆细节：回答 Dream 的三个问题'); // clear the photos from the last lock so the choices don't sit on top of them
    const bt = BT(); const qs = [['我们在雪橇上看到极光的时候，Dream 认出了哪个星座？', ['白羊座', '猎户座', '北斗七星'], 0], ['市集上那个街头艺人一直在弹什么歌？', ['跑调的 Last Christmas', '平安夜', 'Jingle Bells'], 0], ['Dream 点菜时最后加的那句要求是什么？', ['不要香菜', '少放盐', '多加葱'], 0]] as [string, string[], number][];
    let wrong = 0; for (const [q, opts, ans] of qs) { this.hintFn = () => '答案是「' + (opts as any)[ans as any] + '」。'; const order = Phaser.Utils.Array.Shuffle([0, 1, 2]); this.stepFn = () => bt.UI.pick(order.indexOf(ans)); await bt.say(['yao|' + q]); const pick = await bt.choose(order.map(i => opts[i])); if (order[pick] === ans) { bt.AU.sfx('perfect', .5); } else { wrong++; bt.AU.sfx('miss'); await bt.say(['yao|……是「' + opts[ans] + '」啦。']); } }
    return wrong;
  }
  // the evidence board: connect pairs that explain each other, then rebuild the night
  async board() {
    const bt = BT(), tok = this.tok; const have = Object.keys(EV).filter(k => (bt.G.clues || []).includes(k) || (bt.G.testimony || []).includes(k) || (k === 'notebook' && bt.hasItem('notebook')));
    const ids = have.slice(); const added: string[] = []; const ch = bt.G.cho || {}; const pre: [string, string][] = [];
    if (ch.attic === 1) pre.push(['huygens', 'blueprint']); if (ch.wish === 0) pre.push(['legend', 'wish']);
    for (const pr of pre) for (const k of pr) if (!ids.includes(k)) ids.push(k);
    // P0: the board must always be solvable — if the cards you collected can't form 4 true links, Dream fills in what you missed
    const avail = () => LINKS.filter(([x, y]) => ids.includes(x) && ids.includes(y)).length;
    while (avail() < 4) { const half = LINKS.find(([x, y]) => ids.includes(x) !== ids.includes(y)); const pair = half || LINKS.find(([x, y]) => !ids.includes(x) && !ids.includes(y)); if (!pair) break; for (const k of [pair[0], pair[1]]) if (!ids.includes(k)) { ids.push(k); added.push(k); } } const c = this.frame('证据板 · 选两张互相能解释的卡片连起来（方向键移动 · 空格 选中）· 连出 4 条线索链就能推出真相 · 手机直接点两张卡');
    c.add(this.textures.exists('acork') ? this.add.image(W / 2, 580, 'acork').setDisplaySize(1870, 900) : this.add.rectangle(W / 2, 580, 1800, 860, 0xb88a5a).setStrokeStyle(10, 0x6a4a2a)); const g = this.add.graphics(); c.add(g);
    const pos: Record<string, { x: number; y: number }> = {}; ids.forEach((k, i) => { pos[k] = { x: 260 + (i % 5) * 350, y: 300 + Math.floor(i / 5) * 270 }; });
    const cards = ids.map(k => { const p = pos[k]; const b = this.add.rectangle(p.x, p.y, 300, 200, ['guard', 'gran', 'busk'].includes(k) ? 0xe8f0ff : 0xfff6dc).setStrokeStyle(6, 0xffd47a, 0).setAngle(Phaser.Math.Between(-3, 3)); c.add(b); c.add(this.add.circle(p.x, p.y - 92, 10, 0xd8303a)); c.add(this.add.text(p.x, p.y - 50, EV[k].n, F(28, '#3a2a1a')).setOrigin(.5)); c.add(this.add.text(p.x, p.y + 20, EV[k].d, F(22, '#6a4a2a')).setOrigin(.5)); if (added.includes(k)) c.add(this.add.text(p.x + 100, p.y + 78, 'Dream 补充', F(18, '#c0503a')).setOrigin(.5)); return { b, k }; });
    let sel = 0, first: string | null = null; const made: [string, string][] = pre.map(pr => [pr[0], pr[1]] as [string, string]); let wrong = 0;
    const paint = () => { cards.forEach((o, i) => o.b.setStrokeStyle(i === sel ? 12 : 8, i === sel ? 0xd8303a : 0x3a8aff, i === sel || o.k === first ? 1 : 0)); /* red = where you are, blue = the card you picked first */ g.clear(); for (const [a, b] of made) g.lineStyle(6, 0xd8303a, 1).lineBetween(pos[a].x, pos[a].y - 92, pos[b].x, pos[b].y - 92); }; paint();
    const preNote = [ch.attic === 1 ? '你在阁楼拍下的「两座钟」直接对上了设计图' : '', ch.wish === 0 ? '你说过「别乱许愿」——愿望和传说的关系，你一眼就看穿了' : ''].filter(Boolean).join('；'); const note = this.add.text(W / 2, 1010, (preNote ? '【你的选择】' + preNote + '。' : '') + (added.length ? 'Dream：你漏了几条，我记下来了——标着「Dream 补充」的那几张。' : ''), F(30, '#ffe7b0')).setOrigin(.5).setWordWrapWidth(1700).setBackgroundColor('#1a1020ee').setPadding(18, 10, 18, 10).setDepth(5); note.setY(930); c.add(note);
    cards.forEach((o, i) => this.tap(o.b, () => { sel = i; this.q = 'ok'; }));
    this.stepFn = () => { const L = LINKS.find(([x, y]) => ids.includes(x) && ids.includes(y) && !made.some(([a, b]) => a === x && b === y)); if (!L) return; const want = first === L[0] ? L[1] : first === null || first === L[1] ? L[0] : first; sel = cards.findIndex(o => o.k === want); this.q = 'ok'; };
    this.hintFn = () => { const L = LINKS.find(([x, y]) => ids.includes(x) && ids.includes(y) && !made.some(([a, b]) => a === x && b === y)); return L ? '把「' + EV[L[0]].n + '」和「' + EV[L[1]].n + '」连起来：' + L[2] + '（红框移到一张按 J，再移到另一张按 J）' : null; };
    const tag = this.add.text(0, 0, '已选 ✓', F(24, '#ffffff')).setBackgroundColor('#3a8affee').setPadding(10, 4, 10, 4).setOrigin(.5).setVisible(false).setDepth(6); c.add(tag);
    const shake = (keys: string[]) => keys.forEach(k => { const o = cards.find(q => q.k === k); if (!o) return; o.b.setFillStyle(0xffb0a8); this.tweens.add({ targets: o.b, x: o.b.x + 12, duration: 50, yoyo: true, repeat: 3, onComplete: () => o.b.setFillStyle(['guard', 'gran', 'busk'].includes(k) ? 0xe8f0ff : 0xfff6dc) }); });
    await this.wait(() => { const a = this.pressAny(); const n = cards.length;
      if (a === 'left') sel = (sel + n - 1) % n; if (a === 'right') sel = (sel + 1) % n; if (a === 'up') sel = (sel + n - 5) % n; if (a === 'down') sel = (sel + 5) % n;
      if (a === 'ok') { const k = cards[sel].k; if (!first) { first = k; bt.AU.sfx('blip', 900); tag.setPosition(pos[k].x, pos[k].y + 78).setVisible(true); note.setText('选中了「' + EV[k].n + '」——再选一张能和它互相解释的卡（同一张再按一次 = 取消）'); } else if (first === k) { first = null; tag.setVisible(false); bt.AU.sfx('blip', 500); note.setText('取消了。'); } else { const L = LINKS.find(([x, y]) => (x === first && y === k) || (x === k && y === first)); if (L && !made.some(([x, y]) => (x === L[0] && y === L[1]))) { made.push([L[0], L[1]]); note.setText('✓ ' + L[2]); bt.bark('✓ ' + L[2]); bt.AU.sfx('perfect', .5); } else { wrong++; note.setText('✗ 这两张说明不了什么关系……换一张试试（按 H 看提示）'); bt.bark('这两条好像说明不了什么关系……'); bt.AU.sfx('miss', .4); shake([first, k]); } first = null; tag.setVisible(false); } }
      if (a) paint(); return made.length >= 4; });
    if (!bt.alive(tok)) return; if (bt.G.run) bt.G.run.deduce = Math.max(0, 3 - Math.floor(wrong / 2));
    // rebuild the night: order the three events
    const ev = ['九月刚到曼城的第一个凌晨，Dream 一个人对钟楼许愿', '钟停了一下，她的怀表也跟着停了', '今晚烟花下，她又许了同一个愿，钟彻底停了'];
    const c2 = this.frame('重建事件 · 按发生顺序选出这三件事（←→ 选择 · 空格 选中）'); const sh = Phaser.Utils.Array.Shuffle([0, 1, 2]); let s2 = 0, got: number[] = [];
    const bx = sh.map((e, i) => { const b = this.add.rectangle(400 + i * 560, 540, 500, 220, 0xfff6dc).setStrokeStyle(8, 0xffd47a, 0); c2.add(b); c2.add(this.add.text(400 + i * 560, 540, ev[e], { ...F(30), wordWrap: { width: 440 } }).setOrigin(.5)); return b; });
    this.stepFn = () => { s2 = sh.indexOf(got.length); this.q = 'ok'; };
    this.hintFn = () => '顺序是：' + ev.join(' → ');
    const p2 = () => bx.forEach((b, i) => b.setStrokeStyle(8, got.includes(sh[i]) ? 0x5aca7a : 0xffd47a, i === s2 || got.includes(sh[i]) ? 1 : 0)); p2(); bx.forEach((b, i) => this.tap(b, () => { s2 = i; this.q = 'ok'; }));
    await this.wait(() => { const a = this.pressAny(); if (a === 'left') s2 = (s2 + 2) % 3; if (a === 'right') s2 = (s2 + 1) % 3; if (a === 'ok') { if (sh[s2] === got.length) { got.push(sh[s2]); bt.AU.sfx('blip', 1000); } else bt.AU.sfx('miss', .4); } if (a) p2(); return got.length === 3; });
    if (!bt.alive(tok)) return; this.c.destroy();
    const allClues = ['watch', 'lastyear', 'guard', 'huygens', 'blueprint', 'wish'].every(k => have.includes(k));
    const full = allClues && wrong <= 2; await bt.stage([[full ? null : 'sep', ['yao|……所以，钟是被我的愿望按住的。', 'yao|一座钟自己走，会越走越偏，然后停下。一个人也是。', 'me|那就给它两个节拍。', 'yao|……嗯。']]]); if (!bt.alive(tok)) return; bt.about('wish');
    if (allClues && wrong <= 2) { bt.addAch && bt.addAch('detective'); await bt.stage([['sep', ['|【隐藏场景 · 九月，到曼城的第一夜】', '|凌晨三点十七分。飞机晚点，手机也没电了。Albert Square 空无一人，一个拖着行李箱的女生站在钟楼下，手里握着一块怀表。', '|「要是时间停下来就好了。那样我就不算一个人来到这座城市，只是……还没开始。」', '|钟楼的指针，轻轻顿了一下。', 'yao|……原来你连这个都看到了。', 'yao|那时候我谁都不认识。现在不一样了——有人陪我把它修好。']]]); if (!bt.alive(tok)) return; }
    await bt.fade(1, .6); if (!bt.alive(tok)) return; if (bt.hall) { bt.hall.end(); return; } this.scene.start('Undercroft');
  }
}
