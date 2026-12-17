// ===== Interlude: The Mirror Hall (two mirrored lanes, one jump button) =====
let FROM_MIRROR=false;
function ChMirror(){
 const MID=90,FLOOR=150,PX=90,LEN=5200,SPD=105;
 const S={t:0,d:0,ctrl:false,hp:3,inv:0,jy:0,vy:0,air:false,rot:0,rotT:0,obs:[],plates:[],done:false,flash:0};
 // obstacles: lane 'b' (you, floor) or 't' (Dream, mirrored ceiling); 'low' = jump over it, 'high' = hanging, stay down
 (function build(){const R=rng(408);let x=420;while(x<LEN-300){const r=R();
  if(r<.3)S.obs.push({x,l:'b',k:'low'});else if(r<.55)S.obs.push({x,l:'t',k:'low'});else if(r<.7){S.obs.push({x,l:'b',k:'low'},{x,l:'t',k:'low'})}
  else if(r<.85)S.obs.push({x,l:R()<.5?'b':'t',k:'high'});else{S.obs.push({x,l:'b',k:'high'},{x:x+90,l:'t',k:'low'});x+=90}
  x+=110+R()*80}
  for(const px of [1300,2600,3900])S.plates.push({x:px,on:false})})();
 const h=()=>Math.max(0,-S.jy);
 S.start=async function(){const tok=sceneTok;SNOW.wind=-10;SNOW.dens=.5;SNOW.fall=.6;AU.play('meet',1);AU.wind(.1);await fade(0,.9);await card('CHAPTER 08','钟楼镜廊','The Mirror Hall',2.8);if(!alive(tok))return;
  await say(['|通往钟楼顶端的长廊两侧全是镜子。镜子里的你们，脚踩在天花板上倒着走。','yao|1948 年，曼大造出了世界上第一台能存储程序的电子计算机。Turing 后来也在这里写过程序。','yao|我们俩今晚只需要让一口钟重新走起来——应该不难吧？','yao|我被困在镜子那边了。你按跳，我就跟着你跳。我那边的路，你得替我一起看。']);
  S.ctrl=true;hint('<kbd>空格</kbd> 两人同时跳 · 地上的障碍要跳过，悬着的障碍不能跳',7)};
 async function hurt(){if(S.inv>0)return;S.hp--;S.inv=1.2;S.flash=.6;AU.sfx('hurt');cam.shake=4;if(S.hp<=0){S.ctrl=false;const tok=sceneTok;bark(failLine());await fade(1,.4);if(!alive(tok))return;S.d=0;S.hp=3;S.rot=0;S.rotT=0;S.obs.forEach(o=>o.hit=false);S.plates.forEach(p=>p.on=false);S.jy=0;S.vy=0;S.air=false;await fade(0,.4);S.ctrl=true}}
 S.update=function(dt){S.t+=dt;S.inv-=dt;S.flash=Math.max(0,S.flash-dt*2);
  if(S.ctrl&&!S.done){S.d+=SPD*dt;
   if(!S.air&&(hit('jump')||hit('up'))){S.vy=-235;S.air=true;AU.sfx('jump2',.7)}
   if(S.air){S.vy+=720*dt;S.jy+=S.vy*dt;if(S.jy>=0){S.jy=0;S.vy=0;S.air=false}}
   for(const o of S.obs){if(o.hit)continue;const sx=o.x-S.d;if(sx<PX+5&&sx>PX-7){const ok=o.k==='low'?h()>12:h()<9;if(!ok){o.hit=true;hurt();pop(PX,o.l==='b'?FLOOR-20:MID-40,o.k==='low'?'要跳！':'别跳！','#ffb0a0')}}}
   for(const p of S.plates){const sx=p.x-S.d;if(!p.on&&Math.abs(sx-PX)<8&&!S.air){p.on=true;AU.sfx('perfect',.6);pop(PX,MID,'同时踩下机关！','#ffd47a');S.hp=Math.min(3,S.hp+1)}}
   if(S.d>2200&&S.rotT===0){S.rotT=1;bark('……等等，镜子在转！');AU.sfx('rumble',.4)}
   if(S.rotT===1){S.rot=Math.min(Math.PI,S.rot+dt*.9);if(S.d>3500)S.rotT=2}
   if(S.rotT===2){S.rot=Math.max(0,S.rot-dt*.9);if(S.rot<=0)S.rotT=3}
   if(S.d>=LEN){S.done=true;finish()}}};
 async function finish(){const tok=sceneTok;S.ctrl=false;AU.sfx('pickup');await wait(.8);if(!alive(tok))return;
  await say(['|最后一面镜子碎开，Dream 从镜子那一边跌了出来，正好撞在你身上。','yao|……哎哟。','yao|你刚才，连我那边的路都替我看了。','me|你也一直跟着我的节奏跳。','yao|这就叫——默契？','yao|走吧。钟楼顶上，那口钟在等我们。']);
  await say(['|钟楼顶层的门上没有锁孔，只有一圈发光的相框——是你们今晚的回忆。','yao|记忆锁。按它亮起来的顺序，把回忆重新排一遍。']);if(!alive(tok))return;
  await memGame();if(!alive(tok))return;await say(['|咔哒。门开了。']);if(!alive(tok))return;await deduce();if(!alive(tok))return;
  await fade(1,.6);if(!alive(tok))return;FROM_MIRROR=true;go(Ch5);S.isCh=true}
 function block(x,lane,k){const top=lane==='b';const y0=top?FLOOR:MID-60;
  if(k==='low'){const y=top?FLOOR-12:MID-60;ctx.fillStyle=lg(x-6,0,x+6,0,['#5a6a9a','#a8c0f0','#5a6a9a']);rr(x-6,y,12,12,2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(x-5,top?y+1:y+10,10,1)}
  else{const base=top?FLOOR-40:MID-20,tip=top?base+14:base-14;ctx.fillStyle='#4a4a70';if(top)ctx.fillRect(x-.4,MID+2,.8,base-MID-2);else ctx.fillRect(x-.4,base,.8,MID-2-base);ctx.fillStyle=lg(x-7,0,x+7,0,['#7a4a8a','#d8a0f0','#7a4a8a']);ctx.beginPath();ctx.moveTo(x-7,base);ctx.lineTo(x+7,base);ctx.lineTo(x,tip);ctx.closePath();ctx.fill();glow(x,(base+tip)/2,12,'#d8a0f0',.35)}}
 S.draw=function(){ctx.fillStyle=lg(0,0,0,H,['#120c22','#241a40','#120c22']);ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(S.rot);ctx.translate(-W/2,-H/2);
  // mirror panels scrolling
  for(let i=-1;i<9;i++){const x=i*44-(S.d*.5%44);ctx.fillStyle='rgba(160,190,255,.06)';ctx.fillRect(x+4,MID-62,36,124);ctx.strokeStyle='rgba(255,220,160,.25)';ctx.lineWidth=.6;ctx.strokeRect(x+4,MID-62,36,124);ell(x+22,MID-66,2,2,'#ffd47a');glow(x+22,MID-66,8,'#ffc86a',.4)}
  // floors
  ctx.fillStyle=lg(0,FLOOR,0,H,['#3a2a52','#1a1228']);ctx.fillRect(0,FLOOR,W,H-FLOOR);ctx.fillStyle=lg(0,0,0,MID-60,['#1a1228','#3a2a52']);ctx.fillRect(0,0,W,MID-60);
  for(let i=-1;i<12;i++){const x=i*30-(S.d%30);ctx.fillStyle='rgba(255,220,160,.18)';ctx.fillRect(x,FLOOR,1,H-FLOOR);ctx.fillRect(x,0,1,MID-60)}
  ctx.fillStyle='rgba(255,230,190,.5)';ctx.fillRect(0,FLOOR,W,.8);ctx.fillRect(0,MID-60.8,W,.8);
  // mirror line
  const sh=ctx.createLinearGradient(0,MID-2,0,MID+2);sh.addColorStop(0,'rgba(200,230,255,0)');sh.addColorStop(.5,'rgba(220,240,255,.8)');sh.addColorStop(1,'rgba(200,230,255,0)');ctx.fillStyle=sh;ctx.fillRect(0,MID-2,W,4);
  for(const p of S.plates){const x=p.x-S.d;if(x<-20||x>W+20)continue;ctx.fillStyle=p.on?'#ffd47a':'#6a5a8a';rr(x-8,FLOOR-2,16,2,1);ctx.fill();rr(x-8,MID-60,16,2,1);ctx.fill();if(p.on){glow(x,FLOOR,14,'#ffd47a',.6);glow(x,MID-60,14,'#ffd47a',.6)}}
  for(const o of S.obs){const x=o.x-S.d;if(x<-20||x>W+20)continue;block(x,o.l,o.k)}
  // characters: you on the floor, Dream mirrored on the ceiling
  const blink=S.inv>0&&Math.floor(S.inv*16)%2;
  if(!blink){drawChar('me',PX,FLOOR-h(),{face:1,st:S.air?'jump':'run',t:S.t});ctx.save();ctx.translate(0,MID-60);ctx.scale(1,-1);ctx.translate(0,-(MID-60));drawChar('yao',PX,MID-60-h(),{face:1,st:S.air?'jump':'run',t:S.t+.2});ctx.restore()}
  ctx.restore();
  drawFx(0,0);
  for(let i=0;i<3;i++)heartIcon(6+i*9,6,i<S.hp,'#ffb07a');hudLab('mh','共同的心',34,4.5,'#ffd47a');
  const k=clamp(S.d/LEN,0,1);ctx.fillStyle='#2a2040';ctx.fillRect(110,8,100,2);ctx.fillStyle='#ffd47a';ctx.fillRect(110,8,100*k,2);
  if(S.flash>0){ctx.fillStyle=`rgba(255,120,120,${S.flash*.35})`;ctx.fillRect(0,0,W,H)}};
 return S;
}
