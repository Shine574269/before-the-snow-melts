// ===== Chapter 4: Christmas Train Defence =====
const WPN=[['雪球枪'],['冰霰弹'],['冰锥（穿透）']];
function ChTrain(){
 const ROOF=118,GAPS=[[146,160],[268,282]],CARGO=[8,66];
 const S={t:0,p:{x:120,y:ROOF-13,vx:0,vy:0,face:-1,g:true,t:0,inv:0,hp:5,cd:0,duck:false},yao:{x:236,face:1,cd:0,t:0,duck:false},
  wp:0,ammo:6,rel:0,fire:0,flame:0,en:[],shots:[],eshots:[],bridges:[],gift:12,giftMax:12,wave:0,waveT:0,spawnT:0,ctrl:false,scroll:0,boss:null,warn:0,dead:false,done:false};
 const onRoof=x=>x>CARGO[1]-4&&x<316&&!GAPS.some(g=>x>g[0]&&x<g[1]);
 const WAVES=[{n:9,rate:1.3,sides:[-1],bridges:1,line:'左边交给你，右边交给我！'},{n:13,rate:1,sides:[-1,1],bridges:2,line:'它们盯上礼物车厢了——守住！'},{n:16,rate:.8,sides:[-1,1],bridges:2,line:'前面有隧道，记得低头！'},{n:20,rate:.65,sides:[-1,1],bridges:3,line:'最后一波了，撑住！'}];
 function spawn(side){const fromL=side<0;S.en.push({x:fromL?-14:334,y:rand(50,100),side,hp:2,t:rand(0,6),k:S.wave>=1&&Math.random()<.22?'a':Math.random()<.25?'s':'w',cd:rand(1,2.5),hurt:0,dead:false,toGift:fromL&&Math.random()<.65});const e=S.en[S.en.length-1];if(e.k==='a')e.hp=4}
 function startWave(i){S.wave=i;const w=WAVES[i];S.left=w.n;S.spawnT=1;S.bLeft=w.bridges;S.bridgeT=rand(4,7);bark(w.line);hint('第 '+(i+1)+' / '+WAVES.length+' 波 · 保护礼物车厢',3)}
 async function wipe(){if(S.dead)return;S.dead=true;S.ctrl=false;const tok=sceneTok;AU.sfx('hurt');cam.shake=5;await fade(1,.4);if(!alive(tok))return;
  S.en.length=0;S.eshots.length=0;S.bridges.length=0;S.gift=S.giftMax;S.p.hp=5;S.p.x=120;S.p.y=ROOF-13;S.p.vy=0;S.boss=null;await fade(0,.4);if(!alive(tok))return;S.dead=false;S.ctrl=true;bark(failLine());startWave(S.wave)}
 function hurtP(from){const p=S.p;if(p.inv>0||S.dead)return;p.hp--;p.inv=1.3;p.vx=(p.x<from?-1:1)*120;p.vy=-140;p.g=false;AU.sfx('hurt');cam.shake=3;burst(p.x,p.y+6,10,'#ff9a8a',50);if(p.hp<=0)wipe()}
 S.start=async function(){const tok=sceneTok;SNOW.wind=-260;SNOW.dens=1;SNOW.fall=1.4;AU.play('run',.6);AU.wind(.45);await fade(0,.8);await card('CHAPTER 05','列车保卫战','Christmas Train Defence',2.8);if(!alive(tok))return;
  await say(['|你们穿过停摆的城市，一路跑到 Castlefield 的高架桥下，跳上了一列货运列车的车顶。风大得几乎站不稳。','|车尾那节敞篷车厢里，堆满了包装好的圣诞礼物。','yao|这些是要送去 Piccadilly 的……','|黑暗里，一个个雪魇从两侧飞了过来。','yao|它们想把礼物拖下车！','yao|我守前面，你守后面。','me|这算不算你说的「多智能体协作」？','yao|算。别让我失望。']);
  S.ctrl=true;hint('<kbd>J</kbd> 射击 · <kbd>K</kbd> 换武器 · <kbd>E</kbd> Dream 的火 · <kbd>↓</kbd> 低头 · <kbd>空格</kbd> 跳',7);startWave(0)};
 S.update=function(dt){S.t+=dt;S.scroll+=dt*260;const p=S.p,Y=S.yao;p.t+=dt;Y.t+=dt;p.inv-=dt;p.cd-=dt;Y.cd-=dt;S.warn-=dt;
  // player
  const ctl=S.ctrl&&!S.dead;const dir=(ctl&&held('right')?1:0)-(ctl&&held('left')?1:0);if(dir)p.face=dir;
  p.duck=ctl&&held('down')&&p.g;p.vx+=((p.duck?0:dir*95)-p.vx)*Math.min(1,dt*(p.g?14:6));
  if(ctl&&p.g&&(hit('jump')||hit('up'))){p.vy=-270;p.g=false;AU.sfx('jump')}
  p.vy+=900*dt;p.x=clamp(p.x+p.vx*dt,CARGO[1]-2,312);p.y+=p.vy*dt;
  if(p.y>=ROOF-13&&p.vy>=0){if(onRoof(p.x)||p.y>ROOF-13+6){if(onRoof(p.x)&&p.y<ROOF-13+6){p.y=ROOF-13;p.vy=0;p.g=true}else p.g=false}}else p.g=false;
  if(p.y>H+20){p.hp=Math.max(1,p.hp-1);p.x=120;p.y=ROOF-40;p.vy=0;p.inv=1.5;AU.sfx('hurt');bark('小心车厢缝隙！')}
  // weapons: K cycles — 雪球枪 / 冰霰弹 / 冰锥
  if(ctl&&hit('dash')){S.wp=(S.wp+1)%3;AU.sfx('blip',900+S.wp*200);pop(p.x,p.y-12,WPN[S.wp][0],'#bfe8ff');if(!S.wpTip){S.wpTip=1;bark('冰霰弹打一群，冰锥能穿透冰壳。看情况换！')}}
  if(S.rel>0){S.rel-=dt;if(S.rel<=0){S.ammo=6;AU.sfx('gate',.3)}}
  if(ctl&&(hit('shoot')||held('shoot'))&&p.cd<=0&&!(S.wp===1&&S.rel>0)){const sy=p.y+(p.duck?8:5);let vx=p.face*300,vy=0;const tg=S.en.filter(e=>!e.dead&&Math.sign(e.x-p.x)===p.face).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(tg){const dx=tg.x-p.x,dy=tg.y-sy;if(Math.abs(dy)<Math.abs(dx)*2.5+30){const L=Math.hypot(dx,dy);vx=dx/L*300;vy=dy/L*300}}
   if(S.wp===0){p.cd=hit('shoot')?.16:.22;S.shots.push({x:p.x+p.face*6,y:sy,vx,vy,life:.9,me:1,dmg:(G.items||[]).includes('steady')?1.3:1});AU.sfx('shoot')}
   else if(S.wp===1){p.cd=.5;const a0=Math.atan2(vy,vx);for(let i=-2;i<=2;i++){const a=a0+i*.13;S.shots.push({x:p.x+p.face*6,y:sy,vx:Math.cos(a)*260,vy:Math.sin(a)*260,life:.45,me:1,dmg:1,sp:1})}AU.sfx('crash',.35);cam.shake=1.5;if(--S.ammo<=0)S.rel=1.3}
   else{p.cd=.85;S.shots.push({x:p.x+p.face*6,y:sy,vx:vx*1.3,vy:vy*1.3,life:1,me:1,dmg:3,pierce:1,hitSet:[]});AU.sfx('shield',.5)}}
  // Dream's fire: gauge fills with kills, E unleashes it
  if(S.flame>0)S.flame-=dt;
  if(ctl&&hit('act')&&S.fire>=1){S.fire=0;S.flame=.9;AU.sfx('boom',.6);cam.shake=6;hitStop(.08);S.eshots.length=0;bark(pick(['……手心又热起来了。趴下！','交给我——火焰之墙！','烧干净它们！']));
   for(const e of S.en){if(e.dead)continue;if(e.boss){e.hp-=4;e.hurt=.3;if(e.hp<=0){e.dead=true;addKill(e.x,e.y,1500);bossDown()}}else{e.dead=true;addKill(e.x,e.y,80);burst(e.x,e.y,14,['#ffb04a','#ff6a3a','#fff2c0'],70,{g:-20})}}}
  if(p.hp<=2&&S.ctrl&&!S.dead&&(S.candy=(S.candy||0)-dt)<=0){S.candy=14;p.hp++;AU.sfx('pickup');pop(p.x,p.y-10,'+1 糖果','#ffd47a');bark(S.lowOnce?'接着！糖！':'你行不行啊？……接着，糖！');S.lowOnce=1}
  // Dream guards the front
  Y.duck=S.bridges.some(b=>b.x>Y.x-20&&b.x<Y.x+60);
  if(Y.cd<=0&&S.ctrl){const tg=S.en.filter(e=>!e.dead&&e.x>Y.x-10).sort((a,b)=>a.x-b.x)[0];if(tg){Y.cd=.38;const dx=tg.x-Y.x,dy=tg.y-(ROOF-8),L=Math.hypot(dx,dy)||1;S.shots.push({x:Y.x+4,y:ROOF-8,vx:dx/L*280,vy:dy/L*280,life:1,y2:1});AU.sfx('shoot',.5)}}
  // waves
  if(S.ctrl&&!S.boss){S.spawnT-=dt;const w=WAVES[S.wave];if(S.left>0&&S.spawnT<=0){S.spawnT=w.rate*rand(.7,1.2);S.left--;spawn(pick(w.sides))}
   S.bridgeT-=dt;if(S.bLeft>0&&S.bridgeT<=0){S.bLeft--;S.bridgeT=rand(5,8);S.warn=1.3;AU.sfx('horn',.5);pop(300,ROOF-40,'低头！','#ffd47a');setTimeout(()=>S.bridges.push({x:360,tunnel:Math.random()<.4}),1300)}
   if(S.left<=0&&!S.en.some(e=>!e.dead)){if(S.wave<WAVES.length-1){S.ctrl=false;const n=S.wave+1;bark(pick(['漂亮！','这波守住了！','可以啊，有点东西。']));setTimeout(()=>{if(S.done)return;S.ctrl=true;startWave(n)},2200)}else startBoss()}}
  for(const b of S.bridges){b.x-=dt*330;if(!b.hit&&b.x<p.x+4&&b.x+(b.tunnel?60:14)>p.x-4&&!p.duck&&ctl){b.hit=1;hurtP(b.x+20)}}S.bridges=S.bridges.filter(b=>b.x>-90);
  // enemies
  for(const e of S.en){if(e.dead)continue;e.t+=dt;e.hurt-=dt;e.cd-=dt;
   if(e.boss){e.x=lerp(e.x,40+Math.sin(e.t*.6)*20+100,dt*.6);e.y=60+Math.sin(e.t*1.3)*16;if(e.cd<=0){e.cd=1.1;for(let i=-2;i<=2;i++){const a=Math.atan2(p.y+6-e.y,p.x-e.x)+i*.18;S.eshots.push({x:e.x,y:e.y,vx:Math.cos(a)*90,vy:Math.sin(a)*90,life:4})}}if(Math.random()<dt*.6)spawn(-1)}
   else{const tx=e.toGift?(CARGO[0]+CARGO[1])/2:p.x,ty=e.toGift?ROOF-4:p.y+6,dx=tx-e.x,dy=ty-e.y,L=Math.hypot(dx,dy)||1,sp=e.k==='s'?22:42;e.x+=dx/L*sp*dt;e.y+=dy/L*sp*dt+Math.sin(e.t*3)*8*dt;
    if(e.k==='s'&&e.cd<=0&&Math.abs(e.x-p.x)<220){e.cd=2.2;S.eshots.push({x:e.x,y:e.y,vx:(p.x-e.x)/L*80*(L/Math.max(L,1)),vy:(p.y+6-e.y)/L*80,life:4})}
    if(e.toGift&&e.x>CARGO[0]&&e.x<CARGO[1]&&e.y>ROOF-14){e.dead=true;S.gift--;AU.sfx('break',.6);cam.shake=2;burst(e.x,e.y,14,['#ff5a4a','#ffd47a','#fff'],60);pop(e.x,e.y-12,'礼物被抢走了！','#ff9a8a');if(S.gift<=3&&!S.giftWarn){S.giftWarn=1;bark('礼物快没了！守住后面！')}if(S.gift<=0){bark('……礼物全被抢走了。再来一次！');wipe()}}
    if(!e.toGift&&Math.abs(e.x-p.x)<8&&Math.abs(e.y-(p.y+7))<10){e.dead=true;hurtP(e.x)}}}
  for(const s of S.shots){s.x+=s.vx*dt;s.y+=(s.vy||0)*dt;s.life-=dt;for(const e of S.en)if(!e.dead&&s.life>0&&Math.abs(e.x-s.x)<(e.boss?16:8)&&Math.abs(e.y-s.y)<(e.boss?16:9)){if(s.pierce){if(s.hitSet.includes(e))continue;s.hitSet.push(e)}else s.life=0;let dm=s.dmg||1;if(e.k==='a'&&!s.pierce){dm*=.34;AU.sfx('block',.4)}e.hp-=dm;e.hurt=.12;AU.sfx('hit',.6);burst(s.x,s.y,5,'#ffe7a8',40);if(e.hp<=0){e.dead=true;AU.sfx('kill');if(!e.boss)S.fire=Math.min(1,S.fire+.09);if(S.fire>=1&&!S.fireTip){S.fireTip=1;bark('我手心好烫……按 E，我来！')}addKill(e.x,e.y,e.boss?1500:e.k==='s'?150:100);burst(e.x,e.y,e.boss?50:18,['#dfe9ff','#9fb8e8','#fff'],e.boss?120:70,{g:-10});if(e.boss)bossDown()}}}
  S.shots=S.shots.filter(s=>s.life>0&&s.x>-20&&s.x<340);
  for(const s of S.eshots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(Math.abs(s.x-p.x)<5&&Math.abs(s.y-(p.y+(p.duck?9:6)))<(p.duck?4:7)){s.life=0;hurtP(s.x)}}S.eshots=S.eshots.filter(s=>s.life>0);
  S.en=S.en.filter(e=>!e.dead||false);
  if(Math.random()<.5)fx(rand(0,W),rand(0,ROOF),{vx:-500,vy:0,c:'rgba(255,255,255,.5)',life:.3,s:.6});
 };
 function startBoss(){if(S.boss)return;S.boss=true;bark('……那个大家伙是什么？！');AU.sfx('toll');cam.shake=6;S.en.push({x:-30,y:60,boss:true,hp:26,maxHp:26,t:0,cd:2,hurt:0,dead:false,side:-1});hint('打倒雪魇首领！',4)}
 async function bossDown(){S.done=true;S.ctrl=false;const tok=sceneTok;S.en.forEach(e=>e.dead=true);S.eshots.length=0;bark('可以啊，有点东西！礼物保住了！');bond(5);await wait(2.2);if(!alive(tok))return;
  await say(['|首领消散的地方，叮当一声掉下一枚黄铜齿轮。上面刻着一只蜜蜂——曼彻斯特的标志。','yao|这是……钟楼里的零件？它们是从钟里出来的。']);if(!alive(tok))return;addClue('gear');
  await say(['yao|呼……你看，礼物一个都没少——好吧，少了几个。','me|够送了。','yao|列车马上就要过运河上的那座桥了，过了桥就是——']);
  AU.play(null,2);AU.sfx('rumble');cam.shake=10;await wait(1.2);if(!alive(tok))return;
  await say(['yao|……那是什么声音？','|山坡上的积雪整片滑了下来，直直冲向桥面。','me|Dream！抓紧——']);
  AU.sfx('boom');cam.shake=14;await fade(1,.4,'#f4f8ff');await wait(1.2);if(!alive(tok))return;nextCh(6)}
 S.draw=function(){ctx.drawImage(BG.sky,0,0,W,H);moon(260,26);const sc=S.scroll;
  {const w=BG.mtn.lw;let ox=-((sc*.05)%w);for(let x=ox;x<W;x+=w)ctx.drawImage(BG.mtn,x,40,w+.5,110);const w2=BG.manc.lw;ox=-((sc*.22)%w2);for(let x=ox;x<W;x+=w2)ctx.drawImage(BG.manc,x,46,w2+.5,130)}
  fogBand(100,50,.22);
  // viaduct deck & arches rushing past
  ctx.fillStyle='#24182a';ctx.fillRect(0,ROOF+40,W,H);for(let i=-1;i<12;i++){const ax=i*34-(sc%34);ctx.fillStyle='#3a2a44';ctx.beginPath();ctx.arc(ax+17,ROOF+64,13,Math.PI,0);ctx.lineTo(ax+30,H);ctx.lineTo(ax+4,H);ctx.fill()}ctx.fillStyle='#4a3a52';ctx.fillRect(0,ROOF+38,W,3);
  // tunnels & bridges behind the train (top part)
  for(const b of S.bridges){if(b.tunnel){ctx.fillStyle='#1a1424';ctx.fillRect(b.x,0,60,ROOF-14);ctx.fillStyle='#2a2034';ctx.beginPath();ctx.arc(b.x+30,ROOF-14,30,Math.PI,0);ctx.fill()}else{ctx.fillStyle=lg(b.x,0,b.x+14,0,['#3a3048','#5a4a66','#3a3048']);ctx.fillRect(b.x,ROOF-30,14,12);ctx.fillRect(b.x-6,0,4,ROOF-18);ctx.fillRect(b.x+16,0,4,ROOF-18);ctx.fillStyle='#eef4ff';ctx.fillRect(b.x-2,ROOF-31,18,1.6)}}
  // train cars
  const cars=[[CARGO[0]-4,CARGO[1]+2,'cargo'],[CARGO[1]+2,146],[160,268],[282,330]];
  for(const[a,b,k]of cars){const w=b-a;if(k==='cargo'){ctx.fillStyle=lg(0,ROOF-6,0,ROOF+30,['#5a2a24','#3a1a18']);rr(a,ROOF-4,w,34,2);ctx.fill();for(let i=0;i<Math.min(S.gift,12);i++){const gx=a+6+(i%6)*9,gy=ROOF-4-Math.floor(i/6)*7;ctx.fillStyle=['#c8352e','#2a8f84','#e8b850','#6a4ac8'][i%4];rr(gx,gy-6,8,7,1);ctx.fill();ctx.fillStyle='#ffd47a';ctx.fillRect(gx+3.4,gy-6,1.2,7)}}
   else{ctx.fillStyle=lg(0,ROOF,0,ROOF+32,['#2d4f8e','#14254a']);rr(a,ROOF,w,32,2);ctx.fill();ctx.fillStyle='#eef4ff';rr(a,ROOF-1.6,w,2.4,1.2);ctx.fill();for(let x=a+8;x<b-8;x+=16){ctx.fillStyle=lg(0,ROOF+8,0,ROOF+18,['#fff1c4','#ffcf78']);rr(x,ROOF+8,9,9,1.5);ctx.fill()}for(let x=a+4;x<b;x+=12){const c=['#ff6a4a','#ffd47a','#7fd0ff'][(x>>3)%3];ell(x,ROOF+3,1,1,c);glow(x,ROOF+3,5,c,.3)}}
   ell(a+12,ROOF+33,5,4,'#10141e');ell(b-12,ROOF+33,5,4,'#10141e')}
  ctx.fillStyle='#2a2a3a';for(const g of GAPS)ctx.fillRect(g[0],ROOF+14,g[1]-g[0],3);
  // characters
  const p=S.p,Y=S.yao;
  drawChar('yao',Y.x,ROOF+(Y.duck?2:0),{face:Y.face,st:Y.duck?'build':'idle',t:Y.t,wind:1});
  if(!(p.inv>0&&Math.floor(p.inv*16)%2))drawChar('me',p.x,p.y+13,{face:p.face,st:p.duck?'build':!p.g?(p.vy<0?'jump':'fall'):Math.abs(p.vx)>10?'run':'idle',t:p.t,wind:1});
  // enemies & shots
  for(const e of S.en){if(e.dead)continue;const s=e.boss?2.2:1,x=e.x,y=e.y+Math.sin(e.t*4)*1.5;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=.88;ctx.fillStyle=e.hurt>0?'#fff':e.k==='s'?'#b9c8ee':'#d9e4fb';ctx.beginPath();ctx.moveTo(-6,8);ctx.quadraticCurveTo(-7,-8,0,-8);ctx.quadraticCurveTo(7,-8,6,8);for(let i=0;i<4;i++)ctx.lineTo(6-i*3-1.5,5+((i+Math.floor(e.t*6))%2)*3);ctx.fill();ctx.globalAlpha=1;const c=e.boss?'#ff5a5a':e.k==='s'?'#ff6b6b':'#3a6cff';ell(-2,-2,1.1,1.1,c);ell(2,-2,1.1,1.1,c);ctx.restore();glow(x,y,e.boss?34:13,e.boss?'#ff8a8a':'#8fb0ff',.35);
   if(e.k==='a'){ctx.strokeStyle='rgba(190,240,255,.85)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<6;i++){const a=i/6*6.283+e.t;ctx.lineTo(x+Math.cos(a)*10,y+Math.sin(a)*10)}ctx.closePath();ctx.stroke();glow(x,y,14,'#bfe8ff',.25)}
   if(e.toGift){line(x,y+10,x-3,y+16,.4,'rgba(255,200,200,.5)')}}
  for(const s of S.shots){ell(s.x,s.y,2.4,1.1,s.y2?'#ffb06a':'#bfe8ff');glow(s.x,s.y,8,s.y2?'#ff9a4a':'#8fd8ff',.6)}
  for(const s of S.eshots){ell(s.x,s.y,2,2,'#cfe0ff');ell(s.x,s.y,1,1,'#fff')}
  if(S.flame>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,S.flame*1.4);const fx0=lerp(W+40,-40,1-S.flame/.9);ctx.fillStyle=lg(fx0-60,0,fx0+20,0,['rgba(255,80,30,0)','#ff6a2a','#ffd47a']);ctx.fillRect(fx0-60,30,80,ROOF-20);glow(fx0,80,70,'#ff8a3a',.8);ctx.restore()}
  drawFx(0,0);
  // HUD
  for(let i=0;i<5;i++)heartIcon(6+i*9,6,i<p.hp,'#7fc8ff');hudLab('gift','圣诞礼物',6,16,'#ffd47a');ctx.fillStyle='#2a2030';ctx.fillRect(6,25,60,3);ctx.fillStyle='#ffd47a';ctx.fillRect(6,25,60*S.gift/S.giftMax,3);
  hudLab('wp',WPN[S.wp][0]+(S.wp===1?(S.rel>0?'  装填中…':'  ×'+S.ammo):'')+'   ·  K 切换',6,30,'#bfe8ff');ctx.fillStyle='#2a1810';ctx.fillRect(250,170,64,3);ctx.fillStyle=S.fire>=1?(Math.sin(S.t*10)>0?'#ffd47a':'#ff6a2a'):'#ff8a3a';ctx.fillRect(250,170,64*S.fire,3);hudLab('fl',S.fire>=1?'Dream 的火 · 按 E！':'Dream 的火',314,161,S.fire>=1?'#ffd47a':'#e8a07a','right');
  const bs=S.en.find(e=>e.boss&&!e.dead);if(bs){hudLab('tb','雪魇首领',160,1,'#ffb0b0','center');ctx.fillStyle='#1a2240';ctx.fillRect(110,8,100,3);ctx.fillStyle='#ff7a6a';ctx.fillRect(110,8,100*bs.hp/bs.maxHp,3)}else hudHide('tb');
  if(S.warn>0){ctx.fillStyle=`rgba(255,212,122,${.25*Math.abs(Math.sin(S.t*14))})`;ctx.fillRect(0,0,W,H)}
 };
 return S;
}
