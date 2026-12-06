import Phaser from 'phaser';
import { skyBackdrop } from './backdrop';
import { Button, W, H, go, txt } from '../ui/ui';
import { Noam } from '../objects/Noam';
import { Sound } from '../core/audio';
import { Voice } from '../core/voice';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.cameras.main.fadeIn(500, 20, 16, 60);
    skyBackdrop(this);
    const isl = (key: string, x: number, y: number, s: number, d: number) => {
      const im = this.add.image(x, y, key).setScale(s).setDepth(d);
      this.tweens.add({ targets: im, y: y - 16, duration: 2600 + x, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return im;
    };
    isl('island_race', 300, 560, 0.55, -10);
    isl('island_dino', 1640, 600, 0.6, -10);
    isl('island_castle', 1580, 250, 0.36, -20).setAlpha(0.9);
    isl('island_stadium', 330, 230, 0.33, -20).setAlpha(0.9);
    const main = this.add.container(W / 2, 780);
    const ground = this.add.image(0, 0, 'island_forest').setScale(0.95, 0.75);
    main.add(ground);
    this.tweens.add({ targets: main, y: 760, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const noam = new Noam(this, 0, -60, 0.62);
    main.add(noam);
    noam.setPose('wave');
    this.time.addEvent({ delay: 3200, loop: true, callback: () => { noam.jump(); this.time.delayedCall(700, () => noam.setPose('wave')); } });

    const logo = this.add.image(W / 2, 220, 'logo').setScale(0.92);
    this.tweens.add({ targets: logo, scale: 0.96, angle: 1, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const play = new Button(this, W / 2, H - 110, { w: 520, h: 140, color: '#3ec16a', icon: 'play', label: 'יוצאים להרפתקה!', size: 52 }, () => {
      Sound.unlock();
      Sound.play('magic');
      Voice.say('ברוך הבא לממלכת הכוכבים, נועם!');
      go(this, 'Map');
    });
    play.pulse();
    play.setDepth(100);
    txt(this, W / 2, H - 22, 'משחק לימודי לנועם · אותיות, מספרים והרבה הרפתקאות', 26, '#ffffff', { sw: 5, weight: 500 }).setAlpha(0.85);
    this.input.keyboard?.once('keydown-ENTER', () => play.emit('pointerup'));
  }
}
