// CHAPTER 09 — 在雪融化之前 · Piccadilly at dawn. The same goodbye, now in light.
import Phaser from 'phaser';
import { Kit } from '../art/kit';
import { FRAMES } from '../atlas/dawn';
import { makeTownTextures , autoWalk } from '../townArt';

const BT = () => (window as any).BT;
const W = 1920, H = 1080, GY = 840;

export class Dawn extends Phaser.Scene {
  constructor() { super('Dawn'); }
  tok = 0; g!: Phaser.GameObjects.Graphics; fx!: Phaser.GameObjects.Graphics; me!: Phaser.GameObjects.Image; yao!: Phaser.GameObjects.Image; train = { x: 2400, tx: 2400, v: 0, out: false }; stay = false; stayT = 0; lineT = 14; sun = 0; flakes: any[] = [];
  kit!: Kit; trainPic!: Phaser.GameObjects.Image;
  get vis() { const w = (window as any).BT.who ? (window as any).BT.who() : null; return !!w && !w.uom; }
  create() {
    const bt = BT(); bt.touchLabels && bt.touchLabels({ jump: null, shoot: null, dash: null, act: '相册', throw: null, finisher: null, tactic: null, swap: null, swappos: null }); bt.keyLegend && bt.keyLegend('<b>E</b> 翻看相册'); this.tok = bt.tok(); makeTownTextures(this); Object.assign(this, { train: { x: 2400, tx: 2400, v: 0, out: false }, stay: false, sun: 0 });
    this.kit = new Kit(this, ['dawnbg', 'dawntrain', 'dawn_things'], 'dawn_things', FRAMES, () => { this.add.image(0, 0, 'dawnbg').setOrigin(0).setDisplaySize(W, H).setDepth(-4); this.trainPic = this.add.image(0, 838, 'dawntrain').setOrigin(0, 1).setDisplaySize(1560, 260).setDepth(-2); this.trainPic.setCrop(0, 0, 9999, this.trainPic.height * .855); // the wheels are down behind the platform edge
      this.kit.put('b', 'dbench', 1040, 852, 100, -1); this.kit.put('c', 'dclock', 1507, 838, 92, -1); this.kit.put('t', 'dbox', 350, 834, 104, -1); });
    this.g = this.add.graphics(); this.fx = this.add.graphics().setDepth(40);
    this.me = this.add.image(-120, GY, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe')).setOrigin(.5, .92).setScale(1.5).setDepth(20);
    this.yao = this.add.image(-260, GY, 'tDream').setOrigin(.5, .92).setScale(1.5).setDepth(20);
    this.add.text(960, 265, 'Manchester Piccadilly', { fontFamily: '"Wenkai",serif', fontSize: '40px', color: '#ffffff' }).setOrigin(.5).setDepth(5);
    for (let i = 0; i < 70; i++) this.flakes.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random() });
    bt.AU.play('ending', 2); bt.AU.wind(.04); this.run();
  }
  arcade(k: string) { (window as any).__noClock = true; return new Promise(res => { this.game.events.once('arcade-done', res); this.scene.pause(); this.scene.launch('Arcade', { from: 'Dawn', only: k }); this.scene.bringToTop('Arcade'); }).then((r: any) => { (window as any).__noClock = false; const bt = BT(); bt.AU.play('calm', 2); bt.keyLegend && bt.keyLegend('<b>E</b> 翻看相册'); return r; }); }
  overlay(key: string) { return new Promise(res => { this.game.events.once('overlay-done', res); this.scene.pause(); this.scene.launch(key, { from: 'Dawn', story: true }); this.scene.bringToTop(key); }).then(r => { const bt = BT(); bt.keyLegend && bt.keyLegend('<b>E</b> 翻看相册'); return r; }); }
  wait(s: number) { return new Promise(r => this.time.delayedCall(s * 1000, r)); }
  async run() {
    const bt = BT(), tok = this.tok, ok = () => bt.alive(tok);
    // five resting places on the way (keep), so that leaving in the middle of the goodbye does not mean hearing it all again
    const at = (bt.sub && bt.sub.get('dawn')) | 0, keep = (n: number) => { if (bt.sub) bt.sub.set('dawn', n); };
    if (at) { this.me.setPosition(980, GY - 18); this.yao.setPosition(1080, GY - 18); this.train.x = this.train.tx = 200; if (at > 1) bt.AU.play('calm', 2); await bt.fade(0, 1.6); if (!ok()) return; }
    if (at < 1) {
    await bt.fade(0, 1.6); if (!ok()) return; await bt.card('CHAPTER 09', '在雪融化之前', 'Before the Snow Melts', 3); if (!ok()) return;
    { const m = (bt.G.cho || {}).meet ?? 0; await bt.cg('dawn', ['天亮了。两个人的步子，不知道什么时候变成了一样的。', '天亮了。谁也没认输，但两个人都知道，今晚是平手。', '天亮了。一整晚，你们都在确认对方有没有站稳。'][m] || '天亮了。'); } if (!ok()) return;
    this.tweens.add({ targets: this.me, x: 980, duration: 4200 }); this.tweens.add({ targets: this.yao, x: 1080, duration: 4400 }); await this.wait(4.6); if (!ok()) return;
    this.me.y = GY - 18; this.yao.y = GY - 18;
    await bt.say(['|Piccadilly 站。危机解除了，雪变得很轻，像是不舍得落地。', 'yao|调度员说，列车二十分钟后重新发车。', 'yao|我们终于有时间坐下来了。', 'me|今晚好长。', 'yao|嗯。跑过了屋顶，坐过了雪橇，还把市政厅的大钟敲醒了。', 'yao|这些讲给别人听，会有人信吗？', 'yao|要看看吗？我们一路留下的东西。']);
    if (bt.G.run && bt.G.run.timeout) { await bt.say(['|两个小时到了。雪也停了。', 'yao|……我们没能把每一段路都走完。', 'yao|不过，到这里也很好。']); if (!ok()) return; }
    { const J = bt.jr ? bt.jr.state() : null; if (J && J.log && J.log.length) { const late = J.t - bt.jr.DEADLINE, L: string[] = [];
      if (late <= 0) L.push(`yao|现在是 ${bt.jr.clock(J.t)}。……我们真的赶上了。`, 'me|还早了 ' + (-late) + ' 分钟。', 'yao|一整晚都在跟时间赛跑。', 'yao|……下次能不能换个不用跑的活动？');
      else if (late <= 40) L.push(`yao|${bt.jr.clock(J.t)}……晚了一点点。`, 'yao|幸好今晚所有的车都晚点了。这大概是曼彻斯特唯一一次准点地晚点。');
      else L.push('yao|我的那班车，早就开走了吧。', 'me|……对不起。路上耽误太久了。', 'yao|道什么歉。调度员说雪天会加开一班。', 'yao|而且，比起准点到站，我更想要今晚这样的一路。');
      const gs = Object.values(J.grades || {}) as number[]; if (gs.length >= 6 && gs.every(g => g >= 2)) L.push('yao|说起来，今晚每一关我们都打得很漂亮。', 'me|搭档好。'); if ((J.minWarm ?? 80) < 20) L.push('yao|你的手还是冰的。……来，暖宝宝分你一个。');
      await bt.say(L); if (!ok()) return; } } if (!ok()) return;
    await bt.openAlbum(); if (!ok()) return;
    await bt.say(['yao|……原来才过去了几个小时。']); if (!ok()) return;
    if ((bt.G.mem || []).includes('soup')) { await bt.say(['yao|对了，还有这个。', '|她从背包里拿出保温杯，倒了两小杯。还是温的。', 'yao|……咦？怎么只剩甜味了？', 'me|其他味道，路上都尝过了吧。']); if (!ok()) return; }
    // one last game while the train is still twenty minutes away
    await bt.say(['|离发车还有二十分钟。', '|候车厅角落的长椅上，两个穿着雪人和驯鹿玩偶服的人在打牌——圣诞市集刚下班的吉祥物。', 'yao|……是碰碰车场上那两个！', '|驯鹿抬头：「哟，撞我们的那对。三缺一……不对，二缺二。来不来？」', 'yao|来！我们一队。', 'me|你会打？', 'yao|对家打牌，三局两胜，每局 13 墩拿 7 墩就赢。我看你出牌，你看我出牌——今晚我们不是一直这样吗。']); if (!ok()) return;
    if (bt.boothLoad) bt.boothLoad();
    { const r: any = await this.arcade('cards'); if (!ok()) return; if (bt.G.run && r && r.score) bt.G.run.pts = (bt.G.run.pts || 0) + r.score;
      await bt.say(r && /赢了|and Dream win/.test(String(r.msg || '')) ? ['|雪人把头套摘下来，叹了口气：「你们俩是不是串通好了。」', 'yao|没有。我们就是知道对方要出什么。', 'me|……一晚上练出来的。'] : ['|驯鹿笑得鹿角直晃：「下次再来！」', 'yao|输了。不过最后那一墩，你接得真好。', 'me|是你牌出得好。']); if (!ok()) return; }
    await bt.say(['yao|那边有一台老式拍照机！最后拍一张吧。', 'me|现在？', 'yao|就现在。三、二——']); if (!ok()) return;
    await bt.booth(); if (!ok()) return; bt.addMem('booth'); // the four prints stay up while they talk about them
    { const ch = bt.G.cho || {}, m = ch.meet ?? 0;
      await bt.say([...[['yao|……第四张，我们比了同一个手势。', 'me|没商量过。', 'yao|嗯。所以那张最好。'], ['yao|……第三张你闭眼了。', 'me|第四张你没看镜头。', 'yao|那张最好。'], ['yao|……第四张，你是不是一直在看我有没有站稳？', 'me|习惯了。', 'yao|笨蛋。那张最好。']][m]]); bt.prop(null); if (!ok()) return;
      await bt.say([...(ch.attic === 0 ? ['yao|对了，阁楼里那段录音发我。……飞机上想听。'] : ch.attic === 1 ? ['yao|那张「两座钟」的照片也发我一份，留作纪念。'] : ch.attic === 2 ? ['yao|回头去看看，阁楼那扇天窗还钉着没。'] : []),
        '|远处传来列车的汽笛声。']); } if (!ok()) return; bt.AU.sfx('whistleFar');
    this.train.tx = 200; await this.wait(3.2); if (!ok()) return;
    await bt.say(['yao|你的车到了。', 'me|你呢？', 'yao|我的在对面。去机场，回家过圣诞。']); if (!ok()) return;
    keep(1); }
    // 想家：the station's homesick wall
    if (at < 2) {
    await bt.say(['yao|……说起来，你家在哪儿？', '|候车大厅的墙上挂着一张很大的世界地图，上面钉满了小图钉。旁边的牌子写着：「想家墙 · 把你的家钉在这里」。', (window as any).__GUEST ? 'yao|来曼城读书、工作的人，都会在上面钉一下自己的家。' : 'yao|来曼城读书的人，都会在上面钉一下自己的家。', 'yao|你也钉一个吧。再写一句——你最想念家里的什么。']); if (!ok()) return;
    { const r: any = await this.overlay('HomeMap'); if (!ok()) return; const n = ((bt.homes && await bt.homes.load().catch(() => [])) || []).filter((p: any) => p.city || p.msg).length;
      await bt.say([...(r && r.city ? [`yao|${r.city}……原来你家在那里。`, 'yao|下次你回去，帮我看看那里是不是也在下雪。'] : ['yao|不想说也没关系。家在心里就行。']),
        ...(n > 1 ? ['yao|你看，钉了这么多。从这么远的地方来，凑到了同一座城市、同一个平安夜。'] : ['yao|这面墙还空着。等同学们都来钉上，就热闹了。']),
        'yao|九月那天凌晨，我一个人站在钟楼下面，以为只有我在想家。', 'yao|……原来大家都一样。', 'yao|小时候背「独在异乡为异客，每逢佳节倍思亲」，只觉得顺口。', 'yao|今年才算真的读懂。']); if (!ok()) return; }
    keep(2); }
    if (at < 3) {
    bt.AU.play('calm', 2.5); await this.wait(2); if (!ok()) return;
    await bt.stage([['dn3', ['yao|对了——', 'yao|如果没有错过那班车，你会不会觉得今天更好一点？']]]); if (!ok()) return;
    const c = await bt.choose(['还是今天比较有意思。', '至少认识了一个不错的队友。', '要不，再待一会儿吧。']); if (!ok()) return;
    if (c === 0) await bt.say(['yao|嗯。我也这么觉得。']);
    else if (c === 1) await bt.say(['yao|只是「不错」？……好吧，我接受。', 'yao|你也是。不错的那种。']);
    else { await bt.say(['yao|……好啊。', 'yao|反正列车也会等一会儿的。']); if (!ok()) return; this.stay = true; this.lineT = 10; bt.hint('<kbd>E</kbd> 翻看相册 · 想走的时候，点「该出发了」', 8); await bt.waitStay(); if (!ok()) return; this.stay = false; }
    if (!ok()) return;
    { const q = (k: string) => bt.quest(k), L: string[] = [];
      if (q('gran') === 'done') L.push('yao|不知道奶奶的猫现在暖和了没有。', 'me|她说 Biscuit 一直在窗台上等我们。');
      if (q('busk') === 'done') L.push('yao|那个弹吉他的，后来真的来给我们伴奏了。');
      if (q('chef') === 'done') L.push('yao|老板说面给我们热着。……下次一定去吃。');
      const ch = bt.G.cho || {};
      if (ch.meet === 1) L.push('yao|你第一句话说「你请客的话」。结果今晚一直是你在付钱。', 'me|……被你发现了。');
      if (ch.meet === 2) L.push('yao|说自己捞小鸭很菜的人，最后捞到了最多。骗子。');
      if (ch.wish === 1) L.push('yao|放烟花的时候，你说「我也是」。', 'yao|……所以钟停下来，也有你一半的责任。', 'me|那我们扯平了。');
      if (ch.wish === 2) L.push('yao|你问我时间停了飞机怎么办。……现在我知道答案了：它会等。');
      if (ch.glove === 1) L.push('yao|手套我收好了。下次冷的时候，换我借你。');
      if ((bt.G.bond || 0) >= 100) L.push('yao|说真的，今晚之前，我没想过会跟谁这么合拍。');
      else if ((bt.G.bond || 0) < 40) L.push('yao|我们一开始配合得真烂。……不过后来还行。');
      if (L.length) { await bt.say(L); if (!ok()) return; } }
    // 车窗上的函数: three curves on the fogged-up train window
    await bt.say(['|列车的窗户上起了一层雾。', '|Dream 伸出手指，在玻璃上画了两条线，一横一竖。', 'me|……坐标轴？', 'yao|嗯。我画，你来转参数。', 'yao|高数课上学的，总算有地方用了。']); if (!ok()) return;
    await this.overlay('Graph'); if (!ok()) return;
    keep(3); }
    if (at < 4) {
    await bt.say(['|天边的第一道光，从那颗心里透了进来。', 'yao|等雾散了，它就没了。', 'me|方程还在。', 'yao|……对。方程还在，随时都能再画一遍。']); if (!ok()) return;
    await bt.say(['yao|天快亮了。', 'yao|……不对呀，曼彻斯特的冬天，要八点多才天亮的。', 'me|钟停过的那些时间，大概都还回来了吧。', 'yao|等太阳出来，雪就会化。曼彻斯特又会变回平常那个下雨的曼彻斯特。', 'yao|不过——今晚还挺好玩的，对吧？']); if (!ok()) return;
    if ((bt.G.mem || []).includes('glove')) { const gl = (bt.G.cho || {}).glove;
      await bt.stage([['dn2', gl === 1 ? ['yao|手套我收好了。……另一只，你留着吧。', 'me|你不是说到站再还？', 'yao|你已经当面还过一次了。这次是送的。'] : gl === 0 ? ['me|到站了。手套还你——被我戴了一路，有点旧了。', 'yao|旧了才好。一只留着吧。', (this.vis ? 'yao|以后看到它，就会想起今晚。' : 'yao|下学期在实验室看到它，就会想起今晚。')] : ['me|到站了。手套，还你。', 'yao|……一只留着吧。', (this.vis ? 'yao|以后看到它，就会想起今晚。' : 'yao|下学期在实验室看到它，就会想起今晚。')]]]); if (!ok()) return; }
    await bt.say(['yao|对了，这个给你。', '|她撕下一张便签，在上面写了几行字。', [(this.vis ? 'yao|「下次来曼城找我。我请你吃辣椒炒肉——不放香菜。」' : 'yao|「下学期 lab 见。我请你吃辣椒炒肉——不放香菜。」'), (this.vis ? 'yao|「下次来曼城找我。说好了，下次换你请。（不放香菜）」' : 'yao|「下学期 lab 见。说好了，下次换你请。（不放香菜）」'), (this.vis ? 'yao|「下次来曼城找我。捞小鸭我教你，辣椒炒肉你请——不放香菜。」' : 'yao|「下学期 lab 见。捞小鸭我教你，辣椒炒肉你请——不放香菜。」')][(bt.G.cho || {}).meet ?? 0] || (this.vis ? 'yao|「下次来曼城找我。我请你吃辣椒炒肉——不放香菜。」' : 'yao|「下学期 lab 见。我请你吃辣椒炒肉——不放香菜。」'), 'yao|别弄丢了，这是约定。']); if (!ok()) return; bt.addMem('promise');
    // 许愿：the tree in the station hall
    await bt.say(['yao|等等，走之前还有一件事。', '|大厅中央立着一棵光秃秃的圣诞树，旁边一块小白板：「用代码画一棵树，再挂上你的愿望」。', 'yao|……这一看就是哪个写代码的人干的。', 'yao|实验室那棵树顶还空着呢，就在这里补上吧。']); if (!ok()) return;
    await this.overlay('WishTree'); if (!ok()) return; bt.AU.play('calm', 2);
    await bt.say(['yao|我也挂了一张。', 'yao|九月那天凌晨，我对着钟楼许的愿是「让时间停下来」——差点把整座城冻住。', 'yao|这次换一个往前走的。', 'me|写了什么？', (this.vis ? 'yao|不告诉你。……好吧，一半：「希望明年大家都顺顺利利」。另一半是秘密。' : 'yao|不告诉你。……好吧，一半：「希望下学期 lab 大家都顺顺利利」。另一半是秘密。')]); if (!ok()) return;
    keep(4); }
    if (at < 5) {
    // 专业之树: everyone's field on one tree
    await bt.say(['yao|对了，白板背面还有一棵树。', '|上面挂满了小灯，每盏灯旁边写着一个专业。']); if (!ok()) return;
    if (bt.guest) { await bt.guest.ask(); if (!ok()) return; }
    await this.overlay('MajorTree'); if (!ok()) return;
    // 拼搏地图: everyone's school as a lantern on one world map
    await bt.say(['yao|还有一张地图。这次不是家乡，是我们现在在拼的地方。']); if (!ok()) return;
    await this.overlay('SchoolMap'); if (!ok()) return;
    keep(5); }
    await bt.say(['yao|我有时候会想，大家拼成这样，到底是为了什么。', 'me|为了毕业？', 'yao|……也算。', 'yao|可能就是想多学一点，再带回去一点。让在乎的人过得好一点，让我们长大的那个地方，也好一点。', 'yao|小时候觉得「家国」是课本里的词。今晚看着这张地图，忽然觉得它很近——就是这些灯笼，一盏挨着一盏。', 'me|每一盏都亮一点，就很亮了。']); if (!ok()) return;
    await bt.say(['yao|说起来……一年的硕士真的很短。九月才来，转眼一个学期就没了，明年这个时候，大家就散在世界各地了。', 'me|嗯。', 'yao|可是人生很长啊。', 'yao|一年很短，但我希望——我们能做一辈子的朋友。', 'me|……一辈子很长。', 'yao|所以才要从今晚开始算。']); if (!ok()) return; await bt.stage([['bd', ['me|「海内存知己，天涯若比邻。」', 'yao|……你还会背诗？', 'me|刚好记得这一句。']]]); if (!ok()) return;
    await bt.say(['yao|那——就到这里吧。', 'yao|还记得我名字里的那个「梦」字吗？今晚这一路，就当是我请你做的一场梦。', 'yao|梦结束了，也不代表发生过的事情就不存在了。', 'yao|……对了，这个给你。差点忘了。']); if (!ok()) return;
    await this.overlay('Invite'); if (!ok()) return; bt.AU.play('ending', 2);
    await bt.say(['yao|不是梦里的那种冒险——是真的。', 'yao|地图上那么多图钉，我们一个一个去。', 'yao|一路顺风，队友。', (this.vis ? 'yao|下次来曼城，记得找我。' : 'yao|下学期实验室见。别再让 TurtleBot 撞墙了。'), 'me|……你也是。']); if (!ok()) return;
    this.me.y = GY; this.tweens.add({ targets: this.me, x: 420, duration: 2600 }); await this.wait(2.8); if (!ok()) return; this.me.setVisible(false);
    bt.AU.sfx('whistle', .8); bt.AU.sfx('steam', .6); this.train.out = true; await this.wait(1.5); if (!ok()) return;
    this.yao.y = GY; this.yao.setFlipX(true); bt.bark('拜拜——！', 'yao', 3); await this.wait(2.5); if (!ok()) return;
    { const m = (bt.G.cho || {}).meet ?? 0; await bt.card('EPILOGUE', '搭档风格 · ' + ['默契', '较劲', '照顾'][m], ['In Sync', 'Friendly Rivals', 'Looking Out for Each Other'][m], 3); } if (!ok()) return;
    await bt.fade(1, 2.5); bt.finishGame();
  }
  update(_t: number, dms: number) {
    const bt = BT(); if (!bt || !bt.alive(this.tok)) return; const dt = Math.min(dms / 1000, .05), t = this.time.now / 1000;
    autoWalk(this, this.me, (bt.G.gender === 'f' ? 'tMeF' : bt.G.gender === 'n' ? 'tMeN' : 'tMe'), t); autoWalk(this.yao, this.yao, 'tDream', t); this.sun = Math.min(1, this.sun + dt / 120);
    if (this.train.out) { this.train.v += dt * 300; this.train.x -= this.train.v * dt; } else this.train.x += (this.train.tx - this.train.x) * Math.min(1, dt * 1.1);
    if (this.stay) { this.stayT += dt; this.lineT -= dt; if (this.lineT <= 0) { this.lineT = Phaser.Math.FloatBetween(16, 26); bt.bark(Phaser.Utils.Array.GetRandom(['雪好像小了。', '听，钟声。', '下学期的设计项目，我们一组吧？', '下次一起打瓦吧，我带你上分。', '冠军赛那天，一起看比赛？', '回国第一件事：吃一盘白菜炒年糕，再来个韭菜炒蛋。', '春节的时候，唐人街有舞龙。一起去看？', '英国人圣诞节吃百果馅饼，我还是更想吃饺子。'])); } if (this.stayT > 8) bt.showStay(); if (!bt.UI.album && (bt.hit('act') || Phaser.Input.Keyboard.JustDown(this.input.keyboard!.addKey('E', false)))) bt.openAlbum(); }
    const g = this.g; g.clear();
    if (this.kit.ready) { this.trainPic.x = this.train.x; const y = 560 - this.sun * 120; this.kit.glow('s', 1500, y, 900, 900, 0xffd8a0, .5, -3); this.kit.glow('s2', 1500, y, 210, 210, 0xfff4d8, .9, -3); this.kit.glow('w', 960, 420, 3400, 1500, 0xffb890, .16 + .14 * this.sun, -3); }
    else {
    // sunrise sky over Piccadilly
    const top = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0x3a4a9a), Phaser.Display.Color.ValueToColor(0x6a9ae8), 100, this.sun * 100);
    g.fillGradientStyle(Phaser.Display.Color.GetColor(top.r, top.g, top.b), Phaser.Display.Color.GetColor(top.r, top.g, top.b), 0xffb08a, 0xffd8a8, 1).fillRect(0, 0, W, 620);
    g.fillStyle(0xfff0c0, .9).fillCircle(1500, 560 - this.sun * 120, 90); g.fillStyle(0xffe8b0, .25).fillCircle(1500, 560 - this.sun * 120, 170);
    for (let i = 0; i < 16; i++) { const x = i * 130, h = 140 + (i * 67 % 180); g.fillStyle(0x8a7ab0, 1).fillRect(x, 620 - h, 120, h); for (let wy = 640 - h; wy < 600; wy += 34) for (let wx = x + 10; wx < x + 110; wx += 28) g.fillStyle((wx + wy + i) % 4 ? 0xffe0a0 : 0x6a5a90, 1).fillRect(wx, wy, 14, 18); }
    // the glass train shed
    for (let i = 0; i < 6; i++) { const x0 = i * 340 - 40; g.lineStyle(14, 0x5a6a9a, 1).beginPath(); g.arc(x0 + 170, 620, 200, Math.PI, 0); g.strokePath(); g.fillStyle(0xbfe0ff, .18).fillRect(x0, 420, 340, 200); }
    g.fillStyle(0xffffff, .9).fillRoundedRect(640, 230, 640, 70, 16); g.fillStyle(0x2a3a6a, 1).fillRoundedRect(650, 240, 620, 50, 12);
    g.fillStyle(0xb8a8d8, 1).fillRect(0, 620, W, 190); g.fillStyle(0x8a7ab0, 1).fillRect(0, 780, W, 30);
    // train (behind platform)
    const tx = this.train.x; g.fillStyle(0x2a5ad8, 1).fillRoundedRect(tx, 600, 1500, 200, 30); g.fillStyle(0xffd23a, 1).fillRect(tx, 740, 1500, 18); for (let w = 0; w < 12; w++) g.fillStyle(0xd8f0ff, 1).fillRoundedRect(tx + 50 + w * 120, 630, 90, 80, 12);
    // platform
    g.fillStyle(0xd8dcec, 1).fillRect(0, 800, W, 280); g.fillStyle(0xffd23a, 1).fillRect(0, 800, W, 14); g.fillStyle(0xf8fbff, 1).fillRect(0, 814, W, 10);
    g.fillStyle(0x7a5a3a, 1).fillRoundedRect(930, 790, 220, 20, 8).fillRect(950, 810, 14, 40).fillRect(1116, 810, 14, 40);
    g.fillStyle(0x3a3a5a, 1).fillRect(1500, 520, 14, 300); g.fillStyle(0xffffff, 1).fillCircle(1507, 520, 46); g.lineStyle(5, 0x2a2a3a, 1).strokeCircle(1507, 520, 46).lineBetween(1507, 520, 1507, 490).lineBetween(1507, 520, 1530, 526);
    g.fillStyle(0xd8303a, 1).fillRoundedRect(280, 640, 140, 180, 16); g.fillStyle(0xfff4d8, 1).fillRect(300, 670, 100, 70);
    }
    const f = this.fx; f.clear(); for (const fl of this.flakes) { fl.y += (20 + fl.z * 40) * dt; fl.x += Math.sin(t + fl.z * 6) * 10 * dt; if (fl.y > H) { fl.y = -10; fl.x = Math.random() * W; } f.fillStyle(0xffffff, .5 + fl.z * .4).fillCircle(fl.x, fl.y, 2 + fl.z * 3); }
  }
}
