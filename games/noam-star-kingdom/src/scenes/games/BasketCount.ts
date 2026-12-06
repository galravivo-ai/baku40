// Basketball court · Score exactly N baskets: the scoreboard shows how many baskets the team needs.
// Every throw goes in and lands on the rack, so the child counts what they made and presses "done".
// Tap a ball on the rack to take it back off.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { court } from './envs';
import { CountTray, valueSign } from './common';
import { Noam } from '../../objects/Noam';
import { Button, Fx, W, H, txt } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Voice } from '../../core/voice';
import { numberWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

const HOOP_X = 1180, BASE_Y = 820, SC = 1;

export class BasketCount extends BaseGame {
  gameId = 'basketCount';
  rounds = 3;
  noam!: Noam;
  ball!: Phaser.GameObjects.Image;
  net!: Phaser.GameObjects.Image;
  tray!: CountTray;
  board?: Phaser.GameObjects.Container;
  throwing = false;
  sayCount = true;
  rimY = BASE_Y - (520 - 236) * SC;
  ballHome = { x: 640, y: 860 };

  constructor() { super('BasketCount'); }

  buildWorld() {
    court(this, 520);
    this.add.image(HOOP_X, BASE_Y, 'hoop').setOrigin(0.5, 1).setScale(SC).setDepth(200);
    this.net = this.add.image(HOOP_X, BASE_Y, 'hoop_net').setOrigin(0.5, 1).setScale(SC).setDepth(210);
    this.add.image(1640, 330, 'scoreboard').setDepth(150);
    this.add.image(1640, 980, 'rack').setDepth(880);
    this.tray = new CountTray(this, 1640, 920, 'bball', {
      perRow: 5, gap: 62, scale: 0.55,
      onRemove: (img) => {
        Sound.play('pop');
        this.tweens.add({ targets: img, x: this.ballHome.x, y: this.ballHome.y, alpha: 0, duration: 450, onComplete: () => img.destroy() });
        if (this.sayCount) Voice.say(numberWord(this.tray.count) || 'אפס', { quiet: true });
      },
    });
    this.noam = new Noam(this, 520, 1010, 0.62).setDepth(900);
    this.noam.face(1);
    this.ball = this.add.image(this.ballHome.x, this.ballHome.y, 'bball').setDepth(950).setScale(0.85);
    this.tweens.add({ targets: this.ball, y: this.ballHome.y - 14, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.easeInOut' });
    this.input.keyboard!.on('keydown-SPACE', () => this.shoot());
    this.input.keyboard!.on('keydown-ENTER', () => this.check());
    new Button(this, 380, H - 130, { w: 170, h: 170, color: '#ff8a1f', icon: 'throw' }, () => this.shoot()).setDepth(7000);
    new Button(this, 1000, H - 90, { w: 300, h: 110, color: '#3ec16a', icon: 'check', label: 'סיימתי!', size: 44 }, () => this.check()).setDepth(7000);
  }

  introText() { return 'הקבוצה צריכה סלים! תסתכל על לוח התוצאות, תקלע בדיוק כמה שכתוב, ואז תלחץ על סיימתי.'; }
  chooseSkill(): SkillId { return 'counting'; }

  promptText(t: Task) { return `נועם, קלע ${numberWord(Number(t.target))} סלים!`; }

  setupRound(t: Task) {
    this.tray.clear();
    this.board?.destroy();
    this.board = this.add.container(1640, 320).setDepth(160);
    const n = Number(t.target);
    const num = txt(this, 0, t.level <= 2 ? -24 : 0, t.target, t.level <= 2 ? 100 : 120, '#ffd23a', { rtl: false });
    this.board.add(num);
    if (t.level <= 2) {
      const dots = valueSign(this, 0, 50, t.target, 'dots', { dot: 'bball' }).setScale(n > 5 ? 0.5 : 0.7);
      dots.list.slice(0, 1).forEach((bg) => (bg as Phaser.GameObjects.Image).setVisible(false));
      this.board.add(dots);
    }
    this.board.setScale(0.001);
    this.tweens.add({ targets: this.board, scale: 1, duration: 400, ease: 'Back.easeOut' });
    this.sayCount = t.level <= 3;
    void n;
  }

  shoot() {
    if (this.locked || this.throwing) return;
    if (this.tray.count >= 10) { Voice.say('הסל מלא! לחץ על סיימתי.'); return; }
    this.throwing = true;
    this.tweens.killTweensOf(this.ball);
    this.noam.act('throw', 600);
    Sound.play('whoosh');
    const sx = this.ball.x, sy = this.ball.y, tx = HOOP_X, ty = this.rimY - 10;
    const peak = Math.min(sy, ty) - 240;
    const o = { t: 0 };
    this.tweens.add({
      targets: o, t: 1, duration: 750, delay: 150,
      onUpdate: () => {
        const t = o.t;
        this.ball.x = sx + (tx - sx) * t;
        this.ball.y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * (peak * 2 - (sy + ty) / 2) + t * t * ty;
        this.ball.setScale(0.85 - t * 0.25).setAngle(t * 540);
      },
      onComplete: () => this.scored(),
    });
  }

  scored() {
    this.ball.setDepth(205);
    Sound.play('collect');
    this.tweens.add({ targets: this.net, scaleY: SC * 1.08, yoyo: true, repeat: 1, duration: 110 });
    this.tweens.add({
      targets: this.ball, y: this.rimY + 130, duration: 300, ease: 'Quad.easeIn',
      onComplete: () => {
        this.tray.add(this.ball.x, this.ball.y);
        if (this.sayCount) Voice.say(numberWord(this.tray.count), { quiet: true });
        this.ball.setPosition(this.ballHome.x, this.ballHome.y + 200).setScale(0.85).setAngle(0).setDepth(950);
        this.tweens.add({
          targets: this.ball, y: this.ballHome.y, duration: 300, ease: 'Back.easeOut',
          onComplete: () => {
            this.throwing = false;
            this.tweens.add({ targets: this.ball, y: this.ballHome.y - 14, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.easeInOut' });
          },
        });
      },
    });
  }

  check() {
    if (this.locked || this.throwing) return;
    const want = Number(this.task.target), have = this.tray.count;
    if (have === want) {
      this.noam.act('celebrate', 1500);
      Sound.play('cheer');
      Fx.confetti(this, 1640, 300, 60);
      this.correct(1640, 700, `נכון! ${numberWord(want)} סלים! הקבוצה ניצחה!`);
      return;
    }
    const msg = have > want
      ? `קלעת ${numberWord(have)} סלים, ואנחנו צריכים ${numberWord(want)}. לחץ על כדור כדי להוריד אותו.`
      : `קלעת ${have ? numberWord(have) : 'אפס'} סלים, ואנחנו צריכים ${numberWord(want)}. בוא נקלע עוד!`;
    this.mistake(undefined, msg);
  }

  showHint(level: 1 | 2) {
    if (this.board) this.glow(this.board, 1.6);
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
