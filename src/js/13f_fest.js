// ===== Chapter 4: The Christmas Festival at Albert Square =====
// the brightest night of the story: snowball duel, co-op kitchen, concert, fireworks
// — then the clock tower stops and the second half begins
const ACH={goldduck:['真·镇摊之宝','不靠 Dream 作弊，自己把金色小鸭拉上了岸'],trainfast:['清车能手','列车雪球大作战四节车厢的清怪用时加起来不超过 150 秒'],scavenger:['拾荒达人','在暴雪里搜遍全部 9 家废弃小店'],snake3:['雪球蛇王','在庆典的雪球蛇摊拿到 1500 分以上'],sewer0:['一路没掉坑','下水道四小关一次都没从检查点重来'],musicbox0:['一个音都没错','在阁楼修八音盒时一次都没按错'],cracker:['英式冷笑话专家','五个拉炮猜中了至少四个冷笑话'],aries:['白羊座星图','在极光里找到了 Dream 的星座'],dreamquiz:['最懂她的人','Dream 的小测验全部答对'],p0408:['她的生日','猜中了礼物盒的密码'],spicy:['变态辣挑战','做出了隐藏菜单「变态辣拉面」'],snowking:['雪球之王','在雪球对决里赢了 Dream'],maestro:['完美同步','音乐会同步率达到 90%'],bees:['城市的蜜蜂','找齐了藏在曼彻斯特的八只蜜蜂'],detective:['真相','在证据板上拼出了九月的那一夜'],shopper:['老陈的秘密','找到了唐人街后巷的杂货铺'],kind:['好人有好报','完成了三位路人的委托'],setmanc:['曼城圣诞套装','集齐了暖手宝、小铃铛和蜜蜂毛线帽'],ss:['SS','在钟楼地下打出 SS 评价'],nocrash:['一次没翻','雪坡越野一次都没翻车'],bond100:['共享心跳','默契达到 100'],roofshard:['星星碎片','在屋顶上拿齐了五块星星碎片'],sledice:['冰上舞者','冰湖滑行五片冰面全部三星'],steamturret:['一份不落','把四节车厢里冻住的礼物全部找回'],dreamside:['那几盏灯','看完了 Dream 视角的番外'],pid:['灯串全亮','三块电路板都拿到三星'],turtle:['回到充电桩','TurtleBot 圣诞快递八关全部送到'],ik:['树顶的星星','用机械臂把星星放上圣诞树顶'],robotquiz:['可以去当助教了','实验室白板上的冷知识小测验全部答对'],duck:['小黄鸭调试法','对着小黄鸭把 bug 讲清楚了'],gradeS:['完美的一章','拿到第一个 S 评价'],ontime:['准点','在 04:36 之前赶到 Piccadilly'],warmrun:['一路都暖和','整晚体温都没掉到 30 以下']};
function addAch(id){G.ach=G.ach||[];if(G.ach.includes(id)||!ACH[id])return;G.ach.push(id);save();UI.toast('✦ 隐藏成就解锁',ACH[id][0]);{const t=$('#toast');t.classList.remove('ach');void t.offsetWidth;t.classList.add('ach');setTimeout(()=>t.classList.remove('ach'),3600)}AU.sfx('uiGlass');AU.sfx('perfect',.4)}
function ChFest(){
 const GY=150,WW=600,SPOT={snow:{x:96,n:'雪球对决'},cook:{x:214,n:'限时合作厨房'},music:{x:338,n:'广场音乐会'},lock:{x:452,n:'树下的密码礼物盒'},fire:{x:548,n:'烟花'}};
 const S={t:0,mode:'hub',ctrl:false,p:{x:40,face:1,t:0,mv:0},yx:20,yf:1,done:{},lit:0,stop:0,crowd:[]};
 for(let i=0;i<26;i++)S.crowd.push({x:rand(10,WW-10),h:rand(.8,1.1),c:pick(['#2a3050','#3a2a40','#2a3a3a','#402a2a']),ph:rand(0,6),need:i/26*3});
 const doneN=()=>['snow','cook','music'].filter(k=>S.done[k]).length;
 // ---------- hub ----------
 S.start=async function(){const tok=sceneTok;SNOW.wind=-20;SNOW.dens=.45;SNOW.fall=.7;AU.wind(.08);AU.play('meet',1);await fade(0,.8);
  await card('CHAPTER 04','圣诞庆典','Christmas at Albert Square',2.8);if(!alive(tok))return;
  await say(['|Albert Square。市政厅的钟楼下，圣诞市集还没散。','|热红酒的香味、德国香肠的烟、远处有人在唱 Last Christmas 的跑调版本。','yao|……哇。','yao|来曼城三个月了，天天泡在 lab，第一次来这儿逛圣诞市集。','me|列车呢？','yao|下一班要等午夜之后。在那之前——','yao|先玩个够再说！比赛、做饭、听音乐会，最后一起看烟花！','yao|今天谁也别提 deadline。']);
  if(!alive(tok))return;S.ctrl=true;hint('<kbd>←</kbd><kbd>→</kbd> 逛市集 · 走到摊位前按 <kbd>E</kbd> 参加',6)};
 function near(){for(const k in SPOT){if(Math.abs(S.p.x-SPOT[k].x)<16)return k}return null}
 function updHub(dt){const p=S.p;p.mv=0;if(S.ctrl){if(held('left')){p.x-=72*dt;p.face=-1;p.mv=1}if(held('right')){p.x+=72*dt;p.face=1;p.mv=1}}p.x=clamp(p.x,8,WW-8);p.t+=dt;
  const tx=p.x-p.face*16;S.yx=lerp(S.yx,tx,dt*2.2);S.yf=Math.abs(tx-S.yx)>2?Math.sign(tx-S.yx):p.face;
  cam.x=lerp(cam.x,clamp(p.x-W/2,0,WW-W),dt*5);S.lit=lerp(S.lit,doneN()/3,dt*.8);
  const k=near();if(S.ctrl){if(k){const d=S.done[k];const locked=k==='fire'&&doneN()<3;hudLab('fh',locked?'先把比赛、厨房和音乐会都玩一遍吧（'+doneN()+'/3）':(d&&k!=='fire'?'✓ ':'')+SPOT[k].n+'  ·  按 E',160,128,locked?'#c8d0e8':'#ffe7b0','center');
    if(hit('act')&&!locked&&!(k==='lock'&&S.done.lock)){S.ctrl=false;hudHide('fh');START[k]()}}else hudHide('fh')}}
 const START={snow:()=>snowDuel(),cook:()=>cooking(),music:()=>concert(),lock:()=>lockBox(),fire:()=>fireworks()};
 async function back(lines){const tok=sceneTok;if(lines)await say(lines);if(!alive(tok))return;S.mode='hub';S.ctrl=true;
  const n=doneN();if(n===1)bark('广场好像比刚才热闹了一点。');if(n===2)bark('灯越来越亮了——都是因为我们哦。');if(n===3&&!S.saidFire){S.saidFire=1;bark('都玩遍了！去广场尽头，烟花快开始了！')}}
 function drawHub(){ctx.drawImage(BG.sky,0,0,W,H);moon(270-cam.x*.03,24);
  const off=-cam.x*.35;ctx.drawImage(BG.albert,off-10,56,W*1.5,112);
  // town hall clock face
  const cx=off-10+W*.75,cy=74;ell(cx,cy,7,7,S.stop?'#8a90a8':'#f6e7b8');glow(cx,cy,16,'#ffd47a',S.stop?.05:.4);ctx.strokeStyle='#3a2a20';ctx.lineWidth=.8;const ang=S.stop?S.stopA:realT*.6;
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(ang)*5,cy+Math.sin(ang)*5);ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(ang/12-1.6)*3.5,cy+Math.sin(ang/12-1.6)*3.5);ctx.stroke();
  fogBand(118,40,.14);
  ctx.save();ctx.translate(-cam.x,0);
  // ground
  ctx.fillStyle=lg(0,GY,0,H,['#dfe8f8','#b8c6e4']);ctx.fillRect(0,GY,WW,H-GY);for(let x=0;x<WW;x+=24)fr(x,GY+8,14,1,'rgba(150,170,210,.35)');
  // string lights: more bulbs glow as the square comes alive
  for(let s=0;s<3;s++){const y0=34+s*12;ctx.strokeStyle='rgba(30,30,50,.6)';ctx.lineWidth=.4;ctx.beginPath();for(let x=0;x<=WW;x+=6){const y=y0+Math.sin(x/WW*Math.PI*4)*6+6;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
   for(let x=3;x<WW;x+=12){const y=y0+Math.sin(x/WW*Math.PI*4)*6+6,on=S.stop?0:((x*7+s*13)%100)/100<.35+S.lit*.65;const col=['#ff6a5a','#ffd47a','#7ad0ff','#9affb0'][(x/12+s)%4|0];ell(x,y+1,1,1.2,on?col:'#3a3a4a');if(on)glow(x,y+1,5,col,.35+.15*Math.sin(realT*3+x))}}
  // crowd
  for(const c of S.crowd){if(c.need>doneN()+.5||S.stop>1.5)continue;const b=Math.sin(realT*2+c.ph)*.6;ctx.fillStyle=c.c;ctx.beginPath();ctx.ellipse(c.x,GY-9*c.h+b,3.2,8*c.h,0,0,6.283);ctx.fill();ell(c.x,GY-19*c.h+b,2.4,2.4,c.c)}
  // stalls & spots
  drawStall(SPOT.snow.x-28,GY,'gift');sign(SPOT.snow.x,GY-52,'雪球对决',S.done.snow);
  drawStall(SPOT.cook.x-28,GY,'food');sign(SPOT.cook.x,GY-52,'合作厨房',S.done.cook);
  // concert stage
  {const x=SPOT.music.x;fr(x-34,GY-10,68,10,'#3a2a3a');fr(x-34,GY-10,68,1.5,'#7a5a6a');fr(x-36,GY-56,3,46,'#2a2030');fr(x+33,GY-56,3,46,'#2a2030');fr(x-36,GY-58,72,4,'#4a3050');
   for(let i=0;i<6;i++){const lx=x-30+i*12;ell(lx,GY-52,1.5,1.5,S.stop?'#444':'#fff2c0');if(!S.stop)glow(lx,GY-52,9,['#ff8ab0','#8ad0ff','#ffd47a'][i%3],.3+.2*Math.sin(realT*4+i))}sign(x,GY-66,'广场音乐会',S.done.music)}
  drawDec({k:'xmastree'},SPOT.lock.x-8,GY);
  {const x=SPOT.lock.x+14;fr(x-5,GY-8,10,8,S.done.lock?'#6a5a7a':'#c8443a');fr(x-1,GY-8,2,8,'#ffd47a');fr(x-5,GY-5,10,2,'#ffd47a');if(!S.done.lock){fr(x-2,GY-12,4,3,'#ffd47a')}}
  drawDec({k:'bench'},SPOT.fire.x-11,GY);drawDec({k:'lamp'},SPOT.fire.x+22,GY);
  drawChar('yao',S.yx,GY,{face:S.yf,st:Math.abs(S.p.x-S.p.face*16-S.yx)>3?'run':'idle',t:realT});
  drawChar('me',S.p.x,GY,{face:S.p.face,st:S.p.mv?'run':'idle',t:S.p.t});
  ctx.restore()}
 function sign(x,y,t,d){ctx.fillStyle=d?'#5a7a4a':'#5a3a2a';rr(x-20,y,40,10,2);ctx.fill();ctx.fillStyle='#ffe7b0';ctx.font='600 6px "Fredoka","Kuaile",sans-serif';ctx.textAlign='center';ctx.fillText((d?'✓ ':'')+t,x,y+7.5);ctx.textAlign='left'}
 // ---------- 1. snowball duel ----------
 const SD={};
 async function snowDuel(){const tok=sceneTok;await say(['yao|规则很简单：上下移动，按 J 扔雪球。','yao|三十秒，谁砸中对方次数多谁赢。','yao|输了的人……请赢的人喝热可可！','me|成交。']);if(!alive(tok))return;
  Object.assign(SD,{t:32,py:128,yy:128,yv:0,ycd:1.4,cd:0,balls:[],ps:0,ys:0,ytarget:128,hitP:0,hitY:0});S.mode='snow';hint('<kbd>↑</kbd><kbd>↓</kbd> 移动 · <kbd>J</kbd> 扔雪球 · <kbd>K</kbd> 蹲下躲',4)}
 function updDuel(dt){const d=SD;d.t-=dt;d.cd-=dt;d.ycd-=dt;d.hitP-=dt;d.hitY-=dt;const duck=held('dash');
  if(held('up'))d.py-=70*dt;if(held('down'))d.py+=70*dt;d.py=clamp(d.py,96,166);
  if((hit('shoot')||held('shoot'))&&d.cd<=0&&!duck){d.cd=.38;d.balls.push({x:72,y:d.py-10,vx:210,vy:-20,me:1});AU.sfx('shoot',.5)}
  // Dream: dodges toward a new lane, sometimes lobs
  if(Math.random()<dt*.9)d.ytarget=rand(98,164);const inc=d.balls.find(b=>b.me&&b.x>170&&Math.abs(b.y-(d.yy-10))<12);if(inc&&Math.random()<dt*3)d.ytarget=d.yy+(d.yy>130?-26:26);
  d.yy=lerp(d.yy,clamp(d.ytarget,96,166),dt*2.6);
  if(d.ycd<=0){d.ycd=rand(.8,1.5)*(d.t<12?.75:1);const aim=d.py-10+rand(-10,10);d.balls.push({x:248,y:d.yy-10,vx:-180,vy:(aim-(d.yy-10))*.9,me:0});AU.sfx('shoot',.4)}
  for(const b of d.balls){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=30*dt;
   if(b.me&&!b.dead&&Math.abs(b.x-252)<7&&Math.abs(b.y-(d.yy-10))<10){b.dead=1;d.ps++;d.hitY=.4;burst(b.x,b.y,10,'#fff',60);AU.sfx('hit');addKill(252,d.yy-20,60);if(Math.random()<.5)bark(pick(['喂！我还没准备好！','犯规！……好吧不犯规。','嘶——冰到脖子里了！']))}
   if(!b.me&&!b.dead&&Math.abs(b.x-68)<7&&Math.abs(b.y-(d.py-(duck?4:10)))<(duck?5:10)){b.dead=1;d.ys++;d.hitP=.4;burst(b.x,b.y,10,'#fff',60);AU.sfx('hurt',.5);cam.shake=2;if(Math.random()<.5)bark(pick(['哈！吃我一球！','不是吧，这都躲不开？','你行不行啊？']))}}
  d.balls=d.balls.filter(b=>!b.dead&&b.x>-10&&b.x<W+10&&b.y<H);hudLab('sd','你 '+d.ps+'  :  '+d.ys+' Dream   ·   '+Math.max(0,Math.ceil(d.t))+'s',160,6,'#ffe7b0','center');
  if(d.t<=0){S.mode='wait';hudHide('sd');S.done.snow=1;if(G.run)G.run.pts=(G.run.pts||0)+d.ps*40;const win=d.ps>d.ys;if(win&&d.ps>=8)addAch('snowking');
   back(win?['yao|……我输了？','yao|可以啊，有点东西。热可可我请。','me|要大杯的。','yao|得寸进尺！']:d.ps===d.ys?['yao|平手！那就……各请各的。','me|这也太工程师了。']:['yao|赢啦！热可可，大杯，谢谢。','me|……你刚才是不是偷偷换位置了？','yao|这叫「动态避障」。机器人课没学过吗？'])}}
 function drawDuel(){const d=SD;ctx.drawImage(BG.sky,0,0,W,H);moon(270,24);layer(BG.manc,0,40);fogBand(120,40,.2);
  ctx.fillStyle=lg(0,92,0,H,['#e6eefc','#b8c6e4']);ctx.fillRect(0,92,W,H-92);
  for(const x of[96,224]){for(let i=0;i<4;i++){ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.ellipse(x,104+i*18,9,6,0,0,6.283);ctx.fill();ctx.fillStyle='#c8d4ec';ctx.fillRect(x-9,104+i*18,18,2)}}
  const duck=held('dash');ctx.save();if(d.hitP>0)ctx.globalAlpha=.6;drawChar('me',68,d.py+(duck?3:0),{face:1,st:duck?'sit':'idle',t:realT});ctx.restore();
  ctx.save();if(d.hitY>0)ctx.globalAlpha=.6;drawChar('yao',252,d.yy,{face:-1,st:'idle',t:realT});ctx.restore();
  for(const b of d.balls){ell(b.x,b.y,2.4,2.4,'#fff');ell(b.x-.6,b.y-.6,1,1,'#ffffffcc')}}
 // ---------- 2. co-op kitchen ----------
 const ING={up:'面',down:'汤',left:'肉',right:'辣'},REC=[['饺子',['up','left','down']],['约克郡布丁配烤肉',['up','left','left']],['热可可',['down','down']],['百果馅饼',['up','up']],['番茄鸡蛋面',['up','down','left']]],SPICY=['变态辣拉面',['up','down','right','right','right','right']];
 const KC={};
 async function cooking(){const tok=sceneTok;await say(['yao|市集的热食摊老板说他腰闪了，问我们能不能帮忙顶一会儿。','yao|方向键放食材：↑面 ↓汤 ←肉 →辣。','yao|按 E 出餐，要和订单一模一样。我负责切菜和收钱。','me|收钱是最轻松的那个吧。','yao|收钱是最需要智商的那个。']);if(!alive(tok))return;
  Object.assign(KC,{t:70,pot:[],orders:[],next:.5,served:0,miss:0,fire:false,fired:false,spicy:false,msg:0});S.mode='cook';hint('<kbd>↑</kbd>面 <kbd>↓</kbd>汤 <kbd>←</kbd>肉 <kbd>→</kbd>辣 · <kbd>E</kbd> 出餐 · <kbd>J</kbd> 倒掉重来',6)}
 function updCook(dt){const k=KC;if(k.fire)return;k.t-=dt;k.next-=dt;
  if(k.next<=0&&k.orders.length<3){k.next=rand(4,7);let r=pick(REC);if(k.served>=3&&!k.spicy){k.spicy=true;r=SPICY;bark('隐藏菜单？！有人点了「变态辣拉面」……这人胆子真大。')}k.orders.push({r,t:r===SPICY?26:20,max:r===SPICY?26:20})}
  for(const o of k.orders){o.t-=dt;if(o.t<=0){o.gone=1;k.miss++;AU.sfx('miss',.5);bark(pick(['客人走了……','那位客人的眼神好幽怨。']))}}k.orders=k.orders.filter(o=>!o.gone);
  for(const key of['up','down','left','right'])if(hit(key)&&k.pot.length<7){k.pot.push(key);AU.sfx('blip',500+k.pot.length*90);burst(160,112,4,key==='right'?'#ff5a3a':'#ffe7b0',30)}
  if(hit('shoot')&&k.pot.length){k.pot=[];AU.sfx('crumble',.4);bark('倒掉倒掉，重新来。')}
  if(hit('act')&&k.pot.length){const i=k.orders.findIndex(o=>o.r[1].join()===k.pot.join());if(i>=0){const o=k.orders.splice(i,1)[0];k.served++;addKill(160,96,o.r===SPICY?400:120);AU.sfx('perfect',.6);
    if(o.r===SPICY){addAch('spicy');bark('这才叫辣！……水，给我水。')}else bark(pick(['出餐！好评！','Dream：这位客人说「比我妈做的还好吃」——那是客套话。','又一份！','你上辈子是不是开饭馆的？']))}
   else{k.miss++;AU.sfx('miss');bark(pick(['这是什么黑暗料理……','你在做什么？没人点这个！','先看订单！']))}k.pot=[]}
  if(!k.fired&&k.t<38){k.fired=true;k.fire=true;cam.shake=4;AU.sfx('boom',.5);bark('着火了着火了着火了！！');
   qte({mode:'tug',time:4.5,title:'锅着火了！←→ 交替狂按灭火',step:.09}).then(ok=>{k.fire=false;if(ok)bark('……呼。我们刚才是不是差点上本地新闻。');else{k.orders.length=0;bark('火是灭了……订单全跑了。没事，继续！')}})}
  hudLab('kc','出餐 '+k.served+'   ·   '+Math.max(0,Math.ceil(k.t))+'s',160,1,'#ffe7b0','center');
  if(k.t<=0){S.mode='wait';hudHide('kc');S.done.cook=1;if(G.run)G.run.pts=(G.run.pts||0)+k.served*50;
   back(k.served>=6?['yao|老板回来了，看着收银箱愣了三秒。','yao|他说要给我们发工资——我说用两碗汤抵。','me|你是不是又没让他放香菜。','yao|当然。']:['yao|嗯……老板回来看到厨房的样子，表情很复杂。','me|至少没烧起来。','yao|烧起来过。','me|……至少后来灭了。'])}}
 function drawCook(){const k=KC;ctx.fillStyle=lg(0,0,0,H,['#3a2418','#1a100c']);ctx.fillRect(0,0,W,H);glow(160,100,120,'#ff9a4a',.25);
  for(let i=0;i<8;i++){fr(i*42,44,36,14,'#4a3020');fr(i*42+2,46,32,10,'#5a3a26')}fr(0,120,W,60,'#6a4a32');fr(0,120,W,2,'#8a6a4a');
  // stove + pot
  fr(126,112,68,10,'#2a2a30');ctx.fillStyle='#5a6478';rr(138,92,44,22,4);ctx.fill();fr(136,92,48,3,'#7a869c');if(k.fire){for(let i=0;i<10;i++){const fx=140+i*4,fh=10+Math.sin(realT*20+i)*6;ctx.fillStyle=i%2?'#ffb04a':'#ff5a2a';ctx.beginPath();ctx.moveTo(fx,92);ctx.quadraticCurveTo(fx+2,92-fh,fx+4,92);ctx.fill()}glow(160,84,40,'#ff7a2a',.6)}
  else for(let i=0;i<3;i++){const y=88-((realT*16+i*7)%20);ell(148+i*10+Math.sin(realT*2+i)*2,y,2,3,'rgba(255,255,255,.35)')}
  // pot contents
  k.pot.forEach((q,i)=>{const x=110+i*16;ctx.fillStyle=q==='right'?'#c8443a':'#f6ecd2';rr(x,60,13,13,3);ctx.fill();ctx.fillStyle=q==='right'?'#fff':'#5a3a20';ctx.font='700 8px "Fredoka","Kuaile",sans-serif';ctx.textAlign='center';ctx.fillText(ING[q],x+6.5,70)});ctx.textAlign='left';
  // orders
  k.orders.forEach((o,i)=>{const x=14+i*102,y=14;ctx.fillStyle=o.r===SPICY?'#ffe0d8':'#fff6dc';rr(x,y,94,24,3);ctx.fill();fr(x,y+21,94*o.t/o.max,3,o.t/o.max<.3?'#ff6a5a':'#8ac07a');
   ctx.fillStyle='#4a3420';ctx.font='700 7px "Fredoka","Kuaile",sans-serif';ctx.fillText(o.r[0],x+4,y+9);ctx.font='600 6.5px "Fredoka","Kuaile",sans-serif';ctx.fillStyle=o.r===SPICY?'#c8443a':'#6a5a4a';ctx.fillText(o.r[1].map(q=>ING[q]).join(' + '),x+4,y+18)});
  drawChar('me',100,120,{face:1,st:'build',t:realT});drawChar('yao',224,120,{face:-1,st:'idle',t:realT})}
 // ---------- 3. concert (rhythm) ----------
 const MC={},LANE=['left','down','up','right'],LCOL=['#ff8ab0','#8ad0ff','#9affb0','#ffd47a'],BPM=100,MEL=[72,74,76,79,81,84];
 async function concert(){const tok=sceneTok;await say(['yao|乐队的键盘手没来，主唱在台下急得团团转。','yao|……我会弹一点。你呢？','me|我会按方向键。','yao|够了。你弹旋律，我来和声。','yao|跟着节拍按：←↓↑→。别想太多，听我的节奏。']);if(!alive(tok))return;
  const R=rng(1225),notes=[];for(let b=4;b<68;b++){if(b%16===15)continue;const n=R()<.82?1:0;if(n)notes.push({b,l:R()*4|0});if(b>36&&R()<.22)notes.push({b:b+.5,l:R()*4|0})}
  Object.assign(MC,{t:-1.5,notes,hit:0,perfect:0,miss:0,combo:0,best:0,beat:-1,judge:'',jt:0});S.mode='music';AU.play(null,.4);hint('<kbd>←</kbd><kbd>↓</kbd><kbd>↑</kbd><kbd>→</kbd> 在音符落到线上时按下',4)}
 function updMusic(dt){const m=MC;m.t+=dt;m.jt-=dt;const spb=60/BPM,beat=Math.floor(m.t/spb);
  if(beat>m.beat&&m.t>=0){m.beat=beat;if(AU.ok()){const t=AU.c.currentTime+.01;if(beat%2===0)INS.kick(t,.3);INS.hat(t,.03);const ch=[[48,55,64],[45,52,60],[41,48,57],[43,50,59]][(beat/4|0)%4];if(beat%4===0){INS.bass(t,mf(ch[0]),spb*3.5,.08);INS.piano(t,mf(ch[1]+12),.04,1.6);INS.piano(t,mf(ch[2]+12),.035,1.6)}}}
  for(const key of LANE)if(hit(key)){const l=LANE.indexOf(key);let best=null,bd=9;for(const n of m.notes){if(n.done||n.l!==l)continue;const d=Math.abs(n.b*spb-(m.t-(G.lat||0)));if(d<bd){bd=d;best=n}}
   if(best&&bd<.2){best.done=1;m.hit++;m.combo++;m.best=Math.max(m.best,m.combo);const pf=bd<.08;if(pf)m.perfect++;m.judge=pf?'PERFECT':'GOOD';m.jt=.4;burst(70+l*60,150,pf?10:5,LCOL[l],50);if(AU.ok())INS.piano(AU.c.currentTime+.005,mf(MEL[(best.b*3+l)%MEL.length|0]),pf?.12:.08,1.2);if(m.combo%16===0)bark(pick(['对上了！','就是这个节奏！','台下有人在跟着拍手！']))}
   else{m.combo=0;AU.sfx('miss',.3)}}
  for(const n of m.notes)if(!n.done&&m.t-n.b*spb>.2){n.done=2;m.miss++;m.combo=0;m.judge='MISS';m.jt=.4}
  const tot=m.notes.length,acc=Math.round((m.hit+m.perfect*.5)/(tot*1.5)*100);hudLab('mc','同步率 '+acc+'%   ·   连击 '+m.combo,160,6,'#ffe7b0','center');
  if(m.t>70*spb+1.5){S.mode='wait';hudHide('mc');S.done.music=1;if(G.run)G.run.pts=(G.run.pts||0)+m.hit*15+m.perfect*10;if(acc>=90)addAch('maestro');if(acc>=70)bond(4);AU.play('meet',1);
   back(acc>=70?['|最后一个和弦落下，广场上安静了半秒，然后掌声炸开。','yao|……你听到了吗？我们的节奏完全对上了。','yao|记住这个感觉。说不定以后用得上。','me|什么时候？','yao|不知道。直觉。']:['|掌声稀稀拉拉，但有个小孩一直在喊 encore。','yao|节奏还差一点点。不过——','yao|我们配合得比我想的好。'])}}
 function drawMusic(){const m=MC,spb=60/BPM;ctx.drawImage(BG.sky,0,0,W,H);layer(BG.manc,0,36);fogBand(110,40,.2);
  for(let i=0;i<8;i++){const a=-1.2+i*.34+Math.sin(realT*.8+i)*.1;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.08;ctx.fillStyle=LCOL[i%4];ctx.beginPath();ctx.moveTo(160,-10);ctx.lineTo(160+Math.cos(a+1.57)*400-30,H);ctx.lineTo(160+Math.cos(a+1.57)*400+30,H);ctx.fill();ctx.restore()}
  fr(0,120,W,60,'#2a1a2a');fr(0,120,W,2,'#6a4a6a');
  for(let l=0;l<4;l++){const x=70+l*60;ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(x-12,0,24,H);ctx.strokeStyle=LCOL[l];ctx.globalAlpha=held(LANE[l])?.9:.35;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,150,9,0,6.283);ctx.stroke();ctx.globalAlpha=1;
   ctx.fillStyle=LCOL[l];ctx.font='700 8px "Fredoka","Kuaile",sans-serif';ctx.textAlign='center';ctx.fillText(['←','↓','↑','→'][l],x,170)}
  for(const n of m.notes){if(n.done)continue;const y=150-(n.b*spb-m.t)*110;if(y<-10||y>H+10)continue;const x=70+n.l*60;glow(x,y,12,LCOL[n.l],.5);ell(x,y,6,4,LCOL[n.l]);ell(x,y-1,3,1.5,'#fff')}
  if(m.jt>0){ctx.globalAlpha=Math.min(1,m.jt*3);ctx.fillStyle=m.judge==='MISS'?'#ff8a8a':'#fff2c0';ctx.font='800 12px "Fredoka","Kuaile",sans-serif';ctx.fillText(m.judge,160,110);ctx.globalAlpha=1}ctx.textAlign='left';
  drawChar('me',22,120,{face:1,st:'idle',t:realT});drawChar('yao',298,120,{face:-1,st:'build',t:realT})}
 // ---------- hidden: 0408 gift box ----------
 let lockKey=null;
 async function lockBox(){const tok=sceneTok;await say(['|圣诞树下压着一个系着红丝带的礼物盒，挂着一把四位数的密码锁。','|标签上写着：「给猜得出密码的人」。字迹……有点眼熟。','yao|别看我。我什么都不知道。']);if(!alive(tok))return;
  S.mode='lock';S.code='';hint('用数字键输入四位密码 · <kbd>Esc</kbd> 放弃',8);
  lockKey=e=>{if(S.mode!=='lock')return;if(/^(Digit|Numpad)\d$/.test(e.code)){e.preventDefault();e.stopPropagation();S.code+=e.code.slice(-1);AU.sfx('blip',700+S.code.length*100);if(S.code.length===4)tryCode()}};addEventListener('keydown',lockKey,true)}
 async function tryCode(){const c=S.code;S.code='';if(c==='0408'){S.mode='wait';removeEventListener('keydown',lockKey,true);S.done.lock=1;hudHide('lk');AU.sfx('gate');addAch('p0408');
   back(['|咔哒。锁开了。','|盒子里是一张手写的卡片：「被你猜到了。04.08 是我的生日。——那我就勉强承认，你是很懂我的朋友了。」','yao|……那张卡我是随手放的，真的。','yao|不许笑。'])}
  else{AU.sfx('miss');cam.shake=2;S.tries=(S.tries||0)+1;bark(S.tries===1?'不对哦。':S.tries===2?'提示：我是白羊座。':'再提示：火象星座，春天出生。四月……几号呢？')}}
 function updLock(){hudLab('lk','🔒  '+(S.code+'····').slice(0,4).split('').join(' '),160,64,'#ffe7b0','center');if(hit('back')){S.mode='hub';S.ctrl=true;hudHide('lk');removeEventListener('keydown',lockKey,true);bark('想不出来就算啦。')}}
 // ---------- 4. fireworks & the clock that stops ----------
 const FW={};
 async function fireworks(){const tok=sceneTok;await say(['|你们在广场尽头的长椅上坐下。','yao|放烟花的大叔说，前十发让我们来点。','yao|等火箭飞到光圈里再按空格，炸得最大。']);if(!alive(tok))return;
  Object.assign(FW,{rk:[],sparks:[],n:0,good:0,next:.6,auto:false,word:0});S.mode='fire';AU.play('resolve',1.5);hint('火箭进入光圈时按 <kbd>空格</kbd>',5)}
 function boom(x,y,big,col,shape){const N=big?70:20;AU.sfx('boom',big?.5:.2);for(let i=0;i<N;i++){let a=i/N*6.283,v=big?rand(40,60):rand(15,30),vx=Math.cos(a)*v,vy=Math.sin(a)*v;
   if(shape==='heart'){const t=a;vx=16*Math.pow(Math.sin(t),3)*3.2;vy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*3.2}
   FW.sparks.push({x,y,vx,vy,life:rand(1.4,2.2),c:Array.isArray(col)?pick(col):col})}}
 function updFire(dt){const f=FW;f.next-=dt;
  if(!f.auto&&f.n<10&&f.next<=0){f.next=rand(1.3,1.9);f.n++;f.rk.push({x:rand(60,260),y:H,vy:-rand(95,115),col:pick([['#ff8ab0','#ffd0e0'],['#8ad0ff','#e0f4ff'],['#ffd47a','#fff2c0'],['#9affb0','#e0ffe8'],['#ff7a5a','#ffd0b0']])})}
  for(const r of f.rk){r.y+=r.vy*dt;r.vy+=18*dt;if(!f.auto&&hit('jump')&&!r.dead&&r.y<90){r.dead=1;const ok=Math.abs(r.y-52)<12;if(ok){f.good++;addKill(r.x,r.y,80)}boom(r.x,r.y,ok,r.col)}if(!r.dead&&r.vy>-5){r.dead=1;boom(r.x,r.y,false,r.col)}}
  f.rk=f.rk.filter(r=>!r.dead);for(const s of f.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=22*dt;s.vx*=.985;s.life-=dt}f.sparks=f.sparks.filter(s=>s.life>0);
  if(!f.auto&&f.n>=10&&!f.rk.length&&f.next<-1){f.auto=true;finale()}}
 async function finale(){const tok=sceneTok;S.done.fire=1;await wait(.6);if(!alive(tok))return;
  await say(['yao|最后一发是大叔自己放的。他说是今晚的压轴。']);if(!alive(tok))return;
  for(let i=0;i<5;i++){boom(rand(80,240),rand(40,70),true,['#ffd47a','#ff8ab0','#8ad0ff']);await wait(.35)}if(!alive(tok))return;
  await wait(.8);boom(160,56,true,['#ff6a7a','#ffb0c0'],'heart');await wait(2.4);if(!alive(tok))return;
  await say(['|烟花的余烬慢慢落下来，和雪混在一起。','yao|……今天是我来曼城以后，最开心的一天。','me|才过了半个晚上。','yao|那也算。','yao|要是时间能停在这一刻就好了。','me|别乱许愿。圣诞节许的愿会成真的。','yao|哈哈，那就——']);if(!alive(tok))return;
  // the clock stops
  AU.cut();AU.wind(0);SNOW.dens=.2;await wait(1.2);if(!alive(tok))return;S.stop=.01;S.stopA=realT*.6;AU.sfx('toll',.8);cam.shake=3;await wait(2);if(!alive(tok))return;
  await say(['|——咚。','|市政厅的钟敲了一下，然后停住了。','|指针停在一个不是任何整点的位置。','|广场上的灯，一串一串地暗了下去。','yao|……钟停了。','yao|你听。连风声都没有了。']);if(!alive(tok))return;
  addClue('wish');AU.sfx('rumble',.8);AU.wind(.6);SNOW.wind=-300;SNOW.dens=1.2;SNOW.fall=1.6;cam.shake=8;S.blizzard=1;await wait(1.6);if(!alive(tok))return;
  await say(['|下一秒，暴雪从城市的每一个方向压过来。','|雪里有东西在动。几十双发着冷光的眼睛。','yao|雪魇……它们是冲着钟楼来的。不——是冲着这个广场来的。','yao|刚才那些人、那些灯、那锅汤、那场音乐会……','me|我们去把时间拿回来。','yao|……嗯。Piccadilly 方向还有一列货运列车在等信号。','yao|这次，换我们守护它们了。']);if(!alive(tok))return;
  addMem('firework');await fade(1,.8,'#f4f8ff');if(!alive(tok))return;nextCh(5)}
 function drawFire(){const f=FW;ctx.fillStyle=lg(0,0,0,H,['#050a20','#1a1a40']);ctx.fillRect(0,0,W,H);layer(BG.manc,0,46);
  ctx.strokeStyle='rgba(255,240,200,.35)';ctx.lineWidth=.8;ctx.setLineDash([2,2]);ctx.beginPath();ctx.ellipse(160,52,150,10,0,0,6.283);ctx.stroke();ctx.setLineDash([]);
  for(const r of f.rk){ell(r.x,r.y,1.2,1.2,'#fff');glow(r.x,r.y,6,'#ffd47a',.6);for(let i=1;i<6;i++)ell(r.x+rand(-1,1),r.y+i*3,.6,.6,'rgba(255,200,120,'+(.6-i*.1)+')')}
  ctx.save();ctx.globalCompositeOperation='lighter';for(const s of f.sparks){ctx.globalAlpha=Math.min(1,s.life);ell(s.x,s.y,1,1,s.c);ctx.globalAlpha=Math.min(.5,s.life*.4);ctx.drawImage(glowSpr(s.c),s.x-4,s.y-4,8,8)}ctx.restore();ctx.globalAlpha=1;
  fr(0,150,W,30,'#d8e2f4');drawDec({k:'bench'},150,150);drawChar('me',156,147,{st:'sit',face:1,t:realT});drawChar('yao',166,147,{st:'sit',face:-1,t:realT});
  if(S.blizzard){ctx.fillStyle='rgba(220,232,255,.35)';ctx.fillRect(0,0,W,H);for(let i=0;i<14;i++){const x=(i*41+realT*30)%W,y=120+Math.sin(i)*20;ell(x,y,1.4,1.4,'#8af4ff');ell(x+4,y,1.4,1.4,'#8af4ff');glow(x+2,y,8,'#6ad0ff',.4)}}
  hudLab('fw',f.auto?'':'烟花 '+f.n+' / 10   ·   完美 '+f.good,160,6,'#ffe7b0','center')}
 // ---------- dispatch ----------
 S.update=function(dt){S.t+=dt;if(S.stop)S.stop+=dt;if(S.mode==='hub'||S.mode==='wait'||S.mode==='lock'){updHub(dt);if(S.mode==='lock')updLock()}else if(S.mode==='snow')updDuel(dt);else if(S.mode==="cook")updCook(dt);else if(S.mode==='music')updMusic(dt);else if(S.mode==='fire')updFire(dt)};
 S.draw=function(){if(S.mode==="snow")drawDuel();else if(S.mode==='cook')drawCook();else if(S.mode==='music')drawMusic();else if(S.mode==='fire')drawFire();else drawHub();
  if(S.mode!=='fire')hudHide('fw')};
 S.leave=()=>{if(lockKey)removeEventListener('keydown',lockKey,true)};
 return S}
