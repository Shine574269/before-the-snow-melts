// ===== Chapter 1: The Last Train =====
function bgTown(S,ox,oy,o={}){ctx.drawImage(BG.sky,0,0);moon(250-cam.x*.02,30);layer(BG.mtn,.08,38-(o.up||0));layer(BG.town,.25,58-(o.up||0));}
function interact(S,list){const p=S.p;let near=null;for(const it of list){if(!it.off&&Math.abs(p.x+4-(it.x*TS+12))<22)near=it}
 if(near&&S.control){if(!S._ih||S._ih!==near){S._ih=near;hint('<kbd>E</kbd> '+near.label,2.5)}if(hit('act')){near.fn(S,near)}}else S._ih=null}
function drawStall(x,y,kind){const w=56;fr(x,y-22,w,22,'#5a3d2b');fr(x,y-22,w,2,'#7a5038');fr(x+2,y-20,w-4,1,'#3a2a20');
 fr(x+3,y-52,3,30,'#3a2a20');fr(x+w-6,y-52,3,30,'#3a2a20');
 for(let i=0;i<7;i++)fr(x-4+i*9,y-58,9,8,i%2?'#f3e6cf':'#c9352e');fr(x-4,y-50,64,2,'#8a2420');fr(x-4,y-60,64,2,'#eef4ff');
 for(let i=0;i<8;i++){const lx=x+2+i*7,ly=y-48+Math.sin(i)*1.5;fr(lx,ly,2,2,i%2?'#ffd47a':'#ff9f7a');glow(lx+1,ly+1,8,'#ffc86a',.35)}
 if(kind==='ring'){for(let i=0;i<5;i++){fr(x+8+i*9,y-34,3,10,'#4a8a5a');fr(x+8+i*9,y-36,3,2,'#c9e8d0')}fr(x+6,y-24,44,2,'#8a6644');fr(x+20,y-44,16,4,'#e9dcc0')}
 else if(kind==='food'){for(let i=0;i<4;i++){fr(x+8+i*11,y-30,8,5,'#c97a3a');fr(x+9+i*11,y-31,6,1,'#e8a060')}glow(x+28,y-28,18,'#ffb04a',.35)}
 else{for(let i=0;i<6;i++){fr(x+6+i*8,y-32,5,7,['#c9352e','#2a8f84','#e8b850'][i%3]);fr(x+8+i*8,y-34,1,2,'#eef4ff')}}}
function drawOwner(x,y,face,st,t){x=Math.round(x);y=Math.round(y);const f=face;const r=(dx,dy,w,h,c)=>fr(f>0?x-6+dx:x+6-dx-w,y-20+dy,w,h,c);
 const lg=st==='run'?Math.floor(t*10)%2:0;
 r(2,16,3,4-lg,'#2a2238');r(7,16,3,3+lg,'#2a2238');r(1,7,10,10,'#8a2a2a');r(2,9,8,8,'#e8dcc4');r(1,7,2,6,'#6a1f1f');
 r(3,1,6,6,'#f0c8a8');r(2,0,8,2,'#c9352e');r(8,-2,3,3,'#c9352e');r(10,-3,2,2,'#fff');r(3,5,6,2,'#d8d0c8');r(7,3,1,1,'#1a1420')}
function Ch1(){
 const l=mkLevel(120,12);l.fill(0,10,119,11,'#');
 l.set(46,9,'X');l.set(50,9,'X');l.fill(51,8,51,9,'X');l.fill(55,9,56,9,'#');l.fill(58,8,59,9,'#');l.fill(61,7,64,7,'P');l.set(68,9,'X');
 l.set(82,9,'X');l.set(86,9,'X');l.fill(87,8,87,9,'X');l.fill(88,7,88,9,'X');
 l.fill(89,6,106,6,'R');l.fill(89,7,106,9,'B');[91,94,98,102,105].forEach(x=>l.set(x,8,'w'));l.fill(107,0,108,9,'#');
 l.dec.push({k:'house',x:45,y:10,w:4,h:3,door:1},{k:'house',x:52,y:10,w:3,h:4},{k:'house',x:60,y:10,w:4,h:3,door:1},{k:'house',x:70,y:10,w:3,h:3},{k:'house',x:76,y:10,w:5,h:3,door:1},
  {k:'canopy',x:1,y:10,w:14},{k:'train',x:0,y:10,off:0},{k:'sign',x:7,y:10},{k:'clock',x:13,y:10},{k:'bench',x:21,y:10},{k:'lamp',x:17,y:10},{k:'lamp',x:44,y:10},{k:'lamp',x:57,y:10},{k:'lamp',x:74,y:10},{k:'board',x:79,y:10},
  {k:'stall',x:25,y:10,s:'food'},{k:'stall',x:34,y:10,s:'ring'},{k:'stall',x:39,y:10,s:'gift'});
 const train=l.dec.find(d=>d.k==='train'),board=l.dec.find(d=>d.k==='board');
 let met=false,mini=null,chase=null;const owner={x:36.6*TS,face:-1,st:'look',t:0};
 const S=Plat({lvl:l,start:{x:TS,y:10*TS-13},can:{},comp:false,
  bg:bgTown,
  pre(S,dt){if(train.mv)train.off+=train.v*dt,train.v=Math.min(220,train.v+60*dt);owner.t+=dt;
   interact(S,[{x:79,label:'看告示',fn:readBoard}]);
   if(mini&&mini.st!=='done')updMini(S,dt);
   if(chase&&chase.on&&!S.dead){owner.st='run';owner.face=1;owner.x+=dt*(S.p.x-owner.x>150?160:100);
    if(owner.x+8>=S.p.x&&S.control)caught(S);if(S.p.x>=72*TS)escape(S)}},
  drawEnts(S,ox,oy){if(!met)drawChar('yao',21*TS+12-ox,10*TS-3-oy,{face:-1,st:'sit',t:S.t});
   if(owner.x>-100)drawOwner(owner.x-ox,10*TS-oy,owner.face,owner.st,owner.t);
   if(mini){for(const r of mini.rings){const k=Math.min(1,r.t/.5),x=lerp(r.x0,r.x1,k)-ox,y=lerp(r.y0,r.y1,k)-Math.sin(k*Math.PI)*26-oy;ctx.strokeStyle=r.ok?'#ffd47a':'#9aa3b8';ctx.beginPath();ctx.ellipse(x,y,4,2,0,0,7);ctx.stroke()}
    for(let i=0;i<3;i++)fr(34*TS+20+i*8-ox,10*TS-72-oy,6,6,i<mini.hits?'#ffd47a':'#2a2a40')}},
  trig:[
   {x:18,fn:meet},
   {x:31,cond:()=>met,fn:startMini},
   {x:80,cond:()=>met,fn:()=>bark('其实那根香肠还剩一半。……算了，已经凉了。')},
   {x:84,cond:()=>met,fn:()=>bark('听，风声变了。街道被雪堵死了，从屋顶走吧。')},
   {x:101,cond:()=>met,fn:end}
  ]});
 // ---- ring toss: cheating together ----
 async function startMini(S){S.control=false;S.p.vx=0;
  await say(['yao|等一下——你看那个套圈摊。奖品是两杯热可可。','me|那老板盯得也太紧了。一个人根本套不中。','yao|所以要两个人。我去跟他聊天，把他的注意力引开。','yao|暗号：我一拽围巾，就是「现在扔」。','me|……这算作弊吧？','yao|这叫多智能体协作。']);
  S.c.mode='script';S.c.fn=c=>{c.x=35.6*TS;c.y=10*TS-13;c.face=1;c.st='idle'};S.p.x=31*TS;S.p.face=1;
  mini={hits:0,st:'watch',t:1.6,rings:[],cd:0,lines:['这个雪人摆件多少钱？','你们有学生折扣吗？','请问——曼城还是曼联？','这个热可可是用什么巧克力做的？','你的帽子在哪儿买的？好好看！']};owner.st='look';owner.face=-1;
  hint('Dream 拽围巾时按 <kbd>空格</kbd> 扔圈 · 套中 3 个',8)}
 function updMini(S,dt){const m=mini;m.t-=dt;m.cd-=dt;for(const r of m.rings)r.t+=dt;m.rings=m.rings.filter(r=>r.t<1.4);
  if(m.st==='watch'&&m.t<=0){m.st='turn';m.t=rand(1.3,2.1);owner.face=1;owner.st='idle';bark(pick(m.lines));pop(S.c.x+4-cam.x,S.c.y-cam.y-4,'暗号！','#62d6c6');AU.sfx('blip',1200)}
  else if(m.st==='turn'&&m.t<=0){m.st='watch';m.t=rand(1.2,2.4);owner.face=-1;owner.st='look'}
  if(m.cd<=0&&(hit('jump')||hit('shoot')||hit('act'))){m.cd=.5;const ok=m.st==='turn';AU.sfx('jump');
   m.rings.push({x0:S.p.x+4,y0:S.p.y+4,x1:34*TS+10+Math.min(m.hits,4)*9,y1:10*TS-36,t:0,ok});
   wait(.5).then(()=>{if(!mini||mini.st==='done')return;if(ok){m.hits++;AU.sfx('pickup');pop(S.p.x+40-cam.x,S.p.y-20-cam.y,'套中！','#ffd47a');if(m.hits>=3)winMini(S)}else{m.hits=Math.max(0,m.hits-1);AU.sfx('miss');bark('喂！我看着呢！','摊主',1.6);G.fails++}})}}
 async function winMini(S){mini.st='done';const tok=sceneTok;await wait(.6);if(!alive(tok))return;owner.face=-1;owner.st='look';
  await say(['摊主|……恭喜。两杯热可可。','yao|谢谢老板！圣诞快乐！','摊主|……等等。','摊主|你俩是一伙的吧？！']);
  mini=null;addMem('ring');AU.play('run',.3);compTeleport(S,-14);S.control=true;chase={on:true};owner.x=S.p.x-90;
  bark('跑——！！');hint('快跑！别被摊主追上',4)}
 async function caught(S){S.control=false;chase.on=false;AU.sfx('hurt');cam.shake=3;G.fails++;const tok=sceneTok;await fade(1,.3);if(!alive(tok))return;
  S.p.x=37*TS;S.p.y=10*TS-13;S.p.vx=0;owner.x=S.p.x-100;compTeleport(S,-14);await fade(0,.3);bark(pick(['被逮到了……趁他喘气，再跑一次！','他居然跑得过我们？！','快快快，他又追上来了！']));S.control=true;chase.on=true}
 async function escape(S){chase.on=false;owner.st='idle';S.control=false;S.p.vx=0;AU.play('meet',1.5);
  await say(['|你们拐进一条小巷，背贴着砖墙，听着脚步声越跑越远。','yao|……哈。哈哈哈哈哈。','me|你还笑！','yao|你扔圈的时候手一直在抖，我全看见了。','me|那是谁问老板「曼城还是曼联」的？','yao|学术问题。他回答得很认真。','|两杯热可可，居然一滴都没洒。','yao|干杯，共犯。',
   'yao|……不过说真的，要不是你在站台上发呆，我们说不定能赶上。','me|要不是你去买香肠——','yao|香肠是无辜的。','yao|你那杯好像比我的甜。','|她不由分说地喝了一口你的。','me|喂。',
   '|Dream的手机亮了一下。屏幕上是一条消息：「妈妈：到机场了吗？」','|她看了一眼，把手机扣了过去。','yao|……没什么。走吧。']);
  owner.x=-300;S.control=true}
 async function readBoard(S){board.read=true;S.control=false;
  await say(['sys|【通知】暴风雪预警，今夜所有列车停运。请旅客注意安全。','sys|【城市传说】冬至最长的夜里，若市政厅钟楼的大钟停止跳动，曼彻斯特将被大雪永远掩埋。'].concat(met?['yao|钟也会"跳动"？那它就是一个靠时钟信号运行的系统嘛。','me|只是传说。','yao|传说一般都是这么开场的。']:['me|……钟会停止跳动？']));S.control=true}
 async function meet(S){S.control=false;S.p.vx=0;AU.play('meet',2);
  await say(['yao|你也是来赶末班车的？','me|……我看起来像是赶上了吗？','yao|不像。你看起来像刚跑完马拉松，然后发现终点线被人搬走了。','me|那你呢？','yao|等等——你是 MSc Robotics 的吧？我在实验室见过你。','me|你也是？','yao|我叫Dream。今晚在实验室调激光雷达，点云怎么都对不上，一抬头已经十一点半了。','yao|冲过来之前，还顺路去圣诞集市买了根香肠。','yao|然后车就走了。','me|……','yao|别这么看我，香肠很好吃的。','yao|广播说要等暴风雪过去。可天气预报说，这场雪今晚不会停。','yao|不过 Piccadilly 那边还有一班开往机场的凌晨夜车。我早上六点的飞机，回家过圣诞。','yao|大路全被雪堵死了，只能绕远路，穿过整座城那种远。','yao|所以才需要队友嘛——临时的，就像小组作业那样。到了 Piccadilly 就解散。','yao|喏，这个给你。两张一模一样的作废车票——也算某种缘分？']);
  addMem('ticket');met=true;S.c=newComp(21*TS+8,10*TS-13);S.trail=[{x:S.c.x,y:S.c.y,g:true},{x:S.p.x,y:S.p.y,g:true}];S.c.i=0;S.control=true;hint('站着不动的时候，Dream会自己找点事做',4)}
 async function end(S){S.control=false;S.p.vx=0;AU.wind(.5);SNOW.wind=-60;SNOW.dens=1;
  await say(['yao|……那团白色的东西，是在朝我们过来吗？','me|是暴风雪。','yao|我知道是暴风雪！我是在问它为什么在追我们！','yao|——跑！沿着屋顶，往市政厅钟楼的方向！']);
  nextCh(2)}
 S.start=async function(){const tok=sceneTok;SNOW.wind=-10;SNOW.dens=.6;SNOW.fall=1;AU.play(null);AU.wind(.12);S.control=false;cam.x=0;
  await fade(0,1.2);await card('CHAPTER 01','错过末班车','The Last Train');if(!alive(tok))return;
  AU.sfx('horn');train.mv=true;train.v=10;S.locked=true;S.control=true;const p=S.p;
  for(let i=0;i<60&&alive(tok);i++){p.vx=RUN;p.face=1;await wait(1/60)}
  S.control=false;
  await wait(.8);if(!alive(tok))return;
  await say(['|Oxford Road 站，23:58。你在实验室调参数调到了最后一刻——','|然后眼看着末班车的车门在面前合上。','me|等一下——','|列车没有等。','me|……','|站台的电子屏闪了两下：「暴风雪预警 · 今夜全线停运」','me|……曼彻斯特居然会下这么大的雪。']);
  S.locked=false;S.control=true;hint('<kbd>←→</kbd> 移动 · <kbd>空格</kbd> 跳跃 · <kbd>E</kbd> 互动',6)};
 return S;
}
