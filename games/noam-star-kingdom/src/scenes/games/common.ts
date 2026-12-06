import Phaser from 'phaser';
import { FONT } from '../../core/fonts';
import { buttonTexture, txt } from '../../ui/ui';

const COLORS = ['#e5383b', '#2f6fe0', '#27a85a', '#8a4fe0', '#ff8a1f', '#e83e8c', '#1aa3b8'];
export const colorFor = (v: string) => COLORS[(v.charCodeAt(0) + v.length) % COLORS.length];

/** A sign showing a numeral, a letter, or a quantity of little pictures. */
export function valueSign(scene: Phaser.Scene, x: number, y: number, value: string, mode: 'symbol' | 'dots', opts: { w?: number; h?: number; dot?: string; color?: string; size?: number } = {}) {
  const c = scene.add.container(x, y);
  const n = Number(value);
  const w = opts.w ?? (mode === 'dots' ? Math.max(170, Math.min(5, n) * 52 + 40) : 160);
  const h = opts.h ?? (mode === 'dots' ? (n > 5 ? 160 : 110) : 150);
  const bg = scene.add.image(0, 0, buttonTexture(scene, w, h, '#fffaf0', 0.28));
  c.add(bg);
  if (mode === 'symbol') {
    const t = scene.add.text(0, -6, value, {
      fontFamily: FONT, fontSize: `${opts.size ?? Math.round(h * 0.72)}px`, fontStyle: '900', color: opts.color ?? colorFor(value),
      stroke: '#2b2457', strokeThickness: 8, rtl: /[֐-׿]/.test(value), padding: { x: 8, y: 8 },
    }).setOrigin(0.5);
    c.add(t);
  } else {
    const per = 5;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / per), col = i % per;
      const inRow = Math.min(per, n - row * per);
      const dx = (col - (inRow - 1) / 2) * 50;
      const dy = (n > 5 ? (row - 0.5) * 54 : 0) - 6;
      c.add(scene.add.image(-dx, dy, opts.dot ?? 'ball').setScale(0.42));
    }
  }
  c.setSize(w, h);
  return c;
}

export function numberBadge(scene: Phaser.Scene, x: number, y: number, s: string, color = '#ffd23a') {
  const c = scene.add.container(x, y);
  c.add(scene.add.image(0, 0, buttonTexture(scene, 120, 120, color, 0.5)));
  c.add(txt(scene, 0, -4, s, 72, '#ffffff', { rtl: false }));
  return c;
}

/** Collected items shown in rows of five, so a quantity is easy to see and count. */
export class CountTray {
  scene: Phaser.Scene;
  items: Phaser.GameObjects.Image[] = [];
  x: number; y: number; key: string;
  perRow: number; gap: number; scale: number;
  onRemove?: (img: Phaser.GameObjects.Image) => void;
  removable = true;

  constructor(scene: Phaser.Scene, x: number, y: number, key: string, o: { perRow?: number; gap?: number; scale?: number; onRemove?: (img: Phaser.GameObjects.Image) => void } = {}) {
    this.scene = scene; this.x = x; this.y = y; this.key = key;
    this.perRow = o.perRow ?? 5; this.gap = o.gap ?? 66; this.scale = o.scale ?? 0.55; this.onRemove = o.onRemove;
  }

  get count() { return this.items.length; }

  slot(i: number) {
    const row = Math.floor(i / this.perRow), col = i % this.perRow;
    return { x: this.x + ((this.perRow - 1) / 2 - col) * this.gap, y: this.y - row * (this.gap * 0.95) };
  }

  add(fromX: number, fromY: number, key = this.key) {
    const i = this.items.length;
    const p = this.slot(i);
    const img = this.scene.add.image(fromX, fromY, key).setScale(this.scale).setDepth(1500 + i);
    this.items.push(img);
    this.scene.tweens.add({ targets: img, x: p.x, y: p.y, duration: 450, ease: 'Cubic.easeOut' });
    this.scene.tweens.add({ targets: img, scale: this.scale * 1.25, yoyo: true, duration: 225 });
    img.setInteractive({ useHandCursor: true }).on('pointerup', () => this.removable && this.remove(img));
    return img;
  }

  remove(img: Phaser.GameObjects.Image) {
    const i = this.items.indexOf(img);
    if (i < 0) return;
    this.items.splice(i, 1);
    img.disableInteractive();
    this.onRemove?.(img);
    this.layout();
  }

  layout() {
    this.items.forEach((it, i) => { const p = this.slot(i); this.scene.tweens.add({ targets: it, x: p.x, y: p.y, duration: 250 }); });
  }

  clear() { this.items.forEach((i) => i.destroy()); this.items = []; }

  /** Bounce each item in turn while its number is spoken. Returns the time it takes. */
  countAlong(say: (n: number) => void, step = 750): number {
    this.items.forEach((it, i) => {
      this.scene.time.delayedCall(i * step, () => {
        say(i + 1);
        this.scene.tweens.add({ targets: it, y: it.y - 30, yoyo: true, duration: 180 });
        const lbl = this.scene.add.text(it.x, it.y - 60, String(i + 1), { fontFamily: FONT, fontSize: '44px', fontStyle: '900', color: '#ffe14d', stroke: '#2b2457', strokeThickness: 8 }).setOrigin(0.5).setDepth(6000);
        this.scene.tweens.add({ targets: lbl, y: lbl.y - 40, alpha: 0, delay: 500, duration: 500, onComplete: () => lbl.destroy() });
      });
    });
    return this.items.length * step;
  }
}
