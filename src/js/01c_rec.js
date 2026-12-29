// ===== recordings: the love song (title and ending), train whistle, market crowd, fireworks =====
// Files in assets/audio/. Sources and licences are listed in the README. Anything that can't be fetched falls back to the synth.
const REC={b:{},_l:0,on:'',el:null,g:null,tm:0};
REC.load=function(){if(REC._l||!AU.c||location.protocol==='file:')return;REC._l=1;const c=AU.c;
 for(const n of['whistle','whistleFar','steamGo','applause','boom1','boom2','boom3','boom4','snowstep1','snowstep2','snowstep3','snowstep4','snowstep5','snowstep6'])fetch('assets/audio/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no))).then(b=>{REC.b[n]=b}).catch(()=>{})};
REC.p=function(n,v,rate=1,pan=0){const b=REC.b[n];if(!b||!AU.ok())return false;const c=AU.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);let o=g;if(pan&&c.createStereoPanner){o=c.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(AU.sfxG);s.start();return true};
// recorded effects by name; the second table is what plays when the recording isn't there
const RSF={whistle:v=>REC.p('whistle',.5*v,.98+Math.random()*.03),whistleFar:v=>REC.p('whistleFar',.55*v),steam:v=>REC.p('steamGo',.4*v),cheer:v=>REC.p('applause',.75*v),
 snowstep:v=>REC.p('snowstep'+(1+(Math.random()*6|0)),.3*v,.9+Math.random()*.2),
 fw:v=>REC.p('boom'+(1+(Math.random()*4|0)),1.5*v,.8+Math.random()*.3,Math.random()*1.2-.6)};
const RFB={whistle:'horn',whistleFar:'horn',fw:'boom',snowstep:'step'};
{const F=AU.sfx;AU.sfx=function(n,v=1){const R=RSF[n];if(R){if(R(v)||!RFB[n])return;n=RFB[n]}F(n,v)}}
// a looping place sound (market crowd). AU.amb(null) stops it; changing chapter stops it too
const LOOPL={market:32,storm:24};
AU.amb=function(n,v=.2){AU._amb=n;const c=AU.c;if(REC.a&&REC.a.n!==n){const a=REC.a;REC.a=null;a.g.gain.setTargetAtTime(0,c.currentTime,.4);a.s.stop(c.currentTime+2.5)}
 if(!n||!c||location.protocol==='file:')return;if(REC.a){REC.a.g.gain.setTargetAtTime(v,c.currentTime,.5);return}
 (REC.b[n]?Promise.resolve(REC.b[n]):fetch('assets/audio/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no)))).then(b=>{REC.b[n]=b;if(AU._amb!==n||REC.a)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.12;s.loopEnd=.12+(LOOPL[n]||b.duration-.3);g.gain.value=0;g.gain.setTargetAtTime(v,c.currentTime,1);s.connect(g);g.connect(AU.vs);s.start(0,Math.random()*20);REC.a={n,s,g}}).catch(()=>{})};
// --- the song dreampepper chose: streamed, so the page never waits for it. The orchestra plays until it is ready ---
const SONGAT={title:.34,ending:.32};
REC.vol=function(tc=.5){if(!REC.el)return;const on=REC.on,talk=!$('#dlg').hidden||!$('#choices').hidden,v=on?SONGAT[on]*(talk?.42:1):0;
 if(REC.g)REC.g.gain.setTargetAtTime(v,AU.c.currentTime,tc);else{const u=(G.vol||{m:1}).m;REC.el.volume=Math.max(0,Math.min(1,REC.el.volume+(v*u*u-REC.el.volume)*.3))}};
REC.start=function(name){let e=REC.el;if(!e){e=REC.el=new Audio();e.loop=true;e.preload='auto';e.src='assets/audio/song.mp3';e.onerror=()=>{REC.bad=1};
  if(location.protocol!=='file:')try{const s=AU.c.createMediaElementSource(e);REC.g=AU.c.createGain();REC.g.gain.value=0;s.connect(REC.g);REC.g.connect(AU.vm)}catch(_){REC.g=null}else e.volume=0}
 clearTimeout(REC.off);REC.on='';REC.want=name;try{e.currentTime=0}catch(_){}
 const go=()=>{const p=e.play();if(p&&p.then)p.then(()=>{if(REC.want!==name){if(!REC.on)e.pause();return}REC.on=name;AU.arr=null;const g=AU.mus.gain,t=AU.c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.35);REC.vol(.8);if(!REC.tm)REC.tm=setInterval(()=>REC.vol(),150)}).catch(()=>{if(REC.want===name&&!REC.bad)REC.retry=go})};go()};
REC.stop=function(){REC.want='';REC.retry=null;if(!REC.on){if(REC.el)REC.el.pause();return}REC.on='';REC.vol(.3);clearTimeout(REC.off);REC.off=setTimeout(()=>{if(!REC.want&&REC.el)REC.el.pause();clearInterval(REC.tm);REC.tm=0},1500)};
// phones only start a song after a tap: try again on the next one
for(const ev of['pointerup','touchend','keydown'])document.addEventListener(ev,()=>{const r=REC.retry;if(r&&AU.c){REC.retry=null;r()}},{passive:true});
document.addEventListener('visibilitychange',()=>{const e=REC.el;if(!e||!REC.on)return;if(document.hidden)e.pause();else e.play().catch(()=>{})});
{const P=AU.play,C=AU.cut,U=AU.useCustom,I=AU.init,B=AU.bossSync;
 AU.play=function(name,fade){if(SONGAT[name]&&!AU.override&&AU.c&&!REC.bad){if(REC.want===name)return;P(name,fade);REC.start(name);return}if(REC.want)REC.stop();P(name,fade)};
 AU.cut=function(){REC.stop();C()};AU.bossSync=function(){REC.stop();B()};
 AU.useCustom=function(slot){REC.stop();AU.amb&&AU.amb(null);U(slot)};
 AU.init=function(){const had=!!AU.c;I();if(!had&&AU.c)setTimeout(REC.load,1200)}}
