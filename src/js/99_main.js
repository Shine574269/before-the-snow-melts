// ===== title, flow, loop =====
const CHS={1:Ch1,2:Ch2,3:Ch3,4:ChFest,5:ChTrain,6:Ch4,7:ChMirror,8:Ch6};// 7 is replaced by the Phaser chapter in 99z_bridge.js
const CHN=['','末班车','屋顶狂奔','失控的雪橇','圣诞庆典','列车保卫战','失散','共享心跳','在雪融化之前'];
async function nextCh(n){const prev=G.last;G.unlocked=Math.max(G.unlocked,n);G.last=n;save();const tok=sceneTok;await fade(1,.8);if(!alive(tok))return;
 if(jrRoute(prev,n)){if(prev>=1)jrFinish(prev);else if(!G.jr)G.jr=jrNew();G.jrNext=n;save();go(CHS.journey);S.isCh=true;$('#pauseBtn').hidden=true;return}
 startCh(n)}
// chapter checkpoint: what you had when the chapter began. Restarting or continuing a chapter puts it back,
// so coins, items and choices from an abandoned attempt don't pile up (achievements and best times are kept).
const SNAPK=['coins','items','eq','food','q','cho','mem','clues','testimony','skills','skillLv','bond','harmony','duets','jr'];
function chapterCheckpoint(n){const c=G.chSnap;if(c&&c.n===n){for(const k of SNAPK){if(c.d[k]===undefined)delete G[k];else G[k]=JSON.parse(JSON.stringify(c.d[k]))}G.eqv=(G.eqv||0)+1}
 else{const d={};for(const k of SNAPK)if(G[k]!==undefined)d[k]=JSON.parse(JSON.stringify(G[k]));G.chSnap={n,d}}save()}
// volume sliders (title + pause): one setting, saved with the game
function syncVol(){const v=G.vol||{m:1,s:1};document.querySelectorAll('.volM').forEach(i=>i.value=Math.round(v.m*100));document.querySelectorAll('.volS').forEach(i=>i.value=Math.round(v.s*100));document.querySelectorAll('.volMv').forEach(e=>e.textContent=Math.round(v.m*100));document.querySelectorAll('.volSv').forEach(e=>e.textContent=Math.round(v.s*100));document.querySelectorAll('#setPanel .lang').forEach(b=>b.classList.toggle('on',(b.dataset.l==='en')===!!window.__EN))}
function openSettings(){syncVol();$('#setPanel').hidden=false;AU.sfx('page',.6)}
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#bSet')||t.closest('#pSet')||t.closest('#bLang'))openSettings();else if(t.closest('#setClose'))$('#setPanel').hidden=true;else{const b=t.closest('#setPanel .lang');if(b){const en=b.dataset.l==='en';if(en===!!window.__EN)return;try{localStorage.setItem('snowLang',en?'en':'zh')}catch(_){};save();location.reload()}}});
document.addEventListener('input',e=>{const t=e.target;if(!t.classList)return;if(t.classList.contains('volM')){AU.init();AU.setVol('m',t.value/100);syncVol()}else if(t.classList.contains('volS')){AU.init();AU.setVol('s',t.value/100);syncVol();AU.sfx&&AU.sfx('uiHover')}});setTimeout(syncVol,0);
// ===== the whole run is a two-hour game (pausing stops the clock); when it runs out we go straight to the ending =====
const RUN_LIMIT=7200;let rcT=0;
function runTimed(){return !!(G.run&&G.run.full&&!(typeof MODE!=='undefined'&&MODE))}
function runLeft(){return Math.max(0,RUN_LIMIT-((G.run&&G.run.play)||0))}
function fmtLeft(s){s=Math.ceil(s);return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function runClockUI(){{const k2=$('#keyhint2');if(k2){k2.hidden=!(S&&S.isCh&&!PAUSED);document.body.classList.toggle('inch',!!(S&&S.isCh));if(!k2.childElementCount)keySlots($('#keyhint').innerHTML)}}const el=$('#runClock');if(!el)return;const on=S&&S.isCh&&runTimed()&&G.last<9;el.hidden=!on;if(!on)return;const l=runLeft();el.textContent=(PAUSED?'已暂停 · ':'剩余 ')+fmtLeft(l);el.classList.toggle('low',l<600&&!PAUSED)}
setInterval(runClockUI,500);
function runLimit(){if(!runTimed()||G.run.timeout||G.last>=9)return;const l=runLeft();if(l>600)G.run.warn10=false;if(l<=600&&!G.run.warn10){G.run.warn10=true;UI.toast&&UI.toast('还剩 10 分钟','时间到了会直接进入结局')}
 if(l<=0){G.run.timeout=true;save();(async()=>{const tok=sceneTok;await fade(1,.8);if(!alive(tok))return;G.unlocked=9;G.last=9;save();startCh(9)})()}}
function startCh(n){chapterCheckpoint(n);jrBegin(n);AU.init();AU.useCustom('c'+n);$('#fade').style.transition='none';$('#fade').style.opacity=1;$('#menu').hidden=true;G.last=n;save();go(CHS[n]);S.isCh=true;$('#pauseBtn').hidden=false}
window.__go=startCh;window.__dbg={get S(){return S},HB,AU,G,UI};
let TITLEIMG=null;{const src=(window.K_CG||{}).title;if(src){const i=new Image();i.onload=()=>TITLEIMG=i;i.src=src}}
function Title(){const S={t:0};
 S.start=async function(){SNOW.wind=-14;SNOW.dens=.7;SNOW.fall=1;AU.play('title',2);AU.wind(.08);buildMenu();$('#menu').hidden=false;await fade(0,1.2)};
 S.update=dt=>{S.t+=dt;cam.x+=dt*5;if(S.t>1.5&&!$('#menu').hidden&&$('#mpanel').hidden&&$('#lbPanel').hidden){if(!$('#pick').hidden){if(hit('left')||hit('right')){PICK.sel^=1;markPick()}if(hit('act')||hit('jump'))pickGender(PICK.sel?'f':'m')}else if(G.unlocked===1&&(hit('act')||hit('jump')))showPick(true)}};
 S.draw=function(){if(TITLEIMG){const k=1.06+Math.sin(S.t*.05)*.02,dx=Math.sin(S.t*.07)*4;ctx.drawImage(TITLEIMG,(W-W*k)/2+dx,(H-H*k)/2,W*k,H*k);ctx.fillStyle=lg(0,0,W*.62,0,['rgba(6,10,34,.72)','rgba(6,10,34,0)']);ctx.fillRect(0,0,W*.62,H);return}ctx.drawImage(BG.sky,0,0,W,H);moon(236,34);layer(BG.mtn,.2,46);layer(BG.manc,.35,48);fogBand(115,40,.18);
  const gy=150;fr(0,gy,W,H-gy,'#26304b');fr(0,gy,W,5,'#eef4ff');fr(0,gy+5,W,1,'#b5c6e4');for(let x=0;x<W;x+=24)fr(x+4,gy+12,14,1,'#353e62');
  drawOxRoad(140,gy,200);drawDec({k:'lamp'},214,gy);drawDec({k:'bench'},232,gy);drawDec({k:'clock'},290,gy);
  drawChar('me',262,gy,{face:1,st:'idle',t:S.t,wind:1})};
 return S}
function toTitle(){$('#pauseBtn').hidden=true;AU.useCustom('title');$('#fade').style.transition='none';$('#fade').style.opacity=1;go(Title)}
$('#bCal').onclick=()=>openCal();
setTimeout(()=>keycaps(document.querySelector('header')),0);
function buildMenu(){const cont=$('#bCont');
 cont.hidden=!(G.last>1&&!G.done);cont.textContent='继续 · 第 '+G.last+' 章';cont.onclick=()=>startCh(G.last);cont.classList.toggle('main',!cont.hidden);$('#bStart').classList.toggle('main',cont.hidden);
 $('#bStart').textContent=G.unlocked>1?'重新开始':'开始旅程';
 $('#bChap').hidden=!(G.unlocked>1);$('#bChap').onclick=()=>{AU.init();openChapters()};$('#chClose').onclick=()=>{$('#chpanel').hidden=true};$('#bStart').onclick=()=>showPick(true);
 $('#pickBack').onclick=()=>showPick(false);
 $('#bModes').hidden=!G.done;$('#bModes').onclick=()=>{AU.init();openModes()};$('#modesClose').onclick=()=>{$('#modes').hidden=true};$('#bQuiz').hidden=!G.done;$('#bQuiz').onclick=async()=>{AU.init();$('#menu').hidden=true;await runQuiz(false);$('#menu').hidden=false};
 $('#bAlbum').hidden=!G.done;$('#bAlbum').onclick=()=>{AU.init();openAlbum(true)};
 $('#bBoard').onclick=showBoard;$('#bBoard').hidden=false;$('#bBoard').textContent=G.done?'排行榜':'排行榜 · 礼物';$('#lbClose').onclick=()=>{$('#lbPanel').hidden=true;if(S&&S.ended){S.ended=false;toTitle()}};
 $('#menu .en').textContent=G.done?'Some dreams are worth remembering. · \u6709\u4e9b\u68a6\uff0c\u503c\u5f97\u88ab\u8bb0\u4f4f\u3002':(window.__EN?'\u5728\u96ea\u878d\u5316\u4e4b\u524d':'Before the Snow Melts');
 $('#bMusic').onclick=()=>{buildMusic();$('#mpanel').hidden=false};$('#mClose').onclick=()=>{$('#mpanel').hidden=true};
 document.querySelectorAll('#pick .opts button').forEach(b=>{const g=b.dataset.g,c=b.querySelector('canvas'),cg=c.getContext('2d');c.width=64;c.height=96;cg.setTransform(4,0,0,4,0,0);cg.clearRect(0,0,16,24);const old=ctx;ctx=cg;drawChar('me',8,23,{face:1,st:'idle',g});ctx=old;b.onclick=()=>pickGender(g)});
 $('#bMusic').hidden=!G.done}
const CHICON={0:'hGiftB',1:'hTree',2:'hCabin',3:'hSled',4:'hGiftA',5:'hLoco',6:'hLantern',7:'hNut',8:'hFlake',9:'hSnowman'};
function openChapters(){const grid=$('#chpanel .chgrid');grid.textContent='';const ach=G.ach||[],IMG=window.K_IMG||{};
 for(let i=0;i<=9;i++){const b=document.createElement('button');b.className='chcard'+(i===G.last&&!G.done?' cur':'');const lock=i>(G.unlocked||1);b.disabled=lock;
  const im=document.createElement('img');im.alt='';if(IMG[CHICON[i]])im.src=IMG[CHICON[i]];const sm=document.createElement('small');sm.textContent=i?'第 '+i+' 章':'序章';const t=document.createElement('b');t.textContent=lock?'？？？':CHN[i];
  const d=document.createElement('span');const g=CHGOAL[i];d.textContent=lock?'还没走到这里':(g?g[0]:'');b.append(im,sm,t,d);{const bg=(G.bestGrade||{})[i];if(!lock&&bg!=null&&bg>=0){const gr=document.createElement('em');gr.className='grade g'+GRADES[bg];gr.textContent=GRADES[bg];gr.title='最好评价';b.append(gr)}}
  if(!lock&&g&&g[1].length){const n=g[1].filter(x=>ach.includes(x)).length;const pr=document.createElement('i');pr.className='pr';pr.textContent='挑战 '+n+'/'+g[1].length;b.appendChild(pr)}
  b.onclick=()=>{$('#chpanel').hidden=true;if(G.run)G.run.full=false;startCh(i)};grid.appendChild(b)}
 $('#chpanel').hidden=false}
function showPick(on){$('#pick').hidden=!on;document.querySelector('#menu nav').hidden=on;$('#menu h2').hidden=false;if(on){PICK.sel=G.gender==='f'?1:0;markPick()}}
const PICK={sel:0};function markPick(){document.querySelectorAll('#pick .opts button').forEach((b,i)=>b.classList.toggle('sel',i===PICK.sel))}
function pickGender(g){G.gender=g;runReset();G.mem=[];G.clues=[];G.snowman=false;G.fails=0;G.done=false;save();showPick(false);startCh(0)}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;realT+=dt;
 try{
 if(hit('pause')&&S&&S.isCh&&$('#lbPanel').hidden&&$('#album').hidden)setPause(!PAUSED);
 if(PAUSED){ctx.setTransform(SC,0,0,SC,0,0);IN.hit={};requestAnimationFrame(frame);return}
 UI.update(dt);tickCombo(dt);updQTE(dt);
 const paused=UI.active()||HITSTOP>0;if(HITSTOP>0)HITSTOP-=dt;
 if(S&&!paused){S.update(dt*timeScale);if(S.isCh&&G.run){G.run.play+=dt;runLimit();G.run.ch=G.run.ch||{};G.run.ch[G.last]=(G.run.ch[G.last]||0)+dt;if((realT|0)%10===0&&((realT-dt)|0)%10!==0)save()}}
 tickTimers(dt);
 const dcx=cam.x-cam.px,dcy=cam.y-cam.py;cam.px=cam.x;cam.py=cam.y;updSnow(dt*(paused?1:Math.max(.3,timeScale)),Math.abs(dcx)>40?0:dcx,Math.abs(dcy)>40?0:dcy);
 updFx(dt*(paused?0:timeScale));if(cam.shake>0)cam.shake=Math.max(0,cam.shake-dt*14);
 ctx.setTransform(SC,0,0,SC,0,0);ctx.save();if(cam.shake>0)ctx.translate(rand(-1,1)*cam.shake*.7,rand(-1,1)*cam.shake*.7);
 if(S)S.draw();drawSnow(false);drawSnow(true);ctx.restore();ctx.setTransform(SC,0,0,SC,0,0);postFX(dt);drawQTE();
 }catch(e){console.error(e)}
 IN.hit={};requestAnimationFrame(frame)}
function setPause(on){PAUSED=on;$('#pause').hidden=!on;if(on)AU.sfx('page',.6);{const t=$('#touch');if(t)t.style.visibility=on?'hidden':''}if(on){const j=$('#pJournal');j.textContent='';j.appendChild(diffHTML());j.appendChild(eqHTML());j.appendChild(choicesHTML());j.appendChild(journalHTML())}try{if(AU.c){on?AU.c.suspend():AU.c.resume()}}catch(e){}if(on)AU.ext.pause()}
$('#pResume').onclick=()=>setPause(false);$('#pRestart').onclick=()=>{setPause(false);startCh(G.last)};$('#pTitle').onclick=()=>{setPause(false);toTitle()};$('#pauseBtn').onclick=e=>{e.stopPropagation();if(S&&S.isCh)setPause(!PAUSED)};
function boot(d){load(d);buildBG();buildManc();toTitle();boardInit();mdbLoad().then(()=>{if(MUSIC.slot==='title'&&MUSIC.urls.title)AU.useCustom('title')});requestAnimationFrame(t=>{last=t;frame(t)})}
window.claude?.hot?.snapshot?.(()=>({G:JSON.parse(JSON.stringify(G))}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});

// ===== test build (test.html): jump to any chapter, skip ahead; uses its own save and never touches the shared leaderboard =====
if(window.__DEV){(()=>{G.unlocked=9;save();const P=document.createElement('div');P.id='devPanel';
 const L=[[0,'\u5e8f\u7ae0 Lab'],[1,'1 Town'],[2,'2 Rooftop'],[3,'3 Sled'],[4,'4 Festival'],[5,'5 Train'],[6,'6 Blizzard'],[7,'7 Tunnels'],[8,'8 Mirror'],['boss','Boss'],[9,'9 Dawn'],['map','Map'],['skip','\u8df3\u8fc7 Skip \u25b6'],['coin','+100 coins']];
 P.innerHTML='<b>TEST</b>';for(const [k,n] of L){const b=document.createElement('button');b.textContent=n;b.onclick=e=>{e.stopPropagation();AU.init();$('#menu').hidden=true;$('#chpanel').hidden=true;if(PAUSED)setPause(false);
  if(k==='boss')window.__phgo&&window.__phgo('Boss');else if(k==='map'){if(!G.jr)G.jr=jrNew();G.jrNext=Math.min(9,(G.last|0)+1);go(CHS.journey);S.isCh=true}else if(k==='skip')nextCh(Math.min(9,(G.last|0)+1));else if(k==='coin'){G.coins=(G.coins||0)+100;save()}else startCh(k)};P.appendChild(b)}
 const st=document.createElement('style');st.textContent='#devPanel{position:fixed;left:6px;bottom:6px;z-index:99999;display:flex;flex-wrap:wrap;gap:4px;max-width:440px;padding:6px;border-radius:10px;background:#000c;font:12px sans-serif;color:#ff8}#devPanel b{width:100%;color:#ff6;letter-spacing:.1em}#devPanel button{font:12px sans-serif;padding:4px 7px;border-radius:6px;border:1px solid #fff4;background:#234;color:#fff;cursor:pointer}#devPanel button:hover{background:#357}';
 document.head.appendChild(st);document.body.appendChild(P)})()}
