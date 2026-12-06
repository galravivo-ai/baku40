// Shared UI: text, big illustrated buttons, HUD with counters and the narration bubble, effects.
import Phaser from 'phaser';
import { Sound } from '../core/audio';
import { FONT } from '../core/fonts';
import { Save } from '../core/save';
import { Voice, bus } from '../core/voice';
import { make } from '../art/textures';
import { INK, fs, gloss, lin, rr, shade } from '../art/draw';

export const W = 1920, H = 1080;

export function txt(scene: Phaser.Scene, x: number, y: number, s: string, size = 48, color = '#ffffff', o: Partial<Phaser.Types.GameObjects.Text.TextStyle> & { stroke?: string; sw?: number; weight?: number } = {}) {
  const t = scene.add.text(x, y, s, {
    fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: String(o.weight ?? 800),
    stroke: o.stroke ?? INK, strokeThickness: o.sw ?? Math.round(size / 7), align: 'center', rtl: /[֐-׿]/.test(s),
    padding: { x: 6, y: 8 }, ...o,
  });
  t.setOrigin(0.5);
  return t;
}

export function buttonTexture(scene: Phaser.Scene, w: number, h: number, color: string, round = 0.5) {
  const key = `btn_${w}_${h}_${color}_${round}`;
  return make(scene, key, w + 12, h + 20, (c) => {
    const r = Math.min(h, w) * round;
    rr(c, 6, 14, w, h, r); c.fillStyle = 'rgba(25,15,70,0.35)'; c.fill();
    rr(c, 6, 10, w, h, r); fs(c, shade(color, -0.35), 6);
    rr(c, 6, 4, w, h - 6, r); fs(c, lin(c, 0, 4, 0, h, [[0, shade(color, 0.35)], [0.5, color], [1, shade(color, -0.12)]]), 6);
    c.save(); c.globalAlpha = 0.35; rr(c, 6 + w * 0.08, 10, w * 0.84, h * 0.32, r * 0.7); c.fillStyle = '#fff'; c.fill(); c.restore();
    gloss(c, 6 + w * 0.16, 4 + h * 0.24, Math.min(16, w * 0.06), 6, 0.6, -0.3);
  });
}

export interface ButtonOpts { w?: number; h?: number; color?: string; icon?: string; label?: string; size?: number; iconScale?: number; round?: number; sound?: boolean }

export class Button extends Phaser.GameObjects.Container {
  bg: Phaser.GameObjects.Image;
  label?: Phaser.GameObjects.Text;
  icon?: Phaser.GameObjects.Image;
  private baseScale = 1;
  enabled = true;

  constructor(scene: Phaser.Scene, x: number, y: number, o: ButtonOpts, onClick: () => void) {
    super(scene, x, y);
    const w = o.w ?? 140, h = o.h ?? 140;
    this.bg = scene.add.image(0, 0, buttonTexture(scene, w, h, o.color ?? '#3ec16a', o.round ?? 0.5));
    this.add(this.bg);
    if (o.icon) {
      this.icon = scene.add.image(o.label ? w / 2 - h * 0.46 : 0, -4, `icon_${o.icon}`).setScale(o.iconScale ?? (h * (o.label ? 0.56 : 0.62)) / 110);
      this.add(this.icon);
    }
    if (o.label) {
      const avail = o.icon ? w - h * 0.92 - 20 : w - 36;
      const lx = o.icon ? (-w / 2 + 10 + (w / 2 - h * 0.92)) / 2 : 0;
      this.label = txt(scene, lx, -4, o.label, o.size ?? 44);
      if (this.label.width > avail) this.label.setScale(avail / this.label.width);
      this.add(this.label);
    }
    this.setSize(w, h);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerover', () => { if (!this.enabled) return; scene.tweens.add({ targets: this, scale: this.baseScale * 1.07, duration: 120 }); });
    this.on('pointerout', () => scene.tweens.add({ targets: this, scale: this.baseScale, duration: 120 }));
    this.on('pointerdown', () => { if (!this.enabled) return; this.setScale(this.baseScale * 0.94); });
    this.on('pointerup', () => {
      if (!this.enabled) return;
      this.setScale(this.baseScale * 1.07);
      Sound.unlock();
      if (o.sound !== false) Sound.play('click');
      onClick();
    });
    scene.add.existing(this);
  }

  setBase(s: number) { this.baseScale = s; this.setScale(s); return this; }
  pulse() { this.scene.tweens.add({ targets: this, scale: this.baseScale * 1.1, yoyo: true, repeat: -1, duration: 650, ease: 'Sine.easeInOut' }); return this; }
}

// ---------------------------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------------------------
export const Fx = {
  confetti(scene: Phaser.Scene, x: number, y: number, n = 60) {
    const cols = [0xff5a5f, 0xffd23f, 0x3ec1ff, 0x7cff8a, 0xff8ad8, 0xffffff, 0xff9f1c];
    const em = scene.add.particles(x, y, 'confetti', {
      speed: { min: 350, max: 900 }, angle: { min: 200, max: 340 }, gravityY: 900, lifespan: 2200, rotate: { start: 0, end: 720 },
      scaleX: { min: 0.6, max: 1.4 }, scaleY: { min: 0.6, max: 1.2 }, tint: cols, emitting: false,
    });
    em.setDepth(5000); em.explode(n); scene.time.delayedCall(2600, () => em.destroy());
  },
  sparkle(scene: Phaser.Scene, x: number, y: number, n = 16, tint = 0xfff3a0) {
    const em = scene.add.particles(x, y, 'spark', {
      speed: { min: 80, max: 340 }, lifespan: 700, scale: { start: 0.9, end: 0 }, tint, blendMode: 'ADD', emitting: false,
    });
    em.setDepth(5000); em.explode(n); scene.time.delayedCall(900, () => em.destroy());
  },
  puff(scene: Phaser.Scene, x: number, y: number, n = 8) {
    const em = scene.add.particles(x, y, 'puff', { speed: { min: 40, max: 160 }, lifespan: 600, scale: { start: 0.6, end: 1.2 }, alpha: { start: 0.9, end: 0 }, emitting: false });
    em.setDepth(4000); em.explode(n); scene.time.delayedCall(800, () => em.destroy());
  },
  hearts(scene: Phaser.Scene, x: number, y: number, n = 6) {
    for (let i = 0; i < n; i++) {
      const h = scene.add.image(x + Phaser.Math.Between(-60, 60), y, 'heart').setScale(0.5).setDepth(4500);
      scene.tweens.add({ targets: h, y: y - 160 - Math.random() * 80, x: h.x + Phaser.Math.Between(-40, 40), alpha: 0, scale: 0.9, duration: 1200 + i * 100, ease: 'Sine.easeOut', onComplete: () => h.destroy() });
    }
  },
  /** A star flies from the play area to the star counter. */
  flyStar(scene: Phaser.Scene, x: number, y: number, onArrive?: () => void) {
    const s = scene.add.image(x, y, 'star').setScale(0.2).setDepth(6000);
    const tx = W - 330 + scene.cameras.main.scrollX, ty = 70 + scene.cameras.main.scrollY;
    Sound.play('star');
    scene.tweens.add({ targets: s, scale: 1.1, duration: 260, ease: 'Back.easeOut' });
    scene.tweens.add({
      targets: s, x: tx, y: ty, scale: 0.5, angle: 360, delay: 380, duration: 700, ease: 'Cubic.easeIn',
      onComplete: () => { s.destroy(); onArrive?.(); },
    });
  },
  floatText(scene: Phaser.Scene, x: number, y: number, s: string, color = '#ffe14d') {
    const t = txt(scene, x, y, s, 72, color).setDepth(5500).setScale(0.3);
    scene.tweens.add({ targets: t, scale: 1, duration: 300, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: t, y: y - 120, alpha: 0, delay: 700, duration: 600, onComplete: () => t.destroy() });
  },
};

// ---------------------------------------------------------------------------------------------
// HUD: home, stars, gems, repeat-instruction button and the narration bubble.
// ---------------------------------------------------------------------------------------------
export class HUD {
  scene: Phaser.Scene;
  starText: Phaser.GameObjects.Text;
  gemText: Phaser.GameObjects.Text;
  bubble: Phaser.GameObjects.Container;
  bubbleText: Phaser.GameObjects.Text;
  bubbleNote: Phaser.GameObjects.Text;
  bubbleBg!: Phaser.GameObjects.Image;
  bubbleBottom = false;
  starIcon: Phaser.GameObjects.Image;
  private onSub = (text: string, parentReads: boolean) => this.showBubble(text, parentReads);
  shownStars = Save.data.stars;

  constructor(scene: Phaser.Scene, opts: { home?: () => void; homeIcon?: string; speaker?: boolean; bubbleBottom?: boolean } = {}) {
    this.scene = scene;
    const depth = 8000;
    const fix = <T extends Phaser.GameObjects.GameObject & { setScrollFactor: (n: number) => T; setDepth: (n: number) => T }>(o: T) => o.setScrollFactor(0).setDepth(depth);

    if (opts.home) fix(new Button(scene, W - 90, 80, { w: 120, h: 120, color: '#ff9f1c', icon: opts.homeIcon ?? 'home' }, opts.home));
    const pill = (x: number, icon: string) => {
      const g = scene.add.image(x, 80, buttonTexture(scene, 230, 92, '#3a2f86', 0.5)).setAlpha(0.92);
      fix(g);
      const ic = fix(scene.add.image(x + 78, 76, icon).setScale(icon === 'star' ? 0.62 : 0.66));
      const t = fix(txt(scene, x - 24, 74, '0', 52, '#ffffff', { rtl: false }));
      return { ic, t };
    };
    const s = pill(W - 330, 'star');
    this.starIcon = s.ic; this.starText = s.t;
    const g = pill(W - 590, 'gem');
    this.gemText = g.t;
    this.refresh();

    if (opts.speaker !== false) {
      fix(new Button(scene, 90, 80, { w: 120, h: 120, color: '#7a5cff', icon: 'speaker' }, () => Voice.repeat()));
    }

    // narration bubble (in the top bar, between the left and right buttons; or above the bottom bar)
    this.bubbleBottom = !!opts.bubbleBottom;
    this.bubble = scene.add.container(this.bubbleBottom ? W / 2 : 752, 80).setScrollFactor(0).setDepth(depth - 1).setAlpha(0);
    this.bubbleBg = scene.add.image(0, 0, 'bubble').setScale(0.805, 0.8);
    this.bubbleText = txt(scene, 0, 0, '', 40, '#2b2457', { stroke: '#ffffff', sw: 0, weight: 700, wordWrap: { width: 800, useAdvancedWrap: true } });
    this.bubbleNote = txt(scene, 0, 0, 'הורה, הקריאו לנועם:', 26, '#7a5cff', { sw: 0, weight: 700 }).setVisible(false);
    this.bubble.add([this.bubbleBg, this.bubbleText, this.bubbleNote]);
    this.bubble.setSize(885, 120).setInteractive({ useHandCursor: true }).on('pointerup', () => Voice.repeat());
    bus.on('subtitle', this.onSub);
    scene.events.once('shutdown', () => bus.off('subtitle', this.onSub));
  }

  refresh() {
    this.starText.setText(String(this.shownStars));
    this.gemText.setText(String(Save.data.gems));
  }

  bumpStar() {
    this.shownStars = Math.min(Save.data.stars, this.shownStars + 1);
    this.refresh();
    this.scene.tweens.add({ targets: this.starIcon, scale: 0.95, yoyo: true, duration: 140 });
  }

  syncStars() { this.shownStars = Save.data.stars; this.refresh(); }

  showBubble(text: string, parentReads: boolean) {
    this.bubbleText.setText(text);
    this.bubbleNote.setVisible(parentReads);
    const noteH = parentReads ? 30 : 0;
    const h = Math.max(96, this.bubbleText.height + noteH + 18);
    this.bubbleBg.setScale(0.805, h / 140);
    this.bubbleNote.setY(-h / 2 + 24);
    this.bubbleText.setY(noteH / 2);
    this.bubble.setY(this.bubbleBottom ? H - 250 - h / 2 : 18 + h / 2);
    this.bubble.setSize(885, h);
    this.scene.tweens.killTweensOf(this.bubble);
    this.bubble.setAlpha(1).setScale(0.9);
    this.scene.tweens.add({ targets: this.bubble, scale: 1, duration: 220, ease: 'Back.easeOut' });
    // Parent-read sentences stay up longer.
    this.scene.tweens.add({ targets: this.bubble, alpha: 0, delay: parentReads ? 9000 : 5200, duration: 500 });
  }
}

/** Fade-out transition, then start another scene. */
export function go(scene: Phaser.Scene, key: string, data?: object) {
  Voice.stop();
  Sound.engine(false);
  scene.input.enabled = false;
  scene.cameras.main.fadeOut(350, 20, 16, 60);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}
