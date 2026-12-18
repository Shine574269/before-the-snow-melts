// ===== Chapter 5: One Heartbeat (boss) =====
HB.upcoming=function(){const now=AU.now();let b=HB.next;for(const t of HB.list)if(t>now&&t<b)b=t;return b};
function Ch5(){
 const BMAX=1400,P1END=1000,P2END=260;
 const B={x:160,y:44,hp:BMAX,t:0,patT:2.5,pi:0,hit:0,dead:0,warm:0};
 const P={x:140,y:150,hp:5,max:5,inv:0,sh:1,shT:0,cd:0,guard:100,glock:false,guarding:false,t:0,face:1};
 const Y={x:180,y:150,hp:5,max:5,inv:0,sh:1,shT:0,cd:0,down:false,rev:0,push:0,t:0,face:-1,react:0,dx:0,dy:0,side:1};
 const SH={hp:10,max:10,inv:0,drain:0};
 const bul=[],shots=[],beams=[],emit=[];
 const S={phase:0,t:0,merge:0,qte:0,slow:1,ctrlB:false,fails:0,hintT:0,linkWarn:0,jcd:0,B,P,Y,SH,bul};
 const tgtOf=()=>Math.random()<.5||Y.down?P:Y;
 // ---- patterns ----
 const shoot=(x,y,a,v,o={})=>bul.push(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2,k:'s',life:9},o));
 const ring=(n,v,off=0,o)=>{for(let i=0;i<n;i++)shoot(B.x,B.y+10,off+i/n*6.283,v,o)};
 const fan=(t,n,spr,v,o)=>{const a=Math.atan2(t.y-B.y-10,t.x-B.x);for(let i=0;i<n;i++)shoot(B.x,B.y+10,a+(i-(n-1)/2)*spr,v,o)};
 const P1=[()=>{ring(16,48,B.t);emit.push({t:.5,f:()=>ring(16,48,B.t+.2)})},()=>{fan(tgtOf(),5,.22,70);emit.push({t:.45,f:()=>fan(tgtOf(),5,.22,70)})},()=>{for(let i=0;i<14;i++)bul.push({x:rand(10,310),y:rand(-30,0),vx:0,vy:rand(36,52),r:3,k:'f',sw:rand(0,6),life:7})}];
 const P2=[
  ()=>{let a=B.t;for(let i=0;i<30;i++)emit.push({t:i*.08,f:()=>{shoot(B.x,B.y+10,a,62);shoot(B.x,B.y+10,a+Math.PI,62);a+=.27}})},
  ()=>{for(let i=0;i<3;i++)emit.push({t:i*.4,f:()=>bul.push({x:B.x+(i-1)*40,y:B.y+18,vx:(i-1)*12,vy:60,r:5,k:'b',life:5})})},
  ()=>{for(let i=0;i<3;i++)emit.push({t:i*.35,f:()=>fan(Y,7,.15,78)})},
  ()=>{const gap=8+Math.random()*7|0;for(let i=0;i<11;i++){if(i>=gap-1&&i<=gap+1)continue;bul.push({x:-6,y:72+i*10,vx:55,vy:0,r:2.5,k:'s',life:8})}if(!S.grab&&!Y.down){const gy=72+gap*10;pop(Y.x,Y.y-16,P.y>gy?'暗号：往上！':'暗号：往下！','#ff9a5a')}ring(10,40,B.t)},
  ()=>{ring(22,52,B.t);emit.push({t:.6,f:()=>fan(P,3,.3,90)});emit.push({t:.9,f:()=>ring(22,52,B.t+.15)})},
  ()=>{for(let i=0;i<16;i++)bul.push({x:rand(10,310),y:rand(-40,0),vx:0,vy:rand(42,60),r:3,k:'f',sw:rand(0,6),life:7});fan(P,5,.2,75)}];
 // ---- helpers ----
 function damage(who){
  if(S.phase===1){const u=who==='p'?P:Y;if(u.inv>0||u.down)return;if(u.sh){u.sh=0;u.shT=6;u.inv=.8;AU.sfx('break');burst(u.x,u.y,12,'#bfe3ff',50,{g:0});return}
   u.hp--;u.inv=1.2;AU.sfx('hurt');cam.shake=3;burst(u.x,u.y,10,'#ff9a8a',50,{g:0});
   if(u===Y&&Y.hp<=0){Y.down=true;Y.rev=0;bark('我、我没事……你先——','yao')}
   if(u===P&&P.hp<=0)fail();return}
  if(SH.inv>0)return;if(S.glove>=1){S.glove=0;SH.inv=.8;AU.sfx('shield');pop((P.x+Y.x)/2,(P.y+Y.y)/2-14,'余温手套挡下了','#ffb060');return}SH.hp--;SH.inv=1;if(SH.hp<=0&&skLv('rewind')&&!S.rewound){S.rewound=1;SH.hp=Math.ceil(SH.max/2);bul.length=0;emit.length=0;SH.inv=2;AU.sfx('toll');cam.shake=6;bark('……怀表倒着走了。再来一次——这次别松手。');return}if(SH.hp<=0&&skLv('ember')&&!S.embered){S.embered=1;SH.hp=SH.max;SH.inv=2;bark('灯在，我就在。起来！');return}if(SH.hp===1&&!S.endured&&S.phase>=2){S.endured=true;S.endure=10;HB.vol=1.6;bark('没事。我在。……撑住，十秒就好。')}AU.sfx('hurt');cam.shake=3;const u=who==='p'?P:Y;burst(u.x,u.y,12,'#ff9a8a',50,{g:0});pop(u.x,u.y-10,'-1','#ff8a8a');
  if(SH.hp<=0)fail()}
 async function fail(){if(S.failing)return;S.failing=true;S.fails++;S.endure=0;S.endured=false;S.grab=null;S.grabbed=false;const tok=sceneTok;S.ctrlB=false;timeScale=1;$('#hint').hidden=true;await fade(1,.5);if(!alive(tok))return;
  bul.length=0;emit.length=0;shots.length=0;
  if(S.phase===1){B.hp=BMAX;P.hp=5;Y.hp=5;Y.down=false;P.sh=Y.sh=1}else{S.phase=2;B.hp=P1END;SH.hp=SH.max;S.qte=0;S.slow=1;HB.period=.86;HB.vol=1;AU.bossSync();ARR.boss.lvl=2}
  P.x=140;P.y=150;Y.x=180;Y.y=150;P.inv=Y.inv=SH.inv=1.5;Y.push=0;B.patT=2;
  await fade(0,.5);if(!alive(tok))return;S.failing=false;S.ctrlB=true;bark(failLine())}
 // ---- script ----
 S.start=async function(){const tok=sceneTok;SNOW.wind=-30;SNOW.dens=1;SNOW.fall=1.2;AU.wind(.3);AU.play(null);
  await fade(0,1);if(FROM_MIRROR){FROM_MIRROR=false;await card('','共享心跳','One Heartbeat',2.6)}else await card('CHAPTER 08','共享心跳','One Heartbeat',3);if(!alive(tok))return;
  await say(['|市政厅钟楼的大钟挣脱下来，悬在 Albert Square 的上空。','|它的钟面裂开了，指针胡乱地转着——像一颗乱了节拍的心脏。','yao|它的节拍乱了。像一个失稳的控制回路。','me|那就给它一个稳定的时钟信号。','yao|用什么？','me|用我们的心跳。','yao|手里的灯好像能让人浮起来——抓紧机会！']);
  HB.start(.86);AU.bossSync();ARR.boss.lvl=1;S.phase=1;S.ctrlB=true;hint('方向键移动 · 自动射击 · 别让Dream倒下',5)};
 async function toPhase2(){S.ctrlB=false;const tok=sceneTok;bul.length=0;emit.length=0;AU.sfx('toll');cam.shake=8;
  for(const u of [P,Y])burst(u.x,u.y,20,'#bfe3ff',70,{g:0});P.sh=Y.sh=0;Y.down=false;Y.hp=Math.max(Y.hp,1);
  await wait(1.2);if(!alive(tok))return;
  await say(['|钟声震碎了两人身上的护符。','yao|……护符碎了。','yao|单靠一个人，好像真的不太行。','yao|要不，这次一起？','me|一起。','yao|……这次，我们一起。']);
  S.phase=1.5;S.merge=0;AU.sfx('shield');for(let i=0;i<60&&alive(tok);i++){S.merge=i/59;await wait(1/50)}
  S.phase=2;ARR.boss.lvl=2;const m=G.mem,buffs=[];
  if(m.includes('soup')){SH.max=12;buffs.push('酸甜苦辣汤：共享生命 +2')}
  if(m.includes('ring')){S.pushCd=5;buffs.push('竹圈：Dream的援手更快')}
  if(m.includes('musicbox')){S.bspd=.88;buffs.push('八音盒：弹幕变慢')}
  if(m.includes('bell')){S.jmul=1.2;buffs.push('铃铛：合击更强')}
  if(m.includes('photo')){S.pwin=.095;buffs.push('极光照片：完美判定更宽')}
  // abilities learned in the undercroft follow you here
  if(skLv('shield')){S.gloveCd=Math.max(6,13-skLv('shield')*2);S.glove=1;buffs.push('余温手套：每 '+S.gloveCd+' 秒挡下一次伤害')}
  if(skLv('reso')){S.bspd=Math.max(.68,(S.bspd||1)*(1-.08*skLv('reso')));buffs.push('时空共振：弹幕变慢')}
  if(skLv('rewind'))buffs.push('0408 怀表：倒下时时间倒回一次');if(skLv('ember'))buffs.push('永冬提灯：倒下时被 Dream 拉起来一次');
  if(skLv('phoenix')){S.phx=0;buffs.push('凤凰突袭：蓄满后按 E 发动')}
  {const bd=G.bond||0;if(bd>0){S.jmul=(S.jmul||1)*(1+bd/200);buffs.push('默契 '+Math.round(bd)+'：合击伤害 +'+Math.round(bd/2)+'%')}}
  SH.hp=SH.max;S.buffs=buffs;await card('SHARED HEARTBEAT','两个人，一条生命值','One heartbeat, two lives',2.4);if(!alive(tok))return;
  B.patT=2.5;S.ctrlB=true;P.inv=Y.inv=SH.inv=1;if(S.buffs.length){UI.toast('一路的回忆，变成了力量',S.buffs.join(' · '));UI.toastT=7}
  hint('跟着心跳按 <kbd>空格</kbd>：合击（要靠近Dream）',6);
  await wait(6.5);if(!alive(tok)||S.phase!==2)return;hint('按住 <kbd>K</kbd>：守护——替Dream挡下子弹',6);bark('听得到吗？跟着这个节奏，剩下的交给我。');
  await wait(6.5);if(!alive(tok)||S.phase!==2)return;hint('别离得太远，连接会流失',5)}
 function grabYao(){S.grabbed=true;S.grab={hp:70,x:B.x+34,y:B.y+36};AU.sfx('break');cam.shake=8;burst(Y.x,Y.y,20,'#9fe6ff',80,{g:0});bark('——啊！放开我！');hint('打碎困住 Dream 的冰链！',6)}
 function freeYao(){const g=S.grab;S.grab=null;AU.sfx('break');AU.sfx('pickup');cam.shake=6;burst(g.x,g.y,30,['#9fe6ff','#fff'],100,{g:60});Y.inv=2;Y.x=clamp(P.x+20,10,310);Y.y=P.y;$('#hint').hidden=true;
  bark('……你一个人，也打得这么拼命啊。');setTimeout(()=>{if(S.phase===2)bark('队友不就是这样吗。','me')},2600)}
 async function toPhase3(){S.ctrlB=false;S.phase=3;const tok=sceneTok;bul.length=0;emit.length=0;AU.cut();HB.vol=1.35;cam.shake=6;
  bark('……音乐停了。');await wait(1.6);if(!alive(tok))return;bark('只剩心跳了。听——跟着它，一起。');await wait(1.4);if(!alive(tok))return;
  bark('……这比看决赛加时赛还紧张。');await wait(1.6);if(!alive(tok))return;
  S.slow=.35;S.qte=0;S.curtT=0;S.ctrlB=true;hint('在心跳上按 <kbd>空格</kbd> · 还差 8 拍',30)}
 async function finale(){S.ctrlB=false;S.phase=4;const tok=sceneTok;S.slow=1;
  beams.push({t:.9,big:1});AU.sfx('joint',1.4);cam.shake=12;await wait(.5);await fade(1,.25,'#ffffff');B.dead=1;bul.length=0;emit.length=0;HB.stop();if(!alive(tok))return;
  await wait(1.4);if(!alive(tok))return;AU.sfx('toll');await wait(.6);AU.play('resolve',3);SNOW.wind=-6;SNOW.fall=.6;SNOW.dens=.6;await fade(0,2.2,'#ffffff');
  await say(['|钟声重新响了起来。一下，又一下，和心跳一样的节奏。','yao|……我们，还活着？','me|嗯。两个人都在。','yao|你的手在抖。','me|你的也是。','yao|……哈哈。','|钟芯的碎片落在雪地上，还带着一点温度。','|Dream 口袋里那块停在 04:08 的怀表，滴答一声，重新走了起来。','yao|……它动了。','yao|我想起来了。九月刚到曼城的那个凌晨，四点零八分，我拖着行李箱，一个人站在 Albert Square。','yao|我对钟楼说：「要是时间停下来就好了。那样我就不算一个人来到这座城市，只是……还没开始。」','yao|今晚在烟花底下，我又说了一遍。','me|钟听见了。','yao|一座钟自己走，会越走越偏，然后停下。一个人也是。','yao|所以它要两个人的心跳——像惠更斯挂在同一根梁上的那两座钟。','me|那你手里的火呢？','yao|大概是今晚那些事吧。汤、雪球、音乐会、烟花……它们让我的手一直是热的。','yao|谢谢你今晚陪我把时间修好，搭档。']);
  addMem('heart');bond(10);await wait(1.2);nextCh(9)}
 // ---- update ----
 S.update=function(dt){S.t+=dt;B.t+=dt*S.slow;HB.pollP();
  const sdt=dt*S.slow;
  if(B.dead){updAmb(dt);return}
  B.x=160+Math.sin(B.t*.5)*70;B.y=44+Math.sin(B.t*.9)*6;B.hit-=dt;
  // emitters
  for(const e of emit)e.t-=sdt;for(let i=emit.length-1;i>=0;i--)if(emit[i].t<=0){const e=emit.splice(i,1)[0];if(S.ctrlB)e.f()}
  // player movement
  const ctl=S.ctrlB;
  if(S.phase>=2&&S.phase<4&&ctl){if(S.gloveCd&&S.glove<1){S.glove=Math.min(1,(S.glove||0)+dt/S.gloveCd)}if(S.phx!==undefined){S.phx=Math.min(1,S.phx+dt/22*(1+.3*(skLv('phoenix')-1)));if(S.phx>=1&&!S.phxTip){S.phxTip=1;bark('我手心好烫——按 E，凤凰突袭！')}if(S.phx>=1&&hit('act')){S.phx=0;const dm=90*(S.jmul||1);B.hp-=dm;B.hit=.4;cam.shake=10;AU.sfx('boom',.9);for(const b of bul)if(dist(b.x,b.y,Y.x,Y.y)<90)b.life=0;burst(Y.x,Y.y,50,['#ffb04a','#ff6a3a','#fff2c0'],160,{g:-20});pop(B.x,B.y-30,'凤凰突袭 -'+Math.round(dm),'#ffb060');addKill(B.x,B.y,400)}}}let mx=(ctl&&held('right')?1:0)-(ctl&&held('left')?1:0),my=(ctl&&held('down')?1:0)-(ctl&&held('up')?1:0);const ml=Math.hypot(mx,my)||1;
  P.guarding=S.phase>=2&&ctl&&held('dash')&&!P.glock&&P.guard>0;
  const spd=(P.guarding?55:92)*(S.phase===3?.85:1);P.x=clamp(P.x+mx/ml*spd*dt,10,310);P.y=clamp(P.y+my/ml*spd*dt,72,172);if(mx)P.face=mx;
  if(P.guarding){P.guard-=dt*8}else{P.guard=Math.min(100,P.guard+dt*20);if(P.glock&&P.guard>35)P.glock=false}
  if(P.guard<=0){P.guard=0;P.glock=true}
  P.inv-=dt;Y.inv-=dt;SH.inv-=dt;P.t+=dt;Y.t+=dt;Y.push-=dt;S.jcd-=dt;
  for(const u of [P,Y])if(S.phase===1&&!u.sh){u.shT-=dt;if(u.shT<=0){u.sh=1;AU.sfx('shield',.5)}}
  // auto fire
  if(ctl&&S.phase<3){P.cd-=dt;if(P.cd<=0){P.cd=.11;shots.push({x:P.x-3,y:P.y-8,vy:-300,d:1},{x:P.x+3,y:P.y-8,vy:-300,d:1});}
   if(!Y.down&&!S.grab){Y.cd-=dt;if(Y.cd<=0){Y.cd=.2;shots.push({x:Y.x,y:Y.y-8,vy:-280,d:1,y2:1})}}}
  // Yao AI
  if(S.grab){S.grab.x=B.x+34;S.grab.y=B.y+36;Y.x=S.grab.x;Y.y=S.grab.y+12;Y.face=-1}
  else if(Y.down){Y.y=Math.min(172,Y.y+20*dt);if(dist(P.x,P.y,Y.x,Y.y)<18&&!S.revQ&&S.ctrlB){S.revQ=true;qte({mode:'seq',keys:qteKeys(['shoot','act','dash'],4),time:3,title:'按顺序输入，扶起 Dream！'}).then(ok=>{S.revQ=false;if(ok&&Y.down){Y.down=false;Y.hp=3;Y.inv=1.5;AU.sfx('pickup');bark(pick(['……谢了。换我来掩护你！','我还能打！','你拉我起来的样子，好像在屋顶上那次。']))}else if(Y.down)bark('……再、再试一次！')})}}
  else{const off=S.phase>=2?16:28;if(P.x>270)Y.side=-1;else if(P.x<50)Y.side=1;let tx=P.x+off*Y.side,ty=P.y+3;
   Y.react-=dt;if(Y.react<=0){Y.react=.09;let ax=0,ay=0;for(const b of bul){const dx=Y.x-b.x,dy=Y.y-b.y,L=Math.hypot(dx,dy);if(L<30&&(b.vx*dx+b.vy*dy)>0){ax+=dx/L*(30-L);ay+=dy/L*(30-L)}}Y.dx=ax;Y.dy=ay}
   let vx=(tx-Y.x)*2.2+Y.dx*2.2,vy=(ty-Y.y)*2.2+Y.dy*2.2;const vl=Math.hypot(vx,vy),vm=S.phase===3?70:80;if(vl>vm){vx=vx/vl*vm;vy=vy/vl*vm}
   Y.x=clamp(Y.x+vx*dt,10,310);Y.y=clamp(Y.y+vy*dt,72,172);if(Math.abs(vx)>5)Y.face=Math.sign(vx)}
  if(S.phase===1&&ctl&&P.hp<=2&&!Y.down&&(S.candy=(S.candy||0)-dt)<=0){S.candy=14;P.hp++;AU.sfx('pickup');beams.push({t:.25,push:{x0:Y.x,y0:Y.y,x1:P.x,y1:P.y}});pop(P.x,P.y-14,'+1 糖果','#ffd47a');bark(S.lowOnce?'接着！糖！':'你行不行啊？……接着，糖！');S.lowOnce=1}
  if(S.endure>0&&ctl){S.endure-=dt;if(S.endure<=0){bul.length=0;SH.hp=Math.min(SH.max,SH.hp+3);HB.vol=S.phase===3?1.35:1;cam.shake=6;AU.sfx('joint');burst(P.x,P.y,30,['#ffd47a','#fff'],110,{g:0});bark('……撑过去了！我们还在！')}}
  if(S.phase===2&&ctl&&!S.grabbed&&B.hp<=720)grabYao();
  const d=dist(P.x,P.y,Y.x,Y.y),mx2=(P.x+Y.x)/2,my2=(P.y+Y.y)/2;
  // link drain
  if(S.phase>=2&&S.phase<4&&ctl&&!S.grab){if(d>72){SH.drain+=dt;if(!S.linkWarn){S.linkWarn=1;bark('太远了……我感觉不到你的心跳！')}if(SH.drain>1.4){SH.drain=0;SH.hp--;pop(mx2,my2,'连接流失','#ff8a8a');AU.sfx('miss');if(SH.hp<=0)fail()}}else{SH.drain=Math.max(0,SH.drain-dt);if(d<60)S.linkWarn=0}}
  // joint attack on the heartbeat
  if(ctl&&S.phase>=2&&S.phase<4&&hit('jump')&&S.jcd<=0){S.jcd=.3;const n=HB.nearest(),ad=Math.abs(n.d),need=S.phase===3?84:64;
   if(S.grab){pop(P.x,P.y-14,'Dream不在身边……','#9fb8e8');AU.sfx('miss')}
   else if(d>need){pop(mx2,my2-12,'靠近一点','#9fb8e8');AU.sfx('miss')}
   else if(ad<=.15){const perfect=ad<(S.pwin||.07);
    if(S.phase===3){S.qte++;if(G.run&&perfect)G.run.perf++;HB.period=lerp(.9,.6,S.qte/8);B.hp=Math.max(1,B.hp-28);beams.push({t:.35});AU.sfx(perfect?'perfect':'joint',.8);cam.shake=4;for(const b of bul)if(dist(b.x,b.y,mx2,my2)<60)b.life=0;burst(mx2,my2,18,['#ffd47a','#fff'],80,{g:0});pop(mx2,my2-14,'咚'+'！'.repeat(1),'#ffd47a');
     hint('在心跳上按 <kbd>空格</kbd> · 还差 '+(8-S.qte)+' 拍',30);if(S.qte>=8){$('#hint').hidden=true;finale()}}
    else{if(G.run){if(perfect)G.run.perf++;else G.run.joints++}addKill(mx2,my2-6,perfect?300:150);const dm=(perfect?70:48)*(S.jmul||1);B.hp-=dm;B.hit=.2;beams.push({t:.35});AU.sfx(perfect?'perfect':'joint');cam.shake=5;for(const b of bul)if(dist(b.x,b.y,mx2,my2)<30)b.life=0;pop(mx2,my2-14,perfect?'完美同步！':'同步合击！',perfect?'#ffd47a':'#ffe9b8');if(Math.random()<.3)bark(pick(['就是这样！','咚、咚——！','我们的节奏一样！']))}}
   else{pop(mx2,my2-12,'节奏不对','#9fb8e8');AU.sfx('miss')}}
  // boss patterns
  if(ctl&&S.phase===1||ctl&&S.phase===2){B.patT-=dt;if(B.patT<=0){const L=S.phase===1?P1:P2;L[B.pi%L.length]();B.pi++;B.patT=S.phase===1?2.3:2.1}}
  if(ctl&&S.phase===3){S.curtT-=sdt;if(S.curtT<=0){S.curtT=.55;ring(26,46,B.t*.7);if(Math.random()<.5)fan(P,5,.18,60)}}
  // shots
  for(const s of shots){s.y+=s.vy*dt;if(S.grab&&Math.abs(s.x-S.grab.x)<10&&Math.abs(s.y-S.grab.y)<14){s.y=-99;S.grab.hp--;S.grab.hit=.08;if(S.grab.hp<=0)freeYao();continue}if(Math.abs(s.x-B.x)<26&&s.y<B.y+22&&s.y>B.y-30){s.y=-99;B.hp-=s.d;B.hit=.06;if(Math.random()<.3)fx(s.x,s.y+4,{c:'#ffe7a8',life:.2})}}
  for(let i=shots.length-1;i>=0;i--)if(shots[i].y<-10)shots.splice(i,1);
  // bullets
  for(const b of bul){b.life-=sdt;if(b.k==='f'){b.sw+=sdt*2;b.x+=Math.sin(b.sw)*20*sdt}const bk=S.phase>=2?(S.bspd||1):1;b.x+=b.vx*sdt*bk;b.y+=b.vy*sdt*bk;
   if(b.k==='b'&&b.y>125){b.life=0;cam.shake=2;for(let i=0;i<10;i++)bul.push({x:b.x,y:b.y,vx:Math.cos(i/10*6.283)*50,vy:Math.sin(i/10*6.283)*50,r:2,k:'s',life:6})}
   if(b.x<-20||b.x>340||b.y>200||b.y<-60)b.life=0;if(b.life<=0)continue;
   // guard bubble
   if(P.guarding&&dist(b.x,b.y,P.x,P.y-4)<20+b.r){b.life=0;P.guard-=7;AU.sfx('block');fx(b.x,b.y,{c:'#bfe3ff',life:.25});if(dist(b.x,b.y,Y.x,Y.y)<14)pop(Y.x,Y.y-12,'守住了','#bfe3ff');continue}
   // Yao pushes player out of the way
   if(S.phase>=2&&Y.push<=0&&!Y.down&&!S.grab&&P.inv<=0&&SH.inv<=0){const px=b.x+b.vx*.12*S.slow,py=b.y+b.vy*.12*S.slow;if(dist(px,py,P.x,P.y-5)<b.r+4&&d<90){b.life=0;Y.push=S.pushCd||7;const vl=Math.hypot(b.vx,b.vy)||1;let nx=-b.vy/vl,ny=b.vx/vl;if((P.x+nx*18)<12||(P.x+nx*18)>308)nx=-nx,ny=-ny;
     beams.push({t:.25,push:{x0:Y.x,y0:Y.y,x1:P.x,y1:P.y}});Y.x=P.x;Y.y=P.y+2;P.x=clamp(P.x+nx*18,10,310);P.y=clamp(P.y+ny*18,72,172);P.inv=.4;AU.sfx('push');pop(Y.x,Y.y-14,'小心！','#ff9a5a');continue}}
   if(dist(b.x,b.y,P.x,P.y-5)<b.r+2){b.life=0;damage('p');continue}
   if(!Y.down&&!S.grab&&dist(b.x,b.y,Y.x,Y.y-5)<b.r+3){b.life=0;damage('y')}}
  for(let i=bul.length-1;i>=0;i--)if(bul[i].life<=0)bul.splice(i,1);
  for(const bm of beams)bm.t-=dt;for(let i=beams.length-1;i>=0;i--)if(beams[i].t<=0)beams.splice(i,1);
  // phase transitions
  if(S.phase===1&&B.hp<=P1END&&ctl)toPhase2();
  if(S.phase===2&&B.hp<=P2END&&ctl&&!S.grab)toPhase3();
  if(B.hp<1)B.hp=1;
  updAmb(dt);
 };
 function updAmb(dt){if(Math.random()<.25)fx(rand(0,W),H+2,{vx:rand(-5,5),vy:-rand(20,50),c:pick(['#ffd47a','#ffb04a','#fff1c4']),life:rand(1,2.5),g:0});
  if(Math.random()<.08&&!B.dead)fx(rand(0,W),rand(120,160),{vy:rand(10,40),vx:rand(-10,10),c:'#3a4466',s:2,life:1.2,g:120})}
 // ---- draw ----
 function drawBell(x,y){const sh=B.hit>0?1:0;ctx.save();ctx.translate(Math.round(x),Math.round(y+Math.sin(S.t*2)*1));
  glow(0,0,60,S.phase===3?'#ffb04a':'#5fd3ff',.25+(S.phase===3?.2:0));
  const g=ctx.createLinearGradient(-30,0,30,0);g.addColorStop(0,'#1d2650');g.addColorStop(.45,'#3f5288');g.addColorStop(1,'#1a2246');ctx.fillStyle=sh?'#ffffff':g;
  ctx.beginPath();ctx.moveTo(-12,-24);ctx.quadraticCurveTo(-14,-31,0,-31);ctx.quadraticCurveTo(14,-31,12,-24);ctx.lineTo(19,8);ctx.quadraticCurveTo(23,19,31,22);ctx.lineTo(-31,22);ctx.quadraticCurveTo(-23,19,-19,8);ctx.closePath();ctx.fill();
  fr(-33,20,66,5,sh?'#fff':'#141a38');fr(-33,20,66,1,'#5a6ea8');fr(-4,-37,8,6,'#2a3460');fr(-6,-39,12,2,'#5a6ea8');
  fr(-12,-28,8,3,'#e8f0ff');fr(6,-27,5,2,'#e8f0ff');fr(-20,6,4,2,'#e8f0ff');
  ctx.fillStyle='#f2ecd8';ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(0,-8,10,0,7);ctx.fill();ctx.globalAlpha=1;
  for(let i=0;i<12;i++){const a=i/12*6.283;fr(Math.cos(a)*8,-8+Math.sin(a)*8,1,1,'#3a3a4a')}
  const h1=B.t*(S.phase===3?9:4),h2=-B.t*(S.phase===3?13:2.3);ctx.strokeStyle='#202030';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(Math.cos(h1)*7,-8+Math.sin(h1)*7);ctx.moveTo(0,-8);ctx.lineTo(Math.cos(h2)*5,-8+Math.sin(h2)*5);ctx.stroke();
  const cc=S.phase===3?'#ffcf70':'#9ff0ff';ctx.strokeStyle=cc;ctx.beginPath();ctx.moveTo(-4,-20);ctx.lineTo(-8,-12);ctx.lineTo(-5,-4);ctx.moveTo(9,-14);ctx.lineTo(14,-2);ctx.lineTo(11,8);ctx.moveTo(-14,4);ctx.lineTo(-10,14);ctx.stroke();
  fr(-10,11,6,2,cc);fr(4,11,6,2,cc);glow(-7,12,8,cc,.6);glow(7,12,8,cc,.6);
  const sw=Math.sin(S.t*3)*4;fr(-2+sw,25,5,5,'#2a3460');ctx.restore()}
 function bar(x,y,w,h,v,c,bg='#1a2240'){fr(x-1,y-1,w+2,h+2,'#0a0f20');fr(x,y,w,h,bg);fr(x,y,Math.max(0,w*v)|0,h,c);fr(x,y,Math.max(0,w*v)|0,1,'#ffffff55')}
 S.draw=function(){ctx.drawImage(BG.sky,0,0,W,H);moon(270,26);layer(BG.mtn,0,46);
  const shk=Math.sin(S.t*30)*(S.phase>=1&&!B.dead?1:0);ctx.save();ctx.translate(shk,0);ctx.drawImage(BG.albert,0,92,W,90);ctx.restore();
  ctx.fillStyle='rgba(255,150,60,.08)';ctx.fillRect(0,120,W,60);
  if(!B.dead)drawBell(B.x,B.y);
  // tether
  if(S.phase>=1.5&&S.phase<4){const d=dist(P.x,P.y,Y.x,Y.y),far=d>72;const k=S.phase===1.5?S.merge:1;ctx.strokeStyle=far?(Math.floor(S.t*10)%2?'#ff6b6b':'#7a2b2b'):'#ffd0a8';ctx.globalAlpha=.6*k;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(P.x,P.y-6);const mx=(P.x+Y.x)/2,my=(P.y+Y.y)/2+6+Math.sin(S.t*4)*2;ctx.quadraticCurveTo(mx,my,Y.x,Y.y-6);ctx.stroke();ctx.globalAlpha=1}
  // beat ring
  if(S.phase>=2&&S.phase<4){const now=AU.now(),nb=HB.upcoming(),ph=clamp((nb-now)/HB.period,0,1),mx=(P.x+Y.x)/2,my=(P.y+Y.y)/2-5;ctx.strokeStyle='#ffd47a';ctx.globalAlpha=.25+.6*(1-ph);ctx.beginPath();ctx.arc(mx,my,6+ph*30,0,7);ctx.stroke();ctx.globalAlpha=1;if(ph>.9||ph<.06)glow(mx,my,18,'#ffd47a',.5)}
  for(const s of shots)fr(s.x-1,s.y-3,2,5,s.y2?'#ffb06a':'#bfe8ff');
  // characters
  for(const u of [[Y,'yao'],[P,'me']]){const o=u[0];if(o.inv>0&&Math.floor(o.inv*16)%2&&!(o===Y&&Y.down))continue;
   if(S.phase>=2)glow(o.x,o.y-6,16,'#ffb04a',.35);drawChar(u[1],o.x,o.y+2,{face:o.face,st:o===Y&&Y.down?'fall':'fly',t:o.t,alpha:o===Y&&Y.down?.55:1});
   if(S.phase===1&&o.sh){ctx.strokeStyle='#bfe3ff';ctx.globalAlpha=.45+Math.sin(S.t*4)*.15;ctx.beginPath();ctx.arc(o.x,o.y-5,10,0,7);ctx.stroke();ctx.globalAlpha=1}
   fr(o.x-1,o.y-6,2,2,'#fff')}
  if(Y.down){ctx.strokeStyle='#ffd47a';ctx.beginPath();ctx.arc(Y.x,Y.y-5,12,-1.57,-1.57+Y.rev/1.1*6.283);ctx.stroke()}
  if(P.guarding){ctx.fillStyle='rgba(150,210,255,.18)';ctx.strokeStyle='#bfe3ff';ctx.beginPath();ctx.arc(P.x,P.y-4,20,0,7);ctx.fill();ctx.stroke()}
  // beams
  for(const bm of beams){if(bm.push){ctx.strokeStyle='#ff9a5a';ctx.globalAlpha=bm.t*4;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(bm.push.x0,bm.push.y0-5);ctx.lineTo(bm.push.x1,bm.push.y1-5);ctx.stroke();ctx.lineWidth=1;ctx.globalAlpha=1;continue}
   const a=Math.min(1,bm.t*3);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle='#ffd47a';ctx.lineWidth=bm.big?10:4;
   for(const u of [P,Y]){ctx.strokeStyle=u===P?'#8fd8ff':'#ff9a4a';ctx.beginPath();ctx.moveTo(u.x,u.y-6);ctx.quadraticCurveTo((u.x+B.x)/2+(u===P?-14:14)*Math.sin(S.t*20),(u.y+B.y)/2,B.x,B.y+4);ctx.stroke()}ctx.strokeStyle='#fff';ctx.lineWidth=bm.big?4:1.5;for(const u of [P,Y]){ctx.beginPath();ctx.moveTo(u.x,u.y-6);ctx.lineTo(B.x,B.y+4);ctx.stroke()}ctx.restore();ctx.lineWidth=1;glow(B.x,B.y,40,'#ffd47a',a)}
  // bullets
  for(const b of bul){const x=b.x|0,y=b.y|0;if(b.k==='b'){glow(x,y,12,'#8fd0ff',.5);ctx.fillStyle='#cfe8ff';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();fr(x-1,y-2,2,2,'#fff')}
   else if(b.k==='f'){fr(x-2,y,5,1,'#e8f2ff');fr(x,y-2,1,5,'#e8f2ff');fr(x,y,1,1,'#7fd0ff')}
   else{fr(x-1,y-1,3,3,S.phase===3?'#ffd0a0':'#9fd8ff');fr(x,y,1,1,'#fff')}}
  drawFx(0,0);
  // HUD
  if(!B.dead&&S.phase>=1){bar(100,8,120,3,B.hp/BMAX,S.phase===3?'#ffb04a':'#7fd0ff');hudLab('boss','停摆之钟',160,1,'#cfe0ff','center')}else hudHide('boss');
  if(S.phase===1||S.phase===1.5){const k=S.phase===1.5?S.merge:0;const lx=lerp(6,40,k);
   hudLab('p','你',lx,14,'#9fd8ff');hudLab('y','Dream',lx,25,'#ff9a5a');
   for(let i=0;i<5;i++){heartIcon(lx+12+i*8,17+k*5,i<P.hp,'#7fc8ff');heartIcon(lx+12+i*8,28-k*5,i<Y.hp,'#ff9a5a')}hudHide('sh')}
  else if(S.phase>=2&&S.phase<4){hudHide('p');hudHide('y');hudLab('sh','共享心跳',6,13,'#ffd47a');
   const pul=1-clamp((HB.upcoming()-AU.now())/HB.period,0,1);heartIcon(6,25,true,pul>.88?'#ffe0a0':'#ff6b6b');
   if(S.phx!==undefined){fr(250,170,64,3,'#2a1810');fr(250,170,64*S.phx,3,S.phx>=1?'#ffd47a':'#ff8a3a')}if(S.gloveCd){fr(250,164,64,2,'#2a1810');fr(250,164,64*(S.glove||0),2,'#ffb060')}
   for(let i=0;i<SH.max;i++)fr(16+i*7,26,6,4,i<SH.hp?(SH.inv>0&&Math.floor(S.t*12)%2?'#fff':'#ff6b6b'):'#2a2440');
   bar(6,170,40,2,P.guard/100,P.glock?'#556':'#bfe3ff');hudLab('g','守护',6,161,'#bfe3ff');
   bar(56,170,40,2,1-clamp(Y.push/(S.pushCd||7),0,1),'#ff9a5a');hudLab('h','Dream的援手',56,161,'#ff9a5a');
   if(S.phase===3)for(let i=0;i<8;i++){const on=i<S.qte;fr(128+i*9,166,6,6,on?'#ffd47a':'#2a2a40');if(on)glow(131+i*9,169,6,'#ffd47a',.5)}}
  else{['p','y','sh','g','h'].forEach(hudHide)}
  if(S.phase===3){ctx.fillStyle='rgba(0,0,10,.25)';ctx.fillRect(0,0,W,H)}
  if(S.endure>0){ctx.fillStyle='rgba(40,40,50,.38)';ctx.fillRect(0,0,W,H);hudLab('end','撑住 '+Math.ceil(S.endure),160,150,'#ffd47a','center')}else hudHide('end')
  if(S.grab){const g=S.grab;ctx.strokeStyle=g.hit>0?'#fff':'#9fe6ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(B.x+10,B.y+18);ctx.lineTo(g.x,g.y);ctx.stroke();ctx.lineWidth=1;glow(g.x,g.y+6,20,'#9fe6ff',.5);ctx.fillStyle='rgba(180,230,255,.45)';ctx.fillRect(g.x-8,g.y-4,16,22);fr(g.x-8,g.y-6,16,2,'#e8f8ff');g.hit=(g.hit||0)-.016;bar(g.x-12,g.y-12,24,2,g.hp/70,'#9fe6ff')}
 };
 return S;
}
