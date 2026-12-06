// A world to explore: Noam walks, runs and jumps through a side-scrolling land (camera follows),
// plays with the things around him, collects sparkling stars, and walks into a signpost portal to
// start a mini-game. Exploring between lessons keeps it a game, not a quiz.
import Phaser from 'phaser';
import { Noam } from '../objects/Noam';
import { Controller } from '../objects/Controller';
import { Button, Fx, HUD, W, H, go, txt } from '../ui/ui';
import { WORLD_THEME, groundTexture, hillsTexture, skyTexture } from '../art/islands';
import { Content, type GameDef, type WorldDef } from '../core/content';
import { Save } from '../core/save';
import { Sound } from '../core/audio';
import { Voice } from '../core/voice';
import { Rewards } from '../core/rewards';
import { Adventure, GAME_SCENES } from '../core/adventure';

const WORLD_W = 3800;
const GAME_ICON: Record<string, [string, number]> = {
  ballCount: ['ball', 1.1], kickGoal: ['goal', 0.45], laneDrive: ['car_rear_red', 0.6], parking: ['car_top_blue', 0.5], eggRescue: ['egg', 0.7], feedDino: ['fruit_apple', 1.3],
  hoopShot: ['bball', 1.1], basketCount: ['scoreboard', 0.35],
};

interface Sparkle { img: Phaser.GameObjects.Image; gx: number; gy: number; high: boolean }

export class WorldHubScene extends Phaser.Scene {
  world!: WorldDef;
  noam!: Noam;
  ctrl!: Controller;
  far!: Phaser.GameObjects.TileSprite;
  mid!: Phaser.GameObjects.TileSprite;
  stations: { game: GameDef; x: number; board: Phaser.GameObjects.Container }[] = [];
  sparkles: Sparkle[] = [];
  collected = 0;
  goal = 0;
  adventure = false;
  leaving = false;
  armed = false;
  ball?: { img: Phaser.GameObjects.Image; vx: number; vy: number };
  riding = false;
  rideCar?: Phaser.GameObjects.Image;
  counterRow?: Phaser.GameObjects.Container;
  hud!: HUD;

  constructor() { super('WorldHub'); }

  create(data: { world: string; adventure?: boolean; collect?: number; from?: string }) {
    this.world = Content.worlds.find((w) => w.id === data.world) ?? Content.worlds[0];
    this.adventure = !!data.adventure;
    this.goal = data.collect ?? 0;
    this.collected = 0; this.leaving = false; this.armed = false; this.riding = false;
    this.stations = []; this.sparkles = []; this.ball = undefined;
    Save.data.lastWorld = this.world.id; Save.save();
    Sound.musicTheme = 'map';
    this.cameras.main.fadeIn(400, 20, 16, 60);
    const th = WORLD_THEME[this.world.id] ?? WORLD_THEME.stadium;
    skyTexture(this, `sky_hub_${this.world.id}`, ...th.sky);
    this.add.image(W / 2, H / 2, `sky_hub_${this.world.id}`).setScrollFactor(0).setDepth(-100);
    for (let i = 0; i < 4; i++) this.add.image(300 + i * 520, 120 + (i % 2) * 70, `cloud${i % 3}`).setScrollFactor(0.05).setDepth(-95).setAlpha(0.9).setScale(0.7);
    hillsTexture(this, `hub_far_${this.world.id}`, th.far, 5, 360, 70);
    hillsTexture(this, `hub_mid_${this.world.id}`, th.near, 17, 300, 55);
    this.far = this.add.tileSprite(W / 2, 560, W, 360, `hub_far_${this.world.id}`).setScrollFactor(0).setDepth(-90);
    this.mid = this.add.tileSprite(W / 2, 660, W, 300, `hub_mid_${this.world.id}`).setScrollFactor(0).setDepth(-80);
    groundTexture(this, `ground_${this.world.id}`, th.ground[0], th.ground[1], th.deco);
    this.add.tileSprite(WORLD_W / 2, 900, WORLD_W, 360, `ground_${this.world.id}`).setDepth(-70);

    this.decorate();
    this.makeStations();

    const fromStation = this.stations.find((s) => s.game.id === data.from);
    const startX = fromStation ? fromStation.x + 260 : 560;
    this.noam = new Noam(this, startX, 900, 0.55);
    this.ctrl = new Controller(this, this.noam, { minX: 120, maxX: WORLD_W - 120, minY: 780, maxY: 1010 }, { pad: 'full', jump: true });
    this.ctrl.depthScale = [0.48, 0.6];
    this.ctrl.onAction = () => this.toggleRide();
    this.cameras.main.setBounds(0, 0, WORLD_W, H);
    this.cameras.main.startFollow(this.noam, true, 0.08, 0.08, 0, 200);

    this.hud = new HUD(this, { home: () => go(this, 'Map') , homeIcon: 'map' });
    this.spawnSparkles(this.goal ? this.goal + 3 : 8);
    if (this.goal) this.buildCounter();

    this.time.delayedCall(450, () => {
      if (this.goal) Voice.say(`זמן לשחק חופשי ב${this.world.name}! אסוף ${this.goal === 5 ? 'חמישה' : this.goal} כוכבים נוצצים. אפשר לקפוץ!`);
      else Voice.say(`ברוך הבא ל${this.world.name}! לך לשלט כדי לשחק, ואפשר גם לאסוף כוכבים נוצצים.`);
    });
  }

  private decorate() {
    const id = this.world.id;
    const put = (key: string, x: number, y: number, s = 1, interactive = true) => {
      const im = this.add.image(x, y, key).setScale(s).setOrigin(0.5, 1).setDepth(y);
      if (interactive) {
        im.setInteractive({ useHandCursor: true, pixelPerfect: true, alphaTolerance: 30 }).on('pointerup', () => {
          Sound.play(key.startsWith('car') ? 'honk' : key.startsWith('dino') || key.startsWith('baby') ? 'roar' : 'bounce');
          this.tweens.add({ targets: im, scaleY: s * 1.12, scaleX: s * 0.92, yoyo: true, duration: 140 });
          if (key.startsWith('dino') || key.startsWith('baby')) Fx.hearts(this, im.x, im.y - im.displayHeight);
        });
      }
      return im;
    };
    for (let x = 200; x < WORLD_W; x += 560) put(id === 'dino' ? 'palm' : id === 'race' || id === 'basket' ? 'pine' : 'tree', x + Phaser.Math.Between(-80, 80), 770, 0.8, false).setDepth(-60);
    for (let i = 0; i < 18; i++) this.add.image(Phaser.Math.Between(60, WORLD_W - 60), Phaser.Math.Between(790, 1060), 'flower').setDepth(-65).setScale(0.9);
    if (id === 'stadium') {
      const st = this.add.image(1900, 640, 'stands').setScale(1, 0.7).setDepth(-75).setScrollFactor(0.9);
      void st;
      put('goal', 700, 820, 0.9);
      put('goal', 3300, 820, 0.9).setFlipX(true);
      const coach = put('bear', 1900, 830, 0.6);
      this.tweens.add({ targets: coach, x: 2300, duration: 6000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => coach.setFlipX(true), onRepeat: () => coach.setFlipX(false) });
      const b = this.add.image(1200, 940, 'ball').setScale(0.6);
      this.ball = { img: b, vx: 0, vy: 0 };
      for (const x of [500, 3100]) put('floodlight', x, 760, 0.8, false).setDepth(-62);
    } else if (id === 'race') {
      ['blue', 'yellow', 'green'].forEach((c, i) => put(`car_side_${c}`, 900 + i * 900, 860 + (i % 2) * 60, 0.9));
      for (let i = 0; i < 10; i++) put('cone', 500 + i * 330, 1040, 0.7);
      for (const x of [1300, 2600]) put('tire_stack', x, 820, 0.9);
      put('flag_finish', 3600, 830, 1.1);
      this.rideCar = put(`car_side_${Save.data.activeCar}`, 520, 900, 0.9);
      this.rideCar.off('pointerup');
      this.rideCar.on('pointerup', () => {
        if (Math.abs(this.noam.x - this.rideCar!.x) < 260) this.toggleRide();
        else { this.ctrl.target = new Phaser.Math.Vector2(this.rideCar!.x + 40, 905); Voice.say('לך למכונית שלך ולחץ עליה כדי לנהוג!'); }
      });
      new Button(this, W - 130, H - 300, { w: 150, h: 150, color: '#ff9f1c', icon: 'gamepad' }, () => this.toggleRide()).setScrollFactor(0).setDepth(7000);
    } else if (id === 'dino') {
      this.add.image(1500, 640, 'volcano').setScale(0.9).setDepth(-75).setScrollFactor(0.6);
      const big = put(`dino_${Content.rewards.dinos[1].id}`, 2200, 870, 0.75);
      this.tweens.add({ targets: big, x: 2700, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => big.setFlipX(true), onRepeat: () => big.setFlipX(false) });
      const owned = Content.rewards.dinos.filter((d) => Save.data.dinos[d.id]);
      owned.slice(0, 6).forEach((d, i) => {
        const b = put(`baby_${d.id}`, 600 + i * 420, 960 + (i % 2) * 40, 0.75);
        this.tweens.add({ targets: b, x: b.x + 160, duration: 3000 + i * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => b.setFlipX(true), onRepeat: () => b.setFlipX(false) });
      });
      put('nest', 3300, 960, 0.4);
      for (const x of [1000, 2900]) put('rock', x, 840, 0.8);
      put('mushroom', 1800, 1000, 0.9);
    } else if (id === 'basket') {
      for (const [x, flip] of [[470, false], [3460, true]] as [number, boolean][]) put('hoop', x, 830, 0.75).setFlipX(flip);
      this.add.image(1950, 560, 'scoreboard').setScale(0.8).setDepth(-62).setScrollFactor(0.9);
      const coach = put('bear', 1950, 840, 0.6);
      this.tweens.add({ targets: coach, x: 2350, duration: 6000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => coach.setFlipX(true), onRepeat: () => coach.setFlipX(false) });
      const b = this.add.image(1300, 940, 'bball').setScale(0.6);
      this.ball = { img: b, vx: 0, vy: 0 };
      for (const x of [1500, 2700]) put('cone', x, 1040, 0.7);
    }
  }

  private makeStations() {
    const n = this.world.games.length;
    this.world.games.forEach((g, i) => {
      const x = 1100 + i * ((WORLD_W - 1900) / Math.max(1, n - 1 || 1));
      const portal = this.add.image(x, 900, 'portal').setDepth(780).setBlendMode('ADD');
      this.tweens.add({ targets: portal, scaleX: 1.1, alpha: 0.6, yoyo: true, repeat: -1, duration: 700 });
      const board = this.add.container(x, 760).setDepth(770);
      board.add(this.add.image(0, 0, 'signboard').setOrigin(0.5, 1));
      const [key, sc] = GAME_ICON[g.id] ?? ['star', 1];
      const icon = this.add.image(0, -220, key).setScale(sc);
      board.add(icon);
      board.add(txt(this, 0, -132, g.name, 34, '#ffffff'));
      const stars = Save.data.gameStars[g.id] ?? 0;
      if (stars) { board.add(this.add.image(-30, -290, 'star_small').setScale(0.7)); board.add(txt(this, 10, -292, String(stars), 30, '#fff3a0', { rtl: false })); }
      this.tweens.add({ targets: icon, y: -232, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
      board.setSize(300, 330).setInteractive({ useHandCursor: true });
      (board.input!.hitArea as Phaser.Geom.Rectangle).setTo(0, -165, 300, 330);
      board.on('pointerup', () => { Voice.say(`${g.name}! לך לשער הזוהר כדי להתחיל.`); this.ctrl.target = new Phaser.Math.Vector2(x, 900); });
      this.stations.push({ game: g, x, board });
    });
  }

  private spawnSparkles(n: number) {
    for (let i = 0; i < n; i++) {
      const gx = Phaser.Math.Between(400, WORLD_W - 300), gy = Phaser.Math.Between(820, 1000);
      if (this.stations.some((s) => Math.abs(s.x - gx) < 160)) { i--; continue; }
      const high = Math.random() < 0.35;
      const img = this.add.image(gx, gy - (high ? 260 : 110), 'star_small').setScale(0.9).setDepth(gy + 1);
      this.tweens.add({ targets: img, y: img.y - 16, angle: 15, yoyo: true, repeat: -1, duration: 800 + Math.random() * 400, ease: 'Sine.easeInOut' });
      const glow = this.add.image(gx, img.y, 'spark').setScale(1.4).setDepth(gy).setBlendMode('ADD');
      this.tweens.add({ targets: glow, alpha: 0.4, yoyo: true, repeat: -1, duration: 600 });
      img.setData('glow', glow);
      img.setInteractive({ useHandCursor: true }).on('pointerup', () => { this.ctrl.target = new Phaser.Math.Vector2(gx, gy); if (high) Voice.say('הכוכב גבוה! לחץ על כפתור הקפיצה כשאתה מתחתיו.'); });
      this.sparkles.push({ img, gx, gy, high });
    }
  }

  private buildCounter() {
    this.counterRow?.destroy();
    this.counterRow = this.add.container(W / 2, 300).setScrollFactor(0).setDepth(7900);
    for (let i = 0; i < this.goal; i++) {
      const x = ((this.goal - 1) / 2 - i) * 80;
      const s = this.add.image(x, 0, 'star_small').setScale(1);
      if (i >= this.collected) s.setTint(0x555577).setAlpha(0.5);
      this.counterRow.add(s);
    }
  }

  private toggleRide() {
    if (this.world.id !== 'race' || !this.rideCar) return;
    if (!this.riding) {
      if (Math.abs(this.noam.x - this.rideCar.x) > 260) { Voice.say('לך למכונית שלך כדי לנהוג!'); return; }
      this.riding = true;
      this.rideCar.setVisible(false);
      const car = this.add.image(0, -40, `car_side_${Save.data.activeCar}`).setScale(1.8).setName('ride');
      this.noam.add(car);
      this.noam.setPose('drive');
      this.noam.lift = -60;
      this.ctrl.speed = 800;
      Sound.play('honk'); Sound.engine(true, 0.5);
      Voice.say('ברום ברום! נועם נוהג במכונית!');
    } else {
      this.riding = false;
      (this.noam.getByName('ride') as Phaser.GameObjects.Image)?.destroy();
      this.rideCar.setPosition(this.noam.x, this.noam.y).setVisible(true).setDepth(this.noam.y - 1);
      this.noam.setPose('idle'); this.noam.lift = 0; this.ctrl.speed = 430;
      Sound.engine(false);
    }
  }

  update(_t: number, dtRaw: number) {
    const dt = Math.min(dtRaw, 50);
    if (!this.ctrl || this.leaving) return;
    const moving = this.ctrl.update(dt);
    if (this.riding) { this.noam.setPose('drive'); Sound.engine(true, moving ? 0.9 : 0.3); }
    const cam = this.cameras.main;
    this.far.tilePositionX = cam.scrollX * 0.15;
    this.mid.tilePositionX = cam.scrollX * 0.35;
    // kickable ball
    if (this.ball) {
      const b = this.ball;
      if (Math.abs(b.img.x - this.noam.x) < 70 && Math.abs(b.img.y - this.noam.y) < 50 && Math.hypot(b.vx, b.vy) < 200) {
        b.vx = this.noam.facing * 900; b.vy = Phaser.Math.Between(-150, 150);
        this.noam.act('kick', 400); Sound.play('kick');
      }
      b.img.x += (b.vx * dt) / 1000; b.img.y += (b.vy * dt) / 1000;
      b.vx *= 0.985; b.vy *= 0.985;
      if (b.img.x < 150 || b.img.x > WORLD_W - 150) { b.vx *= -1; b.img.x = Phaser.Math.Clamp(b.img.x, 150, WORLD_W - 150); Sound.play('bounce'); }
      if (b.img.y < 800 || b.img.y > 1020) { b.vy *= -1; b.img.y = Phaser.Math.Clamp(b.img.y, 800, 1020); }
      b.img.angle += b.vx * dt * 0.001;
      b.img.setDepth(b.img.y);
      // goal!
      if ((b.img.x < 760 && b.img.x > 640 || b.img.x > 3240 && b.img.x < 3360) && Math.abs(b.vx) > 250 && b.img.y < 900) {
        Sound.play('goal'); Fx.confetti(this, b.img.x, 700, 50); b.vx *= -0.4;
      }
    }
    // sparkles
    for (const s of [...this.sparkles]) {
      const near = Math.abs(s.gx - this.noam.x) < 80 && Math.abs(s.gy - this.noam.y) < 70;
      if (near && (!s.high || this.noam.airborne)) this.collect(s);
    }
    // portals
    const atStation = this.stations.find((s) => Math.abs(s.x - this.noam.x) < 100 && this.noam.y > 820 && this.noam.y < 980);
    if (!atStation) this.armed = true;
    // During an adventure "explore" step the gates are closed, so the step can't be left by accident.
    else if (this.armed && !this.riding && !(this.adventure && this.goal)) this.enterGame(atStation.game);
  }

  private collect(s: Sparkle) {
    this.sparkles.splice(this.sparkles.indexOf(s), 1);
    (s.img.getData('glow') as Phaser.GameObjects.Image).destroy();
    Sound.play('star');
    Fx.sparkle(this, s.img.x, s.img.y, 14);
    this.tweens.add({ targets: s.img, y: s.img.y - 120, scale: 1.6, alpha: 0, duration: 400, onComplete: () => s.img.destroy() });
    this.collected++;
    if (this.goal) {
      this.buildCounter();
      if (this.collected >= this.goal) this.exploreDone();
    } else if (this.collected % 5 === 0) {
      Rewards.addGems(1);
      this.hud.refresh();
      Fx.floatText(this, this.noam.x, this.noam.y - 300, '+1');
      Voice.say('אספת חמישה כוכבים נוצצים! קיבלת יהלום!');
      this.time.delayedCall(800, () => this.spawnSparkles(5));
    }
  }

  private exploreDone() {
    this.leaving = true;
    this.noam.act('celebrate', 3000);
    Fx.confetti(this, W / 2 + this.cameras.main.scrollX, 400, 90);
    Sound.play('success');
    Rewards.addGems(1);
    this.hud.refresh();
    Voice.say('יש! אספת את כל הכוכבים הנוצצים! קיבלת יהלום!');
    if (this.adventure) this.time.delayedCall(2800, () => { Adventure.advance(); go(this, 'Map', { fromAdventure: true }); });
    else this.time.delayedCall(2800, () => { this.leaving = false; this.goal = 0; this.counterRow?.destroy(); this.spawnSparkles(6); });
  }

  private enterGame(g: GameDef) {
    const key = GAME_SCENES[g.id];
    if (!key) return;
    this.leaving = true;
    this.noam.act('magic', 900);
    Sound.play('whoosh');
    Adventure.applyFocus(null);
    this.tweens.add({ targets: this.noam, scale: 0.1, alpha: 0, duration: 700, delay: 300 });
    this.time.delayedCall(800, () => go(this, key, { adventure: false }));
  }
}
