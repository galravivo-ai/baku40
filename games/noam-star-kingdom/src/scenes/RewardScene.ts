// Reward screen: open the treasure chest, collect the stars, and reveal anything newly unlocked.
import Phaser from 'phaser';
import { Button, Fx, W, H, txt } from '../ui/ui';
import { Sound } from '../core/audio';
import { Voice } from '../core/voice';
import type { Unlock } from '../core/rewards';
import { BaseGame } from './games/BaseGame';
import { Noam } from '../objects/Noam';
import { Save } from '../core/save';

interface RewardData { from: string; stars: number; unlocks: Unlock[]; adventure: boolean; world: string; gameId: string }

export class RewardScene extends Phaser.Scene {
  constructor() { super('Reward'); }

  create(d: RewardData) {
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x140c3c, 0).setInteractive();
    this.tweens.add({ targets: dim, fillAlpha: 0.65, duration: 300 });
    const rays = this.add.graphics().setPosition(W / 2, 520).setAlpha(0);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      rays.fillStyle(i % 2 ? 0xfff0a0 : 0xffd23a, 0.35).fillTriangle(0, 0, Math.cos(a) * 1200, Math.sin(a) * 1200, Math.cos(a + 0.2) * 1200, Math.sin(a + 0.2) * 1200);
    }
    this.tweens.add({ targets: rays, angle: 360, duration: 30000, repeat: -1 });
    const title = txt(this, W / 2, 150, 'כל הכבוד, נועם!', 96, '#ffe14d').setScale(0);
    this.tweens.add({ targets: title, scale: 1, duration: 500, ease: 'Back.easeOut' });
    Voice.say('כל הכבוד, נועם! לחץ על תיבת האוצר!');

    const chest = this.add.container(W / 2, 600);
    const base = this.add.image(0, 40, 'chest_base');
    const lid = this.add.image(0, -30, 'chest_lid').setOrigin(0.5, 1);
    chest.add([base, lid]).setScale(0);
    this.tweens.add({ targets: chest, scale: 1.3, duration: 500, delay: 200, ease: 'Back.easeOut' });
    this.tweens.add({ targets: chest, angle: { from: -3, to: 3 }, yoyo: true, repeat: -1, duration: 300, delay: 800 });
    const noam = new Noam(this, W / 2 - 420, 900, 0.6);
    noam.setPose('wave');
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      this.tweens.killTweensOf(chest);
      chest.angle = 0;
      noam.act('open', 900);
      Sound.play('chest');
      this.tweens.add({ targets: lid, scaleY: -0.7, y: -40, duration: 350, ease: 'Back.easeOut' });
      this.tweens.add({ targets: rays, alpha: 1, duration: 500 });
      Fx.confetti(this, W / 2, 520, 120);
      for (let i = 0; i < d.stars; i++) {
        const s = this.add.image(W / 2, 560, 'star').setScale(0.2);
        const tx = W / 2 + (i - (d.stars - 1) / 2) * 150;
        this.tweens.add({ targets: s, x: tx, y: 330, scale: 0.9, angle: 360, delay: 200 + i * 180, duration: 600, ease: 'Back.easeOut', onStart: () => Sound.play('star') });
      }
      const g = this.add.image(W / 2 + 330, 640, 'gem').setScale(0);
      this.tweens.add({ targets: g, scale: 1, delay: 400 + d.stars * 180, duration: 400, ease: 'Back.easeOut' });
      const gt = txt(this, W / 2 + 330, 730, '+1', 48, '#9fe8ff').setAlpha(0);
      this.tweens.add({ targets: gt, alpha: 1, delay: 500 + d.stars * 180, duration: 300 });
      this.time.delayedCall(500 + d.stars * 180, () => { noam.act('celebrate', 2000); Voice.say(`זכית ב-${d.stars} כוכבים!`); });
      this.time.delayedCall(1700 + d.stars * 180, () => this.showUnlocks(d, 0));
    };
    chest.setSize(260, 260).setInteractive({ useHandCursor: true }).on('pointerup', open);
    this.time.delayedCall(3500, open);
    this.input.keyboard?.once('keydown-SPACE', open);
  }

  private showUnlocks(d: RewardData, i: number) {
    const list = d.unlocks.filter((u, k, a) => a.findIndex((x) => x.kind === u.kind && x.item.id === u.item.id) === k);
    if (i >= list.length) { this.continueButton(d); return; }
    const u = list[i];
    const card = this.add.container(W / 2, 560).setScale(0).setDepth(100);
    const bg = this.add.image(0, 0, 'panel').setScale(1.5, 1.35);
    card.add(bg);
    const head: Record<Unlock['kind'], string> = { car: 'מכונית חדשה!', costume: 'תחפושת חדשה!', dino: 'דינוזאור חדש באוסף!', trophy: 'גביע חדש!', world: 'עולם חדש נפתח!' };
    card.add(txt(this, 0, -210, head[u.kind], 58, '#ff5a8a', { stroke: '#ffffff', sw: 8 }));
    let say = '';
    if (u.kind === 'car') { card.add(this.add.image(0, 10, `car_side_${u.item.id}`).setScale(1.1)); say = `כל הכבוד! זכית במכונית חדשה: ${u.item.name}!`; }
    if (u.kind === 'dino') { card.add(this.add.image(0, 10, `baby_${u.item.id}`).setScale(1.5)); say = `מצאת דינוזאור חדש: ${u.item.name}!`; }
    if (u.kind === 'trophy') { card.add(this.add.image(0, 10, 'trophy').setScale(1.4)); say = `קיבלת גביע: ${u.item.name}!`; }
    if (u.kind === 'world') { card.add(this.add.image(0, 20, `island_${u.item.id}`).setScale(0.55)); say = `נפתח עולם חדש: ${u.item.name}!`; }
    if (u.kind === 'costume') {
      const prev = Save.data.activeCostume;
      Save.data.activeCostume = u.item.id;
      const n = new Noam(this, 0, 150, 0.6);
      Save.data.activeCostume = prev;
      card.add(n);
      n.setPose('celebrate');
      say = `תחפושת חדשה: ${u.item.name}! אפשר ללבוש אותה באוסף שלי.`;
    }
    card.add(txt(this, 0, 220, u.item.name, 52, '#2b2457', { stroke: '#ffffff', sw: 6 }));
    Sound.play('unlock');
    Voice.say(say);
    this.tweens.add({ targets: card, scale: 1, duration: 500, ease: 'Back.easeOut' });
    Fx.confetti(this, W / 2, 400, 60);
    const next = new Button(this, W / 2, 960, { w: 360, h: 120, color: '#3ec16a', icon: 'check', label: 'יופי!', size: 46 }, () => {
      next.destroy();
      this.tweens.add({ targets: card, scale: 0, duration: 250, onComplete: () => { card.destroy(); this.showUnlocks(d, i + 1); } });
    }).setDepth(200);
  }

  private continueButton(d: RewardData) {
    const b = new Button(this, W / 2, 960, { w: 420, h: 130, color: '#3ec16a', icon: 'play', label: 'ממשיכים!', size: 50 }, () => {
      const src = this.scene.get(d.from);
      this.scene.stop();
      src.scene.resume();
      BaseGame.afterReward(src, { adventure: d.adventure, world: d.world, from: d.gameId, unlocks: d.unlocks });
    });
    b.setScale(0);
    this.tweens.add({ targets: b, scale: 1, duration: 400, ease: 'Back.easeOut', onComplete: () => b.pulse() });
    this.input.keyboard?.once('keydown-ENTER', () => b.emit('pointerup'));
  }
}
