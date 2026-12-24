// LaTeX formulas, typeset by MathJax (bundled, so it works offline) into SVG; on the canvas they become textures.
let ready: Promise<any> | null = null;
export function mathReady(): Promise<any> {
  if (ready) return ready;
  const w = window as any;
  w.MathJax = { tex: { inlineMath: [['$', '$']] }, svg: { fontCache: 'none' }, startup: { typeset: false }, options: { enableMenu: false } };
  // the ES5 bundle is a classic script: run it as one (raw text in a <script>), then wait for its startup
  // @ts-ignore raw import
  ready = import('mathjax/es5/tex-svg.js?raw').then((m: any) => { const sc = document.createElement('script'); sc.textContent = m.default; document.head.appendChild(sc); return w.MathJax && w.MathJax.startup && w.MathJax.startup.promise; })
    .then(() => (w.MathJax && w.MathJax.tex2svg ? w.MathJax : null)).catch((e: any) => { console.error('mathjax', e); return null; });
  return ready;
}
// render one LaTeX string to a Phaser texture; resolves to the texture key, or null if MathJax isn't available
export async function texTexture(sc: Phaser.Scene, tex: string, color = '#ffffff', px = 30): Promise<string | null> {
  const M = await mathReady(); if (!M || !M.tex2svg || !sc.sys || !sc.sys.isActive()) return null;
  const key = 'tex:' + color + ':' + px + ':' + tex; if (sc.textures.exists(key)) return key;
  try {
    const svg = M.tex2svg(tex, { display: false }).querySelector('svg') as SVGSVGElement; if (!svg) return null;
    const ex = px * .45, w = parseFloat(svg.getAttribute('width') || '1'), h = parseFloat(svg.getAttribute('height') || '1');
    svg.setAttribute('width', (w * ex * 2).toFixed(1) + 'px'); svg.setAttribute('height', (h * ex * 2).toFixed(1) + 'px'); svg.setAttribute('color', color); svg.setAttribute('style', 'color:' + color);
    const xml = new XMLSerializer().serializeToString(svg), url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml)));
    await new Promise<void>(res => { const img = new Image(); img.onload = () => { try { if (!sc.textures.exists(key)) sc.textures.addImage(key, img); } catch (e) { } res(); }; img.onerror = () => res(); img.src = url; });
  } catch (e) { return null; }
  return sc.textures.exists(key) ? key : null;
}
// typeset $…$ inside a DOM element (hint box, pause menu)
export function typesetEl(el: Element) { const M = (window as any).MathJax; if (M && M.typesetPromise && /\$/.test(el.textContent || '')) M.typesetPromise([el]).catch(() => { }); }
