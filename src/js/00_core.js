// static HTML text in English: swap text nodes / labels using the dictionary embedded at build time
(()=>{const D=window.__I18N_SHELL;if(!window.__EN||!D)return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);for(const n of ns){const t=n.nodeValue.trim();if(t&&D[t])n.nodeValue=n.nodeValue.replace(t,D[t])}for(const e of document.querySelectorAll('[aria-label],[title],[placeholder],[data-tip]'))for(const a of ['aria-label','title','placeholder','data-tip']){const v=e.getAttribute(a);if(v&&D[v])e.setAttribute(a,D[v])}document.title=window.__EN?'Before the Snow Melts':document.title;for(const e of document.querySelectorAll('header h1 small, .en'))if(e.textContent.trim()==='Before the Snow Melts')e.textContent='\u5728\u96ea\u878d\u5316\u4e4b\u524d'})();
// ===== core =====
const W=320,H=180,TS=16;
const $=s=>document.querySelector(s);
const SC=(()=>{const d=window.devicePixelRatio||1,sw=Math.min(1280,Math.max(screen.width||1280,screen.height||720)),hi=(navigator.hardwareConcurrency||4)>=6;return Math.max(3,Math.min(hi?8:6,Math.ceil(sw*d/W)))})();
const cv=$('#cv');let ctx=cv.getContext('2d');cv.width=W*SC;cv.height=H*SC;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function hash(x,y){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return((h^(h>>>16))>>>0)/4294967296}
const fr=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};

// ---- input ----
let TOUCH=false;
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyK:'dash',KeyJ:'shoot',KeyE:'act',KeyP:'pause',Escape:'back',Tab:'skip',Digit1:'n1',Digit2:'n2',Digit3:'n3',Numpad1:'n1',Numpad2:'n2',Numpad3:'n3'};
const IN={held:{},hit:{},any:false};
const held=a=>!!IN.held[a],hit=a=>!!IN.hit[a];
function press(a){if(!IN.held[a])IN.hit[a]=true;IN.held[a]=true;IN.any=true;AU.init()}
function release(a){IN.held[a]=false}
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;const a=KEYMAP[e.code];if(!a)return;if(e.target&&e.target.tagName==='BUTTON'&&(a==='jump'||a==='act')){if(S&&S.isPh)e.target.blur();else e.preventDefault()}/* a page button left with the focus must not eat the key: Phaser ignores keys that were default-prevented */if(a==='skip')e.preventDefault();/* or Tab moves the focus onto a page button */if(['jump','left','right','up','down','skip'].includes(a)&&!(S&&S.isPh))e.preventDefault();TOUCH=false;if(e.repeat)return;press(a)});
addEventListener('keyup',e=>{const a=KEYMAP[e.code];if(a)release(a)});
addEventListener('blur',()=>{IN.held={}});
// Some scenes (the arcade games, the maps, the wishing tree) only listen to the keyboard. For those, touchKeys() makes the
// on-screen buttons and the joystick send real key events; everywhere else they set held/hit as before.
const COARSE=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
let TK=null;const TDOWN={},TKC={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',esc:'Escape'};
const KCODE={Space:32,Escape:27,Enter:13,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40};
function keyEv(type,code){const kc=KCODE[code]||(/^Key/.test(code)?code.charCodeAt(3):/^Digit/.test(code)?code.charCodeAt(5):0),e=new KeyboardEvent(type,{code,key:code==='Space'?' ':code.replace(/^Key|^Digit/,'').replace(/^([A-Z])$/,m=>m.toLowerCase()),bubbles:true,cancelable:true});
 for(const k of['keyCode','which'])if(e[k]!==kc)Object.defineProperty(e,k,{get:()=>kc});document.body.dispatchEvent(e)}
// a very quick tap can start and end between two frames, and the game would never see it: every touch is held for at least two frames
const TAT={},soon=(a,f)=>{const n=TAT[a]=(TAT[a]||0)+1,t0=performance.now();let k=0;const w=()=>{if(TAT[a]!==n)return;if(++k>2&&performance.now()-t0>30)f();else requestAnimationFrame(w)};requestAnimationFrame(w)};
function tdown(a){TAT[a]=(TAT[a]||0)+1;if(TDOWN[a])tupNow(a);const code=a==='esc'?'Escape':TK&&(TK[a]?TK[a][1]:TKC[a]);if(code){AU.init();TDOWN[a]=code;keyEv('keydown',code);if(!TK)TOUCH=true}else press(a)}
function tup(a){soon(a,()=>tupNow(a))}
function tupNow(a){if(TDOWN[a]){keyEv('keyup',TDOWN[a]);delete TDOWN[a]}else release(a)}
document.querySelectorAll('#touch button').forEach(b=>{const a=b.dataset.a;
 const on=e=>{e.preventDefault();b.classList.add('on');tdown(a)},off=e=>{e.preventDefault();b.classList.remove('on');tup(a)};
 b.addEventListener('pointerdown',e=>{TOUCH=true;try{b.setPointerCapture(e.pointerId)}catch(_){}on(e)});b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
$('#stage').addEventListener('pointerdown',()=>AU.init());
// floating joystick (landscape phones): touch anywhere in the left zone, drag to move; maps onto the same held/hit actions as the keys
{const zone=$('#joyzone'),joy=$('#joy'),knob=joy&&joy.querySelector('i');let id=null,ox=0,oy=0,t0=0,far=0,dirs={left:0,right:0,up:0,down:0};
 const set=(a,v)=>{if(dirs[a]===v)return;dirs[a]=v;v?tdown(a):tup(a)};
 const move=(x,y)=>{let dx=x-ox,dy=y-oy;const d=Math.hypot(dx,dy),R=52;if(d>R){dx*=R/d;dy*=R/d}knob.style.transform=`translate(${dx}px,${dy}px)`;far=Math.max(far,d);const nx=dx/R,ny=dy/R;
  if(TK&&TK.four){const h=Math.abs(nx)>Math.abs(ny);set('left',h&&nx<-.4);set('right',h&&nx>.4);set('up',!h&&ny<-.4);set('down',!h&&ny>.4);return} // one direction at a time
  set('left',nx<-.35);set('right',nx>.35);set('up',ny<-.55);set('down',ny>.55)};
 // a quick tap in the joystick zone was meant for whatever is under it: pass it on to the game
 const under=(x,y)=>{const el=document.elementsFromPoint(x,y).find(n=>!n.closest('#touch'));if(!el)return;if(el.tagName!=='CANVAS'){el.click();return}const ev=(t,b)=>el.dispatchEvent(new MouseEvent(t,{clientX:x,clientY:y,button:0,buttons:b,bubbles:true,cancelable:true,view:window}));ev('mousemove',0);ev('mousedown',1);setTimeout(()=>{ev('mouseup',0);el.click()},60)};
 const end=()=>{id=null;joy.classList.remove('live');joy.style.left=joy.style.bottom='';joy.style.top='';joy.style.transform='';knob.style.transform='';for(const a in dirs)set(a,0)};
 if(zone){zone.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();TOUCH=true;AU.init();id=e.pointerId;zone.setPointerCapture(id);const r=zone.getBoundingClientRect();ox=e.clientX;oy=e.clientY;t0=performance.now();far=0;joy.style.left=(ox-r.left)+'px';joy.style.top=(oy-r.top)+'px';joy.style.bottom='auto';joy.style.transform='none';joy.classList.add('live');move(ox,oy)});
  zone.addEventListener('pointermove',e=>{if(e.pointerId===id)move(e.clientX,e.clientY)});for(const ev of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(ev,e=>{if(e.pointerId===id){const tap=ev==='pointerup'&&far<10&&performance.now()-t0<280;end();if(tap)under(e.clientX,e.clientY)}})}
 // dim and disable the controls while a menu, panel or dialogue is up, so taps reach the UI underneath
 setInterval(()=>{const ui=!$('#menu').hidden||!!document.querySelector('#stage .pe:not([hidden]):not(#pauseBtn)');document.body.classList.toggle('ui',ui);if(ui&&id!==null)end()},150)}
// portrait phones: ask to rotate; try fullscreen + landscape lock where the browser allows it
{const rot=$('#rot');const fs=async()=>{try{const el=document.documentElement;if(!document.fullscreenElement&&el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'})}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}};
 if(rot&&window.__WX)rot.querySelector('p').textContent=/iPhone|iPad/.test(navigator.userAgent)?'左手拖动走路，右手按按钮。苹果手机的微信可能转不过来，那就点右上角的三个点，用浏览器打开。':'左手拖动走路，右手按按钮。屏幕不跟着转的话，先在微信的「设置」-「通用」里打开横屏模式。';
 if(rot){$('#rotFs').onclick=async()=>{AU.init();await fs();setTimeout(()=>{if(matchMedia('(orientation:portrait)').matches)rot.querySelector('p').textContent='这个浏览器不能自动横屏，请打开手机的自动旋转后把手机横过来'},600)};$('#rotNo').onclick=()=>{rot.classList.add('no')}}
 addEventListener('orientationchange',()=>{if(COARSE&&document.fullscreenElement==null&&screen.orientation&&screen.orientation.type.startsWith('landscape'))fs()});
 if(COARSE){ // phones: go full screen on the first tap on a menu button, keep the screen on, and unlock sound on touch end (iOS)
  if(rot&&!document.documentElement.requestFullscreen)$('#rotFs').hidden=true;
  const first=e=>{if(!e.target.closest||!e.target.closest('#menu button'))return;removeEventListener('click',first,true);if(!document.fullscreenElement)fs()};addEventListener('click',first,true);
  addEventListener('touchend',()=>AU.init(),{passive:true});
  let wl=null;const awake=async()=>{try{if(navigator.wakeLock&&document.visibilityState==='visible'&&(!wl||wl.released))wl=await navigator.wakeLock.request('screen')}catch(e){}};addEventListener('click',awake);document.addEventListener('visibilitychange',awake)}}


// ---- save ----
const G={run:{play:0,perf:0,joints:0,full:false},gender:'m',unlocked:1,mem:[],fails:0,snowman:false,last:1};
const G0=JSON.stringify(G); // a fresh player's state, used when a different person starts on this browser
let HAD_SAVE=false;
const KS=window.__GUEST?'-guest':window.__DEV?'-dev':'',LOCAL=!!KS; // test build and guest edition: own save, nothing goes to or comes from the shared sheet
const SAVEK='btsm1'+KS;
// REP: a finished chapter is being replayed, the real save stays as it was; UPD: a newer version is out (both in 99y_update.js)
let HALLM=null; // a game of the hall that runs as one of the modes of 18_modes.js (99zh_hall.js)
let REP=null;const UPD={v:null,at:false,on:false,fresh:true};
function save(){if(REP)return;G.savedAt=Date.now();try{localStorage.setItem(SAVEK,JSON.stringify(G))}catch(e){}cloudSave();slotPut()}
// ---- saves belong to a person (name + gender + major), not to a browser ----
// each person gets a slot here, and on the GitHub build a copy in the shared sheet keyed by a hash of name + major + school,
// so typing the same three on any computer or browser picks the game up again. Name, major, school and gender are taken out of the uploaded save.
const SLOTK='btsm-slots'+KS;
function schKey(s){try{return window.__schoolKey?window.__schoolKey(s):String(s||'').trim().toLowerCase()}catch(e){return String(s||'').trim().toLowerCase()}}
function idKey3(n,m,sc){return idKey(n,'§'+schKey(sc),m)}
function idKey(n,s,m){n=String(n||'').trim().toLowerCase();if(!n)return'';const t=n+'|'+String(s||'').trim().toLowerCase()+'|'+String(m||'').trim().toLowerCase().replace(/\s+/g,' ');let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)^c}return'k'+(a>>>0).toString(36)+(b>>>0).toString(36)}
function slotsGet(){try{return JSON.parse(localStorage.getItem(SLOTK)||'{}')||{}}catch(e){return{}}}
function slotPut(){const k=idKey3(G.name,G.major,G.school);if(!k)return;try{const s=slotsGet();s[k]=JSON.stringify(G);localStorage.setItem(SLOTK,JSON.stringify(s))}catch(e){}idCloudPush(k)}
function sheetOn(){try{return !LOCAL&&!(window.claude&&window.claude.use)&&!!SHEET_URL}catch(e){return false}}
let idCloudT=0,idCloudQ=0;
function idCloudPush(k){if(!sheetOn())return;const go=()=>{if(REP){idCloudQ=setTimeout(go,15000);return}idCloudT=Date.now();idCloudQ=0;const g=Object.assign({},G);delete g.name;delete g.sex;delete g.major;delete g.deg;delete g.school;try{fetch(SHEET_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a:'save',key:k,ch:G.last||0,g:JSON.stringify(g)})}).catch(()=>{})}catch(e){}};const wait=15000-(Date.now()-idCloudT);if(wait<=0)go();else if(!idCloudQ)idCloudQ=setTimeout(go,wait)}
async function idCloudGet(k){if(!sheetOn())return null;try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);const r=await fetch(SHEET_URL+'?a=load&key='+encodeURIComponent(k),{redirect:'follow',signal:ctl.signal});clearTimeout(t);const j=await r.json();if(j&&j.ok&&j.g){const g=JSON.parse(j.g);if(!g.savedAt)g.savedAt=+j.at||0;return g}}catch(e){}return null}
// on the embedded version, also keep a private copy of the save under this viewer's account, so it survives a cleared browser or another device
let CLOUD=null,cloudT=0;function cloudSave(){if(!CLOUD||Date.now()-cloudT<15000)return;cloudT=Date.now();try{CLOUD.db.doc('data/users/'+CLOUD.uid+'/save').set({g:JSON.stringify(G),at:G.savedAt}).catch(()=>{})}catch(e){}}
async function cloudInit(){if(!window.claude||!window.claude.use)return;try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const uid=await user.id();CLOUD={db,uid};const s=await db.doc('data/users/'+uid+'/save').get();if(s&&s.exists){const d=s.data();if(d&&d.at>(G.savedAt||0)){Object.assign(G,JSON.parse(d.g));try{localStorage.setItem(SAVEK,JSON.stringify(G))}catch(e){}typeof buildMenu==='function'&&buildMenu()}}}catch(e){}}
function load(d){try{const s=d&&d.G?d.G:JSON.parse(localStorage.getItem(SAVEK)||'null');if(s){Object.assign(G,s);HAD_SAVE=true}}catch(e){}}

// ---- timers & scene ----
let timers=[],S=null,sceneTok=0,timeScale=1,realT=0;
const wait=s=>new Promise(r=>timers.push({t:s,r,tok:sceneTok}));
function tickTimers(dt){if(!timers.length)return;for(const t of timers)t.t-=dt;const d=timers.filter(t=>t.t<=0);timers=timers.filter(t=>t.t>0);d.forEach(t=>{if(t.tok===sceneTok)t.r()})}
// per-scene touch labels: each chapter names what the on-screen buttons do there (null hides one); go() resets them
const TLDEF={};document.querySelectorAll('#touch [data-a]').forEach(b=>TLDEF[b.dataset.a]=b.innerHTML);
let TLAST=null;
// touchKeys({jump:['确定','Space'],…,joy:false,four:true,esc:'退出'}): buttons send these keys, the rest are hidden; touchKeys(null) puts the chapter's own buttons back
function touchKeys(m){for(const a in TDOWN)tupNow(a);if(!m){touchLabels(TLAST);return}const L=TLAST,o={esc:m.esc===undefined?'退出':m.esc,joy:m.joy,keys:1};document.querySelectorAll('#touch .acts [data-a]').forEach(b=>{const a=b.dataset.a;o[a]=m[a]?m[a][0]:null});touchLabels(o);TLAST=L;TK=m}
function touchLabels(m){for(const a in TDOWN)tupNow(a);TK=null;TLAST=m;const eb=$('#tEsc');if(eb){eb.hidden=!(m&&m.esc);if(m&&m.esc)eb.textContent='✕ '+m.esc}document.body.classList.toggle('nojoy',!!(m&&m.joy===false));document.querySelectorAll('#touch .acts [data-a]').forEach(b=>{const a=b.dataset.a,v=m?m[a]:undefined;if(v===null){b.style.display='none';return}b.style.display='';b.classList.remove('lng');if(v===undefined){b.innerHTML=TLDEF[a];return}const big=b.classList.contains('c');b.innerHTML='';b.append(v);b.classList.toggle('lng',big&&String(v).replace(/[\x20-\x7e]{2}/g,'x').length>3);if(big&&!m.keys){const s=document.createElement('small');s.textContent=(TLDEF[a].match(/<small>(.*?)<\/small>/)||[])[1]||'';b.append(s)}})}
// the key legend in the header can be rewritten by a chapter (its own controls); go() puts the default back
// in-chapter legend (top right): one slot per action; pressing a key lights up the action it does, so keys and skills line up
function keyTokens(t){t=t.replace(/<[^>]+>/g,'').trim();const out=[];for(const p of t.split(/[\/\s·,，]+/)){if(!p)continue;if(/^[↑↓←→]+$/.test(p))out.push(...p);else if(/^[A-Z0-9]-[A-Z0-9]$/.test(p)){for(let c=p.charCodeAt(0);c<=p.charCodeAt(2);c++)out.push(String.fromCharCode(c))}else out.push(p.toUpperCase())}return out}
// the stuck hint (H) only exists where it can say exactly what to do next: the puzzle chapters
const HINT_ON=['Lab','Mirror','Archive','TrainDef','IceMaze'];
// the chapter scene that is running now: one with its own live hint (hintNow), or one with written hints in HINTS (99_main)
// hints only where you can actually get stuck (puzzles, finding the way); none in action games or inside a mini-game that has no hint of its own
const HINT_NONE=['Arcade','Rooftop','HillSled','Sewer','Boss','Dawn','Journey','Sled','Invite','Graph','Dumpling','Guzheng','Draughts','Latin','WishTree','HomeMap','Undercroft0'];
function hintScene0(){try{const on=x=>x.sys.settings.status>=2&&x.sys.settings.status<=6;const S=window.__ph.scene.scenes;if(S.some(x=>x.sys.settings.status===5&&HINT_NONE.includes(x.scene.key)))return null;const sc0=S.find(x=>HINT_ON.includes(x.scene.key)&&on(x)&&typeof x.hintNow==='function')||S.find(x=>on(x)&&typeof HINTS!=='undefined'&&HINTS[x.scene.key])||null;if(sc0&&(sc0.mini||sc0.mg)&&typeof sc0.hintNow!=='function')return null;return sc0}catch(e){return null}}
function hintOK(){return !!hintScene0()}
function keySlots(html){const e2=document.getElementById('keyhint2');if(!e2)return;e2.textContent='';
 const WA=!/WASD/.test(String(html||''));let wDone=false;for(let seg of String(html||'').split(/\s·\s/)){const ks=[];if(WA&&!wDone&&/<(b|kbd)>[^<]*[←→↑↓][^<]*<\/(b|kbd)>/.test(seg)){seg=seg.replace(/(<(b|kbd)>[^<]*[←→↑↓][^<]*<\/\2>)/,'$1 / <b>WASD</b>');wDone=true}seg.replace(/<(b|kbd)>(.*?)<\/\1>/g,(m,_,k)=>{ks.push(...keyTokens(k));return m});const sp=document.createElement('span');sp.className='slot';sp.innerHTML=seg;sp.dataset.k='|'+ks.join('|')+'|';e2.appendChild(sp)}
 if(hintOK()){const sp=document.createElement('span');sp.className='slot';sp.innerHTML='<b>H</b> 卡关提示';sp.dataset.k='|H|';e2.appendChild(sp)}
 {const h=String(html||'');const add=(t,k)=>{const sp=document.createElement('span');sp.className='slot';sp.innerHTML=t;sp.dataset.k=k;e2.appendChild(sp)};if(h&&!/暂停/.test(h))add('<b>P</b> 暂停','|P|')}
 if(typeof keycaps==='function')keycaps(e2)}
const CODE2K={Space:['空格','SPACE'],Enter:['回车','ENTER'],ShiftLeft:['SHIFT'],ShiftRight:['SHIFT'],ArrowUp:['↑','W'],ArrowDown:['↓','S'],ArrowLeft:['←','A'],ArrowRight:['→','D'],Tab:['TAB']};
addEventListener('keydown',e=>{const e2=document.getElementById('keyhint2');if(!e2||e2.hidden)return;let ks=CODE2K[e.code]||[];if(/^Key[A-Z]$/.test(e.code))ks=[e.code.slice(3)].concat({KeyW:['↑'],KeyS:['↓'],KeyA:['←'],KeyD:['→']}[e.code]||[]);else if(/^Digit\d$/.test(e.code))ks=[e.code.slice(5)];
 for(const sp of e2.querySelectorAll('.slot'))if(ks.some(k=>sp.dataset.k.includes('|'+k+'|'))){sp.classList.remove('hit');void sp.offsetWidth;sp.classList.add('hit')}});
let KHDEF=null;function keyLegend(html){const el=document.getElementById('keyhint');if(!el)return;if(KHDEF===null)KHDEF=el.innerHTML;el.innerHTML=html||KHDEF;if(typeof keycaps==='function')keycaps(el);keySlots(html||KHDEF)}
function go(make){touchLabels(null);if(KHDEF!==null)keyLegend(null);if(S&&S.leave)try{S.leave()}catch(e){}sceneTok++;timers=[];timeScale=1;UI.reset();cam.x=0;cam.y=0;cam.shake=0;fxs.length=0;S=make();if(S.start)S.start()}
const alive=tok=>tok===sceneTok;

// ---- camera / particles ----
const cam={x:0,y:0,shake:0,px:0,py:0};
const fxs=[];
function fx(x,y,o){fxs.push(Object.assign({x,y,vx:0,vy:0,life:.6,max:.6,c:'#fff',s:1,g:0,drag:0},o));if(o&&o.life)fxs[fxs.length-1].max=o.life}
function burst(x,y,n,c,sp=60,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rand(.3,1)*sp;fx(x,y,Object.assign({vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.3,.8),c:Array.isArray(c)?pick(c):c,s:Math.random()<.3?2:1,g:40,drag:2},o))}}
function updFx(dt){for(const p of fxs){p.life-=dt;p.vy+=p.g*dt;p.vx*=1-Math.min(1,p.drag*dt);p.vy*=1-Math.min(1,p.drag*dt*.5);p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=fxs.length-1;i>=0;i--)if(fxs[i].life<=0)fxs.splice(i,1)}
function drawFx(ox,oy){for(const p of fxs){ctx.globalAlpha=clamp(p.life/p.max*1.5,0,1);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x-ox,p.y-oy,p.s*.55+.2,0,6.283);ctx.fill()}ctx.globalAlpha=1}

// ambient snow (screen space, parallax by depth)
const SNOW={f:[],wind:-12,dens:1,col:'#eef4ff'};
for(let i=0;i<160;i++)SNOW.f.push({x:Math.random()*W,y:Math.random()*H,z:rand(.25,1),ph:Math.random()*6.28});
function updSnow(dt,dcx=0,dcy=0){const n=Math.floor(SNOW.f.length*Math.min(1,SNOW.dens));for(let i=0;i<n;i++){const f=SNOW.f[i];f.ph+=dt*1.6;f.x+=(SNOW.wind*f.z+Math.sin(f.ph)*6*f.z)*dt-dcx*f.z;f.y+=(14+26*f.z)*dt*(SNOW.fall||1)-dcy*f.z;if(f.y>H+2){f.y=-2;f.x=Math.random()*W}if(f.y<-3)f.y=H+1;if(f.x<-3)f.x+=W+6;if(f.x>W+3)f.x-=W+6}}
function drawSnow(front){const n=Math.floor(SNOW.f.length*Math.min(1,SNOW.dens));ctx.fillStyle=SNOW.col;for(const a of front?[.75,.95]:[.35,.55]){ctx.globalAlpha=a;ctx.beginPath();for(let i=0;i<n;i++){const f=SNOW.f[i];if(front!==(f.z>.7))continue;if(Math.abs(.35+f.z*.6-a)>.11)continue;const r=f.z>.85?1.1:f.z>.55?.75:.5;ctx.moveTo(f.x+r,f.y);ctx.arc(f.x,f.y,r,0,6.283)}ctx.fill()}ctx.globalAlpha=1}

// screen pop text (DOM, crisp)
function pop(x,y,t,c='#fff'){const e=document.createElement('div');e.className='pop';e.textContent=t;e.style.left=(x/W*100)+'%';e.style.top=(y/H*100)+'%';e.style.color=c;$('#ui').appendChild(e);setTimeout(()=>e.remove(),950)}

// mementos
const MEM={
 ring:{n:'金色小鸭',f:'辣',d:'捞小鸭摊的镇摊之宝。牌子上写着捞到什么就送什么，老板却舍不得，追了你们半条街。你们躲进糖果摊，帮老奶奶理了一大盘糖果才脱身。'},
 musicbox:{n:'修好的八音盒',f:'苦',d:'躲进阁楼避风时一起修好的。Dream 上发条，你按节拍，它响起来的第一首歌是《平安夜》。'},
 soup:{n:'酸甜苦辣汤',f:'酸甜苦辣',d:'Deansgate 路边热汤摊上煮的一锅汤：辣椒是她倒的，糖是你加的，醋是不小心碰翻的。什么味都有，就像今晚。'},
 promise:{n:'一张便签约定',f:'甜',d:'「……我请你吃辣椒炒肉——不放香菜。」Dream 写的字有点歪，最后一句是约定。'},
 booth:{n:'最后一张合照',f:'甜',d:'Piccadilly 站的老式拍照机。四格照片，Dream 说最后一格最好。'},
 ticket:{f:'酸',n:'两张作废的车票',d:'Oxford Road，23:48 的末班车。我们都没赶上——却因此遇见了彼此。'},
 snowman:{f:'甜',n:'雪人 v2.0',d:'你站着发呆的时候，Dream在旁边堆了一个雪人，还用两根树枝给它当了天线。它到现在应该还在等车。'},
 bell:{f:'辣',n:'屋顶上的小铃铛',d:'暴风雪追在身后，你们一路跑过了整片屋顶。最后一个屋顶的尽头挂着这串铃铛，Dream 顺手摘了下来。从那以后，不再是「临时」队友。'},
 firework:{f:'酸甜苦辣',n:'没放完的那支烟花',d:'Albert Square 的圣诞庆典：雪球、热汤、音乐会、心形的烟花。Dream 说「要是时间能停在这一刻就好了」——下一秒，钟真的停了。'},
 photo:{f:'甜',n:'一张失焦的极光照片',d:'滑过冰湖的那一刻，曼彻斯特的天空亮了。Dream说：失焦才证明那一刻是真的，不是摆拍。'},
 glove:{f:'苦',n:'一只手套',d:'失散的那几条街上，沿途的灯都是 Dream 点亮的。手套里塞着一张纸条：「戴上。别冻着。」'},
 arcade:{f:'辣',n:'一串雪球蛇奖券',d:'庆典上雪球蛇摊赢来的奖券，长长一串拖到地上。Dream 一直在旁边喊「左！左！你的左！」——你一个都没听懂，还是赢了。'},
 curve:{f:'甜',n:'车窗上的函数',d:'起雾的车窗，两根手指画的坐标轴。把 k 推到最右边，y = |x|^(2/3) + 0.9 sin(kx) √(3 − x²) 就会变成一颗心。雾会散，方程不会。'},
 dumpling:{f:'甜',n:'饺子里的硬币',d:'冬至补上的那碗饺子。三个是你包的，三个是 Dream 包的，硬币在你包的那个里。老板说，谁吃到，来年谁有好运。你们说好了一起用。'},
 bday:{f:'甜',n:'手写的生日卡',d:'圣诞树下那个密码礼物盒里的卡片。密码是 0408，Dream 的生日。你们提前几个月吹灭了一根蜡烛，火星飞上去，连成了白羊座。'},
 trip:{f:'甜',n:'一封邀请函',d:'「从今往后，和我一起去环游世界吧。」目的地一栏是空的——世界上的地方太多了，一张纸写不下。上面盖着一个红色的「已接受」。'},
 heart:{f:'甜',n:'重新跳动的钟芯',d:'市政厅的大钟重新对上了节拍。两个人，一条生命值。咚——咚——咚。它现在还是温的。'}
};
const MEMORDER=['ticket','ring','bell','musicbox','soup','photo','firework','arcade','dumpling','bday','glove','heart','booth','curve','promise','trip'];
function addMem(k){if(G.mem.includes(k))return;G.mem.push(k);save();UI.toast('获得纪念品',MEM[k].n);AU.sfx('pickup')}

// fail lines: from teasing to encouraging
const FAILL=[['不是吧，这都能掉下去？','哈，脚滑了？','这一下可以写进实验报告。','……你确定刚才那是故意的？'],['这次算风的锅。','再来一次？','你行不行啊？……开玩笑的。','没事，我也差点。'],['慢一点也没关系。','我们不急。','深呼吸，再来一次。'],['你已经比刚才稳多了。','别灰心——我就在你旁边。','我等你。多久都行。']];
function failLine(){G.fails++;save();const tier=G.fails<3?0:G.fails<5?1:G.fails<8?2:3;return pick(FAILL[tier])}

// ---- arcade juice: combo points and hit-stop ----
let HITSTOP=0,PAUSED=false;const COMBO={n:0,t:0};
function hitStop(t){HITSTOP=Math.max(HITSTOP,t)}
function addKill(sx,sy,pts){COMBO.n++;COMBO.t=2.4;const m=1+Math.min(COMBO.n-1,9)*.15,s=Math.round(pts*m);if(G.run)G.run.pts=(G.run.pts||0)+s;pop(sx,sy-8,'+'+s+(COMBO.n>1?'  ×'+COMBO.n:''),COMBO.n>4?'#ffb04a':'#ffe7b0');hitStop(.045);if(COMBO.n===5||COMBO.n===10)AU.sfx('perfect',.6)}
function tickCombo(dt){if(COMBO.t>0){COMBO.t-=dt;if(COMBO.t<=0)COMBO.n=0}const e=document.getElementById('combo');if(e){if(COMBO.n>1){e.hidden=false;e.firstChild.textContent=COMBO.n;e.style.opacity=Math.min(1,COMBO.t*1.5)}else e.hidden=true}}
// a clicked page button keeps keyboard focus, so a later Enter/Space would press it again mid-game: drop the focus after each click
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b)setTimeout(()=>{try{b.blur()}catch(_){}},0)},true);
