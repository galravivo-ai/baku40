// Stadium · Collect balls: walk around the pitch, collect exactly the number the coach asks for,
// then press "done". Tap a ball in the crate to put it back.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { stadium } from './envs';
import { CountTray, valueSign } from './common';
import { Noam } from '../../objects/Noam';
import { Controller } from '../../objects/Controller';
import { Button, Fx, W } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Voice } from '../../core/voice';
import { numberWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

export class BallCount extends BaseGame {
  gameId = 'ballCount';
  rounds = 3;
  noam!: Noam;
  ctrl!: Controller;
  balls: Phaser.GameObjects.Image[] = [];
  tray!: CountTray;
  board?: Phaser.GameObjects.Container;
  coach!: Phaser.GameObjects.Image;
  sayCount = true;

  constructor() { super('BallCount'); }

  buildWorld() {
    stadium(this, 380);
    this.add.image(1700, 900, 'crate').setDepth(880).setScale(1.1);
    this.coach = this.add.image(1700, 650, 'bear').setScale(0.75).setDepth(700);
    this.tweens.add({ targets: this.coach, angle: 3, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
    this.add.image(1450, 470, 'whistle_board').setScale(1.15).setDepth(650);
    this.tray = new CountTray(this, 1700, 830, 'ball', {
      perRow: 5, gap: 62, scale: 0.55,
      onRemove: (img) => {
        Sound.play('pop');
        const x = Phaser.Math.Between(300, 1300), y = Phaser.Math.Between(620, 980);
        this.tweens.add({ targets: img, x, y, scale: 0.75, duration: 500, ease: 'Sine.easeOut', onComplete: () => { img.destroy(); this.spawnBall(x, y); } });
        if (this.sayCount) Voice.say(numberWord(this.tray.count) || 'אפס', { quiet: true });
      },
    });
    this.noam = new Noam(this, 500, 860, 0.55);
    this.ctrl = new Controller(this, this.noam, { minX: 140, maxX: 1520, minY: 560, maxY: 1010 }, { pad: 'full' });
    this.ctrl.depthScale = [0.42, 0.6];
    new Button(this, 1700, 1010, { w: 300, h: 110, color: '#3ec16a', icon: 'check', label: 'סיימתי!', size: 44 }, () => this.check()).setDepth(7000);
    this.input.keyboard?.on('keydown-ENTER', () => this.check());
  }

  introText() { return 'המאמן צריך כדורים לאימון! תאסוף בדיוק כמה שהוא מבקש, ואז תלחץ על סיימתי.'; }
  chooseSkill(): SkillId { return 'counting'; }

  promptText(t: Task) { return `נועם, אסוף ${numberWord(Number(t.target))} כדורים ושים אותם בסל!`; }

  setupRound(t: Task) {
    this.balls.forEach((b) => b.destroy());
    this.balls = [];
    this.tray.clear();
    this.board?.destroy();
    const n = Number(t.target);
    this.board = valueSign(this, 1450, 440, t.target, 'symbol', { w: 150, h: 120 }).setDepth(660);
    if (t.level <= 2) {
      const dots = valueSign(this, 0, 92, t.target, 'dots', { dot: 'ball' }).setScale(0.55);
      this.board.add(dots);
    }
    this.sayCount = t.level <= 3;
    const total = Math.min(n + 3, 13);
    for (let i = 0; i < total; i++) {
      this.spawnBall(Phaser.Math.Between(220, 1440), Phaser.Math.Between(600, 1000));
    }
  }

  spawnBall(x: number, y: number) {
    const b = this.add.image(x, y, 'ball').setScale(0.001).setDepth(y);
    this.tweens.add({ targets: b, scale: 0.4 + ((y - 560) / 450) * 0.3, duration: 300, ease: 'Back.easeOut' });
    b.setInteractive({ useHandCursor: true }).on('pointerup', () => { this.ctrl.target = new Phaser.Math.Vector2(b.x, b.y); });
    this.balls.push(b);
  }

  update(_t: number, dt: number) {
    if (!this.ctrl) return;
    this.ctrl.update(Math.min(dt, 50));
    if (this.locked) return;
    for (const b of [...this.balls]) {
      if (Math.abs(b.x - this.noam.x) < 70 && Math.abs(b.y - this.noam.y) < 50) this.collect(b);
    }
  }

  collect(b: Phaser.GameObjects.Image) {
    this.balls.splice(this.balls.indexOf(b), 1);
    Sound.play('collect');
    this.tray.add(b.x, b.y - 30);
    b.destroy();
    if (this.sayCount) Voice.say(numberWord(this.tray.count), { quiet: true });
  }

  check() {
    if (this.locked) return;
    const want = Number(this.task.target), have = this.tray.count;
    if (have === want) {
      this.noam.act('celebrate', 1500);
      Sound.play('cheer');
      this.tweens.add({ targets: this.coach, y: this.coach.y - 50, yoyo: true, repeat: 1, duration: 200 });
      Fx.hearts(this, this.coach.x, this.coach.y - 120);
      this.correct(1700, 760, `נכון! ${numberWord(want)} כדורים! המאמן מאוד שמח!`);
      return;
    }
    const msg = have > want
      ? `יש לך ${numberWord(have)} כדורים, ואנחנו צריכים ${numberWord(want)}. לחץ על כדור בסל כדי להחזיר אותו.`
      : `יש לך ${have ? numberWord(have) : 'אפס'} כדורים, ואנחנו צריכים ${numberWord(want)}. בוא נאסוף עוד!`;
    this.mistake(undefined, msg);
  }

  showHint(level: 1 | 2) {
    this.glow(this.board!, 1.6);
    if (level === 2) {
      this.sayCount = true;
      this.locked = true;
      this.time.delayedCall(3800, () => {
        const d = this.tray.countAlong((n) => Voice.say(numberWord(n), { quiet: true }));
        this.time.delayedCall(d + 300, () => { this.locked = false; });
      });
    }
  }
}
