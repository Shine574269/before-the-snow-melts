// ===== UI (DOM overlay) =====
const UI={lines:null,i:0,shown:0,full:'',done:null,barkT:0,hintT:0,toastT:0,choice:null,blipN:0};
const NAMES={yao:'Dream',me:'你',sys:'告示'};
UI.active=()=>!!UI.lines||!!UI.choice;
UI.reset=function(){UI.lines=null;UI.queue=[];UI.choice=null;$('#dlg').hidden=true;$('#choices').hidden=true;$('#bark').hidden=true;$('#hint').hidden=true;$('#hud').innerHTML='';$('#card').hidden=true;$('#album').hidden=true;$('#stay').hidden=true;$('#endtx').hidden=true};
// a new conversation that starts while one is on screen waits its turn, instead of replacing it (which left the first one's story hanging)
UI.queue=[];
function say(lines){return new Promise(res=>{if(UI.lines){UI.queue.push({lines,res});return}sayNow(lines,res)})}
function sayNow(lines,res){UI.lines=lines.map(l=>{const k=l.indexOf('|');return k<0?{w:'',t:l}:{w:l.slice(0,k),t:l.slice(k+1)}});UI.i=-1;UI.done=res;UI.adv(true)}
UI.adv=function(force){
 if(!UI.lines)return;
 if(!force&&UI.shown<UI.full.length){UI.shown=UI.full.length;return}
 UI.i++;
 if(UI.i>=UI.lines.length){UI.lines=null;$('#dlg').hidden=true;showPortrait('',''); const d=UI.done;UI.done=null;IN.hit={};d&&d();const q=UI.queue.shift();if(q)sayNow(q.lines,q.res);return}
 const L=UI.lines[UI.i],nmEl=$('#dlg .nm'),tx=$('#dlg .tx');
 $('#dlg').hidden=false;nmEl.hidden=!L.w;nmEl.textContent=NAMES[L.w]||L.w;nmEl.className='nm '+L.w;
 showPortrait(L.w,L.t);tx.className='tx'+(L.w?'':' nar');UI.full=L.t;UI.shown=0;tx.textContent='';
};
$('#dlg').addEventListener('pointerdown',e=>{e.stopPropagation();AU.init();UI.adv()});
UI.skipAll=function(){if(!UI.lines)return;UI.i=UI.lines.length-1;UI.shown=0;UI.full='';UI.adv(true)};
$('#dlg .skip').addEventListener('pointerdown',e=>{e.stopPropagation();UI.skipAll()});
UI.update=function(dt){
 if(UI.lines&&UI.shown<UI.full.length){const prev=UI.shown|0;UI.shown=Math.min(UI.full.length,UI.shown+dt*(window.__EN?130:70));if((UI.shown|0)>prev){$('#dlg .tx').textContent=UI.full.slice(0,UI.shown|0);if((UI.blipN++)%2===0){const w=UI.lines[UI.i].w;AU.sfx('blip',w==='yao'?980:w==='me'?620:780)}}}
 $('#dlg .more').style.visibility=UI.lines&&UI.shown>=UI.full.length?'visible':'hidden';
 if(UI.lines&&hit('skip'))UI.skipAll();
 if(UI.lines&&hit('jump'))UI.adv();
 if(UI.choice){const n=UI.choice.length;if(hit('down'))UI.sel=(UI.sel+1)%n,UI.mark();if(hit('up'))UI.sel=(UI.sel+n-1)%n,UI.mark();
  if(hit('jump'))UI.pick(UI.sel);['n1','n2','n3'].forEach((k,i)=>{if(hit(k)&&i<n)UI.pick(i)})}
 if(UI.barkT>0){UI.barkT-=dt;if(UI.barkT<=0)$('#bark').hidden=true;else if((UI.barkP=(UI.barkP||0)-dt)<=0){UI.barkP=.12;placeBark()}}
 if(UI.hintT>0){UI.hintT-=dt;if(UI.hintT<=0)$('#hint').hidden=true}
 if(UI.toastT>0){UI.toastT-=dt;if(UI.toastT<=0)$('#toast').hidden=true}
};
// keep the bark line clear of any text the game is drawing: try the usual spot, then a little higher, then near the top
const BARK_SPOTS=[['bottom','6%'],['bottom','17%'],['top','9%'],['top','24%'],['bottom','28%'],['top','40%']];
function placeBark(){const e=$('#bark');if(e.hidden||!window.__ph)return;try{
 const cv=__ph.canvas.getBoundingClientRect(),kx=cv.width/1920,ky=cv.height/1080,R=[];
 const vis=o=>{let p=o;while(p){if(p.visible===false||p.alpha<.05)return false;p=p.parentContainer}return true};
 __ph.scene.getScenes(true).forEach(s=>{const cam=s.cameras.main;s.children.list.forEach(function walk(o){if(o.list)o.list.forEach(walk);if(o.type==='Text'&&o.text&&String(o.text).trim()&&vis(o)){const b=o.getBounds();let x=b.x,y=b.y;if(o.scrollFactorX!==0&&!o.parentContainer){x-=cam.scrollX;y-=cam.scrollY}R.push([cv.left+x*kx,cv.top+y*ky,b.width*kx,b.height*ky])}})});
 const hit=()=>{const r=e.getBoundingClientRect();return R.some(([x,y,w,h])=>Math.min(r.right,x+w)-Math.max(r.left,x)>4&&Math.min(r.bottom,y+h)-Math.max(r.top,y)>4)};
 for(const [side,v] of BARK_SPOTS){e.style.top=side==='top'?v:'auto';e.style.bottom=side==='bottom'?v:'auto';if(!hit())return}
 e.style.top='auto';e.style.bottom='6%'}catch(err){}}
function bark(t,w='yao',d){const e=$('#bark');e.innerHTML='';if(w){const b=document.createElement('b');b.textContent=(NAMES[w]||w)+'：';e.appendChild(b)}e.appendChild(document.createTextNode(t));e.hidden=false;UI.barkT=d||Math.max(2.2,t.length*.13);UI.barkP=0;placeBark()}
// key hints drawn as real keycaps (Kenney Input Prompts, CC0); anything unrecognised stays as text
const KCMAP={'←':['arrow_left'],'→':['arrow_right'],'↑':['arrow_up'],'↓':['arrow_down'],'←→':['arrow_left','arrow_right'],'↑↓':['arrow_up','arrow_down'],'WASD':['w','a','s','d'],'空格':['space'],'SPACE':['space'],'ESC':['escape'],'TAB':['tab'],'ENTER':['enter'],'SHIFT':['shift']};
function kcKeys(t){t=t.replace(/\s+/g,'');const u=t.toUpperCase();if(KCMAP[t])return KCMAP[t];if(KCMAP[u])return KCMAP[u];if(/^[A-Z0-9]$/.test(u))return[u.toLowerCase()];return null}
function keycaps(root){const IMG=window.K_IMG;if(!IMG||!root)return;root.querySelectorAll('kbd:not(.kc),header p b:not(.kc),#keyhint2 b:not(.kc)').forEach(k=>{const ks=kcKeys(k.textContent.trim());if(!ks||!ks.every(n=>IMG['key_'+n]))return;k.textContent='';for(const n of ks){const i=document.createElement('img');i.src=IMG['key_'+n];i.alt=n;k.appendChild(i)}k.classList.add('kc')})}
setTimeout(()=>keycaps($('#dlg')),0);
function hint(html,d=5){const e=$('#hint');e.innerHTML=html;keycaps(e);e.hidden=false;UI.hintT=d;if(window.__typeset)window.__typeset(e)}
UI.toast=function(a,b){const e=$('#toast');e.innerHTML='';const s=document.createElement('small');s.textContent=a;e.appendChild(s);e.appendChild(document.createTextNode(b));e.hidden=false;UI.toastT=3.6};
function choose(opts){return new Promise(res=>{const box=$('#choices');box.innerHTML='';UI.choice=opts;UI.sel=0;UI.res=res;
 opts.forEach((o,i)=>{const b=document.createElement('button');const sp=document.createElement('span');sp.textContent=(i+1)+'';b.appendChild(sp);b.appendChild(document.createTextNode(o));b.onclick=e=>{e.stopPropagation();UI.pick(i)};box.appendChild(b)});box.hidden=false;UI.mark()})}
UI.mark=()=>[...$('#choices').children].forEach((b,i)=>b.classList.toggle('sel',i===UI.sel));
UI.pick=function(i){if(!UI.choice)return;UI.choice=null;$('#choices').hidden=true;IN.hit={};AU.sfx('blip',880);const r=UI.res;UI.res=null;r(i)};
const CARDPIC={'PROLOGUE':'lab','CHAPTER 01':'market','CHAPTER 02':'run','CHAPTER 03':'sled','CHAPTER 03 · 下半段':'lake','CHAPTER 04':'square','CHAPTER 05':'train','CHAPTER 06':'blizzard','CHAPTER 07':'tunnel','CHAPTER 08':'mirror','CHAPTER 08 · III':'clock','FINAL':'clock','CHAPTER 09':'bridge','EPILOGUE':'dawn'};
async function card(no,zh,en,d=3.2){const c=$('#card'),art=c.querySelector('.art');c.querySelector('.no').textContent=no;c.querySelector('.zh').textContent=zh;c.querySelector('.en').textContent=en;c.style.opacity=0;const gl=cardGames(no),ge=c.querySelector('.gm');ge.textContent='';for(const n of gl){const s=document.createElement('span');s.textContent=n;ge.append(s,' ')}
 // the chapter's picture behind its title, if it arrives in time
 const k=CARDPIC[no],im=k?await Promise.race([cgImg(k),new Promise(r=>setTimeout(()=>r(null),2500))]):null;
 if(im&&CARDFILM[no]&&!LIVCALM())await Promise.race([flLoad(CARDFILM[no]).p,wait(1.5)]);
 c.classList.toggle('pic',!!im);art.style.backgroundImage=im?`url("${im.src}")`:'';c.hidden=false;livStop(art);const mv=im&&cardFilm(art,no);if(im&&!mv)livStart(art,im,()=>!c.hidden&&art.style.backgroundImage.includes(im.src));await wait(.05);c.style.opacity=1;await wait(d+(im?1.2:0)+(gl.length?.8:0));c.style.opacity=0;await wait(1);c.hidden=true;if(mv)mv()}
async function fade(to,d=.5,col='#000'){const f=$('#fade');f.style.background=col;f.style.transition='opacity '+d+'s';f.style.opacity=to;FADET=to>=.95?performance.now():0;await wait(d)}
// safety net: if the screen has been fully black for 8 s with nothing on it (no dialogue, choice, card or panel), bring it back
let FADET=0;setInterval(()=>{const f=$('#fade');if(!f||!FADET||+getComputedStyle(f).opacity<.95)return;if(performance.now()-FADET<8000)return;const busy=!$('#dlg').hidden||document.querySelector('#choices:not([hidden]) button')||document.querySelector('#stage .pe:not([hidden]):not(#pauseBtn):not(#dlg)');if(busy){FADET=performance.now();return}console.warn('black screen watchdog: fading back in');FADET=0;f.style.transition='opacity .6s';f.style.opacity=0},1000);
// HUD labels (DOM, crisp Chinese)
function hudLab(id,txt,x,y,col,align='left'){let e=document.getElementById('L'+id);if(!e){e=document.createElement('div');e.id='L'+id;e.className='lab';$('#hud').appendChild(e)}if(e.textContent!==txt)e.textContent=txt;e.style.left=(x/W*100)+'%';e.style.top=(y/H*100)+'%';e.style.color=col||'';e.style.transform=align==='center'?'translateX(-50%)':align==='right'?'translateX(-100%)':'';e.hidden=false;return e}
function hudHide(id){const e=document.getElementById('L'+id);if(e)e.hidden=true}
