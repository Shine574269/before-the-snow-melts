// A DOM layer laid over the Phaser canvas in game pixels (1920×1080), for real text boxes.
// Values typed by other players are only ever set with textContent.
import Phaser from 'phaser';

const CSS = `.bt-ov{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;pointer-events:none;z-index:20;font-family:"Kuaile","Fredoka",sans-serif;color:#eef3ff}
.bt-ov *{box-sizing:border-box}
.bt-ov .card{position:absolute;pointer-events:auto;background:#0c1734f2;border:3px solid #ffd47a;border-radius:22px;padding:26px 30px;box-shadow:0 12px 40px #0009}
.bt-ov h3{margin:0 0 14px;font-size:34px;color:#ffe7b0;font-weight:normal}
.bt-ov p{margin:0 0 12px;font-size:22px;line-height:1.5;color:#c8d4f0}
.bt-ov label{display:block;font-size:22px;color:#ffe7b0;margin:12px 0 6px}
.bt-ov input,.bt-ov textarea{width:100%;font:inherit;font-size:26px;color:#fff;background:#1a2a5a;border:2px solid #4a6ab8;border-radius:12px;padding:10px 14px;outline:none}
.bt-ov input:focus,.bt-ov textarea:focus{border-color:#ffd47a}
.bt-ov textarea{height:120px;resize:none;line-height:1.4}
.bt-ov .row{display:flex;gap:16px;margin-top:18px;justify-content:flex-end}
.bt-ov button{font:inherit;font-size:26px;padding:12px 26px;border-radius:14px;border:0;background:#2e3e74;color:#fff;cursor:pointer}
.bt-ov button.main{background:#e8a83a;color:#1a1020}
.bt-ov button:hover{filter:brightness(1.15)}
.bt-ov .count{font-size:18px;color:#9fb0d8;text-align:right;margin-top:4px}
.bt-ov .res{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.bt-ov .res button{text-align:left;font-size:22px;padding:8px 14px;background:#1a2a5a}`;

export function overlay(scene: Phaser.Scene) {
  if (!document.getElementById('bt-ov-css')) { const st = document.createElement('style'); st.id = 'bt-ov-css'; st.textContent = CSS; document.head.appendChild(st); }
  const ph = document.getElementById('ph') || document.body; const root = document.createElement('div'); root.className = 'bt-ov'; ph.appendChild(root);
  const fit = () => { const w = (ph as HTMLElement).clientWidth || 1920, h = (ph as HTMLElement).clientHeight || 1080; root.style.transform = `scale(${w / 1920},${h / 1080})`; };
  fit(); addEventListener('resize', fit);
  const kill = () => { removeEventListener('resize', fit); root.remove(); };
  scene.events.once('shutdown', kill); scene.events.once('destroy', kill);
  return { root, kill };
}
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement | null, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (parent) parent.appendChild(e); return e;
}
// keep counters under the text boxes honest
export function limit(inp: HTMLInputElement | HTMLTextAreaElement, n: number, count?: HTMLElement) {
  inp.maxLength = n; const up = () => { if (count) count.textContent = inp.value.length + ' / ' + n; }; inp.addEventListener('input', up); up();
}
