// Race · Drive in the right lane: a slow pseudo-3D road with three lanes. Gates carry a number or a
// letter over each lane; steer into the lane that was asked for. Bumping is harmless.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { raceLand } from './envs';
import { valueSign } from './common';
import { Button, Fx, W, H, txt } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Save } from '../../core/save';
import { Rewards } from '../../core/rewards';
import { letterWord, numberWord, type SkillId } from '../../core/content';
import { noamHead } from '../../art/textures';
import { Learn, type Task } from '../../learning/engine';

const HY = 430, BY = H, CX = W / 2;
const halfW = (p: number) => 60 + p * 880;
const yAt = (p: number) => HY + (BY - HY) * p;
const LANES = [-0.62, 0, 0.62];

interface Gate { z: number; values: (string | null)[]; c: Phaser.GameObjects.Container; signs: (Phaser.GameObjects.Container | null)[]; done: boolean; banner?: Phaser.GameObjects.Container }
interface Side { z: number; side: number; img: Phaser.GameObjects.Image; off: number }

export class LaneDrive extends BaseGame {
  gameId = 'laneDrive';
  rounds = 5;
  road!: Phaser.GameObjects.Graphics;
  car!: Phaser.GameObjects.Container;
  lane = 1;
  carX = CX;
  travel = 0;
  speed = 0.17;
  boost = 0;
  gate: Gate | null = null;
  sides: Side[] = [];
  sideT = 0;
  hintLevel = 0;
  far!: Phaser.GameObjects.TileSprite;
  near!: Phaser.GameObjects.TileSprite;

  constructor() { super('LaneDrive'); }

  buildWorld() {
    const hills = raceLand(this);
    this.far = this.add.tileSprite(CX, HY - 60, W, 300, hills.far).setDepth(-90);
    this.near = this.add.tileSprite(CX, HY - 10, W, 260, hills.near).setDepth(-85).setOrigin(0.5, 0.75);
    this.road = this.add.graphics().setDepth(-50);
    this.car = this.add.container(CX, 975).setDepth(2000);
    const head = this.add.image(0, -120, noamHead(this, Save.data.settings.skin, Save.data.settings.hair, 'happy')).setScale(0.36);
    this.car.add([head, this.add.image(0, 0, `car_rear_${Save.data.activeCar}`).setScale(1.25)]);
    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => this.steer(-1)); kb.on('keydown-A', () => this.steer(-1));
    kb.on('keydown-RIGHT', () => this.steer(1)); kb.on('keydown-D', () => this.steer(1));
    new Button(this, 130, H - 130, { w: 170, h: 170, color: '#2f9bff', icon: 'left' }, () => this.steer(-1)).setDepth(7000);
    new Button(this, W - 130, H - 130, { w: 170, h: 170, color: '#2f9bff', icon: 'right' }, () => this.steer(1)).setDepth(7000);
    Sound.engine(true, 0.4);
    this.events.once('shutdown', () => Sound.engine(false));
    this.events.on('pause', () => Sound.engine(false));
  }

  introText() { return 'זמן למרוץ! סע לאט, ותבחר את הנתיב הנכון.'; }
  chooseSkill(): SkillId {
    if (Learn.skillEnabled('sequence') && Math.random() < 0.3) return 'sequence';
    return this.enabledSkill(['numbers', 'letters'], [0.6, 0.4]);
  }
  taskOptions() { return { maxChoices: 3 }; }

  promptText(t: Task) {
    if (t.skill === 'sequence') return 'איזה מספר חסר? סע לנתיב של המספר החסר!';
    if (t.skill === 'letters') return `סע לנתיב של האות ${letterWord(t.target)}!`;
    return `סע לנתיב של המספר ${numberWord(Number(t.target))}!`;
  }

  setupRound(t: Task) { this.hintLevel = 0; this.spawnGate(t); }

  spawnGate(t: Task) {
    this.gate?.c.destroy();
    this.gate?.banner?.destroy();
    const vals: (string | null)[] = t.choices.length >= 3 ? t.choices.slice(0, 3) : [t.choices[0], null, t.choices[1]];
    const c = this.add.container(CX, HY).setDepth(100);
    const pl = this.add.image(0, 0, 'pillar').setOrigin(0.5, 1);
    const pr = this.add.image(0, 0, 'pillar').setOrigin(0.5, 1);
    const top = this.add.image(0, 0, 'gate');
    c.add([pl, pr, top]);
    const signs = vals.map((v, i) => {
      if (!v) return null;
      const s = valueSign(this, LANES[i] * 1100, -420, v, 'symbol', { w: 230, h: 200 });
      c.add(s);
      return s;
    });
    // keep the layout pieces in a fixed "unit" space; update() scales the whole gate.
    pl.setPosition(-1050, 0).setScale(1.4, 2.2); pr.setPosition(1050, 0).setScale(1.4, 2.2); top.setPosition(0, -660).setScale(6, 1.4);
    this.gate = { z: 0, values: vals, c, signs, done: false };
    if (t.seq) {
      const b = this.add.container(CX, 310).setDepth(3000);
      const items = t.seq.map((n, i) => valueSign(this, (i - (t.seq!.length - 1) / 2) * 170, 0, n === null ? '?' : String(n), 'symbol', { w: 150, h: 130, color: n === null ? '#ff5a8a' : undefined }));
      b.add(items);
      b.setScale(0.001);
      this.tweens.add({ targets: b, scale: 0.9, duration: 400, ease: 'Back.easeOut' });
      this.gate.banner = b;
    }
    vals.forEach((v, i) => {
      if (!v) return;
      signs[i]!.setSize(230, 200).setInteractive({ useHandCursor: true }).on('pointerup', () => this.goLane(i));
    });
    if (this.hintLevel) this.time.delayedCall(600, () => this.showHint(this.hintLevel as 1 | 2));
  }

  steer(d: number) { this.goLane(Phaser.Math.Clamp(this.lane + d, 0, 2)); }
  goLane(i: number) {
    if (i === this.lane) return;
    this.lane = i;
    Sound.play('whoosh');
    this.tweens.add({ targets: this.car, angle: (i - 1) * 4 || (this.carX < CX ? 3 : -3), yoyo: true, duration: 200 });
  }

  update(_t: number, dtMs: number) {
    const dt = Math.min(dtMs, 50) / 1000;
    const sp = this.speed + this.boost;
    this.boost = Math.max(0, this.boost - dt * 0.15);
    this.travel += sp * dt * 6;
    this.far.tilePositionX += sp * 4; this.near.tilePositionX += sp * 10;
    this.drawRoad();
    // car
    const targetX = CX + LANES[this.lane] * halfW(0.83);
    this.carX += (targetX - this.carX) * Math.min(1, dt * 6);
    this.car.x = this.carX;
    this.car.y = 975 + Math.sin(this.travel * 6) * 2;
    Sound.engine(true, 0.3 + sp * 2);
    // gate
    const g = this.gate;
    if (g) {
      g.z += sp * dt;
      const p = g.z * g.z;
      g.c.setPosition(CX, yAt(p)).setDepth(100 + p * 1500);
      g.c.setScale(halfW(p) / 1100, Math.max(0.05, p * 1.05));
      g.c.setAlpha(Math.min(1, g.z * 4));
      if (!g.done && p >= 0.82) this.passGate(g);
      if (p > 1.25) { g.c.destroy(); g.banner?.destroy(); this.gate = null; }
    }
    // roadside props
    this.sideT -= dt;
    if (this.sideT <= 0) {
      this.sideT = 0.9;
      const keys = ['tree', 'pine', 'cone', 'tire_stack', 'bush', 'palm'];
      for (const side of [-1, 1]) {
        const img = this.add.image(0, 0, Phaser.Utils.Array.GetRandom(keys)).setOrigin(0.5, 1);
        this.sides.push({ z: 0.05, side, img, off: Phaser.Math.Between(80, 300) });
      }
    }
    for (const s of [...this.sides]) {
      s.z += sp * dt;
      const p = s.z * s.z;
      s.img.setPosition(CX + s.side * (halfW(p) + s.off * p * 1.6), yAt(p)).setScale(p * 1.3).setDepth(90 + p * 1500);
      if (p > 1.3) { s.img.destroy(); this.sides.splice(this.sides.indexOf(s), 1); }
    }
  }

  drawRoad() {
    const g = this.road.clear();
    g.fillStyle(0x7fcf6a).fillRect(0, HY, W, H - HY);
    const N = 46;
    for (let k = 0; k < N; k++) {
      const p0 = k / N, p1 = (k + 1) / N;
      const y0 = yAt(p0), y1 = yAt(p1) + 1;
      const band = Math.floor(3 / (p0 + 0.06) - this.travel) & 1;
      g.fillStyle(band ? 0x7fcf6a : 0x6fbf5c).fillRect(0, y0, W, y1 - y0);
      const h0 = halfW(p0), h1 = halfW(p1);
      g.fillStyle(band ? 0xffffff : 0xff5a5f);
      g.fillPoints([{ x: CX - h0 - 30 * p0 - 6, y: y0 }, { x: CX + h0 + 30 * p0 + 6, y: y0 }, { x: CX + h1 + 30 * p1 + 6, y: y1 }, { x: CX - h1 - 30 * p1 - 6, y: y1 }], true);
      g.fillStyle(band ? 0x5d5d78 : 0x55556e);
      g.fillPoints([{ x: CX - h0, y: y0 }, { x: CX + h0, y: y0 }, { x: CX + h1, y: y1 }, { x: CX - h1, y: y1 }], true);
      if (band) {
        g.fillStyle(0xffffff, 0.9);
        for (const m of [-0.31, 0.31]) {
          const w0 = 4 + 14 * p0, w1 = 4 + 14 * p1;
          g.fillPoints([{ x: CX + m * h0 - w0, y: y0 }, { x: CX + m * h0 + w0, y: y0 }, { x: CX + m * h1 + w1, y: y1 }, { x: CX + m * h1 - w1, y: y1 }], true);
        }
      }
    }
  }

  passGate(g: Gate) {
    g.done = true;
    const v = g.values[this.lane];
    if (v && v === this.task.target) {
      this.boost = 0.25;
      Sound.play('whoosh');
      const s = g.signs[this.lane]!;
      Fx.sparkle(this, this.carX, 820, 30);
      this.tweens.add({ targets: s, scale: 1.4, alpha: 0, duration: 400 });
      this.correct(this.carX, 800);
    } else {
      Sound.play('bounce');
      this.tweens.add({ targets: this.car, y: 960, yoyo: true, repeat: 2, duration: 90 });
      this.speed = 0.12;
      this.mistake(v ?? undefined);
      this.hintLevel = this.wrong >= 2 ? 2 : 1;
      this.time.delayedCall(1800, () => { this.speed = 0.17; this.spawnGate(this.task); });
    }
  }

  showHint(level: 1 | 2) {
    this.hintLevel = level;
    const g = this.gate;
    if (!g) return;
    const i = g.values.indexOf(this.task.target);
    const s = g.signs[i];
    if (!s) return;
    const glow = this.add.image(0, 0, 'glow').setScale(2.6).setBlendMode('ADD').setAlpha(0.2);
    s.addAt(glow, 0);
    this.tweens.add({ targets: glow, alpha: 0.95, yoyo: true, repeat: -1, duration: 380 });
    if (level === 2) {
      const a = this.add.image(0, -170, 'icon_down').setScale(1.4).setTint(0xffe14d);
      s.add(a);
      this.tweens.add({ targets: a, y: -210, yoyo: true, repeat: -1, duration: 300 });
    }
  }

  finish() {
    Sound.engine(false);
    const flag = this.add.image(W / 2, 520, 'flag_finish').setDepth(3000).setScale(0.2);
    this.tweens.add({ targets: flag, scale: 1.4, duration: 600, ease: 'Back.easeOut' });
    const t = txt(this, W / 2, 330, 'סיימת את המרוץ!', 90, '#ffe14d').setDepth(3000);
    void t;
    Fx.confetti(this, W / 2, 400, 100);
    Sound.play('cheer');
    this.pending.push(...Rewards.trophy('firstRace'));
    this.time.delayedCall(1600, () => super.finish());
  }
}
