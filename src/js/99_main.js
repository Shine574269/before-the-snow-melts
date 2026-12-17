// ===== title, flow, loop =====
const CHS={1:Ch1,2:Ch2,3:Ch3,4:Ch4,5:Ch5,6:Ch6};
const CHN=['','末班车','屋顶狂奔','失控的雪橇','失散','共享心跳','在雪融化之前'];
async function nextCh(n){G.unlocked=Math.max(G.unlocked,n);G.last=n;save();const tok=sceneTok;await fade(1,.8);if(!alive(tok))return;startCh(n)}
function startCh(n){AU.init();AU.useCustom('c'+n);$('#fade').style.transition='none';$('#fade').style.opacity=1;$('#menu').hidden=true;G.last=n;save();go(CHS[n])}
window.__go=startCh;window.__dbg={get S(){return S},HB,AU,G,UI};
function Title(){const S={t:0};
 S.start=async function(){SNOW.wind=-14;SNOW.dens=.7;SNOW.fall=1;AU.play('title',2);AU.wind(.08);buildMenu();$('#menu').hidden=false;await fade(0,1.2)};
 S.update=dt=>{S.t+=dt;cam.x+=dt*5;if(S.t>1.5&&!$('#menu').hidden&&$('#mpanel').hidden){if(!$('#pick').hidden){if(hit('left')||hit('right')){PICK.sel^=1;markPick()}if(hit('act')||hit('jump'))pickGender(PICK.sel?'f':'m')}else if(G.unlocked===1&&(hit('act')||hit('jump')))showPick(true)}};
 S.draw=function(){ctx.drawImage(BG.sky,0,0);moon(236,34);layer(BG.mtn,.2,46);layer(BG.town,.5,70);
  const gy=150;fr(0,gy,W,H-gy,'#26304b');fr(0,gy,W,5,'#eef4ff');fr(0,gy+5,W,1,'#b5c6e4');for(let x=0;x<W;x+=24)fr(x+4,gy+12,14,1,'#353e62');
  drawDec({k:'canopy',w:9},150,gy);drawDec({k:'lamp'},214,gy);drawDec({k:'bench'},232,gy);drawDec({k:'clock'},290,gy);
  drawChar('me',262,gy,{face:1,st:'idle',t:S.t,wind:1})};
 return S}
function toTitle(){AU.useCustom('title');$('#fade').style.transition='none';$('#fade').style.opacity=1;go(Title)}
function buildMenu(){const cont=$('#bCont'),sel=$('#chsel');sel.innerHTML='';
 cont.hidden=!(G.last>1&&!G.done);cont.textContent='继续 · 第 '+G.last+' 章';cont.onclick=()=>startCh(G.last);
 $('#bStart').textContent=G.unlocked>1?'重新开始':'开始旅程';$('#bStart').onclick=()=>showPick(true);
 $('#pickBack').onclick=()=>showPick(false);
 $('#bMusic').onclick=()=>{buildMusic();$('#mpanel').hidden=false};$('#mClose').onclick=()=>{$('#mpanel').hidden=true};
 document.querySelectorAll('#pick .opts button').forEach(b=>{const g=b.dataset.g,c=b.querySelector('canvas'),cg=c.getContext('2d');cg.clearRect(0,0,16,20);const old=ctx;ctx=cg;drawChar('me',8,18,{face:1,st:'idle',g});ctx=old;b.onclick=()=>pickGender(g)});
 if(G.unlocked>1)for(let i=1;i<=G.unlocked;i++){const b=document.createElement('button');b.textContent=String(i).padStart(2,'0')+' '+CHN[i];b.onclick=()=>startCh(i);sel.appendChild(b)}}
function showPick(on){$('#pick').hidden=!on;document.querySelector('#menu nav').hidden=on;$('#menu h2').hidden=false;if(on){PICK.sel=G.gender==='f'?1:0;markPick()}}
const PICK={sel:0};function markPick(){document.querySelectorAll('#pick .opts button').forEach((b,i)=>b.classList.toggle('sel',i===PICK.sel))}
function pickGender(g){G.gender=g;G.mem=[];G.snowman=false;G.fails=0;G.done=false;save();showPick(false);startCh(1)}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;realT+=dt;
 try{
 UI.update(dt);
 const paused=UI.active();
 if(S&&!paused)S.update(dt*timeScale);
 tickTimers(dt);
 const dcx=cam.x-cam.px,dcy=cam.y-cam.py;cam.px=cam.x;cam.py=cam.y;updSnow(dt*(paused?1:Math.max(.3,timeScale)),Math.abs(dcx)>40?0:dcx,Math.abs(dcy)>40?0:dcy);
 updFx(dt*(paused?0:timeScale));if(cam.shake>0)cam.shake=Math.max(0,cam.shake-dt*14);
 ctx.save();if(cam.shake>0)ctx.translate(Math.round(rand(-1,1)*cam.shake),Math.round(rand(-1,1)*cam.shake));
 if(S)S.draw();drawSnow(false);drawSnow(true);ctx.restore();
 }catch(e){console.error(e)}
 IN.hit={};requestAnimationFrame(frame)}
function boot(d){load(d);buildBG();toTitle();mdbLoad().then(()=>{if(MUSIC.slot==='title'&&MUSIC.urls.title)AU.useCustom('title')});requestAnimationFrame(t=>{last=t;frame(t)})}
window.claude?.hot?.snapshot?.(()=>({G:JSON.parse(JSON.stringify(G))}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
