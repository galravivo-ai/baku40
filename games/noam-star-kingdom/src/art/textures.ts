// Asset Manager: every picture in the game is drawn here in code (canvas 2D) and registered as a
// Phaser texture: separate objects for characters, cars, dinos, props, islands and UI.
import Phaser from 'phaser';
import { type Ctx, INK, ell, fs, gloss, lin, rad, rr, seeded, shade, softShadow, starPath } from './draw';

export function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void) {
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, w, h)!;
  const c = t.getContext();
  c.lineJoin = 'round'; c.lineCap = 'round';
  draw(c, w, h);
  t.refresh();
  return key;
}

// ---------------------------------------------------------------------------------------------
// Noam
// ---------------------------------------------------------------------------------------------
export interface Costume { suit: string; cape: string; boots: string; belt: string; glove: string; emblem: string }
export const COSTUMES: Record<string, Costume> = {
  classic: { suit: '#2f6fe0', cape: '#e5383b', boots: '#e5383b', belt: '#ffcd3c', glove: '#ffffff', emblem: '#ffffff' },
  fire: { suit: '#e8492f', cape: '#ffb627', boots: '#ffb627', belt: '#fff1a8', glove: '#fff1a8', emblem: '#7a1c12' },
  jungle: { suit: '#27a85a', cape: '#ffcd3c', boots: '#7a4a24', belt: '#7a4a24', glove: '#fff4c8', emblem: '#ffffff' },
  galaxy: { suit: '#4b33a8', cape: '#22c7d9', boots: '#22c7d9', belt: '#ffcd3c', glove: '#ffffff', emblem: '#1b1446' },
  gold: { suit: '#f2b51b', cape: '#2f6fe0', boots: '#2f6fe0', belt: '#ffffff', glove: '#ffffff', emblem: '#2f6fe0' },
};

export function noamHead(scene: Phaser.Scene, skin: string, hair: string, expr: 'smile' | 'happy') {
  const key = `noam_head_${skin}_${hair}_${expr}`;
  return make(scene, key, 250, 260, (c) => {
    const cx = 125, cy = 145;
    // ears
    for (const x of [26, 224]) { ell(c, x, cy + 8, 20, 26); fs(c, lin(c, 0, cy - 20, 0, cy + 30, [[0, shade(skin, 0.1)], [1, shade(skin, -0.12)]]), 5); }
    // face
    ell(c, cx, cy, 100, 102);
    fs(c, rad(c, cx - 25, cy - 30, 10, 140, [[0, shade(skin, 0.25)], [0.6, skin], [1, shade(skin, -0.18)]]), 6);
    // cheeks
    c.save(); c.globalAlpha = 0.35; ell(c, cx - 62, cy + 45, 20, 13); c.fillStyle = '#ff7f8a'; c.fill(); ell(c, cx + 62, cy + 45, 20, 13); c.fill(); c.restore();
    // hair
    c.beginPath();
    c.moveTo(cx - 102, cy + 4);
    c.bezierCurveTo(cx - 112, cy - 90, cx - 40, cy - 128, cx + 10, cy - 122);
    c.bezierCurveTo(cx + 80, cy - 125, cx + 116, cy - 80, cx + 102, cy + 4);
    c.lineTo(cx + 90, cy - 30);
    c.quadraticCurveTo(cx + 70, cy - 52, cx + 52, cy - 46);
    c.quadraticCurveTo(cx + 40, cy - 70, cx + 18, cy - 50);
    c.quadraticCurveTo(cx - 4, cy - 74, cx - 22, cy - 50);
    c.quadraticCurveTo(cx - 48, cy - 72, cx - 62, cy - 44);
    c.quadraticCurveTo(cx - 84, cy - 50, cx - 92, cy - 24);
    c.closePath();
    fs(c, lin(c, 0, cy - 125, 0, cy, [[0, shade(hair, 0.18)], [1, shade(hair, -0.2)]]), 6);
    // tuft
    c.beginPath(); c.moveTo(cx - 10, cy - 118); c.quadraticCurveTo(cx + 10, cy - 150, cx + 34, cy - 140); c.quadraticCurveTo(cx + 18, cy - 128, cx + 22, cy - 116); c.closePath();
    fs(c, shade(hair, 0.05), 5);
    c.save(); c.globalAlpha = 0.25; c.strokeStyle = '#fff'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(cx - 60, cy - 88); c.quadraticCurveTo(cx - 20, cy - 112, cx + 30, cy - 104); c.stroke(); c.restore();
    // eyebrows
    c.strokeStyle = shade(hair, -0.1); c.lineWidth = 8;
    c.beginPath(); c.moveTo(cx - 62, cy - 30); c.quadraticCurveTo(cx - 42, cy - 40, cx - 22, cy - 32); c.stroke();
    c.beginPath(); c.moveTo(cx + 22, cy - 32); c.quadraticCurveTo(cx + 42, cy - 40, cx + 62, cy - 30); c.stroke();
    // eyes
    for (const ex of [cx - 40, cx + 40]) {
      ell(c, ex, cy + 2, 17, 21); fs(c, '#fff', 3);
      ell(c, ex + 2, cy + 5, 11, 13); c.fillStyle = '#4a2c1a'; c.fill();
      ell(c, ex + 2, cy + 6, 6, 7); c.fillStyle = '#16101f'; c.fill();
      ell(c, ex - 3, cy - 1, 4.5, 5); c.fillStyle = '#fff'; c.fill();
      ell(c, ex + 6, cy + 11, 2, 2); c.fill();
    }
    // glasses
    c.lineWidth = 7; c.strokeStyle = '#23305f';
    for (const ex of [cx - 40, cx + 40]) {
      rr(c, ex - 34, cy - 30, 68, 62, 26);
      c.save(); c.globalAlpha = 0.12; c.fillStyle = '#9fd8ff'; c.fill(); c.restore();
      c.stroke();
      c.save(); c.globalAlpha = 0.55; c.strokeStyle = '#fff'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(ex - 22, cy - 18); c.lineTo(ex - 10, cy - 24); c.stroke(); c.restore();
    }
    c.beginPath(); c.moveTo(cx - 6, cy - 6); c.quadraticCurveTo(cx, cy - 12, cx + 6, cy - 6); c.stroke();
    c.beginPath(); c.moveTo(cx - 74, cy - 10); c.lineTo(cx - 98, cy - 4); c.moveTo(cx + 74, cy - 10); c.lineTo(cx + 98, cy - 4); c.stroke();
    // nose
    c.strokeStyle = shade(skin, -0.35); c.lineWidth = 4;
    c.beginPath(); c.moveTo(cx - 6, cy + 38); c.quadraticCurveTo(cx, cy + 44, cx + 6, cy + 38); c.stroke();
    // mouth
    if (expr === 'happy') {
      c.beginPath(); c.moveTo(cx - 32, cy + 56); c.quadraticCurveTo(cx, cy + 62, cx + 32, cy + 56); c.quadraticCurveTo(cx + 26, cy + 96, cx, cy + 96); c.quadraticCurveTo(cx - 26, cy + 96, cx - 32, cy + 56); c.closePath();
      fs(c, '#8e2333', 5);
      c.save(); c.clip();
      rr(c, cx - 28, cy + 52, 56, 14, 4); c.fillStyle = '#fff'; c.fill();
      ell(c, cx, cy + 94, 18, 12); c.fillStyle = '#ff7d8a'; c.fill();
      c.restore();
    } else {
      c.strokeStyle = '#7a2230'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(cx - 28, cy + 58); c.quadraticCurveTo(cx, cy + 82, cx + 28, cy + 58); c.stroke();
    }
  });
}

export function noamParts(scene: Phaser.Scene, costumeId: string) {
  const k = COSTUMES[costumeId] ?? COSTUMES.classic;
  const id = costumeId in COSTUMES ? costumeId : 'classic';
  make(scene, `noam_torso_${id}`, 180, 190, (c) => {
    c.beginPath();
    c.moveTo(22, 30); c.quadraticCurveTo(90, 6, 158, 30);
    c.quadraticCurveTo(170, 90, 144, 166); c.lineTo(36, 166); c.quadraticCurveTo(10, 90, 22, 30); c.closePath();
    fs(c, lin(c, 0, 0, 180, 0, [[0, shade(k.suit, -0.2)], [0.35, shade(k.suit, 0.15)], [0.7, k.suit], [1, shade(k.suit, -0.25)]]), 6);
    // collar
    c.beginPath(); c.moveTo(62, 22); c.quadraticCurveTo(90, 40, 118, 22); c.strokeStyle = shade(k.suit, -0.35); c.lineWidth = 5; c.stroke();
    // belt
    rr(c, 32, 140, 116, 26, 8); fs(c, lin(c, 0, 140, 0, 166, [[0, shade(k.belt, 0.2)], [1, shade(k.belt, -0.2)]]), 5);
    rr(c, 76, 137, 28, 32, 6); fs(c, shade(k.belt, -0.1), 4);
    // emblem
    ell(c, 90, 84, 42, 40); fs(c, rad(c, 80, 72, 4, 46, [[0, '#fff'], [1, shade(k.emblem, -0.08)]]), 5);
    starPath(c, 90, 86, 32, 14);
    fs(c, lin(c, 0, 54, 0, 118, [[0, '#fff3a0'], [0.5, '#ffcc2e'], [1, '#f08c00']]), 4);
    gloss(c, 62, 56, 22, 9, 0.3);
  });
  make(scene, `noam_arm_${id}`, 64, 140, (c) => {
    rr(c, 12, 4, 40, 96, 20); fs(c, lin(c, 12, 0, 52, 0, [[0, shade(k.suit, 0.12)], [1, shade(k.suit, -0.25)]]), 5);
    rr(c, 8, 84, 48, 18, 8); fs(c, k.glove, 4);
    ell(c, 32, 114, 22, 22); fs(c, rad(c, 26, 108, 2, 26, [[0, '#fff'], [1, shade(k.glove, -0.12)]]), 5);
  });
  make(scene, `noam_leg_${id}`, 74, 140, (c) => {
    rr(c, 14, 0, 46, 84, 16); fs(c, lin(c, 14, 0, 60, 0, [[0, shade(k.suit, 0.08)], [1, shade(k.suit, -0.3)]]), 5);
    c.beginPath(); c.moveTo(10, 72); c.lineTo(62, 72); c.quadraticCurveTo(70, 112, 70, 124); c.quadraticCurveTo(70, 136, 52, 136); c.lineTo(16, 136); c.quadraticCurveTo(4, 136, 6, 120); c.closePath();
    fs(c, lin(c, 0, 72, 0, 136, [[0, shade(k.boots, 0.15)], [1, shade(k.boots, -0.25)]]), 5);
    rr(c, 8, 70, 58, 14, 6); fs(c, shade(k.boots, 0.25), 4);
  });
  make(scene, `noam_cape_${id}`, 240, 280, (c) => {
    c.beginPath();
    c.moveTo(78, 6); c.lineTo(162, 6);
    c.quadraticCurveTo(220, 130, 232, 262);
    c.quadraticCurveTo(200, 246, 176, 266); c.quadraticCurveTo(150, 248, 120, 268); c.quadraticCurveTo(92, 248, 64, 266); c.quadraticCurveTo(38, 246, 8, 262);
    c.quadraticCurveTo(20, 130, 78, 6); c.closePath();
    fs(c, lin(c, 0, 0, 240, 0, [[0, shade(k.cape, -0.3)], [0.3, shade(k.cape, 0.1)], [0.55, k.cape], [1, shade(k.cape, -0.35)]]), 6);
    c.strokeStyle = shade(k.cape, -0.3); c.lineWidth = 4;
    for (const x of [90, 150]) { c.beginPath(); c.moveTo(x + (x < 120 ? 10 : -10), 40); c.quadraticCurveTo(x, 150, x + (x < 120 ? -12 : 12), 250); c.stroke(); }
  });
  return id;
}

// ---------------------------------------------------------------------------------------------
// Generic props
// ---------------------------------------------------------------------------------------------
function starTex(c: Ctx, cx: number, cy: number, R: number, lw = 6) {
  starPath(c, cx, cy, R, R * 0.48);
  fs(c, lin(c, 0, cy - R, 0, cy + R, [[0, '#fff6b0'], [0.45, '#ffd23a'], [1, '#f39200']]), lw);
  starPath(c, cx - R * 0.05, cy - R * 0.1, R * 0.55, R * 0.26);
  c.save(); c.globalAlpha = 0.45; c.fillStyle = '#fffbe0'; c.fill(); c.restore();
}

export function carColorTextures(scene: Phaser.Scene, id: string, color: string) {
  make(scene, `car_rear_${id}`, 270, 200, (c) => {
    softShadow(c, 135, 182, 130, 18, 0.4);
    for (const x of [22, 192]) { rr(c, x, 128, 56, 60, 14); fs(c, lin(c, x, 0, x + 56, 0, [[0, '#2b2b3d'], [0.5, '#555570'], [1, '#22222f']]), 5); }
    c.beginPath(); c.moveTo(70, 60); c.quadraticCurveTo(135, 6, 200, 60); c.closePath(); fs(c, lin(c, 0, 10, 0, 60, [[0, shade(color, 0.2)], [1, color]]), 6);
    rr(c, 14, 56, 242, 96, 34); fs(c, lin(c, 0, 56, 0, 152, [[0, shade(color, 0.3)], [0.45, color], [1, shade(color, -0.35)]]), 6);
    c.beginPath(); c.moveTo(82, 58); c.quadraticCurveTo(135, 18, 188, 58); c.closePath(); fs(c, lin(c, 0, 26, 0, 58, [[0, '#9fdcff'], [1, '#2c4f8f']]), 4);
    rr(c, 6, 42, 258, 16, 7); fs(c, shade(color, -0.4), 5);
    for (const x of [30, 214]) { rr(c, x, 80, 26, 22, 8); fs(c, rad(c, x + 13, 91, 1, 20, [[0, '#fff2c0'], [0.4, '#ff3b30'], [1, '#a5100a']]), 4); }
    rr(c, 106, 96, 58, 30, 6); fs(c, '#fdfdf5', 4);
    starPath(c, 135, 111, 11, 5); fs(c, '#ffc31f', 2);
    rr(c, 40, 132, 190, 16, 6); fs(c, '#2b2b3d', 4);
    gloss(c, 80, 72, 40, 8, 0.35, 0);
  });
  make(scene, `car_top_${id}`, 160, 260, (c) => {
    softShadow(c, 82, 136, 80, 124, 0.3);
    for (const [x, y] of [[8, 46], [128, 46], [8, 178], [128, 178]]) { rr(c, x, y, 24, 48, 9); fs(c, '#2a2a38', 4); }
    rr(c, 18, 12, 124, 236, 48); fs(c, lin(c, 18, 0, 142, 0, [[0, shade(color, -0.3)], [0.3, shade(color, 0.25)], [0.7, color], [1, shade(color, -0.35)]]), 6);
    rr(c, 70, 14, 20, 232, 8); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
    c.beginPath(); c.moveTo(34, 92); c.quadraticCurveTo(80, 64, 126, 92); c.lineTo(118, 120); c.quadraticCurveTo(80, 108, 42, 120); c.closePath(); fs(c, lin(c, 0, 70, 0, 120, [[0, '#bfe9ff'], [1, '#3a6aa8']]), 4);
    rr(c, 40, 124, 80, 64, 16); fs(c, shade(color, -0.12), 4);
    c.beginPath(); c.moveTo(42, 196); c.quadraticCurveTo(80, 206, 118, 196); c.lineTo(112, 214); c.quadraticCurveTo(80, 222, 48, 214); c.closePath(); fs(c, '#3a6aa8', 4);
    for (const x of [34, 110]) { ell(c, x + 8, 26, 12, 8); fs(c, '#fff7b0', 3); }
  });
  make(scene, `car_side_${id}`, 330, 170, (c) => {
    softShadow(c, 165, 150, 150, 14, 0.35);
    c.beginPath();
    c.moveTo(14, 112); c.lineTo(18, 72); c.quadraticCurveTo(60, 64, 96, 62); c.quadraticCurveTo(130, 22, 184, 22); c.quadraticCurveTo(226, 22, 252, 60);
    c.quadraticCurveTo(310, 68, 318, 92); c.lineTo(318, 116); c.quadraticCurveTo(300, 130, 280, 130); c.lineTo(40, 130); c.quadraticCurveTo(14, 130, 14, 112); c.closePath();
    fs(c, lin(c, 0, 22, 0, 130, [[0, shade(color, 0.3)], [0.5, color], [1, shade(color, -0.35)]]), 6);
    c.beginPath(); c.moveTo(112, 62); c.quadraticCurveTo(138, 32, 180, 32); c.lineTo(180, 62); c.closePath(); fs(c, lin(c, 0, 32, 0, 62, [[0, '#c2ecff'], [1, '#3a6aa8']]), 4);
    c.beginPath(); c.moveTo(192, 32); c.quadraticCurveTo(222, 34, 238, 62); c.lineTo(192, 62); c.closePath(); fs(c, lin(c, 0, 32, 0, 62, [[0, '#c2ecff'], [1, '#3a6aa8']]), 4);
    rr(c, 30, 84, 270, 12, 6); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
    rr(c, 6, 54, 40, 12, 5); fs(c, shade(color, -0.4), 4); rr(c, 22, 60, 8, 16, 3); fs(c, shade(color, -0.4), 3);
    ell(c, 306, 88, 10, 8); fs(c, '#fff6a8', 3);
    for (const x of [78, 256]) {
      ell(c, x, 128, 32, 32); fs(c, '#262633', 6);
      ell(c, x, 128, 16, 16); fs(c, lin(c, 0, 112, 0, 144, [[0, '#f4f4ff'], [1, '#9a9ab8']]), 4);
    }
    gloss(c, 150, 46, 30, 6, 0.4, -0.1);
  });
}

export function dinoTextures(scene: Phaser.Scene, id: string, color: string) {
  const plates = shade(color, -0.25), belly = shade(color, 0.55);
  make(scene, `dino_${id}`, 460, 420, (c) => {
    softShadow(c, 230, 395, 170, 20, 0.35);
    // far legs
    for (const x of [150, 290]) { rr(c, x, 300, 52, 90, 22); fs(c, shade(color, -0.3), 6); }
    // tail
    c.beginPath(); c.moveTo(120, 230); c.quadraticCurveTo(40, 250, 8, 196); c.quadraticCurveTo(60, 300, 150, 320); c.closePath();
    fs(c, lin(c, 0, 190, 0, 320, [[0, shade(color, 0.1)], [1, shade(color, -0.2)]]), 6);
    // plates
    for (let i = 0; i < 6; i++) {
      const x = 130 + i * 40, y = 168 - Math.sin((i / 5) * Math.PI) * 22;
      c.beginPath(); c.moveTo(x - 20, y + 24); c.quadraticCurveTo(x, y - 30, x + 20, y + 24); c.closePath(); fs(c, plates, 5);
    }
    // neck + head
    c.beginPath(); c.moveTo(300, 210); c.quadraticCurveTo(330, 120, 360, 92); c.lineTo(410, 120); c.quadraticCurveTo(380, 180, 372, 260); c.closePath();
    fs(c, lin(c, 300, 0, 410, 0, [[0, color], [1, shade(color, -0.2)]]), 6);
    // body
    ell(c, 230, 262, 150, 104); fs(c, rad(c, 200, 210, 20, 200, [[0, shade(color, 0.3)], [0.6, color], [1, shade(color, -0.25)]]), 6);
    ell(c, 250, 300, 96, 56); c.fillStyle = belly; c.fill();
    const r = seeded(id.length * 31 + 7);
    c.save(); c.globalAlpha = 0.35; c.fillStyle = shade(color, -0.35);
    for (let i = 0; i < 7; i++) { ell(c, 140 + r() * 160, 200 + r() * 50, 8 + r() * 10, 6 + r() * 8); c.fill(); }
    c.restore();
    // near legs
    for (const x of [176, 316]) { rr(c, x, 310, 58, 86, 24); fs(c, lin(c, x, 0, x + 58, 0, [[0, shade(color, 0.1)], [1, shade(color, -0.2)]]), 6);
      for (let t = 0; t < 3; t++) { ell(c, x + 12 + t * 17, 392, 7, 5); c.fillStyle = '#fff8e6'; c.fill(); } }
    // head
    ell(c, 382, 92, 72, 58); fs(c, rad(c, 360, 70, 10, 90, [[0, shade(color, 0.35)], [1, color]]), 6);
    ell(c, 420, 108, 44, 34); fs(c, shade(color, 0.12), 0);
    ell(c, 372, 74, 19, 22); fs(c, '#fff', 4);
    ell(c, 377, 78, 11, 13); c.fillStyle = '#1d1430'; c.fill();
    ell(c, 372, 72, 4.5, 5); c.fillStyle = '#fff'; c.fill();
    ell(c, 440, 92, 5, 4); c.fillStyle = shade(color, -0.45); c.fill();
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(392, 118); c.quadraticCurveTo(420, 136, 448, 112); c.stroke();
    c.save(); c.globalAlpha = 0.4; ell(c, 350, 110, 14, 9); c.fillStyle = '#ff7f9a'; c.fill(); c.restore();
  });
  make(scene, `baby_${id}`, 180, 180, (c) => {
    softShadow(c, 90, 166, 60, 10, 0.3);
    c.beginPath(); c.moveTo(50, 120); c.quadraticCurveTo(10, 130, 6, 100); c.quadraticCurveTo(30, 150, 70, 146); c.closePath(); fs(c, color, 5);
    for (const x of [62, 104]) { rr(c, x, 128, 26, 38, 12); fs(c, shade(color, -0.15), 5); }
    ell(c, 86, 122, 54, 40); fs(c, rad(c, 76, 106, 4, 70, [[0, shade(color, 0.35)], [1, color]]), 5);
    ell(c, 92, 134, 32, 20); c.fillStyle = belly; c.fill();
    ell(c, 110, 66, 50, 44); fs(c, rad(c, 98, 50, 6, 70, [[0, shade(color, 0.4)], [1, color]]), 5);
    for (const [ex, ey] of [[96, 60], [128, 60]]) { ell(c, ex, ey, 11, 13); fs(c, '#fff', 3); ell(c, ex + 2, ey + 2, 7, 8); c.fillStyle = '#1d1430'; c.fill(); ell(c, ex - 1, ey - 2, 3, 3); c.fillStyle = '#fff'; c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(100, 84); c.quadraticCurveTo(113, 96, 126, 84); c.stroke();
    c.save(); c.globalAlpha = 0.45; ell(c, 82, 82, 9, 6); c.fillStyle = '#ff7f9a'; c.fill(); ell(c, 142, 80, 9, 6); c.fill(); c.restore();
    // egg shell hat
    c.beginPath(); c.moveTo(78, 40); c.lineTo(86, 26); c.lineTo(96, 36); c.lineTo(108, 22); c.lineTo(120, 36); c.lineTo(132, 24); c.lineTo(140, 40); c.quadraticCurveTo(110, 4, 78, 40); c.closePath();
    fs(c, '#fff6e0', 4);
  });
}

export function registerAll(scene: Phaser.Scene) {
  make(scene, 'star', 130, 130, (c) => starTex(c, 65, 68, 58));
  make(scene, 'star_small', 60, 60, (c) => starTex(c, 30, 31, 26, 4));
  make(scene, 'gem', 110, 110, (c) => {
    c.beginPath(); c.moveTo(30, 18); c.lineTo(80, 18); c.lineTo(102, 44); c.lineTo(55, 100); c.lineTo(8, 44); c.closePath();
    fs(c, lin(c, 0, 18, 0, 100, [[0, '#b8f3ff'], [0.5, '#35b6f0'], [1, '#1a5fd0']]), 5);
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(8, 44); c.lineTo(102, 44); c.moveTo(30, 18); c.lineTo(42, 44); c.lineTo(55, 100); c.lineTo(68, 44); c.lineTo(80, 18); c.stroke();
    gloss(c, 38, 30, 12, 5, 0.7, -0.3);
  });
  make(scene, 'spark', 48, 48, (c) => { ell(c, 24, 24, 24, 24); c.fillStyle = rad(c, 24, 24, 0, 24, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,250,200,0.8)'], [1, 'rgba(255,240,150,0)']]); c.fill(); });
  make(scene, 'glow', 256, 256, (c) => { ell(c, 128, 128, 128, 128); c.fillStyle = rad(c, 128, 128, 0, 128, [[0, 'rgba(255,245,190,0.9)'], [0.4, 'rgba(255,220,120,0.35)'], [1, 'rgba(255,220,120,0)']]); c.fill(); });
  make(scene, 'twinkle', 64, 64, (c) => { starPath(c, 32, 32, 30, 6, 4, 0); c.fillStyle = '#fff'; c.fill(); });
  make(scene, 'confetti', 18, 12, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 18, 12); });
  make(scene, 'puff', 90, 90, (c) => { ell(c, 45, 45, 42, 42); c.fillStyle = rad(c, 45, 45, 0, 45, [[0, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(240,240,255,0.7)'], [1, 'rgba(240,240,255,0)']]); c.fill(); });
  make(scene, 'heart', 60, 56, (c) => {
    c.beginPath(); c.moveTo(30, 50); c.bezierCurveTo(-6, 26, 8, -4, 30, 14); c.bezierCurveTo(52, -4, 66, 26, 30, 50); c.closePath();
    fs(c, lin(c, 0, 0, 0, 50, [[0, '#ff9db5'], [1, '#e8355f']]), 4); gloss(c, 20, 16, 7, 4, 0.6);
  });
  make(scene, 'shadow', 200, 60, (c) => softShadow(c, 100, 30, 100, 30, 0.38));

  for (let i = 0; i < 3; i++) {
    make(scene, `cloud${i}`, 380, 180, (c) => {
      const r = seeded(11 + i * 17);
      const blobs = Array.from({ length: 6 }, (_, k) => ({ x: 60 + k * 52 + r() * 20, y: 110 - Math.sin((k / 5) * Math.PI) * (40 + r() * 30), rr: 46 + r() * 28 }));
      c.save(); c.fillStyle = 'rgba(160,190,240,0.45)';
      blobs.forEach((b) => { ell(c, b.x + 4, b.y + 12, b.rr, b.rr * 0.9); c.fill(); }); c.restore();
      blobs.forEach((b) => { ell(c, b.x, b.y, b.rr, b.rr * 0.9); c.fillStyle = rad(c, b.x - 10, b.y - 20, 4, b.rr * 1.2, [[0, '#ffffff'], [1, '#e2ecff']]); c.fill(); });
      ell(c, 190, 140, 160, 26); c.fillStyle = '#e8f0ff'; c.fill();
    });
  }

  // ----- football -------------------------------------------------------------------------
  make(scene, 'ball', 104, 104, (c) => {
    ell(c, 52, 52, 46, 46); fs(c, rad(c, 38, 36, 4, 60, [[0, '#ffffff'], [0.7, '#eef0f8'], [1, '#b5bad0']]), 5);
    c.save(); ell(c, 52, 52, 46, 46); c.clip();
    const pent = (x: number, y: number, s: number) => { starPath(c, x, y, s, s * 0.81, 5); c.fillStyle = '#2b2b3d'; c.fill(); };
    pent(52, 50, 15); pent(20, 34, 12); pent(84, 34, 12); pent(30, 84, 12); pent(76, 86, 12); pent(52, 8, 10);
    c.strokeStyle = '#2b2b3d'; c.lineWidth = 2.5;
    c.beginPath(); for (const [x, y] of [[20, 34], [84, 34], [30, 84], [76, 86], [52, 8]]) { c.moveTo(52, 50); c.lineTo(x, y); } c.stroke();
    c.restore();
    ell(c, 52, 52, 46, 46); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    gloss(c, 36, 30, 14, 8, 0.6);
  });
  make(scene, 'goal', 400, 250, (c) => {
    c.beginPath(); c.moveTo(30, 40); c.lineTo(370, 40); c.lineTo(340, 20); c.lineTo(60, 20); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fill();
    c.save(); c.beginPath(); c.moveTo(30, 40); c.lineTo(60, 20); c.lineTo(340, 20); c.lineTo(370, 40); c.lineTo(370, 240); c.lineTo(30, 240); c.closePath(); c.clip();
    c.fillStyle = 'rgba(230,240,255,0.25)'; c.fillRect(0, 0, 400, 250);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2;
    for (let x = 0; x < 420; x += 18) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 30, 250); c.stroke(); }
    for (let y = 0; y < 260; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(400, y); c.stroke(); }
    c.restore();
    c.lineWidth = 16; c.strokeStyle = INK;
    c.beginPath(); c.moveTo(30, 244); c.lineTo(30, 32); c.lineTo(370, 32); c.lineTo(370, 244); c.stroke();
    c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.stroke();
  });
  make(scene, 'bear', 240, 270, (c) => {
    const fur = '#a8693a';
    softShadow(c, 120, 255, 90, 14, 0.35);
    for (const x of [72, 132]) { rr(c, x, 200, 40, 56, 16); fs(c, shade(fur, -0.15), 5); }
    ell(c, 120, 176, 76, 70); fs(c, lin(c, 0, 106, 0, 246, [[0, '#33c46b'], [1, '#1f8a49']]), 6);
    rr(c, 98, 140, 44, 50, 8); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill();
    c.fillStyle = '#1f8a49'; c.font = '900 38px Rubik, Arial'; c.textAlign = 'center'; c.fillText('1', 120, 180);
    for (const [x, rot] of [[34, -0.5], [206, 0.5]] as const) {
      c.save(); c.translate(x, 150); c.rotate(rot); rr(c, -16, -10, 32, 56, 14); fs(c, fur, 5);
      ell(c, 0, 52, 28, 26); fs(c, rad(c, -6, 44, 2, 30, [[0, '#ffd27a'], [1, '#ff8a1f']]), 5); c.restore();
    }
    for (const x of [62, 178]) { ell(c, x, 34, 22, 22); fs(c, fur, 5); ell(c, x, 34, 11, 11); c.fillStyle = '#e8a77c'; c.fill(); }
    ell(c, 120, 80, 72, 64); fs(c, rad(c, 104, 60, 6, 90, [[0, shade(fur, 0.25)], [1, fur]]), 6);
    ell(c, 120, 104, 34, 26); c.fillStyle = '#f3d0a8'; c.fill();
    ell(c, 120, 92, 12, 9); c.fillStyle = INK; c.fill();
    for (const x of [94, 146]) { ell(c, x, 70, 9, 11); c.fillStyle = INK; c.fill(); ell(c, x - 3, 66, 3, 3); c.fillStyle = '#fff'; c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(106, 110); c.quadraticCurveTo(120, 122, 134, 110); c.stroke();
    c.save(); c.globalAlpha = 0.4; ell(c, 76, 98, 11, 7); c.fillStyle = '#ff7f8a'; c.fill(); ell(c, 164, 98, 11, 7); c.fill(); c.restore();
  });
  make(scene, 'crate', 280, 170, (c) => {
    softShadow(c, 140, 160, 130, 12, 0.35);
    c.beginPath(); c.moveTo(14, 30); c.lineTo(266, 30); c.lineTo(244, 158); c.lineTo(36, 158); c.closePath();
    fs(c, lin(c, 0, 30, 0, 158, [[0, '#ffb84d'], [1, '#d9771f']]), 6);
    c.strokeStyle = 'rgba(120,60,10,0.45)'; c.lineWidth = 4;
    for (let x = 50; x < 250; x += 36) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + (x < 140 ? 6 : -6), 150); c.stroke(); }
    rr(c, 6, 18, 268, 26, 10); fs(c, '#ff9e2c', 5);
  });
  make(scene, 'whistle_board', 220, 200, (c) => {
    rr(c, 96, 100, 28, 100, 6); fs(c, '#9a6235', 5);
    rr(c, 10, 10, 200, 120, 22); fs(c, lin(c, 0, 10, 0, 130, [[0, '#fffdf2'], [1, '#f0e2c0']]), 6);
  });
  make(scene, 'stands', 1920, 300, (c) => {
    c.fillStyle = lin(c, 0, 0, 0, 300, [[0, '#5b4bb5'], [1, '#3a2f86']]); c.fillRect(0, 0, 1920, 300);
    const r = seeded(99);
    const cols = ['#ff5a5f', '#ffd23f', '#3ec1ff', '#7cff8a', '#ff8ad8', '#ffffff', '#ff9f1c'];
    for (let row = 0; row < 5; row++) {
      const y = 40 + row * 52;
      c.fillStyle = row % 2 ? '#4a3ea0' : '#544ab0'; c.fillRect(0, y + 20, 1920, 32);
      for (let x = 18 + (row % 2) * 22; x < 1920; x += 44) {
        const col = cols[Math.floor(r() * cols.length)];
        rr(c, x - 15, y + 6, 30, 30, 10); c.fillStyle = col; c.fill();
        ell(c, x, y - 4, 13, 13); c.fillStyle = ['#f2c7a0', '#c98e62', '#8a5a3b', '#ffdcb8'][Math.floor(r() * 4)]; c.fill();
        if (r() < 0.25) { rr(c, x - 4, y - 36, 8, 26, 4); c.fillStyle = col; c.fill(); }
      }
    }
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, 0, 1920, 22);
    c.fillStyle = '#2b2165'; c.fillRect(0, 288, 1920, 12);
  });
  make(scene, 'floodlight', 120, 360, (c) => {
    rr(c, 52, 70, 16, 290, 6); fs(c, '#8a90b8', 4);
    rr(c, 6, 6, 108, 70, 12); fs(c, '#5a5f8a', 5);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ell(c, 26 + i * 34, 26 + j * 30, 12, 11); c.fillStyle = rad(c, 26 + i * 34, 26 + j * 30, 0, 12, [[0, '#ffffff'], [1, '#ffe27a']]); c.fill(); }
  });

  // ----- race ----------------------------------------------------------------------------
  make(scene, 'gate', 360, 120, (c) => {
    rr(c, 6, 6, 348, 100, 26); fs(c, lin(c, 0, 6, 0, 106, [[0, '#ffffff'], [1, '#e4e9ff']]), 7);
    c.save(); rr(c, 6, 6, 348, 22, 12); c.clip();
    for (let x = 0; x < 360; x += 22) { c.fillStyle = (x / 22) % 2 ? '#2b2457' : '#ffffff'; c.fillRect(x, 6, 22, 11); c.fillStyle = (x / 22) % 2 ? '#ffffff' : '#2b2457'; c.fillRect(x, 17, 22, 11); }
    c.restore();
  });
  make(scene, 'pillar', 40, 300, (c) => { rr(c, 6, 0, 28, 300, 10); fs(c, lin(c, 6, 0, 34, 0, [[0, '#ff6b6b'], [1, '#c92a2a']]), 5); for (let y = 30; y < 300; y += 60) { c.fillStyle = '#fff'; c.fillRect(9, y, 22, 24); } });
  make(scene, 'cone', 70, 80, (c) => {
    c.beginPath(); c.moveTo(35, 6); c.lineTo(58, 68); c.lineTo(12, 68); c.closePath(); fs(c, lin(c, 12, 0, 58, 0, [[0, '#ffa24d'], [1, '#e8590c']]), 5);
    rr(c, 20, 34, 30, 10, 3); c.fillStyle = '#fff'; c.fill(); rr(c, 4, 64, 62, 12, 4); fs(c, '#e8590c', 4);
  });
  make(scene, 'flag_finish', 160, 220, (c) => {
    rr(c, 10, 10, 12, 206, 5); fs(c, '#d9d9e8', 4);
    c.save(); c.beginPath(); c.moveTo(22, 14); c.quadraticCurveTo(80, 0, 150, 20); c.lineTo(150, 100); c.quadraticCurveTo(80, 80, 22, 94); c.closePath(); c.clip();
    for (let x = 0; x < 8; x++) for (let y = 0; y < 6; y++) { c.fillStyle = (x + y) % 2 ? '#2b2457' : '#fff'; c.fillRect(22 + x * 17, y * 17, 17, 17); }
    c.restore();
    c.beginPath(); c.moveTo(22, 14); c.quadraticCurveTo(80, 0, 150, 20); c.lineTo(150, 100); c.quadraticCurveTo(80, 80, 22, 94); c.closePath(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  });
  make(scene, 'tire_stack', 110, 110, (c) => {
    for (let i = 0; i < 3; i++) { ell(c, 55, 90 - i * 28, 46, 18); fs(c, i % 2 ? '#ff5a5f' : '#2a2a38', 5); ell(c, 55, 88 - i * 28, 20, 7); c.fillStyle = '#15151f'; c.fill(); }
  });

  // ----- dinos ---------------------------------------------------------------------------
  make(scene, 'egg', 170, 210, (c) => {
    softShadow(c, 85, 196, 62, 12, 0.35);
    c.beginPath(); c.moveTo(85, 8); c.bezierCurveTo(150, 8, 162, 120, 158, 140); c.bezierCurveTo(154, 180, 122, 196, 85, 196); c.bezierCurveTo(48, 196, 16, 180, 12, 140); c.bezierCurveTo(8, 120, 20, 8, 85, 8); c.closePath();
    fs(c, rad(c, 60, 60, 6, 170, [[0, '#ffffff'], [0.6, '#fff3d6'], [1, '#e8cf9a']]), 6);
    gloss(c, 52, 50, 16, 26, 0.5, 0.3);
  });
  make(scene, 'nest', 900, 190, (c) => {
    softShadow(c, 450, 160, 440, 30, 0.35);
    ell(c, 450, 110, 430, 70); fs(c, lin(c, 0, 40, 0, 180, [[0, '#c8904f'], [1, '#7a4f25']]), 7);
    c.strokeStyle = 'rgba(90,50,20,0.55)'; c.lineWidth = 5;
    const r = seeded(5);
    for (let i = 0; i < 60; i++) { const x = 40 + r() * 820, y = 70 + r() * 90; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y - 12 + r() * 24, x + 70, y + r() * 10 - 5); c.stroke(); }
    ell(c, 450, 82, 380, 34); c.fillStyle = 'rgba(70,40,15,0.45)'; c.fill();
  });
  make(scene, 'bowl', 300, 130, (c) => {
    softShadow(c, 150, 118, 140, 12, 0.35);
    c.beginPath(); c.moveTo(10, 34); c.quadraticCurveTo(150, 54, 290, 34); c.quadraticCurveTo(280, 120, 150, 120); c.quadraticCurveTo(20, 120, 10, 34); c.closePath();
    fs(c, lin(c, 0, 30, 0, 120, [[0, '#7fd3ff'], [1, '#2f7be8']]), 6);
    ell(c, 150, 34, 140, 20); fs(c, '#245aa8', 5);
    rr(c, 40, 70, 220, 10, 5); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill();
  });
  const fruit = (key: string, col: string, leaf = true) => make(scene, key, 96, 104, (c) => {
    ell(c, 48, 60, 40, 38); fs(c, rad(c, 36, 46, 4, 52, [[0, shade(col, 0.45)], [0.6, col], [1, shade(col, -0.3)]]), 5);
    c.strokeStyle = '#6b3d16'; c.lineWidth = 6; c.beginPath(); c.moveTo(48, 26); c.quadraticCurveTo(50, 14, 58, 8); c.stroke();
    if (leaf) { c.beginPath(); c.moveTo(52, 20); c.quadraticCurveTo(70, 2, 86, 14); c.quadraticCurveTo(70, 30, 52, 20); c.closePath(); fs(c, '#45c25a', 4); }
    gloss(c, 34, 44, 10, 6, 0.6);
  });
  fruit('fruit_apple', '#ff4d4d'); fruit('fruit_orange', '#ff9f1c'); fruit('fruit_pear', '#b5e04a'); fruit('fruit_plum', '#9b5de5');
  make(scene, 'volcano', 760, 460, (c) => {
    c.beginPath(); c.moveTo(0, 460); c.lineTo(270, 80); c.quadraticCurveTo(380, 50, 490, 80); c.lineTo(760, 460); c.closePath();
    fs(c, lin(c, 0, 60, 0, 460, [[0, '#8a6a9c'], [0.5, '#6e5488'], [1, '#4c3a6e']]), 0);
    c.beginPath(); c.moveTo(270, 80); c.quadraticCurveTo(300, 140, 280, 200); c.quadraticCurveTo(330, 170, 350, 240); c.quadraticCurveTo(380, 160, 420, 220); c.quadraticCurveTo(440, 150, 490, 80); c.quadraticCurveTo(380, 50, 270, 80); c.closePath();
    fs(c, lin(c, 0, 60, 0, 240, [[0, '#ffe066'], [0.4, '#ff8c2b'], [1, '#e8410c']]), 0);
    ell(c, 380, 76, 110, 22); c.fillStyle = '#ffb03b'; c.fill();
  });
  make(scene, 'palm', 280, 380, (c) => {
    c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.moveTo(150, 372); c.quadraticCurveTo(120, 220, 150, 90); c.stroke();
    c.strokeStyle = '#b07a43'; c.lineWidth = 24; c.stroke();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 4;
    for (let y = 120; y < 360; y += 26) { const x = 150 - Math.sin(((y - 90) / 282) * Math.PI) * 22; c.beginPath(); c.moveTo(x - 11, y); c.quadraticCurveTo(x, y + 8, x + 11, y); c.stroke(); }
    const leaf = (ang: number, len: number) => {
      c.save(); c.translate(150, 92); c.rotate(ang);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -40, len, 10); c.quadraticCurveTo(len * 0.5, -6, 0, 0); c.closePath();
      fs(c, lin(c, 0, -30, 0, 10, [[0, '#7be27a'], [1, '#2f9e44']]), 5); c.restore();
    };
    [-2.7, -2.0, -1.2, -0.4, 0.3, 3.4].forEach((a, i) => leaf(a, 120 + (i % 2) * 20));
    for (const [x, y] of [[138, 104], [162, 106], [150, 116]]) { ell(c, x, y, 12, 12); fs(c, '#7a4a24', 4); }
  });
  make(scene, 'tree', 280, 340, (c) => {
    softShadow(c, 140, 326, 90, 12, 0.3);
    rr(c, 118, 200, 44, 130, 14); fs(c, lin(c, 118, 0, 162, 0, [[0, '#b07a43'], [1, '#7a4f25']]), 5);
    const blobs = [[140, 120, 92], [80, 170, 62], [200, 170, 64], [140, 190, 70], [90, 100, 50], [190, 96, 52]];
    blobs.forEach(([x, y, r]) => { ell(c, x, y, r, r); fs(c, '#2f9e44', 6); });
    blobs.forEach(([x, y, r]) => { ell(c, x, y, r - 3, r - 3); c.fillStyle = rad(c, x - r * 0.35, y - r * 0.4, 2, r * 1.1, [[0, '#9be86a'], [0.6, '#4cc15a'], [1, '#2f9e44']]); c.fill(); });
    for (const [x, y] of [[100, 140], [170, 120], [130, 190], [200, 180]]) { ell(c, x, y, 10, 10); fs(c, '#ff5a5f', 3); }
  });
  make(scene, 'pine', 200, 320, (c) => {
    rr(c, 86, 250, 28, 66, 8); fs(c, '#7a4f25', 5);
    for (let i = 0; i < 3; i++) { const y = 40 + i * 70; c.beginPath(); c.moveTo(100, y - 30); c.lineTo(180 - i * 0 + 10, y + 120); c.quadraticCurveTo(100, y + 136, 10, y + 120); c.closePath(); fs(c, lin(c, 10, 0, 190, 0, [[0, '#5fd36e'], [1, '#1f7a3a']]), 5); }
  });
  make(scene, 'bush', 200, 120, (c) => {
    [[60, 70, 50], [110, 56, 56], [150, 76, 44]].forEach(([x, y, r]) => { ell(c, x, y, r, r * 0.85); fs(c, '#2f9e44', 5); });
    [[60, 70, 50], [110, 56, 56], [150, 76, 44]].forEach(([x, y, r]) => { ell(c, x, y, r - 3, r * 0.85 - 3); c.fillStyle = rad(c, x - 14, y - 16, 2, r, [[0, '#a3ec74'], [1, '#3aae4e']]); c.fill(); });
  });
  make(scene, 'flower', 50, 70, (c) => {
    c.strokeStyle = '#2f9e44'; c.lineWidth = 5; c.beginPath(); c.moveTo(25, 68); c.lineTo(25, 30); c.stroke();
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ell(c, 25 + Math.cos(a) * 11, 24 + Math.sin(a) * 11, 9, 9); fs(c, '#ff8ad8', 3); }
    ell(c, 25, 24, 8, 8); fs(c, '#ffd23f', 3);
  });
  make(scene, 'rock', 170, 110, (c) => {
    c.beginPath(); c.moveTo(10, 100); c.quadraticCurveTo(10, 30, 70, 18); c.quadraticCurveTo(140, 6, 160, 100); c.closePath();
    fs(c, lin(c, 0, 10, 0, 100, [[0, '#c3bfd8'], [1, '#7e7898']]), 5); gloss(c, 60, 40, 22, 9, 0.35);
  });
  make(scene, 'mushroom', 100, 100, (c) => {
    rr(c, 38, 46, 26, 48, 10); fs(c, '#fff3dc', 4);
    c.beginPath(); c.moveTo(6, 56); c.quadraticCurveTo(50, -18, 94, 56); c.closePath(); fs(c, lin(c, 0, 10, 0, 56, [[0, '#ff6b6b'], [1, '#d63031']]), 5);
    for (const [x, y, r] of [[34, 34, 7], [62, 26, 8], [74, 46, 5]]) { ell(c, x, y, r, r); c.fillStyle = '#fff'; c.fill(); }
  });

  // ----- treasure chest ------------------------------------------------------------------
  make(scene, 'chest_base', 260, 150, (c) => {
    rr(c, 10, 10, 240, 130, 18); fs(c, lin(c, 0, 10, 0, 140, [[0, '#c47a35'], [1, '#7c4416']]), 7);
    for (const x of [44, 194]) { rr(c, x, 10, 22, 130, 4); fs(c, lin(c, 0, 10, 0, 140, [[0, '#ffe066'], [1, '#e0a100']]), 4); }
    rr(c, 108, 4, 44, 52, 10); fs(c, lin(c, 0, 4, 0, 56, [[0, '#ffe066'], [1, '#e0a100']]), 5);
    ell(c, 130, 30, 7, 9); c.fillStyle = INK; c.fill();
  });
  make(scene, 'chest_lid', 270, 120, (c) => {
    c.beginPath(); c.moveTo(10, 112); c.lineTo(10, 60); c.quadraticCurveTo(135, -20, 260, 60); c.lineTo(260, 112); c.closePath();
    fs(c, lin(c, 0, 10, 0, 112, [[0, '#e0954b'], [1, '#9c5a22']]), 7);
    for (const x of [50, 200]) { c.beginPath(); c.moveTo(x, 112); c.lineTo(x, 30); c.lineTo(x + 22, 24); c.lineTo(x + 22, 112); c.closePath(); fs(c, '#f0c030', 4); }
  });

  // ----- UI pieces -----------------------------------------------------------------------
  make(scene, 'panel', 400, 400, (c) => {
    rr(c, 8, 12, 384, 380, 46); c.fillStyle = 'rgba(30,20,80,0.35)'; c.fill();
    rr(c, 6, 4, 384, 380, 46); fs(c, lin(c, 0, 0, 0, 380, [[0, '#fffdf6'], [1, '#f3e9d2']]), 8);
    rr(c, 22, 20, 352, 348, 34); c.lineWidth = 4; c.strokeStyle = 'rgba(200,160,90,0.5)'; c.stroke();
  });
  make(scene, 'portal', 280, 110, (c) => {
    ell(c, 140, 55, 136, 50); c.fillStyle = rad(c, 140, 55, 0, 136, [[0, 'rgba(255,255,255,0.0)'], [0.6, 'rgba(255,240,140,0.35)'], [0.85, 'rgba(255,214,60,0.9)'], [1, 'rgba(255,214,60,0)']]); c.fill();
    ell(c, 140, 55, 118, 40); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
  });
  make(scene, 'signboard', 300, 330, (c) => {
    for (const x of [60, 220]) { rr(c, x, 160, 22, 170, 6); fs(c, lin(c, x, 0, x + 22, 0, [[0, '#b07a43'], [1, '#7a4f25']]), 5); }
    rr(c, 8, 8, 284, 220, 34); fs(c, lin(c, 0, 8, 0, 228, [[0, '#ffe7b3'], [1, '#f0c27a']]), 8);
    rr(c, 24, 24, 252, 188, 24); c.lineWidth = 4; c.strokeStyle = 'rgba(150,90,30,0.35)'; c.stroke();
  });
  make(scene, 'bubble', 1100, 170, (c) => {
    rr(c, 10, 14, 1080, 140, 70); c.fillStyle = 'rgba(30,20,80,0.25)'; c.fill();
    rr(c, 6, 6, 1080, 140, 70); fs(c, lin(c, 0, 6, 0, 146, [[0, '#ffffff'], [1, '#eef3ff']]), 6);
  });
  make(scene, 'lock', 120, 140, (c) => {
    c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.arc(60, 56, 32, Math.PI, 0); c.stroke();
    c.lineWidth = 9; c.strokeStyle = '#d0d4ea'; c.stroke();
    rr(c, 14, 54, 92, 78, 18); fs(c, lin(c, 0, 54, 0, 132, [[0, '#ffe066'], [1, '#e09a00']]), 6);
    ell(c, 60, 86, 10, 12); c.fillStyle = INK; c.fill(); rr(c, 55, 90, 10, 24, 4); c.fill();
  });
  make(scene, 'trophy', 150, 170, (c) => {
    rr(c, 40, 140, 70, 24, 6); fs(c, '#7c4416', 5);
    rr(c, 62, 104, 26, 40, 6); fs(c, '#e0a100', 5);
    c.lineWidth = 12; c.strokeStyle = INK; c.beginPath(); c.arc(30, 50, 22, Math.PI * 0.5, Math.PI * 1.5); c.moveTo(120, 28); c.arc(120, 50, 22, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
    c.lineWidth = 6; c.strokeStyle = '#ffd23a'; c.stroke();
    c.beginPath(); c.moveTo(22, 14); c.lineTo(128, 14); c.quadraticCurveTo(128, 104, 75, 110); c.quadraticCurveTo(22, 104, 22, 14); c.closePath();
    fs(c, lin(c, 22, 0, 128, 0, [[0, '#e0a100'], [0.4, '#fff3a0'], [1, '#e09a00']]), 6);
    starPath(c, 75, 56, 22, 10); fs(c, '#fff', 0);
  });
}

// ---------------------------------------------------------------------------------------------
// Icons (white glyphs with dark outline) for buttons and signs.
// ---------------------------------------------------------------------------------------------
export function icons(scene: Phaser.Scene) {
  const S = 110;
  const ic = (name: string, draw: (c: Ctx) => void) => make(scene, `icon_${name}`, S, S, (c) => { c.lineJoin = 'round'; c.lineCap = 'round'; draw(c); });
  const white = (c: Ctx, lw = 7) => fs(c, '#ffffff', lw);
  ic('home', (c) => { c.beginPath(); c.moveTo(55, 14); c.lineTo(98, 52); c.lineTo(86, 52); c.lineTo(86, 94); c.lineTo(24, 94); c.lineTo(24, 52); c.lineTo(12, 52); c.closePath(); white(c); rr(c, 46, 64, 18, 30, 4); fs(c, '#ffb84d', 5); });
  ic('speaker', (c) => {
    c.beginPath(); c.moveTo(14, 42); c.lineTo(34, 42); c.lineTo(58, 20); c.lineTo(58, 90); c.lineTo(34, 68); c.lineTo(14, 68); c.closePath(); white(c);
    c.lineWidth = 13; c.strokeStyle = INK; c.beginPath(); c.arc(60, 55, 20, -0.9, 0.9); c.moveTo(78, 26); c.arc(60, 55, 36, -0.9, 0.9); c.stroke();
    c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  });
  ic('gear', (c) => {
    c.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const r = i % 2 ? 34 : 44; c.lineTo(55 + Math.cos(a) * r, 55 + Math.sin(a) * r); }
    c.closePath(); white(c); ell(c, 55, 55, 14, 14); fs(c, '#7aa7ff', 6);
  });
  ic('music', (c) => {
    c.lineWidth = 14; c.strokeStyle = INK; c.beginPath(); c.moveTo(44, 78); c.lineTo(44, 22); c.lineTo(88, 14); c.lineTo(88, 70); c.stroke();
    c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke();
    ell(c, 32, 80, 16, 12, -0.3); white(c, 6); ell(c, 76, 72, 16, 12, -0.3); white(c, 6);
  });
  ic('nomusic', (c) => {
    c.lineWidth = 14; c.strokeStyle = INK; c.beginPath(); c.moveTo(44, 78); c.lineTo(44, 22); c.lineTo(88, 14); c.lineTo(88, 70); c.stroke();
    c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(); ell(c, 32, 80, 16, 12, -0.3); white(c, 6); ell(c, 76, 72, 16, 12, -0.3); white(c, 6);
    c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.moveTo(16, 16); c.lineTo(96, 96); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ff6b6b'; c.stroke();
  });
  ic('play', (c) => { c.beginPath(); c.moveTo(34, 18); c.lineTo(92, 55); c.lineTo(34, 92); c.closePath(); white(c); });
  ic('check', (c) => { c.lineWidth = 24; c.strokeStyle = INK; c.beginPath(); c.moveTo(18, 58); c.lineTo(44, 84); c.lineTo(94, 28); c.stroke(); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); });
  ic('left', (c) => { c.beginPath(); c.moveTo(20, 55); c.lineTo(62, 16); c.lineTo(62, 38); c.lineTo(92, 38); c.lineTo(92, 72); c.lineTo(62, 72); c.lineTo(62, 94); c.closePath(); white(c); });
  ic('right', (c) => { c.beginPath(); c.moveTo(90, 55); c.lineTo(48, 16); c.lineTo(48, 38); c.lineTo(18, 38); c.lineTo(18, 72); c.lineTo(48, 72); c.lineTo(48, 94); c.closePath(); white(c); });
  ic('up', (c) => { c.beginPath(); c.moveTo(55, 16); c.lineTo(94, 58); c.lineTo(72, 58); c.lineTo(72, 92); c.lineTo(38, 92); c.lineTo(38, 58); c.lineTo(16, 58); c.closePath(); white(c); });
  ic('down', (c) => { c.beginPath(); c.moveTo(55, 94); c.lineTo(94, 52); c.lineTo(72, 52); c.lineTo(72, 18); c.lineTo(38, 18); c.lineTo(38, 52); c.lineTo(16, 52); c.closePath(); white(c); });
  ic('trophy', (c) => {
    c.beginPath(); c.moveTo(26, 16); c.lineTo(84, 16); c.quadraticCurveTo(84, 66, 55, 70); c.quadraticCurveTo(26, 66, 26, 16); c.closePath(); white(c);
    rr(c, 47, 68, 16, 16, 3); white(c, 5); rr(c, 32, 84, 46, 14, 4); white(c, 5);
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.arc(24, 32, 12, Math.PI * 0.5, Math.PI * 1.5); c.moveTo(86, 20); c.arc(86, 32, 12, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  });
  ic('chest', (c) => { rr(c, 14, 48, 82, 48, 8); fs(c, '#ffffff', 7); c.beginPath(); c.moveTo(14, 50); c.quadraticCurveTo(55, 6, 96, 50); c.closePath(); fs(c, '#ffffff', 7); rr(c, 46, 42, 18, 22, 4); fs(c, '#ffc31f', 5); });
  ic('parents', (c) => {
    ell(c, 38, 30, 14, 14); white(c, 6); rr(c, 20, 48, 36, 48, 14); white(c, 6);
    ell(c, 76, 48, 11, 11); white(c, 6); rr(c, 62, 62, 28, 34, 11); white(c, 6);
  });
  ic('gamepad', (c) => {
    rr(c, 10, 30, 90, 54, 26); white(c);
    c.lineWidth = 8; c.strokeStyle = INK; c.beginPath(); c.moveTo(34, 46); c.lineTo(34, 68); c.moveTo(23, 57); c.lineTo(45, 57); c.stroke();
    ell(c, 72, 50, 6, 6); c.fillStyle = '#ff5a5f'; c.fill(); ell(c, 82, 62, 6, 6); c.fillStyle = '#3ec1ff'; c.fill();
  });
  ic('jump', (c) => { c.beginPath(); c.moveTo(55, 12); c.lineTo(92, 50); c.lineTo(70, 50); c.lineTo(70, 70); c.lineTo(40, 70); c.lineTo(40, 50); c.lineTo(18, 50); c.closePath(); white(c); rr(c, 30, 80, 50, 14, 6); white(c, 6); });
  ic('throw', (c) => {
    ell(c, 55, 55, 38, 38); white(c);
    c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.moveTo(17, 55); c.lineTo(93, 55); c.moveTo(55, 17); c.lineTo(55, 93); c.stroke();
    c.beginPath(); c.arc(14, 55, 30, -1, 1); c.stroke(); c.beginPath(); c.arc(96, 55, 30, Math.PI - 1, Math.PI + 1); c.stroke();
  });
  ic('kick', (c) => { ell(c, 55, 55, 38, 38); white(c); starPath(c, 55, 55, 14, 11, 5); c.fillStyle = INK; c.fill(); });
  ic('magic', (c) => { c.lineWidth = 14; c.strokeStyle = INK; c.beginPath(); c.moveTo(20, 92); c.lineTo(66, 46); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(); starPath(c, 74, 36, 26, 11); fs(c, '#ffd23a', 6); });
  ic('star', (c) => starTex(c, 55, 58, 44, 6));
  ic('lock', (c) => { c.lineWidth = 14; c.strokeStyle = INK; c.beginPath(); c.arc(55, 46, 22, Math.PI, 0); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); rr(c, 22, 46, 66, 50, 12); white(c); });
  ic('replay', (c) => {
    c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.arc(55, 58, 30, -2.6, 2.0); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.moveTo(14, 26); c.lineTo(46, 26); c.lineTo(22, 50); c.closePath(); white(c, 6);
  });
  ic('map', (c) => { c.beginPath(); c.moveTo(12, 24); c.lineTo(40, 14); c.lineTo(70, 26); c.lineTo(98, 16); c.lineTo(98, 86); c.lineTo(70, 96); c.lineTo(40, 84); c.lineTo(12, 94); c.closePath(); white(c); c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(40, 14); c.lineTo(40, 84); c.moveTo(70, 26); c.lineTo(70, 96); c.stroke(); });
}
