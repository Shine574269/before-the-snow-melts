// ===== title, flow, loop =====
const CHS={1:Ch1,2:Ch2,3:Ch3,4:ChFest,5:ChTrain,6:Ch4,7:ChMirror,8:Ch6};// 7 is replaced by the Phaser chapter in 99z_bridge.js
const CHN=['','末班车','屋顶狂奔','失控的雪橇','圣诞庆典','列车雪球大作战','失散','共享心跳','在雪融化之前'];
async function nextCh(n){if(REP){REP.hall?hallEnd():replayEnd(true);return}const prev=G.last;G.sub=null;G.unlocked=Math.max(G.unlocked,n);G.last=n;save();const tok=sceneTok;await fade(1,.8);if(!alive(tok))return;
 if(jrRoute(prev,n)){if(prev>=1)jrFinish(prev);else if(!G.jr)G.jr=jrNew();G.jrNext=n;save();go(CHS.journey);S.isCh=true;$('#pauseBtn').hidden=true;return}
 startCh(n)}
// chapter checkpoint: what you had when the chapter began. Restarting or continuing a chapter puts it back,
// so coins, items and choices from an abandoned attempt don't pile up (achievements and best times are kept).
const SNAPK=['coins','items','eq','food','q','cho','mem','clues','testimony','skills','skillLv','bond','harmony','duets','jr'];
function snapNow(){const d={};for(const k of SNAPK)if(G[k]!==undefined)d[k]=JSON.parse(JSON.stringify(G[k]));return d}
// going on from a save point inside the chapter puts back what you had there (sub.snap): the mementos, clues and choices of the part you won't play again stay yours
const STORYK=['mem','clues','testimony','cho'];
function chapterCheckpoint(n){const c=G.chSnap,s=G.sub&&G.sub.ch===n?G.sub:null;if(c&&c.n===n){const d=s&&s.snap||c.d;for(const k of SNAPK){if(s&&!s.snap&&STORYK.includes(k))continue;/* a save point from before snaps existed */if(d[k]===undefined)delete G[k];else G[k]=JSON.parse(JSON.stringify(d[k]))}G.eqv=(G.eqv||0)+1}
 else G.chSnap={n,d:snapNow()};save()}
// volume sliders (title + pause): one setting, saved with the game
function syncVol(){const v=G.vol||{m:1,s:1};document.querySelectorAll('.volM').forEach(i=>i.value=Math.round(v.m*100));document.querySelectorAll('.volS').forEach(i=>i.value=Math.round(v.s*100));document.querySelectorAll('.volMv').forEach(e=>e.textContent=Math.round(v.m*100));document.querySelectorAll('.volSv').forEach(e=>e.textContent=Math.round(v.s*100));document.querySelectorAll('#setPanel .lang').forEach(b=>b.classList.toggle('on',(b.dataset.l==='en')===!!window.__EN))}
function openSettings(){syncVol();$('#setPanel').hidden=false;AU.sfx('page',.6)}
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#bSet')||t.closest('#pSet')||t.closest('#bLang'))openSettings();else if(t.closest('#setClose'))$('#setPanel').hidden=true;else{const b=t.closest('#setPanel .lang');if(b){const en=b.dataset.l==='en';if(en===!!window.__EN)return;try{localStorage.setItem(window.__LANGK||'snowLang',en?'en':'zh')}catch(_){};save();location.reload()}}});
document.addEventListener('input',e=>{const t=e.target;if(!t.classList)return;if(t.classList.contains('volM')){AU.init();AU.setVol('m',t.value/100);syncVol()}else if(t.classList.contains('volS')){AU.init();AU.setVol('s',t.value/100);syncVol();AU.sfx&&AU.sfx('uiHover')}});setTimeout(syncVol,0);
// ===== the whole run is a two-hour game (pausing stops the clock); when it runs out we go straight to the ending =====
const RUN_LIMIT=7200;let rcT=0;
function runTimed(){return !!(G.run&&G.run.full&&!(typeof MODE!=='undefined'&&MODE))}
function runLeft(){return Math.max(0,RUN_LIMIT-((G.run&&G.run.play)||0))}
function fmtLeft(s){s=Math.ceil(s);return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function runClockUI(){{const k2=$('#keyhint2');if(k2){k2.hidden=!(S&&S.isCh&&!PAUSED);document.body.classList.toggle('inch',!!(S&&S.isCh));if(!k2.childElementCount)keySlots($('#keyhint').innerHTML)}}const el=$('#runClock');if(!el)return;const on=S&&S.isCh&&runTimed()&&G.last<9;el.hidden=!on;if(!on)return;el.textContent=(PAUSED?'已暂停 · ':'用时 ')+fmtLeft((G.run&&G.run.play)||0);el.classList.remove('low')}
setInterval(runClockUI,500);
function runLimit(){return; /* no time limit any more */ if(!runTimed()||G.run.timeout||G.last>=9)return;const l=runLeft();if(l>600)G.run.warn10=false;if(l<=600&&!G.run.warn10){G.run.warn10=true;UI.toast&&UI.toast('还剩 10 分钟','时间到了会直接进入结局')}
 if(l<=0){G.run.timeout=true;save();(async()=>{const tok=sceneTok;await fade(1,.8);if(!alive(tok))return;G.unlocked=9;G.last=9;save();startCh(9)})()}}
function startCh(n){UPD.fresh=false;if(updHold(n))return;chapterCheckpoint(n);cgPreload(n);jrBegin(n);AU.init();AU.useCustom('c'+n);$('#fade').style.transition='none';$('#fade').style.opacity=1;$('#menu').hidden=true;G.last=n;save();go(CHS[n]);S.isCh=true;$('#pauseBtn').hidden=false}
window.__go=startCh;window.__dbg={get S(){return S},HB,AU,G,UI};
let TITLEIMG=null;{const src=(window.K_CG||{}).title;if(src){const i=new Image();i.onload=()=>{TITLEIMG=i;if(!$('#menu').hidden)titleLive()};i.src=src}}
const titleLive=()=>livStart($('#stage'),TITLEIMG,()=>!$('#menu').hidden,$('#cv').nextSibling);
function Title(){const S={t:0};
 S.start=async function(){SNOW.wind=-14;SNOW.dens=.7;SNOW.fall=1;AU.play('title',2);AU.wind(.08);buildMenu();$('#menu').hidden=false;if(TITLEIMG)titleLive();await fade(0,1.2)};
 if(!S.pl)S.pl=setTimeout(()=>cgPreload(G.last||0),4000);
 S.update=dt=>{S.t+=dt;cam.x+=dt*5;if(S.t>1.5&&!$('#menu').hidden&&$('#mpanel').hidden&&$('#lbPanel').hidden){if(!$('#pick').hidden){if(hit('left')){PICK.sel=(PICK.sel+2)%3;markPick()}if(hit('right')){PICK.sel=(PICK.sel+1)%3;markPick()}if(hit('jump'))pickGender(['m','f','n'][PICK.sel]||'m')}else if(G.unlocked===1&&hit('jump'))showPick(true)}};
 S.draw=function(){if(TITLEIMG){const k=1.06+Math.sin(S.t*.05)*.02,dx=Math.sin(S.t*.07)*4;ctx.drawImage(TITLEIMG,(W-W*k)/2+dx,(H-H*k)/2,W*k,H*k);ctx.fillStyle=lg(0,0,W*.62,0,['rgba(6,10,34,.72)','rgba(6,10,34,0)']);ctx.fillRect(0,0,W*.62,H);return}ctx.drawImage(BG.sky,0,0,W,H);moon(236,34);layer(BG.mtn,.2,46);layer(BG.manc,.35,48);fogBand(115,40,.18);
  const gy=150;fr(0,gy,W,H-gy,'#26304b');fr(0,gy,W,5,'#eef4ff');fr(0,gy+5,W,1,'#b5c6e4');for(let x=0;x<W;x+=24)fr(x+4,gy+12,14,1,'#353e62');
  drawOxRoad(140,gy,200);drawDec({k:'lamp'},214,gy);drawDec({k:'bench'},232,gy);drawDec({k:'clock'},290,gy);
  drawChar('me',262,gy,{face:1,st:'idle',t:S.t,wind:1})};
 return S}
function toTitle(){hallDrop();if(REP)replayEnd(false);UPD.at=true;$('#pauseBtn').hidden=true;AU.useCustom('title');$('#fade').style.transition='none';$('#fade').style.opacity=1;go(Title)}
$('#bCal').onclick=()=>openCal();
setTimeout(()=>keycaps(document.querySelector('header')),0);
function buildMenu(){const cont=$('#bCont');
 const hasSave=!!(HAD_SAVE||G.savedAt||G.name);cont.hidden=!(hasSave&&!G.done);cont.textContent='继续'+(G.name?'（'+G.name+'）':'')+' · '+(G.last?`第 ${G.last} 章`:'序章');
 {const w=$('#who');if(w){const has=hasSave;w.hidden=!has;if(has){const d=new Date(G.savedAt||Date.now()),p=n=>String(n).padStart(2,'0');w.textContent='欢迎回来'+(G.name?'，'+G.name:'')+'！上次玩到：'+(G.done?'已经通关':(G.last?`第 ${G.last} 章`:'序章')+(CHN[G.last]?'《'+CHN[G.last]+'》':''))+(G.savedAt?' · '+(d.getMonth()+1)+' 月 '+d.getDate()+' 日 '+p(d.getHours())+':'+p(d.getMinutes()):'')+(G.run&&G.run.play?' · 已玩 '+Math.round(G.run.play/60)+' 分钟':'')+'（不是你？点「换个人 / 找回存档」，输入名字、专业、学校就能找回自己的）'}}}cont.onclick=()=>startCh(G.last);cont.classList.toggle('main',!cont.hidden);$('#bStart').classList.toggle('main',cont.hidden&&!G.done);$('#bHall').hidden=!G.done;
 $('#bStart').textContent=(HAD_SAVE||G.name)?'换个人 / 找回存档':'开始旅程';
 $('#bChap').hidden=!(G.unlocked>1);$('#bChap').onclick=()=>{AU.init();openChapters()};$('#chClose').onclick=()=>{$('#chpanel').hidden=true};$('#bStart').onclick=()=>showPick(true);
 $('#pickBack').onclick=()=>showPick(false);
 $('#bModes').hidden=!G.done;$('#bArcade').hidden=true; /* every arcade game is now part of the story */$('#bArcade').onclick=()=>{AU.init();$('#menu').hidden=true;go(PhaserCh('Arcade'))};$('#bHome').hidden=!G.done;$('#bHome').onclick=()=>{AU.init();$('#menu').hidden=true;go(PhaserCh('HomeMap'))};$('#bModes').onclick=()=>{AU.init();openModes()};$('#modesClose').onclick=()=>{$('#modes').hidden=true};$('#bQuiz').hidden=!G.done;$('#bQuiz').onclick=async()=>{AU.init();$('#menu').hidden=true;await runQuiz(false);$('#menu').hidden=false};
 $('#bAlbum').hidden=!G.done;$('#bAlbum').onclick=()=>{AU.init();openAlbum(true)};
 $('#bBoard').onclick=showBoard;$('#bBoard').hidden=false;$('#bBoard').textContent=G.done?'排行榜':'排行榜 · 礼物';$('#lbClose').onclick=()=>{$('#lbPanel').hidden=true;if(S&&S.ended){S.ended=false;toTitle()}};
 $('#menu .en').textContent=G.done?'Some dreams are worth remembering. · \u6709\u4e9b\u68a6\uff0c\u503c\u5f97\u88ab\u8bb0\u4f4f\u3002':(window.__EN?'\u5728\u96ea\u878d\u5316\u4e4b\u524d':'Before the Snow Melts');
 $('#bMusic').onclick=()=>{buildMusic();$('#mpanel').hidden=false};$('#mClose').onclick=()=>{$('#mpanel').hidden=true};
 document.querySelectorAll('#pick .opts button').forEach(b=>{b.onclick=()=>pickGender(b.dataset.g)});
 drawPick();
 $('#bMusic').hidden=!G.done;layMenu()}
// title page buttons share a twelve-column grid: every row is filled from edge to edge, whatever is unlocked
function layMenu(){const l=[...document.querySelectorAll('#menu nav button')].filter(b=>!b.hidden&&!b.classList.contains('main')),SP={3:[12,6,6],4:[6,6,6,6],5:[4,4,4,8,4],9:[4,4,4,4,4,4,6,3,3],10:[4,4,4,4,4,4,6,6,6,6]}[l.length]||[];
 document.querySelectorAll('#menu nav .main').forEach(b=>b.style.gridColumn='1/-1');l.forEach((b,i)=>b.style.gridColumn='span '+(SP[i]||4))}
const CHICON={0:'hGiftB',1:'hTree',2:'hCabin',3:'hSled',4:'hGiftA',5:'hLoco',6:'hLantern',7:'hNut',8:'hFlake',9:'hSnowman'};
function openChapters(){const grid=$('#chpanel .chgrid');grid.textContent='';const ach=G.ach||[],IMG=window.K_IMG||{};
 for(let i=0;i<=9;i++){const b=document.createElement('button');b.className='chcard'+(i===G.last&&!G.done?' cur':'');const lock=i>(G.unlocked||1);b.disabled=lock;
  const im=document.createElement('img');im.alt='';if(IMG[CHICON[i]])im.src=IMG[CHICON[i]];const sm=document.createElement('small');sm.textContent=i?`第 ${i} 章`:'序章';const t=document.createElement('b');t.textContent=lock?'？？？':CHN[i];
  const d=document.createElement('span');const g=CHGOAL[i];d.textContent=lock?'还没走到这里':(g?g[0]:'');b.append(im,sm,t,d);{const bg=(G.bestGrade||{})[i];if(!lock&&bg!=null&&bg>=0){const gr=document.createElement('em');gr.className='grade g'+GRADES[bg];gr.textContent=GRADES[bg];gr.title='最好评价';b.append(gr)}}
  if(!lock&&g&&g[1].length){const n=g[1].filter(x=>ach.includes(x)).length;const pr=document.createElement('i');pr.className='pr';pr.textContent='挑战 '+n+'/'+g[1].length;b.appendChild(pr)}
  b.onclick=()=>{$('#chpanel').hidden=true;if(G.run)G.run.full=false;startCh(i)};grid.appendChild(b)}
 $('#chpanel').hidden=false}
function showPick(on){{const tp=document.querySelector('#menu .tip');if(tp)tp.hidden=on}{const mo=document.querySelector('#menu .more'),bl=$('#bLang'),w=$('#who');if(mo)mo.hidden=on;if(bl)bl.hidden=on;if(w)w.hidden=on||!(G.savedAt&&G.gender)}{const n=$('#pickName');if(n&&on){n.value=G.name||'';{const sx=$('#pickSex'),ss=$('#pickSexSel');if(ss&&sx){const v=G.sex||'',std=['','男','女'].includes(v);ss.value=std?v:'其他';sx.value=std?'':v;sx.hidden=std;ss.onchange=()=>{sx.hidden=ss.value!=='其他';if(!sx.hidden)sx.focus()}}}const m=$('#pickMajor');if(m)m.value=G.major&&G.major!=='Robotics'?G.major:'';const d=$('#pickDeg');if(d){const i=['本科','硕士','博士'].indexOf(G.deg||'硕士');d.selectedIndex=i<0?1:i}}}$('#pick').hidden=!on;document.querySelector('#menu nav').hidden=on;$('#menu h2').hidden=false;if(on){PICK.sel=G.gender==='f'?1:0;markPick();pickDiff('normal')}}
// the three figures on the start screen; the player always wears blue, as in the story pictures
function drawPick(){document.querySelectorAll('#pick .opts button').forEach(b=>{const cv=b.querySelector('canvas'),cg=cv.getContext('2d');cv.width=128;cv.height=192;if(window.PEOPLE_TOWN(cg,{f:'tMeF',n:'tMeN'}[b.dataset.g]||'tMe',0,0,128,192))return;cg.setTransform(8,0,0,8,0,0);const old=ctx;ctx=cg;drawChar('me',8,23,{face:1,st:'idle',g:b.dataset.g});ctx=old})}
const PICK={sel:0,diff:'normal'};
// difficulty, offered before the first chapter; the pause menu can change it later (diffHTML)
const DIFTXT={story:'故事：动作关更宽容，敌人更慢更脆，生命更多，暴雪没那么冷。排行榜分数 ×0.8。',normal:'标准：推荐第一次玩选这个。排行榜分数 ×1。',hard:'挑战：跑得更快、落地更严，敌人更快更硬，生命更少，暴雪更冷。排行榜分数 ×1.25。'};
function pickDiff(k){PICK.diff=k;const box=$('#pickDiff');if(!box.querySelector('button'))for(const d in DIFF){const b=document.createElement('button');b.type='button';b.dataset.d=d;b.textContent=DIFF[d].n;b.onclick=()=>{pickDiff(d);b.blur()};box.appendChild(b)}
 box.querySelectorAll('button').forEach(b=>{const on=b.dataset.d===k;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});$('#pickDiffTxt').textContent=DIFTXT[k]+'\n'+'解谜和跳舞三档都一样。之后在暂停菜单里也能改，排行榜按整局最低的难度算。'}
function markPick(){document.querySelectorAll('#pick .opts button').forEach((b,i)=>b.classList.toggle('sel',i===PICK.sel))}
let PICKING=false;
// the person typed name + gender + major: if that person already has a save (on this browser or, on the GitHub build, in the cloud), offer to carry on
async function pickGender(g){if(PICKING)return;PICKING=true;try{
 const n=String(($('#pickName')||{}).value||'').trim().slice(0,20),mj=String(($('#pickMajor')||{}).value||'').trim().slice(0,60)||'Robotics',dg=(($('#pickDeg')||{}).value)||'硕士',sch=String(($('#pickSchool')||{}).value||'').trim().slice(0,60);
 let sx;{const sel=(($('#pickSexSel')||{}).value)||'',own=String(($('#pickSex')||{}).value||'').trim().slice(0,24);sx=sel==='其他'?(own||'其他'):sel}
 // the save belongs to name + major + school (gender doesn't matter); saves made before this change (name + gender + major) are still found
 const k=idKey3(n,mj,sch),old=idKey(n,sx,mj),cur=idKey3(G.name,G.major,G.school);let found=null;const newer=c=>{if(c&&(!found||(c.savedAt||0)>(found.savedAt||0)))found=c};
 const olds=[...new Set([old,...(window.__oldSchoolKeys?window.__oldSchoolKeys(sch):[]).map(x=>idKey(n,'§'+x,mj))])].filter(x=>x&&x!==k); // keys the same person's save may have had before
 if(k){{const S2=slotsGet();for(const kk of [k,...olds]){const l=S2[kk];if(l)try{newer(JSON.parse(l))}catch(e){}}}if(k===cur&&HAD_SAVE)newer(JSON.parse(JSON.stringify(G)));
  if(sheetOn()){const st=$('#pickFind');if(st){st.hidden=false;st.textContent='正在找你的存档……'}const cs=await Promise.all([k,...olds].map(idCloudGet));if(st)st.hidden=true;cs.forEach(newer)}}
 if(found&&(found.last>1||found.unlocked>1||found.done||(found.mem&&found.mem.length))){const ch=await askResume(n,found);if(ch==='resume'){const keep=JSON.parse(G0);for(const x of Object.keys(G))delete G[x];Object.assign(G,keep,found,{name:n,sex:sx,major:mj,deg:dg,gender:g,coat:'',school:sch});HAD_SAVE=true;save();showPick(false);startCh(found.done?0:(G.last||0));return}if(ch!=='new')return}
 // a different person on this browser starts from a clean slate (their own unlocks, album and achievements)
 if(k!==cur&&(G.name||HAD_SAVE)){const keep=JSON.parse(G0);for(const x of Object.keys(G))if(x!=='set'&&x!=='lang')delete G[x];Object.assign(G,keep)}
 if(n)G.name=n;G.major=mj;G.deg=dg;G.sex=sx;G.school=sch;
 G.gender=g;G.coat='';G.diff=PICK.diff;/* a resumed save keeps its own */runReset();G.mem=[];G.clues=[];G.about=[];G.snowman=false;G.fails=0;G.done=false;HAD_SAVE=true;save();showPick(false);startCh(0)}finally{PICKING=false}}
function askResume(n,f){return new Promise(res=>{const b=$('#pickResume');if(!b){res('new');return}b.hidden=false;$('#prTxt').textContent='找到「'+(n||'你')+'」的存档：'+(f.done?'已经通关':(f.last?`第 ${f.last} 章`:'序章')+(CHN[f.last]?'《'+CHN[f.last]+'》':''))+'。要接着玩吗？';const done=v=>{b.hidden=true;res(v)};$('#prGo').onclick=()=>done('resume');$('#prNew').onclick=()=>done('new');$('#prBack').onclick=()=>done('back')})}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;realT+=dt;
 try{
 if(hit('pause')&&S&&S.isCh&&$('#lbPanel').hidden&&$('#album').hidden)setPause(!PAUSED);else if(PAUSED&&hit('back'))setPause(false);
 if(PAUSED){ctx.setTransform(SC,0,0,SC,0,0);IN.hit={};requestAnimationFrame(frame);return}
 UI.update(dt);tickCombo(dt);updQTE(dt);
 const paused=UI.active()||HITSTOP>0;if(HITSTOP>0)HITSTOP-=dt;
 if(S&&!paused){S.update(dt*timeScale);if(S.isCh&&G.run&&!window.__noClock){G.run.play+=dt;runLimit();G.run.ch=G.run.ch||{};G.run.ch[G.last]=(G.run.ch[G.last]||0)+dt;if((realT|0)%10===0&&((realT-dt)|0)%10!==0)save()}}
 tickTimers(dt);
 const dcx=cam.x-cam.px,dcy=cam.y-cam.py;cam.px=cam.x;cam.py=cam.y;updSnow(dt*(paused?1:Math.max(.3,timeScale)),Math.abs(dcx)>40?0:dcx,Math.abs(dcy)>40?0:dcy);
 updFx(dt*(paused?0:timeScale));if(cam.shake>0)cam.shake=Math.max(0,cam.shake-dt*14);
 ctx.setTransform(SC,0,0,SC,0,0);ctx.save();if(cam.shake>0)ctx.translate(rand(-1,1)*cam.shake*.7,rand(-1,1)*cam.shake*.7);
 if(S)S.draw();drawSnow(false);drawSnow(true);ctx.restore();ctx.setTransform(SC,0,0,SC,0,0);postFX(dt);drawQTE();
 }catch(e){console.error(e)}
 IN.hit={};requestAnimationFrame(frame)}
// boxes and videos a game lays over the canvas carry the class ovl: hidden while paused, back with what was typed
function setPause(on){PAUSED=on;document.body.classList.toggle('paused',on);if(!on&&!COARSE){const f=[...document.querySelectorAll('input.ovl,.ovl input')].find(e=>e.offsetParent||e.offsetHeight);if(f)setTimeout(()=>f.isConnected&&f.focus(),0)}else if(on&&document.activeElement&&document.activeElement.closest('.ovl,.bt-ov'))document.activeElement.blur();if(on&&hallNow()){$('#pTitle').textContent='回游戏厅';$('#pRestart').textContent='从头再来'}$('#pause').hidden=!on;if(on){const ht=$('#pHintT');if(ht)ht.hidden=true;const hb=$('#pHint');if(hb)hb.hidden=!hintOK()}if(on)AU.sfx('page',.6);{const t=$('#touch');if(t)t.style.visibility=on?'hidden':''}if(on){const j=$('#pJournal');j.textContent='';if(hallNow())hallPause(j);else{j.appendChild(diffHTML());j.appendChild(eqHTML());j.appendChild(choicesHTML());j.appendChild(journalHTML())}}try{if(AU.c){on?AU.c.suspend():AU.c.resume()}}catch(e){}if(on)AU.ext.pause()}
$('#pResume').onclick=()=>setPause(false);$('#pRestart').onclick=()=>{setPause(false);const h=hallNow();if(h){hallPlay(h);return}if(MODE){startMode(MODE);return}G.sub=null;save();startCh(G.last)};$('#pTitle').onclick=()=>{setPause(false);if(hallNow())hallBack();else if(REP)replayEnd(true);else toTitle()};$('#pauseBtn').onclick=e=>{e.stopPropagation();if(S&&S.isCh)setPause(!PAUSED)};
function boot(d){load(d);buildBG();buildManc();toTitle();boardInit();cloudInit();mdbLoad().then(()=>{if(MUSIC.slot==='title'&&MUSIC.urls.title)AU.useCustom('title')});requestAnimationFrame(t=>{last=t;frame(t)})}
window.claude?.hot?.snapshot?.(()=>({G:JSON.parse(JSON.stringify(G))}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});

// ===== test build (test.html): jump to any chapter, skip ahead; uses its own save and never touches the shared leaderboard =====
if(window.__DEV){(()=>{G.unlocked=9;save();
 const goDump=(k='Dumpling')=>{if(k==='Sled')G.last=3;$('#menu').hidden=true;window.__phgo(k);$('#fade').style.transition='none';$('#fade').style.opacity=0};
 const goGraph=st=>{window.__graphAt=st|0;$('#menu').hidden=true;window.__phgo('Graph');$('#fade').style.transition='none';$('#fade').style.opacity=0};
 addEventListener('hashchange',()=>{if(/^#(graph|peak|dumpling|guzheng|draughts|latin|sled)$/.test(location.hash))location.reload()}); // same tab, other test link: a new hash alone does not reload the page
 if(/^#(graph|peak|dumpling|guzheng|draughts|latin|sled)$/.test(location.hash)){let n=0;const iv=setInterval(()=>{if(window.__phgo&&window.PH&&!$('#menu').hidden){clearInterval(iv);/^#(dumpling|guzheng|draughts|latin|sled)$/.test(location.hash)?goDump({'#dumpling':'Dumpling','#guzheng':'Guzheng','#draughts':'Draughts','#latin':'Latin','#sled':'Sled'}[location.hash]):goGraph(location.hash==='#peak'?1:0)}else if(++n>100)clearInterval(iv)},150)} // test.html#graph opens straight on the train-window curves, #peak on the two that meet at every summit
const P=document.createElement('div');P.id='devPanel';
 const L=[[0,'\u5e8f\u7ae0 Lab'],[1,'1 Town'],[2,'2 Rooftop'],[3,'3 Hills'],[4,'4 Festival'],[5,'5 Train'],[6,'6 Blizzard'],[7,'7 Pipes'],[8,'8 Mirror'],['boss','Tunnels'],['final','Final boss'],[9,'9 Dawn'],['graph','\u51fd\u6570\u56fe\u50cf Graph'],['dump','\u997a\u5b50 Dumplings'],['guzheng','\u53e4\u7b5d Guzheng'],['draughts','\u56fd\u9645\u8df3\u68cb Draughts'],['latin','\u62c9\u4e01 Latin'],['sled','\u96ea\u6a47\u8d5b Sled race'],['map','Map'],['skip','\u8df3\u8fc7 Skip \u25b6'],['coin','+100 coins']];
 P.innerHTML='<b>TEST</b>';for(const [k,n] of L){const b=document.createElement('button');b.textContent=n;b.onclick=e=>{e.stopPropagation();AU.init();$('#menu').hidden=true;$('#chpanel').hidden=true;if(PAUSED)setPause(false);
  if(k==='boss'){G.last=8;save();window.__phgo&&window.__phgo('Undercroft')}else if(k==='graph')goGraph();else if(k==='dump')goDump();else if(k==='guzheng')goDump('Guzheng');else if(k==='draughts')goDump('Draughts');else if(k==='latin')goDump('Latin');else if(k==='sled')goDump('Sled');else if(k==='final'){G.last=8;save();window.__phgo&&window.__phgo('Boss')}else if(k==='map'){if(!G.jr)G.jr=jrNew();G.jrNext=Math.min(9,(G.last|0)+1);go(CHS.journey);S.isCh=true}else if(k==='skip')nextCh(Math.min(9,(G.last|0)+1));else if(k==='coin'){G.coins=(G.coins||0)+100;save()}else startCh(k)};P.appendChild(b)}
 const st=document.createElement('style');st.textContent='#devPanel{position:fixed;left:6px;bottom:6px;z-index:99999;display:flex;flex-wrap:wrap;gap:4px;max-width:440px;padding:6px;border-radius:10px;background:#000c;font:12px sans-serif;color:#ff8}#devPanel.min button{display:none}#devPanel b{cursor:pointer;width:100%;color:#ff6;letter-spacing:.1em}#devPanel button{font:12px sans-serif;padding:4px 7px;border-radius:6px;border:1px solid #fff4;background:#234;color:#fff;cursor:pointer}#devPanel button:hover{background:#357}';
 document.head.appendChild(st);document.body.appendChild(P);P.firstChild.onclick=()=>P.classList.toggle('min');if(/^#(graph|peak|dumpling|guzheng|draughts|latin|sled)$/.test(location.hash))P.classList.add('min')})()}

// ===== stuck? three hints per chapter, each press shows the next (H in a chapter, or the button in the pause menu) =====
const HINTS={"Lab": ["先去左边那张有显示器的实验桌（周三实验课的桌子）按 E——三块电路板都接通了才能出门。", "修电路板：方向键选格子，J 或点击顺时针转、K 逆时针转。从角落和边上的格子开始想：它们能转的方向最少。在电路板里按 H 会直接告诉你下一块该转几下。", "三块都修好了就去右上角的门出发。TurtleBot 和白板都可以跳过；在 TurtleBot 里按 H 会直接给出那一关的三星程序。"], "Town": ["去东北边的圣诞市集，找到捞小鸭的摊位按 E。", "捞小鸭：鱼钩自己左右摆，摆到想要的鸭子那边按 J 甩出去。金色小鸭很重：按住 J 收线，线变红就松手，不然线会断。", "捞完会躲进隔壁糖果摊帮奶奶理糖果（消消乐），这一段一定要玩完。路人的委托是可选的：奶奶的猫在城南小巷，街头艺人想要热苹果汁（热饮摊），守夜人的本子在城北。"], "IceMaze": ["推一下雪橇会一直滑，直到撞上石头或冰面边缘；滑到白色软雪堆上会停住。目标是停在右上角的木码头。", "推错了按 Z 撤销一步，按 R 重来。先想好最后一步从哪个方向滑上码头，再倒着往回推。", "捡齐礼物、步数不超过「最少步数」才是三星。只想过关的话，礼物可以不捡。"], "Festival": ["先玩五个项目：雪球对决、广场音乐会、舞台手势舞（要摄像头）、碰碰车、雪球蛇——走到摊位前按 E。都玩过以后去西南边的饺子摊，吃完再去广场南边的烟花台。", "树下的密码礼物盒是可选的：提示「不是今天」，想想 Dream 的生日——她是白羊座。可以直接点数字，💡 按钮会一条条给提示。"], "TrainDef": ["按 J 或空格在脚下放雪球炸弹，2 秒后往上下左右炸开。放完马上拐进旁边的格子——十字线上的东西都会被炸到，包括你。", "雪魇全部冻碎以后，右边中间的门会打开。被冰块堵住了就按 E，Dream 会融掉你身边一圈冰块。发光的冰块里有礼物，捡到能回一颗心。", "快的雪魇会追你：把炸弹放在路口，自己先躲开，等它走进十字线。一共 4 节车厢，最后一节的首领要炸三次。"], "Survival": ["跟着亮着的路灯走，右上角的小罗盘指着钟楼。冷了就进有火桶的避风处。", "路边的废弃小店：站在门口按住 E 搜，能找到灯油、药和材料。被围住时按 J 冰封；按 K 烧灯油回体温；按 F 关灯省油（但影子会靠近）。", "红眼睛的高个子打不过：关灯绕开它。体温快没了就先去避风处，别硬走。"], "Mirror": ["你和镜子里的 Dream 会一起移动。利用墙挡住其中一个人，就能把两个人的位置错开。", "走错了按 Z 撤销一步，按 R 整层重来。在这一章按 H，会在屏幕下方直接显示从你现在的位置该怎么走。", "冰火那层：先用冰把水冻成路，再用火烧冰墙。回声那层：按 E 录下动作再回溯，让「过去的你」去踩第三块机关。最后一层最短也要 35 步，要错开好几回。"], "Undercroft": ["清掉房间里所有敌人，门才会打开。跟着带 ★ 的门一直走就到守卫房。", "J 砍（敌人身上变蓝 = 冻住），这时按 E 让 Dream 烧，「融化」伤害最高。危险的攻击按 K 躲开。", "血少的时候按 4，把 Dream 的战术切成「救援」，她会盯着你的血量。"]};

function hintScene(){try{const s=window.__ph.scene.getScenes(true).find(x=>HINTS[x.scene.key]);return s?s.scene.key:null}catch(e){return null}}
function nextHint(){const sc=hintScene0();if(!sc)return null;
 G.hintN=(G.hintN||0)+1;save();const pen=window.__GUEST||hallNow()?'':(window.__EN?' (hint used: this chapter\'s grade and your score drop a little)':'（用了提示：本章评价和总分会扣一点）');
 {const t=typeof sc.hintNow==='function'?sc.hintNow():null;if(t)return (window.__EN?'Hint: ':'\u63d0\u793a\uff1a')+t+pen}
 const k=sc.scene.key;if(!HINTS[k]){G.hintN--;save();return null}G.hintLv=G.hintLv||{};const L=HINTS[k],i=Math.min(G.hintLv[k]||0,L.length-1);G.hintLv[k]=((G.hintLv[k]||0)+1)%L.length;save();return '提示 '+(i+1)+' / '+L.length+(window.__EN?': ':'：')+L[i]+pen}
addEventListener('keydown',e=>{if(e.code!=='KeyH'||!S||!S.isCh||PAUSED)return;const t=nextHint();if(t){hint(t,14);AU.sfx('page',.5)}});
document.addEventListener('click',e=>{if(!e.target||!e.target.closest||!e.target.closest('#pHint'))return;const t=nextHint();$('#pHintT').textContent=t||'这里没有提示。';$('#pHintT').hidden=false;if(window.__typeset)window.__typeset($('#pHintT'))});
// F8: a small frame-rate readout in the corner (to check how smoothly the game runs on this computer)
{let fpsOn=false,fpsEl=null,fn=0,ft=0;const tick=t=>{if(!fpsOn)return;fn++;if(!ft)ft=t;if(t-ft>=500){const f=Math.round(fn*1000/(t-ft));fn=0;ft=t;const ph=window.__ph&&window.__ph.loop?Math.round(window.__ph.loop.actualFps):null;fpsEl.textContent=f+' FPS'+(ph?' · 游戏 '+ph:'');fpsEl.style.color=f>=50?'#9affb0':f>=30?'#ffd47a':'#ff8a7a'}requestAnimationFrame(tick)};
 addEventListener('keydown',e=>{if(e.code!=='F8')return;fpsOn=!fpsOn;if(!fpsEl){fpsEl=document.createElement('div');fpsEl.style.cssText='position:fixed;left:8px;top:8px;z-index:9999;font:600 13px/1 system-ui;background:#000a;padding:6px 9px;border-radius:8px;pointer-events:none';document.body.appendChild(fpsEl)}fpsEl.hidden=!fpsOn;if(fpsOn){fpsEl.textContent='… FPS';fn=0;ft=0;requestAnimationFrame(tick)}})}

// fullscreen toggle in the header (the stage fits the window, so browser zoom can't enlarge it; fullscreen can)
(()=>{const b=document.getElementById('bFull');if(!b)return;const lab=()=>{b.textContent=document.fullscreenElement?'⛶ 退出全屏':'⛶ 全屏'};
 b.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen({navigationUI:'hide'});/* Esc belongs to the game (leave a mini-game); hold it, or use this button, to leave full screen */if(navigator.keyboard&&navigator.keyboard.lock)await navigator.keyboard.lock(['Escape'])}}catch(e){}b.blur();lab()});
 document.addEventListener('fullscreenchange',()=>{lab();try{window.dispatchEvent(new Event('resize'))}catch(e){}});if(!document.documentElement.requestFullscreen)b.hidden=true})();
