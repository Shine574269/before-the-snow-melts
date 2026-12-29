// Opened inside WeChat: show at once (before the 9 MB game has loaded) how to switch to a real browser, and let people stay if they prefer.
// build.sh puts this right after <meta charset>, ahead of everything else. window.__WX tells the game it runs inside WeChat.
(function(){if(!/MicroMessenger/i.test(navigator.userAgent))return;window.__WX=true;
 var ls=null,seen=false;try{ls=localStorage.getItem('snowLang');seen=sessionStorage.getItem('wxSeen')==='1';
  if(!ls&&/^zh/i.test(navigator.language||'')){ls='zh';localStorage.setItem('snowLang','zh')}}catch(e){}
 // WeChat's own text-size setting would blow up the layout
 var fix=function(){try{WeixinJSBridge.invoke('setFontSizeCallback',{fontSize:0});WeixinJSBridge.on('menu:setfont',function(){WeixinJSBridge.invoke('setFontSizeCallback',{fontSize:0})})}catch(e){}};
 if(window.WeixinJSBridge)fix();else document.addEventListener('WeixinJSBridgeReady',fix,false);
 if(seen)return;var zh=ls==='zh',H=document.head||document.documentElement;
 var vp=document.createElement('meta');vp.name='viewport';vp.content='width=device-width,initial-scale=1,viewport-fit=cover';H.appendChild(vp);
 var st=document.createElement('style');st.textContent='html{-webkit-text-size-adjust:100%;text-size-adjust:100%}#wx{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:70px 24px 20px;box-sizing:border-box;text-align:center;overflow:auto;background:#0a1430f7;color:#eef3ff;font:16px/1.6 -apple-system,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif}#wx b{font-size:22px;line-height:1.4;color:#ffe7b0}#wx p{margin:0;max-width:30em;color:#c3d0ee;font-size:15px}#wx .ar{position:absolute;right:20px;top:6px;width:92px;height:74px}#wx .bs{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:6px}#wx button{font:inherit;min-height:44px;padding:0 20px;border-radius:22px;border:1px solid #ffd47a;background:#ffd47a;color:#2a1c08}#wx button.s{background:none;color:#dfe8ff;border-color:#8fa3d4}@media (max-height:420px){#wx{gap:7px;padding-top:26px}#wx .ar{width:70px;height:56px}}';H.appendChild(st);
 var d=document.createElement('div');d.id='wx';
 d.innerHTML='<svg class="ar" viewBox="0 0 92 74" fill="none" stroke="#ffd47a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 66C40 64 70 46 78 12M62 22L79 8L88 28"/></svg>'+
  (zh?'<b>点右上角 ⋯，用浏览器打开</b><p>这个游戏在手机浏览器里玩更稳：能全屏，声音和摄像头也更可靠。</p><p>最好现在就换，进度存在打开它的那个浏览器里。</p><div class="bs"><button id="wxC">复制链接</button><button id="wxS" class="s">先在微信里玩</button></div>'
     :'<b>Tap ⋯ at the top right, then open in your browser</b><p>The game runs better in a real browser: full screen, and more reliable sound and camera.</p><p>Best to switch now, because progress is kept in the browser you play in.</p><div class="bs"><button id="wxC">Copy link</button><button id="wxS" class="s">Play in WeChat anyway</button></div>');
 document.documentElement.appendChild(d);
 var $=function(i){return document.getElementById(i)};
 $('wxS').onclick=function(){try{sessionStorage.setItem('wxSeen','1')}catch(e){}d.remove()};
 $('wxC').onclick=function(){var u=location.href,b=this,ok=function(){b.textContent=zh?'已复制，去浏览器里粘贴':'Copied. Paste it in your browser'},old=function(){var t=document.createElement('textarea');t.value=u;t.readOnly=true;t.style.cssText='position:fixed;left:0;top:0;opacity:0';d.appendChild(t);t.focus();t.select();t.setSelectionRange(0,u.length);var y=false;try{y=document.execCommand('copy')}catch(e){}t.remove();if(y)ok();else b.textContent=zh?'没复制成，请点右上角 ⋯':'Copy failed. Please use ⋯ above'};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,old);else old()};
})();
