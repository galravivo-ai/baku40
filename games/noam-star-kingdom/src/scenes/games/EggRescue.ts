// Dino Valley · Save the dino eggs: each egg has a letter. Find the egg with the letter that was
// named (or the same letter as on mama dino's sign); the egg hatches and the baby joins the collection.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { dinoValley } from './envs';
import { colorFor, valueSign } from './common';
import { Noam } from '../../objects/Noam';
import { Fx, W, txt } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Save } from '../../core/save';
import { Rewards } from '../../core/rewards';
import { Content, letterWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

interface Egg { value: string; c: Phaser.GameObjects.Container; x: number; y: number }

export class EggRescue extends BaseGame {
  gameId = 'eggRescue';
  rounds = 4;
  eggs: Egg[] = [];
  noam!: Noam;
  mama!: Phaser.GameObjects.Image;
  mamaSign?: Phaser.GameObjects.Container;
  babies: Phaser.GameObjects.Image[] = [];

  constructor() { super('EggRescue'); }

  buildWorld() {
    dinoValley(this, 600);
    this.add.image(1010, 860, 'nest').setScale(1.05, 1).setDepth(500);
    this.mama = this.add.image(300, 740, `dino_${Content.rewards.dinos[0].id}`).setScale(0.9).setDepth(600);
    this.tweens.add({ targets: this.mama, scaleY: 0.92, yoyo: true, repeat: -1, duration: 1200, ease: 'Sine.easeInOut' });
    this.noam = new Noam(this, 1700, 1000, 0.58).setDepth(900);
    this.noam.face(-1);
  }

  introText() { return 'הביצים של הדינוזאורים צריכות עזרה! נמצא את הביצה הנכונה, והיא תבקע.'; }
  chooseSkill(): SkillId { return this.enabledSkill(['letters', 'letterMatch'], [0.6, 0.4]); }
  taskOptions() { return { maxChoices: 4 }; }

  promptText(t: Task) {
    if (t.skill === 'letterMatch') return 'אמא דינוזאורית מחפשת את הביצה עם האות שעל השלט שלה. איפה היא?';
    return `נועם, מצא את הביצה עם האות ${letterWord(t.target)}!`;
  }

  setupRound(t: Task) {
    this.eggs.forEach((e) => e.c.destroy());
    this.eggs = [];
    this.mamaSign?.destroy();
    this.mamaSign = undefined;
    if (t.skill === 'letterMatch') {
      this.mamaSign = valueSign(this, 420, 420, t.target, 'symbol', { w: 170, h: 160 }).setDepth(700).setScale(0.001);
      this.tweens.add({ targets: this.mamaSign, scale: 1, duration: 400, ease: 'Back.easeOut' });
    }
    const n = t.choices.length;
    const gap = n >= 4 ? 190 : 230;
    t.choices.forEach((v, i) => {
      const x = 1010 + ((n - 1) / 2 - i) * gap, y = 800;
      const c = this.add.container(x, y + 300).setDepth(520 + i);
      const egg = this.add.image(0, 0, 'egg').setScale(0.95);
      const badge = this.add.circle(0, 6, 54, Phaser.Display.Color.HexStringToColor(colorFor(v)).color).setStrokeStyle(6, 0x2b2457);
      const letter = txt(this, 0, 2, v, 82, '#ffffff', { sw: 10 });
      c.add([egg, badge, letter]);
      c.setSize(160, 200).setInteractive({ useHandCursor: true });
      c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.08, duration: 120 }));
      c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 120 }));
      c.on('pointerup', () => this.pickEgg(this.eggs[i]));
      this.tweens.add({ targets: c, y, duration: 500, delay: i * 120, ease: 'Back.easeOut', onComplete: () => this.idleWobble(c) });
      this.eggs.push({ value: v, c, x, y });
    });
  }

  idleWobble(c: Phaser.GameObjects.Container) {
    this.tweens.add({ targets: c, angle: { from: -3, to: 3 }, yoyo: true, repeat: -1, duration: 900 + Math.random() * 500, ease: 'Sine.easeInOut' });
  }

  pickEgg(e: Egg) {
    if (this.locked) return;
    this.noam.act('magic', 900);
    this.tweens.killTweensOf(e.c);
    if (e.value === this.task.target) {
      this.locked = false;
      this.hatch(e);
    } else {
      Sound.play('bounce');
      this.tweens.add({ targets: e.c, angle: 12, yoyo: true, repeat: 3, duration: 80, onComplete: () => { e.c.angle = 0; this.idleWobble(e.c); } });
      this.mistake(e.value);
    }
  }

  hatch(e: Egg) {
    // record the success first (locks input), then play the hatching
    const dino = Rewards.hatchDino();
    this.pending.push(...Rewards.trophy('firstHatch'));
    if (Save.data.dinos[dino.id] === 1) this.pending.push({ kind: 'dino', item: dino });
    if (Content.rewards.dinos.every((d) => Save.data.dinos[d.id])) this.pending.push(...Rewards.trophy('allDinos'));
    this.correct(e.x, e.y - 120, `נכון! זאת האות ${letterWord(e.value)}! מצאת דינוזאור חדש!`);
    const crack = this.add.graphics().setDepth(e.c.depth + 1);
    crack.lineStyle(6, 0x2b2457);
    crack.beginPath(); crack.moveTo(e.x - 60, e.y - 40); for (let k = 1; k <= 6; k++) crack.lineTo(e.x - 60 + k * 20, e.y - 40 + (k % 2 ? -18 : 14)); crack.strokePath();
    this.tweens.add({ targets: e.c, angle: { from: -10, to: 10 }, yoyo: true, repeat: 4, duration: 70 });
    Sound.play('crack');
    this.time.delayedCall(700, () => {
      Sound.play('crack');
      crack.destroy();
      Fx.puff(this, e.x, e.y - 20, 10);
      this.tweens.add({ targets: e.c, scale: 0, alpha: 0, duration: 250 });
      const baby = this.add.image(e.x, e.y + 10, `baby_${dino.id}`).setScale(0.1).setDepth(700);
      this.babies.push(baby);
      this.tweens.add({ targets: baby, scale: 1.1, y: e.y - 40, duration: 450, ease: 'Back.easeOut' });
      Fx.hearts(this, e.x, e.y - 100, 8);
      Sound.play('roar');
      const name = txt(this, e.x, e.y - 190, dino.name, 48, '#ffffff').setDepth(800);
      this.tweens.add({ targets: name, alpha: 0, y: name.y - 50, delay: 1300, duration: 500, onComplete: () => name.destroy() });
      this.time.delayedCall(1300, () => {
        // the baby runs to mama
        this.tweens.add({ targets: baby, x: 470 + this.babies.length * 70, y: 960, scale: 0.75, duration: 1200, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: baby, angle: 8, yoyo: true, repeat: 5, duration: 100 });
      });
    });
  }

  showHint(level: 1 | 2) {
    const e = this.eggs.find((x) => x.value === this.task.target);
    if (!e) return;
    this.glow(e.c, 1.7);
    if (this.mamaSign) this.glow(this.mamaSign, 1.4);
    this.tweens.add({ targets: e.c, y: e.y - 30, yoyo: true, repeat: level === 2 ? 3 : 1, duration: 220 });
    if (level === 2) this.pointAt(e.x, e.y - 130);
  }
}
