// The rendered people (src/js/02b_people.js) as Phaser textures. They are kept at twice the size they are shown at, so they stay sharp when a scene enlarges them.
import Phaser from 'phaser';
export const peopleReady = (): boolean => !!(window as any).PEOPLE_READY?.();
export const paintPerson = (g: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number): boolean => !!(window as any).PEOPLE_TOWN?.(g, key, x, y, w, h);
// w, h: the size the scenes know this texture by. Returns false when the picture cannot be used yet
export function personTexture(sc: Phaser.Scene, key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void): boolean {
  if (sc.textures.exists(key)) return true; if (!peopleReady()) return false;
  const k = sc.game.renderer.type === Phaser.WEBGL ? 2 : 1, t = sc.textures.createCanvas(key, w * k, h * k); if (!t) return false;
  const g = t.getContext(); g.setTransform(k, 0, 0, k, 0, 0); paint(g); t.refresh();
  if (k > 1) { const f: any = t.get(); f.width = f.cutWidth = w; f.height = f.cutHeight = h; f.halfWidth = f.centerX = w / 2; f.halfHeight = f.centerY = h / 2; f.data.sourceSize.w = f.data.cut.w = w; f.data.sourceSize.h = f.data.cut.h = h; } // the texture coordinates still cover the whole picture
  return true;
}
