// Race · Parking garage: drag the car (or tap a parking spot) to park in the spot that was asked for.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { valueSign } from './common';
import { Fx, W, H } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Save } from '../../core/save';
import { numberWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

interface Spot { value: string; x: number; y: number; rect: Phaser.GameObjects.Rectangle; sign: Phaser.GameObjects.Container }

export class Parking extends BaseGame {
  gameId = 'parking';
  rounds = 4;
  car!: Phaser.GameObjects.Image;
  spots: Spot[] = [];
  home = { x: W / 2, y: 900 };
  moving = false;

  constructor() { super('Parking'); }

  buildWorld() {
    const g = this.add.graphics().setDepth(-90);
    g.fillStyle(0x6fcf6a).fillRect(0, 0, W, H);
    g.fillStyle(0x5d5d78).fillRoundedRect(120, 150, W - 240, H - 190, 40);
    g.fillStyle(0x55556e);
    for (let i = 0; i < 90; i++) g.fillCircle(Phaser.Math.Between(140, W - 140), Phaser.Math.Between(170, H - 60), Phaser.Math.Between(2, 5));
    g.lineStyle(10, 0xffd23a, 0.9);
    for (let x = 300; x < W - 260; x += 120) g.lineBetween(x, 700, x + 60, 700);
    // entrance arrow
    g.fillStyle(0xffffff, 0.8).fillTriangle(W / 2 - 40, 1040, W / 2 + 40, 1040, W / 2, 990);
    for (const [x, y, k, s] of [[60, 200, 'tree', 0.6], [W - 60, 260, 'tree', 0.6], [60, 700, 'pine', 0.6], [W - 60, 760, 'pine', 0.6], [60, 1000, 'bush', 0.7], [W - 70, 1010, 'bush', 0.7]] as [number, number, string, number][]) {
      this.add.image(x, y, k).setScale(s).setDepth(y);
    }
    // other cars already parked at the sides
    for (const [x, c, a] of [[330, 'yellow', 90], [1590, 'green', -90]] as [number, string, number][]) {
      const y = 870;
      g.lineStyle(8, 0xffffff, 0.8).strokeRect(x - 150, y - 90, 300, 180);
      this.add.image(x, y, `car_top_${c}`).setAngle(a).setScale(0.9).setDepth(5);
    }
    this.car = this.add.image(this.home.x, this.home.y, `car_top_${Save.data.activeCar}`).setDepth(1000).setScale(1.05);
    this.car.setInteractive({ useHandCursor: true, draggable: true });
    this.input.setDraggable(this.car);
    this.car.on('dragstart', () => { if (this.locked || this.moving) return; Sound.play('pop'); this.car.setScale(1.15); });
    this.car.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => {
      if (this.locked || this.moving) return;
      const dx = x - this.car.x;
      this.car.setPosition(x, y);
      this.car.setAngle(Phaser.Math.Clamp(dx * 2, -20, 20));
    });
    this.car.on('dragend', () => {
      if (this.locked || this.moving) return;
      this.car.setScale(1.05).setAngle(0);
      const s = this.spots.find((sp) => Math.abs(sp.x - this.car.x) < 140 && Math.abs(sp.y - this.car.y) < 200);
      if (s) this.park(s); else this.backHome();
    });
  }

  introText() { return 'ברוך הבא לחניון! גרור את המכונית לחניה הנכונה, או לחץ על החניה.'; }
  chooseSkill(): SkillId { return this.enabledSkill(['numbers', 'counting'], [0.6, 0.4]); }
  taskOptions() { return { maxChoices: 4 }; }

  promptText(t: Task) {
    const n = numberWord(Number(t.target));
    return t.skill === 'counting' ? `חנה בחניה שיש בה ${n} כוכבים!` : `חנה בחניה מספר ${n}!`;
  }

  setupRound(t: Task) {
    this.spots.forEach((s) => { s.rect.destroy(); s.sign.destroy(); });
    this.spots = [];
    const n = t.choices.length;
    const sw = 300;
    t.choices.forEach((v, i) => {
      const x = W / 2 + ((n - 1) / 2 - i) * (sw + 60);
      const y = 480;
      const rect = this.add.rectangle(x, y, sw, 420, 0xffffff, 0.06).setStrokeStyle(10, 0xffffff, 0.95).setDepth(10);
      rect.setInteractive({ useHandCursor: true }).on('pointerup', () => this.driveTo(this.spots[i]));
      const sign = valueSign(this, x, y + 150, v, t.skill === 'counting' ? 'dots' : 'symbol', { dot: 'star_small', w: t.skill === 'counting' ? undefined : 150, h: t.skill === 'counting' ? undefined : 120 }).setDepth(20).setScale(0.001);
      this.tweens.add({ targets: sign, scale: 0.85, duration: 350, delay: i * 100, ease: 'Back.easeOut' });
      this.spots.push({ value: v, x, y, rect, sign });
    });
    // a different car from the collection each round
    const cars = Save.data.cars;
    const key = `car_top_${cars[this.round % cars.length] ?? 'red'}`;
    this.car.setTexture(key).setPosition(this.home.x, H + 200).setAngle(0);
    this.tweens.add({ targets: this.car, y: this.home.y, duration: 700, ease: 'Cubic.easeOut' });
    Sound.play('honk');
  }

  driveTo(s: Spot) {
    if (this.locked || this.moving) return;
    this.moving = true;
    Sound.play('whoosh');
    this.tweens.add({
      targets: this.car, x: s.x, y: s.y - 20, duration: 900, ease: 'Sine.easeInOut',
      onUpdate: (tw) => this.car.setAngle(Math.sin(tw.progress * Math.PI) * (s.x > this.car.x ? 14 : -14)),
      onComplete: () => { this.moving = false; this.park(s); },
    });
  }

  park(s: Spot) {
    this.moving = true;
    this.tweens.add({
      targets: this.car, x: s.x, y: s.y - 20, angle: 0, duration: 250,
      onComplete: () => {
        this.moving = false;
        if (s.value === this.task.target) {
          Sound.play('honk');
          s.rect.setFillStyle(0x7cff8a, 0.35);
          Fx.sparkle(this, s.x, s.y, 30);
          this.correct(s.x, s.y - 100);
        } else {
          this.tweens.add({ targets: this.car, angle: 6, yoyo: true, repeat: 3, duration: 70 });
          this.mistake(this.task.skill === 'counting' ? undefined : s.value, this.task.skill === 'counting' ? `בחניה הזאת יש ${numberWord(Number(s.value))} כוכבים.` : undefined);
          this.time.delayedCall(700, () => this.backHome());
        }
      },
    });
  }

  backHome() {
    this.moving = true;
    this.tweens.add({ targets: this.car, x: this.home.x, y: this.home.y, angle: 0, duration: 600, ease: 'Sine.easeInOut', onComplete: () => { this.moving = false; } });
  }

  showHint(level: 1 | 2) {
    const s = this.spots.find((x) => x.value === this.task.target);
    if (!s) return;
    this.tweens.add({ targets: s.rect, alpha: 0.4, yoyo: true, repeat: 5, duration: 200 });
    this.glow(s.sign, 1.6);
    if (level === 2) {
      this.pointAt(s.x, s.y - 200);
      const t = this.add.graphics().setDepth(5).lineStyle(14, 0xffe14d, 0.8);
      t.lineBetween(this.home.x, this.home.y - 100, s.x, s.y + 220);
      this.time.delayedCall(3000, () => t.destroy());
    }
  }
}
