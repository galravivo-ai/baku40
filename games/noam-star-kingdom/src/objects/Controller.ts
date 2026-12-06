// Character Controller: arrows / WASD, click-or-tap to walk to a spot, and big on-screen arrow
// buttons. Movement is slow and forgiving; there is no way to fall or lose.
import Phaser from 'phaser';
import { Button, W, H } from '../ui/ui';
import { Sound } from '../core/audio';
import type { Noam } from './Noam';

export interface Bounds { minX: number; maxX: number; minY: number; maxY: number }

export class Controller {
  scene: Phaser.Scene;
  noam: Noam;
  bounds: Bounds;
  speed = 430;
  target: Phaser.Math.Vector2 | null = null;
  keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  held = { left: false, right: false, up: false, down: false };
  enabled = true;
  /** 2.5D: scale Noam slightly by depth (y). */
  depthScale: [number, number] | null = null;
  private stepT = 0;
  onJump?: () => void;
  onAction?: () => void;

  constructor(scene: Phaser.Scene, noam: Noam, bounds: Bounds, opts: { pad?: 'full' | 'horizontal' | 'none'; tapToMove?: boolean; jump?: boolean; action?: string } = {}) {
    this.scene = scene; this.noam = noam; this.bounds = bounds;
    const kb = scene.input.keyboard!;
    this.keys = kb.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE,ENTER') as Record<string, Phaser.Input.Keyboard.Key>;
    if (opts.jump) kb.on('keydown-SPACE', () => this.enabled && (this.onJump ? this.onJump() : noam.jump()));
    kb.on('keydown-ENTER', () => this.enabled && this.onAction?.());
    if (opts.tapToMove !== false) {
      scene.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        if (!this.enabled || over.length) return;
        const wp = scene.cameras.main.getWorldPoint(p.x, p.y);
        this.target = new Phaser.Math.Vector2(Phaser.Math.Clamp(wp.x, bounds.minX, bounds.maxX), Phaser.Math.Clamp(wp.y, bounds.minY, bounds.maxY));
      });
    }
    const pad = opts.pad ?? 'full';
    if (pad !== 'none') {
      const mk = (x: number, y: number, icon: string, dir: keyof Controller['held']) => {
        const b = new Button(scene, x, y, { w: 120, h: 120, color: '#2f9bff', icon, sound: false }, () => {}).setScrollFactor(0).setDepth(7000).setAlpha(0.88);
        b.on('pointerdown', () => { this.held[dir] = true; this.target = null; });
        b.on('pointerup', () => (this.held[dir] = false));
        b.on('pointerout', () => (this.held[dir] = false));
      };
      // RTL layout: the pad sits on the left, actions on the right.
      if (pad === 'full') { mk(110, H - 120, 'left', 'left'); mk(370, H - 120, 'right', 'right'); mk(240, H - 250, 'up', 'up'); mk(240, H - 110, 'down', 'down'); }
      else { mk(110, H - 120, 'left', 'left'); mk(260, H - 120, 'right', 'right'); }
      if (opts.jump) {
        new Button(scene, W - 120, H - 120, { w: 150, h: 150, color: '#ff5a8a', icon: 'jump' }, () => (this.onJump ? this.onJump() : noam.jump())).setScrollFactor(0).setDepth(7000);
      }
    }
  }

  update(dt: number): boolean {
    const n = this.noam;
    if (!this.enabled) { if (n.pose === 'walk' || n.pose === 'run') n.setPose('idle'); return false; }
    const k = this.keys;
    let dx = 0, dy = 0;
    if (k.LEFT?.isDown || k.A?.isDown || this.held.left) dx -= 1;
    if (k.RIGHT?.isDown || k.D?.isDown || this.held.right) dx += 1;
    if (k.UP?.isDown || k.W?.isDown || this.held.up) dy -= 1;
    if (k.DOWN?.isDown || k.S?.isDown || this.held.down) dy += 1;
    if (dx || dy) this.target = null;
    if (this.target) {
      const v = new Phaser.Math.Vector2(this.target.x - n.x, this.target.y - n.y);
      if (v.length() < 12) this.target = null;
      else { v.normalize(); dx = v.x; dy = v.y; }
    }
    const moving = !!(dx || dy);
    if (moving) {
      const len = Math.hypot(dx, dy);
      const sp = this.speed * (dt / 1000);
      n.x = Phaser.Math.Clamp(n.x + (dx / len) * sp, this.bounds.minX, this.bounds.maxX);
      n.y = Phaser.Math.Clamp(n.y + (dy / len) * sp * 0.8, this.bounds.minY, this.bounds.maxY);
      if (Math.abs(dx) > 0.2) n.face(dx);
      if (n.pose === 'idle' || n.pose === 'walk' || n.pose === 'run') n.setPose(this.target ? 'run' : 'walk');
      this.stepT += dt;
      if (this.stepT > 280) { this.stepT = 0; Sound.play('step'); }
    } else if (n.pose === 'walk' || n.pose === 'run') n.setPose('idle');
    if (this.depthScale) {
      const [s0, s1] = this.depthScale;
      const f = (n.y - this.bounds.minY) / Math.max(1, this.bounds.maxY - this.bounds.minY);
      n.setScale(s0 + (s1 - s0) * f);
    }
    n.setDepth(n.y);
    return moving;
  }
}
