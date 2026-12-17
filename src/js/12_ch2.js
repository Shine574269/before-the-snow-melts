// ===== Chapter 2: Run Through the Night =====
function compArc(c,x1,y1,T,h){return new Promise(res=>{const x0=c.x,y0=c.y;let t=0;c.mode='script';c.fn=(c,dt)=>{t+=dt;const k=Math.min(1,t/T);c.x=lerp(x0,x1,k);c.y=lerp(y0,y1,k)-Math.sin(k*Math.PI)*h;c.face=x1>x0?1:-1;c.st=k<1?'jump':'idle';if(k>=1){c.fn=null;res()}}})}
function Ch2(){
 const l=mkLevel(240,12);
 const roof=(a,b,top)=>{l.fill(a,top,b,top,'R');l.fill(a,top+1,b,11,'B');for(let x=a+1;x<b;x+=3)if(hash(x,top)>.4)l.set(x,top+2,'w')};
 [[0,14,7],[18,26,7],[30,36,6],[41,48,6],[54,60,5],[64,70,7],[78,84,7],[92,112,7],[116,123,7],[127,134,6],[141,150,6],[155,162,5],[168,169,6],[174,176,6],[180,188,7],[195,205,6],[210,238,5]].forEach(r=>roof(...r));
 [[71,77,7],[135,140,6],[170,173,6]].forEach(([a,b,t])=>l.fill(a,t,b,t,'C'));
 l.fill(44,4,44,5,'W');l.fill(106,0,106,2,'W');l.fill(106,3,106,6,'G');l.fill(99,3,102,3,'P');l.fill(150,3,150,5,'W');
 [[31,6],[54,5],[79,7],[93,7],[128,6],[156,5],[181,7],[211,5]].forEach(([x,y])=>l.dec.push({k:'lamp',x,y,cp:true}));
 l.dec.push({k:'lever',x:100,y:3,on:false},{k:'tower',x:228,y:5},{k:'bellpk',x:224,y:5});
 const lever=l.dec.find(d=>d.k==='lever'),bellD=l.dec.find(d=>d.k==='bellpk');
 let rescue=null;
 const S=Plat({lvl:l,start:{x:3*TS,y:7*TS-13},can:{dbl:true,dash:false},comp:true,snow:false,
  bg(S,ox,oy){ctx.drawImage(BG.sky,0,0);moon(250-cam.x*.01,28);layer(BG.mtn,.06,46);layer(BG.town,.2,72);ctx.fillStyle='#0a1430';ctx.globalAlpha=.25;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1},
  canHelp:S=>S.p.safe.x>S.wx+30,
  onRespawn(S){S.wx=S.cp.x-200;if(rescue&&!rescue.ok){rescue=null;S.trig.find(t=>t.id==='rescue').done=false;for(let x=135;x<=140;x++)delete l.crumb[x+',6']}},
  pre(S,dt){
   if(!S.wallStop)S.wx+=dt*(S.wallSlow?12:S.p.x>150*TS?90:S.p.x>60*TS?82:72);
   if(!S.dead&&S.p.x<S.wx+4&&!S.wallStop)S.die('storm');
   if(l.gateOpen&&l.gateY<16)l.gateY+=dt*24;
   if(rescue&&!rescue.ok){rescue.t-=dt;const near=Math.abs(S.p.x-S.c.x)<26&&Math.abs(S.p.y-S.c.y)<30;
    if(near&&S.control){if(!rescue.h){rescue.h=1;hint('<kbd>E</kbd> 拉住Dream',3)}if(hit('act'))pull(S)}
    if(rescue.t<=0&&!S.dead){bark('我……抓不住了——');S.c.mode='follow';S.die('lost')}}
  },
  fg(S,ox,oy){const ex=S.wx-ox;if(ex>-60){const g=ctx.createLinearGradient(ex-70,0,ex+26,0);g.addColorStop(0,'rgba(225,235,252,.97)');g.addColorStop(.7,'rgba(200,218,245,.6)');g.addColorStop(1,'rgba(200,218,245,0)');ctx.fillStyle=g;ctx.fillRect(0,0,Math.min(W,ex+26),H);
    for(let i=0;i<26;i++){const y=(i*37+S.t*90*(1+i%3))%H,x=ex+((i*53+S.t*140)%40)-30;fr(x,y,10+i%8,1,'#ffffff')}}
   const d=(S.p.x-S.wx)/TS;if(d<9&&!S.wallStop){ctx.fillStyle='rgba(220,232,255,'+(.18*(1-d/9))+')';ctx.fillRect(0,0,W,H)}},
  trig:[
   {x:4,fn:()=>{bark('试试在空中再跳一次！');hint('空中再按 <kbd>空格</kbd>：二段跳',5)}},
   {x:20,fn:()=>bark('别回头！它比看起来快！')},
   {x:43,fn:()=>bark('烟囱！跳过去！')},
   {x:60,fn:()=>bark('这算不算现实版的路径规划？！')},
   {x:70,fn:()=>bark('小心，那片瓦是松的！')},
   {x:79,fn:S=>{S.can.dash=true;bark('前面太远了——冲过去！');hint('空中按 <kbd>K</kbd> / <kbd>Shift</kbd>：冲刺',6)}},
   {x:102,fn:gate},
   {x:118,fn:()=>bark('刚才那扇门，你欠我一次。')},
   {x:143,id:'rescue',fn:startRescue},
   {x:160,fn:()=>bark('钟楼就在前面！')},
   {x:190,fn:()=>bark('呼……呼……下学期我一定去健身房。')},
   {x:223,fn:end}
  ]});
 S.wx=-200;
 async function gate(S){S.wallStop=true;S.control=false;S.p.vx=0;
  await say(['me|门锁住了。','yao|上面有个拉杆——我去！你在这儿等着。']);
  const c=S.c;await compArc(c,100*TS-2,3*TS-13,.6,30);c.st='idle';await wait(.3);lever.on=true;AU.sfx('gate');l.gateOpen=true;cam.shake=2;bark('开了！快走！');
  await compArc(c,S.p.x-16,S.p.y,.55,20);compTeleport(S,-16);S.control=true;S.wx=Math.max(S.wx,S.p.x-210);S.wallStop=false}
 function startRescue(S){const c=S.c;for(let x=135;x<=140;x++){l.crumb[x+',6']={t:0,gone:true,rs:999};burst(x*TS+8,6*TS+4,6,['#5d3c44','#eef4ff'],60,{g:200})}AU.sfx('crumble');cam.shake=3;
  c.mode='script';c.fn=(c,dt)=>{c.x=141*TS-9;c.y=6*TS+1;c.face=1;c.st='hang'};
  rescue={t:7,ok:false};S.wallSlow=true;bark('等、等一下——！拉我一把！');}
 async function pull(S){rescue.ok=true;S.control=false;AU.sfx('push');const c=S.c;c.fn=null;await compArc(c,141*TS+2,6*TS-13,.35,14);for(let x=135;x<=140;x++)l.crumb[x+',6'].rs=3;compTeleport(S,S.c.x-S.p.x);
  await say(['yao|……谢、谢了。','yao|我刚才真的以为要掉下去了。','me|你替我开了门。这下扯平了。','yao|扯平？不对。','yao|这叫——队友。','yao|比小组作业里的某些队友靠谱多了。']);
  S.wallSlow=false;S.wx=Math.min(S.wx,S.p.x-240);S.control=true}
 async function end(S){S.wallStop=true;S.control=false;S.p.vx=0;bellD.taken=true;AU.sfx('toll');
  await say(['yao|一个铃铛？大概是从市政厅钟楼上掉下来的。','yao|你拿着吧。以后听到铃声，就会想起今晚被暴风雪追着跑的样子。','me|……这算什么好回忆。','yao|当然算。我们跑赢了。']);
  addMem('bell');await wait(.8);await say(['yao|你看钟楼后面——雪已经堆成了一座山。','me|曼彻斯特哪来的山？','yao|今晚有了。旁边仓库里正好有一架旧雪橇。','yao|直线下坡，最短路径。别用那种眼神看我。']);nextCh(3)}
 S.start=async function(){SNOW.wind=110;SNOW.dens=1;SNOW.fall=1.3;S.control=false;S.wallStop=true;AU.play('run',.3);AU.wind(.35);await fade(0,.8);await card('CHAPTER 02','屋顶狂奔','Run Through the Night',2.6);S.control=true;S.wallStop=false;S.wx=S.p.x-170};
 return S;
}
