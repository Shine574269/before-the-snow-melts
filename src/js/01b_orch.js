// ===== real instruments: a small orchestra of recorded samples (VSCO 2 Community Edition, CC0) =====
// One packed file, assets/audio/orchestra.bin = [u32 header length][JSON list][mp3 files]. Loaded after the first sound is allowed;
// until it arrives (or if it can't be fetched, e.g. the page is opened from disk) every instrument falls back to the synth in 01_audio.js.
const ORC={b:{},ready:false,_l:0,syn:{candy:1,slither:1,crash:1}};
ORC.load=function(){if(ORC._l||!AU.c||location.protocol==='file:')return;ORC._l=1;const c=AU.c;
 fetch('assets/audio/orchestra.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(async ab=>{
  const n=new DataView(ab).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,n)));let o=4+n;const jobs=list.map(e=>{const a=ab.slice(o,o+e.n);o+=e.n;return{e,a}});
  const one=async({e,a})=>{const buf=await new Promise((ok,no)=>c.decodeAudioData(a,ok,no));const d=buf.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.012)i++;(ORC.b[e.i]=ORC.b[e.i]||[]).push({m:e.m,buf,on:Math.max(0,i-40)/buf.sampleRate})};
  for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(j=>one(j).catch(()=>{}))); // a few at a time: phones stutter if everything decodes at once
  ORC.ready=!!(ORC.b.piano&&ORC.b.strings)}).catch(()=>{ORC._l=2})};
// level and place on the stage of each instrument: [gain, pan, reverb send]
const OG={piano:[.62,-.08,.5],glock:[.42,.22,.9],marimba:[.6,.25,.5],harp:[.6,-.35,.8],strings:[1.15,-.3,.8],cello:[1.2,.35,.6],violin:[.9,-.12,.9],pizz:[.55,-.25,.6],cb:[.85,.3,.3],flute:[.75,.12,.9],clar:[.75,.2,.7],horn:[.9,.4,.9],
 bd:[.8,0,.25],bdL:[.9,0,.6],sn:[.6,.1,.4],snL:[.6,.1,.5],tamb:[.5,.3,.4],tambs:[.4,.3,.3],sleigh:[.55,.3,.4],sleighs:[.4,.3,.5],tri:[.35,-.3,.5],triO:[.3,-.3,.8],btree:[.4,.1,.9],swell:[.5,0,.6],crash:[.4,0,.7],gong:[.55,0,.8],timp:[.8,.15,.6],clave:[.4,.2,.4]};
// recorded notes are quieter than the synth in sparse pieces; bring each tune back to the level it had (measured)
const OMK={title:2,meet:1.95,resolve:1.35,ending:1.6,farewell:2.8,journey:2.4,town:1.9,mirror:1.35,glass:2,recall:2.2,silent:2.1,tiles:1.2,run:.92,boss:.9};
const f2m=f=>69+12*Math.log2(f/440);
ORC.p=function(inst,t,m,dur,v,o){const L=ORC.b[inst];if(!L||!L.length)return false;const c=AU.c,g0=OG[inst]||[1,0,.5];o=o||{};
 let s=L[0];if(m)for(const x of L)if(Math.abs(x.m-m)<Math.abs(s.m-m))s=x;if(!m&&L.length>1)s=L[Math.random()*L.length|0];
 const src=c.createBufferSource(),g=c.createGain();src.buffer=s.buf;const r=m?Math.pow(2,(m-s.m)/12):(o.rate||1);src.playbackRate.value=r;
 const vol=v*g0[0]*(o.sfx?1:OMK[AU.cur]||1),att=o.att||.004,rel=o.rel||.22,avail=(s.buf.duration-s.on)/r,end=Math.min(dur,avail);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);
 if(o.swell){g.gain.setValueAtTime(vol*.55,t+att);g.gain.linearRampToValueAtTime(vol,t+end*.55)}
 g.gain.setValueAtTime(vol,t+Math.max(att,end*(o.swell?.6:1)));g.gain.linearRampToValueAtTime(0,t+Math.max(att,end)+rel);
 src.connect(g);let out=g;if(c.createStereoPanner&&g0[1]){const p=c.createStereoPanner();p.pan.value=g0[1];g.connect(p);out=p}
 if(o.sfx)out.connect(AU.sfxG);else{out.connect(AU.mus);const w=c.createGain();w.gain.value=g0[2];out.connect(w);w.connect(AU.rev)}
 src.start(t,s.on);src.stop(t+end+rel+.05);return true};
// --- the synth instruments keep their names; when the samples are in, the recorded instrument plays instead ---
(()=>{const S=Object.assign({},INS),synth=()=>!ORC.ready||ORC.syn[AU.cur];ORC.S=S;
 INS.box=(t,f,v=.16)=>{if(!ORC.ready)return S.box(t,f,v);const m=f2m(f);ORC.p('glock',t,m,1.6,v*1.5);if(m<92)ORC.p('harp',t,m,1.4,v*.9)};
 INS.piano=(t,f,v=.14,d=1.8)=>{if(!ORC.ready)return S.piano(t,f,v,d);ORC.p('piano',t,f2m(f),d*.75,v*1.9,{rel:.45})};
 INS.bell=(t,f,v=.1)=>{const m=f2m(f);if(!ORC.ready||m<62)return S.bell(t,f,v);ORC.p('glock',t,m,2.4,v*1.9)};
 INS.pad=(t,fs,dur,v=.035)=>{if(synth())return S.pad(t,fs,dur,v);fs.forEach((f,i)=>{const m=f2m(f);ORC.p(m<57?'cello':'strings',t,m,dur,v*4.2,{att:Math.min(.45,dur*.25),rel:.5})})};
 INS.lead=(t,f,dur,v=.06)=>{if(synth())return S.lead(t,f,dur,v);const m=f2m(f),k=ORC.leadOf[AU.cur]||'violin';ORC.p(k,t,m,dur,v*5,{att:.05,rel:.2})};
 INS.bass=(t,f,dur,v=.13)=>{if(synth())return S.bass(t,f,dur,v);let m=f2m(f);ORC.p('cb',t,m,Math.max(.35,dur),v*2.4,{rel:.15});if(dur>.7)ORC.p('cello',t,m<36?m+12:m,dur,v*.9,{att:.08})};
 INS.kick=(t,v=.5)=>{if(synth())return S.kick(t,v);ORC.p('bd',t,0,1,v*1.3)};
 INS.snare=(t,v=.22)=>{if(!ORC.ready)return S.snare(t,v);ORC.p('snL',t,0,.5,v*1.6)};
 INS.tom=(t,v=.3)=>{if(!ORC.ready)return S.tom(t,v);ORC.p('timp',t,0,1.6,v*1.7,{rate:.94+Math.random()*.08})};
 INS.brush=(t,v)=>{if(!ORC.ready)return nz(t,.09,v,'bandpass',1800,AU.mus);ORC.p('sn',t,0,.4,v*3.2)};
 // on the concert stage nothing is synthetic any more: sleigh bells keep the quick beat, a tambourine claps
 INS.hat=(t,v=.05)=>{if(AU.cur!=='concert'||!ORC.ready)return S.hat(t,v);ORC.p('sleigh',t,0,.12,v*4,{rel:.08,rate:1.05+Math.random()*.05})};
 INS.clap=(t,v=.2)=>{if(AU.cur!=='concert'||!ORC.ready)return S.clap(t,v);ORC.p('tamb',t,0,.4,v*1.5)};
 INS.sleigh=(t,v)=>{if(!ORC.ready)return nz(t,.04,v,'highpass',9000,AU.mus);ORC.p('sleigh',t,0,.6,v*4.5,{rate:.97+Math.random()*.06})};
})();
ORC.leadOf={sled:'horn',run:'violin',train:'horn',dungeon:'horn',silent:'violin',deal:'clar',cook:'clar',clue:'flute',boss:'violin',resolve:'violin'};
// --- extra players: the same tune comes round again and again, so each pass adds a layer and phrases get a proper turn-around ---
const OSTY={title:'ballad',meet:'ballad',resolve:'ballad',ending:'ballad',farewell:'soft',lab:'lofi',town:'waltz',fest:'party',arcade:'party',silent:'soft',journey:'soft',run:'drive',sled:'drive',train:'drive',dungeon:'dark',bells:'dark',mirror:'mist',glass:'mist',night:'mist',clue:'mist',recall:'soft',tiles:'soft',think:'mist',deal:'waltz',cook:'party',spring:'party'};
// x: {s step, b step in bar, bl bar length, bar, bars, rep, ch chord, n melody note, d its length in steps}
AU.ex=function(t,x,sd){if(!ORC.ready)return;const st=OSTY[AU.cur];if(!st)return;const {b,bl,bar,bars,rep,ch,n,d}=x,half=bar>=bars/2,full=rep>0,up=k=>ch[k%3]+12*(1+(k/3|0)),bs=bl*sd,last=bar===bars-1,P=ORC.p;
 const under=m=>{let best=m-4;for(let k=-1;k<4;k++)for(const c of ch){const q=c+12*k;if(q<m-2&&q>m-10&&(best===m-4||q>best))best=q}return best};
 const gliss=v=>{for(let i=0;i<9;i++)P('harp',t+i*sd*.32,up(i),1.6,v*(.6+i*.05))};
 if(st==='ballad'){
  if(b===0&&(half||full)){P('strings',t,ch[1]+12,bs,.085,{att:.5,rel:.7,swell:1});P('strings',t,ch[2]+12,bs,.075,{att:.5,rel:.7,swell:1});P('cello',t,ch[0]-12<36?ch[0]:ch[0]-12,bs,.1,{att:.3,rel:.6})}
  if(n&&full)P('violin',t,n,d*sd,half?.12:.08,{att:.07,rel:.3});if(n&&full&&half&&d>=2)P('violin',t,under(n),d*sd,.06,{att:.09,rel:.3});
  if(b===0&&full&&half&&bar%2===0)P('horn',t,ch[2],bs*2,.05,{att:.4,rel:.8});
  if(b===bl/2&&(last||bar===bars/2-1))gliss(.12);if(last&&b===0&&!full)P('swell',t,0,bs,.12,{rate:1});
  if(bar===0&&b===0&&full)P('triO',t,0,2,.2)}
 else if(st==='soft'){
  if(b===0&&(half||full)){P('strings',t,ch[0]+24,bs,.04,{att:.6,rel:.8});P('strings',t,ch[1]+12,bs,.05,{att:.6,rel:.8})}
  if(b%2===0&&full)P('harp',t,up((b/2)%5),1.5,.07);if(n&&full&&half)P('flute',t,n,d*sd,.055,{att:.08,rel:.3});if(last&&b===bl/2)P('btree',t,0,3,.09)}
 else if(st==='lofi'){if(b===0&&full)P('strings',t,ch[1]+12,bs,.04,{att:.5,rel:.7});if(n&&full&&half)P('clar',t,n-12,d*sd,.07,{att:.05,rel:.2})}
 else if(st==='waltz'||st==='party'){
  const w=st==='waltz'&&bl===6;if(w?(b===2||b===4):b%2===1){P('pizz',t,ch[1]+12,.5,.12);P('pizz',t,ch[2]+12,.5,.1)}
  if(b===0)P('cb',t,ch[0]-12<36?ch[0]:ch[0]-12,.8,.16);if(n&&full)P('flute',t,n+(n<79?12:0),d*sd*.85,.05,{att:.03,rel:.12});if(n&&half)P('clar',t,under(n),d*sd*.9,.07,{att:.03,rel:.12});
  if(full&&half&&b===0)P('horn',t,ch[0]+12>62?ch[0]:ch[0]+12,bs*.9,.05,{att:.06});if(w&&b===0)P('tri',t,0,.5,.12);if(!w&&full&&b%2===0)P('tamb',t,0,.4,b%4?.09:.05);
  if(last&&b===bl/2){P('btree',t,0,2.5,.12);P('sleighs',t,0,bs/2,.12)}if(bar===0&&b===0&&full)P('crash',t,0,2.5,.12)}
 else if(st==='drive'||st==='dark'){const dk=st==='dark';
  if(half||full||dk)P(b%2?'pizz':'cello',t,(b%2?ch[(b>>1)%3]+12:ch[0]),sd*.55,b%3?.12:.17,{att:.012,rel:.07});
  if(n&&full)P(dk?'violin':'horn',t,dk?n:(n-12),d*sd*.9,.075,{att:.04,rel:.15});if(n&&(half||full))P('violin',t,n,d*sd*.9,.09,{att:.04,rel:.15});
  if(b===0&&full){P('strings',t,ch[1]+12,bs,.06,{att:.12,rel:.3});P('strings',t,ch[2]+12,bs,.055,{att:.12,rel:.3});if(half)P('horn',t,ch[2],bs,.07,{att:.08,rel:.3})}
  if(b===0&&bar%4===0)P('bdL',t,0,1.6,.3);if(last&&b>=bl-2){P('timp',t,0,1,.2);P('timp',t+sd/2,0,1,.25)}
  if(last&&b===0)P('swell',t,0,bs,.18,{rate:1.2});if(bar===0&&b===0&&x.s>0)P('crash',t,0,3,.22)}
 else if(st==='mist'){
  if(b%2===0&&(half||full))P('harp',t,up([0,2,4,3,1,2,4,5][(b/2+bar)%8]),1.8,.075);
  if(b===0){P('strings',t,ch[2]+24,bs,.022,{att:.8,rel:1});P('cello',t,ch[0],bs,.05,{att:.6,rel:.9});if(bar===0)P('gong',t,0,4.4,.08)}
  if(n&&full&&d>=2)P('flute',t,n,d*sd,.045,{att:.1,rel:.35});if(last&&b===0)P('triO',t,0,2,.14)}
};
// boss: strings and brass on top of the heartbeat groove
{const T=ARR.boss.tick;ARR.boss.tick=function(t,s,sd){T(t,s,sd);if(!ORC.ready)return;const bar=(s/8|0)%4,b=s%8,ch=CH[BOSSCH[bar]],L=ARR.boss.lvl,P=ORC.p,hot=L>1||(s/32|0)%2===1;
 P('cello',t,ch[0]+(b%4===3?12:0),sd*.6,b%4?.13:.2,{att:.01,rel:.06});if(b===0){P('horn',t,ch[0]+12>62?ch[0]:ch[0]+12,sd*7,.08,{att:.05,rel:.3});if(hot)P('strings',t,ch[2]+12,sd*8,.08,{att:.1,rel:.3})}
 if(hot&&b%2===0)P('strings',t,ch[(b>>1)%3]+24,sd*1.4,.06,{att:.02,rel:.1});if(b===0&&bar===0){P('bdL',t,0,1.8,.4);P('crash',t,0,3,.2)}if(bar===3&&b>=4)P('timp',t,0,1,.12+.04*(b-4));if(bar===3&&b===0)P('swell',t,0,sd*8,.2,{rate:1.3})}}
// --- effects: a recorded layer over the synth ones ---
const OSF={win:(t,P)=>{P('btree',t,0,3,.5);[60,64,67,72,76,79,84].forEach((m,i)=>P('harp',t+i*.06,m,2,.35));P('crash',t+.42,0,3,.35);P('strings',t+.42,76,1.6,.35,{att:.05,rel:.6});P('strings',t+.42,67,1.6,.35,{att:.05,rel:.6})},
 pickup:(t,P)=>[84,88,91,96].forEach((m,i)=>P('glock',t+i*.06,m,1.4,.3)),sparkle:(t,P)=>P('btree',t,0,1.6,.3,{rate:1.15}),perfect:(t,P)=>[81,85,88].forEach((m,i)=>P('glock',t+i*.035,m,1.2,.22)),ding:(t,P)=>P('triO',t,0,1.8,.5),
 joint:(t,P)=>{P('crash',t,0,3,.4);P('bdL',t,0,1.6,.5);[57,64,69,76].forEach((m,i)=>P('strings',t,m,1.1,.35,{att:.03,rel:.5}))},boom:(t,P)=>{P('bdL',t,0,2,.9);P('gong',t,0,3,.25,{rate:.8})},impact:(t,P)=>P('bdL',t,0,1,.7,{rate:1.15}),
 crash:(t,P)=>P('timp',t,0,1.2,.6,{rate:.8}),toll:(t,P)=>P('gong',t,0,4.4,.6,{rate:.75}),lose:(t,P)=>[60,57,53].forEach((m,i)=>P('cello',t+i*.22,m-12,.5,.5,{att:.03})),break:(t,P)=>P('triO',t,0,1,.4,{rate:1.3}),shield:(t,P)=>P('triO',t,0,1.6,.3,{rate:.8})};
{const F=AU.sfx;AU.sfx=function(n,v=1){F(n,v);const L=OSF[n];if(L&&ORC.ready&&AU.ok())L(AU.c.currentTime+.005,(i,t,m,d,g,o)=>ORC.p(i,t,m,d,g*Math.min(1.3,v),Object.assign({sfx:1},o)))}}
// a warmer hall: the high end dies away first, like a real room
{const I=AU.init;AU.init=function(){const fresh=!AU.c;I();const c=AU.c;if(!c||!fresh)return;const len=c.sampleRate*2.8|0,ib=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const k=i/len,a=.75-.68*Math.min(1,k*1.6);lp+=a*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-k,3)*(i<c.sampleRate*.012?i/(c.sampleRate*.012):1)}}AU.rev.buffer=ib;ORC.load()}}
