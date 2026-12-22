// ===== quick-time challenges for the "reach out and help" moments =====
// modes: 'seq'    press the shown keys in order before time runs out (a wrong key restarts the sequence)
//        'tug'    alternate two keys fast to pull; the bar slides back if you stop
//        'timing' press the shown key when the shrinking ring meets the circle
const QK={left:'←',right:'→',up:'↑',down:'↓',jump:'空格',dash:'K',shoot:'J',act:'E'};
const QTE={on:null};
function qte(o){return new Promise(res=>{if(QTE.on)QTE.on.res(false);QTE.on=Object.assign({i:0,t:o.time,max:o.time,fill:0,last:null,shake:0,res},o);AU.sfx('blip',1300)})}
function qteKeys(pool,n){const k=[];for(let i=0;i<n;i++)k.push(pick(pool));return k}
function updQTE(dt){const q=QTE.on;if(!q)return;q.t-=dt;q.shake=Math.max(0,q.shake-dt*4);
 const pressed=Object.keys(QK).filter(k=>hit(k));
 const end=ok=>{QTE.on=null;AU.sfx(ok?'perfect':'miss');q.res(ok)};
 if(q.mode==='seq'){for(const k of pressed){if(k===q.keys[q.i]){q.i++;AU.sfx('blip',900+q.i*120);if(q.i>=q.keys.length)return end(true)}else if(q.keys.includes(k)||['left','right','up','down','shoot','act','dash'].includes(k)){q.i=0;q.shake=1;AU.sfx('miss',.5)}}}
 else if(q.mode==='tug'){for(const k of pressed){if((k==='left'||k==='right')&&k!==q.last){q.fill+=q.step||.075;q.last=k;AU.sfx('blip',600+q.fill*800)}}q.fill=Math.max(0,q.fill-dt*(q.decay||.22));if(q.fill>=1)return end(true)}
 else if(q.mode==='timing'){const ph=q.t/q.max;for(const k of pressed){if(k===q.key&&Math.abs(ph-.32)<.16)return end(true);if(k!==q.key||ph>=.48){q.shake=1;return end(false)}}}
 if(q.t<=0)end(false)}
function drawQTE(){const q=QTE.on;if(!q)return;const cx=W/2+(q.shake?Math.sin(realT*80)*2*q.shake:0),cy=q.mode==='timing'?H*.42:H*.62;
 ctx.save();ctx.fillStyle='rgba(5,10,24,.55)';rr(cx-78,cy-22,156,44,8);ctx.fill();ctx.strokeStyle='rgba(255,212,122,.5)';ctx.lineWidth=.6;rr(cx-78,cy-22,156,44,8);ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffe7b0';ctx.font='600 5px "Fredoka","Kuaile",sans-serif';ctx.fillText(q.title||'',cx,cy-15);
 const key=(x,y,lab,st)=>{ctx.fillStyle=st==='done'?'#ffd47a':st==='now'?'#ffffff':'rgba(255,255,255,.18)';rr(x-7,y-7,14,14,3);ctx.fill();ctx.fillStyle=st==='todo'?'#cfd8ee':'#1a1020';ctx.font=(lab.length>1?'700 4.2px':'700 7px')+' "Fredoka","Kuaile",sans-serif';ctx.fillText(lab,x,y+.4)};
 if(q.mode==='seq'){const n=q.keys.length;q.keys.forEach((k,i)=>key(cx+(i-(n-1)/2)*17,cy+2,QK[k],i<q.i?'done':i===q.i?'now':'todo'))}
 else if(q.mode==='tug'){key(cx-58,cy+2,'←',q.last==='right'||!q.last?'now':'todo');key(cx+58,cy+2,'→',q.last==='left'?'now':'todo');ctx.fillStyle='#2a2040';rr(cx-44,cy-1,88,6,3);ctx.fill();ctx.fillStyle=lg(cx-44,0,cx+44,0,['#ff9a5a','#ffd47a']);rr(cx-44,cy-1,88*Math.min(1,q.fill),6,3);ctx.fill()}
 else{const ph=q.t/q.max,r=6+ph*40;ctx.strokeStyle='#ffd47a';ctx.lineWidth=1.2;ctx.globalAlpha=.4+.6*(1-ph);ctx.beginPath();ctx.arc(cx,cy+2,r,0,6.283);ctx.stroke();ctx.globalAlpha=1;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=.6;ctx.beginPath();ctx.arc(cx,cy+2,6+.32*40,0,6.283);ctx.stroke();key(cx,cy+2,QK[q.key],'now')}
 ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(cx-60,cy+15,120,1.6);ctx.fillStyle=q.t/q.max<.3?'#ff8a6a':'#ffd47a';ctx.fillRect(cx-60,cy+15,120*Math.max(0,q.t/q.max),1.6);ctx.restore()}
