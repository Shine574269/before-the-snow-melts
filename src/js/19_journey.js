// ===== the night journey: one clock, one body, one phone, carried from chapter to chapter =====
// Between chapters you see the map of Manchester: what time it is (Dream's airport train leaves Piccadilly at 04:36),
// how warm you are, how much battery is left, and a detour to choose. Each chapter ends with a grade that costs or
// saves time. Warmth / battery / bond then shape the next chapter (see jrMods) and the ending (see Dawn).
// the night clock starts when you reach Oxford Road (saved by the prologue; 23:48 if unknown) and runs to 04:36
function jrBase(){return G.arrive!=null?G.arrive:23*60+48}
function jrDeadline(){return 28*60+36-jrBase()}
const JR_NODES={1:['Oxford Road 站','错过末班车','hTree'],2:['北区屋顶','屋顶狂奔','hLights'],3:['Deansgate 雪坡','雪坡越野 · 冰湖','hSled'],4:['Albert Square','圣诞庆典','hWreath'],5:['维多利亚车场','列车雪球大作战','hLoco'],6:['安科茨','失散','hSnowPile'],7:['Deansgate 下水道','地下管道','hLantern'],8:['市政厅钟楼','共享心跳','hLamp'],9:['Piccadilly','在雪融化之前','hCabin']};
// par: rough minutes a first playthrough takes; base: story minutes the chapter costs at grade A; cold/bat: drain
const JR_CH={1:{par:14,base:24,cold:8,bat:6},2:{par:7,base:18,cold:18,bat:4},3:{par:7,base:16,cold:20,bat:4},4:{par:12,base:26,cold:6,bat:8},5:{par:9,base:20,cold:12,bat:6},6:{par:9,base:22,cold:14,bat:18},7:{par:16,base:24,cold:-6,bat:10},8:{par:22,base:22,cold:-4,bat:8}};
const GRADES=['C','B','A','S'];
// detours. t = minutes, warm/bat/coins/bond deltas; legs = which legs (target chapter) may offer it; fixed = always offered there
const DETOUR={
 rush:{n:'直接赶路',p:'不停下来',ic:'hSled',t:0,warm:-12,bat:-3,lines:['yao|走吧，跑起来就不冷了！','|你们踩着没过脚踝的雪往前冲。呼出来的白气连成一串。']},
 shortcut:{n:'抄小巷近路',p:'没人铲雪的后巷',ic:'hRocks',t:-12,warm:-20,bond:2,lines:['yao|地图说穿过这条巷子能省十分钟。','|巷子里的雪没过了小腿。你脚下一滑——','|一只手拽住了你的袖子。','yao|……站稳了？','me|站稳了。谢谢。','yao|记账。']},
 taxi:{n:'拦一辆出租车',p:'贵，但快',ic:'hWagon',t:-16,warm:10,coins:-15,need:{coins:15},lines:['|一辆亮着灯的黑色出租车居然停了下来。','yao|雪天加价……算了，我们 AA。','|车里的暖气开得很足。Dream 靠着车窗，差点睡着。']},
 tram:{n:'等 Metrolink 末班电车',p:'站台很冷，车很快',ic:'hLoco',t:-8,warm:-10,coins:-3,lines:['|电子屏上写着「Last tram: 2 min」。','yao|两分钟！跑！','|你们冲进车厢的一瞬间，门在身后关上了。车厢里只有你们两个人。','yao|……像包场。']},
 noodle:{n:'唐人街 · 还开着的中餐馆',p:'辣椒炒肉和热米饭',ic:'hLantern',t:22,warm:35,coins:-8,bond:4,lines:['|唐人街的红灯笼被雪压得低低的。一家中餐馆的灯还亮着。','yao|老板，辣椒炒肉，再来一个韭菜炒蛋！香菜一点都不要！','me|我也不吃香菜。','yao|……你也不吃？好，这个队友可以要。','yao|要是还有白菜炒年糕就完美了。……再来一盘凉拌黄瓜、一个番茄炒蛋。','me|你这是要摆一桌。','yao|想家了嘛。','|热饭下肚，指尖终于有了知觉。']},
 coop:{n:'Co-op 24 小时便利店',p:'充电宝和暖宝宝',ic:'hGiftA',t:10,warm:6,bat:40,coins:-6,lines:['|便利店的灯白得刺眼，收银员戴着一顶圣诞帽。','yao|充电宝，还有……暖宝宝！两包。','|冷柜里摆着一排鸡胸肉沙拉。','me|要不要带一盒？健康。','yao|鸡胸肉？不要。谢谢。','|她又顺手拿了一个圣诞拉炮。','yao|来，一人拉一头。','|「啪」的一声，掉出来一顶纸王冠和一张小纸条。','yao|「Why did the robot go on holiday? It needed to recharge.」','yao|机器人为什么去度假？因为它要 recharge——既是「充电」，也是「歇一歇、缓过来」。双关。','yao|……好冷。','me|和外面一样冷。']},
 cat:{n:'帮雪里的小猫找屋檐',p:'它在发抖',ic:'hSock',t:12,warm:-5,bond:5,lines:['|路边的垃圾桶后面有一团在发抖的毛球。','yao|是小猫！……你有没有围巾？','|你们用围巾把它裹起来，送到一家酒吧门口的雨棚下。老板探出头说：「交给我吧。」','yao|好了。今晚至少有一个家伙不用挨冻了。']},
 busker:{n:'听街头艺人唱圣诞歌',p:'他在 Market Street 路口',ic:'hNut',t:10,warm:-4,coins:-2,bond:4,lines:['|雪地里有人抱着吉他在唱圣诞歌，面前的琴盒里落了一层雪。','|你放进去两枚硬币。他冲你们眨了眨眼，换了一首更欢快的。','yao|……我们像是在演电影。','me|那我们是主角吗？','yao|是配角。主角是那只抢薯条的海鸥。']},
 library:{n:'中央图书馆的门廊下躲雪',p:'Dream 想讲一件事',ic:'hBench',t:15,warm:16,bat:-2,bond:5,lines:['|你们缩在中央图书馆的圆柱下面，看雪一层一层地落。','yao|跟你说个秘密。我九月刚到曼城那天，飞机晚点，到宿舍的时候已经是凌晨。','yao|我拖着箱子在城里迷路了，手机也没电了，最后走到了市政厅的钟楼下面。','yao|我在台阶上坐到天亮。那时候觉得，这座城好大，大到没有人会注意到我。','yao|现在不一样了。','|雪落在她的帽子上。她没有拍掉。']},
 phone:{n:'给家里报个平安',p:'国内已经是早上了',ic:'hLamp',t:8,warm:-3,bat:-15,bond:3,lines:['|Dream 拨了视频电话。屏幕那头是明亮的早晨，有人在厨房里煎蛋。','yao|妈，我没事，我和同学在一起……对，学校的同学。','yao|嗯，明天的飞机。……雪？一点点。','|她把镜头转向你。你只好挥了挥手。','yao|……我妈说你看起来很靠谱。','me|她只看到了我的围巾。']},
 snowball:{n:'在公园里打一场雪仗',p:'就五分钟',ic:'hSnowman',t:15,warm:-10,bond:6,lines:['|Whitworth 公园里的雪又平又厚，一个脚印都没有。','|一个雪球砸在你后脑勺上。','yao|白羊座从不偷袭——这是正面进攻！','|你们打到气喘吁吁，最后一起躺在雪里，看雪从路灯的光里落下来。','yao|……好了，五分钟到了。我们是不是在赶车？']},
 valorant:{n:'在网吧门口避一会儿雪',p:'顺便给手机充电',ic:'hCabin',t:14,warm:20,bat:18,coins:-4,bond:3,lines:['|一家通宵网吧的门口有暖风机。','yao|里面在放瓦的比赛回放！就看一局！','me|我们在赶车。','yao|半局。……好吧，就看这个残局。','|屏幕上，最后一个人 1v3 拆了包。整个网吧都喊了起来。','yao|看到没！下次我们也这样。','me|我负责拆包？','yao|你负责活着。']},
 bakery:{n:'凌晨开门的面包房',p:'刚出炉的 mince pie',ic:'hGinger',t:10,warm:15,coins:-5,bond:2,lines:['|街角的面包房后门开着，飘出肉桂和黄油的味道。','|师傅递出来两个刚出炉的 mince pie，烫得要用围巾垫着。','yao|这个里面……没有肉？','me|英国人管果干叫 mincemeat。','yao|这个国家的命名真的很随便。']},
 lab:{n:'绕回工程楼借暖气',p:'还能给手机充电',ic:'hGiftB',t:12,warm:25,bat:30,lines:['|你刷卡开了工程楼的侧门。走廊里的暖气还开着。','yao|这就是你的实验室？','|她看了一眼桌上那块亮着灯的电路板。','yao|……这块是你修的？挺漂亮的。','me|修了三个小时。','yao|难怪错过了末班车。']},
 stars:{n:'停下来看一眼放晴的夜空',p:'雪停了一会儿',ic:'hFlake',t:8,warm:-5,bond:5,lines:['|雪忽然停了。云裂开一道缝，露出几颗星星。','yao|那个，看到没？像一个歪掉的勾——那是白羊座。','me|你的星座？','yao|嗯。热情、勇敢、说到做到，认定了就不回头。','yao|……今晚好像全用上了。','|云又合上了。雪重新落下来。']},
 gran:{n:'帮门口扫雪的老奶奶',p:'她一个人铲不动',ic:'hSnowPile',t:12,warm:-6,coins:6,bond:3,lines:['|一位老奶奶拿着铲子站在门口，雪已经堆到了台阶。','|你们一人一把铲子，十分钟就铲出了一条路。','|她非要塞给你们一把硬币和两块姜饼。','yao|……英国奶奶和中国奶奶，其实是一样的。']},
};
const JR_LEG={2:['coop','cat','busker','lab'],3:['noodle','snowball','bakery'],4:['busker','coop','gran','valorant'],5:['bakery','cat','noodle'],6:['library'],7:['valorant','coop','bakery','gran'],8:['phone'],9:['stars']};
const JR_FAST={2:'tram',3:'shortcut',4:'taxi',5:'tram',6:'shortcut',7:'taxi',8:'shortcut',9:'tram'};
function jrNew(){return{t:0,warm:80,bat:70,grades:{},log:[],minWarm:80}}
function jrClock(t){const m=(jrBase()+Math.round(t))%(24*60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function jrOn(){return !(typeof MODE!=='undefined'&&MODE)}
// called from startCh: remember how this chapter began so it can be graded
function jrBegin(n){if(!G.jr)G.jr=jrNew();G.jrStart={n,at:Date.now(),fails:G.fails||0,ach:(G.ach||[]).slice(),bond:G.bond||0,coins:G.coins||0,hints:G.hintN||0}}
// chapter grade, out of 100: a clean run on time is an A; S needs a chapter challenge too. Every part is shown on the card.
function jrGrade(n){const s=G.jrStart;if(!s||s.n!==n)return null;const c=JR_CH[n]||{par:10};const mins=(Date.now()-s.at)/60000,fails=Math.max(0,(G.fails||0)-s.fails),hints=Math.max(0,(G.hintN||0)-(s.hints||0));
 const goal=((CHGOAL[n]||[0,[]])[1]||[]),got=goal.filter(id=>(G.ach||[]).includes(id)&&!s.ach.includes(id)).length;
 const tb=mins<=c.par?10:mins<=c.par*1.6?4:mins>c.par*2.5?-6:0;let parts=[['基础',70],['失败 '+fails+' 次',-6*Math.min(fails,5)],['卡关提示 '+hints+' 次',-8*Math.min(hints,4)],['本章挑战 '+got+' 项',10*Math.min(got,2)],['用时 '+Math.round(mins)+' 分（参考 '+c.par+' 分）',tb]];
 if(n===5&&G.trainKill){const k=G.trainKill,par=170,kb=k<=par?10:k<=par*1.5?4:k>par*2.5?-6:0;parts=parts.map(p=>/^用时/.test(p[0])?['清怪用时 '+k+' 秒（参考 '+par+' 秒，对话和走路不算）',kb]:p)}
 if(n===4){const Q=G.festQ||{},ks=['snow','cook','music','dance','bump','snake'],avg=ks.reduce((a,k)=>a+(Q[k]||0),0)/ks.length;parts=[['基础',70],['六个项目平均表现 '+Math.round(avg*100)+'%',Math.round((avg-.6)*50)],['卡关提示 '+hints+' 次',-8*Math.min(hints,4)],['本章挑战 '+got+' 项',10*Math.min(got,2)],['用时 '+Math.round(mins)+' 分（庆典随便逛，不计时）',0]]}
 const sc=Math.max(0,Math.min(100,parts.reduce((a,p)=>a+p[1],0)));const gi=sc>=90?3:sc>=76?2:sc>=58?1:0;return{g:gi,mins,fails,got,sc,parts}}
// chapter n finished: grade it, spend the night's time and warmth
function jrFinish(n){if(!G.jr)G.jr=jrNew();const J=G.jr,c=JR_CH[n];if(!c)return null;const r=jrGrade(n)||{g:1,mins:0,fails:0,got:0};
 const dt=c.base+[9,4,0,-5][r.g],coins=[3,6,10,15][r.g];J.t+=dt;J.warm=Math.max(0,Math.min(100,J.warm-c.cold));J.bat=Math.max(0,J.bat-c.bat);J.minWarm=Math.min(J.minWarm??80,J.warm);
 J.grades[n]=r.g;G.bestGrade=G.bestGrade||{};G.bestGrade[n]=Math.max(G.bestGrade[n]??-1,r.g);G.coins=(G.coins||0)+coins;if(r.g===3)addAch('gradeS');
 const res={n,g:r.g,dt,coins,cold:c.cold,bat:c.bat,fails:r.fails,got:r.got,sc:r.sc,parts:r.parts||[]};J.last=res;J.log.push({n,g:r.g,t:J.t});save();return res}
function jrOffers(n){const J=G.jr||jrNew(),used=new Set((J.log||[]).map(l=>l.d).filter(Boolean));const pool=(JR_LEG[n]||[]).filter(k=>!used.has(k)&&!(DETOUR[k].need&&(G.coins||0)<DETOUR[k].need.coins));
 const fast=JR_FAST[n];const fastOk=!(DETOUR[fast].need&&(G.coins||0)<DETOUR[fast].need.coins);
 const pick=pool.slice(0,n===6||n===8||n===9?1:2);if(pool.length>2&&n!==6&&n!==8&&n!==9){const k=(n*7+(J.log||[]).length*3+(G.ngp||0))%pool.length;pick.splice(0,2,pool[k],pool[(k+1)%pool.length])}
 return ['rush',...(fastOk?[fast]:[]),...pick].slice(0,3)}
function jrApply(k){const J=G.jr||(G.jr=jrNew()),d=DETOUR[k];if(!d)return;J.t=Math.max(0,J.t+(d.t||0));J.warm=Math.max(0,Math.min(100,J.warm+(d.warm||0)));J.bat=Math.max(0,Math.min(100,J.bat+(d.bat||0)));
 if(d.coins)G.coins=Math.max(0,(G.coins||0)+d.coins);if(d.bond)bond(d.bond);J.minWarm=Math.min(J.minWarm??80,J.warm);J.log.push({d:k,t:J.t});save()}
// what the state does to the next chapter: read by the Phaser chapters through BT.jrMods()
function jrMods(){const J=G.jr;if(!J||!jrOn())return{hp:0,temp:1,light:1,hints:0,warm:80,bat:70,late:0,tags:[]};const tags=[];let hp=0,temp=1,light=1;
 if(J.warm<=10){hp-=2;temp=1.4;tags.push('冻僵了：生命 −2，体温掉得更快')}else if(J.warm<30){hp-=1;temp=1.2;tags.push('冷得发抖：生命 −1')}else if(J.warm>=75){hp+=1;tags.push('身上暖和：生命 +1')}
 if(J.bat<=5){light=.6;tags.push('手机没电了：手电照不远')}else if(J.bat<25){light=.8;tags.push('电量不足：手电范围变小')}
 if((G.bond||0)>=70)tags.push('默契很高：Dream 会更主动地配合你');
 return{hp,temp,light,warm:J.warm,bat:J.bat,late:Math.max(0,J.t-jrDeadline()),tags}}
// replaces the straight cut between chapters with the map, when it makes sense
function jrRoute(prev,n){if(!jrOn())return false;if(!(n>=1&&n<=9))return false;if(n===1)return prev===0||prev===1;return prev===n-1||(n===9&&prev===8)}
