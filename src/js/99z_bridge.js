// ===== bridge: lets the Phaser chapters share save data, dialogue, audio and progress with the classic engine =====
function PhaserCh(key,data){return function(){const S={isPh:1,update(){},draw(){ctx.fillStyle='#02040a';ctx.fillRect(0,0,W,H)},
 start(){const el=$('#ph');if(el)el.hidden=false;window.PH&&window.PH.start(key,data)},leave(){const el=$('#ph');if(el)el.hidden=true;window.PH&&window.PH.stop()}};return S}}
CHS[1]=PhaserCh('Town');CHS[2]=PhaserCh('Rooftop');CHS[3]=PhaserCh('HillSled');CHS[4]=PhaserCh('Festival');CHS[5]=PhaserCh('TrainDef');CHS[6]=PhaserCh('Survival');CHS[7]=PhaserCh('Sewer');CHS[8]=PhaserCh('Mirror');CHS[9]=PhaserCh('Dawn');CHS[0]=PhaserCh('Lab');CHS.journey=PhaserCh('Journey');CHN.splice(0,CHN.length,'实验室的最后一夜','错过末班车','屋顶狂奔','雪坡越野 · 冰湖','圣诞庆典','列车雪球大作战','失散','地下管道','钟楼镜廊 · 共享心跳','在雪融化之前');
window.BT={G,save,say,bark,hint,card,fade,wait,addMem,addClue,addAch,addKill,failLine,nextCh,AU,UI,pop,MEM,
 paused:()=>PAUSED,touchKeys:m=>touchKeys(m),coarse:COARSE,ITEMS,SETS,FOOD,hasItem,giveItem,takeItem,setDone,coins,quest,addFood,INS,mf,held:a=>TOUCH&&held(a),hit:a=>TOUCH&&hit(a),bond,bondTier,tok:()=>sceneTok,alive:t=>alive(t),hudHide:id=>hudHide(id)};
window.__phgo=k=>{AU.init();$('#menu').hidden=true;go(PhaserCh(k));S.isCh=true};

// after the Phaser mirror hall: the memory lock and the deduction run in the classic engine, then the final boss
async function afterMirror(){const tok=sceneTok;$('#ph').hidden=true;window.PH&&window.PH.stop();
 await say(['|钟楼顶层的门上没有锁孔，只有一圈发光的相框——是你们今晚的回忆。','yao|记忆锁。按它亮起来的顺序，把回忆重新排一遍。']);if(!alive(tok))return;
 await memGame();if(!alive(tok))return;await say(['|咔哒。门开了。']);if(!alive(tok))return;await deduce();if(!alive(tok))return;
 await fade(1,.6);if(!alive(tok))return;FROM_MIRROR=true;go(Ch5);S.isCh=true}
window.BT.afterMirror=afterMirror;

window.BT.who=()=>{const major=G.major||'Robotics',deg=G.deg||'硕士',dl=window.__EN?({'本科':'undergraduate','硕士':"master's",'博士':'PhD'}[deg]||deg):deg;const school=String(G.school||'').trim(),uom=!school||(/曼彻斯特大学|曼大|university of manchester|^uom$|^manchester$/i.test(school)&&!/城市|metropolitan|met\b/i.test(school));const short=uom?'':school.replace(/\s+[A-Za-z].*$/,'')||school;return{major,deg,school:short,uom,robo:uom&&/robot|机器人/i.test(major),label:major+' '+dl}};window.BT.memSnap=k=>memSnap(k);window.BT.choose=o=>choose(o);
window.BT.toBoss=async()=>{const tok=sceneTok;await fade(1,.6);if(!alive(tok))return;$('#ph').hidden=true;window.PH&&window.PH.stop();FROM_MIRROR=true;go(Ch5);S.isCh=true};
window.BT.coat=()=>coatOf();
window.BT.openAlbum=()=>openAlbum();
window.BT.homes={list:()=>HOMES.list,load:homesLoad,save:homeSave,mine:homeMine,mode:()=>HOMES.mode,uid:()=>HOMES.mode==='db'?HOMES.uid:HOMES.mode==='sheet'?sheetUid():'me',name:()=>{try{return localStorage.getItem('btsm-name'+(window.__GUEST?'-guest':''))||''}catch(e){return''}}};window.__noClock=false;window.BT.CAROLS=CAROLS;window.BT.carolParse=carolParse;window.BT.CH=CH;window.__toTitle=()=>toTitle();window.BT.fail=()=>{G.fails=(G.fails||0)+1;save()};window.BT.sub={get:k=>{const s=G.sub;return s&&s.ch===G.last?s[k]:undefined},set:(k,v)=>{if(!G.sub||G.sub.ch!==G.last)G.sub={ch:G.last};G.sub[k]=v;G.sub.snap=snapNow();/* what you had at this save point: a continue puts back this, not the start of the chapter */save();UPD.at=true}};window.BT.cg=(k,c,h)=>cg(k,c,h);window.BT.touchLabels=m=>touchLabels(m);window.BT.keyLegend=h=>keyLegend(h);window.BT.jr={mods:()=>jrMods(),state:()=>G.jr||(G.jr=jrNew()),next:()=>G.jrNext,offers:n=>jrOffers(n),apply:k=>jrApply(k),D:DETOUR,NODES:JR_NODES,CH:JR_CH,clock:t=>jrClock(t),get DEADLINE(){return jrDeadline()},GR:GRADES,go:n=>{G.jrNext=null;save();startCh(n)}};window.BT.diff=()=>diff();window.BT.mode=()=>MODE;window.BT.modeData=()=>MODEDATA;window.BT.modeDone=(m,r)=>modeDone(m,r);window.BT.eqv=()=>(G.eqv||0)+'|'+(G.diff||'normal');window.BT.equipped=k=>equipped(k);window.BT.schoolOn=x=>schoolOn(x);window.BT.SCHOOL=SCHOOL;
window.BT.showStay=()=>{if($('#stay').hidden){$('#stay').hidden=false;$('#stay').style.opacity=1}};
window.BT.clip=(...a)=>clip(...a);window.BT.show=k=>film(k);window.BT.stage=L=>stage(L);window.BT.film=k=>{filmGet(k)};window.BT.prop=(k,o)=>prop(k,o);window.BT.about=(...k)=>about(...k);window.BT.stampCard=(d,n)=>stampCard(d,n);window.BT.booth=()=>booth();window.BT.boothLoad=()=>{boothLoad()};
window.BT.waitStay=()=>new Promise(r=>{$('#stay').onclick=e=>{e.stopPropagation();$('#stay').hidden=true;$('#hint').hidden=true;r()}});
window.BT.finishGame=()=>{if(REP){REP.hall?hallEnd():replayEnd(true);return}G.unlocked=9;G.done=true;G.sub=null;G.chSnap=null;/* playing the last chapter again starts it afresh, and takes nothing out of the album */save();$('#ph').hidden=true;window.PH&&window.PH.stop();showEnd()};
