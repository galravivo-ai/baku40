// Dino Valley · Feed the dino: drag fruits from the tree into the bowl (or tap them), exactly as many
// as the dino asks for, then press "feed". Tap a fruit in the bowl to take it back.
import Phaser from 'phaser';
import { BaseGame } from './BaseGame';
import { dinoValley } from './envs';
import { CountTray, valueSign } from './common';
import { Button, Fx, W } from '../../ui/ui';
import { Sound } from '../../core/audio';
import { Voice } from '../../core/voice';
import { Content, numberWord, type SkillId } from '../../core/content';
import type { Task } from '../../learning/engine';

const FRUITS = ['fruit_apple', 'fruit_orange', 'fruit_pear', 'fruit_plum'];
const SPOTS: [number, number][] = [[330, 330], [450, 300], [570, 350], [270, 440], [390, 420], [510, 450], [630, 430], [330, 540], [450, 520], [570, 560], [690, 520], [210, 560], [430, 620]];

export class FeedDino extends BaseGame {
  gameId = 'feedDino';
  rounds = 3;
  dino!: Phaser.GameObjects.Image;
  tray!: CountTray;
  fruits: Phaser.GameObjects.Image[] = [];
  board?: Phaser.GameObjects.Container;
  fruitKey = FRUITS[0];
  sayCount = true;
  bowl = { x: 1220, y: 900 };

  constructor() { super('FeedDino'); }

  buildWorld() {
    dinoValley(this, 640);
    this.add.image(440, 760, 'tree').setScale(2.0).setDepth(100).setOrigin(0.5, 0.95);
    const d = Content.rewards.dinos[(new Date().getDate()) % Content.rewards.dinos.length];
    this.dino = this.add.image(1560, 700, `dino_${d.id}`).setFlipX(true).setScale(1.15).setDepth(400);
    this.tweens.add({ targets: this.dino, scaleY: 1.17, yoyo: true, repeat: -1, duration: 1300, ease: 'Sine.easeInOut' });
    this.add.image(this.bowl.x, this.bowl.y, 'bowl').setScale(1.15).setDepth(800);
    this.tray = new CountTray(this, this.bowl.x, this.bowl.y - 50, FRUITS[0], {
      perRow: 5, gap: 64, scale: 0.6,
      onRemove: (img) => {
        Sound.play('pop');
        const spot = this.freeSpot();
        this.tweens.add({ targets: img, x: spot[0], y: spot[1], duration: 500, ease: 'Sine.easeOut', onComplete: () => { img.destroy(); this.addFruit(spot[0], spot[1]); } });
        if (this.sayCount) Voice.say(this.tray.count ? numberWord(this.tray.count) : 'אפס', { quiet: true });
      },
    });
    new Button(this, this.bowl.x, 1020, { w: 300, h: 110, color: '#3ec16a', icon: 'check', label: 'תאכיל!', size: 44 }, () => this.check()).setDepth(7000);
    this.input.on('drop', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Image) => this.toBowl(obj));
    const zone = this.add.zone(this.bowl.x, this.bowl.y - 60, 520, 360).setRectangleDropZone(520, 360);
    void zone;
    this.input.on('dragend', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Image, dropped: boolean) => {
      if (!dropped && this.fruits.includes(obj)) {
        const home = obj.getData('home') as [number, number];
        this.tweens.add({ targets: obj, x: home[0], y: home[1], scale: 0.75, duration: 300 });
      }
    });
    this.input.on('drag', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Image, x: number, y: number) => obj.setPosition(x, y));
    this.input.on('dragstart', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Image) => { obj.setScale(0.9).setDepth(3000); Sound.play('pop'); });
  }

  introText() { return 'הדינוזאור רעב! תן לו בדיוק כמה פירות שהוא מבקש.'; }
  chooseSkill(): SkillId { return 'counting'; }
  promptText(t: Task) { return `הדינוזאור רוצה ${numberWord(Number(t.target))} פירות. גרור פירות לקערה!`; }

  freeSpot(): [number, number] {
    const used = this.fruits.map((f) => (f.getData('home') as [number, number])[0] * 10000 + (f.getData('home') as [number, number])[1]);
    return SPOTS.find(([x, y]) => !used.includes(x * 10000 + y)) ?? [Phaser.Math.Between(250, 650), Phaser.Math.Between(320, 600)];
  }

  addFruit(x: number, y: number) {
    const f = this.add.image(x, y - 30, this.fruitKey).setScale(0.001).setDepth(200).setData('home', [x, y]);
    this.tweens.add({ targets: f, scale: 0.75, y, duration: 350, ease: 'Back.easeOut' });
    f.setInteractive({ useHandCursor: true, draggable: true });
    f.on('pointerup', (p: Phaser.Input.Pointer) => { if (p.getDistance() < 10) this.toBowl(f); });
    this.fruits.push(f);
  }

  toBowl(f: Phaser.GameObjects.Image) {
    if (this.locked || !this.fruits.includes(f)) return;
    this.fruits.splice(this.fruits.indexOf(f), 1);
    Sound.play('collect');
    this.tray.add(f.x, f.y, this.fruitKey);
    f.destroy();
    if (this.sayCount) Voice.say(numberWord(this.tray.count), { quiet: true });
  }

  setupRound(t: Task) {
    this.fruits.forEach((f) => f.destroy());
    this.fruits = [];
    this.tray.clear();
    this.fruitKey = FRUITS[this.round % FRUITS.length];
    this.tray.key = this.fruitKey;
    this.board?.destroy();
    this.board = this.add.container(1500, 300).setDepth(900);
    const bubble = this.add.image(0, 0, 'bubble').setScale(0.36, 1.45);
    const sign = valueSign(this, 0, -30, t.target, 'symbol', { w: 140, h: 120 });
    this.board.add([bubble, sign]);
    if (t.level <= 2) this.board.add(valueSign(this, 0, 70, t.target, 'dots', { dot: this.fruitKey }).setScale(0.55));
    this.board.setScale(0.001);
    this.tweens.add({ targets: this.board, scale: 1, duration: 400, ease: 'Back.easeOut' });
    this.sayCount = t.level <= 3;
    const n = Math.min(Number(t.target) + 3, SPOTS.length);
    for (let i = 0; i < n; i++) this.addFruit(SPOTS[i][0], SPOTS[i][1]);
  }

  check() {
    if (this.locked) return;
    const want = Number(this.task.target), have = this.tray.count;
    if (have === want) {
      this.tray.removable = false;
      Sound.play('chomp');
      this.tray.items.forEach((it, i) => this.tweens.add({ targets: it, x: 1380, y: 640, scale: 0.2, delay: i * 90, duration: 400, onComplete: () => it.destroy() }));
      this.time.delayedCall(500, () => { Sound.play('roar'); Fx.hearts(this, 1500, 520, 10); });
      this.tweens.add({ targets: this.dino, angle: -5, yoyo: true, repeat: 3, duration: 160 });
      this.correct(1500, 520, `יאמי! ${numberWord(want)} פירות! הדינוזאור שבע ושמח!`);
      this.time.delayedCall(1500, () => { this.tray.items = []; this.tray.removable = true; });
      return;
    }
    const msg = have > want
      ? `בקערה יש ${numberWord(have)} פירות, והדינוזאור רוצה ${numberWord(want)}. לחץ על פרי בקערה כדי להחזיר אותו.`
      : `בקערה יש ${have ? numberWord(have) : 'אפס'} פירות, והדינוזאור רוצה ${numberWord(want)}. צריך עוד!`;
    this.tweens.add({ targets: this.dino, x: this.dino.x + 12, yoyo: true, repeat: 2, duration: 80 });
    this.mistake(undefined, msg);
  }

  showHint(level: 1 | 2) {
    if (this.board) this.glow(this.board, 1.6);
    if (level === 2) {
      this.sayCount = true;
      this.locked = true;
      this.time.delayedCall(4200, () => {
        const d = this.tray.countAlong((n) => Voice.say(numberWord(n), { quiet: true }));
        this.time.delayedCall(d + 300, () => { this.locked = false; });
      });
    }
  }
}

export { W };
