// The sound of a real guzheng: six recorded plucks (assets/audio/guzheng, CC0), each moved to the pitch it is asked for.
// Loaded the first time a scene needs it; a soft synthesised pluck stands in while it loads, or when the files are missing (a lone index.html).
const AU = () => (window as any).BT.AU;
const FILES: [number, number][] = [[50, 5], [57, 9], [62, -6], [67, 0], [72, 2], [74, 5]]; // midi note, how many cents sharp the recording is
const buf: Record<number, AudioBuffer> = {}; let asked = false;
export function loadGuzheng() {
  const c = AU().c as AudioContext; if (asked || !c) return; asked = true;
  for (const [m] of FILES) fetch(new URL('assets/audio/guzheng/' + m + '.mp3', document.baseURI).href).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise<AudioBuffer>((ok, no) => c.decodeAudioData(b, ok, no))).then(b => { buf[m] = b; }).catch(() => { });
}
export const guzhengReady = () => Object.keys(buf).length;
// bend: 'up' slides into the note from a tone below (上滑音), 'shake' presses the string behind the bridge (揉弦)
export function pluck(m: number, v = .5, at = 0, bend: '' | 'up' | 'shake' = '') {
  const A = AU(), c = A.c as AudioContext; if (!c || !A.ok()) return; const t = Math.max(c.currentTime + .004, at || 0), g = c.createGain(); g.connect(A.sfxG); if (A.rev) { const r = c.createGain(); r.gain.value = .35; g.connect(r); r.connect(A.rev); }
  const near = FILES.filter(f => buf[f[0]]).sort((a, b) => Math.abs(a[0] - m) - Math.abs(b[0] - m))[0];
  if (!near) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); g.gain.setValueAtTime(v * .45, t); g.gain.exponentialRampToValueAtTime(.0008, t + 1.5); o.connect(g); o.start(t); o.stop(t + 1.6); return; }
  const s = c.createBufferSource(); s.buffer = buf[near[0]]; s.playbackRate.value = Math.pow(2, (m - near[0]) / 12 - near[1] / 1200); g.gain.value = v;
  if (bend === 'up') { s.detune?.setValueAtTime(-200, t); s.detune?.setValueAtTime(-200, t + .07); s.detune?.linearRampToValueAtTime(0, t + .19); }
  if (bend === 'shake' && s.detune) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = 5.6; d.gain.setValueAtTime(0, t); d.gain.setValueAtTime(0, t + .18); d.gain.linearRampToValueAtTime(26, t + .5); d.gain.linearRampToValueAtTime(8, t + 1.6); l.connect(d); d.connect(s.detune); l.start(t); l.stop(t + 3.2); }
  s.connect(g); s.start(t);
}
