// ===== the rendered people: which picture shows whom doing what (until the pictures have been decoded, the drawn figures stand in) =====
const PEOPLE={side:null,town:null,port:null,ready:false};
{let left=3;for(const k of['side','town','port']){const im=new Image();im.onload=()=>{PEOPLE[k]=im;if(!--left){PEOPLE.ready=true;try{drawPick()}catch(e){}}};im.src=PEOPLE_SRC[k]}}
const PSIDE=['idle','r0','r1','r2','r3','r4','r5','r6','r7','jump','fall','fly','hang','sit','build','reach'],PROW={m:0,f:1,n:2,yao:3};
const personRow=(kind,g)=>PROW[kind==='yao'?'yao':g]??0;
// one figure from the side; (x,y) is the point between the feet, as in drawChar. 27.55 x 22.96 units is the size of one picture
function drawPerson(kind,x,y,o){
 const f=o.face||1,st=o.st||'idle',t=o.t||0,air=st==='fly'||st==='hang'||st==='fall'||st==='jump';
 let n=st==='run'?'r'+(Math.floor(((t*11/6.2832)%1+1)%1*8)%8):st;if(o.reach&&st==='idle')n='reach';const i=Math.max(0,PSIDE.indexOf(n)),row=personRow(kind,o.g||G.gender);
 ctx.save();ctx.translate(x,y);if(o.alpha!==undefined)ctx.globalAlpha=o.alpha;
 if(!air)ell(0,.3,4.6,1.1,'rgba(0,0,20,.28)');
 ctx.scale(f,st==='idle'||st==='sit'?1+Math.sin(t*2.6+(kind==='yao'?1.3:0))*.01:1);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(PEOPLE.side,i*200,row*240,200,240,-11.48,-25,22.96,27.55);ctx.restore()}
// a face for the dialogue box
const PEX={normal:0,laugh:1,tease:2,soft:3,surprise:4,happy:5};
function personFace(who,ex){const c=document.createElement('canvas');c.width=360;c.height=420;c.getContext('2d').drawImage(PEOPLE.port,(PEX[ex]??0)*360,personRow(who,G.gender||'m')*420,360,420,0,0,360,420);return c}
// figures seen from the front, for the walk-about chapters: name -> cell in the sheet (12 across, 192 x 288 each)
const PTOWN={};['tMe','tMeF','tMeN','tDream'].forEach((k,r)=>['','_w0','_w1','_w2','_w3','_back'].forEach((s,i)=>PTOWN[k+s]=r*6+i));['nGuard','nGran','nBusk','nOwner','nKid','nProf','nChef','nMate1','nMate2','nTA','nTech'].forEach((k,i)=>PTOWN[k]=24+i);
window.PEOPLE_TOWN=(g,key,x,y,w,h)=>{const n=PTOWN[key];if(!PEOPLE.ready||n===undefined)return false;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(PEOPLE.town,n%12*192,Math.floor(n/12)*288,192,288,x,y,w,h);return true};
window.PEOPLE_READY=()=>PEOPLE.ready;
