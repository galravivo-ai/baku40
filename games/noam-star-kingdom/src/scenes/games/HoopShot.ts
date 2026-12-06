// Basketball court · Shoot at the right hoop: each hoop's backboard shows a number, a letter or a
// quantity. Aim with the arrows (or tap a hoop) and throw with space / the throw button.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { court } from './envs';
import { valueSign } from './common';
import { Noam } from '../../objects/Noam';
import { Button, Fx, W, H, txt } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Rewards } from '../../core/rewards';
import { letterWord, numberWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

interface Hoop { value: string; x: number; rimY: number; back: Phaser.GameObjects.Image; net: Phaser.GameObjects.Image; sign: Phaser.GameObjects.Container }

const BASE_Y = 800;

export class HoopShot extends BaseGame {
  gameId = 'hoopShot';
  rounds = 5;
  noam!: Noam;
  ball!: Phaser.GameObjects.Image;
  coach!: Phaser.GameObjects.Image;
  card?: Phaser.GameObjects.Container;
  aim!: Phaser.GameObjects.Image;
  hoops: Hoop[] = [];
  aimIndex = 0;
  throwing = false;
  ballHome = { x: W / 2 + 80, y: 860 };

  constructor() { super('HoopShot'); }

  buildWorld() {
    court(this, 520);
    this.noam = new Noam(this, W / 2, 1010, 0.62).setDepth(900);
    this.ball = this.add.image(this.ballHome.x, this.ballHome.y, 'bball').setDepth(950).setScale(0.85);
    this.tweens.add({ targets: this.ball, y: this.ballHome.y - 14, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.easeInOut' });
    this.coach = this.add.image(200, 860, 'bear').setScale(0.6).setDepth(700);
    this.tweens.add({ targets: this.coach, angle: 3, yoyo: true, repeat: -1, duration: 800, ease: 'Sine.easeInOut' });
    this.aim = this.add.image(0, 0, 'icon_down').setTint(0xffe14d).setDepth(800).setScale(0.8).setVisible(false);
    this.tweens.add({ targets: this.aim, scale: 0.95, yoyo: true, repeat: -1, duration: 350 });
    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => this.moveAim(1));
    kb.on('keydown-RIGHT', () => this.moveAim(-1));
    kb.on('keydown-SPACE', () => this.shoot());
    kb.on('keydown-ENTER', () => this.shoot());
    new Button(this, W - 130, H - 130, { w: 170, h: 170, color: '#ff8a1f', icon: 'throw' }, () => this.shoot()).setDepth(7000);
    new Button(this, 110, H - 120, { w: 120, h: 120, color: '#2f9bff', icon: 'left' }, () => this.moveAim(1)).setDepth(7000);
    new Button(this, 250, H - 120, { w: 120, h: 120, color: '#2f9bff', icon: 'right' }, () => this.moveAim(-1)).setDepth(7000);
  }

  introText() { return 'ברוך הבא למגרש הכדורסל! בוא נקלע לסל הנכון.'; }
  chooseSkill(): SkillId { return this.enabledSkill(['numbers', 'letters', 'counting', 'letterMatch'], [0.35, 0.35, 0.15, 0.15]); }
  taskOptions() { return { maxChoices: 4 }; }

  promptText(t: Task) {
    switch (t.skill) {
      case 'letters': return `נועם, זרוק לסל של האות ${letterWord(t.target)}!`;
      case 'letterMatch': return 'הדוב מחזיק שלט עם אות. זרוק לסל עם אותה האות!';
      case 'counting': return `זרוק לסל שיש עליו ${numberWord(Number(t.target))} כדורים!`;
      default: return `נועם, זרוק לסל של המספר ${numberWord(Number(t.target))}!`;
    }
  }

  setupRound(t: Task) {
    this.hoops.forEach((h) => { h.back.destroy(); h.net.destroy(); h.sign.destroy(); });
    this.hoops = [];
    this.card?.destroy(); this.card = undefined;
    if (t.skill === 'letterMatch') {
      this.card = valueSign(this, this.coach.x, this.coach.y - 230, t.target, 'symbol', { w: 150, h: 140 }).setDepth(710).setScale(0.001);
      this.tweens.add({ targets: this.card, scale: 1, duration: 400, ease: 'Back.easeOut' });
    }
    const n = t.choices.length;
    const spread = n <= 2 ? 560 : n === 3 ? 470 : 400;
    const sc = n === 4 ? 0.8 : 0.9;
    t.choices.forEach((v, i) => {
      const x = W / 2 + 60 + ((n - 1) / 2 - i) * spread; // RTL: first choice on the right
      const back = this.add.image(x, BASE_Y, 'hoop').setOrigin(0.5, 1).setScale(sc).setDepth(200).setInteractive({ useHandCursor: true });
      const net = this.add.image(x, BASE_Y, 'hoop_net').setOrigin(0.5, 1).setScale(sc).setDepth(210);
      const boardY = BASE_Y - (520 - 115) * sc;
      const mode = t.skill === 'counting' ? 'dots' : 'symbol';
      const sign = valueSign(this, x, boardY - 6, v, mode, { dot: 'bball', w: mode === 'symbol' ? 140 : undefined, h: mode === 'symbol' ? 124 : undefined }).setDepth(220).setScale(0.001);
      const target = mode === 'dots' ? Math.min(1, 230 / sign.width) : 0.9;
      this.tweens.add({ targets: sign, scale: target, duration: 400, delay: i * 120, ease: 'Back.easeOut' });
      back.on('pointerup', () => { this.aimIndex = i; this.placeAim(); this.shoot(); });
      back.on('pointerover', () => { this.aimIndex = i; this.placeAim(); });
      this.hoops.push({ value: v, x, rimY: BASE_Y - (520 - 236) * sc, back, net, sign });
    });
    this.aimIndex = Math.floor((n - 1) / 2);
    this.placeAim();
    this.aim.setVisible(true);
  }

  moveAim(d: number) {
    if (!this.hoops.length || this.throwing) return;
    this.aimIndex = Phaser.Math.Clamp(this.aimIndex + d, 0, this.hoops.length - 1);
    Sound.play('pop');
    this.placeAim();
  }

  placeAim() {
    const h = this.hoops[this.aimIndex];
    if (!h) return;
    this.aim.setPosition(h.x, h.rimY + 150);
    this.hoops.forEach((o, i) => o.back.setTint(i === this.aimIndex ? 0xfff6b0 : 0xffffff));
    this.noam.face(h.x < this.noam.x ? -1 : 1);
  }

  shoot() {
    if (this.locked || this.throwing || !this.hoops.length) return;
    this.throwing = true;
    const h = this.hoops[this.aimIndex];
    const ok = h.value === this.task.target;
    this.tweens.killTweensOf(this.ball);
    this.noam.act('throw', 600);
    Sound.play('whoosh');
    const sx = this.ball.x, sy = this.ball.y;
    const tx = h.x + (ok ? 0 : Phaser.Math.Between(0, 1) ? 50 : -50), ty = h.rimY - 10;
    const peak = Math.min(sy, ty) - 260;
    const o = { t: 0 };
    this.tweens.add({
      targets: o, t: 1, duration: 900, delay: 180, ease: 'Linear',
      onUpdate: () => {
        const t = o.t;
        this.ball.x = sx + (tx - sx) * t;
        // quadratic arc through the peak
        this.ball.y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * (peak * 2 - (sy + ty) / 2) + t * t * ty;
        this.ball.setScale(0.85 - t * 0.3).setAngle(t * 540);
      },
      onComplete: () => (ok ? this.swish(h) : this.rimOut(h)),
    });
  }

  swish(h: Hoop) {
    this.ball.setDepth(205);
    this.tweens.add({ targets: this.ball, y: h.rimY + 120, duration: 380, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: h.net, scaleY: h.net.scaleY * 1.08, yoyo: true, repeat: 1, duration: 120 });
    Sound.play('goal');
    Fx.confetti(this, h.x, h.rimY - 80, 70);
    const t = txt(this, W / 2, 330, 'סַל!', 140, '#ffe14d').setDepth(5000).setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, angle: -6, duration: 400, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 1400, duration: 400, onComplete: () => t.destroy() });
    this.noam.act('celebrate', 1600);
    const name = this.task.skill === 'letters' || this.task.skill === 'letterMatch' ? `האות ${letterWord(h.value)}` : numberWord(Number(h.value));
    this.correct(h.x, h.rimY - 60, `סל! ${name}! איזה קלע, נועם!`);
    this.pending.push(...Rewards.trophy('firstBasket'));
    this.time.delayedCall(1700, () => this.resetBall());
  }

  rimOut(h: Hoop) {
    Sound.play('bounce');
    this.tweens.add({ targets: h.back, angle: 2, yoyo: true, repeat: 1, duration: 80 });
    this.tweens.add({ targets: this.ball, x: this.ball.x + (this.ball.x > h.x ? 140 : -140), y: BASE_Y + 120, duration: 600, ease: 'Bounce.easeOut' });
    this.mistake(this.task.skill === 'counting' ? undefined : h.value, this.task.skill === 'counting' ? `על הסל הזה יש ${numberWord(Number(h.value))} כדורים.` : undefined);
    this.time.delayedCall(800, () => this.resetBall());
  }

  resetBall() {
    this.ball.setDepth(950);
    this.tweens.add({
      targets: this.ball, x: this.ballHome.x, y: this.ballHome.y, scale: 0.85, angle: 0, duration: 500, ease: 'Sine.easeOut',
      onComplete: () => {
        this.throwing = false;
        this.tweens.add({ targets: this.ball, y: this.ballHome.y - 14, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.easeInOut' });
      },
    });
  }

  showHint(level: 1 | 2) {
    const h = this.hoops.find((x) => x.value === this.task.target);
    if (!h) return;
    this.glow(h.sign, level === 2 ? 2.2 : 1.5);
    if (this.card) this.glow(this.card, 1.6);
    if (level === 2) this.pointAt(h.x, h.rimY - 260);
  }
}
