// Floating islands for the kingdom map, and the layered backgrounds of each world.
import Phaser from 'phaser';
import { type Ctx, INK, ell, fs, gloss, lin, rad, rr, seeded, shade, starPath } from './draw';
import { make } from './textures';

const W = 560, H = 540, CX = 280, TOP = 210, RX = 250, RY = 96;

function base(c: Ctx, grass: string, seed: number, waterfall: boolean) {
  const r = seeded(seed);
  // rock underside
  c.beginPath();
  c.moveTo(CX - RX + 6, TOP + 10);
  const pts: [number, number][] = [];
  for (let i = 1; i <= 9; i++) {
    const t = i / 10;
    const x = CX - RX + t * RX * 2;
    const depth = Math.sin(t * Math.PI) * 260 + 40;
    pts.push([x, TOP + depth + (r() - 0.5) * 40]);
  }
  pts.forEach(([x, y]) => c.lineTo(x, y));
  c.lineTo(CX + RX - 6, TOP + 10);
  c.closePath();
  fs(c, lin(c, 0, TOP, 0, H, [[0, '#b98a5e'], [0.45, '#8c5f3e'], [1, '#5b3a2a']]), 7);
  c.save(); c.clip();
  c.strokeStyle = 'rgba(60,30,20,0.35)'; c.lineWidth = 6;
  for (let i = 0; i < 5; i++) { const y = TOP + 50 + i * 48; c.beginPath(); c.moveTo(CX - RX, y + r() * 20); c.quadraticCurveTo(CX, y + 30 + r() * 20, CX + RX, y + r() * 20); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(CX - RX, TOP, RX * 0.7, H);
  c.restore();
  // hanging roots / crystals
  for (let i = 0; i < 4; i++) {
    const x = CX - 150 + i * 100 + r() * 30, y = TOP + 120 + r() * 80;
    c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x, y + 40 + r() * 30); c.lineTo(x + 14, y); c.closePath();
    fs(c, i % 2 ? '#9be7ff' : '#c9a8ff', 4);
  }
  if (waterfall) {
    const x = CX + 150;
    c.fillStyle = lin(c, 0, TOP, 0, H, [[0, 'rgba(120,210,255,0.95)'], [0.8, 'rgba(160,225,255,0.6)'], [1, 'rgba(200,240,255,0)']]);
    c.beginPath(); c.moveTo(x - 20, TOP + 40); c.lineTo(x + 20, TOP + 40); c.lineTo(x + 30, H); c.lineTo(x - 30, H); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4;
    for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 10, TOP + 50); c.lineTo(x + k * 14, H - 40); c.stroke(); }
  }
  // grass top
  ell(c, CX, TOP + 18, RX, RY); fs(c, shade(grass, -0.3), 7);
  ell(c, CX, TOP, RX - 4, RY - 6);
  c.fillStyle = rad(c, CX - 60, TOP - 40, 10, RX * 1.1, [[0, shade(grass, 0.35)], [0.7, grass], [1, shade(grass, -0.15)]]);
  c.fill();
  // grass tufts on the rim
  c.fillStyle = shade(grass, -0.3);
  for (let a = 0.15; a < Math.PI - 0.1; a += 0.22) {
    const x = CX + Math.cos(a) * (RX - 4), y = TOP + 18 + Math.sin(a) * (RY);
    c.beginPath(); c.moveTo(x - 10, y - 4); c.lineTo(x, y + 12 + r() * 10); c.lineTo(x + 10, y - 4); c.closePath(); c.fill();
  }
}

function tree(c: Ctx, x: number, y: number, s: number, col = '#3cb455') {
  rr(c, x - 6 * s, y - 30 * s, 12 * s, 32 * s, 4); fs(c, '#8a5a2b', 3);
  ell(c, x, y - 48 * s, 30 * s, 30 * s); fs(c, rad(c, x - 10 * s, y - 60 * s, 2, 36 * s, [[0, shade(col, 0.4)], [1, col]]), 4);
}
function palm(c: Ctx, x: number, y: number, s: number) {
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 9 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 10 * s, y - 50 * s, x + 4 * s, y - 90 * s); c.stroke();
  for (const a of [-2.6, -1.9, -1.1, -0.4, 0.3]) {
    c.save(); c.translate(x + 4 * s, y - 90 * s); c.rotate(a);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(25 * s, -14 * s, 50 * s, 4 * s); c.quadraticCurveTo(25 * s, 0, 0, 0); c.closePath(); fs(c, '#3cb455', 3); c.restore();
  }
}

const props: Record<string, (c: Ctx) => void> = {
  stadium(c) {
    ell(c, CX, TOP - 6, 200, 76); fs(c, lin(c, 0, TOP - 82, 0, TOP + 70, [[0, '#ff6b6b'], [1, '#c92a2a']]), 6);
    ell(c, CX, TOP - 2, 172, 58); fs(c, '#f3f3ff', 4);
    const r = seeded(3);
    for (let a = 0; a < Math.PI * 2; a += 0.13) { const x = CX + Math.cos(a) * 186, y = TOP - 4 + Math.sin(a) * 66; ell(c, x, y, 5, 5); c.fillStyle = ['#ffd23f', '#3ec1ff', '#fff', '#7cff8a'][Math.floor(r() * 4)]; c.fill(); }
    ell(c, CX, TOP, 150, 46); c.fillStyle = '#3fbf5a'; c.fill();
    c.save(); ell(c, CX, TOP, 150, 46); c.clip();
    for (let i = -6; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.0)'; c.fillRect(CX + i * 26, TOP - 50, 26, 100); }
    c.strokeStyle = '#fff'; c.lineWidth = 3; ell(c, CX, TOP, 34, 12); c.stroke(); c.beginPath(); c.moveTo(CX, TOP - 46); c.lineTo(CX, TOP + 46); c.stroke();
    c.restore();
    for (const x of [CX - 140, CX + 140]) { rr(c, x - 8, TOP - 14, 16, 28, 3); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); }
    for (const [x, y] of [[CX - 200, TOP - 30], [CX + 200, TOP - 30], [CX - 120, TOP - 80], [CX + 120, TOP - 80]]) {
      rr(c, x - 4, y - 90, 8, 90, 3); fs(c, '#8a90b8', 3); rr(c, x - 18, y - 106, 36, 22, 5); fs(c, '#fff6b0', 3);
    }
    ell(c, CX + 30, TOP + 10, 11, 11); fs(c, '#fff', 3);
  },
  race(c) {
    ell(c, CX, TOP, 214, 80); fs(c, '#4b4b63', 6);
    ell(c, CX, TOP, 150, 46); fs(c, '#4fcf62', 5);
    c.setLineDash([14, 12]); c.strokeStyle = '#fff'; c.lineWidth = 4; ell(c, CX, TOP, 182, 63); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#222'; c.fillRect(CX - 8 + j * 8, TOP + 48 + i * 5, 8, 5); }
    // tiny cars
    for (const [x, y, col] of [[CX - 120, TOP + 44, '#e8423a'], [CX + 150, TOP - 30, '#2f7be8']] as [number, number, string][]) {
      rr(c, x - 22, y - 12, 44, 22, 8); fs(c, col, 3); rr(c, x - 8, y - 18, 18, 10, 4); fs(c, '#9fdcff', 2);
    }
    for (const x of [CX - 230, CX + 210]) { c.fillStyle = '#ddd'; c.fillRect(x, TOP - 110, 5, 80); c.fillStyle = '#222'; c.fillRect(x + 5, TOP - 110, 34, 24); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { c.fillStyle = '#fff'; c.fillRect(x + 5 + i * 8.5, TOP - 110 + j * 8, 8.5, 8); } }
    for (const x of [CX - 60, CX + 60]) { ell(c, x, TOP - 6, 12, 6); fs(c, '#ff5a5f', 2); }
  },
  dino(c) {
    c.beginPath(); c.moveTo(CX - 170, TOP + 20); c.lineTo(CX - 80, TOP - 150); c.quadraticCurveTo(CX - 40, TOP - 165, CX + 0, TOP - 150); c.lineTo(CX + 70, TOP + 20); c.closePath();
    fs(c, lin(c, 0, TOP - 160, 0, TOP + 20, [[0, '#9a7aa8'], [1, '#5d4677']]), 6);
    c.beginPath(); c.moveTo(CX - 80, TOP - 150); c.quadraticCurveTo(CX - 70, TOP - 110, CX - 76, TOP - 80); c.quadraticCurveTo(CX - 54, TOP - 110, CX - 40, TOP - 70); c.quadraticCurveTo(CX - 26, TOP - 120, CX, TOP - 150); c.quadraticCurveTo(CX - 40, TOP - 165, CX - 80, TOP - 150); c.closePath();
    fs(c, lin(c, 0, TOP - 160, 0, TOP - 70, [[0, '#ffe066'], [1, '#ff6b1a']]), 4);
    for (const [x, y, s] of [[CX - 44, TOP - 190, 22], [CX - 20, TOP - 222, 16], [CX - 54, TOP - 240, 12]]) { ell(c, x, y, s, s); c.fillStyle = 'rgba(230,230,240,0.9)'; c.fill(); }
    palm(c, CX + 120, TOP + 10, 1.1); palm(c, CX + 190, TOP - 10, 0.9);
    ell(c, CX + 30, TOP + 40, 60, 20); fs(c, '#9c6a3a', 4);
    for (const [x, col] of [[CX + 6, '#fff3d6'], [CX + 32, '#e6f7ff'], [CX + 56, '#fff0f5']] as [number, string][]) { ell(c, x, TOP + 26, 14, 18); fs(c, col, 3); }
    // dino head peeking
    ell(c, CX - 170, TOP + 0, 40, 30); fs(c, '#5fd39a', 4); ell(c, CX - 160, TOP - 8, 7, 8); fs(c, '#fff', 2); ell(c, CX - 158, TOP - 6, 4, 4); c.fillStyle = INK; c.fill();
  },
  basket(c) {
    c.beginPath(); c.moveTo(CX - 170, TOP + 30); c.lineTo(CX - 120, TOP - 50); c.lineTo(CX + 150, TOP - 50); c.lineTo(CX + 190, TOP + 30); c.closePath();
    fs(c, lin(c, 0, TOP - 50, 0, TOP + 30, [[0, '#ffb26b'], [1, '#e8782a']]), 5);
    c.strokeStyle = '#fff'; c.lineWidth = 3; ell(c, CX + 10, TOP - 10, 40, 16); c.stroke();
    rr(c, CX + 140, TOP - 170, 10, 130, 3); fs(c, '#8a90b8', 3);
    rr(c, CX + 100, TOP - 200, 90, 60, 6); fs(c, '#fff', 4); rr(c, CX + 128, TOP - 180, 34, 24, 3); c.strokeStyle = '#ff5a5f'; c.lineWidth = 3; c.stroke();
    ell(c, CX + 130, TOP - 136, 22, 6); c.strokeStyle = '#ff6b1a'; c.lineWidth = 5; c.stroke();
    ell(c, CX - 40, TOP + 4, 18, 18); fs(c, '#ff8a1f', 3);
  },
  forest(c) {
    tree(c, CX - 150, TOP + 20, 1.5, '#2f9e44'); tree(c, CX - 60, TOP - 10, 2, '#3cb455'); tree(c, CX + 50, TOP + 10, 1.7, '#58c462'); tree(c, CX + 150, TOP - 20, 1.6, '#2f9e44'); tree(c, CX + 10, TOP + 50, 1.1, '#6fd36b');
    for (const [x, y] of [[CX - 100, TOP + 50], [CX + 110, TOP + 50]]) { rr(c, x - 4, y - 14, 8, 14, 3); fs(c, '#fff3dc', 2); c.beginPath(); c.moveTo(x - 16, y - 12); c.quadraticCurveTo(x, y - 36, x + 16, y - 12); c.closePath(); fs(c, '#ff5a5f', 3); }
  },
  city(c) {
    const cols = ['#7aa7ff', '#ff9eb5', '#ffd479', '#8fe3c0', '#c3a6ff'];
    const bs = [[-170, 90, 120], [-100, 70, 180], [-20, 90, 150], [70, 70, 210], [150, 80, 130]];
    bs.forEach(([dx, w, h], i) => {
      const x = CX + dx - w / 2, y = TOP + 20 - h;
      rr(c, x, y, w, h, 8); fs(c, lin(c, x, 0, x + w, 0, [[0, shade(cols[i], 0.2)], [1, shade(cols[i], -0.2)]]), 5);
      for (let wy = y + 16; wy < TOP; wy += 26) for (let wx = x + 12; wx < x + w - 14; wx += 22) { rr(c, wx, wy, 12, 14, 3); c.fillStyle = (wx + wy) % 3 ? '#fff6b0' : '#5b6bb5'; c.fill(); }
    });
    rr(c, CX + 66, TOP - 240, 6, 50, 2); fs(c, '#ddd', 2);
    c.beginPath(); c.moveTo(CX + 72, TOP - 240); c.lineTo(CX + 120, TOP - 228); c.lineTo(CX + 72, TOP - 214); c.closePath(); fs(c, '#e5383b', 3);
    starPath(c, CX + 88, TOP - 227, 8, 4); c.fillStyle = '#ffd23a'; c.fill();
  },
  castle(c) {
    const stone = '#e9e3ff';
    for (const [x, w, h] of [[CX - 150, 60, 170], [CX + 90, 60, 170], [CX - 60, 120, 230]]) {
      rr(c, x, TOP + 20 - h, w, h, 6); fs(c, lin(c, x, 0, x + w, 0, [[0, '#ffffff'], [1, '#bfb3ec']]), 5);
      c.beginPath(); c.moveTo(x - 10, TOP + 20 - h); c.lineTo(x + w / 2, TOP + 20 - h - 70); c.lineTo(x + w + 10, TOP + 20 - h); c.closePath(); fs(c, lin(c, 0, TOP - h - 50, 0, TOP + 20 - h, [[0, '#8a6cff'], [1, '#5b3fd0']]), 5);
      rr(c, x + w / 2 - 2, TOP + 20 - h - 110, 4, 42, 2); fs(c, '#ddd', 2);
      c.beginPath(); c.moveTo(x + w / 2 + 2, TOP + 20 - h - 110); c.lineTo(x + w / 2 + 30, TOP + 20 - h - 100); c.lineTo(x + w / 2 + 2, TOP + 20 - h - 90); c.closePath(); fs(c, '#ffd23a', 2);
    }
    rr(c, CX - 100, TOP - 70, 200, 90, 6); fs(c, stone, 5);
    c.beginPath(); c.moveTo(CX - 26, TOP + 20); c.lineTo(CX - 26, TOP - 20); c.quadraticCurveTo(CX, TOP - 50, CX + 26, TOP - 20); c.lineTo(CX + 26, TOP + 20); c.closePath(); fs(c, '#7a4f25', 4);
    starPath(c, CX, TOP - 330, 30, 13); fs(c, lin(c, 0, TOP - 360, 0, TOP - 300, [[0, '#fff6b0'], [1, '#f39200']]), 5);
  },
};

const GRASS: Record<string, string> = { stadium: '#5ccf5a', race: '#6fd06a', dino: '#7cc94e', basket: '#62c96a', forest: '#3fbf5a', city: '#7ad37a', castle: '#8fe08a' };

export function islandTextures(scene: Phaser.Scene) {
  Object.keys(props).forEach((id, i) => {
    make(scene, `island_${id}`, W, H, (c) => {
      base(c, GRASS[id], 13 + i * 7, id === 'forest' || id === 'dino' || id === 'castle' || id === 'stadium');
      props[id](c);
    });
  });
  make(scene, 'islet', 140, 120, (c) => {
    c.beginPath(); c.moveTo(10, 40); c.lineTo(70, 116); c.lineTo(130, 40); c.closePath(); fs(c, lin(c, 0, 40, 0, 116, [[0, '#a87b52'], [1, '#5b3a2a']]), 5);
    ell(c, 70, 38, 62, 22); fs(c, '#6fd06a', 5); gloss(c, 54, 30, 20, 6, 0.4, 0);
  });
}

// ---------------------------------------------------------------------------------------------
// Sky + far layers
// ---------------------------------------------------------------------------------------------
export function skyTexture(scene: Phaser.Scene, key: string, top: string, mid: string, bottom: string, sun = true) {
  return make(scene, key, 1920, 1080, (c) => {
    c.fillStyle = lin(c, 0, 0, 0, 1080, [[0, top], [0.6, mid], [1, bottom]]); c.fillRect(0, 0, 1920, 1080);
    if (sun) { ell(c, 1560, 200, 420, 420); c.fillStyle = rad(c, 1560, 200, 0, 420, [[0, 'rgba(255,250,210,0.95)'], [0.18, 'rgba(255,240,170,0.75)'], [1, 'rgba(255,240,170,0)']]); c.fill(); }
    const r = seeded(key.length * 13);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 40; i++) { ell(c, r() * 1920, r() * 500, 1.5 + r() * 2, 1.5 + r() * 2); c.fill(); }
  });
}

export function hillsTexture(scene: Phaser.Scene, key: string, col: string, seed: number, height = 380, amp = 70) {
  return make(scene, key, 2048, height, (c) => {
    const r = seeded(seed);
    c.beginPath(); c.moveTo(0, height);
    const n = 7;
    let prevX = 0, prevY = amp + r() * amp;
    c.lineTo(0, prevY);
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * 2048, y = i === n ? amp + (prevY - amp) * 0 + amp * 0.5 : amp * 0.3 + r() * amp * 1.6;
      c.quadraticCurveTo((prevX + x) / 2, Math.min(prevY, y) - amp * 0.6, x, i === n ? amp * 1.0 + 0 : y);
      prevX = x; prevY = y;
    }
    c.lineTo(2048, height); c.closePath();
    c.fillStyle = lin(c, 0, 0, 0, height, [[0, shade(col, 0.15)], [1, shade(col, -0.2)]]); c.fill();
  });
}

/** Seamless ground strip used by hub worlds (tile sprite). */
export function groundTexture(scene: Phaser.Scene, key: string, top: string, bottom: string, deco: 'grass' | 'sand' | 'asphalt') {
  return make(scene, key, 512, 360, (c) => {
    c.fillStyle = lin(c, 0, 0, 0, 360, [[0, top], [1, bottom]]); c.fillRect(0, 0, 512, 360);
    c.fillStyle = shade(top, 0.25); c.fillRect(0, 0, 512, 14);
    const r = seeded(key.length * 7);
    if (deco === 'grass') {
      for (let i = 0; i < 40; i++) { const x = r() * 512, y = 30 + r() * 320; c.strokeStyle = shade(top, -0.15); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y - 12); c.moveTo(x, y); c.lineTo(x + 5, y - 10); c.stroke(); }
    } else if (deco === 'sand') {
      for (let i = 0; i < 60; i++) { ell(c, r() * 512, 30 + r() * 320, 3 + r() * 4, 2 + r() * 2); c.fillStyle = shade(top, -0.12); c.fill(); }
    } else {
      c.fillStyle = '#fff'; c.fillRect(40, 170, 160, 18); c.fillRect(296, 170, 160, 18);
    }
  });
}

export const WORLD_THEME: Record<string, { sky: [string, string, string]; far: string; near: string; ground: [string, string]; deco: 'grass' | 'sand' | 'asphalt' }> = {
  stadium: { sky: ['#5fb4ff', '#a8dcff', '#e9f7ff'], far: '#7fb0e8', near: '#6fcf7a', ground: ['#5ccf5a', '#2f9e44'], deco: 'grass' },
  race: { sky: ['#ff9f6b', '#ffd08a', '#fff1c9'], far: '#c48ad8', near: '#8fd47a', ground: ['#6b6b84', '#4b4b63'], deco: 'asphalt' },
  dino: { sky: ['#7ad1c8', '#c9f0c9', '#fff6d6'], far: '#7d9c6a', near: '#5fae55', ground: ['#d9b77a', '#b08a52'], deco: 'sand' },
  basket: { sky: ['#ff8fa3', '#ffc48a', '#fff0d0'], far: '#a58ad8', near: '#7fcf8a', ground: ['#f0a95a', '#c9772e'], deco: 'asphalt' },
};
