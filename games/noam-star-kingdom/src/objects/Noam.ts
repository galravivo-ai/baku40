// Animation Manager for the hero: Noam is built from separate parts (cape, legs, torso, arms, head)
// and animated procedurally: idle, walk, run, jump, wave, celebrate, kick, throw, drive, open, magic.
import Phaser from 'phaser';
import { Save } from '../core/save';
import { noamHead, noamParts } from '../art/textures';
import { Sound } from '../core/audio';
import { Fx } from '../ui/ui';

export type NoamPose = 'idle' | 'walk' | 'run' | 'jump' | 'wave' | 'celebrate' | 'kick' | 'throw' | 'drive' | 'open' | 'magic';

export class Noam extends Phaser.GameObjects.Container {
  body2: Phaser.GameObjects.Container;
  cape: Phaser.GameObjects.Image;
  legL: Phaser.GameObjects.Image; legR: Phaser.GameObjects.Image;
  armL: Phaser.GameObjects.Image; armR: Phaser.GameObjects.Image;
  torso: Phaser.GameObjects.Image; head: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  pose: NoamPose = 'idle';
  private t = 0;
  private actionT = 0;
  private jumpY = 0;
  private headKeys: { smile: string; happy: string };
  facing = 1;
  /** Raises the body (used when riding in a car). */
  lift = 0;
  get airborne() { return this.jumpY < -60; }

  constructor(scene: Phaser.Scene, x: number, y: number, scale = 0.55) {
    super(scene, x, y);
    const s = Save.data.settings;
    const costume = noamParts(scene, Save.data.activeCostume);
    this.headKeys = { smile: noamHead(scene, s.skin, s.hair, 'smile'), happy: noamHead(scene, s.skin, s.hair, 'happy') };
    this.shadow = scene.add.image(0, 0, 'shadow').setScale(0.9, 0.8);
    this.body2 = scene.add.container(0, 0);
    this.cape = scene.add.image(0, -250, `noam_cape_${costume}`).setOrigin(0.5, 0.02);
    this.legL = scene.add.image(-26, -128, `noam_leg_${costume}`).setOrigin(0.5, 0.04);
    this.legR = scene.add.image(26, -128, `noam_leg_${costume}`).setOrigin(0.5, 0.04).setFlipX(true);
    this.torso = scene.add.image(0, -186, `noam_torso_${costume}`);
    this.armL = scene.add.image(-74, -250, `noam_arm_${costume}`).setOrigin(0.5, 0.1);
    this.armR = scene.add.image(74, -250, `noam_arm_${costume}`).setOrigin(0.5, 0.1).setFlipX(true);
    this.head = scene.add.image(0, -350, this.headKeys.smile);
    this.body2.add([this.cape, this.legL, this.legR, this.torso, this.armL, this.armR, this.head]);
    this.add([this.shadow, this.body2]);
    this.setScale(scale);
    scene.add.existing(this);
    scene.events.on('update', this.tick, this);
    this.once('destroy', () => scene.events.off('update', this.tick, this));
  }

  setPose(p: NoamPose) {
    if (this.pose === p) return;
    this.pose = p;
    this.actionT = 0;
    this.head.setTexture(p === 'celebrate' || p === 'magic' ? this.headKeys.happy : this.headKeys.smile);
    const showLegs = p !== 'drive';
    this.legL.setVisible(showLegs); this.legR.setVisible(showLegs); this.shadow.setVisible(showLegs);
  }

  face(dir: number) {
    if (!dir) return;
    this.facing = dir > 0 ? 1 : -1;
    this.body2.scaleX = this.facing;
  }

  /** One-shot actions return to idle by themselves. */
  act(p: 'kick' | 'throw' | 'open' | 'magic' | 'celebrate' | 'wave', ms = 700) {
    this.setPose(p);
    if (p === 'magic') { Sound.play('magic'); Fx.sparkle(this.scene, this.x + 60 * this.facing * this.scaleX * 2, this.y - 200 * this.scaleY, 24, 0x9fe8ff); }
    this.scene.time.delayedCall(ms, () => { if (this.pose === p) this.setPose('idle'); });
  }

  jump() {
    if (this.jumpY !== 0) return;
    Sound.play('jump');
    const prev = this.pose;
    this.setPose('jump');
    const o = { v: 0 };
    this.scene.tweens.add({
      targets: o, v: 1, duration: 620, onUpdate: () => { this.jumpY = -Math.sin(o.v * Math.PI) * 180; },
      onComplete: () => { this.jumpY = 0; if (this.pose === 'jump') this.setPose(prev === 'jump' ? 'idle' : prev); },
    });
  }

  private tick(_t: number, dt: number) {
    if (!this.active) return;
    this.t += dt / 1000;
    this.actionT += dt / 1000;
    const t = this.t, a = this.actionT;
    let bob = Math.sin(t * 3) * 4, legL = 0, legR = 0, armL = 0.18, armR = -0.18, cape = Math.sin(t * 2.4) * 0.04, capeSY = 1, headR = Math.sin(t * 1.7) * 0.03;
    switch (this.pose) {
      case 'walk': {
        const w = Math.sin(t * 11);
        legL = w * 0.45; legR = -w * 0.45; armL = 0.2 - w * 0.5; armR = -0.2 - w * 0.5; bob = Math.abs(Math.cos(t * 11)) * -10; cape = 0.12 + Math.sin(t * 8) * 0.05; capeSY = 0.95;
        break;
      }
      case 'run': {
        const w = Math.sin(t * 16);
        legL = w * 0.7; legR = -w * 0.7; armL = 0.4 - w * 0.9; armR = -0.4 - w * 0.9; bob = Math.abs(Math.cos(t * 16)) * -16; cape = 0.3 + Math.sin(t * 12) * 0.08; capeSY = 0.85;
        break;
      }
      case 'jump': legL = -0.5; legR = 0.5; armL = 2.4; armR = -2.4; cape = 0.4; capeSY = 0.8; break;
      case 'wave': armR = -2.6 + Math.sin(a * 14) * 0.45; break;
      case 'celebrate': armL = 2.7 + Math.sin(a * 12) * 0.2; armR = -2.7 - Math.sin(a * 12) * 0.2; bob = -Math.abs(Math.sin(a * 7)) * 40; cape = Math.sin(a * 10) * 0.15; break;
      case 'kick': { const k = Math.min(1, a / 0.25); legR = -1.3 * Math.sin(k * Math.PI * 0.9); armL = 0.8; armR = -0.6; break; }
      case 'throw': { const k = Math.min(1, a / 0.35); armR = -2.8 + k * 2.4; armL = 0.4; break; }
      case 'open': armL = 1.3; armR = -1.3; bob = Math.sin(a * 20) * 3; break;
      case 'magic': armR = -1.6; armL = 1.6; bob = -10 + Math.sin(a * 10) * 4; break;
      case 'drive': armL = 1.2 + Math.sin(t * 6) * 0.08; armR = -1.2 + Math.sin(t * 6) * 0.08; break;
    }
    this.body2.y = bob + this.jumpY + this.lift;
    this.legL.rotation = legL; this.legR.rotation = legR;
    this.armL.rotation = armL; this.armR.rotation = armR;
    this.cape.rotation = cape; this.cape.scaleY = capeSY;
    this.head.rotation = headR;
    this.torso.scaleY = 1 + Math.sin(t * 3) * 0.012;
    this.shadow.setScale(0.9 * (1 + this.jumpY / 600), 0.8 * (1 + this.jumpY / 600));
  }
}
