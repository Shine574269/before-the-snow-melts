// Line wrapping that works for Chinese: Phaser only breaks at spaces, so mixed text like "只用 P 控制。重力……" broke
// after "P" and pushed "。" to the start of a line. Here every CJK character is a break point, Latin words stay whole,
// and closing punctuation never starts a line (opening punctuation never ends one).
import Phaser from 'phaser';
const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
const NO_START = /^[，。、；：？！）」』】》〉,.;:?!)\]%…—·’”]/;
const NO_END = /[（「『【《〈(\[‘“]$/;
function tokens(s: string) { const out: string[] = []; let w = ''; for (const ch of s) { if (ch === ' ') { if (w) out.push(w); w = ''; out.push(' '); } else if (CJK.test(ch)) { if (w) out.push(w); w = ''; out.push(ch); } else w += ch; } if (w) out.push(w); return out; }
export function wrapCJK(text: string, ctx: CanvasRenderingContext2D, width: number) {
  const out: string[] = [];
  for (const para of String(text).split('\n')) {
    const tk = tokens(para); let line = '';
    for (let i = 0; i < tk.length; i++) { const t = tk[i]; const test = line + t;
      if (line && ctx.measureText(test.trimEnd()).width > width && t !== ' ') {
        if (NO_START.test(t)) { line = test; continue; } // keep the comma/full stop on this line
        let carry = ''; if (NO_END.test(line)) { carry = line.slice(-1); line = line.slice(0, -1); }
        out.push(line.trimEnd()); line = carry + t;
      } else line = (line === '' && t === ' ') ? '' : test; }
    out.push(line.trimEnd());
  }
  return out.join('\n');
}
// Phones show the 1920-wide stage at about a third of its size, so the smallest lettering is drawn a little larger there.
try { if (matchMedia('(pointer:coarse)').matches) { const SP: any = (Phaser.GameObjects as any).TextStyle.prototype, up = (v: any) => { const n = parseFloat(v); return n > 0 && n < 30 ? Math.min(30, Math.round(n * 1.22)) + 'px' : v; };
  const ss = SP.setStyle; SP.setStyle = function (st: any, u: any, d: any) { return ss.call(this, st && st.fontSize ? { ...st, fontSize: up(st.fontSize) } : st, u, d); };
  const sf = SP.setFontSize; SP.setFontSize = function (z: any) { return sf.call(this, up(z)); }; } } catch (e) { }
const TP: any = (Phaser.GameObjects.Text as any).prototype;
TP.advancedWordWrap = function (text: string, context: CanvasRenderingContext2D, w: number) { return wrapCJK(text, context, w); };
TP.basicWordWrap = function (text: string, context: CanvasRenderingContext2D, w: number) { return wrapCJK(text, context, w); };
