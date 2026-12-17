// Entry: boot the classic engine (chapters 1–6, 8, 9), then host Phaser chapters on demand.
import legacySrc from './legacy.gen.js?raw';
import Phaser from 'phaser';
import { makeTextures } from './textures';
import { Undercroft } from './scenes/Undercroft';
import { Sled } from './scenes/Sled';
import { Town } from './scenes/Town';
import { Mirror } from './scenes/Mirror';
import { TrainDef } from './scenes/TrainDef';
import { Festival } from './scenes/Festival';
import { Survival } from './scenes/Survival';
import { Rooftop } from './scenes/Rooftop';
import { Archive } from './scenes/Archive';
import { Boss } from './scenes/Boss';
import { Dawn } from './scenes/Dawn';

const s = document.createElement('script');
s.textContent = legacySrc;
document.body.appendChild(s);

let game: Phaser.Game | null = null;
let pending: string | null = null;

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeTextures(this);
    this.input.keyboard!.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    if (pending) { const k = pending; pending = null; this.scene.start(k); }
  }
}

function ensureGame() {
  if (game) return game;
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'ph',
    width: 1920,
    height: 1080,
    backgroundColor: '#05070f',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { debug: false } },
    render: { antialias: true, roundPixels: false },
    scene: [Boot, Undercroft, Sled, Town, Mirror, TrainDef, Festival, Survival, Rooftop, Archive, Boss, Dawn],
  });
  (window as any).__ph = game;
  return game;
}

(window as any).PH = {
  start(key: string) {
    const g = ensureGame();
    if (!g.isBooted || !g.scene.isActive('Boot') && !g.textures.exists('floor')) { pending = key; return; }
    g.scene.getScenes(true).forEach(sc => { if (sc.scene.key !== 'Boot') sc.scene.stop(); });
    g.scene.start(key);
    g.loop.wake();
  },
  stop() {
    if (!game) return;
    game.scene.getScenes(true).forEach(sc => { if (sc.scene.key !== 'Boot') sc.scene.stop(); });
    game.loop.sleep();
  },
};
