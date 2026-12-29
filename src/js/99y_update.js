// ===== a new version came out: everyone moves to it, without losing their place =====
// build.sh puts window.__VER (a fingerprint of the built page) and window.__NEWS (src/whatsnew.json) at the very top of index.html,
// so an open page only has to read the first few KB of the live index.html to know whether it is out of date.
//  - while playing: a small notice first; at the next save point (UPD.at, set by BT.sub.set, startCh and toTitle) a window with one button, "update now"
//  - opening the game again: if the browser handed us an older copy, fetch the new one straight away
//  - if the live page still turns out to be old (cache, deployment not finished), let them play on and try again later: never a reload loop
// A copy without the marker at its address (a local file, an embed) stays silent. itch.io serves its own upload, so it only ever compares with itself.
const UPD_EVERY=120000,UPD_RETRY=600000,UPDK='btsm-upd'+KS,SEENK='btsm-news'+KS;
const updURL=()=>location.href.split('#')[0];
const updGuard=()=>{try{return JSON.parse(sessionStorage.getItem(UPDK)||'null')}catch(e){return null}};
const updSetGuard=v=>{try{sessionStorage.setItem(UPDK,JSON.stringify({v,at:Date.now()}))}catch(e){}};
const updParse=t=>{const m=/window\.__VER="([0-9a-f]+)"/.exec(t);if(!m)return null;let news=[];try{news=JSON.parse((/window\.__NEWS=(.*?)\/\*END\*\//.exec(t)||[])[1]||'[]')}catch(e){}return{v:m[1],news}};
// read the top of the live page, then hang up
async function updPeek(){const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),15000);try{
 const h=await fetch(updURL(),{method:'HEAD',cache:'no-store',signal:ctl.signal});if(!h.ok)return null;const tag=h.headers.get('etag');if(tag&&tag===UPD.tag)return UPD.seen||null;
 const r=await fetch(updURL(),{cache:'no-store',signal:ctl.signal});if(!r.ok||!r.body)return null;const rd=r.body.getReader(),td=new TextDecoder();let t='';
 while(t.length<262144){const{done,value}=await rd.read();if(value)t+=td.decode(value,{stream:true});if(done||t.includes('/*END*/'))break}
 const p=updParse(t);UPD.tag=tag;UPD.seen=p;return p}catch(e){return null}finally{clearTimeout(to);ctl.abort()}}
async function updCheck(){if(!window.__VER||UPD.busy||UPD.on||document.visibilityState==='hidden')return;UPD.last=Date.now();UPD.busy=true;const p=await updPeek();UPD.busy=false;
 if(!p){return}if(p.v===window.__VER){UPD.v=null;updPill(false);updPauseBtn();return}
 const g=updGuard();if(g&&g.v===p.v&&Date.now()-g.at<UPD_RETRY)return; // just tried this one and it was not there yet
 const first=UPD.v!==p.v;UPD.v=p.v;UPD.news=p.news;updPauseBtn();
 if(!first)return;UPD.at=!(S&&S.isCh);if(!UPD.at&&!window.__GUEST)updPill(true)} // a save point passed before the news came does not count: wait for the next one
function updStart(){if(!window.__VER||!/^https?:/.test(location.protocol))return;updCheck();setInterval(()=>{if(Date.now()-(UPD.last||0)>=UPD_EVERY)updCheck()},15000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-(UPD.last||0)>20000)updCheck()});
 setInterval(updTick,400)}
// at a save point: wait for the conversation on screen to end, then show the window
function updTick(){if(!UPD.v||!UPD.at||UPD.on||REP||window.__GUEST&&S&&S.isCh)return;
 if(S&&S.isCh){if(MODE||UI.active()||PAUSED||!$('#cg').hidden||!$('#card').hidden)return;updWin();return}
 if($('#menu').hidden&&!window.__GUEST||!$('#pick').hidden)return;if(document.querySelector('#stage .pe:not([hidden]):not(#menu):not(#guest)'))return;
 if(UPD.fresh)updRun(updWinEl(true));else updWin()} // nothing started yet: no need to ask
const updEl=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const updBtn=(c,x,f)=>{const b=updEl('button',c,x);b.type='button';b.onclick=e=>{e.stopPropagation();AU.init();f(b)};return b};
function updPill(on){const o=$('#updPill');if(o)o.remove();clearTimeout(UPD.pt);if(!on)return;const p=updEl('div','',REP?'游戏有新版本了，回玩结束后会更新':'游戏有新版本了，到下一个存档点会更新');p.id='updPill';p.setAttribute('role','status');document.body.appendChild(p);UPD.pt=setTimeout(()=>p.remove(),12000)}
function updPauseBtn(){let b=$('#pUpd');if(!UPD.v||REP||MODE){if(b)b.remove();return}if(!b){b=updBtn('btn','有新版本 · 现在更新',()=>updWin(null,true));b.id='pUpd';$('#pause .pbtns').appendChild(b)}}
const newsKey=n=>n.date+'|'+n.zh;
function newsList(L){const u=updEl('ul','news');for(const n of L.slice(0,6)){const li=updEl('li'),s=updEl('span','',window.__EN?n.en:n.zh);if(n.ch!=null)li.append(updEl('b','',n.ch?`第 ${n.ch} 章`:'序章'));li.append(s);
  if(n.ch!=null&&L.replay&&canReplay(n.ch))li.append(updBtn('btn','去看看',()=>{newsClose();replayCh(n.ch)}));u.append(li)}return u}
function modalOpen(id){const w=updEl('div');w.id=id;w.className='updW';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');const b=updEl('div','box');w.append(b);document.body.appendChild(w);return b}
// keys must not reach the game behind these windows
addEventListener('keydown',e=>{if(!document.querySelector('.updW'))return;e.stopImmediatePropagation();if(!['Enter','Space','Tab'].includes(e.code)){e.preventDefault();return}if(e.code!=='Tab'&&!(document.activeElement&&document.activeElement.closest('.updW'))){e.preventDefault();const b=document.querySelector('.updW .main');b&&b.click()}},true);
function updWinEl(){UPD.on=true;updPill(false);return modalOpen('updWin')}
// then: what to go on with if the new version cannot be had right now
function updWin(then,ask){if(UPD.on)return;const mine=(window.__NEWS||[]).map(newsKey),L=(UPD.news||[]).filter(n=>!mine.includes(newsKey(n))),inCh=S&&S.isCh&&!then;const b=updWinEl();UPD.then=then||null;UPD.held=false;
 if(inCh&&!PAUSED){setPause(true);UPD.held=true}
 b.append(updEl('h3','','游戏更新了'));if(L.length)b.append(newsList(L));
 b.append(updEl('p','',ask?'更新后从最近的存档点继续。正在玩的这一小关要重新打，其他进度都在。':(inCh||then)?'刚好到了存档点，更新后从这里继续，进度不会丢。':'更新只要一会儿，存档不会丢。'));
 const r=updEl('div','row'),go=updBtn('btn main','立即更新',()=>updRun(b));r.append(go);if(ask)r.append(updBtn('btn','打完这一关再说',()=>updClose()));b.append(r);go.focus({preventScroll:true})}
function updClose(){const w=$('#updWin');if(w)w.remove();UPD.on=false;const f=UPD.then;UPD.then=null;if(UPD.held){UPD.held=false;setPause(false)}if(f)f()}
// fetch the whole new page first (this also replaces the browser's stored copy), check it really is the new one, and only then reload
async function updRun(b){const v=UPD.v;b.textContent='';b.append(updEl('h3','','正在更新'));const p=updEl('p','','正在下载新版本……');b.append(p);let ok=false;
 const ctl=new AbortController();let to=0;const alive2=()=>{clearTimeout(to);to=setTimeout(()=>ctl.abort(),25000)};
 try{alive2();const r=await fetch(updURL(),{cache:'reload',signal:ctl.signal});if(r.ok&&r.body){const rd=r.body.getReader(),td=new TextDecoder();let head='',n=0,shown=0;for(;;){const{done,value}=await rd.read();if(done)break;alive2();n+=value.length;if(head.length<262144)head+=td.decode(value,{stream:true});if(n-shown>4e5){shown=n;p.textContent=`正在下载新版本…… ${(n/1048576).toFixed(1)} MB`}}
  const q=updParse(head);ok=!!q&&q.v!==window.__VER}}catch(e){}clearTimeout(to);
 updSetGuard(v);
 if(ok){if(S&&S.isCh&&!MODE&&!REP)save();location.reload();return}
 UPD.v=null;UPD.at=false;UPD.tag=null;updPauseBtn();if(UPD.fresh){updClose();return}
 b.textContent='';b.append(updEl('h3','','新版本还没准备好'),updEl('p','','先接着玩吧，过一会儿会再试一次。进度都在。'));const r=updEl('div','row'),g=updBtn('btn main','继续玩',()=>updClose());r.append(g);b.append(r);g.focus({preventScroll:true})}
// called by startCh: true = hold this chapter, the update comes first
function updHold(n){if(!UPD.v||REP||MODE||window.__GUEST||UPD.on)return false;G.last=n;G.jrNext=null;save();updWin(()=>startCh(n));return true}

// ===== "what's new", once per player and version; a brand-new player never sees it =====
function newsInit(){if(window.__GUEST)return;const L=window.__NEWS||[];let seen=null;try{seen=JSON.parse(localStorage.getItem(SEENK)||'null')}catch(e){}
 const mark=()=>{try{localStorage.setItem(SEENK,JSON.stringify(L.map(newsKey)))}catch(e){}};
 if(!HAD_SAVE){mark();return}const nw=L.filter(n=>!(seen||[]).includes(newsKey(n)));if(!nw.length)return;nw.replay=true;
 let k=0;const iv=setInterval(()=>{if(++k>600||S&&S.isCh){clearInterval(iv);return}if(UPD.on||UPD.busy||UPD.v||$('#menu').hidden||!$('#pick').hidden||document.querySelector('#stage .pe:not([hidden]):not(#menu)'))return;clearInterval(iv);mark();
  const b=modalOpen('newsWin');b.append(updEl('h3','','这次更新了什么'),newsList(nw));
  b.append(updEl('p','',nw.some(n=>n.ch!=null&&canReplay(n.ch))?'「去看看」是回玩那一章：原来的进度、用时和成绩都不变，随时可以回来。':'你的进度都还在。'));const r=updEl('div','row');
  if(!G.done&&G.savedAt){const g=updBtn('btn main','继续'+' · '+(G.last?`第 ${G.last} 章`:'序章'),()=>{newsClose();startCh(G.last)});r.append(g,updBtn('btn','知道了',()=>newsClose()))}else r.append(updBtn('btn main','知道了',()=>newsClose()));b.append(r);r.firstChild.focus({preventScroll:true})},200)}
function newsClose(){const w=$('#newsWin');if(w)w.remove()}

// ===== replay a finished chapter without touching the real game =====
// The real save is put aside as it was and nothing is written while REP is set (see save() in 00_core.js), so closing the page mid-replay is safe too.
// Only mementos found on the way are kept: a chapter that gained one after you passed it would otherwise leave a hole in the album.
function canReplay(n){return !REP&&n>=0&&n<=9&&(G.done||n<G.last)}
function replayCh(n){if(!canReplay(n))return;save();REP={ch:n,keep:JSON.stringify(G)};G.sub=null;G.chSnap=null;G.jrNext=null;UPD.at=false;updPauseBtn();$('#pTitle').textContent=G.done?'结束回玩':'结束回玩，回到原来的进度';$('#menu').hidden=true;startCh(n);setTimeout(()=>{if(REP)UI.toast('回玩 · '+CHN[n],'不影响原来的进度，暂停菜单里可以随时结束')},1200)}
// puts the real game back; back=true also goes on from where it was
function replayEnd(back){if(!REP)return;const vol=G.vol,keep=JSON.parse(REP.keep);if(REP.hall)hallCarry(keep);const mem2=G.mem||[];REP=null;for(const k of Object.keys(G))delete G[k];Object.assign(G,keep);if(vol)G.vol=vol;for(const m of mem2)if(!G.mem.includes(m))G.mem.push(m);
 $('#pTitle').textContent='回到标题';save();updPauseBtn();if(!back)return;$('#endtx').hidden=true;if(G.done)toTitle();else startCh(G.last)}
updStart();newsInit();
