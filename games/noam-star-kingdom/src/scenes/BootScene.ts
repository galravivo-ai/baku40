import Phaser from 'phaser';
import { Content } from '../core/content';
import { carColorTextures, dinoTextures, icons, make, noamHead, noamParts, registerAll } from '../art/textures';
import { islandTextures } from '../art/islands';
import { basketTextures } from '../art/basket';
import { Save } from '../core/save';
import { FONT } from '../core/fonts';
import { lin, rr, starPath, fs } from '../art/draw';

/** Draws all the game's art into textures, then opens the title screen. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    const bar = this.add.graphics();
    const label = this.add.text(960, 470, 'בונים את הממלכה…', { fontFamily: FONT, fontSize: '48px', color: '#fff', fontStyle: '800', rtl: true }).setOrigin(0.5);
    const jobs: (() => void)[] = [
      () => registerAll(this),
      () => icons(this),
      () => basketTextures(this),
      () => islandTextures(this),
      () => Content.rewards.cars.forEach((c) => carColorTextures(this, c.id, c.color ?? '#e8423a')),
      () => Content.rewards.dinos.forEach((d) => dinoTextures(this, d.id, d.color ?? '#5fd39a')),
      () => { noamParts(this, Save.data.activeCostume); noamHead(this, Save.data.settings.skin, Save.data.settings.hair, 'smile'); },
      () => this.logo(),
    ];
    let i = 0;
    const step = () => {
      jobs[i++]();
      bar.clear().fillStyle(0x2b2165).fillRoundedRect(560, 540, 800, 40, 20).fillStyle(0xffd23a).fillRoundedRect(566, 546, (788 * i) / jobs.length, 28, 14);
      if (i < jobs.length) this.time.delayedCall(10, step);
      else { label.destroy(); document.getElementById('boot')?.remove(); this.scene.start('Title'); }
    };
    this.time.delayedCall(30, step);
  }

  private logo() {
    make(this, 'logo', 1100, 300, (c) => {
      c.direction = 'rtl';
      c.textAlign = 'center';
      const draw = (s: string, y: number, size: number, fill: CanvasGradient | string) => {
        c.font = `900 ${size}px ${FONT}`;
        c.lineWidth = size * 0.26; c.strokeStyle = '#2b2457'; c.strokeText(s, 550, y + 8);
        c.strokeText(s, 550, y);
        c.lineWidth = size * 0.1; c.strokeStyle = '#ffffff'; c.strokeText(s, 550, y);
        c.fillStyle = fill; c.fillText(s, 550, y);
      };
      draw('נועם', 130, 132, lin(c, 0, 30, 0, 140, [[0, '#fff6b0'], [0.5, '#ffd23a'], [1, '#ff8a00']]));
      draw('בממלכת הכוכבים', 262, 96, lin(c, 0, 180, 0, 270, [[0, '#bff0ff'], [0.5, '#4fc3ff'], [1, '#2f6fe0']]));
      for (const [x, y, r] of [[150, 80, 34], [960, 70, 28], [1040, 170, 18]] as [number, number, number][]) {
        starPath(c, x, y, r, r * 0.45); fs(c, lin(c, 0, y - r, 0, y + r, [[0, '#fff6b0'], [1, '#ffb400']]), 5);
      }
      rr(c, 0, 0, 0, 0, 0);
    });
  }
}
