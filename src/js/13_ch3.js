// ===== Chapter 3: Faster Than the Wind (sled) =====
function Ch3(){
 const CLIFF=7700,LAND=8420,BRIDGE=8760,END=9200;
 const gaps=[[1700,1800],[4350,4460],[5600,5720],[7000,7120]];
 const ICE=[2850,3550];const gy=x=>{if(x>=CLIFF&&x<LAND)return NaN;if(x>=ICE[0]&&x<ICE[1])return 128;for(const g of gaps)if(x>=g[0]&&x<g[1])return NaN;if(x>=LAND)return 168+Math.max(0,(x-BRIDGE))*0;return 120+10*Math.sin(x/150)+6*Math.sin(x/53+2)+(x>CLIFF-400?(x-(CLIFF-400))*.05:0)};
 const obs=[];const add=(x,k)=>obs.push({x,k,a:0,fall:0});
 [500,800,1100,1350,2000,2600,3900,4900,5200,5480,6200,6350,6700,7300].forEach(x=>add(x,'rock'));[950,1550,2500,4100,5850,6450].forEach(x=>add(x,'log'));
 [2300,2700,4700,5000,6550].forEach(x=>add(x,'tree'));[3300,3600,3720,4200,5350,6800].forEach(x=>add(x,'branch'));
 const R=rng(5),fgTrees=[];for(let x=0;x<END*1.45;x+=60+R()*140)fgTrees.push({x,h:24+R()*34,side:R()<.5});
 const S={t:0,d:0,v:150,y:gy(0),vy:0,g:true,duck:false,crash:0,cp:0,ctrl:false,aur:0,fly:null,flash:0,stop:false};
 const SX=96;
 S.start=async function(){const tok=sceneTok;SNOW.wind=-160;SNOW.dens=.8;SNOW.fall=1;AU.play('sled',.8);AU.wind(.25);cam.y=S.y-110;await fade(0,.8);await card('CHAPTER 03','失控的雪橇','Faster Than the Wind',2.8);
  await say(['|路边的热汤摊没人看着，炉子冻得点不着火。','yao|我来。','|Dream 拢起双手凑到炉口。她的手心里亮起一小团橘色的火——炉子「噗」地一声着了。','me|……你刚才是怎么做到的？','yao|我外婆说，心里有火的人不会被冻住。','yao|……别问。我自己也不知道。今晚之前它从来没这样过。']);if(!alive(tok))return;addClue('fire');
  await kitchen();
  await say(['yao|好了，吃饱了。就是它！','me|这东西有刹车吗？','yao|有啊。','yao|……我是说，设计图上应该是有的。','yao|放心，我们俩加起来学过一整学期的控制理论。','me|那门课你考得怎么样？','yao|……出发前，先把转向的控制参数调一下。']);if(!alive(tok))return;
  await fade(1,.4);if(!alive(tok))return;go(PhaserCh('Sled'));S.isCh=true};
 const barks=[[700,'哈哈哈哈——太快了！！'],[2150,'左边！不对，右边！这玩意儿是开环控制！！'],[3150,'低头！前面有树枝！'],[4600,'树要倒了——跳！'],[5450,'早知道该给它装个 PID 的——！'],[6900,'前面……没路了？！'],[2900,'冰面在裂！别停下！'],[5050,'后面——雪崩追上来了！！'],[7250,'……其实，我有点恐高。'],[7470,'闭上眼睛也行。我稳着。','me']];
 async function iceSaved(){const tok=sceneTok;$('#hint').hidden=true;AU.sfx('pickup');S.yaoOff=false;await wait(.4);if(!alive(tok))return;
  await say(['yao|……冷、冷死了！','me|抓紧，上来了。','yao|你刚才……是不是想都没想就伸手了？','me|那不然呢。','yao|……谢了。这次换你救我了。']);S.iceDone=true;S.iceEv=null;S.ctrl=true}
 async function crash(){if(S.crash>0)return;S.crash=1.1;AU.sfx('crash');cam.shake=6;burst(SX,S.y-cam.y-6,24,['#fff','#cfe0ff','#6d4c36'],90,{g:120});
  const tok=sceneTok;await wait(.9);if(!alive(tok))return;await fade(1,.3);S.d=S.cp;S.y=gy(S.d);S.vy=0;S.g=true;S.crash=0;S.v=150+Math.min(60,S.d/CLIFF*60)*.7;obs.forEach(o=>{if(o.x>S.d){o.a=0;o.fall=0}});cam.y=S.y-110;await fade(0,.3);bark(failLine())}
 S.update=function(dt){S.t+=dt;if(S.flash>0)S.flash-=dt*1.5;
  for(const b of barks)if(!b.done&&S.d>=b[0]&&S.ctrl){b.done=1;bark(b[1],b[2]||'yao');if(b[0]===5050)AU.sfx('rumble')}
  if(S.kitchen){updKitchen(dt);return}
  if(S.d>=3330&&!S.iceDone&&!S.iceEv&&S.g&&S.ctrl){S.iceEv={t:6.5,n:0};S.ctrl=false;S.v=0;S.yaoOff=true;AU.sfx('break');cam.shake=6;for(let i=0;i<8;i++)S.cracks.push(S.d-rand(0,70));bark('啊——冰裂了！！');qte({mode:'tug',time:6,title:'← → 交替快速按，把 Dream 拉上来！'}).then(ok=>{if(!S.iceEv)return;if(ok)iceSaved();else{S.iceEv=null;S.yaoOff=false;bark('……手、手没力气了——');crash()}})}
  if(S.d>=ICE[0]&&S.d<ICE[1]&&S.g&&(!S.cracks.length||S.d-S.cracks[S.cracks.length-1]>26)){S.cracks.push(S.d);if(Math.random()<.5)AU.sfx('crumble',.25)}
  if(S.fly){const f=S.fly;f.t+=dt/3.4;const k=Math.min(1,f.t);S.d=lerp(CLIFF,LAND+40,k);S.y=lerp(f.y0,gy(LAND+40),k)-Math.sin(k*Math.PI)*90;
   timeScale=k>.22&&k<.72?.32:1;S.aur=Math.min(1,S.aur+dt*.9);
   if(k>.45&&!f.photo){f.photo=1;AU.sfx('photo');S.flash=1;addMem('photo')}
   if(k>.25&&!f.b1){f.b1=1;bark('……看上面。')}
   if(k>.33&&!f.b2){f.b2=1;bark('是极光。')}
   if(k>.6&&!f.b3){f.b3=1;bark('还有那边——四颗星连成一个钩子。白羊座，我的星座。');addAch('aries')}
   if(k>=1){S.fly=null;timeScale=1;S.g=true;S.v=150;cam.shake=4;AU.sfx('land');burst(SX,S.y-cam.y,16,'#fff',70,{g:100});bark('——我们还活着！！哈哈哈！')}
  }else if(S.iceEv){if(Math.random()<.3)S.cracks.push(S.d-rand(10,60));
  }else if(S.crash>0){S.crash-=dt;S.v*=.96;S.d+=S.v*dt*.3}
  else if(S.ctrl||S.stop){
   if(!S.stop)S.v=165+Math.min(75,S.d/CLIFF*75);else S.v=Math.max(0,S.v-90*dt);
   S.d+=S.v*dt;S.duck=S.ctrl&&held('down')&&S.g;
   if(S.d>=CLIFF-2&&S.d<LAND&&!S.fly){S.fly={t:0,y0:S.y};S.g=false;AU.sfx('jump2');bark('抓——紧——了——！');return}
   const h=gy(S.d);
   if(S.g){if(isNaN(h)){if(S.d>=CLIFF-2&&S.d<CLIFF+40){S.fly={t:0,y0:S.y};S.g=false;AU.sfx('jump2');bark('抓——紧——了——！');return}S.g=false;S.vy=20}else{S.y=h;if(S.ctrl&&(hit('jump')||hit('up'))){S.vy=-290;S.g=false;AU.sfx('jump');burst(SX,S.y-cam.y,6,'#fff',40,{g:0})}}}
   else{S.vy+=820*dt;S.y+=S.vy*dt;if(!isNaN(h)&&S.y>=h&&S.vy>0){S.y=h;S.g=true;S.vy=0;AU.sfx('land');burst(SX,S.y-cam.y,6,'#fff',40,{g:0})}if(S.y>cam.y+H+40)crash()}
   for(const c of [0,1500,3000,4500,6000])if(S.d>c)S.cp=c;
   // obstacles
   for(const o of obs){const dx=o.x-S.d;if(o.k==='tree'&&dx<190&&o.fall<1){o.fall=Math.min(1,o.fall+dt*1.6);if(o.fall>=1){cam.shake=3;AU.sfx('crumble')}}
    if(dx>-14&&dx<12&&S.crash<=0){const gh=gy(o.x),top=S.y-(S.duck?11:22),bot=S.y;
     let hitb=false;if(o.k==='rock')hitb=bot>gh-10;else if(o.k==='log')hitb=bot>gh-8;else if(o.k==='tree')hitb=o.fall>.6?bot>gh-10:bot>gh-30;else if(o.k==='branch')hitb=top<gh-15&&bot>gh-34;
     if(hitb)crash()}}
   if(S.ctrl&&!S.stop)S.time=(S.time||0)+dt;
   if(S.d>=BRIDGE-120&&!S.stop){S.stop=true;S.ctrl=false;const tt=S.time||0,best=G.sledBest||0;if(!best||tt<best){G.sledBest=tt;save()}UI.toast('雪橇竞速','用时 '+tt.toFixed(1)+' 秒 · 最佳 '+(G.sledBest||tt).toFixed(1)+' 秒');ending()}
  }
  if(S.v>0&&S.g&&S.crash<=0&&Math.random()<.6)fx(S.d-14,S.y,{vx:-S.v*.3,vy:-rand(10,40),c:'#f2f7ff',life:.4,g:60});
  cam.x=S.d-SX;const ty=(isNaN(S.y)?cam.y+110:S.y)-112;cam.y=lerp(cam.y,ty,Math.min(1,dt*3));
 };
 const ARIES=[[208,30],[226,24],[240,27],[247,35]];
 function drawAurora(a){if(a<=0)return;if(a>.5){const k=(a-.5)*2;ctx.strokeStyle=`rgba(255,220,170,${.45*k})`;ctx.lineWidth=.4;ctx.beginPath();ARIES.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ARIES.forEach(([x,y])=>{glow(x,y,6,'#ffe7c0',.8*k);ell(x,y,.8,.8,'#fff8e8')})}ctx.save();ctx.globalCompositeOperation='lighter';for(let b=0;b<3;b++){for(let x=0;x<W;x+=2){const y=20+b*14+Math.sin(x/37+S.t*.6+b)*10+Math.sin(x/13+S.t*1.3)*3;const g=ctx.createLinearGradient(0,y,0,y+34);g.addColorStop(0,`rgba(${b===1?140:80},${b===2?120:255},${b===1?220:170},${.35*a})`);g.addColorStop(1,'rgba(40,120,180,0)');ctx.fillStyle=g;ctx.fillRect(x,y,2,34)}}ctx.restore()}
 function drawSled(x,y,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);if(S.crash>0)ctx.rotate((1.1-S.crash)*6);
  const ry=0,f=S.duck;drawChar('me',-6,-3+(f?3:0),{face:1,st:'sit',t:S.t,wind:1});if(!S.yaoOff)drawChar('yao',6,-3+(f?3:0),{face:1,st:'sit',t:S.t+.3,wind:1});
  fr(-14,-4,30,4,'#7a5038');fr(-14,-4,30,1,'#9a6a48');fr(-15,1,32,1,'#c9cfd9');fr(16,-2,2,3,'#c9cfd9');fr(-13,0,2,2,'#4a3122');fr(12,0,2,2,'#4a3122');ctx.restore()}
 S.cracks=[];
 S.draw=function(){if(S.kitchen){drawKitchen();return}ctx.drawImage(BG.sky,0,0,W,H);drawAurora(S.aur);
  const cy=cam.y;layer(BG.mtn,.05,40-cy*.0);layer(BG.pines,.18,70);layer(BG.pinesN,.4,74);
  const ox=cam.x;if(ox>BRIDGE-900)drawViaduct(BRIDGE*.6-ox*.6-120,160-cy*.3,520);
  // ground
  for(let sx=0;sx<W;sx+=2){const wx=ox+sx,h=gy(wx);if(isNaN(h)){fr(sx,150-cy*.3,2,H,'#0a1428');continue}const y=Math.round(h-cy),ice=wx>=ICE[0]&&wx<ICE[1];fr(sx,y,2,H-y,ice?'#a9cbe4':'#dfe9f8');fr(sx,y+3,2,H,ice?'#6f97bf':'#b9cbe6');fr(sx,y,2,1,ice?'#f4fbff':'#ffffff');if(ice&&(wx>>3)%5===0)fr(sx,y+1,2,1,'#d8ecfa')}
  for(const c of S.cracks){const x=c-ox,y=128-cy;if(x<-20||x>W)continue;ctx.strokeStyle='#2a4a78';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4,y+3);ctx.lineTo(x-2,y+6);ctx.lineTo(x+6,y+10);ctx.moveTo(x+4,y+3);ctx.lineTo(x+12,y+4);ctx.stroke()}
  if(S.d>4980&&S.d<6980&&!S.fly){const k=clamp((S.d-4980)/200,0,1)*clamp((6980-S.d)/200,0,1);const ax=SX-92+Math.sin(S.t*3)*6;ctx.globalAlpha=k;const ag=ctx.createLinearGradient(0,0,ax+40,0);ag.addColorStop(0,'#ffffff');ag.addColorStop(.75,'#e6eefb');ag.addColorStop(1,'rgba(230,238,251,0)');ctx.fillStyle=ag;ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,30);for(let i=0;i<=10;i++)ctx.lineTo(ax+Math.sin(S.t*5+i)*8-(i%2)*10,30+i*15);ctx.lineTo(ax,H);ctx.fill();for(let i=0;i<14;i++)fr(ax+rand(-10,20),rand(30,H),2,2,'#fff');ctx.globalAlpha=1}
  if(cam.x+W>BRIDGE-200){const bx=BRIDGE-120-ox,by=gy(LAND+10)-cy;fr(bx+60,by,400,3,'#6d4c36');for(let i=0;i<40;i++)fr(bx+60+i*10,by,6,3,'#8a6644');fr(bx+60,by-12,400,1,'#a88a66');for(let i=0;i<=8;i++)fr(bx+60+i*50,by-14,2,16,'#4a3122')}
  // obstacles
  for(const o of obs){const x=o.x-ox,gh=gy(o.x)-cy;if(x<-60||x>W+60)continue;
   if(o.k==='rock'){fr(x-6,gh-9,13,9,'#4c5878');fr(x-4,gh-11,8,3,'#5d6a8c');fr(x-6,gh-11,10,2,'#eef4ff')}
   else if(o.k==='log'){fr(x-11,gh-8,22,8,'#5a3d2b');fr(x-11,gh-8,22,2,'#eef4ff');fr(x+8,gh-7,3,6,'#8a6644')}
   else if(o.k==='branch'){fr(x-30,gh-34,52,4,'#3a2a20');fr(x-6,gh-31,4,4,'#3a2a20');for(let i=0;i<6;i++)fr(x-28+i*9,gh-36,6,2,'#eef4ff');fr(x-34,gh-90,6,58,'#20160f')}
   else if(o.k==='tree'){ctx.save();ctx.translate(x+14,gh);ctx.rotate(-o.fall*Math.PI/2);fr(-3,-46,6,46,'#3a2a20');for(let i=0;i<5;i++)fr(-8+i,-46+i*7,16-i*2,6,'#13243e'),fr(-8+i,-46+i*7,16-i*2,1,'#eef4ff');ctx.restore()}}
  // sled
  const a=S.g?Math.atan2(gy(S.d+6)-gy(S.d-6),12)||0:clamp(S.vy/900,-.4,.4);
  drawFx(ox,cy);if(S.iceEv){const wx=SX-30,wy=128-cy;ell(wx,wy+1,14,3.4,'#0a1a30');ell(wx,wy+1,11,2.4,'#14304e');ctx.save();ctx.beginPath();ctx.rect(wx-20,wy-30,40,30.6);ctx.clip();drawChar('yao',wx,wy+9,{face:1,st:'hang',t:S.t});ctx.restore();line(wx+2,wy-8,SX-8,S.y-cy-8,1.2,'#3a9fc8');for(let i=0;i<3;i++)ell(wx-8+i*8,wy+1,1.2,.4,'rgba(200,230,255,.6)')}drawSled(SX,Math.round(S.y-cy),a);
  for(const t of fgTrees){const sx=t.x-ox*1.35+200;if(sx<-30||sx>W+30)continue;const b=H+6;for(let i=0;i<t.h;i++){const w=Math.max(1,(i*.33)|0);fr(sx-w,b-t.h+i,w*2,1,'#060c18')}}
  if(S.flash>0){ctx.fillStyle=`rgba(255,255,255,${clamp(S.flash,0,1)})`;ctx.fillRect(0,0,W,H)}
 };
 // ---- cooking together: the sour-sweet-bitter-spicy soup ----
 const KI={on:false,step:0,t:0,res:[],cd:0};const STEPS=[['加姜片','me'],['加辣椒','yao'],['加一勺糖','me'],['加点醋','yao']];
 function kitchen(){return new Promise(async res=>{S.kitchen=true;KI.res=[];KI.step=0;KI.done=res;
  await say(['|仓库里除了一架旧雪橇，还有一个小炉子、一口锅和一袋食材。','yao|要是有面粉，我就包饺子了。没有的话——煮汤！辣椒多放，我是火象星座。不许放香菜。','yao|你掌勺，我递东西。']);KI.on=true;KI.t=0;hint('指针走到金色区域时按 <kbd>E</kbd> / <kbd>空格</kbd>',6)})}
 function updKitchen(dt){if(!KI.on)return;KI.t+=dt;KI.cd-=dt;
  if(KI.cd<=0&&(hit('act')||hit('jump'))){KI.cd=.6;const ph=(Math.sin(KI.t*2.6)+1)/2,good=Math.abs(ph-.5)<.12;KI.res.push(good);AU.sfx(good?'pickup':'miss',.6);
   const[name,who]=STEPS[KI.step];pop(160,70,good?name+'：刚好':name+'：好像多了点',good?'#ffd47a':'#ffb0a0');burst(160,118,10,['#fff','#ffd47a','#ff8a5a'],40,{g:-40});
   if(KI.step===1)bark('——啊，手抖了。','yao');if(KI.step===3)bark('啊。醋瓶倒了。','yao');
   KI.step++;if(KI.step>=STEPS.length){KI.on=false;kitchenEnd()}}}
 async function kitchenEnd(){$('#hint').hidden=true;await wait(.6);const g=KI.res.filter(Boolean).length;
  await say(['|锅里的汤咕嘟咕嘟冒着热气。','yao|……我先尝尝。','yao|——辣辣辣辣辣！！','me|辣椒是你倒的。','yao|我手抖了！你加的糖呢？怎么还有点酸？','me|……醋瓶是你碰倒的。','yao|姜也放多了，好苦。'].concat(g>=3?['yao|……不过，好像还挺好喝的？']:['yao|……这是我喝过最奇怪的汤。']).concat(['|两个人边喝边被辣出了眼泪。','|你瞥了一眼窗台上的一小盆香菜。Dream 默默把它挪到了你够不着的地方。','yao|这锅汤什么味道都有。','yao|跟今晚一模一样。','|她把剩下的汤灌进了保温杯，塞进背包。','yao|留着。到 Piccadilly 再喝。']));
  addMem('soup');hudHide('ki');S.kitchen=false;KI.done()}
 function drawKitchen(){ctx.fillStyle='#160f14';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(160,120,8,160,120,180);g.addColorStop(0,'#6a3a22');g.addColorStop(1,'#140c10');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<8;i++)fr(i*44,0,3,140,'#2a1a14');fr(0,150,W,30,'#2a1e18');fr(0,148,W,2,'#4a3428');
  fr(20,40,60,8,'#4a3428');fr(26,30,8,10,'#c9903c');fr(40,28,6,12,'#8a3a2a');fr(52,32,10,8,'#e8dcc0');fr(232,60,70,90,'#3a2a22');fr(238,66,58,80,'#4a3628');fr(244,70,44,4,'#7a5038');fr(260,80,12,40,'#7a5038');
  fr(130,126,60,24,'#2a2a30');fr(134,130,52,6,'#3a3a44');const fl=Math.sin(realT*18);for(let i=0;i<6;i++)fr(138+i*8,136-(i%2)*2-fl,5,6+(i%3),i%2?'#ffb04a':'#ff7a3a');glow(160,138,40,'#ff9a4a',.55);
  fr(138,108,44,18,'#5a6478');fr(136,108,48,3,'#7a869c');fr(182,112,8,2,'#5a6478');for(let i=0;i<4;i++){const y=104-((realT*20+i*9)%26);fr(146+i*8+Math.sin(realT*2+i)*2,y,2,3,'#e8eef8')}
  drawChar('me',116,150,{face:1,st:'idle',t:realT});drawChar('yao',208,150,{face:-1,st:'idle',t:realT});
  if(KI.on){const ph=(Math.sin(KI.t*2.6)+1)/2;fr(100,40,120,8,'#20182a');fr(100+60-14,40,28,8,'#6a5420');fr(100+60-14,40,28,1,'#ffd47a');fr(100+ph*118,36,2,16,'#fff');
   for(let i=0;i<STEPS.length;i++)fr(124+i*20,56,14,4,i<KI.step?'#ffd47a':'#3a2a30');hudLab('ki',STEPS[Math.min(KI.step,3)][0],160,22,'#ffe7b0','center')}else hudHide('ki')}
 async function ending(){const tok=sceneTok;await wait(1.8);if(!alive(tok))return;
  await say(['yao|呼……我们刚才……飞起来了吧？','yao|极光我拍下来了。……糊了。没关系，糊了才证明是真的。','yao|走吧，前面是 Castlefield 的运河。']);
  AU.sfx('horn');await wait(1.2);if(!alive(tok))return;
  await say(['|雪橇停在 Deansgate 的尽头。远处，市政厅的钟楼下灯火通明。','yao|是圣诞市集！Albert Square 那边还没散！','yao|离下一班车还早……去逛逛？','me|你已经在往那边走了。','yao|——快点跟上！']);
  await fade(1,.5);if(!alive(tok))return;nextCh(4)}
 return S;
}
