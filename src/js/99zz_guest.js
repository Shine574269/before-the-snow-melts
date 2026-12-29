// ===== guest edition (index.html?guest, linked as /guest/): for a visitor with little time =====
// Two ways in: the quick story (the whole night in short scenes, with one-press hints for puzzles and nothing that can hurt you),
// or the full story with gentler games. Every game can be skipped and the story
// goes on from there: each scene's skipGame() returns what the skip button should do right now (null while people are talking).
// Own save (see KS in 00_core.js); never reads or writes the shared sheet; no leaderboard. The normal game's rules are unchanged.
if(window.__GUEST){(()=>{
 // The quick story. pre / post: what is said before and after the game (an item without a '|' switches the picture). g: the game,
 // as BT.guest.stop for the scenes; how: shown when the game starts.
 const Q=[
  {t:'实验室的最后一夜',bg:'labBg',mu:'lab',ch:0,sc:'Lab',g:'circuit',
   pre:['|平安夜，晚上十一点。曼彻斯特大学的机器人实验室里只剩你一个人。','|桌上有一块坏掉的电路板。修好它，天花板上那串圣诞灯才会亮。','me|……再试最后一次就走。'],
   how:'点格子转动电线，让电流走到每一个灯泡。想快点过，就一直点上面的「提示」。',
   post:['|最后一格接通，圣诞灯一盏接一盏亮了起来，一路亮到门口。']},
  {t:'最后一趟快递',bg:'labBg',mu:'lab',ch:0,sc:'Lab',g:'bot',
   pre:['|旁边那台 TurtleBot 还亮着灯。它今晚还有最后一趟活：捡起礼物，回到充电桩。','me|写完这段程序就关灯。'],
   how:'↑ ← → 写指令，C 切到子程序 P，F 调用 P，J 运行。一直点「提示」，它会替你把程序写完。',
   post:['|小车停回充电桩，绿灯亮了。','me|晚安，小家伙。','|你抬头看了一眼钟。末班车是 23:48。快跑！']},
  {t:'错过末班车',bg:'station',mu:'meet',ch:2,sc:'Rooftop',g:'roof',
   pre:['|Oxford Road 站。末班车的尾灯刚刚消失在雪里。站台上只剩两个人。','yao|你也是来赶末班车的？','me|……我看起来像赶上了吗？','yao|不像。像刚跑完马拉松，发现终点线被人搬走了。','yao|等等，你是控制课坐第三排的那个吧？我是 Dream。','yao|反正走不了了。圣诞市集还开着，走，我请你喝热苹果汁。','market','|市集上，Dream 顺手替你「赢」走了摊主的镇摊之宝，一只金色小鸭。','|摊主追了出来。摊主身后，暴风雪也追了出来。','run','yao|跑！上屋顶！'],
   how:'← → 换道，空格跳，↓ 滑铲。你是无敌的，撞到什么都没关系。',
   post:['roof','|Northern Quarter 的屋顶上，雪是横着飞的。整座城在你们脚下亮着。']},
  {t:'阁楼里的两座钟',bg:'roof',mu:'silent',ch:2,sc:'Rooftop',g:'attic',pre:[],post:[]},
  {t:'雪橇和极光',bg:'mapNight',mu:'sled',ch:3,sc:'HillSled',g:'sled',
   pre:['|Deansgate 的积雪堆到了二楼。路边的热汤摊冻住了，怎么也点不着火。','|Dream 拢起双手。她的手心里，亮起了一小团橘色的火。','me|……你刚才是怎么做到的？','yao|心里有火的人，不会被冻住。','sled','yao|那边停着一架雪橇。坐稳了！'],
   post:['aurora','|雪橇停下来的时候，天上亮起了绿色的光。曼彻斯特很少能看见极光。','yao|你看，那四颗连成一个钩子的星星。那是白羊座，我的星座。']},
  {t:'圣诞庆典',bg:'square',mu:'fest',ch:4,sc:'Festival',g:'dance',
   pre:['|Albert Square。市政厅的钟楼底下，圣诞庆典正热闹。','yao|来曼城三个月了，天天泡在 lab，今天谁也别提 deadline。'],post:[]},
  {t:'让时间停下的烟花',bg:'fireworks',mu:'fest',ch:4,sc:'Festival',g:'fire',pre:[],post:[]},
  {t:'列车上的雪球大战',bg:'clockstop',mu:'train',ch:5,sc:'TrainDef',g:'train',
   pre:['|钟停了，暴雪压了下来。雪里那些眼睛发着冷光的影子，叫「雪魇」。','train','|你们跳上一列货运列车。车厢里装着今晚要送出去的圣诞礼物，雪魇已经钻进去了。','yao|用雪球炸它们，一炸就碎。'],
   how:'方向键走，J 放雪球炸弹，E 让 Dream 融掉身边的冰。清完就走右边的门。你是无敌的，炸到自己也没事。',
   post:['blizzard','|最后一只雪魇碎了。可是山坡上的积雪整片滑了下来，直直冲向列车。','me|Dream！抓紧——']},
  {t:'镜子里的人',bg:'blizzard',mu:'mirror',ch:8,sc:'Mirror',g:'mirror',
   pre:['|你一个人醒在陌生的街口。手里只剩她塞给你的提灯。','|风雪里，远处有一盏路灯亮着。又一盏。是她一路点过来的。','reunion','|你跟着灯走到钟楼底下，雪魇围了上来。一道火光从背后扫过，有人提着灯跑了回来。','yao|我就知道你会跟着灯走。比任何导航都准。','tunnel','|钟楼的正门冻死了，你们从下水道爬进去，在旧锅炉房里找到一卷 1877 年的图纸。','|钟芯旁边画着两个并排的摆锤。页边有一行铅笔字：Two beats keep time.','yao|两个心跳，才能让时间走下去。','mirror','|通往塔顶的长廊两侧全是镜子。一晃神，Dream 被困在了镜子的另一边。'],
   how:'方向键同时移动两个人，让两个人都站到圆圈上。一直点「提示」，它会一步一步替你走。',
   post:['clock','|镜子碎开，Dream 跌了出来，正好撞在你身上。','yao|……有件事我得告诉你。九月刚到曼城的那个凌晨，我一个人站在这座钟下面，许愿让时间停下来。','yao|今晚看烟花的时候，我又许了一次。钟是被我的愿望按住的。','me|还记得惠更斯的那两座钟吗？一座钟自己走，会越走越偏。两座挂在一起，就能走稳。','yao|……一个人也是。']},
  {t:'共享心跳',bg:'clock',mu:null,ch:8,sc:'Boss',g:'heart',pre:[],post:[]},
  {t:'想家墙',bg:'dawn',mu:'farewell',ch:9,sc:'HomeMap',g:'home',
   pre:['|Piccadilly 站，天亮了。列车二十分钟后重新发车。','yao|……原来才过去了几个小时。','yao|……说起来，你家在哪儿？','|候车大厅的墙上挂着一张很大的世界地图，上面钉满了小图钉。旁边的牌子写着：「想家墙 · 把你的家钉在这里」。','yao|来曼城读书、工作的人，都会在上面钉一下自己的家。','yao|你也钉一个吧。再写一句——你最想念家里的什么。'],
   post:x=>[x&&x.city?`yao|${x.city}……原来你家在那里。`:'yao|不想说也没关系。家在心里就行。','yao|你看，钉了这么多。从这么远的地方来，凑到了同一座城市、同一个平安夜。','yao|九月那天凌晨，我一个人站在钟楼下面，以为只有我在想家。','yao|……原来大家都一样。']},
  {t:'车窗上的方程',bg:'dawn',mu:'farewell',ch:9,sc:'Graph',g:'graph',
   pre:['yao|如果没有错过那班车，你会不会觉得今天更好一点？',{c:['还是今天比较有意思。','至少认识了一个不错的队友。'],r:[['yao|嗯。我也这么觉得。'],['yao|只是「不错」？……好吧，我接受。']]},'|列车的窗户上起了一层雾。Dream 伸出手指，在玻璃上画了一横一竖。','me|……坐标轴？','yao|嗯。我画，你来转参数。'],
   how:'拖动滑块，或者按住 ← →。点「提示」会直接转到对的位置。',
   post:['|天边的第一道光，从那颗心里透了进来。','yao|等雾散了，它就没了。','me|方程还在。','yao|……对。方程还在，随时都能再画一遍。']},
  {t:'约定和许愿树',bg:'dawn',mu:'farewell',ch:9,sc:'WishTree',g:'wish',
   pre:['yao|对了，这个给你。','|她撕下一张便签，在上面写了几行字。','yao|「下学期 lab 见。我请你吃辣椒炒肉——不放香菜。」','yao|别弄丢了，这是约定。','yao|等等，走之前还有一件事。','|大厅中央立着一棵光秃秃的圣诞树，旁边一块小白板：「用代码画一棵树，再挂上你的愿望」。','yao|……这一看就是哪个写代码的人干的。'],
   post:['yao|我也挂了一张。','yao|九月那天凌晨，我对着钟楼许的愿是「让时间停下来」——差点把整座城冻住。','yao|这次换一个往前走的。']},
  {t:'专业之树',bg:'dawn',mu:'farewell',ch:9,sc:'MajorTree',g:'major',
   pre:['yao|对了，白板背面还有一棵树。','|上面挂满了小灯，每盏灯旁边写着一个专业。',()=>ask()],post:[]},
  {t:'拼搏地图',bg:'dawn',mu:'farewell',ch:9,sc:'SchoolMap',g:'school',
   pre:['yao|还有一张地图。这次不是家乡，是我们现在在拼的地方。'],
   post:['yao|我有时候会想，大家拼成这样，到底是为了什么。','me|为了毕业？','yao|……也算。','yao|可能就是想多学一点，再带回去一点。让在乎的人过得好一点，让我们长大的那个地方，也好一点。','me|每一盏都亮一点，就很亮了。']},
  {t:'在雪融化之前',bg:'dawn',mu:'farewell',ch:9,sc:'Invite',g:'invite',
   pre:['yao|一年很短，但我希望——我们能做一辈子的朋友。','me|……一辈子很长。','yao|所以才要从今晚开始算。','me|「海内存知己，天涯若比邻。」','yao|……对了，这个给你。差点忘了。'],
   post:['bridge','yao|不是梦里的那种冒险——是真的。','yao|地图上那么多图钉，我们一个一个去。','yao|一路顺风，队友。下学期实验室见。别再让 TurtleBot 撞墙了。','me|……你也是。']}];
 // Made-up entries for the wall, the trees and the maps of the ending: city, lat, lon, what they miss, wish, tree, field, university.
 // No names; every screen that shows them says they are examples. What the visitor writes stays in this browser.
 const DEMO=[
  ['成都',30.66,104.07,'楼下茶馆的竹椅子。','希望明年能多睡一点。',0,'计算机科学','清华大学'],
  ['利兹',53.8,-1.55,'周日的烤牛肉。','希望论文一次就过。',1,'机械工程','University of Leeds'],
  ['班加罗尔',12.97,77.59,'雨后的茶摊。','希望实验数据别再丢了。',2,'机器人','University of Manchester'],
  ['广州',23.13,113.26,'早茶店里吵吵闹闹的声音。','希望大家都平安。',0,'医学','中山大学'],
  ['都柏林',53.35,-6.26,'海边的风。','希望下雪的时候列车也准点。',1,'历史学','Trinity College Dublin'],
  ['西安',34.34,108.94,'城墙上的傍晚。','希望第一次上课别紧张。',2,'土木工程','西安交通大学'],
  ['伊斯坦布尔',41.01,28.98,'渡轮上的海鸥。','希望学会做一道拿手菜。',0,'建筑学','University of Sheffield'],
  ['哈尔滨',45.8,126.53,'冬天的冰灯。','希望今年的雪晚一点化。',1,'自动化','哈尔滨工业大学'],
  ['首尔',37.57,126.98,'深夜还开着的小吃店。','希望乐队能排完一首歌。',2,'音乐','Seoul National University'],
  ['爱丁堡',55.95,-3.19,'石头台阶和雾。','希望学生们都喜欢明年的课。',0,'哲学','University of Edinburgh'],
  ['上海',31.23,121.47,'弄堂口的梧桐树。','希望找到喜欢的工作。',1,'经济学','复旦大学'],
  ['圣保罗',-23.55,-46.63,'夏天的圣诞节。','希望能带家人来看一次雪。',2,'物理学','Imperial College London'],
  ['武汉',30.59,114.3,'江边的晚风。','希望毕业那天是晴天。',0,'计算机科学','武汉大学'],
  ['内罗毕',-1.29,36.82,'很近很亮的星星。','希望做出有用的东西。',1,'电气工程','University of Oxford'],
  ['多伦多',43.65,-79.38,'结了冰的湖。','希望和老朋友再滑一次冰。',2,'心理学','University of Toronto'],
  ['杭州',30.27,120.15,'湖边的桂花香。','希望机器人这次能走直线。',0,'机器人','浙江大学'],
  ['东京',35.68,139.69,'便利店的关东煮。','希望每天都有时间散步。',1,'材料科学','University of Tokyo'],
  ['悉尼',-33.87,151.21,'海滩上的圣诞帽。','希望下次回家不用赶飞机。',2,'生物学','University of Sydney'],
  ['加的夫',51.48,-3.18,'橄榄球赛日的歌声。','希望球队赢一次。',0,'数学','Cardiff University'],
  ['慕尼黑',48.14,11.58,'市集上的热红酒。','希望项目按时做完。',1,'机械工程','Technical University of Munich'],
  ['南京',32.06,118.8,'秋天满地的叶子。','希望重要的人身体健康。',2,'法学','南京大学'],
  ['纽约',40.71,-74.01,'第一场雪后的公园。','希望少开一点会。',0,'计算机科学','MIT'],
  ['开罗',30.04,31.24,'河上的日落。','希望明年再来看灯。',1,'化学','University of Bristol'],
  ['新加坡',1.35,103.82,'下雨前的味道。','希望学会骑自行车。',2,'设计','National University of Singapore']];
 {const load0=BT.homes.load;BT.homes.load=async()=>{await load0();HOMES.list=DEMO.map((d,i)=>homeClean({id:'demo'+i,name:'例子',city:d[0],lat:d[1],lon:d[2],msg:d[3],wish:d[4],tree:d[5],major:d[6],school:d[7]})).concat(HOMES.list.filter(r=>r.id==='me'));return HOMES.list}}
 const STEP=['HomeMap','WishTree','MajorTree','SchoolMap','Invite']; // the quiet parts of the ending: not games
 const OVER=['Arcade','HomeMap','WishTree','MajorTree','SchoolMap','Invite','Graph','Dumpling','Guzheng','Latin'];
 G.unlocked=9;if(!G.gender||!HAD_SAVE)G.gender='n';G.run=G.run||{};G.run.full=false;G.done=false;G.guest=G.guest||{};if(!G.guest.easy){G.guest.easy=1;G.diff='story'}save();
 let qi=-1,stop='',over=null; // scene of the quick story you are in; its game while it runs; called when that game ends
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=e=>{e.stopPropagation();AU.init();f()};return b};
 const root=el('div','pe');root.id='guest';$('#menu').after(root);
 const bar=el('div');bar.id='gbar';bar.hidden=true;const bSkip=btn('fullBtn','',()=>skip()),bHint=btn('fullBtn main','💡 提示',()=>help()),bMenu=btn('fullBtn','☰ 目录',()=>home());bar.append(bHint,bSkip,bMenu);
 if(COARSE)document.body.appendChild(bar);else $('#bFull').before(bar);
 const st=el('style');st.textContent='#chpanel .sub{display:none}#guest{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:.55em;padding:2.5% 5%;overflow-y:auto;text-align:center;background:radial-gradient(ellipse at 50% 0%,#1e3060f7,#050a18fc);font-size:.92em}#guest h2{margin:0;font:900 2.1em/1.1 "Wenkai",serif;color:#fff4dc}#guest .sub{margin:0;max-width:46em;color:#c8d2ee;font-size:.82em;line-height:1.5}#guest .row{display:flex;flex-wrap:wrap;gap:.6em;justify-content:center;margin:.2em 0}#guest .box{max-width:40em;display:flex;flex-direction:column;gap:.7em;align-items:center}#guest .d{margin:0;font-size:1em;line-height:1.6;color:#eef3ff}#guest .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8em;width:min(100%,50em);margin:.2em 0}#guest .two button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;min-height:5.2em;padding:.7em 1em;border-radius:14px;border:2px solid #ffd47a;background:#24407a;color:#fff4dc;cursor:pointer;font:400 .82em/1.35 "Fredoka","Kuaile",sans-serif}#guest .two button:hover,#guest .two button:focus-visible{background:#33569c;outline:none;box-shadow:0 0 0 3px #ffd47a66}#guest .two b{font:900 1.75em/1.1 "Wenkai",serif;color:#ffd47a}#guest .foot{margin:.2em 0 0;font-size:.7em;color:#9fb0d8}#gbar{display:flex;gap:6px;flex:none;align-self:center;margin-left:auto}#gbar[hidden]{display:none}#gbar .fullBtn{margin-left:0;white-space:nowrap}header:has(#gbar:not([hidden])){flex-wrap:nowrap}header:has(#gbar:not([hidden])) h1{white-space:nowrap}header:has(#gbar:not([hidden])) h1 small{display:none}header:has(#gbar:not([hidden])) #bFull{margin-left:0;white-space:nowrap}@media (pointer:coarse){#gbar{position:fixed;z-index:32;top:max(8px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);margin:0}#gbar .fullBtn{min-height:34px}#gbar.side{flex-direction:column;align-items:flex-start;left:max(4px,env(safe-area-inset-left,0px));top:max(4px,env(safe-area-inset-top,0px));transform:none}#gbar.side .fullBtn{white-space:normal;max-width:76px;padding:4px 7px;font-size:12px;line-height:1.2;text-align:left}}#gbar .main{border-color:#ffd47a;color:#ffd47a}#qbg{inset:0;background:#050a18 center/cover;overflow:hidden}#qbg[hidden]{display:none}#qbg::after{content:"";position:absolute;inset:0;background:linear-gradient(#050a18b0,#050a1830 45%,#050a18a0)}#qbg p{position:absolute;z-index:1;left:3%;top:4%;margin:0;font:700 .95em/1.3 "Fredoka","Kuaile",sans-serif;color:#ffe7b0;text-shadow:0 2px 6px #000}#gask{pointer-events:auto;position:absolute;z-index:12;left:50%;top:50%;transform:translate(-50%,-50%);width:min(34em,88%);max-height:94%;overflow:auto;box-sizing:border-box;padding:1em 1.3em;border-radius:16px;border:2px solid #ffd47a;background:#0c1734f5;color:#eef3ff;font:400 .85em/1.4 "Fredoka","Kuaile",sans-serif}#gask h3{margin:0 0 .4em;font-size:1.35em;color:#ffe7b0}#gask label{display:block;margin:.5em 0;color:#ffe7b0}#gask input{display:block;width:100%;box-sizing:border-box;margin-top:.25em;font:inherit;font-size:max(16px,1em);color:#fff;background:#1a2a5a;border:2px solid #4a6ab8;border-radius:10px;padding:.45em .7em}#gask p{margin:.5em 0;font-size:.85em;color:#c8d4f0}#gask .row{display:flex;gap:.7em;justify-content:flex-end}@media (max-width:1000px){header #keyhint{display:none}}@media (max-width:640px){#guest{font-size:.8em;justify-content:flex-start}}';document.head.appendChild(st);
 {const K=window.K_CG;if(K&&K.labBg)K.lab=K.lab_f=K.labBg} // the opening card without the robot arm
 const pic=el('div');pic.id='qbg';pic.hidden=true;$('#dlg').before(pic);
 const show=()=>{pic.hidden=true;root.hidden=false;$('#menu').hidden=true;bar.hidden=true;root.textContent=''},hide=()=>{root.hidden=true;$('#menu').hidden=true;bar.hidden=false;label()};
 const toast0=UI.toast;UI.toast=function(...a){if(qi<0)return toast0.apply(this,a)}; // coins and collectables mean nothing in the quick story
 const out=()=>{{const f=$('#gask');if(f)f.remove()}qi=-1;stop='';over=null;pic.hidden=true};
 const title0=toTitle;toTitle=function(){out();title0();menu()};
 function home(){if(PAUSED)setPause(false);toTitle()}
 function menu(){show();const left=G.guest.q|0;
  root.append(el('h2','',__EN?'Before the Snow Melts':'在雪融化之前'),el('p','sub','一个曼大机器人专业的学生做的小游戏：平安夜错过末班车，两个同学一起穿过暴风雪里的曼彻斯特。这是访客版：每个小游戏都能跳过，跳过以后故事照常往下走；不会把任何成绩或存档传到网上。'));
  const two=el('div','two'),big=(t,d,f)=>{const b=btn('','',f);b.append(el('b','',t),el('span','',d));return b},at=G.guest.story,on=at!=null&&at>=0;
  two.append(big('快速剧情',left>0?`接着看第 ${left+1} 幕，一共 ${Q.length} 幕`:'约 25 分钟讲完整个故事 · 解谜随便点提示，冒险全程无敌',()=>run(left)),big('完整故事',on?`接着玩第 ${at} 章`:'约 3 到 4 小时 · 难度调低了，每个小游戏都能跳过',()=>on?goOn():fresh()));root.append(two);
  const r=el('div','row');r.append(btn('btn','任选一章',()=>openChapters()));if(left>0)r.append(btn('btn','快速剧情从头看',()=>run(0)));if(on)r.append(btn('btn','完整故事从头玩',()=>fresh()));r.append(btn('btn','⚙ 设置',()=>openSettings()));root.append(r);
}
 function end(story){show();const b=el('div','box'),r=el('div','row');r.append(btn('btn main','回到目录',()=>home()),btn('btn','任选一章',()=>openChapters()));
  b.append(el('h2','','谢谢你来玩'),el('p','d',story?'故事到这里就结束了。钟又走起来了，雪也快化了。':'故事到这里就结束了。钟又走起来了，雪也快化了。这一夜还有很多没讲到的地方，都在完整故事里。'),r,el('p','foot','一个曼大 Robotics 学生做的小游戏 —— Dream'));root.append(b)}
 // the full story keeps its own place while the quick one borrows its chapters
 function fresh(){runReset();G.run.full=false;G.mem=[];G.clues=[];G.fails=0;G.sub=null;G.chSnap=null;G.guest.tour=0;startCh(0)}
 function goOn(){const n=G.guest.story;if(G.guest.tour){G.sub=G.guest.sub||null;G.guest.tour=0}G.last=n;startCh(n)}
 // ---- the quick story: picture and dialogue, then the game, then the next scene ----
 const face=k=>{const K=window.K_CG||{};return (G.gender==='f'&&K[k+'_f'])||K[k]||''};
 function stage(i,bg){hide();const b=Q[i];go(()=>({isQ:1,update(){},draw(){ctx.fillStyle='#050a18';ctx.fillRect(0,0,W,H)}}));$('#pauseBtn').hidden=true;const f=$('#fade');f.style.transition='none';f.style.opacity=0;
  pic.textContent='';pic.append(el('p','',`${i+1} / ${Q.length} · ${b.t}`));pic.style.backgroundImage=`url(${face(bg||b.bg)})`;pic.hidden=false;AU.play(b.mu,1.2);return sceneTok}
 async function talk(lines,tok){let L=[];const flush=async()=>{if(L.length){const x=L;L=[];await say(x)}};
  for(const l of lines){if(Array.isArray(l)){await flush();if(!alive(tok))return;await choose(l)}else if(typeof l==='function'){await flush();if(!alive(tok))return;await l()}else if(l.c){await flush();if(!alive(tok))return;const n=await choose(l.c);L.push(...l.r[n]||l.r[0])}else if(l.includes('|'))L.push(l);else{await flush();if(!alive(tok))return;pic.style.backgroundImage=`url(${face(l)})`}if(!alive(tok))return}
  await flush()}
 function launch(){const b=Q[qi];if(!G.guest.tour){G.guest.tour=1;G.guest.sub=G.sub}G.sub=null;G.last=b.ch;save();pic.hidden=true;stop=b.g;hide();window.__phgo(b.sc);const tok=sceneTok;if(b.how){const iv=setInterval(()=>{if(!alive(tok)){clearInterval(iv);return}if($('#fade').style.opacity>.5||UI.active())return;clearInterval(iv);hint(b.how,10)},500)}}
 async function run(i){for(;i<Q.length;i++){const b=Q[i];G.guest.q=i;save();
   let tok=stage(i);qi=i;await talk(b.pre,tok);if(!alive(tok))return;
   const x=await new Promise(res=>{over=res;launch()}),post=typeof b.post==='function'?b.post(x):b.post;
   if(post.length){tok=stage(i,post[0].includes('|')?'':post[0]);await talk(post,tok);if(!alive(tok))return}}
  G.guest.q=0;save();out();title0();end()}
 function finish(x){const f=over;if(!f)return;over=null;stop='';AU.sfx('perfect',.5);f(x)}
 // before the tree of fields and the map of universities: whose light is it? Teachers and visitors answer too, or leave it out
 function ask(){return new Promise(res=>{const f=el('form');f.id='gask';const inp=(t,v,ph,list)=>{const l=el('label','',t),i=el('input');i.maxLength=60;i.value=v||'';i.placeholder=ph;i.autocomplete='off';if(list)i.setAttribute('list',list);l.append(i);f.append(l);return i};
  f.append(el('h3','','把你的灯也挂上去'));const m=inp('你的专业或研究领域',G.major,'Robotics'),s=inp('你在哪里读书或工作',G.school,'University of Manchester',($('#pickSchool')||f).getAttribute('list'));f.append(el('p','','读书、教书、做研究都可以。只存在这台设备上，不会上传。'));
  const r=el('div','row'),done=()=>{f.remove();BT.touchKeys&&BT.touchKeys(null);res()};BT.touchKeys&&BT.touchKeys({joy:false,esc:null});r.append(btn('btn','跳过',done));const ok=el('button','btn main','挂上去');r.append(ok);f.append(r);f.onsubmit=e=>{e.preventDefault();G.major=m.value.trim();G.school=s.value.trim();save();done()};
  for(const k of ['keydown','keyup','pointerdown'])f.addEventListener(k,e=>e.stopPropagation());$('#dlg').after(f);if(!COARSE)m.focus()})}
 BT.guest={get stop(){return stop},done:finish,ask};
 // the normal flow, with the quick story in front of it
 const next0=nextCh;nextCh=BT.nextCh=function(n){if(stop){finish();return}G.guest.story=n;return next0(n)};
 const start0=startCh;startCh=function(n){if(stop&&S&&S.isCh&&n===G.last){launch();return}out();if(G.guest.tour){G.guest.tour=0;G.sub=null}G.guest.story=n;hide();return start0(n)};window.__go=startCh;
 showResult=function(){$('#endtx').hidden=true;G.done=false;out();G.guest.story=null;save();title0();end(true)};showBoard=function(){};
 // ---- the skip button: the game you are in, or on to the next part of the story ----
 const live=()=>{const p=window.__ph;if(!p||$('#ph').hidden)return[];return p.scene.scenes.filter(s=>s.scene.key!=='Boot'&&s.sys.settings.status>=2&&s.sys.settings.status<=7)};
 // -> {t:'talk'|'game'|'go', f} or null when there is nothing to skip (a conversation, a cut scene)
 function act(){if($('#gask'))return null;if(stop)return{t:STEP.includes(Q[qi].sc)?'step':'game',f:()=>finish()};if(qi>=0)return UI.lines?{t:'talk',f:()=>UI.skipAll()}:null;const L=live(),o=L.find(s=>OVER.includes(s.scene.key));
  if(o)return{t:STEP.includes(o.scene.key)?'step':'game',f:()=>{if(o.scene.key!=='Arcade')o.finish();else if(o.res)o.closeResult(false);else{o.played=true;o.leave()}}};
  const s=L[L.length-1];if(!s||UI.active())return null;
  if(s.scene.key==='Journey')return{t:'go',f:()=>{const n=G.jrNext;G.jrNext=null;startCh(n==null?Math.min(9,G.last+1):n)}};
  const k=s.skipGame&&s.skipGame();return k?k.go?{t:'go',f:k.go}:{t:'game',f:k}:null}
 const helper=()=>{if(!stop||UI.active()||/^(roof|sled|dance|home|wish|major|school|invite)$/.test(stop))return null;const L=live(),s=L[L.length-1];return s&&(s.helpStep&&s.scene.key!=='Arcade'?()=>s.helpStep():s.hintNow?()=>{const t=nextHint();if(t)hint(t,12)}:null)};
 function help(){const h=helper();if(h){AU.sfx('page',.4);h()}}
 addEventListener('keydown',e=>{if(e.code==='KeyH'&&stop&&!PAUSED&&!/INPUT|TEXTAREA/.test(e.target.tagName||'')){e.stopImmediatePropagation();if(!e.repeat||stop!=='train')help()}},true);
 function label(){bHint.hidden=!helper();const a=act();bar.classList.toggle('side',!!a&&a.t==='step');bSkip.style.visibility=a?'':'hidden';if(a)bSkip.textContent=a.t==='talk'?'跳过这段对话 ▶':a.t==='step'?'跳过这一步 ▶':a.t==='game'?'跳过这个小游戏 ▶':'去下一段剧情 ▶'}
 setInterval(()=>{if(!bar.hidden)label()},200);
 function skip(){if(PAUSED)setPause(false);const a=act();if(a)a.f();label()}
 menu();
})()}
