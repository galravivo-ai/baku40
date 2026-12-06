// My collection: the garage (cars), the dino park, the costume wardrobe and the trophy shelf.
import Phaser from 'phaser';
import { skyBackdrop } from './backdrop';
import { Button, Fx, HUD, W, H, buttonTexture, go, txt } from '../ui/ui';
import { Content } from '../core/content';
import { GAME_SCENES } from '../core/adventure';
import { Rewards } from '../core/rewards';
import { Save } from '../core/save';
import { Sound } from '../core/audio';
import { Voice } from '../core/voice';
import { Noam } from '../objects/Noam';
import { noamParts } from '../art/textures';

type Tab = 'garage' | 'dinos' | 'wardrobe' | 'trophies';

export class CollectionScene extends Phaser.Scene {
  tab: Tab = 'garage';
  content!: Phaser.GameObjects.Container;
  tabs: Record<string, Button> = {};

  constructor() { super('Collection'); }

  create(data: { tab?: Tab }) {
    this.tab = data?.tab ?? 'garage';
    this.cameras.main.fadeIn(350, 20, 16, 60);
    skyBackdrop(this, { islets: false });
    new HUD(this, { home: () => go(this, 'Map'), homeIcon: 'map', speaker: true });
    const panel = this.add.image(W / 2, 600, 'panel').setScale(4.4, 2.0).setAlpha(0.96);
    void panel;
    const defs: [Tab, string, string, string][] = [
      ['garage', 'המוסך שלי', 'icon_play', '#2f9bff'], ['dinos', 'גן הדינוזאורים', 'icon_star', '#3ec16a'],
      ['wardrobe', 'ארון התחפושות', 'icon_magic', '#ff5a8a'], ['trophies', 'הגביעים שלי', 'icon_trophy', '#ff9f1c'],
    ];
    defs.forEach(([id, label, , color], i) => {
      this.tabs[id] = new Button(this, W / 2 + (1.5 - i) * 400, 230, { w: 360, h: 100, color, label, size: 38 }, () => { this.tab = id; this.render(); });
    });
    this.content = this.add.container(0, 0);
    this.render();
  }

  render() {
    this.content.removeAll(true);
    Object.entries(this.tabs).forEach(([id, b]) => b.setBase(id === this.tab ? 1.08 : 0.9).setAlpha(id === this.tab ? 1 : 0.8));
    ({ garage: () => this.garage(), dinos: () => this.dinos(), wardrobe: () => this.wardrobe(), trophies: () => this.trophies() })[this.tab]();
  }

  private cell(i: number, cols: number, gx = 400, gy = 300, top = 470) {
    const row = Math.floor(i / cols), col = i % cols;
    return { x: W / 2 + ((cols - 1) / 2 - col) * gx, y: top + row * gy };
  }

  private lockBadge(x: number, y: number, stars: number) {
    this.content.add(this.add.image(x - 20, y, 'lock').setScale(0.5));
    this.content.add(this.add.image(x + 40, y + 6, 'star_small').setScale(0.7));
    this.content.add(txt(this, x + 82, y + 4, String(stars), 36, '#fff3a0', { rtl: false }));
  }

  private garage() {
    Voice.say('המוסך של נועם! לחץ על מכונית כדי לבחור אותה למרוץ.');
    Content.rewards.cars.forEach((c, i) => {
      const { x, y } = this.cell(i, 3, 480, 300);
      const owned = Save.data.cars.includes(c.id);
      const active = Save.data.activeCar === c.id;
      const bg = this.add.image(x, y, buttonTexture(this, 420, 250, active ? '#ffd23a' : '#e9e4ff', 0.2));
      const car = this.add.image(x, y - 20, `car_side_${c.id}`).setScale(1);
      if (!owned) car.setTint(0x222244).setAlpha(0.5);
      this.content.add([bg, car, txt(this, x, y + 90, owned ? c.name ?? '' : '???', 34, '#2b2457', { stroke: '#ffffff', sw: 5 })]);
      if (!owned) this.lockBadge(x, y - 30, c.stars ?? 0);
      if (active) this.content.add(this.add.image(x + 170, y - 90, 'icon_check').setScale(0.6));
      if (owned) {
        bg.setInteractive({ useHandCursor: true }).on('pointerup', () => {
          Save.data.activeCar = c.id; Save.save(); Sound.play('honk');
          Voice.say(`בחרת את ${c.name}!`); this.render();
        });
      }
    });
  }

  private dinos() {
    const owned = Object.keys(Save.data.dinos).length;
    Voice.say(owned ? `בגן יש ${owned} דינוזאורים שהצלת!` : 'עוד אין דינוזאורים בגן. בוא נציל ביצים בעמק הדינוזאורים!');
    Content.rewards.dinos.forEach((d, i) => {
      const { x, y } = this.cell(i, 3, 480, 300);
      const n = Save.data.dinos[d.id] ?? 0;
      const bg = this.add.image(x, y, buttonTexture(this, 420, 250, n ? '#c9f5d2' : '#e9e4ff', 0.2));
      const img = this.add.image(x, y - 20, `baby_${d.id}`).setScale(1.1);
      if (!n) img.setTint(0x222244).setAlpha(0.45);
      this.content.add([bg, img, txt(this, x, y + 92, n ? d.name : '?', 36, '#2b2457', { stroke: '#ffffff', sw: 5 })]);
      if (n > 1) this.content.add(txt(this, x + 150, y - 90, `×${n}`, 40, '#ff5a8a', { rtl: false }));
      if (n) {
        this.tweens.add({ targets: img, y: y - 34, yoyo: true, repeat: -1, duration: 600 + i * 90, ease: 'Sine.easeInOut' });
        bg.setInteractive({ useHandCursor: true }).on('pointerup', () => { Sound.play('roar'); Fx.hearts(this, x, y - 60); Voice.say(`זה ${d.name}!`); });
      }
    });
  }

  private wardrobe() {
    Voice.say('ארון התחפושות! בחר תחפושת של גיבור־על.');
    const preview = new Noam(this, 380, 920, 0.95);
    preview.setPose('wave');
    this.content.add(preview);
    Content.rewards.costumes.forEach((c, i) => {
      const { x, y } = this.cell(i, 3, 360, 300, 470);
      const cx = x - 200;
      const owned = Save.data.costumes.includes(c.id);
      const active = Save.data.activeCostume === c.id;
      const id = noamParts(this, c.id);
      const bg = this.add.image(cx, y, buttonTexture(this, 320, 250, active ? '#ffd23a' : '#e9e4ff', 0.2));
      const cape = this.add.image(cx, y - 30, `noam_cape_${id}`).setScale(0.42);
      const torso = this.add.image(cx, y - 40, `noam_torso_${id}`).setScale(0.6);
      if (!owned) { cape.setTint(0x222244).setAlpha(0.5); torso.setTint(0x222244).setAlpha(0.5); }
      this.content.add([bg, cape, torso, txt(this, cx, y + 90, owned ? c.name : '???', 32, '#2b2457', { stroke: '#ffffff', sw: 5 })]);
      if (!owned) this.lockBadge(cx, y - 40, c.stars ?? 0);
      if (active) this.content.add(this.add.image(cx + 130, y - 90, 'icon_check').setScale(0.6));
      if (owned) bg.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        Save.data.activeCostume = c.id; Save.save(); Sound.play('magic'); Voice.say(`${c.name}! איזה גיבור!`); this.render();
      });
    });
  }

  private trophies() {
    const have = Save.data.trophies.length;
    Voice.say(have ? `יש לך ${have} גביעים! כל הכבוד!` : 'כאן יופיעו הגביעים שתזכה בהם.');
    Content.rewards.trophies.forEach((t, i) => {
      const { x, y } = this.cell(i, 4, 380, 300);
      const owned = Save.data.trophies.includes(t.id);
      const bg = this.add.image(x, y, buttonTexture(this, 340, 250, owned ? '#fff0b3' : '#e9e4ff', 0.2));
      const im = this.add.image(x, y - 25, 'trophy').setScale(0.95);
      if (!owned) im.setTint(0x222244).setAlpha(0.4);
      this.content.add([bg, im, txt(this, x, y + 92, t.name, 28, '#2b2457', { stroke: '#ffffff', sw: 5, wordWrap: { width: 300 } })]);
      if (owned) this.tweens.add({ targets: im, angle: { from: -4, to: 4 }, yoyo: true, repeat: -1, duration: 900 });
    });
  }
}

export class FreeGamesScene extends Phaser.Scene {
  constructor() { super('FreeGames'); }

  create() {
    this.cameras.main.fadeIn(350, 20, 16, 60);
    skyBackdrop(this, { islets: false });
    new HUD(this, { home: () => go(this, 'Map'), homeIcon: 'map' });
    txt(this, W / 2, 230, 'משחקים חופשיים', 80, '#ffe14d');
    Voice.say('בחר משחק!');
    const all = Content.worlds.flatMap((w) => w.games.map((g) => ({ w, g })));
    const icon: Record<string, [string, number]> = { ballCount: ['ball', 1.2], kickGoal: ['goal', 0.55], laneDrive: ['car_rear_red', 0.75], parking: ['car_top_blue', 0.6], eggRescue: ['egg', 0.85], feedDino: ['fruit_apple', 1.5], hoopShot: ['bball', 1.2], basketCount: ['scoreboard', 0.4] };
    const scenes = GAME_SCENES;
    const colors: Record<string, string> = { stadium: '#3ec16a', race: '#ff9f1c', dino: '#2fb0e8', basket: '#ff6b1a' };
    all.forEach(({ w, g }, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = W / 2 + (1.5 - col) * 440, y = 500 + row * 330;
      const open = Rewards.worldUnlocked(w.id);
      const b = new Button(this, x, y, { w: 410, h: 290, color: open ? colors[w.id] ?? '#7a5cff' : '#8b8fb0', round: 0.18 }, () => {
        if (!open) { Voice.say(`צריך עוד ${Math.max(1, w.starsToUnlock - Save.data.stars)} כוכבים, או לסיים את העולם הקודם, כדי לפתוח את ${w.name}.`); return; }
        go(this, scenes[g.id], { adventure: false });
      });
      const [k, s] = icon[g.id] ?? ['star', 1];
      b.add(this.add.image(0, -40, k).setScale(s));
      b.add(txt(this, 0, 90, g.name, 40));
      if (!open) b.add(this.add.image(140, -90, 'lock').setScale(0.5));
      const st = Save.data.gameStars[g.id] ?? 0;
      if (st) { b.add(this.add.image(-150, -100, 'star_small').setScale(0.8)); b.add(txt(this, -100, -102, String(st), 36, '#fff3a0', { rtl: false })); }
    });
  }
}
