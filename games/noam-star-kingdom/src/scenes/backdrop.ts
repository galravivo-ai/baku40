import Phaser from 'phaser';
import { skyTexture } from '../art/islands';
import { W, H } from '../ui/ui';

/** Sky with sun, drifting clouds at three depths, floating islets and twinkles. */
export function skyBackdrop(scene: Phaser.Scene, opts: { islets?: boolean; key?: string; colors?: [string, string, string] } = {}) {
  const key = opts.key ?? 'sky_map';
  const [a, b, c] = opts.colors ?? ['#4aa8ff', '#9fd8ff', '#fff3d6'];
  skyTexture(scene, key, a, b, c);
  scene.add.image(W / 2, H / 2, key).setScrollFactor(0).setDepth(-100);
  const layers = [
    { n: 4, y: [120, 420], s: [0.5, 0.7], a: 0.55, v: 6, d: -90 },
    { n: 4, y: [300, 800], s: [0.8, 1.1], a: 0.8, v: 12, d: -80 },
  ];
  layers.forEach((L) => {
    for (let i = 0; i < L.n; i++) {
      const cl = scene.add.image(Phaser.Math.Between(0, W), Phaser.Math.Between(L.y[0], L.y[1]), `cloud${i % 3}`)
        .setScale(Phaser.Math.FloatBetween(L.s[0], L.s[1])).setAlpha(L.a).setDepth(L.d).setScrollFactor(0.1);
      const v = L.v * Phaser.Math.FloatBetween(0.8, 1.3);
      const mv = (_t: number, dt: number) => { cl.x += (v * dt) / 1000; if (cl.x > W + 260) cl.x = -260; };
      scene.events.on('update', mv);
      scene.events.once('shutdown', () => scene.events.off('update', mv));
    }
  });
  if (opts.islets !== false) {
    for (const [x, y, s] of [[90, 260, 0.6], [1840, 300, 0.5], [1770, 880, 0.7], [140, 920, 0.55], [960, 140, 0.35]] as [number, number, number][]) {
      const isl = scene.add.image(x, y, 'islet').setScale(s).setDepth(-70).setAlpha(0.95);
      scene.tweens.add({ targets: isl, y: y - 14, duration: 2200 + x, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }
  const tw = scene.add.particles(0, 0, 'twinkle', {
    x: { min: 0, max: W }, y: { min: 0, max: H * 0.7 }, lifespan: 2400, scale: { start: 0, end: 0.35, ease: 'Sine.easeInOut' }, alpha: { start: 1, end: 0 },
    frequency: 380, quantity: 1, blendMode: 'ADD',
  });
  tw.setDepth(-60).setScrollFactor(0);
}
