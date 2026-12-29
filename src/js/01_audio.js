// ===== audio: procedural music & sfx =====
const AU={c:null,arr:null,cur:'',nt:0,st:0,want:null};
const mf=m=>440*Math.pow(2,(m-69)/12);
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const nm=s=>{const m=s.match(/^([A-G])(#|b)?(\d)$/);return 12*(+m[3]+1)+NN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
AU.now=()=>AU.c&&AU.c.state==='running'?AU.c.currentTime:performance.now()/1000;
AU.ok=()=>AU.c&&AU.c.state==='running';
AU.init=function(){
 if(AU.c){if(AU.c.state!=='running')AU.c.resume().catch(()=>{});return}
 try{AU.c=new(window.AudioContext||window.webkitAudioContext)()}catch(e){AU.c=null;return}
 const c=AU.c;
 AU.out=c.createGain();AU.out.gain.value=.85;
 const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;AU.out.connect(comp);comp.connect(c.destination);
 // player volume: music and effects each pass through their own gain, set from the sliders (G.vol)
 AU.vm=c.createGain();AU.vm.connect(AU.out);AU.vs=c.createGain();AU.vs.connect(AU.out);
 AU.mus=c.createGain();AU.mus.gain.value=0;AU.mus.connect(AU.vm);
 AU.sfxG=c.createGain();AU.sfxG.gain.value=.55;AU.sfxG.connect(AU.vs);AU.loadSmp();
 AU.hbG=c.createGain();AU.hbG.gain.value=.9;AU.hbG.connect(AU.vs);AU.applyVol();
 const len=c.sampleRate*2.4,ib=c.createBuffer(2,len,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 AU.rev=c.createConvolver();AU.rev.buffer=ib;const rg=c.createGain();rg.gain.value=.42;AU.rev.connect(rg);rg.connect(AU.mus);
 const nl=c.sampleRate*2,nb=c.createBuffer(1,nl,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nl;i++)nd[i]=Math.random()*2-1;AU.nb=nb;
 // wind bed
 const ws=c.createBufferSource();ws.buffer=nb;ws.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.6;
 AU.windG=c.createGain();AU.windG.gain.value=0;ws.connect(bp);bp.connect(AU.windG);AU.windG.connect(AU.vs||AU.out);ws.start();AU.windF=bp;
 if(c.state!=='running')c.resume().catch(()=>{});
 setInterval(AU.sched,25);
 if(AU.want){const w=AU.want;AU.want=null;AU.cur='';AU.play(w)}
};
function vo(type,f,t,dur,vol,dest,att=.006,f2){const c=AU.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);if(Array.isArray(dest))dest.forEach(d=>g.connect(d));else g.connect(dest);o.start(t);o.stop(t+dur+.05);return o}
function nz(t,dur,vol,ftype,freq,dest,f2,q=1){const c=AU.c,s=c.createBufferSource();s.buffer=AU.nb;const f=c.createBiquadFilter();f.type=ftype;f.frequency.setValueAtTime(freq,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+dur);f.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*1.5);s.stop(t+dur+.05)}
const MB=()=>[AU.mus,AU.rev];
const INS={
 box(t,f,v=.16){vo('sine',f,t,1.5,v,MB(),.003);vo('sine',f*2,t,.7,v*.3,MB(),.003);vo('sine',f*4.02,t,.22,v*.12,MB(),.002)},
 piano(t,f,v=.14,d=1.8){vo('triangle',f,t,d,v,MB(),.004);vo('sine',f*2,t,d*.45,v*.3,MB(),.004);vo('sine',f*.5,t,d*.6,v*.15,MB(),.004)},
 bell(t,f,v=.1){[1,2.76,5.4,8.93].forEach((r,i)=>vo('sine',f*r,t,2.8/(i+1),v/(i*1.4+1),MB(),.002))},
 pad(t,fs,dur,v=.035){const c=AU.c;fs.forEach(f=>{[-6,6].forEach(dt=>{const o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;lp.type='lowpass';lp.frequency.value=1300;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.5,dur*.3));g.gain.setValueAtTime(v,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur*1.05);o.connect(lp);lp.connect(g);g.connect(AU.mus);g.connect(AU.rev);o.start(t);o.stop(t+dur*1.1)})})},
 lead(t,f,dur,v=.06){const c=AU.c,o=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f;o2.detune.value=9;lp.type='lowpass';lp.frequency.value=2200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+dur*.85);g.gain.linearRampToValueAtTime(0,t+dur+.15);o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(AU.mus);g.connect(AU.rev);o.start(t);o2.start(t);o.stop(t+dur+.2);o2.stop(t+dur+.2)},
 bass(t,f,dur,v=.13){const c=AU.c,o=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(200,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(lp);lp.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+dur+.05)},
 kick(t,v=.5){vo('sine',150,t,.22,v,AU.mus,.002,38)},
 hat(t,v=.05){nz(t,.05,v,'highpass',7000,AU.mus)},
 snare(t,v=.22){nz(t,.16,v,'bandpass',1800,AU.mus);vo('triangle',190,t,.1,v*.5,AU.mus,.002,120)},
 clap(t,v=.2){for(let i=0;i<3;i++)nz(t+i*.012,.05+i*.04,v*(i?.7:1),'bandpass',1200,AU.mus)},
 tom(t,v=.3){vo('sine',110,t,.35,v,AU.mus,.002,55);nz(t,.12,v*.3,'lowpass',500,AU.mus)},
 heart(t,v=1){const thump=(tt,vv)=>{vo('sine',72,tt,.26,vv,AU.hbG,.004,36);vo('sine',140,tt,.06,vv*.25,AU.hbG,.002,60);nz(tt,.07,vv*.18,'lowpass',380,AU.hbG)};thump(t,v);thump(t+.19,v*.62)}
};
// --- theme (3/4, 8th-note steps) ---
const THEME='C5 E5 G5|A5:2 G5|E5 F5 G5|D5:3|B4 D5 F5|G5:2 F5|E5 D5 C5|E5:3|C5 E5 G5|C6:2 B5|A5 G5 E5|F5:3|D5 F5 A5|G5:2 E5|D5 B4 G4|C5:3';
const CHORDS=['C','F','C','G','G','G','C','C','C','Am','Am','F','Dm','C','G','C'];
const CH={C:[48,52,55],F:[41,45,48],G:[43,47,50],Am:[45,48,52],Dm:[50,53,57],Em:[40,43,47],D:[50,54,57],A:[45,49,52],E:[40,44,47],B:[47,51,54],Bm:[47,50,54],Gm:[43,46,50],Bb:[46,50,53],Eb:[39,43,46],Cm:[48,51,55]};
const MEL={};
(()=>{let s=0;THEME.split('|').forEach(bar=>{bar.trim().split(' ').forEach(tok=>{const[n,d]=tok.split(':');MEL[s]=[nm(n),(+d||1)*2];s+=(+d||1)*2})})})();
function themeArr(o){return{bpm:o.bpm,tick(t,s,sd){const ls=s%96,bar=(ls/6|0),b=ls%6,ch=CH[CHORDS[bar]],n=MEL[ls];
 if(n&&o.mel)o.mel(t,n[0],n[1]*sd,b,s);if(o.acc)o.acc(t,ch,b,sd,bar,s);if(AU.ex)AU.ex(t,{s,b,bl:6,bar,bars:16,rep:s/96|0,ch,n:n&&n[0],d:n&&n[1]},sd)}}}
// original ballad theme (4/4, I-V-vi-IV), used for the tender scenes
const LOVE='E5:2 G5:2 C6:3 B5:1|B5:2 D5:2 G5:4|C6:2 B5:2 A5:2 E5:2|F5:4 A5:2 C6:2|E6:3 D6:1 C6:2 G5:2|D6:4 B5:2 G5:2|A5:2 C6:2 F5:2 A5:2|G5:6 E5:1 F5:1|C5:2 E5:2 G5:3 F5:1|D5:2 B4:2 D5:4|E5:2 G5:2 C6:2 B5:2|A5:4 F5:2 A5:2|G5:3 E5:1 G5:2 C6:2|B5:4 D6:2 B5:2|C6:2 A5:2 F5:2 D5:2|C5:8';
const LCH=['C','G','Am','F','C','G','F','G','Am','G','C','F','C','G','F','C'];const LMEL={};
(()=>{let s=0;LOVE.split('|').forEach(bar=>{bar.trim().split(' ').forEach(tok=>{const[n,d]=tok.split(':');LMEL[s]=[nm(n),+d];s+=+d})})})();
function loveArr(o){return{bpm:o.bpm,tick(t,s,sd){const ls=s%128,bar=ls>>3,b=ls%8,ch=CH[LCH[bar]],n=LMEL[ls];
 if(n&&o.mel)o.mel(t,n[0],n[1]*sd);
 const arp=[ch[0]-12,ch[2]-12,ch[0],ch[1],ch[2],ch[1],ch[0],ch[2]-12];if(o.arp)o.arp(t,arp[b],b,sd);
 if(b===0&&o.pad)INS.pad(t,ch.map(f=>mf(f)),sd*8,o.pad);if(b===0&&o.bass)INS.piano(t,mf(ch[0]-24),o.bass,3);if(AU.ex)AU.ex(t,{s,b,bl:8,bar,bars:16,rep:s>>7,ch,n:n&&n[0],d:n&&n[1]},sd)}}}
const ARR={
 title:loveArr({bpm:66,mel:(t,m)=>INS.box(t,mf(m),.13),arp:(t,m,b)=>{if(b%2===0)INS.piano(t,mf(m),.035,1.4)},bass:.06}),
 meetOld:themeArr({bpm:84,mel:(t,m)=>INS.box(t,mf(m),.15),acc:(t,ch,b)=>{if(b===0)INS.piano(t,mf(ch[0]-12),.1,1.6);if(b===2||b===4){INS.piano(t,mf(ch[1]),.045,.8);INS.piano(t,mf(ch[2]),.04,.8)}}}),
 run:themeArr({bpm:156,mel:(t,m,d,b)=>{INS.piano(t,mf(m),.12,.7);if(b===0)INS.bell(t,mf(m+12),.035)},acc:(t,ch,b,sd)=>{INS.hat(t,b%2?.03:.05);if(b===0||b===3)INS.kick(t,.42);if(b===2||b===5)nz(t,.09,.07,'bandpass',1800,AU.mus);if(b%2===0)INS.bass(t,mf(ch[b===2?2:0]-12),sd*1.8,.09)}}),
 sled:themeArr({bpm:126,mel:(t,m)=>{INS.piano(t,mf(m),.13,1.2);INS.lead(t,mf(m-12),.25,.02)},acc:(t,ch,b,sd,bar)=>{if(b===0){INS.pad(t,ch.map(mf),sd*6,.03);INS.kick(t,.38);INS.bass(t,mf(ch[0]-12),sd*2,.1)}if(b===3){INS.hat(t,.05);INS.bass(t,mf(ch[0]-12),sd*2,.08)}if(b===5&&bar%2)INS.bell(t,mf(ch[2]+24),.03);if(b%2)INS.hat(t,.025)}}),
 resolveOld:themeArr({bpm:72,mel:(t,m)=>INS.piano(t,mf(m),.14,2.2),acc:(t,ch,b,sd)=>{if(b===0){INS.pad(t,ch.map(f=>mf(f)),sd*6,.022);INS.piano(t,mf(ch[0]-12),.08,2.5)}if(b===2||b===4)INS.piano(t,mf(ch[b/2]),.035,1)}}),
 endingOld:themeArr({bpm:66,mel:(t,m)=>INS.piano(t,mf(m),.12,2.4),acc:(t,ch,b)=>{if(b===0)INS.piano(t,mf(ch[0]-12),.07,3);if(b===1||b===3||b===5)INS.piano(t,mf(ch[(b-1)/2]+12),.025,1.2)}}),
 farewellOld:themeArr({bpm:62,mel:(t,m)=>INS.box(t,mf(m),.15),acc:(t,ch,b,sd)=>{if(b===0)INS.pad(t,ch.map(f=>mf(f+12)),sd*6,.012)}})
};
Object.assign(ARR,{
 meet:loveArr({bpm:76,mel:(t,m)=>INS.box(t,mf(m),.15),arp:(t,m,b)=>INS.piano(t,mf(m),b%4?.03:.05,1.2),bass:.07}),
 resolve:loveArr({bpm:70,mel:(t,m,d)=>{INS.piano(t,mf(m),.15,2.2);INS.lead(t,mf(m-12),d,.018)},arp:(t,m)=>INS.piano(t,mf(m),.04,1.4),pad:.024,bass:.09}),
 ending:loveArr({bpm:64,mel:(t,m)=>INS.piano(t,mf(m),.13,2.6),arp:(t,m,b)=>INS.piano(t,mf(m),b%2?.025:.04,1.8),pad:.014,bass:.07}),
 farewell:loveArr({bpm:58,mel:(t,m)=>INS.box(t,mf(m),.15),arp:(t,m,b)=>{if(b%2===0)INS.box(t,mf(m+12),.035)}})
});
// one groove per chapter, so each place has its own pulse (same two melodies, different tempo, metre and drums)
const SN=(t,v)=>INS.brush(t,v), SLEIGH=(t,v)=>INS.sleigh(t,v); // both live in 01b_orch.js
Object.assign(ARR,{
 // lab: lo-fi study beat, laid-back 4/4 with a lazy kick and swung hats
 lab:loveArr({bpm:84,mel:(t,m)=>INS.piano(t,mf(m),.1,1.4),arp:(t,m,b,sd)=>{const sw=b%2?sd*.18:0;INS.hat(t+sw,b%2?.022:.032);if(b===0||b===5)INS.kick(t,.34);if(b===4)SN(t,.05);if(b%2)INS.piano(t+sw,mf(m),.03,.9)},bass:.06}),
 // Christmas market: a waltz (3/4) — bass on one, chords on two and three
 town:themeArr({bpm:132,mel:(t,m)=>{INS.box(t,mf(m),.13);INS.bell(t,mf(m+12),.02)},acc:(t,ch,b)=>{if(b===0)INS.piano(t,mf(ch[0]-12),.11,1.2);if(b===2||b===4){INS.piano(t,mf(ch[1]),.04,.5);INS.piano(t,mf(ch[2]),.035,.5)}}}),
 // festival: jingle-bell swing, sleigh bells on every eighth, backbeat on two and four
 fest:loveArr({bpm:118,mel:(t,m)=>{INS.box(t,mf(m),.14);INS.bell(t,mf(m+12),.025)},arp:(t,m,b,sd)=>{SLEIGH(t,b%2?.05:.025);if(b===0||b===4)INS.kick(t,.36);if(b===2||b===6)SN(t,.07);if(b===3||b===7)INS.piano(t,mf(m+12),.03,.4)},bass:.07}),
 // night map: a slow music box in 6/8
 journey:themeArr({bpm:72,mel:(t,m)=>INS.box(t,mf(m),.14),acc:(t,ch,b)=>{if(b===0)INS.bell(t,mf(ch[0]),.03);if(b===3)INS.box(t,mf(ch[2]),.04)}}),
 // freight train: driving four-on-the-floor with a rolling bass
 train:loveArr({bpm:138,mel:(t,m)=>{INS.piano(t,mf(m),.11,.6);INS.lead(t,mf(m-12),.18,.016)},arp:(t,m,b,sd)=>{if(b%2===0)INS.kick(t,.4);else INS.hat(t,.045);if(b===2||b===6)SN(t,.06);INS.bass(t,mf(m-12),sd*.9,.05)}}),
 // blizzard alone: sparse and low, a tom like footsteps, no melody on the off-beats
 night:themeArr({bpm:50,mel:(t,m,d,b)=>{if(b===0||b===3)INS.piano(t,mf(m-12),.07,2.6)},acc:(t,ch,b,sd)=>{if(b===0){INS.pad(t,ch.map(f=>mf(f-12)),sd*6,.018);INS.tom(t,.16)}if(b===3)INS.tom(t,.08)}}),
 // tunnels: a marching 6/8 with toms and a pulsing bass
 dungeon:themeArr({bpm:112,mel:(t,m)=>{INS.piano(t,mf(m),.11,.9);INS.lead(t,mf(m-12),.2,.014)},acc:(t,ch,b,sd)=>{if(b===0||b===3)INS.kick(t,.38);if(b===5)INS.tom(t,.2);INS.hat(t,b%3?.02:.035);if(b===0)INS.bass(t,mf(ch[0]-12),sd*3,.09)}}),
 // mirror corridor: 3+3+2 cross-rhythm bells over a pad
 mirror:loveArr({bpm:64,mel:(t,m)=>INS.bell(t,mf(m),.07),arp:(t,m,b)=>{if(b===0||b===3||b===6)INS.box(t,mf(m+12),.04)},pad:.016})
});

// ---- public-domain Christmas carols (melodies written out by hand; arrangements are ours). Units are eighth notes. ----
const CAROLS={
 // Jingle Bells (J. Pierpont, 1857) — chorus
 jingle:{bpm:132,bar:8,mel:'E5:2 E5:2 E5:4|E5:2 E5:2 E5:4|E5:2 G5:2 C5:3 D5:1|E5:8|F5:2 F5:2 F5:3 F5:1|F5:2 E5:2 E5:2 E5:1 E5:1|E5:2 D5:2 D5:2 E5:2|D5:4 G5:4|E5:2 E5:2 E5:4|E5:2 E5:2 E5:4|E5:2 G5:2 C5:3 D5:1|E5:8|F5:2 F5:2 F5:3 F5:1|F5:2 E5:2 E5:2 E5:1 E5:1|G5:2 G5:2 F5:2 D5:2|C5:8',ch:['C','C','C','C','F','C','D','G','C','C','C','C','F','C','G','C']},
 // Deck the Halls (Welsh traditional)
 deck:{bpm:120,bar:8,mel:'G5:3 F5:1 E5:2 D5:2|C5:2 D5:2 E5:2 C5:2|D5:1 E5:1 F5:1 D5:1 E5:3 D5:1|C5:2 B4:2 C5:4|G5:3 F5:1 E5:2 D5:2|C5:2 D5:2 E5:2 C5:2|D5:1 E5:1 F5:1 D5:1 E5:3 D5:1|C5:2 B4:2 C5:4|D5:3 E5:1 F5:2 D5:2|E5:3 F5:1 G5:2 D5:2|E5:1 F#5:1 G5:2 A5:1 B5:1 C6:2|B5:2 A5:2 G5:4|G5:3 F5:1 E5:2 D5:2|C5:2 D5:2 E5:2 C5:2|A5:1 A5:1 A5:1 A5:1 G5:3 F5:1|E5:2 D5:2 C5:4',ch:['C','C','G','C','C','C','G','C','G','C','D','G','C','C','F','C']},
 // We Wish You a Merry Christmas (English traditional) — a waltz
 wish:{bpm:150,bar:6,mel:'G5:2 G5:1 A5:1 G5:1 F#5:1|E5:2 E5:2 E5:2|A5:2 A5:1 B5:1 A5:1 G5:1|F#5:2 D5:2 D5:2|B5:2 B5:1 C6:1 B5:1 A5:1|G5:2 E5:2 D5:1 D5:1|E5:2 A5:2 F#5:2|G5:4 D5:2',ch:['G','C','A','D','B','Em','C','G']},
 // Silent Night (F. Gruber, 1818) — 6/8
 silent:{bpm:132,bar:6,mel:'G5:3 A5:1 G5:2|E5:6|G5:3 A5:1 G5:2|E5:6|D6:4 D6:2|B5:6|C6:4 C6:2|G5:6|A5:4 A5:2|C6:3 B5:1 A5:2|G5:3 A5:1 G5:2|E5:6|A5:4 A5:2|C6:3 B5:1 A5:2|G5:3 A5:1 G5:2|E5:6|D6:4 D6:2|F6:3 D6:1 B5:2|C6:6|E6:6|C6:3 G5:1 E5:2|G5:3 F5:1 D5:2|C5:6|C5:6',ch:['C','C','C','C','G','G','C','C','F','F','C','C','F','F','C','C','G','G','C','C','C','G','C','C']},
 // Carol of the Bells (M. Leontovych, 1914) — the four-note ostinato, climbing
 bells:{bpm:168,bar:6,mel:'Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|D6:2 C6:1 D6:1 Bb5:2|D6:2 C6:1 D6:1 Bb5:2|D6:2 C6:1 D6:1 Bb5:2|D6:2 C6:1 D6:1 Bb5:2|F6:2 Eb6:1 F6:1 D6:2|F6:2 Eb6:1 F6:1 D6:2|C6:2 Bb5:1 C6:1 A5:2|C6:2 Bb5:1 C6:1 A5:2|G5:1 A5:1 Bb5:1 C6:1 D6:1 Eb6:1|D6:1 C6:1 Bb5:2 A5:2|G5:1 A5:1 Bb5:1 C6:1 D6:1 Eb6:1|D6:1 C6:1 Bb5:2 A5:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|Bb5:2 A5:1 Bb5:1 G5:2|G5:6',ch:['Gm','Gm','Gm','Gm','Gm','Gm','Gm','Gm','Bb','Bb','F','F','Eb','D','Eb','D','Gm','Gm','Gm','Gm']}
};
function carolParse(str){const out=[];let s=0;str.split('|').forEach(bar=>bar.trim().split(/\s+/).forEach(tok=>{const[n,d]=tok.split(':');if(n!=='R')out.push({s,m:nm(n),d:+d});s+=+d}));return{notes:out,len:s}}
function carolArr(k,o){const C=CAROLS[k],P=carolParse(C.mel),M={};P.notes.forEach(n=>M[n.s]=n);return{bpm:o.bpm||C.bpm,tick(t,s,sd){const ls=s%P.len,bar=(ls/C.bar|0),b=ls%C.bar,ch=CH[C.ch[bar%C.ch.length]]||CH.C,n=M[ls];
 if(n&&o.mel)o.mel(t,n.m,n.d*sd,b);if(o.acc)o.acc(t,ch,b,sd,bar,C.bar);if(AU.ex)AU.ex(t,{s,b,bl:C.bar,bar,bars:P.len/C.bar,rep:s/P.len|0,ch,n:n&&n.m,d:n&&n.d},sd)}}}
Object.assign(ARR,{
 // Christmas market in chapter 1: We Wish You a Merry Christmas as a music-box waltz
 town:carolArr('wish',{mel:(t,m)=>{INS.box(t,mf(m),.13);INS.bell(t,mf(m+12),.02)},acc:(t,ch,b)=>{if(b===0)INS.piano(t,mf(ch[0]-12),.11,1.2);if(b===2||b===4){INS.piano(t,mf(ch[1]),.04,.5);INS.piano(t,mf(ch[2]),.035,.5)}}}),
 // Albert Square festival: Jingle Bells swing with sleigh bells
 fest:carolArr('jingle',{bpm:120,mel:(t,m)=>{INS.box(t,mf(m),.13);INS.bell(t,mf(m+12),.022)},acc:(t,ch,b,sd)=>{SLEIGH(t,b%2?.05:.025);if(b===0||b===4)INS.kick(t,.36);if(b===2||b===6){SN(t,.07);INS.clap(t,.08)}if(b%2===0)INS.bass(t,mf(ch[b%4===0?0:2]-12),sd*1.6,.07);if(b===3||b===7)INS.piano(t,mf(ch[1]+12),.03,.4)}}),
 // arcade: Deck the Halls, bouncy
 arcade:carolArr('deck',{mel:(t,m)=>{INS.box(t,mf(m),.12);INS.piano(t,mf(m),.05,.5)},acc:(t,ch,b,sd)=>{INS.hat(t,b%2?.03:.045);if(b===0||b===4)INS.kick(t,.4);if(b===2||b===6)INS.clap(t,.1);if(b%2===0)INS.bass(t,mf(ch[0]-12),sd*.9,.09)}}),
 // homesick map & wish tree: Silent Night on a music box
 silent:carolArr('silent',{bpm:120,mel:(t,m,d)=>{INS.box(t,mf(m),.13);INS.lead(t,mf(m-12),d,.012)},acc:(t,ch,b,sd)=>{if(b===0){INS.pad(t,ch.map(f=>mf(f+12)),sd*6,.016);INS.piano(t,mf(ch[0]-12),.06,2.4)}if(b===3)INS.box(t,mf(ch[2]+12),.035)}}),
 // the heart of the clock: Carol of the Bells over a driving pulse
 bells:carolArr('bells',{mel:(t,m)=>{INS.bell(t,mf(m),.07);INS.piano(t,mf(m-12),.06,.5)},acc:(t,ch,b,sd,bar)=>{if(b===0)INS.kick(t,.42);if(b===3)INS.kick(t,.3);INS.hat(t,b%2?.025:.04);if(b===0)INS.bass(t,mf(ch[0]-12),sd*5,.1);if(bar>=8&&b===2)INS.tom(t,.14);if(b===0&&bar%2===0)INS.pad(t,ch.map(f=>mf(f)),sd*12,.018)}})
});
// original loops written for this game: one per mini-game, plus the ice lake, the kitchen and the archive
Object.assign(CAROLS,{
 candy:{bpm:128,bar:8,mel:'E5:1 G5:1 C6:2 G5:2 E5:2|F5:1 A5:1 C6:2 A5:2 F5:2|G5:2 B5:1 D6:1 G6:2 F6:1 E6:1|D6:4 G5:4|E5:1 G5:1 C6:2 G5:2 E5:2|F5:1 A5:1 D6:2 C6:2 A5:2|G5:2 E6:2 D6:1 C6:1 B5:1 D6:1|C6:6 R:2',ch:['C','F','G','G','C','F','G','C']},
 tiles:{bpm:112,bar:8,mel:'A5:2 C6:2 F6:2 E6:2|D6:2 C6:2 A5:4|Bb5:2 D6:2 G6:2 F6:2|E6:4 C6:4|A5:2 C6:2 F6:2 A6:2|G6:2 F6:2 D6:4|C6:2 Bb5:2 A5:2 G5:2|F5:6 R:2',ch:['F','Dm','Bb','C','F','Gm','C','F']},
 slither:{bpm:140,bar:8,mel:'A5:1 R:1 A5:1 C6:1 E6:2 D6:2|C6:1 B5:1 A5:2 E5:4|F5:1 R:1 F5:1 A5:1 C6:2 B5:2|A5:1 G5:1 E5:2 G5:4|A5:1 R:1 A5:1 C6:1 E6:2 G6:2|F6:1 E6:1 D6:2 C6:2 B5:2|C6:1 B5:1 A5:2 G#5:2 B5:2|A5:6 R:2',ch:['Am','Am','F','G','Am','Dm','E','Am']},
 spring:{bpm:120,bar:8,mel:'G5:1 R:1 B5:1 R:1 D6:2 B5:2|C6:1 R:1 E6:1 R:1 G6:4|F#6:2 E6:2 D6:2 C6:2|B5:2 A5:2 D6:4|G5:1 R:1 B5:1 R:1 D6:2 G6:2|E6:2 C6:2 A5:4|D6:2 F#5:2 A5:2 C6:2|B5:2 A5:2 G5:4',ch:['G','C','D','D','G','Am','D','G']},
 recall:{bpm:100,bar:6,mel:'E6:2 D6:1 C6:1 G5:2|A5:2 C6:2 E6:2|D6:4 G5:2|B5:2 D6:2 G6:2|E6:2 D6:1 C6:1 A5:2|F5:2 A5:2 C6:2|B5:2 D6:2 F6:1 E6:1|C6:6',ch:['C','Am','G','G','Am','F','G','C']},
 think:{bpm:96,bar:8,mel:'D6:2 A5:2 F5:2 A5:2|E6:2 A5:2 G5:2 A5:2|F6:2 D6:2 Bb5:2 D6:2|E6:4 C#6:4|D6:2 A5:2 F5:2 A5:2|G5:2 Bb5:2 D6:2 G6:2|F6:2 E6:2 D6:2 C#6:2|D6:8',ch:['Dm','A','Bb','A','Dm','Gm','A','Dm']},
 deal:{bpm:116,bar:8,mel:'C6:3 A5:1 F5:2 A5:2|Bb5:3 G5:1 E5:4|A5:3 F5:1 D5:2 F5:2|G5:2 Bb5:2 E6:4|F6:3 D6:1 Bb5:2 D6:2|C6:3 A5:1 F5:2 A5:2|G5:2 Bb5:2 A5:2 G5:2|F5:6 R:2',ch:['F','C','Dm','C','Bb','F','C','F']},
 crash:{bpm:152,bar:8,mel:'E5:1 E5:1 G5:1 E5:1 A5:2 G5:2|E5:1 E5:1 D5:1 E5:1 B4:4|E5:1 E5:1 G5:1 E5:1 A5:2 B5:2|C6:2 B5:2 A5:2 G5:2|E5:1 E5:1 G5:1 E5:1 A5:2 G5:2|E5:1 E5:1 D5:1 E5:1 B4:4|C5:2 D5:2 E5:2 G5:2|F#5:2 D#5:2 E5:4',ch:['Em','Em','Em','Am','Em','Em','C','B']},
 glass:{bpm:90,bar:6,mel:'B5:4 E6:2|D6:2 B5:2 G5:2|A5:4 F#5:2|G5:6|B5:4 E6:2|F#6:2 E6:2 D6:2|C6:2 B5:2 A5:2|B5:6',ch:['Em','G','D','Em','Em','Bm','Am','Em']},
 cook:{bpm:136,bar:8,mel:'D6:1 F#6:1 A6:2 F#6:1 D6:1 A5:2|B5:1 D6:1 G6:2 F#6:1 E6:1 D6:2|C#6:1 E6:1 A6:2 G6:1 F#6:1 E6:2|F#6:2 D6:2 A5:4|D6:1 F#6:1 A6:2 F#6:1 D6:1 A5:2|B5:1 D6:1 G6:2 B6:2 G6:2|A6:2 G6:2 F#6:2 E6:2|D6:6 R:2',ch:['D','G','A','D','D','G','A','D']},
 clue:{bpm:92,bar:8,mel:'E5:3 F5:1 E5:2 C5:2|D5:2 E5:2 A4:4|C5:3 D5:1 C5:2 A4:2|B4:6 R:2|E5:3 F5:1 E5:2 A5:2|G5:2 F5:2 E5:2 D5:2|C5:2 B4:2 G#4:2 B4:2|A4:6 R:2',ch:['Am','Am','F','E','Am','Dm','E','Am']}
});
Object.assign(ARR,{
 // match-3: bright chiptune pop
 candy:carolArr('candy',{mel:(t,m,d)=>{INS.lead(t,mf(m),d*.9,.035);INS.box(t,mf(m+12),.05)},acc:(t,ch,b,sd)=>{INS.hat(t,b%2?.025:.04);if(b===0||b===4)INS.kick(t,.42);if(b===2||b===6){INS.clap(t,.09);SN(t,.05)}INS.bass(t,mf(ch[b%4===3?2:0]-12),sd*.8,.09)}}),
 // link-up: calm, rolling piano
 tiles:carolArr('tiles',{mel:(t,m)=>{INS.piano(t,mf(m),.09,1.2);INS.bell(t,mf(m+12),.015)},acc:(t,ch,b,sd)=>{INS.piano(t,mf(ch[b%3]),.035,.6);if(b===0){INS.pad(t,ch.map(f=>mf(f+12)),sd*8,.012);INS.bass(t,mf(ch[0]-12),sd*6,.08)}if(b%2)INS.hat(t,.018)}}),
 // snake: minor, driving sixteenths
 slither:carolArr('slither',{mel:(t,m,d)=>{INS.lead(t,mf(m),d*.8,.04)},acc:(t,ch,b,sd,bar)=>{INS.bass(t,mf(ch[0]-12+(b%2?12:0)),sd*.7,.1);INS.hat(t,.03);INS.hat(t+sd/2,.018);if(b%4===0)INS.kick(t,.45);if(b%4===2){SN(t,.08);INS.snare(t,.08)}if(bar%4===3&&b>=6)INS.tom(t,.18)}}),
 // hop: springy staccato with a woodblock feel
 spring:carolArr('spring',{mel:(t,m)=>{INS.box(t,mf(m),.12);INS.piano(t,mf(m-12),.05,.3)},acc:(t,ch,b,sd)=>{if(b%2===0)INS.bass(t,mf(ch[b%4===0?0:2]-12),sd*.6,.1);if(b===0||b===4)INS.kick(t,.35);if(b===2||b===6)INS.clap(t,.08);if(b%2)nz(t,.03,.06,'bandpass',2400,AU.mus)}}),
 // memory: music-box waltz
 recall:carolArr('recall',{mel:(t,m)=>{INS.box(t,mf(m),.14);INS.bell(t,mf(m+12),.018)},acc:(t,ch,b,sd)=>{if(b===0){INS.piano(t,mf(ch[0]-12),.08,1.6);INS.pad(t,ch.map(f=>mf(f+12)),sd*6,.012)}if(b===2||b===4)INS.box(t,mf(ch[1]+12),.035)}}),
 // maths and riddles: a ticking, thinking loop
 think:carolArr('think',{mel:(t,m)=>{INS.piano(t,mf(m),.07,.9)},acc:(t,ch,b,sd)=>{nz(t,.02,b%2?.03:.05,'highpass',5000,AU.mus);if(b===0){INS.pad(t,ch.map(f=>mf(f)),sd*8,.016);INS.bass(t,mf(ch[0]-12),sd*7,.08)}if(b===4)INS.bass(t,mf(ch[2]-12),sd*3,.05)}}),
 // cards: lazy swing
 deal:carolArr('deal',{mel:(t,m,d)=>{INS.lead(t,mf(m),d*.9,.03);INS.piano(t,mf(m),.05,.6)},acc:(t,ch,b,sd)=>{INS.bass(t,mf(ch[b%4]||ch[0])-0,sd*.9,.08);if(b%2===0)nz(t,.08,.035,'highpass',6000,AU.mus);if(b%2)nz(t+sd*.33,.05,.025,'highpass',7000,AU.mus);if(b===2||b===6)INS.piano(t,mf(ch[1]+12),.035,.4)}}),
 // bumper cars: fast rock
 crash:carolArr('crash',{mel:(t,m,d)=>{INS.lead(t,mf(m),d*.85,.045);INS.lead(t,mf(m-12),d*.85,.025)},acc:(t,ch,b,sd)=>{INS.bass(t,mf(ch[0]-12),sd*.5,.12);INS.bass(t+sd/2,mf(ch[0]-12),sd*.4,.08);INS.hat(t,.04);if(b%4===0)INS.kick(t,.5);if(b===6)INS.kick(t+sd/2,.35);if(b%4===2){INS.snare(t,.12);SN(t,.08)}}}),
 // the frozen lake: glass bells
 glass:carolArr('glass',{mel:(t,m)=>{INS.bell(t,mf(m),.06);INS.box(t,mf(m),.06)},acc:(t,ch,b,sd)=>{if(b===0){INS.pad(t,ch.map(f=>mf(f+12)),sd*6,.02);INS.piano(t,mf(ch[0]-12),.05,2.4)}if(b===3)INS.bell(t,mf(ch[2]+24),.015)}}),
 // the kitchen: busy, bouncy
 cook:carolArr('cook',{mel:(t,m,d)=>{INS.box(t,mf(m),.11);INS.lead(t,mf(m-12),d*.8,.02)},acc:(t,ch,b,sd)=>{INS.hat(t,b%2?.025:.04);if(b===0||b===4)INS.kick(t,.4);if(b===2||b===6){INS.clap(t,.09);SLEIGH(t,.04)}if(b%2===0)INS.bass(t,mf(ch[b%4===0?0:1]-12),sd*1.4,.1)}}),
 // the archive: a slow, curious noir
 clue:carolArr('clue',{mel:(t,m,d)=>{INS.piano(t,mf(m),.08,1.4);INS.lead(t,mf(m+12),d,.01)},acc:(t,ch,b,sd)=>{if(b===0){INS.bass(t,mf(ch[0]-12),sd*3,.09);INS.pad(t,ch.map(f=>mf(f)),sd*8,.014)}if(b===4)INS.bass(t,mf(ch[2]-12),sd*3,.06);if(b%2)nz(t,.06,.02,'highpass',6000,AU.mus)}})
});
// boss: 4/4 synced to the heartbeat (2 beats per heartbeat)
const BOSSM=[['A4',2],['C5',2],['E5',4],['F5',2],['E5',2],['C5',4],['G5',2],['E5',2],['C5',2],['D5',2],['E5',8]];
const BOSSMEL={};(()=>{let s=0;BOSSM.forEach(([n,d])=>{BOSSMEL[s]=[nm(n),d];s+=d})})();
const BOSSCH=['Am','F','C','G'];
ARR.boss={bpm:140,lvl:1,tick(t,s,sd){const bar=(s/8|0)%4,b=s%8,ch=CH[BOSSCH[bar]],L=ARR.boss.lvl;
 if(b===0){INS.pad(t,ch.map(f=>mf(f)).concat(L>1?[mf(ch[0]+12)]:[]),sd*8,L>1?.03:.024);if(bar===0)INS.bell(t,mf(45),.09)}
 INS.bass(t,mf(ch[0]-12),sd*.9,b%2?.06:.1);
 if(b%2)INS.hat(t,.035);if(L>1&&(b===6||b===7))INS.tom(t,.22);
 const n=BOSSMEL[s%32];if(n){INS.lead(t,mf(n[0]),n[1]*sd,L>1?.05:.035);if(L>1)INS.lead(t,mf(n[0]-12),n[1]*sd,.025)}}};
AU.play=function(name,fade=.6){
 if(AU.override){if(name){AU.cur=name;AU.ext.play().catch(()=>{})}return}
 if(!AU.c){AU.want=name;return}
 if(AU.cur===name)return;AU.cur=name;const c=AU.c,g=AU.mus.gain;g.cancelScheduledValues(c.currentTime);
 if(!name){g.setTargetAtTime(0,c.currentTime,fade/4);AU.arr=null;return}
 AU.arr=ARR[name];AU.nt=c.currentTime+.1;AU.st=0;g.setValueAtTime(g.value,c.currentTime);g.linearRampToValueAtTime(.6,c.currentTime+fade);
};
AU.cut=function(){if(AU.override){AU.ext.pause();return}if(!AU.c)return;AU.cur='';AU.arr=null;const g=AU.mus.gain;g.cancelScheduledValues(AU.c.currentTime);g.setTargetAtTime(0,AU.c.currentTime,.03)};
AU.wind=function(v){if(AU.c)AU.windG.gain.setTargetAtTime(v,AU.c.currentTime,.8)};
AU.note=function(ins,m,v){if(AU.ok())INS[ins](AU.c.currentTime+.01,mf(m),v)};
// heartbeat clock (shared by audio and gameplay)
const HB={on:false,period:.86,next:0,list:[],vol:1,clk:'p'};
HB.start=function(period,t0){HB.on=true;HB.period=period;HB.clk=AU.ok()?'a':'p';HB.next=t0!==undefined?t0:AU.now()+.3;HB.list=[]};
HB.stop=()=>{HB.on=false};
HB.nearest=function(){const now=AU.now()-(AU.c&&AU.c.outputLatency?AU.c.outputLatency:0)-(G.lat||0);let best=1e9,bt=0;for(const b of HB.list.concat([HB.next])){const d=now-b;if(Math.abs(d)<Math.abs(best)){best=d;bt=b}}return{d:best,t:bt}};
HB.phase=function(){const now=AU.now();return clamp((HB.next-now)/HB.period,0,1)};
HB.pollP=function(){if(!HB.on||HB.clk!=='p')return;const now=AU.now();while(HB.next<now+.05){HB.list.push(HB.next);if(HB.list.length>8)HB.list.shift();HB.next+=HB.period}};
AU.sched=function(){const c=AU.c;if(!c||c.state!=='running')return;const ahead=c.currentTime+.15;
 const A=AU.arr;if(A){const sd=A===ARR.boss?HB.period/4:60/A.bpm/2;let guard=0;while(AU.nt<ahead&&guard++<32){if(AU.nt>=c.currentTime-.05)try{A.tick(AU.nt,AU.st,sd)}catch(e){}AU.nt+=sd;AU.st++}}
 if(HB.on&&HB.clk==='a'){let guard=0;while(HB.next<ahead&&guard++<8){if(HB.next>c.currentTime-.05)INS.heart(HB.next,HB.vol);HB.list.push(HB.next);if(HB.list.length>8)HB.list.shift();HB.next+=HB.period}}};
AU.bossSync=function(){if(AU.override){AU.ext.play().catch(()=>{});return}if(!AU.c)return;AU.cur='boss';AU.arr=ARR.boss;AU.nt=HB.next;AU.st=0;const g=AU.mus.gain;g.cancelScheduledValues(AU.c.currentTime);g.setTargetAtTime(.6,AU.c.currentTime,.2)};
// sfx
// recorded foley (Kenney RPG Audio, CC0) for the sounds a synth can't fake well; synth stays as the fallback
AU.smp={};AU.loadSmp=function(){if(AU._smpL||!window.K_SFX||!AU.c)return;AU._smpL=1;
 for(const k in window.K_SFX)fetch(window.K_SFX[k]).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AU.c.decodeAudioData(b,ok,no))).then(buf=>{const base=k.replace(/\d+$/,'');(AU.smp[base]=AU.smp[base]||[]).push(buf)}).catch(()=>{})};
AU.ps=function(base,v,rate=1){const L=AU.smp[base];if(!L||!L.length||!AU.ok())return false;const s=AU.c.createBufferSource();s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=rate*(.94+Math.random()*.12);const g=AU.c.createGain();g.gain.value=v;s.connect(g);g.connect(AU.sfxG);s.start();return true};
const SMP={hit:['hit',.9,1],kill:['hit',1,.85],pickup:['pickup',.9,1],land:['drop',.45,1],gate:['gate',.9,1],coin:['coin',.8,1],step:['step',.32,1],slash:['slash',.55,1.1],door:['door',.7,1],doorClose:['door',.7,.9],page:['page',.6,1],creak:['creak',.6,1],pot:['pot',.55,1],equip:['belt',.8,1],click:['click',.6,1],push:['pot',.4,1.2],uiHover:['uiHover',.28,1],uiClick:['uiClick',.55,1],uiOpen:['uiOpen',.5,1],uiClose:['uiClose',.5,1],uiOk:['uiOk',.6,1],uiErr:['uiErr',.55,1],uiToggle:['uiToggle',.5,1],uiBack:['uiBack',.5,1],uiSelect:['uiSelect',.5,1],uiPop:['uiPop',.5,1],uiGlass:['uiGlass',.6,1],uiDrop:['uiDrop',.5,1],uiQ:['uiQ',.5,1],uiScroll:['uiScroll',.4,1],uiBong:['uiBong',.55,1]};
const SMPONLY={uiHover:1,uiClick:1,uiOpen:1,uiClose:1,uiOk:1,uiErr:1,uiToggle:1,uiBack:1,uiSelect:1,uiPop:1,uiGlass:1,uiDrop:1,uiQ:1,uiScroll:1,uiBong:1,hit:1,pickup:1,land:1,gate:1,coin:1,step:1,slash:1,door:1,doorClose:1,page:1,creak:1,pot:1,equip:1,click:1,push:1};
AU.sfx=function(n,v=1){if(!AU.ok())return;const sm=SMP[n];if(sm&&AU.ps(sm[0],sm[1]*v,sm[2])&&SMPONLY[n])return;const t=AU.c.currentTime+.005,D=AU.sfxG;
 switch(n){
 case'jump':vo('square',380,t,.09,.05*v,D,.003,720);break;
 case'bubble':vo('sine',mf(72+v),t,.13,.07,D,.002,mf(86+v));vo('triangle',mf(91+v),t+.02,.06,.02,D,.001);break;
 case'laser':vo('sawtooth',mf(96),t,.35,.05*v,D,.003,mf(60));nz(t,.3,.1*v,'bandpass',4000,D,800,3);vo('square',mf(84),t,.2,.025*v,D,.002,mf(108));break;
 case'rainbow':for(let i=0;i<14;i++)vo('sine',mf(72+i*2+(i%3)),t+i*.03,.35,.035*v,D,.002);nz(t,.6,.06*v,'highpass',6000,D);break;
 case'crack':nz(t,.07,.25*v,'highpass',3000,D);nz(t+.03,.12,.15*v,'bandpass',1800,D,600,4);vo('triangle',1600,t,.05,.03*v,D,.001,900);break;
 case'charge':vo('triangle',mf(72),t,.3,.05*v,D,.01,mf(96));[0,4,7].forEach((k,i)=>vo('sine',mf(88+k),t+.18+i*.04,.4,.03*v,D,.002));break;
 case'pop':vo('sine',520+Math.random()*120,t,.09,.09*v,D,.002,1400);nz(t,.04,.08*v,'bandpass',3000,D);break;
 case'combo':{const k=Math.min(8,Math.max(1,Math.round(v)));[0,4,7,12].slice(0,2+Math.min(2,k>>1)).forEach((s,i)=>vo('square',mf(72+k+s),t+i*.05,.18,.035,D,.002));vo('triangle',mf(84+k),t+.2,.35,.05,D,.002);break}
 case'praise':{const k=Math.min(5,Math.max(2,Math.round(v)));const arp=[[0,4,7],[0,4,7,12],[0,4,7,12,16],[0,4,7,12,16,19]][k-2];arp.forEach((s2,i)=>{vo('triangle',mf(76+s2),t+i*.06,.3,.06,D,.003);vo('sine',mf(88+s2),t+i*.06,.22,.025,D,.002)});const e=t+arp.length*.06;vo('square',mf(88+(k>=4?7:4)),e,.5,.035,D,.004);vo('triangle',mf(76+12),e,.6,.05,D,.004);if(k>=3)for(let i=0;i<8;i++)vo('sine',mf(96+((i*5)%12)),e+.05+i*.04,.18,.02,D,.001);if(k>=4){nz(e,.5,.08,'highpass',5000,D);vo('sawtooth',mf(52),e,.5,.03,D,.01,mf(64))}if(k>=5){[0,4,7,12].forEach((s2,i)=>vo('square',mf(64+s2),e+.25,.8,.025,D,.01));nz(e+.2,.9,.06,'bandpass',2500,D,8000,1)}break}
 case'swish':nz(t,.16,.12*v,'bandpass',1800,D,5200,2);break;
 case'whoosh':nz(t,.35,.16*v,'bandpass',600,D,3200,1.5);break;
 case'thud':vo('sine',120,t,.2,.3*v,D,.002,45);nz(t,.08,.15*v,'lowpass',400,D);break;
 case'impact':vo('sine',160,t,.3,.45*v,D,.001,40);nz(t,.18,.35*v,'lowpass',1600,D,200);nz(t,.06,.15*v,'highpass',3000,D);break;
 case'chop':nz(t,.05,.22*v,'bandpass',2600,D);vo('square',240,t,.04,.04*v,D,.001,120);break;
 case'sizzle':nz(t,.5,.06*v,'highpass',5000,D,8000);break;
 case'ding':vo('sine',mf(88),t,1.1,.07*v,D,.002);vo('sine',mf(100),t,.7,.025*v,D,.002);break;
 case'tick':vo('square',1800,t,.02,.03*v,D,.001);break;
 case'link':[0,7].forEach((k,i)=>vo('triangle',mf(79+k),t+i*.05,.25,.06*v,D,.002));nz(t,.1,.06*v,'highpass',6000,D);break;
 case'flip':nz(t,.06,.14*v,'bandpass',4200,D,1200,1.5);vo('sine',900,t,.04,.02*v,D,.001,600);break;
 case'bounce':vo('sine',300,t,.16,.12*v,D,.002,700);break;
 case'sparkle':[0,5,9,12,16].forEach((k,i)=>vo('sine',mf(91+k),t+i*.035,.4,.025*v,D,.002));break;
 case'win':[0,4,7,12,16,19,24].forEach((k,i)=>vo('triangle',mf(72+k),t+i*.07,.7,.05*v,D,.002));INS.kick&&vo('sine',150,t,.22,.3*v,D,.002,38);break;
 case'lose':[7,4,0,-5].forEach((k,i)=>vo('triangle',mf(72+k),t+i*.16,.5,.05*v,D,.003));break;
 case'serve':[0,7,12].forEach((k,i)=>vo('sine',mf(84+k),t+i*.06,.6,.06*v,D,.002));nz(t,.25,.06*v,'highpass',7000,D);break;
 case'jump2':vo('triangle',620,t,.14,.09*v,D,.003,1250);vo('sine',1250,t+.04,.2,.03*v,D);break;
 case'dash':nz(t,.2,.25*v,'bandpass',2600,D,500,1.2);break;
 case'land':nz(t,.05,.12*v,'lowpass',500,D);break;
 case'shoot':vo('triangle',990,t,.07,.05*v,D,.002,1480);break;
 case'hit':nz(t,.1,.2*v,'bandpass',1200,D);vo('square',220,t,.1,.04*v,D,.002,90);break;
 case'hurt':vo('sawtooth',330,t,.25,.08*v,D,.003,90);nz(t,.15,.2*v,'lowpass',900,D);break;
 case'kill':vo('sine',1320,t,.4,.05*v,D,.002,660);nz(t,.25,.15*v,'highpass',2500,D);break;
 case'pickup':[0,4,7,12].forEach((k,i)=>vo('sine',mf(84+k),t+i*.07,.8,.06*v,D,.002));break;
 case'crumble':nz(t,.35,.25*v,'lowpass',700,D,160);break;
 case'toll':[1,2.76,5.4].forEach((r,i)=>vo('sine',mf(43)*r,t,4/(i+1),.2*v/(i+1),D,.002));break;
 case'joint':[0,7,12,16,19].forEach((k,i)=>vo('sine',mf(69+k),t+i*.02,1.4,.07*v,D,.002));nz(t,.6,.3*v,'bandpass',1800,D,5000,.8);break;
 case'perfect':[0,4,7,12].forEach((k,i)=>vo('triangle',mf(81+k),t+i*.04,.6,.05*v,D,.002));break;
 case'miss':vo('triangle',200,t,.15,.06*v,D,.003,150);break;
 case'push':nz(t,.22,.25*v,'bandpass',900,D,3000);break;
 case'block':vo('sine',1800,t,.08,.05*v,D,.001,2400);break;
 case'blip':vo('sine',v,t,.035,.018,D,.002);break;
 case'crash':nz(t,.5,.4*v,'lowpass',1200,D,120);vo('sine',90,t,.3,.25*v,D,.002,40);break;
 case'photo':nz(t,.03,.3*v,'highpass',3000,D);nz(t+.08,.03,.25*v,'highpass',3000,D);break;
 case'rumble':nz(t,3.5,.5*v,'lowpass',180,D,60);break;
 case'horn':vo('sawtooth',mf(57),t,1.3,.05*v,D,.05);vo('sawtooth',mf(61),t,1.3,.04*v,D,.05);break;
 case'boom':nz(t,1.2,.5*v,'lowpass',800,D,60);vo('sine',70,t,.8,.4*v,D,.002,30);break;
 case'gate':nz(t,.6,.2*v,'bandpass',300,D,120,2);vo('square',90,t,.5,.03*v,D,.01,70);break;
 case'shield':vo('sine',520,t,.5,.05*v,D,.01,1040);break;
 case'break':nz(t,.5,.3*v,'highpass',2000,D,400);[0,3,7].forEach((k,i)=>vo('triangle',mf(88-k*2),t+i*.05,.3,.04*v,D));break;
 }};

// ---- player-supplied music (kept only in this browser) ----
const MUSIC={urls:{},names:{},slot:null};
const MSLOTS=[['title','标题画面'],['c1','第 1 章 · 末班车'],['c2','第 2 章 · 屋顶狂奔'],['c3','第 3 章 · 失控的雪橇'],['c4','第 4 章 · 失散'],['c5','第 5 章 · 共享心跳'],['c6','第 6 章 · 在雪融化之前']];
AU.ext=new Audio();AU.ext.loop=true;AU.ext.volume=.75;AU.override=false;
AU.applyVol=function(){const v=(typeof G!=='undefined'&&G.vol)||{m:1,s:1};if(AU.vm){AU.vm.gain.value=v.m*v.m;AU.vs.gain.value=v.s*v.s}if(AU.windG&&AU.windG._u===undefined){}AU.ext.volume=.75*v.m*v.m};
AU.setVol=function(k,x){if(typeof G==='undefined')return;G.vol=G.vol||{m:1,s:1};G.vol[k]=Math.max(0,Math.min(1,x));save();AU.applyVol()};
AU.useCustom=function(slot){MUSIC.slot=slot;const u=MUSIC.urls[slot];
 if(u){AU.override=true;AU.arr=null;if(AU.c){const g=AU.mus.gain;g.cancelScheduledValues(AU.c.currentTime);g.setTargetAtTime(0,AU.c.currentTime,.1)}if(AU.ext.dataset.k!==slot){AU.ext.dataset.k=slot;AU.ext.src=u}AU.ext.play().catch(()=>{})}
 else{AU.override=false;AU.ext.pause();AU.cur=''}};
const MDB={db:null};
function mdbOpen(){return new Promise(res=>{try{const r=indexedDB.open('btsm-music',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>{MDB.db=r.result;res(r.result)};r.onerror=()=>res(null)}catch(e){res(null)}})}
async function mdbLoad(){const db=await mdbOpen();if(!db)return;try{const st=db.transaction('m','readonly').objectStore('m');
 await Promise.all(MSLOTS.map(([k])=>new Promise(r=>{const q=st.get(k);q.onsuccess=()=>{const v=q.result;if(v&&v.blob){MUSIC.urls[k]=URL.createObjectURL(v.blob);MUSIC.names[k]=v.name}r()};q.onerror=()=>r()})))}catch(e){}}
function mdbPut(k,blob,name){try{if(!MDB.db)return;const st=MDB.db.transaction('m','readwrite').objectStore('m');if(blob)st.put({blob,name},k);else st.delete(k)}catch(e){}}
function buildMusic(){const box=$('#mpanel .rows');box.innerHTML='';
 MSLOTS.forEach(([k,label])=>{const row=document.createElement('div');row.className='row';
  const t=document.createElement('div');t.className='lb';const b=document.createElement('b');b.textContent=label;const nm=document.createElement('span');nm.textContent=MUSIC.names[k]||'默认配乐';t.appendChild(b);t.appendChild(nm);row.appendChild(t);
  const lab=document.createElement('label');lab.className='btn';lab.textContent='选择文件';const inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.hidden=true;lab.appendChild(inp);row.appendChild(lab);
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;if(MUSIC.urls[k])URL.revokeObjectURL(MUSIC.urls[k]);MUSIC.urls[k]=URL.createObjectURL(f);MUSIC.names[k]=f.name;mdbPut(k,f,f.name);if(AU.ext.dataset.k===k)AU.ext.dataset.k='';AU.init();if(MUSIC.slot===k)AU.useCustom(k);buildMusic()};
  if(MUSIC.urls[k]){const c=document.createElement('button');c.className='btn';c.textContent='恢复默认';c.onclick=()=>{URL.revokeObjectURL(MUSIC.urls[k]);delete MUSIC.urls[k];delete MUSIC.names[k];mdbPut(k,null);if(MUSIC.slot===k){AU.useCustom(k);if(k==='title')AU.play('title')}buildMusic()};row.appendChild(c)}
  box.appendChild(row)})}
