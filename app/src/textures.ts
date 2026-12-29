// All art for the Phaser chapters is painted here with Canvas2D at full HD — no external images.
import Phaser from 'phaser';
import { paintPerson, peopleReady, personTexture } from './people';

type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void;
function tex(sc: Phaser.Scene, key: string, w: number, h: number, paint: Paint) {
  if (sc.textures.exists(key)) return;
  const t = sc.textures.createCanvas(key, w, h)!;
  const g = t.getContext();
  paint(g, w, h);
  t.refresh();
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function chibi(g: CanvasRenderingContext2D, scarf: string, coat: string, hair: string, girl: boolean, hat: boolean, hatC = '#f4f0ea', pomC = '#ff9fbe') {
  // top-down 3/4 view character, 64x72
  g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(32, 64, 18, 6, 0, 0, 6.283); g.fill();
  const body = g.createLinearGradient(14, 30, 50, 62); body.addColorStop(0, coat); body.addColorStop(1, '#1a1e30');
  g.fillStyle = body; g.beginPath(); g.moveTo(16, 62); g.quadraticCurveTo(14, 34, 32, 32); g.quadraticCurveTo(50, 34, 48, 62); g.closePath(); g.fill();
  g.fillStyle = scarf; g.fillRect(19, 34, 26, 7); g.fillRect(36, 38, 6, 16);
  g.fillStyle = '#f6dcc8'; g.beginPath(); g.arc(32, 22, 14, 0, 6.283); g.fill();
  g.fillStyle = hair; g.beginPath(); g.arc(32, 19, 14.5, Math.PI * 1.02, Math.PI * 1.98); g.fill();
  if (girl) { g.fillRect(17, 18, 5, 18); g.fillRect(42, 18, 5, 18); }
  if (hat) { g.fillStyle = hatC; g.beginPath(); g.arc(32, 15, 15, Math.PI, 0); g.fill(); g.fillStyle = pomC; g.beginPath(); g.arc(32, 0 + 3, 5, 0, 6.283); g.fill(); g.fillStyle = scarf; g.fillRect(17, 14, 30, 4); }
  g.fillStyle = '#2a2030'; g.beginPath(); g.arc(27, 24, 1.8, 0, 6.283); g.arc(37, 24, 1.8, 0, 6.283); g.fill();
  g.fillStyle = 'rgba(255,120,120,.45)'; g.beginPath(); g.arc(24, 28, 2.6, 0, 6.283); g.arc(40, 28, 2.6, 0, 6.283); g.fill();
}

// the player's small sprites
let meCoat = '', rendered = false;
export function playerTextures(sc: Phaser.Scene) {
  const c = (window as any).BT?.coat?.() || '', coat = c || '#2a4a7a'; if (c !== meCoat) { meCoat = c; for (const k of ['me', 'meN', 'meF']) if (sc.textures.exists(k)) sc.textures.remove(k); }
  if (peopleReady() !== rendered) { rendered = peopleReady(); for (const k of ['me', 'meN', 'meF', 'dream']) if (sc.textures.exists(k)) sc.textures.remove(k); }
  const body = (key: string, from: string, old: (g: CanvasRenderingContext2D) => void) => personTexture(sc, key, 64, 72, (g) => { g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(32, 67, 15, 4.5, 0, 0, 6.283); g.fill(); paintPerson(g, from, 7, -2, 50, 75); }) || tex(sc, key, 64, 72, old); // the rendered figure, or the drawn one until it has loaded
  body('me', 'tMe', (g) => chibi(g, '#3a9fc8', coat, '#2a1a14', false, false));
  body('meN', 'tMeN', (g) => chibi(g, '#3a9fc8', coat, '#2a1a14', false, true, '#3a9a6a', '#ffd23a'));
  body('meF', 'tMeF', (g) => chibi(g, '#3a9fc8', coat, '#2a1a14', true, false));
  body('dream', 'tDream', (g) => chibi(g, '#e2553a', '#efe6da', '#3a2418', true, true));
}

export function makeTextures(sc: Phaser.Scene) {
  // Victorian stone floor with frost
  tex(sc, 'floor', 256, 256, (g, w, h) => {
    g.fillStyle = '#1c2438'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const ox = (y % 2) * 32, gr = g.createLinearGradient(0, y * 64, 0, y * 64 + 64);
      gr.addColorStop(0, '#2e3a58'); gr.addColorStop(1, '#232c46'); g.fillStyle = gr;
      g.fillRect(x * 64 + ox + 3, y * 64 + 3, 58, 58); g.fillRect(x * 64 + ox + 3 - 256, y * 64 + 3, 58, 58);
      g.fillStyle = 'rgba(190,220,255,.06)'; g.fillRect(x * 64 + ox + 3, y * 64 + 3, 58, 3);
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(200,230,255,${rnd(.03, .1)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 18), rnd(2, 6), rnd(0, 3), 0, 6.283); g.fill(); }
  });
  tex(sc, 'brick', 128, 128, (g, w, h) => {
    g.fillStyle = '#2a1a1e'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) {
      const ox = (y % 2) * 16; g.fillStyle = ['#5a2e2a', '#6a3830', '#4e2826'][(x + y * 3 + 9) % 3];
      g.fillRect(x * 32 + ox + 1, y * 16 + 1, 30, 14);
      g.fillStyle = 'rgba(255,200,170,.08)'; g.fillRect(x * 32 + ox + 1, y * 16 + 1, 30, 2);
    }
    const fr = g.createLinearGradient(0, 0, 0, h); fr.addColorStop(0, 'rgba(210,235,255,.35)'); fr.addColorStop(.25, 'rgba(210,235,255,0)'); g.fillStyle = fr; g.fillRect(0, 0, w, h);
  });
  tex(sc, 'light', 256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  const glow = (key: string, c: string) => tex(sc, key, 128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, c); r.addColorStop(.3, c + 'aa'); r.addColorStop(1, c + '00');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
  glow('gWarm', '#ffb060'); glow('gIce', '#8fd8ff'); glow('gRed', '#ff6a5a');
  playerTextures(sc);
  tex(sc, 'lantern', 24, 32, (g) => {
    g.fillStyle = '#3a2a1a'; g.fillRect(10, 0, 4, 6); g.fillStyle = '#ffd47a'; g.fillRect(4, 6, 16, 20); g.fillStyle = '#fff2c0'; g.fillRect(8, 10, 8, 12); g.fillStyle = '#3a2a1a'; g.fillRect(3, 26, 18, 4);
  });
  // snow wraith: 3 kinds
  const wraith = (key: string, body: string, eye: string, shell: boolean) => tex(sc, key, 72, 80, (g) => {
    g.fillStyle = 'rgba(0,0,30,.3)'; g.beginPath(); g.ellipse(36, 74, 18, 5, 0, 0, 6.283); g.fill();
    const gr = g.createLinearGradient(0, 8, 0, 70); gr.addColorStop(0, body); gr.addColorStop(1, 'rgba(160,190,240,.2)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(14, 66); g.quadraticCurveTo(10, 10, 36, 8); g.quadraticCurveTo(62, 10, 58, 66);
    for (let i = 0; i < 5; i++) g.lineTo(58 - i * 11 - 5.5, 58 + (i % 2) * 10); g.closePath(); g.fill();
    g.fillStyle = eye; g.beginPath(); g.ellipse(28, 32, 4, 5, 0, 0, 6.283); g.ellipse(44, 32, 4, 5, 0, 0, 6.283); g.fill();
    if (shell) { g.strokeStyle = 'rgba(190,240,255,.95)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 - .5; g.lineTo(36 + Math.cos(a) * 32, 38 + Math.sin(a) * 32); } g.closePath(); g.stroke(); g.fillStyle = 'rgba(190,240,255,.12)'; g.fill(); }
  });
  wraith('wraith', '#e6eeff', '#3a6cff', false); wraith('spitter', '#c8d4f4', '#ff5a5a', false); wraith('shell', '#d8e8ff', '#3a6cff', true);
  tex(sc, 'wisp', 32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#ffffff'); r.addColorStop(.4, '#a8e0ff'); r.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  tex(sc, 'ball', 24, 24, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(12, 12, 9, 0, 6.283); g.fill(); g.fillStyle = '#c8dcf8'; g.beginPath(); g.arc(14, 14, 6, 0, 3.14); g.fill(); });
  tex(sc, 'icicle', 40, 14, (g) => { const gr = g.createLinearGradient(0, 0, 40, 0); gr.addColorStop(0, 'rgba(140,210,255,0)'); gr.addColorStop(1, '#e8f8ff'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 7); g.lineTo(28, 1); g.lineTo(40, 7); g.lineTo(28, 13); g.closePath(); g.fill(); });
  tex(sc, 'fireball', 40, 40, (g) => { const r = g.createRadialGradient(20, 20, 0, 20, 20, 20); r.addColorStop(0, '#fff6d0'); r.addColorStop(.35, '#ffb04a'); r.addColorStop(.7, '#ff5a2a'); r.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 40, 40); });
  tex(sc, 'eshot', 24, 24, (g) => { const r = g.createRadialGradient(12, 12, 0, 12, 12, 12); r.addColorStop(0, '#ffffff'); r.addColorStop(.4, '#9fc4ff'); r.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 24, 24); });
  tex(sc, 'spark', 12, 12, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(6, 6, 4, 0, 6.283); g.fill(); });
  tex(sc, 'pillar', 96, 140, (g) => {
    g.fillStyle = 'rgba(0,0,20,.4)'; g.beginPath(); g.ellipse(48, 128, 44, 12, 0, 0, 6.283); g.fill();
    const gr = g.createLinearGradient(10, 0, 86, 0); gr.addColorStop(0, '#3a3048'); gr.addColorStop(.45, '#7a6a88'); gr.addColorStop(1, '#2a2236'); g.fillStyle = gr;
    g.fillRect(18, 20, 60, 104); g.fillStyle = '#8a7a98'; g.fillRect(10, 8, 76, 16); g.fillRect(10, 116, 76, 12);
    g.fillStyle = 'rgba(220,240,255,.7)'; g.fillRect(10, 6, 76, 5);
  });
  tex(sc, 'crate', 80, 80, (g) => {
    g.fillStyle = 'rgba(0,0,20,.35)'; g.fillRect(4, 68, 76, 10);
    g.fillStyle = '#6a4a30'; g.fillRect(2, 8, 76, 64); g.strokeStyle = '#3a2618'; g.lineWidth = 4; g.strokeRect(4, 10, 72, 60); g.beginPath(); g.moveTo(6, 12); g.lineTo(74, 68); g.stroke();
    g.fillStyle = '#e8f4ff'; g.fillRect(2, 4, 76, 8);
  });
  tex(sc, 'torch', 32, 64, (g) => { g.fillStyle = '#3a2a1a'; g.fillRect(13, 24, 6, 40); g.fillStyle = '#5a3a20'; g.fillRect(8, 20, 16, 8); });
  tex(sc, 'heart', 40, 36, (g) => { g.fillStyle = '#ff6a7a'; g.beginPath(); g.moveTo(20, 34); g.bezierCurveTo(-6, 16, 8, -6, 20, 10); g.bezierCurveTo(32, -6, 46, 16, 20, 34); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(12, 11, 4, 0, 6.283); g.fill(); });
  tex(sc, 'heartE', 40, 36, (g) => { g.strokeStyle = '#ff9aa8'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 32); g.bezierCurveTo(-4, 16, 9, -3, 20, 11); g.bezierCurveTo(31, -3, 44, 16, 20, 32); g.stroke(); });
  tex(sc, 'candy', 36, 20, (g) => { g.fillStyle = '#ff7aa8'; g.beginPath(); g.ellipse(18, 10, 9, 8, 0, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(9, 10); g.lineTo(0, 2); g.lineTo(0, 18); g.fill(); g.beginPath(); g.moveTo(27, 10); g.lineTo(36, 2); g.lineTo(36, 18); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(18, 10, 5, .5, 2.6); g.stroke(); });
  // the Gearwarden: a cracked brass gear with a frozen clock face
  tex(sc, 'gear', 320, 320, (g) => {
    g.translate(160, 160);
    const gr = g.createRadialGradient(-30, -30, 10, 0, 0, 150); gr.addColorStop(0, '#f6d48a'); gr.addColorStop(.6, '#b8863a'); gr.addColorStop(1, '#6a4a1e');
    g.fillStyle = gr; g.beginPath();
    for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.283, a1 = (i + .5) / 24 * 6.283; g.lineTo(Math.cos(a0) * 150, Math.sin(a0) * 150); g.lineTo(Math.cos(a0 + .08) * 150, Math.sin(a0 + .08) * 150); g.lineTo(Math.cos(a1) * 128, Math.sin(a1) * 128); g.lineTo(Math.cos(a1 + .13) * 128, Math.sin(a1 + .13) * 128); }
    g.closePath(); g.fill();
    g.fillStyle = '#efe4c8'; g.beginPath(); g.arc(0, 0, 92, 0, 6.283); g.fill(); g.strokeStyle = '#6a4a1e'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#3a2a1a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(Math.cos(a) * 78 - 3, Math.sin(a) * 78 - 3, 6, 6); }
    g.strokeStyle = '#2a1a10'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -60); g.moveTo(0, 0); g.lineTo(42, 18); g.stroke();
    g.strokeStyle = 'rgba(140,210,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, -40); g.lineTo(-20, 10); g.lineTo(-34, 50); g.moveTo(-20, 10); g.lineTo(30, 60); g.stroke();
    g.fillStyle = '#ffd47a'; g.beginPath(); g.arc(0, 0, 10, 0, 6.283); g.fill();
  });
  tex(sc, 'door', 160, 64, (g) => { g.fillStyle = '#5a7aa8'; g.fillRect(0, 0, 160, 64); g.strokeStyle = '#cfe8ff'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 28 + 10, 0); g.lineTo(i * 28 + 4, 64); g.stroke(); } g.fillStyle = 'rgba(220,240,255,.4)'; g.fillRect(0, 0, 160, 8); });
}

// ---------- sled race art ----------
export function makeSledTextures(sc: Phaser.Scene) {
  // the story race comes before the aurora, so its sky (sSkyDark) has none yet
  for (const [key, aurora] of [['sSky', true], ['sSkyDark', false]] as const) tex(sc, key, 1920, 1080, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060b26'); gr.addColorStop(.5, '#1a2a62'); gr.addColorStop(.8, '#4a5a9a'); gr.addColorStop(1, '#8a8ab8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.2, .9)})`; g.fillRect(rnd(0, w), rnd(0, h * .55), rnd(1, 3), rnd(1, 3)); }
    if (!aurora) return; g.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) { const y0 = 140 + b * 70; for (let x = 0; x < w; x += 6) { const y = y0 + Math.sin(x / 210 + b) * 60 + Math.sin(x / 77) * 14; const a = .05 + .05 * Math.sin(x / 140 + b * 2); const gg = g.createLinearGradient(0, y - 160, 0, y + 20); gg.addColorStop(0, 'rgba(80,255,180,0)'); gg.addColorStop(.7, `rgba(90,255,170,${a})`); gg.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gg; g.fillRect(x, y - 160, 6, 180); } }
    g.globalCompositeOperation = 'source-over';
  });
  tex(sc, 'sMtn', 1920, 520, (g, w, h) => {
    for (let layer = 0; layer < 2; layer++) {
      g.fillStyle = layer ? '#2a3a72' : '#3e4f96'; g.beginPath(); g.moveTo(0, h); let x = 0; while (x <= w) { const pk = rnd(120, 300) * (layer ? 1 : .8); const y = h - pk - layer * 40; g.lineTo(x + 80, y); g.lineTo(x + 170, h - rnd(40, 90)); x += 170; } g.lineTo(w, h); g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(230,240,255,.55)'; for (let i = 0; i < 30; i++) { const x = rnd(0, w), y = rnd(h * .35, h * .6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y + 30); g.lineTo(x - 40, y + 30); g.fill(); }
  });
  tex(sc, 'sPine', 220, 340, (g) => {
    g.fillStyle = '#3a2a20'; g.fillRect(100, 280, 20, 60);
    for (let i = 0; i < 6; i++) { const y = 40 + i * 42, wd = 40 + i * 30; g.fillStyle = i % 2 ? '#1f4a5a' : '#2a5a6a'; g.beginPath(); g.moveTo(110, y - 40); g.lineTo(110 + wd, y + 34); g.lineTo(110 - wd, y + 34); g.closePath(); g.fill(); g.fillStyle = '#eef6ff'; g.beginPath(); g.moveTo(110, y - 40); g.lineTo(110 + wd * .7, y + 14); g.quadraticCurveTo(110, y + 2, 110 - wd * .7, y + 14); g.closePath(); g.fill(); }
  });
  tex(sc, 'sRock', 200, 120, (g) => { g.fillStyle = '#4a5068'; g.beginPath(); g.moveTo(10, 118); g.lineTo(30, 40); g.lineTo(90, 8); g.lineTo(160, 30); g.lineTo(192, 118); g.closePath(); g.fill(); g.fillStyle = '#eef4ff'; g.beginPath(); g.moveTo(30, 42); g.lineTo(90, 6); g.lineTo(160, 30); g.lineTo(120, 40); g.lineTo(70, 30); g.closePath(); g.fill(); });
  tex(sc, 'sSnowman', 140, 200, (g) => { g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(70, 150, 48, 0, 6.283); g.arc(70, 78, 34, 0, 6.283); g.arc(70, 30, 24, 0, 6.283); g.fill(); g.fillStyle = '#ff8a3a'; g.beginPath(); g.moveTo(70, 32); g.lineTo(96, 36); g.lineTo(70, 38); g.fill(); g.fillStyle = '#e2553a'; g.fillRect(40, 52, 60, 10); g.fillStyle = '#2a2030'; g.fillRect(60, 22, 5, 5); g.fillRect(76, 22, 5, 5); });
  tex(sc, 'sIce', 520, 260, (g) => { const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, '#e8f8ff'); gr.addColorStop(1, '#6ab0e8'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 260); g.lineTo(20, 60); g.lineTo(90, 20); g.lineTo(170, 50); g.lineTo(260, 0); g.lineTo(360, 40); g.lineTo(450, 10); g.lineTo(500, 70); g.lineTo(520, 260); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd(40, 480), rnd(40, 120)); g.lineTo(rnd(40, 480), rnd(140, 250)); g.stroke(); } });
  tex(sc, 'sRamp', 400, 120, (g) => { g.fillStyle = '#c8d8f0'; g.beginPath(); g.moveTo(0, 120); g.lineTo(400, 120); g.lineTo(340, 0); g.lineTo(60, 0); g.closePath(); g.fill(); g.fillStyle = '#ffd47a'; for (let i = 0; i < 5; i++) g.fillRect(60 + i * 60, 4, 30, 8); g.fillStyle = '#8aa0c8'; g.fillRect(0, 100, 400, 20); });
  tex(sc, 'sSign', 160, 220, (g) => { g.fillStyle = '#5a3a20'; g.fillRect(74, 90, 12, 130); g.fillStyle = '#8a5a30'; g.fillRect(0, 10, 160, 90); g.fillStyle = '#eef6ff'; g.fillRect(0, 4, 160, 10); });
  if (sc.textures.exists('sSled')) sc.textures.remove('sSled'); // the driver may be someone else now
  tex(sc, 'sSled', 360, 260, (g) => {
    g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(180, 236, 170, 22, 0, 0, 6.283); g.fill();
    const sex = (window as any).BT?.G?.gender, real = paintPerson(g, 'tDream_back', 50, -2, 132, 198); if (real) paintPerson(g, (sex === 'f' ? 'tMeF' : sex === 'n' ? 'tMeN' : 'tMe') + '_back', 152, 14, 132, 198);
    g.fillStyle = '#8a4a2a'; g.fillRect(40, 170, 280, 50); g.fillStyle = '#a85a32'; g.fillRect(40, 170, 280, 12); g.fillStyle = '#c8a060'; g.fillRect(30, 218, 300, 10); g.fillRect(30, 228, 12, 14); g.fillRect(318, 228, 12, 14);
    const back = (x: number, y: number, coat: string, scarf: string, hat: boolean, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = coat; g.beginPath(); g.moveTo(-50, 70); g.quadraticCurveTo(-52, -10, 0, -14); g.quadraticCurveTo(52, -10, 50, 70); g.closePath(); g.fill(); g.fillStyle = scarf; g.fillRect(-36, -14, 72, 16); g.fillRect(16, -2, 14, 40); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(0, -40, 32, 0, 6.283); g.fill(); if (hat) { g.fillStyle = '#f4f0ea'; g.beginPath(); g.arc(0, -46, 33, Math.PI, 0); g.fill(); g.fillStyle = '#ff9fbe'; g.beginPath(); g.arc(0, -80, 11, 0, 6.283); g.fill(); g.fillStyle = scarf; g.fillRect(-34, -48, 68, 8); } g.restore(); };
    if (!real) { back(112, 118, '#efe6da', '#e2553a', true, .82); back(214, 150, '#2a4a7a', '#3a9fc8', false, 1); }
  });
  tex(sc, 'sHole', 300, 90, (g) => { g.fillStyle = '#0a1a3a'; g.beginPath(); g.ellipse(150, 45, 140, 38, 0, 0, 6.283); g.fill(); g.strokeStyle = '#e8f8ff'; g.lineWidth = 6; g.stroke(); });
}
