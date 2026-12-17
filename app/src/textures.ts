// All art for the Phaser chapters is painted here with Canvas2D at full HD — no external images.
import Phaser from 'phaser';

type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void;
function tex(sc: Phaser.Scene, key: string, w: number, h: number, paint: Paint) {
  if (sc.textures.exists(key)) return;
  const t = sc.textures.createCanvas(key, w, h)!;
  const g = t.getContext();
  paint(g, w, h);
  t.refresh();
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function chibi(g: CanvasRenderingContext2D, scarf: string, coat: string, hair: string, girl: boolean, hat: boolean) {
  // top-down 3/4 view character, 64x72
  g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(32, 64, 18, 6, 0, 0, 6.283); g.fill();
  const body = g.createLinearGradient(14, 30, 50, 62); body.addColorStop(0, coat); body.addColorStop(1, '#1a1e30');
  g.fillStyle = body; g.beginPath(); g.moveTo(16, 62); g.quadraticCurveTo(14, 34, 32, 32); g.quadraticCurveTo(50, 34, 48, 62); g.closePath(); g.fill();
  g.fillStyle = scarf; g.fillRect(19, 34, 26, 7); g.fillRect(36, 38, 6, 16);
  g.fillStyle = '#f6dcc8'; g.beginPath(); g.arc(32, 22, 14, 0, 6.283); g.fill();
  g.fillStyle = hair; g.beginPath(); g.arc(32, 19, 14.5, Math.PI * 1.02, Math.PI * 1.98); g.fill();
  if (girl) { g.fillRect(17, 18, 5, 18); g.fillRect(42, 18, 5, 18); }
  if (hat) { g.fillStyle = '#f4f0ea'; g.beginPath(); g.arc(32, 15, 15, Math.PI, 0); g.fill(); g.fillStyle = '#ff9fbe'; g.beginPath(); g.arc(32, 0 + 3, 5, 0, 6.283); g.fill(); g.fillStyle = scarf; g.fillRect(17, 14, 30, 4); }
  g.fillStyle = '#2a2030'; g.beginPath(); g.arc(27, 24, 1.8, 0, 6.283); g.arc(37, 24, 1.8, 0, 6.283); g.fill();
  g.fillStyle = 'rgba(255,120,120,.45)'; g.beginPath(); g.arc(24, 28, 2.6, 0, 6.283); g.arc(40, 28, 2.6, 0, 6.283); g.fill();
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
  tex(sc, 'me', 64, 72, (g) => chibi(g, '#3a9fc8', '#2a4a7a', '#2a1a14', false, false));
  tex(sc, 'meF', 64, 72, (g) => chibi(g, '#3a9fc8', '#2a4a7a', '#2a1a14', true, false));
  tex(sc, 'dream', 64, 72, (g) => chibi(g, '#e2553a', '#efe6da', '#3a2418', true, true));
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
