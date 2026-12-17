// ===== bridge: lets the Phaser chapters share save data, dialogue, audio and progress with the classic engine =====
function PhaserCh(key){return function(){const S={isPh:1,update(){},draw(){ctx.fillStyle='#02040a';ctx.fillRect(0,0,W,H)},
 start(){const el=$('#ph');if(el)el.hidden=false;window.PH&&window.PH.start(key)},leave(){const el=$('#ph');if(el)el.hidden=true;window.PH&&window.PH.stop()}};return S}}
CHS[1]=PhaserCh('Town');CHS[7]=PhaserCh('Undercroft');CHS[8]=ChMirror;CHS[9]=Ch6;CHN.splice(7,0,'钟楼地下');
window.BT={G,save,say,bark,hint,card,fade,wait,addMem,addClue,addAch,addKill,failLine,nextCh,AU,UI,pop,MEM,
 paused:()=>PAUSED,held:a=>held(a),hit:a=>hit(a),bond,bondTier,tok:()=>sceneTok,alive:t=>alive(t),hudHide:id=>hudHide(id)};
window.__phgo=k=>{AU.init();$('#menu').hidden=true;go(PhaserCh(k));S.isCh=true};
