// ===== Chapter 3: Faster Than the Wind (sled) =====
function Ch3(){
 const CLIFF=7700,LAND=8420,BRIDGE=8760,END=9200;
 const gaps=[[1700,1800],[4350,4460],[5600,5720],[7000,7120]];
 const gy=x=>{if(x>=CLIFF&&x<LAND)return NaN;for(const g of gaps)if(x>=g[0]&&x<g[1])return NaN;if(x>=LAND)return 168+Math.max(0,(x-BRIDGE))*0;return 120+10*Math.sin(x/150)+6*Math.sin(x/53+2)+(x>CLIFF-400?(x-(CLIFF-400))*.05:0)};
 const obs=[];const add=(x,k)=>obs.push({x,k,a:0,fall:0});
 [500,800,1100,1350,2000,3900,5200,6200,6350,7300].forEach(x=>add(x,'rock'));[950,2500,5850].forEach(x=>add(x,'log'));
 [2300,2700,4700,5000,6550].forEach(x=>add(x,'tree'));[3300,3600,3720,4200,5350,6800].forEach(x=>add(x,'branch'));
 const R=rng(5),fgTrees=[];for(let x=0;x<END*1.45;x+=60+R()*140)fgTrees.push({x,h:24+R()*34,side:R()<.5});
 const S={t:0,d:0,v:150,y:gy(0),vy:0,g:true,duck:false,crash:0,cp:0,ctrl:false,aur:0,fly:null,flash:0,stop:false};
 const SX=96;
 S.start=async function(){SNOW.wind=-160;SNOW.dens=.8;SNOW.fall=1;AU.play('sled',.8);AU.wind(.25);cam.y=S.y-110;await fade(0,.8);await card('CHAPTER 03','失控的雪橇','Faster Than the Wind',2.8);
  await say(['yao|就是它！','me|这东西有刹车吗？','yao|有啊。','yao|……我是说，设计图上应该是有的。','yao|放心，我们俩加起来学过一整学期的控制理论。','me|那门课你考得怎么样？','yao|抓紧了！']);
  S.ctrl=true;hint('<kbd>空格</kbd> 跳跃 · 按住 <kbd>↓</kbd> 低头',6)};
 const barks=[[700,'哈哈哈哈——太快了！！'],[2150,'左边！不对，右边！这玩意儿是开环控制！！'],[3150,'低头！前面有树枝！'],[4600,'树要倒了——跳！'],[5450,'早知道该给它装个 PID 的——！'],[6900,'前面……没路了？！']];
 async function crash(){if(S.crash>0)return;S.crash=1.1;AU.sfx('crash');cam.shake=6;burst(SX,S.y-cam.y-6,24,['#fff','#cfe0ff','#6d4c36'],90,{g:120});
  const tok=sceneTok;await wait(.9);if(!alive(tok))return;await fade(1,.3);S.d=S.cp;S.y=gy(S.d);S.vy=0;S.g=true;S.crash=0;S.v=150+Math.min(60,S.d/CLIFF*60)*.7;obs.forEach(o=>{if(o.x>S.d){o.a=0;o.fall=0}});cam.y=S.y-110;await fade(0,.3);bark(failLine())}
 S.update=function(dt){S.t+=dt;if(S.flash>0)S.flash-=dt*1.5;
  for(const b of barks)if(!b.done&&S.d>=b[0]){b.done=1;bark(b[1])}
  if(S.fly){const f=S.fly;f.t+=dt/3.4;const k=Math.min(1,f.t);S.d=lerp(CLIFF,LAND+40,k);S.y=lerp(f.y0,gy(LAND+40),k)-Math.sin(k*Math.PI)*90;
   timeScale=k>.22&&k<.72?.32:1;S.aur=Math.min(1,S.aur+dt*.9);
   if(k>.45&&!f.photo){f.photo=1;AU.sfx('photo');S.flash=1;addMem('photo')}
   if(k>.25&&!f.b1){f.b1=1;bark('……看上面。')}
   if(k>.33&&!f.b2){f.b2=1;bark('是极光。')}
   if(k>=1){S.fly=null;timeScale=1;S.g=true;S.v=150;cam.shake=4;AU.sfx('land');burst(SX,S.y-cam.y,16,'#fff',70,{g:100});bark('——我们还活着！！哈哈哈！')}
  }else if(S.crash>0){S.crash-=dt;S.v*=.96;S.d+=S.v*dt*.3}
  else if(S.ctrl||S.stop){
   if(!S.stop)S.v=150+Math.min(60,S.d/CLIFF*60);else S.v=Math.max(0,S.v-90*dt);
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
   if(S.d>=BRIDGE-120&&!S.stop){S.stop=true;S.ctrl=false;ending()}
  }
  if(S.v>0&&S.g&&S.crash<=0&&Math.random()<.6)fx(S.d-14,S.y,{vx:-S.v*.3,vy:-rand(10,40),c:'#f2f7ff',life:.4,g:60});
  cam.x=S.d-SX;const ty=(isNaN(S.y)?cam.y+110:S.y)-112;cam.y=lerp(cam.y,ty,Math.min(1,dt*3));
 };
 function drawAurora(a){if(a<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';for(let b=0;b<3;b++){for(let x=0;x<W;x+=2){const y=20+b*14+Math.sin(x/37+S.t*.6+b)*10+Math.sin(x/13+S.t*1.3)*3;const g=ctx.createLinearGradient(0,y,0,y+34);g.addColorStop(0,`rgba(${b===1?140:80},${b===2?120:255},${b===1?220:170},${.35*a})`);g.addColorStop(1,'rgba(40,120,180,0)');ctx.fillStyle=g;ctx.fillRect(x,y,2,34)}}ctx.restore()}
 function drawSled(x,y,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);if(S.crash>0)ctx.rotate((1.1-S.crash)*6);
  const ry=0,f=S.duck;drawChar('me',-6,-3+(f?3:0),{face:1,st:'sit',t:S.t,wind:1});drawChar('yao',6,-3+(f?3:0),{face:1,st:'sit',t:S.t+.3,wind:1});
  fr(-14,-4,30,4,'#7a5038');fr(-14,-4,30,1,'#9a6a48');fr(-15,1,32,1,'#c9cfd9');fr(16,-2,2,3,'#c9cfd9');fr(-13,0,2,2,'#4a3122');fr(12,0,2,2,'#4a3122');ctx.restore()}
 S.draw=function(){ctx.drawImage(BG.sky,0,0);drawAurora(S.aur);
  const cy=cam.y;layer(BG.mtn,.05,40-cy*.0);layer(BG.pines,.18,70);layer(BG.pinesN,.4,74);
  const ox=cam.x;
  // ground
  for(let sx=0;sx<W;sx+=2){const h=gy(ox+sx);if(isNaN(h)){fr(sx,150-cy*.3,2,H,'#0a1428');continue}const y=Math.round(h-cy);fr(sx,y,2,H-y,'#dfe9f8');fr(sx,y+3,2,H,'#b9cbe6');fr(sx,y,2,1,'#ffffff')}
  if(cam.x+W>BRIDGE-200){const bx=BRIDGE-120-ox,by=gy(LAND+10)-cy;fr(bx+60,by,400,3,'#6d4c36');for(let i=0;i<40;i++)fr(bx+60+i*10,by,6,3,'#8a6644');fr(bx+60,by-12,400,1,'#a88a66');for(let i=0;i<=8;i++)fr(bx+60+i*50,by-14,2,16,'#4a3122')}
  // obstacles
  for(const o of obs){const x=o.x-ox,gh=gy(o.x)-cy;if(x<-60||x>W+60)continue;
   if(o.k==='rock'){fr(x-6,gh-9,13,9,'#4c5878');fr(x-4,gh-11,8,3,'#5d6a8c');fr(x-6,gh-11,10,2,'#eef4ff')}
   else if(o.k==='log'){fr(x-11,gh-8,22,8,'#5a3d2b');fr(x-11,gh-8,22,2,'#eef4ff');fr(x+8,gh-7,3,6,'#8a6644')}
   else if(o.k==='branch'){fr(x-30,gh-34,52,4,'#3a2a20');fr(x-6,gh-31,4,4,'#3a2a20');for(let i=0;i<6;i++)fr(x-28+i*9,gh-36,6,2,'#eef4ff');fr(x-34,gh-90,6,58,'#20160f')}
   else if(o.k==='tree'){ctx.save();ctx.translate(x+14,gh);ctx.rotate(-o.fall*Math.PI/2);fr(-3,-46,6,46,'#3a2a20');for(let i=0;i<5;i++)fr(-8+i,-46+i*7,16-i*2,6,'#13243e'),fr(-8+i,-46+i*7,16-i*2,1,'#eef4ff');ctx.restore()}}
  // sled
  const a=S.g?Math.atan2(gy(S.d+6)-gy(S.d-6),12)||0:clamp(S.vy/900,-.4,.4);
  drawFx(ox,cy);drawSled(SX,Math.round(S.y-cy),a);
  for(const t of fgTrees){const sx=t.x-ox*1.35+200;if(sx<-30||sx>W+30)continue;const b=H+6;for(let i=0;i<t.h;i++){const w=Math.max(1,(i*.33)|0);fr(sx-w,b-t.h+i,w*2,1,'#060c18')}}
  if(S.flash>0){ctx.fillStyle=`rgba(255,255,255,${clamp(S.flash,0,1)})`;ctx.fillRect(0,0,W,H)}
 };
 async function ending(){const tok=sceneTok;await wait(1.8);if(!alive(tok))return;
  await say(['yao|呼……我们刚才……飞起来了吧？','me|嗯。','yao|你看到了吗？那个光。','me|看到了。','yao|我拍了一张。……糊了。','yao|没关系，糊了才证明是真的。摆拍的照片都很清楚。','yao|走吧，过了运河上这座桥，离 Piccadilly 就不远了——']);
  AU.play(null,2);AU.sfx('rumble');cam.shake=8;await wait(1.2);if(!alive(tok))return;
  await say(['yao|……那是什么声音？','me|Dream！快过来——']);
  AU.sfx('boom');cam.shake=12;await fade(1,.4,'#f4f8ff');await wait(1.2);if(!alive(tok))return;nextCh(4)}
 return S;
}
