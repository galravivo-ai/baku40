// World Map: the kingdom of floating islands connected by magic paths.
import Phaser from 'phaser';
import { skyBackdrop } from './backdrop';
import { Button, Fx, HUD, W, H, buttonTexture, go, txt } from '../ui/ui';
import { Noam } from '../objects/Noam';
import { Content, type WorldDef } from '../core/content';
import { Save } from '../core/save';
import { Rewards } from '../core/rewards';
import { Adventure } from '../core/adventure';
import { Voice } from '../core/voice';
import { Sound } from '../core/audio';
import { noamHead } from '../art/textures';
import { openParentArea } from '../parent/ParentPanel';

const POS: Record<string, [number, number, number]> = {
  stadium: [1590, 500, 0.56], race: [1220, 370, 0.5], dino: [860, 520, 0.54], basket: [500, 360, 0.44],
  forest: [250, 630, 0.44], city: [600, 750, 0.44], castle: [1330, 745, 0.48],
};

export class MapScene extends Phaser.Scene {
  noam!: Noam;
  islands: Record<string, Phaser.GameObjects.Container> = {};
  busy = false;
  hud!: HUD;

  constructor() { super('Map'); }

  create(data: { fromAdventure?: boolean; unlocked?: string } = {}) {
    this.busy = false;
    this.islands = {};
    this.cameras.main.fadeIn(400, 20, 16, 60);
    Sound.musicTheme = 'map';
    Adventure.ensureToday();
    skyBackdrop(this);
    this.paths();
    Content.worlds.forEach((w) => this.island(w));

    // top bar
    this.hud = new HUD(this, { speaker: false, bubbleBottom: true });
    this.add.image(W / 2, 92, 'logo').setScale(0.42).setDepth(8000);
    const avatarBg = this.add.image(W - 90, 82, buttonTexture(this, 132, 132, '#ffd23a', 0.5)).setDepth(8000);
    void avatarBg;
    this.add.image(W - 90, 76, noamHead(this, Save.data.settings.skin, Save.data.settings.hair, 'smile')).setScale(0.44).setDepth(8001);
    new Button(this, 90, 80, { w: 120, h: 120, color: '#7a5cff', icon: Save.data.settings.music ? 'music' : 'nomusic' }, () => {
      Sound.unlock();
      Sound.setMusic(!Save.data.settings.music);
      this.scene.restart();
    }).setDepth(8000);
    new Button(this, 230, 80, { w: 120, h: 120, color: '#7a5cff', icon: 'speaker' }, () => Voice.repeat()).setDepth(8000);

    // Noam on the last visited island
    const here = POS[Save.data.lastWorld] ?? POS.stadium;
    this.noam = new Noam(this, here[0], here[1] - 30, 0.3);
    this.noam.setDepth(500);

    this.bottomBar();

    if (data.fromAdventure) {
      this.noam.act('celebrate', 1500);
      const step = Adventure.current();
      this.time.delayedCall(500, () => Voice.say(step ? 'כל הכבוד, נועם! ממשיכים לשלב הבא בהרפתקה!' : 'וואו! סיימת את ההרפתקה! איזה גיבור אתה! רוצה הרפתקה חדשה? לחץ על הכפתור הכחול.'));
      if (!step) Fx.confetti(this, W / 2, 300, 120);
      // Keep the adventure flowing: fly on to the next step by itself (the green button does the same sooner).
      else this.time.delayedCall(3200, () => this.continueAdventure());
    } else if (data.unlocked || this.newlyOpenWorld()) {
      const id = data.unlocked ?? this.newlyOpenWorld()!;
      const key = `world:${id}`;
      if (!Save.data.seenUnlocks.includes(key)) { Save.data.seenUnlocks.push(key); Save.save(); }
      this.time.delayedCall(400, () => this.celebrateUnlock(id));
    } else {
      this.time.delayedCall(400, () => Voice.say(Adventure.current() ? 'נועם, לאן נטוס היום? לחץ על אי, או על הכפתור הירוק כדי להמשיך בהרפתקה.' : 'אפשר לשחק בכל אי פתוח. לחץ על אי!'));
    }
  }

  private paths() {
    const ids = Content.worlds.map((w) => w.id);
    const g = this.add.graphics().setDepth(-5);
    for (let i = 0; i < ids.length - 1; i++) {
      const a = POS[ids[i]], b = POS[ids[i + 1]];
      if (!a || !b) continue;
      const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(a[0], a[1] - 40), new Phaser.Math.Vector2((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 120), new Phaser.Math.Vector2(b[0], b[1] - 40));
      const open = Rewards.worldUnlocked(ids[i + 1]);
      const pts = curve.getSpacedPoints(22);
      g.lineStyle(14, open ? 0xffe27a : 0xffffff, open ? 0.35 : 0.18);
      curve.draw(g, 40);
      pts.forEach((p, k) => {
        const d = this.add.image(p.x, p.y, open ? 'spark' : 'puff').setScale(open ? 0.5 : 0.18).setDepth(-4).setAlpha(open ? 0.9 : 0.5);
        if (open) this.tweens.add({ targets: d, alpha: 0.25, scale: 0.3, duration: 700, yoyo: true, repeat: -1, delay: k * 70 });
      });
    }
  }

  private worldStars(w: WorldDef) { return w.games.reduce((a, g) => a + (Save.data.gameStars[g.id] ?? 0), 0); }

  private island(w: WorldDef) {
    const [x, y, s] = POS[w.id] ?? [960, 540, 0.5];
    const unlocked = Rewards.worldUnlocked(w.id);
    const c = this.add.container(x, y).setDepth(y);
    const glow = this.add.image(0, -40, 'glow').setScale(2.2).setAlpha(0);
    const img = this.add.image(0, 0, `island_${w.id}`).setScale(s);
    if (!unlocked) img.setTint(w.ready ? 0xc8c8e0 : 0xa8acc8);
    c.add([glow, img]);
    // name ribbon
    const ribbon = this.add.image(0, 150 * s / 0.5 * 0.55 + 40, buttonTexture(this, 330, 70, unlocked ? '#ff9f1c' : '#8b8fb0', 0.5)).setScale(0.92);
    const name = txt(this, 0, ribbon.y - 4, w.name, 32);
    c.add([ribbon, name]);
    if (unlocked) {
      const st = this.worldStars(w);
      if (st > 0) {
        const si = this.add.image(-40, ribbon.y + 52, 'star_small').setScale(0.8);
        const stt = txt(this, 6, ribbon.y + 50, String(st), 34, '#fff3a0', { rtl: false });
        c.add([si, stt]);
      }
    } else if (w.ready) {
      const lk = this.add.image(0, -70, 'lock').setScale(0.7);
      const si = this.add.image(36, 4, 'star_small').setScale(0.9);
      const need = txt(this, -20, 2, String(w.starsToUnlock), 44, '#fff3a0', { rtl: false });
      c.add([lk, si, need]);
    } else {
      const lk = this.add.image(0, -60, 'lock').setScale(0.55).setAlpha(0.9);
      const soon = txt(this, 0, 10, 'בקרוב!', 40, '#ffffff');
      c.add([lk, soon]);
    }
    this.tweens.add({ targets: c, y: y - 12, duration: 2000 + (x % 700), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    img.setInteractive({ useHandCursor: true, pixelPerfect: true, alphaTolerance: 40 });
    img.on('pointerover', () => { this.tweens.add({ targets: glow, alpha: unlocked ? 0.85 : 0.3, duration: 200 }); this.tweens.add({ targets: img, scale: s * 1.06, duration: 200, ease: 'Back.easeOut' }); Sound.play('pop'); });
    img.on('pointerout', () => { this.tweens.add({ targets: glow, alpha: 0, duration: 200 }); this.tweens.add({ targets: img, scale: s, duration: 200 }); });
    img.on('pointerup', () => this.pickWorld(w));
    this.islands[w.id] = c;
  }

  /** A world that opened (e.g. by finishing the one before it) but was never celebrated. */
  private newlyOpenWorld(): string | undefined {
    return Content.worlds.find((w) => w.starsToUnlock > 0 && Rewards.worldUnlocked(w.id) && !Save.data.seenUnlocks.includes(`world:${w.id}`))?.id;
  }

  private pickWorld(w: WorldDef) {
    if (this.busy) return;
    Sound.unlock();
    if (!w.ready) { Voice.say(`${w.name} עוד בבנייה. בקרוב נוכל לבקר שם!`); this.shake(w.id); return; }
    if (!Rewards.worldUnlocked(w.id)) {
      const need = w.starsToUnlock - Save.data.stars;
      Voice.say(`כדי לפתוח את ${w.name} צריך לאסוף עוד ${need} כוכבים, או לסיים את כל המשחקים בעולם הקודם. בוא נשחק!`);
      this.shake(w.id); return;
    }
    this.flyTo(w.id, () => go(this, 'WorldHub', { world: w.id }));
  }

  private shake(id: string) {
    const c = this.islands[id];
    Sound.play('wrong');
    this.tweens.add({ targets: c, x: c.x + 10, yoyo: true, repeat: 3, duration: 60 });
  }

  /** Fly to the world of the current adventure step and start it. */
  continueAdventure() {
    if (this.busy) return;
    const s = Adventure.current();
    if (!s) return;
    const { key, data } = Adventure.launch(s);
    const worldId = s.explore ?? Content.worlds.find((w) => w.games.some((g) => g.id === s.game))?.id ?? 'stadium';
    this.flyTo(worldId, () => go(this, key, data));
  }

  flyTo(id: string, then: () => void) {
    this.busy = true;
    const [x, y] = POS[id];
    Save.data.lastWorld = id; Save.save();
    if (Math.abs(this.noam.x - x) < 5) { then(); return; }
    this.noam.face(x < this.noam.x ? -1 : 1);
    this.noam.setPose('jump');
    Sound.play('whoosh');
    const sx = this.noam.x, sy = this.noam.y;
    const o = { t: 0 };
    const trail = this.add.particles(0, 0, 'spark', { follow: this.noam, followOffset: { x: 0, y: -40 }, lifespan: 500, scale: { start: 0.6, end: 0 }, frequency: 30, blendMode: 'ADD' }).setDepth(499);
    this.tweens.add({
      targets: o, t: 1, duration: 1100, ease: 'Sine.easeInOut',
      onUpdate: () => { this.noam.x = sx + (x - sx) * o.t; this.noam.y = sy + (y - 30 - sy) * o.t - Math.sin(o.t * Math.PI) * 160; },
      onComplete: () => { trail.destroy(); this.noam.setPose('idle'); Fx.sparkle(this, x, y - 40); then(); },
    });
  }

  private bottomBar() {
    const y = H - 92;
    const step = Adventure.current();
    const steps = Adventure.steps();
    const cont = new Button(this, W / 2, y, { w: 520, h: 140, color: step ? '#3ec16a' : '#2fb0e8', icon: step ? 'play' : 'star', label: step ? 'המשך בהרפתקה' : 'הרפתקה חדשה!', size: 48 }, () => {
      if (this.busy) return;
      if (!Adventure.current()) {
        // Today's adventure is done: start the next one right away.
        Adventure.startNext();
        Sound.play('success');
        Fx.confetti(this, W / 2, y - 80, 50);
        Voice.say(`הרפתקה חדשה: ${Adventure.day().title}! יוצאים לדרך!`);
        this.busy = true;
        this.time.delayedCall(1800, () => { this.busy = false; this.continueAdventure(); });
        return;
      }
      this.continueAdventure();
    });
    cont.setDepth(9000);
    if (step) cont.pulse();
    // progress dots for today's adventure
    const done = Save.data.adventure.done ? steps.length : Save.data.adventure.step;
    const dw = 46;
    steps.forEach((s, i) => {
      const dx = W / 2 + ((steps.length - 1) / 2 - i) * dw; // RTL: first step on the right
      const im = this.add.image(dx, y - 100, i < done ? 'star_small' : 'spark').setScale(i < done ? 0.62 : 0.7).setDepth(9000);
      if (i >= done) im.setTint(s.explore ? 0x9fe8ff : 0xffffff).setAlpha(0.8);
      if (i === done) this.tweens.add({ targets: im, scale: 1, yoyo: true, repeat: -1, duration: 500 });
    });
    const side = (x: number, icon: string, label: string, color: string, fn: () => void) =>
      new Button(this, x, y, { w: 290, h: 112, color, icon, label, size: 34 }, fn).setDepth(9000);
    side(W / 2 + 470, 'trophy', 'ההישגים שלי', '#ff9f1c', () => go(this, 'Collection', { tab: 'trophies' }));
    side(W / 2 + 770, 'chest', 'האוסף שלי', '#ff5a8a', () => go(this, 'Collection', { tab: 'garage' }));
    side(W / 2 - 470, 'gamepad', 'משחקים חופשיים', '#2f9bff', () => go(this, 'FreeGames'));
    // Parent area: press and hold, so a child doesn't open it by accident.
    const pb = side(W / 2 - 770, 'parents', 'אזור ההורים', '#8b8fb0', () => {});
    let holdT: Phaser.Time.TimerEvent | null = null;
    const ring = this.add.graphics().setDepth(9001);
    pb.on('pointerdown', () => {
      const start = this.time.now;
      Voice.say('הורים: החזיקו את הכפתור לחוץ שתי שניות.', { quiet: false });
      holdT = this.time.addEvent({
        delay: 30, loop: true, callback: () => {
          const p = Math.min(1, (this.time.now - start) / 2000);
          ring.clear().lineStyle(10, 0xffd23a).beginPath().arc(pb.x, pb.y, 76, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2).strokePath();
          if (p >= 1) { holdT?.remove(); ring.clear(); Voice.stop(); this.busy = true; openParentArea(() => this.scene.restart()); }
        },
      });
    });
    const cancel = () => { holdT?.remove(); holdT = null; ring.clear(); };
    pb.on('pointerup', cancel); pb.on('pointerout', cancel);
  }

  private celebrateUnlock(id: string) {
    const c = this.islands[id];
    if (!c) return;
    Sound.play('unlock');
    Fx.confetti(this, c.x, c.y - 100, 80);
    this.tweens.add({ targets: c, scale: 1.15, yoyo: true, duration: 400, repeat: 1 });
    const w = Content.worlds.find((x) => x.id === id);
    Voice.say(`וואו! נפתח עולם חדש: ${w?.name}!`);
  }

  update() { /* the HUD star count follows saved stars */ }
}
