// ===== Chapter 4: Into the Silence =====
const [DK,dk]=mkC(W,H,SC);
const HOLE=(()=>{const[c,g]=mkC(128,128);const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return c})();
function Ch4(){
 const l=mkLevel(170,12);l.dirt='#141c2e';
 const gr=(a,b,top)=>l.fill(a,top,b,11,'#');
 gr(0,20,9);gr(24,34,8);gr(35,41,9);gr(47,60,9);gr(65,80,8);gr(81,86,9);gr(93,110,9);gr(114,130,9);gr(136,150,8);gr(154,169,9);
 l.fill(38,6,41,6,'P');l.fill(43,7,45,7,'P');l.fill(52,7,54,8,'S');l.fill(62,8,63,8,'P');l.fill(100,7,104,8,'S');l.fill(88,7,89,7,'P');l.fill(131,7,132,7,'P');l.fill(133,5,134,5,'P');
 const R=rng(9);for(let x=0;x<170;x+=2+R()*3|0)l.dec.push({k:'tree',x,y:12,h:70+R()*60|0});
 [[2,9],[30,8],[57,9],[78,8],[97,9],[118,9],[146,8]].forEach(([x,y])=>l.dec.push({k:'lantern',x,y,cp:true,on:x===2}));
 l.fill(72,4,72,7,'G');l.fill(72,0,72,3,'W');l.dec.push({k:'lever',x:67,y:8,on:false});const lever=l.dec[l.dec.length-1];
 l.dec.push({k:'chili',x:102,y:7},{k:'glove',x:84,y:9});const glove=l.dec[l.dec.length-1];
 const items=[{k:'note',x:48,y:9,t:['|路边的树枝上夹着一张纸条，字迹被冻得有点抖。','|「这边好黑。我把灯一盏一盏点着，你应该看得到吧。」']},
  {k:'note',x:108,y:9,t:['|又一张纸条。','|「其实我有点怕黑。……不许笑。」','|「要是现在在宿舍，我应该正窝在被子里看无畏契约的比赛直播。」']},
  {k:'food',x:124,y:9,t:['|树洞里放着半根香肠，用纸巾包得好好的，居然还是温的。','|纸巾上写着：「吃完再走。」','me|……真的还剩一半。'],heal:1},
  {k:'note',x:70,y:8,t:['|路灯杆上贴着一张便签。','|「刚才路过唐人街，牌楼上的灯还亮着。听说春节的时候整条街都是舞龙。春节那会儿我们还在曼城，到时候一起去看吧。」']},
  {k:'note',x:96,y:9,clue:'lastyear',t:['|一张旧一点的纸条，像是在口袋里放了很久。','|「九月刚到曼城那晚，时差倒不过来，宿舍里一个人都不认识。」','|「凌晨的时候我走到市政厅底下，对着钟楼说了一句话。……那天钟好像也停了一下。还是我记错了？」']},
  {k:'note',x:129,y:9,t:['|最后一张纸条。','|「要是你不来，也没关系的。」','|下面有一行被划掉、又写得更大的字：','|「……骗你的。快点来。」']}];
 items.forEach(it=>l.dec.push(Object.assign({item:1},it)));
 const en=[[15,'w',7],[28,'w',6],[33,'w',5],[50,'w',6],[56,'s',4],[70,'w',6],[75,'s',3],[96,'w',6],[102,'w',5],[108,'s',4],[120,'w',6],[125,'w',5],[128,'s',3],[140,'w',6],[145,'s',4]].map(([x,k,y])=>({x0:x*TS,y0:y*TS,x:x*TS,y:y*TS,k,hp:k==='s'?2:3,t:R()*6,act:false,dead:false,cd:2,hurt:0}));
 const bolts=[],shots=[];
 const S=Plat({lvl:l,start:{x:3*TS,y:9*TS-13},can:{dbl:true,dash:true},comp:false,failBark:false,
  bg(S,ox,oy){ctx.fillStyle='#050913';ctx.fillRect(0,0,W,H);layer(BG.mtn,.05,30,.35);layer(BG.pinesN,.25,52,.7)},
  onCp(S,d){if(!d.on){d.on=true}S.p.hp=S.p.max;AU.note('bell',76,.06);burst(d.x*TS+8,d.y*TS-23,14,'#ffd47a',40,{g:-10})},
  onChili:S=>bark('……Dream 留的辣椒。好辣。不过，暖和多了。','me'),
  onRespawn(S){S.fuel=100;S.stalk={st:'idle',t:9};en.forEach(e=>{if(e.tmp)e.dead=true});en.forEach(e=>{if(!e.dead){e.x=e.x0;e.y=e.y0;e.act=false}});shots.length=0;bark('……',null,1.5)},
  pre(S,dt){const p=S.p;fuelStalk(S,dt);
   interact(S,[{x:67,label:'拉下拉杆',fn:pullLever,off:S.gateT>0}]);if(S.gateT>0){S.gateT-=dt;if(S.gateT<=0){l.gateOpen=false;l.gateY=0;AU.sfx('gate');if(p.x+p.w>72*TS&&p.x<73*TS){p.x=71*TS-p.w;p.vx=-60}}}if(l.gateOpen&&l.gateY<16)l.gateY+=dt*30;
   for(const it of l.dec)if(it.item&&!it.taken&&S.control&&Math.abs(p.x-it.x*TS)<14&&Math.abs(p.y-(it.y*TS-13))<20)pickItem(S,it);
   S.pianoT=(S.pianoT||3)-dt;if(S.pianoT<0){S.pianoT=rand(3.5,7);AU.note('piano',pick([57,60,64,62,55,52,69]),.06)}
   if(S.control&&hit('shoot')&&p.shootCd<=0){p.shootCd=S.rage>0?.1:.24;bolts.push({x:p.x+4+p.face*6,y:p.y+6,vx:p.face*(S.rage>0?300:240),life:.6,big:S.rage>0});AU.sfx('shoot')}
   if(!glove.taken&&Math.abs(p.x-glove.x*TS)<14&&Math.abs(p.y-(glove.y*TS-13))<20)pickGlove(S)},
  ents(S,dt){const p=S.p;
   for(const b of bolts){b.x+=b.vx*dt;b.life-=dt;if(Math.random()<.7)fx(b.x,b.y,{c:'#ffd47a',life:.2});if(isSolid(l,Math.floor(b.x/TS),Math.floor(b.y/TS)))b.life=0;
    for(const e of en)if(!e.dead&&e.act&&Math.abs(e.x-b.x)<9&&Math.abs(e.y-b.y)<10&&b.life>0){b.life=0;e.hp--;e.hurt=.15;e.x+=Math.sign(b.vx)*6;AU.sfx('hit');burst(b.x,b.y,6,'#ffe7a8',40);
     if(e.hp<=0){e.dead=true;AU.sfx('kill');addKill(e.x-cam.x,e.y-cam.y,e.k==='s'?150:100);burst(e.x,e.y,22,['#dfe9ff','#9fb8e8','#fff'],70,{g:-20})}}}
   for(let i=bolts.length-1;i>=0;i--)if(bolts[i].life<=0)bolts.splice(i,1);
   for(const e of en){if(e.dead)continue;e.t+=dt;e.hurt-=dt;if(!e.act&&Math.abs(e.x-p.x)<210)e.act=true;if(!e.act)continue;
    if(e.k==='w'){const dx=p.x+4-e.x,dy=p.y+5-e.y,L=Math.hypot(dx,dy)||1;e.x+=dx/L*36*dt;e.y+=dy/L*30*dt+Math.sin(e.t*3)*10*dt}
    else{e.y=e.y0+Math.sin(e.t*2)*6;e.cd-=dt;if(e.cd<=0&&Math.abs(e.x-p.x)<200){e.cd=2.4;const dx=p.x+4-e.x,dy=p.y+6-e.y,L=Math.hypot(dx,dy)||1;shots.push({x:e.x,y:e.y,vx:dx/L*75,vy:dy/L*75,life:4})}}
    if(Math.abs(e.x-(p.x+4))<8&&Math.abs(e.y-(p.y+7))<10)hurt(S,e.x)}
   for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(Math.abs(s.x-(p.x+4))<5&&Math.abs(s.y-(p.y+7))<7){s.life=0;hurt(S,s.x)}}
   for(let i=shots.length-1;i>=0;i--)if(shots[i].life<=0)shots.splice(i,1)},
  drawEnts(S,ox,oy){
   if(S.yao)drawChar('yao',S.yao.x-ox,S.yao.y-oy,{face:S.yao.face,st:'idle',t:S.t});
   for(const it of l.dec)if(it.item&&!it.taken){const x=it.x*TS+8-ox,y=it.y*TS-4-oy+Math.sin(realT*2+it.x)*1;if(it.k==='note'){fr(x-4,y-5,8,6,'#f2ecd8');fr(x-3,y-3,6,1,'#8a7a60');glow(x,y-2,10,'#fff3c4',.4)}else{fr(x-5,y-3,10,4,'#b8683a');fr(x-5,y-3,10,1,'#d8925a');fr(x-6,y,12,2,'#f2ecd8');glow(x,y-1,10,'#ffb04a',.4)}}
   for(const e of en){if(e.dead||!e.act&&Math.abs(e.x-S.p.x)>260)continue;const x=e.x-ox,y=e.y-oy+Math.sin(e.t*4)*1.5;
    ctx.globalAlpha=.85;ctx.fillStyle=e.hurt>0?'#fff':e.k==='s'?'#b9c8ee':'#d9e4fb';ctx.beginPath();ctx.moveTo(x-6,y+8);ctx.quadraticCurveTo(x-7,y-8,x,y-8);ctx.quadraticCurveTo(x+7,y-8,x+6,y+8);for(let i=0;i<4;i++)ctx.lineTo(x+6-i*3-1.5,y+5+((i+Math.floor(e.t*6))%2)*3);ctx.fill();ctx.globalAlpha=1;
    fr(x-3,y-3,2,2,e.k==='s'?'#ff6b6b':'#3a6cff');fr(x+1,y-3,2,2,e.k==='s'?'#ff6b6b':'#3a6cff');glow(x,y,14,e.k==='s'?'#ff8a8a':'#8fb0ff',.35)}
   for(const s of shots){fr(s.x-2,s.y-2,4,4,'#cfe0ff');fr(s.x-1,s.y-1,2,2,'#fff')}
   for(const b of bolts){ell(b.x,b.y,b.big?3:2,b.big?1.6:1.1,b.big?'#ffb06a':'#fff3c4');glow(b.x,b.y,b.big?16:10,b.big?'#ff7a3a':'#ffc86a',.65)}},
  fg(S,ox,oy){const p=S.p;dk.globalCompositeOperation='source-over';dk.fillStyle='rgba(2,5,12,.94)';dk.fillRect(0,0,W,H);dk.globalCompositeOperation='destination-out';
   const hole=(x,y,r)=>dk.drawImage(HOLE,x-r,y-r,r*2,r*2);
   hole(p.x+4-ox,p.y+6-oy,(20+30*S.fuel/100)+Math.sin(S.t*3)*2);
   for(const it of l.dec)if(it.item&&!it.taken)hole(it.x*TS+8-ox,it.y*TS-6-oy,14);
   for(const d of l.dec)if(d.k==='lantern'){const x=d.x*TS+8-ox;if(x>-90&&x<W+90)hole(x,d.y*TS-22-oy,d.on?78:20)}
   if(!glove.taken)hole(glove.x*TS+8-ox,glove.y*TS-4-oy,18);
   for(const b of bolts)hole(b.x-ox,b.y-oy,22);
   for(const e of en)if(!e.dead&&e.act)hole(e.x-ox,e.y-oy,10);
   if(S.yao)hole(S.yao.x-ox,S.yao.y-8-oy,70);
   dk.globalCompositeOperation='source-over';ctx.drawImage(DK,0,0,W,H);
   const st=S.stalk;if(st.st!=='idle'){const a=st.st==='warn'?clamp(1-st.t/1.6,0,1):1,ex=W/2+Math.sin(S.t*.7)*30;glow(ex-14,24,26,'#cfe0ff',.5*a);glow(ex+14,24,26,'#cfe0ff',.5*a);fr(ex-18,22,9,3,'#e8f2ff');fr(ex+10,22,9,3,'#e8f2ff');
    if(st.st==='look'){const bx=st.bx;ctx.fillStyle='rgba(200,220,255,.13)';ctx.beginPath();ctx.moveTo(ex-10,26);ctx.lineTo(bx-34,H);ctx.lineTo(bx+34,H);ctx.lineTo(ex+10,26);ctx.fill()}}
   for(let i=0;i<p.max;i++)heartIcon(6+i*9,6,i<p.hp);fr(6,15,44,3,'#1a2030');fr(6,15,44*S.fuel/100,3,S.fuel<25?'#ff8a5a':'#ffd47a');hudLab('fuel','提灯',53,12.5,'#ffd47a')}
 });
 function hurt(S,from){const p=S.p;if(p.inv>0||S.dead||S.saved)return;if(S.ambush&&p.hp<=2){p.hp=1;p.inv=2;rescue(S);return}p.hp--;p.inv=1.3;p.vx=(p.x+4<from?-1:1)*150;p.vy=-170;AU.sfx('hurt');cam.shake=3;burst(p.x+4,p.y+6,10,'#ff9a8a',50);if(p.hp<=0)S.die('hp')}
 async function pickGlove(S){glove.taken=true;S.control=false;S.p.vx=0;AU.sfx('pickup');
  await say(['|雪地里有一只手套。暖红色的，手背上绣着一个小小的白羊座图案。','|和你手上戴着的那只，正好是一对。','me|……这是Dream的。','|手套里夹着一张被雪打湿的纸条。','|「如果你看到这个——我往钟楼那边去了。路上的灯是我点的。跟着灯走。」','me|……笨蛋。自己一个人往前跑。']);
  addMem('glove');S.control=true;bark('跟着灯走。','me')}
 S.trig=[{x:10,fn:()=>bark('……Dream？','me')},{x:40,fn:()=>bark('这些灯……是有人点的。','me')},{x:120,fn:()=>bark('越来越冷了。','me')},{x:76,fn:()=>bark('以前，是她帮我拉的。','me')},{x:138,fn:()=>bark('快到了……前面就是钟楼。','me')},{x:148,fn:ambush}];
 function fuelStalk(S,dt){const p=S.p;let near=false;for(const d of l.dec)if(d.k==='lantern'&&d.on&&Math.abs(d.x*TS+8-p.x)<70)near=true;
  if(S.saved)S.fuel=100;else if(near)S.fuel=Math.min(100,S.fuel+40*dt);else if(S.control)S.fuel=Math.max(0,S.fuel-2.6*dt);
  if(S.fuel<25&&!S.fuelHint){S.fuelHint=1;hint('提灯快灭了——回到亮着的路灯旁补充',4)}
  const st=S.stalk;if(!S.control||S.ambush||S.saved||p.x<26*TS)return;st.t-=dt;
  if(st.st==='idle'&&st.t<=0){st.st='warn';st.t=1.6;AU.sfx('rumble',.35);if(!S.eyeHint){S.eyeHint=1;bark('……有什么东西，在黑暗里看着这边。','me');hint('它看过来之前，躲进路灯的光里',4)}}
  else if(st.st==='warn'&&st.t<=0){st.st='look';st.t=2.4;st.bx=-40;st.hit=false}
  else if(st.st==='look'){st.bx+=dt*170;if(!st.hit&&Math.abs(st.bx-(p.x+4-cam.x))<30&&!near){st.hit=true;cam.shake=5;AU.sfx('hurt',.6);pop(p.x+4-cam.x,p.y-cam.y-10,'被发现了！','#cfe0ff');S.fuel=Math.max(0,S.fuel-30);
    for(const sx of [-90,90])en.push({x0:p.x+sx,y0:p.y-20,x:p.x+sx,y:p.y-20,k:'w',hp:2,t:0,act:true,dead:false,cd:2,hurt:0,tmp:1})}
   if(st.t<=0){st.st='idle';st.t=rand(6,9)}}}
 async function pullLever(S){lever.on=!lever.on;AU.sfx('gate');l.gateOpen=true;l.gateY=0;S.gateT=3.2;cam.shake=2;if(!S.leverHint){S.leverHint=1;hint('拉杆撑不了几秒——冲过去！',3)}}
 async function pickItem(S,it){it.taken=true;S.control=false;S.p.vx=0;AU.sfx('pickup',.6);await say(it.t);if(it.clue)addClue(it.clue);if(it.heal){S.p.hp=S.p.max;S.fuel=100}S.control=true}
 async function ambush(S){S.ambush=true;AU.sfx('rumble',.6);cam.shake=6;S.fuel=Math.min(S.fuel,35);bark('……被包围了。','me');const p=S.p;
  for(let i=0;i<7;i++){const a=i/7*6.283;en.push({x0:p.x,y0:p.y,x:p.x+Math.cos(a)*110,y:p.y-10+Math.sin(a)*60,k:i%3?'w':'s',hp:3,t:i,act:true,dead:false,cd:1.5+i*.3,hurt:0,tmp:1})}
  const tok=sceneTok;await wait(6);if(alive(tok)&&!S.saved)rescue(S)}
 async function rescue(S){if(S.saved)return;S.saved=true;const p=S.p;S.control=false;p.vx=0;shots.length=0;
  S.yao={x:p.x+34,y:p.y+13,face:-1};AU.play('resolve',.15);AU.sfx('joint');cam.shake=8;burst(S.yao.x,S.yao.y-8,40,['#ffd47a','#fff','#ffe7b0'],120,{g:0});
  for(const e of en)if(!e.dead&&e.act){e.dead=true;burst(e.x,e.y,16,['#dfe9ff','#fff'],70,{g:-20})}
  for(const d of l.dec)if(d.k==='lantern')d.on=true;
  await wait(1);
  bond(4);await say(['yao|怎么又把自己搞成这样？','yao|在钟楼下面等你半天，看你那盏灯一直不动，就跑回来了。还说我是笨蛋。','me|手套。你借我的那只，还有你丢的那只。','yao|……你一路捡过来的？留着吧，到站再还。','yao|我就知道你会跟着灯走。比任何定位算法都准。']);
  AU.sfx('toll');cam.shake=6;await wait(1.4);AU.sfx('rumble');cam.shake=10;
  await say(['|钟楼底下传来齿轮碾碎冰块的声音，整座城市跟着晃了一下。','yao|钟楼的大门被冰封死了。……不过市政厅地下有维多利亚时代留下的检修隧道，一直通到钟楼底部。','yao|我提灯，你开路。','me|一起？','yao|一起。']);
  nextCh(7)}
 S.fuel=100;S.stalk={st:'idle',t:9};
 S.start=async function(){SNOW.wind=-8;SNOW.dens=.35;SNOW.fall=.7;AU.play(null,1.5);AU.wind(.22);S.control=false;
  $('#fade').style.background='#f4f8ff';await fade(1,.01,'#f4f8ff');await fade(0,2,'#f4f8ff');await card('CHAPTER 06','失散','Into the Silence',3);
  await say(['|……','|醒来的时候，身边只剩下风声。','me|Dream？','|没有回答。桥断了，整座城市停了电，对岸一片漆黑。','|只有前面被大雪埋住的公园里，亮着一盏微弱的灯。']);
  S.control=true;hint('<kbd>J</kbd> 射出灯火 · 提灯会慢慢变暗，靠近亮着的路灯可以补充',7)};
 return S;
}
