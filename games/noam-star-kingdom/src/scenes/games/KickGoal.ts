// Stadium · Kick to the right goal: aim with arrows / click a goal, kick with space or the kick button.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { stadium } from './envs';
import { valueSign } from './common';
import { Noam } from '../../objects/Noam';
import { Button, Fx, W, H, txt } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Rewards } from '../../core/rewards';
import { numberWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

interface GoalObj { value: string; x: number; y: number; img: Phaser.GameObjects.Image; sign: Phaser.GameObjects.Container }

export class KickGoal extends BaseGame {
  gameId = 'kickGoal';
  rounds = 5;
  noam!: Noam;
  ball!: Phaser.GameObjects.Image;
  bear!: Phaser.GameObjects.Image;
  aim!: Phaser.GameObjects.Image;
  goals: GoalObj[] = [];
  aimIndex = 0;
  kicking = false;
  ballHome = { x: W / 2 + 70, y: 900 };

  constructor() { super('KickGoal'); }

  buildWorld() {
    stadium(this, 420);
    this.noam = new Noam(this, W / 2, 1000, 0.62).setDepth(900);
    this.noam.face(1);
    this.ball = this.add.image(this.ballHome.x, this.ballHome.y, 'ball').setDepth(950).setScale(0.9);
    this.bear = this.add.image(W / 2, 560, 'bear').setScale(0.62).setDepth(300);
    this.tweens.add({ targets: this.bear, y: 552, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.aim = this.add.image(0, 0, 'icon_down').setTint(0xffe14d).setDepth(800).setScale(0.8).setVisible(false);
    this.tweens.add({ targets: this.aim, scale: 0.95, yoyo: true, repeat: -1, duration: 350 });
    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => this.moveAim(1));
    kb.on('keydown-RIGHT', () => this.moveAim(-1));
    kb.on('keydown-SPACE', () => this.kick());
    kb.on('keydown-ENTER', () => this.kick());
    new Button(this, W - 130, H - 130, { w: 170, h: 170, color: '#ff5a5f', icon: 'kick' }, () => this.kick()).setDepth(7000);
    new Button(this, 110, H - 120, { w: 120, h: 120, color: '#2f9bff', icon: 'left' }, () => this.moveAim(1)).setDepth(7000);
    new Button(this, 250, H - 120, { w: 120, h: 120, color: '#2f9bff', icon: 'right' }, () => this.moveAim(-1)).setDepth(7000);
  }

  introText() { return 'ברוכים הבאים לאצטדיון האלופים! בוא נבעט לשער הנכון.'; }
  chooseSkill(): SkillId { return this.enabledSkill(['numbers', 'counting'], [0.7, 0.3]); }
  taskOptions() { return { maxChoices: 4 }; }

  promptText(t: Task) {
    const n = numberWord(Number(t.target));
    return t.skill === 'counting' ? `בעט לשער שיש מעליו ${n} כדורים!` : `נועם, בעט לשער של המספר ${n}!`;
  }

  setupRound(t: Task) {
    this.goals.forEach((g) => { g.img.destroy(); g.sign.destroy(); });
    this.goals = [];
    const n = t.choices.length;
    const spread = n <= 2 ? 620 : n === 3 ? 520 : 430;
    t.choices.forEach((v, i) => {
      const x = W / 2 + ((n - 1) / 2 - i) * spread; // RTL order: first choice on the right
      const y = 560;
      const img = this.add.image(x, y, 'goal').setScale(n === 4 ? 0.82 : 0.95).setDepth(200).setInteractive({ useHandCursor: true });
      const sign = valueSign(this, x, y - 200, v, t.skill === 'counting' ? 'dots' : 'symbol', { dot: 'ball' }).setDepth(210).setScale(0.001);
      this.tweens.add({ targets: sign, scale: 0.9, duration: 400, delay: i * 120, ease: 'Back.easeOut' });
      img.on('pointerup', () => { this.aimIndex = i; this.placeAim(); this.kick(); });
      img.on('pointerover', () => { this.aimIndex = i; this.placeAim(); });
      this.goals.push({ value: v, x, y, img, sign });
    });
    this.aimIndex = Math.floor((n - 1) / 2);
    this.placeAim();
    this.aim.setVisible(true);
    this.bear.setPosition(W / 2, 560);
  }

  moveAim(d: number) {
    if (!this.goals.length || this.kicking) return;
    this.aimIndex = Phaser.Math.Clamp(this.aimIndex + d, 0, this.goals.length - 1);
    Sound.play('pop');
    this.placeAim();
  }

  placeAim() {
    const g = this.goals[this.aimIndex];
    if (!g) return;
    this.aim.setPosition(g.x, g.y + 140);
    this.goals.forEach((o, i) => o.img.setTint(i === this.aimIndex ? 0xfff6b0 : 0xffffff));
    this.noam.face(g.x < this.noam.x ? -1 : 1);
  }

  kick() {
    if (this.locked || this.kicking || !this.goals.length) return;
    this.kicking = true;
    const g = this.goals[this.aimIndex];
    const ok = g.value === this.task.target;
    this.noam.act('kick', 500);
    Sound.play('kick');
    const sx = this.ball.x, sy = this.ball.y;
    const tx = g.x + Phaser.Math.Between(-60, 60), ty = g.y + 20;
    const o = { t: 0 };
    if (!ok) this.tweens.add({ targets: this.bear, x: g.x, duration: 500, ease: 'Cubic.easeOut' });
    else this.tweens.add({ targets: this.bear, x: g.x + (g.x > W / 2 ? -260 : 260), duration: 600, ease: 'Cubic.easeOut' });
    this.tweens.add({
      targets: o, t: 1, duration: 650, delay: 150, ease: 'Sine.easeIn',
      onStart: () => Sound.play('whoosh'),
      onUpdate: () => {
        this.ball.x = sx + (tx - sx) * o.t;
        this.ball.y = sy + (ty - sy) * o.t - Math.sin(o.t * Math.PI) * 220;
        this.ball.setScale(0.9 - o.t * 0.45).setAngle(o.t * 720);
      },
      onComplete: () => (ok ? this.scored(g) : this.saved(g)),
    });
  }

  scored(g: GoalObj) {
    Sound.play('goal');
    this.tweens.add({ targets: g.img, scaleY: g.img.scaleY * 1.06, yoyo: true, repeat: 2, duration: 90 });
    Fx.confetti(this, g.x, g.y - 100, 80);
    const t = txt(this, W / 2, 380, 'גוֹל!', 140, '#ffe14d').setDepth(5000).setScale(0.2);
    this.tweens.add({ targets: t, scale: 1, angle: -6, duration: 400, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 1400, duration: 400, onComplete: () => t.destroy() });
    this.noam.act('celebrate', 1600);
    this.correct(g.x, g.y - 60, `גול! ${numberWord(Number(g.value))}! מעולה, נועם!`);
    this.time.delayedCall(1800, () => this.resetBall());
    this.pending.push(...Rewards.trophy('firstGoal'));
  }

  saved(g: GoalObj) {
    Sound.play('bounce');
    this.tweens.add({ targets: this.bear, angle: 10, yoyo: true, duration: 150 });
    this.mistake(g.value);
    this.time.delayedCall(400, () => this.resetBall());
  }

  resetBall() {
    this.tweens.add({
      targets: this.ball, x: this.ballHome.x, y: this.ballHome.y, scale: 0.9, duration: 600, ease: 'Sine.easeOut',
      onComplete: () => { this.kicking = false; },
    });
  }

  showHint(level: 1 | 2) {
    const g = this.goals.find((x) => x.value === this.task.target);
    if (!g) return;
    this.glow(g.sign, level === 2 ? 2.2 : 1.5);
    this.tweens.add({ targets: g.sign, scale: 1.1, yoyo: true, repeat: level === 2 ? 3 : 1, duration: 260 });
    if (level === 2) this.pointAt(g.x, g.y - 300);
  }
}
