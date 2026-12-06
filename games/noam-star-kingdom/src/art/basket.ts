// Basketball court art: ball, hoop (back part + front rim/net so the ball can drop "into" it),
// scoreboard and the court floor. Same cartoon outline style as the rest of the game.
import Phaser from 'phaser';
import { make } from './textures';
import { INK, ell, fs, gloss, lin, rad, rr, shade, softShadow } from './draw';

export function basketTextures(scene: Phaser.Scene) {
  // basketball
  make(scene, 'bball', 104, 104, (c) => {
    ell(c, 52, 52, 46, 46);
    fs(c, rad(c, 38, 34, 4, 62, [[0, '#ffb066'], [0.6, '#ff7a1a'], [1, '#d4520c']]), 5);
    c.save(); ell(c, 52, 52, 46, 46); c.clip();
    c.strokeStyle = INK; c.lineWidth = 4;
    c.beginPath(); c.moveTo(6, 52); c.lineTo(98, 52); c.moveTo(52, 6); c.lineTo(52, 98); c.stroke();
    c.beginPath(); c.arc(-4, 52, 40, -1.1, 1.1); c.stroke();
    c.beginPath(); c.arc(108, 52, 40, Math.PI - 1.1, Math.PI + 1.1); c.stroke();
    c.restore();
    ell(c, 52, 52, 46, 46); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    gloss(c, 36, 30, 13, 7, 0.55);
  });

  // hoop: pole, backboard and the back half of the rim (drawn behind the ball)
  make(scene, 'hoop', 300, 520, (c) => {
    softShadow(c, 150, 505, 70, 12, 0.3);
    rr(c, 136, 230, 28, 280, 8); fs(c, lin(c, 136, 0, 164, 0, [[0, '#9aa3d0'], [1, '#6b739f']]), 5);
    rr(c, 100, 488, 100, 24, 8); fs(c, '#6b739f', 5);
    rr(c, 20, 20, 260, 190, 18); fs(c, lin(c, 0, 20, 0, 210, [[0, '#ffffff'], [1, '#e4e8fb']]), 7);
    rr(c, 98, 108, 104, 78, 6); c.lineWidth = 7; c.strokeStyle = '#ff5a5f'; c.stroke();
    rr(c, 136, 196, 28, 40, 4); fs(c, '#6b739f', 4);
    ell(c, 150, 236, 70, 16); c.lineWidth = 10; c.strokeStyle = shade('#ff6b1a', -0.25); c.stroke();
  });

  // front of the rim + net (drawn in front of the ball)
  make(scene, 'hoop_net', 300, 520, (c) => {
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 4;
    const top = 238, bot = 330;
    for (let i = 0; i <= 8; i++) {
      const x0 = 84 + i * 16.5, x1 = 112 + i * 9.5;
      c.beginPath(); c.moveTo(x0, top); c.lineTo(x1, bot); c.stroke();
    }
    for (let k = 1; k <= 3; k++) {
      const y = top + (bot - top) * (k / 3.2), inset = 28 * (k / 3.2);
      c.beginPath(); c.moveTo(84 + inset, y); c.quadraticCurveTo(150, y + 10, 216 - inset, y); c.stroke();
    }
    c.beginPath(); c.ellipse(150, 236, 70, 16, 0, 0, Math.PI); c.lineWidth = 16; c.strokeStyle = INK; c.stroke();
    c.lineWidth = 9; c.strokeStyle = '#ff6b1a'; c.stroke();
  });

  // ball rack for collected balls
  make(scene, 'rack', 360, 150, (c) => {
    softShadow(c, 180, 140, 160, 12, 0.3);
    rr(c, 20, 40, 320, 30, 12); fs(c, '#6b739f', 5);
    rr(c, 30, 70, 16, 70, 6); fs(c, '#6b739f', 4);
    rr(c, 314, 70, 16, 70, 6); fs(c, '#6b739f', 4);
  });

  // scoreboard frame
  make(scene, 'scoreboard', 420, 230, (c) => {
    rr(c, 70, 190, 18, 40, 4); fs(c, '#4b4f78', 4); rr(c, 332, 190, 18, 40, 4); fs(c, '#4b4f78', 4);
    rr(c, 10, 10, 400, 190, 26); fs(c, lin(c, 0, 10, 0, 200, [[0, '#3a3f78'], [1, '#22264f']]), 7);
    rr(c, 30, 30, 360, 150, 16); c.fillStyle = '#141734'; c.fill();
    for (let i = 0; i < 9; i++) { ell(c, 50 + i * 40, 22, 5, 5); c.fillStyle = i % 2 ? '#ffd23a' : '#ff5a5f'; c.fill(); }
  });
}

/** Wooden court floor for the basketball mini-games (drawn once, full screen). */
export function courtFloor(scene: Phaser.Scene, key: string, w: number, h: number) {
  if (scene.textures.exists(key)) return;
  make(scene, key, w, h, (c) => {
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, '#f3b46a'], [1, '#d98b3e']]); c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 26) {
      const off = (y / 26) % 2 ? 0 : 90;
      c.fillStyle = (y / 26) % 3 ? 'rgba(255,255,255,0.06)' : 'rgba(120,60,10,0.07)'; c.fillRect(0, y, w, 24);
      c.strokeStyle = 'rgba(120,60,10,0.18)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      for (let x = off; x < w; x += 180) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 26); c.stroke(); }
    }
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 8;
    c.beginPath(); c.ellipse(w / 2, h * 0.62, 220, 70, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, h * 0.62); c.lineTo(w, h * 0.62); c.stroke();
    c.fillStyle = 'rgba(255,90,95,0.25)'; c.beginPath(); c.ellipse(w / 2, h * 0.62, 80, 26, 0, 0, Math.PI * 2); c.fill();
  });
}
