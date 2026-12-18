// ===== Chapter 2: Run Through the Night =====
function compArc(c,x1,y1,T,h){return new Promise(res=>{const x0=c.x,y0=c.y;let t=0;c.mode='script';c.fn=(c,dt)=>{t+=dt;const k=Math.min(1,t/T);c.x=lerp(x0,x1,k);c.y=lerp(y0,y1,k)-Math.sin(k*Math.PI)*h;c.face=x1>x0?1:-1;c.st=k<1?'jump':'idle';if(k>=1){c.fn=null;res()}}})}
function Ch2(){
 const l=mkLevel(240,12);
 const roof=(a,b,top)=>{l.fill(a,top,b,top,'R');l.fill(a,top+1,b,11,'B');for(let x=a+1;x<b;x+=3)if(hash(x,top)>.4)l.set(x,top+2,'w')};
 [[0,14,7],[18,26,7],[30,36,6],[41,48,6],[54,60,5],[64,70,7],[78,84,7],[92,112,7],[116,123,7],[127,134,6],[141,150,6],[155,162,5],[168,169,6],[174,176,6],[180,188,7],[195,205,6],[210,238,5]].forEach(r=>roof(...r));
 [[71,77,7],[135,140,6],[170,173,6]].forEach(([a,b,t])=>l.fill(a,t,b,t,'C'));
 l.fill(44,4,44,5,'W');l.fill(106,0,106,2,'W');l.fill(106,3,106,6,'G');l.fill(99,3,102,3,'P');l.fill(150,3,150,5,'W');
 [[31,6],[54,5],[79,7],[93,7],[128,6],[156,5],[181,7],[211,5]].forEach(([x,y])=>l.dec.push({k:'lamp',x,y,cp:true}));
 l.dec.push({k:'chili',x:57,y:5},{k:'lever',x:100,y:3,on:false},{k:'tower',x:228,y:5},{k:'bellpk',x:224,y:5});
 const lever=l.dec.find(d=>d.k==='lever'),bellD=l.dec.find(d=>d.k==='bellpk');
 let rescue=null;
 const S=Plat({lvl:l,start:{x:3*TS,y:7*TS-13},can:{dbl:true,dash:false},comp:true,snow:false,
  bg(S,ox,oy){ctx.drawImage(BG.sky,0,0,W,H);moon(250-cam.x*.01,28);layer(BG.mtn,.06,46);layer(BG.manc,.16,58);fogBand(120,50,.16);ctx.fillStyle='#0a1430';ctx.globalAlpha=.25;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1},
  canHelp:S=>S.p.safe.x>S.wx+30,
  onChili:S=>bark('辣椒！吃了跑得快——我是说真的，火象星座的秘密武器。'),
  onRespawn(S){S.wx=S.cp.x-200;if(rescue&&!rescue.ok){rescue=null;S.trig.find(t=>t.id==='rescue').done=false;for(let x=135;x<=140;x++)delete l.crumb[x+',6']}},
  pre(S,dt){
   weather(S,dt);if(S.attic){updAttic(S,dt);return}icicles(S,dt);
   if(!S.wallStop)S.wx+=dt*(S.wallSlow?12:S.p.x>150*TS?97:S.p.x>60*TS?89:78);
   if(!S.dead&&S.p.x<S.wx+4&&!S.wallStop)S.die('storm');
   if(l.gateOpen&&l.gateY<16)l.gateY+=dt*24;
   if(rescue&&!rescue.ok){rescue.t-=dt;const near=Math.abs(S.p.x-S.c.x)<26&&Math.abs(S.p.y-S.c.y)<30;
    if(near&&S.control&&!rescue.q){rescue.q=true;S.control=false;S.p.vx=0;qte({mode:'seq',keys:qteKeys(['left','right','up','down'],5),time:4.2,title:'按顺序输入，把 Dream 拉上来！'}).then(ok=>{if(!rescue||rescue.ok)return;if(ok)pull(S);else{rescue.q=false;S.control=true;rescue.t=Math.min(rescue.t,2.5);bark('手、手滑了！再来！')}})}
    if(!near&&S.control&&!rescue.h){rescue.h=1;hint('快回去——靠近 Dream！',3)}
    if(rescue.t<=0&&!S.dead){bark('我……抓不住了——');S.c.mode='follow';S.die('lost')}}
  },
  fg(S,ox,oy){if(S.attic){drawAttic(S);return}for(const c of ICI){const x=c.x-ox,y=c.y-oy;if(c.st==='warn'){glow(x,y+4,6,'#cfe8ff',.6+Math.sin(S.t*30)*.3);ell(x,c.gy-oy,6*(1-c.t/0.7)+2,1.2,'rgba(0,10,30,.35)')}ctx.fillStyle=lg(x-2,0,x+2,0,['#9fc8f0','#eaf6ff','#9fc8f0']);ctx.beginPath();ctx.moveTo(x-2.4,y-8);ctx.lineTo(x+2.4,y-8);ctx.lineTo(x,y+6);ctx.fill()}if(S.flash>0){ctx.fillStyle='rgba(230,240,255,'+S.flash+')';ctx.fillRect(0,0,W,H)}if(S.gust>0){ctx.globalAlpha=.5;for(let i=0;i<18;i++){const y=(i*29+S.t*60)%H,x=W-((i*71+S.t*420)%(W+60));fr(x,y,18+i%10,1,'#e8f2ff')}ctx.globalAlpha=1}
   const ex=S.wx-ox;if(ex>-60){const g=ctx.createLinearGradient(ex-70,0,ex+26,0);g.addColorStop(0,'rgba(225,235,252,.97)');g.addColorStop(.7,'rgba(200,218,245,.6)');g.addColorStop(1,'rgba(200,218,245,0)');ctx.fillStyle=g;ctx.fillRect(0,0,Math.min(W,ex+26),H);
    for(let i=0;i<26;i++){const y=(i*37+S.t*90*(1+i%3))%H,x=ex+((i*53+S.t*140)%40)-30;fr(x,y,10+i%8,1,'#ffffff')}}
   const d=(S.p.x-S.wx)/TS;if(d<9&&!S.wallStop){ctx.fillStyle='rgba(220,232,255,'+(.18*(1-d/9))+')';ctx.fillRect(0,0,W,H)}},
  trig:[
   {x:4,fn:()=>{bark('试试在空中再跳一次！');hint('空中再按 <kbd>空格</kbd>：二段跳',5)}},
   {x:20,fn:()=>bark('别回头！它比看起来快！')},
   {x:43,fn:()=>bark('烟囱！跳过去！')},
   {x:60,fn:()=>bark('这算不算现实版的路径规划？！')},
   {x:50,fn:()=>bark('这些烟囱以前都是纺织厂的——曼彻斯特以前叫「棉都」。')},
   {x:110,fn:()=>bark('平时曼彻斯特只会下雨，今天倒好，直接下雪。')},
   {x:70,fn:()=>bark('小心，那片瓦是松的！')},
   {x:79,fn:S=>{S.can.dash=true;bark('前面太远了——冲过去！');hint('空中按 <kbd>K</kbd> / <kbd>Shift</kbd>：冲刺',6)}},
   {x:88,fn:()=>bark('跟我走这边！我保证是近路！')},
   {x:93,fn:()=>bark('可以啊，看来这次没找错队友。')},
   {x:102,fn:gate},
   {x:117,fn:attic},
   {x:126,fn:()=>bark('刚才那扇门，你欠我一次。')},
   {x:160,fn:()=>bark('这卡点跳，比我打瓦的时候还刺激。')},
   {x:143,id:'rescue',fn:startRescue},
   {x:166,fn:()=>bark('钟楼就在前面！')},
   {x:190,fn:()=>bark('呼……呼……下学期我一定去健身房。')},
   {x:223,fn:end}
  ]});
 const ICI=[];let iciT=5;
 function icicles(S,dt){const p=S.p;if(S.control&&!S.wallStop&&p.x>30*TS){iciT-=dt;if(iciT<=0){iciT=rand(2.6,4.2);const x=p.x+rand(50,110),tx=Math.floor(x/TS);let gy=0;for(let ty=0;ty<12;ty++)if(isSolid(l,tx,ty)){gy=ty*TS;break}if(gy)ICI.push({x,y:cam.y-10,gy,st:'warn',t:.7,vy:0})}}
  for(const c of ICI){if(c.st==='warn'){c.t-=dt;if(c.t<=0)c.st='fall'}else{c.vy+=900*dt;c.y+=c.vy*dt;if(Math.abs(c.x-(p.x+4))<6&&c.y>p.y&&c.y<p.y+14&&p.inv<=0){p.inv=1;p.vx=-140;p.vy=-160;AU.sfx('hurt');cam.shake=4;bark(pick(['冰锥！小心头顶！','没事吧？！快跑！']));c.y=9999}if(c.y>=c.gy){c.dead=true;burst(c.x,c.gy,8,'#dff0ff',50,{g:200});AU.sfx('break',.3)}}}
  for(let i=ICI.length-1;i>=0;i--)if(ICI[i].dead||ICI[i].y>9000)ICI.splice(i,1)}
 S.wx=-200;S.gustT=8;S.gust=0;S.flash=0;S.boltT=6;
 function weather(S,dt){S.flash=Math.max(0,S.flash-dt*2.5);S.boltT-=dt;if(S.boltT<=0&&!S.attic){S.boltT=rand(7,13);S.flash=.55;setTimeout(()=>AU.sfx('boom',.35),350)}
  if(S.attic||S.wallStop||!S.control||S.p.x<20*TS){S.gust=0;return}
  S.gustT-=dt;if(S.gustT<=0&&S.gust<=0){S.gust=1.7;S.gustT=rand(6,9);AU.sfx('dash',.8);SNOW.wind=-220;if(!S.gustHint){S.gustHint=1;hint('逆风！按住 <kbd>→</kbd> 顶住',3)}if(!S.p.onGround&&!S.scarf){S.scarf=1;bark('抓紧我的围巾——别被吹下去！')}}
  if(S.gust>0){S.gust-=dt;S.p.vx-=(S.p.onGround?520:380)*dt;if(S.gust<=0)SNOW.wind=110}}
 // ---- attic shelter: fix the music box together ----
 const AT={};
 async function attic(S){S.wallStop=true;S.control=false;S.p.vx=0;const tok=sceneTok;
  await say(['yao|风太大了——那扇窗户没锁，先进去躲一下！']);await fade(1,.4);if(!alive(tok))return;
  S.attic=true;AU.play('meet',1);AU.wind(.15);SNOW.dens=0;Object.assign(AT,{t:0,ok:0,need:5,ph:0,cd:0,done:false,miss:0});await fade(0,.5);if(!alive(tok))return;
  await say(['|一间堆满旧物的阁楼。纸箱、旧相框，角落里放着一个落满灰的八音盒。','yao|它坏了。发条卡住了。','yao|你扶着，我来拧——跟着节拍，一下一下来。']);
  hint('光圈收到八音盒时按 <kbd>E</kbd> / <kbd>空格</kbd>',6);AT.on=true}
 const ATN=[72,76,79,81,79];
 function updAttic(S,dt){S.t+=0;if(!AT.on)return;AT.t+=dt;AT.cd-=dt;AT.ph=(AT.t%1)/1;
  if(AT.cd<=0&&(hit('act')||hit('jump'))){AT.cd=.25;const d=Math.min(AT.ph,1-AT.ph);
   if(d<.14){AU.note('box',ATN[AT.ok%ATN.length],.16);AT.ok++;burst(160,112,8,'#ffd47a',30,{g:0});if(AT.ok>=AT.need){AT.on=false;atticDone(S)}}
   else{AT.miss++;AU.sfx('miss');bark(pick(['慢一点……一下一下来。','诶，拧过头了。','没事，再来。']))}}}
 async function atticDone(S){const tok=sceneTok;$('#hint').hidden=true;await wait(.4);AU.play('farewell',.5);await wait(1.6);if(!alive(tok))return;
  await say(['yao|……响了。','yao|今天是冬至吧。在我们那儿，冬至要吃饺子——「冬至不端饺子碗，冻掉耳朵没人管」，我妈每年都这么说。','yao|九月来了以后就没回过家。要是赶不上这班飞机，第一个圣诞就得一个人在宿舍过了。','me|会赶上的。','|你搓了搓冻僵的手。Dream 摘下一只手套塞给你。','yao|借你的，到站要还。走吧，风小一点了。']);
  await say(['|阁楼角落有一本落灰的旧书，书签夹在一页插图上：两座摆钟挂在同一根木梁上。','yao|惠更斯，1665 年。他发现挂在同一根梁上的两座钟，过一夜会自己对上节拍。','yao|耦合振子。控制课讲过——两个系统互相「听」，就会同步。','me|那一座钟自己走呢？','yao|有一点扰动就会越走越偏……最后停下来。','yao|……怎么突然有点冷。']);if(!alive(tok))return;addClue('huygens');addMem('musicbox');await fade(1,.4);if(!alive(tok))return;S.attic=false;SNOW.dens=1;AU.play('run',.3);AU.wind(.35);S.wx=S.p.x-260;compTeleport(S,-14);await fade(0,.4);S.wallStop=false;S.control=true}
 function drawAttic(S){ctx.fillStyle='#1c1218';ctx.fillRect(0,0,W,H);
  const g=ctx.createRadialGradient(160,110,10,160,110,170);g.addColorStop(0,'#5a3a2a');g.addColorStop(1,'#1a0f14');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#2a1a16';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(160,-10);ctx.lineTo(0,90);ctx.fill();ctx.beginPath();ctx.moveTo(W,0);ctx.lineTo(160,-10);ctx.lineTo(W,90);ctx.fill();
  for(let i=0;i<5;i++){fr(20+i*62,0,5,H,'#3a2418')}fr(0,150,W,30,'#3a2a20');for(let i=0;i<W;i+=40)fr(i,150,1,30,'#2a1c16');
  fr(236,40,44,34,'#20304e');fr(238,42,40,30,'#c8d8f0');for(let i=0;i<8;i++)fr(238+((i*13+S.t*80)%40),42+i*4,6,1,'#fff');fr(257,40,2,34,'#3a2418');fr(236,56,44,2,'#3a2418');
  fr(30,120,40,30,'#6d4c36');fr(30,120,40,3,'#8a6644');fr(44,104,28,16,'#5a3d2b');fr(46,92,14,12,'#c9b48a');fr(48,94,10,8,'#8a7a60');
  fr(250,126,44,24,'#5a3d2b');fr(250,126,44,3,'#7a5038');
  fr(140,128,40,22,'#6d4c36');fr(140,128,40,3,'#8a6644');
  fr(148,116,24,12,'#7a5038');fr(148,116,24,3,'#9a6a48');fr(152,110,16,6,'#c9903c');fr(156,106,8,4,'#e8b850');fr(172,121,6,2,'#e8dcc0');
  glow(160,112,60,'#ffc86a',.35);glow(90,90,30,'#ffb04a',.2);fr(88,92,4,10,'#f2ecd8');fr(89,88,2,4,'#ffd47a');glow(90,88,14,'#ffd47a',.6);
  drawChar('me',128,150,{face:1,st:'sit',t:S.t});drawChar('yao',192,150,{face:-1,st:'sit',t:S.t});
  if(AT.on){const r=6+AT.ph*40;ctx.strokeStyle='#ffd47a';ctx.globalAlpha=.3+.6*(1-AT.ph);ctx.beginPath();ctx.arc(160,112,r,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.strokeStyle='#fff3c4';ctx.beginPath();ctx.arc(160,112,6,0,7);ctx.stroke();
   for(let i=0;i<AT.need;i++)fr(140+i*9,78,6,6,i<AT.ok?'#ffd47a':'#3a2a30')}}
 async function gate(S){S.wallStop=true;S.control=false;S.p.vx=0;
  await say(['yao|看吧，我就说这边近！','me|……近？门是锁着的。','yao|……','yao|闭嘴。上面有个拉杆，我去。你在这儿等着。']);
  const c=S.c;await compArc(c,100*TS-2,3*TS-13,.6,30);c.st='idle';await wait(.3);lever.on=true;AU.sfx('gate');l.gateOpen=true;cam.shake=2;bark('开了！快走！');
  await compArc(c,S.p.x-16,S.p.y,.55,20);compTeleport(S,-16);S.control=true;S.wx=Math.max(S.wx,S.p.x-210);S.wallStop=false}
 function startRescue(S){const c=S.c;for(let x=135;x<=140;x++){l.crumb[x+',6']={t:0,gone:true,rs:999};burst(x*TS+8,6*TS+4,6,['#5d3c44','#eef4ff'],60,{g:200})}AU.sfx('crumble');cam.shake=3;
  c.mode='script';c.fn=(c,dt)=>{c.x=141*TS-9;c.y=6*TS+1;c.face=1;c.st='hang'};
  rescue={t:9,ok:false};S.wallSlow=true;bark('等、等一下——！拉我一把！');}
 async function pull(S){rescue.ok=true;S.control=false;AU.sfx('push');const c=S.c;c.fn=null;await compArc(c,141*TS+2,6*TS-13,.35,14);for(let x=135;x<=140;x++)l.crumb[x+',6'].rs=3;compTeleport(S,S.c.x-S.p.x);
  await say(['yao|……谢、谢了。','yao|我刚才真的以为要掉下去了。','me|你替我开了门。这下扯平了。','yao|扯平？不对。','yao|这叫——队友。','yao|比小组作业里的某些队友靠谱多了。']);
  S.wallSlow=false;S.wx=Math.min(S.wx,S.p.x-240);S.control=true}
 async function end(S){S.wallStop=true;S.control=false;S.p.vx=0;bellD.taken=true;AU.sfx('toll');
  await say(['yao|可以啊，有点东西。一个铃铛——大概是从市政厅钟楼上掉下来的。','yao|你拿着。以后听到铃声，就会想起今晚被暴风雪追着跑的样子。']);
  addMem('bell');await wait(.8);await say(['yao|钟楼后面，雪已经堆成了一座山。','me|曼彻斯特哪来的山？','yao|今晚有了。仓库里有架旧雪橇——直线下坡，最短路径。']);nextCh(3)}
 S.start=async function(){SNOW.wind=110;SNOW.dens=1;SNOW.fall=1.3;S.control=false;S.wallStop=true;AU.play('run',.3);AU.wind(.35);await fade(0,.8);await card('CHAPTER 02','屋顶狂奔','Run Through the Night',2.6);S.control=true;S.wallStop=false;S.wx=S.p.x-170};
 return S;
}
