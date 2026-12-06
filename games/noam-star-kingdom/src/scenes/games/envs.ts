// Environment builders shared by the mini-games of each world (layered, with moving parts).
import Phaser from 'phaser';
import { skyTexture, hillsTexture } from '../../art/islands';
import { W, H } from '../../ui/ui';
import { courtFloor } from '../../art/basket';

export function stadium(scene: Phaser.Scene, horizon = 430) {
  skyTexture(scene, 'sky_stadium', '#4aa8ff', '#a8dcff', '#e9f7ff');
  scene.add.image(W / 2, H / 2, 'sky_stadium').setDepth(-100);
  for (let i = 0; i < 3; i++) {
    const c = scene.add.image(300 + i * 650, 70 + (i % 2) * 40, `cloud${i}`).setScale(0.6).setAlpha(0.9).setDepth(-95);
    scene.tweens.add({ targets: c, x: c.x + 120, duration: 9000 + i * 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  const stands = scene.add.image(W / 2, horizon - 150, 'stands').setDepth(-80);
  // crowd "waves"
  scene.tweens.add({ targets: stands, y: stands.y - 4, duration: 260, yoyo: true, repeat: -1 });
  for (const x of [80, W - 80]) scene.add.image(x, horizon - 260, 'floodlight').setDepth(-85).setScale(0.9);
  const g = scene.add.graphics().setDepth(-70);
  g.fillStyle(0x47b84f).fillRect(0, horizon, W, H - horizon);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const y0 = horizon + (H - horizon) * Math.pow(i / n, 1.5), y1 = horizon + (H - horizon) * Math.pow((i + 1) / n, 1.5);
    g.fillStyle(i % 2 ? 0x55c95c : 0x47b84f).fillRect(0, y0, W, y1 - y0);
  }
  g.lineStyle(8, 0xffffff, 0.85);
  g.beginPath(); g.moveTo(240, horizon + 20); g.lineTo(W - 240, horizon + 20); g.lineTo(W + 200, H); g.moveTo(240, horizon + 20); g.lineTo(-200, H); g.strokePath();
  g.strokeEllipse(W / 2, horizon + 380, 520, 170);
  g.lineBetween(-100, horizon + 380, W + 100, horizon + 380);
  g.fillStyle(0xffffff, 0.85).fillCircle(W / 2, horizon + 380, 10);
  // ad boards
  const ad = scene.add.graphics().setDepth(-75);
  const cols = [0xff5a5f, 0x2f6fe0, 0xffd23a, 0x3ec16a];
  for (let i = 0; i < 8; i++) { ad.fillStyle(cols[i % 4]).fillRoundedRect(i * 240 + 6, horizon - 22, 228, 34, 8); }
  return horizon;
}

export function raceLand(scene: Phaser.Scene) {
  skyTexture(scene, 'sky_race', '#ff9f6b', '#ffd08a', '#fff1c9');
  scene.add.image(W / 2, H / 2, 'sky_race').setDepth(-100);
  hillsTexture(scene, 'hills_race_far', '#c48ad8', 3, 300, 60);
  hillsTexture(scene, 'hills_race_near', '#8fd47a', 9, 260, 50);
  return { far: 'hills_race_far', near: 'hills_race_near' };
}

export function dinoValley(scene: Phaser.Scene, groundY = 640) {
  skyTexture(scene, 'sky_dino', '#7ad1c8', '#c9f0c9', '#fff6d6');
  scene.add.image(W / 2, H / 2, 'sky_dino').setDepth(-100);
  const v = scene.add.image(560, groundY - 150, 'volcano').setScale(1.05).setDepth(-90);
  const smoke = scene.add.particles(v.x - 20, v.y - 200, 'puff', { speedY: { min: -90, max: -40 }, speedX: { min: -20, max: 30 }, lifespan: 3000, scale: { start: 0.6, end: 2 }, alpha: { start: 0.6, end: 0 }, frequency: 450, tint: 0xd8d0e0 });
  smoke.setDepth(-91);
  hillsTexture(scene, 'hills_dino', '#7d9c6a', 21, 320, 60);
  scene.add.tileSprite(W / 2, groundY - 40, W, 320, 'hills_dino').setDepth(-85).setOrigin(0.5, 0.6);
  const g = scene.add.graphics().setDepth(-80);
  g.fillGradientStyle(0x9ad66b, 0x9ad66b, 0x5fae55, 0x5fae55).fillRect(0, groundY, W, H - groundY);
  for (const [x, s] of [[1500, 1.0], [1800, 0.8], [140, 0.9]] as [number, number][]) scene.add.image(x, groundY + 20, 'palm').setOrigin(0.5, 1).setScale(s).setDepth(-60);
  for (const [x, y] of [[70, groundY + 70], [1860, groundY + 90], [960, groundY + 20]]) scene.add.image(x, y, 'bush').setScale(0.8).setDepth(-55);
  for (let i = 0; i < 10; i++) scene.add.image(Phaser.Math.Between(40, W - 40), Phaser.Math.Between(groundY + 40, H - 20), 'flower').setScale(0.8).setDepth(-50);
  // a pterosaur-like bird gliding far away (simple silhouette)
  const bird = scene.add.graphics().setDepth(-88);
  bird.fillStyle(0x6e5488, 0.7).fillTriangle(-40, 0, 0, -12, 40, 0).fillTriangle(-6, -4, 6, -4, 0, 10);
  bird.setPosition(-60, 160);
  scene.tweens.add({ targets: bird, x: W + 60, y: 120, duration: 22000, repeat: -1 });
  return groundY;
}

/** Indoor basketball arena: crowd, banners, lights and a wooden court. */
export function court(scene: Phaser.Scene, horizon = 520) {
  skyTexture(scene, 'sky_court', '#3b3f8f', '#6a5fc0', '#a98fe0');
  scene.add.image(W / 2, H / 2, 'sky_court').setDepth(-100);
  // lights
  for (let i = 0; i < 6; i++) {
    const x = 160 + i * 320;
    const l = scene.add.image(x, 40, 'glow').setScale(1.4).setAlpha(0.5).setBlendMode('ADD').setDepth(-96);
    scene.tweens.add({ targets: l, alpha: 0.25, yoyo: true, repeat: -1, duration: 1200 + i * 150 });
  }
  const stands = scene.add.image(W / 2, horizon - 150, 'stands').setDepth(-80);
  scene.tweens.add({ targets: stands, y: stands.y - 4, duration: 300, yoyo: true, repeat: -1 });
  const g = scene.add.graphics().setDepth(-75);
  const cols = [0xff8a1f, 0x7a5cff, 0xffd23a, 0x2fb0e8];
  for (let i = 0; i < 8; i++) g.fillStyle(cols[i % 4]).fillRoundedRect(i * 240 + 6, horizon - 22, 228, 34, 8);
  courtFloor(scene, 'court_floor', W, H - horizon);
  scene.add.image(W / 2, horizon, 'court_floor').setOrigin(0.5, 0).setDepth(-70);
  return horizon;
}
