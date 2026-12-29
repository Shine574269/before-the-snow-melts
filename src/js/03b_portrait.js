// ===== dialogue portraits: painted busts of Dream and the player, with expressions read from each line =====
const PORT={};
function exprOf(who,t){
 if(/哈哈|嘿嘿|笑/.test(t))return'laugh';
 if(/不是吧|你行不行|得寸进尺|犯规|别看我|不许笑/.test(t))return'tease';
 if(/对不起|想家|一个人|没回家|怕黑|再见|拜拜|到这里吧|顺风|别弄丢/.test(t))return'soft';
 if(/^…|……$|^\.\.\./.test(t)&&t.length<14)return'soft';
 if(/[？?]$/.test(t)&&/[啊吗呢？?]/.test(t)&&/什么|怎么|真的|吗/.test(t))return'surprise';
 if(/！|!/.test(t))return'happy';
 return'normal'}
function paintPortrait(who,ex){
 const cc=who==='me'?coatOf():'',key=who+ex+(G.gender||'m')+cc+(PEOPLE.ready?'*':'');if(PORT[key])return PORT[key];if(PEOPLE.ready)return PORT[key]=personFace(who,ex);
 const c=document.createElement('canvas');c.width=360;c.height=420;const g=c.getContext('2d');
 const D=who==='yao',girl=D||G.gender==='f';
 const skin='#ffe4d0',hair=D?'#4a2a18':'#2a1a14',coat=D?'#fff4ea':cc||'#2f5fb8',coat2=D?'#e8d8c8':cc?shadeHex(cc,-.35):'#1f3f88',scarf=D?'#e8443a':'#3ac0e0';
 const rg=(x0,y0,x1,y1,a,b)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 // warm rim light from the lamps, cool fill from the snow
 g.save();
 // back hair
 g.fillStyle=hair;if(girl){g.beginPath();g.moveTo(92,170);g.quadraticCurveTo(70,330,110,400);g.lineTo(250,400);g.quadraticCurveTo(292,330,268,170);g.closePath();g.fill()}
 // shoulders & coat
 g.fillStyle=rg(0,300,0,420,coat,coat2);g.beginPath();g.moveTo(40,420);g.quadraticCurveTo(52,318,180,300);g.quadraticCurveTo(308,318,320,420);g.closePath();g.fill();
 if(D){g.fillStyle='#d8c4b0';for(let i=0;i<5;i++){g.beginPath();g.arc(180,330+i*22,4,0,6.283);g.fill()}}
 // scarf
 g.fillStyle=scarf;g.beginPath();g.moveTo(104,292);g.quadraticCurveTo(180,330,256,292);g.lineTo(262,326);g.quadraticCurveTo(180,360,98,326);g.closePath();g.fill();
 g.fillRect(212,318,34,86);g.fillStyle='rgba(255,255,255,.25)';for(let y=330;y<400;y+=14)g.fillRect(212,y,34,4);
 // neck & face
 g.fillStyle=skin;g.fillRect(160,250,40,50);
 g.fillStyle=rg(120,110,240,300,'#fff0e4',skin);g.beginPath();g.ellipse(180,200,86,96,0,0,6.283);g.fill();
 g.fillStyle='rgba(255,170,120,.18)';g.beginPath();g.ellipse(238,214,30,60,0,0,6.283);g.fill();
 // fringe
 g.fillStyle=hair;g.beginPath();g.moveTo(92,190);g.quadraticCurveTo(96,96,180,92);g.quadraticCurveTo(268,96,270,190);g.quadraticCurveTo(250,150,214,140);g.quadraticCurveTo(200,168,176,150);g.quadraticCurveTo(150,170,128,146);g.quadraticCurveTo(104,160,92,190);g.fill();
 if(girl&&!D){g.beginPath();g.moveTo(92,180);g.quadraticCurveTo(82,240,96,300);g.lineTo(112,300);g.quadraticCurveTo(104,240,112,190);g.fill();g.beginPath();g.moveTo(268,180);g.quadraticCurveTo(278,240,264,300);g.lineTo(248,300);g.quadraticCurveTo(256,240,248,190);g.fill()}
 if(D){ // knit hat with pom and Aries pin
  g.fillStyle=rg(0,40,0,140,'#ffffff','#e8e4f0');g.beginPath();g.moveTo(84,150);g.quadraticCurveTo(84,40,180,36);g.quadraticCurveTo(276,40,276,150);g.closePath();g.fill();
  g.strokeStyle='rgba(180,170,200,.6)';g.lineWidth=3;for(let x=100;x<270;x+=16){g.beginPath();g.moveTo(x,140);g.quadraticCurveTo(x+4,90,x+2,50);g.stroke()}
  g.fillStyle=scarf;g.fillRect(84,128,192,22);g.fillStyle='#ff9fbe';g.beginPath();g.arc(180,30,26,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(172,22,9,0,6.283);g.fill();
  g.fillStyle='#ffd47a';g.beginPath();g.arc(250,136,7,0,6.283);g.fill()}
 // eyes
 const ey=208,ex2=[146,214];
 g.fillStyle='#2a1a2a';g.strokeStyle='#2a1a2a';g.lineWidth=5;g.lineCap='round';
 for(const [i,x] of ex2.entries()){
  if(ex==='laugh'||(ex==='tease'&&i===1)){g.beginPath();g.arc(x,ey+6,14,Math.PI*1.1,Math.PI*1.9);g.stroke()}
  else if(ex==='soft'){g.beginPath();g.ellipse(x,ey+4,13,9,0,0,Math.PI);g.fill();g.beginPath();g.moveTo(x-15,ey+2);g.lineTo(x+15,ey+2);g.stroke()}
  else{const r=ex==='surprise'?17:15;g.beginPath();g.ellipse(x,ey,r*.82,r,0,0,6.283);g.fill();g.fillStyle=D?'#7a4a2a':'#3a4a7a';g.beginPath();g.ellipse(x,ey+3,r*.55,r*.65,0,0,6.283);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+5,ey-6,5,0,6.283);g.arc(x-5,ey+6,2.4,0,6.283);g.fill();g.fillStyle='#2a1a2a'}}
 // brows
 g.lineWidth=4;g.strokeStyle=hair;for(const [i,x] of ex2.entries()){g.beginPath();const tilt=ex==='soft'?(i?-5:5):ex==='tease'?(i?6:-2):ex==='surprise'?0:0;g.moveTo(x-16,ey-26+(ex==='surprise'?-8:0)-tilt);g.lineTo(x+16,ey-26+(ex==='surprise'?-8:0)+tilt);g.stroke()}
 // blush & mouth
 g.fillStyle=ex==='soft'?'rgba(255,120,130,.42)':'rgba(255,120,130,.3)';g.beginPath();g.ellipse(128,240,20,11,0,0,6.283);g.ellipse(232,240,20,11,0,0,6.283);g.fill();
 g.strokeStyle='#8a3a3a';g.fillStyle='#c84a4a';g.lineWidth=4;
 if(ex==='laugh'||ex==='happy'){g.beginPath();g.moveTo(160,250);g.quadraticCurveTo(180,280,200,250);g.closePath();g.fill()}
 else if(ex==='surprise'){g.beginPath();g.ellipse(180,262,9,12,0,0,6.283);g.fill()}
 else if(ex==='tease'){g.beginPath();g.moveTo(164,256);g.quadraticCurveTo(184,268,200,250);g.stroke();g.fillStyle='#ff8a9a';g.beginPath();g.ellipse(190,262,6,5,0,0,6.283);g.fill()}
 else if(ex==='soft'){g.beginPath();g.moveTo(168,260);g.quadraticCurveTo(180,256,192,260);g.stroke()}
 else{g.beginPath();g.moveTo(166,254);g.quadraticCurveTo(180,264,194,254);g.stroke()}
 // rim light
 g.globalCompositeOperation='lighter';g.fillStyle=rg(250,0,330,0,'rgba(255,190,110,0)','rgba(255,190,110,.35)');g.fillRect(240,40,100,380);g.restore();
 return PORT[key]=c}
function showPortrait(w,t){const el=$('#por');if(!el)return;if(w!=='yao'&&w!=='me'){el.hidden=true;$('#dlg').classList.remove('hasp');return}
 const c=paintPortrait(w,exprOf(w,t));const g=el.getContext('2d');g.clearRect(0,0,360,420);g.drawImage(c,0,0);el.hidden=false;el.className=w;$('#dlg').classList.add('hasp');
 el.animate([{opacity:.5},{opacity:1}],{duration:180})}
