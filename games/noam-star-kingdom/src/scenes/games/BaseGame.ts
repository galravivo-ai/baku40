// Shared mini-game loop: discover the task → play → learn → succeed → reward → continue.
// No timers, no lives, no failure screens. A mistake gets a friendly explanation and a hint;
// a second mistake gets a clear pointer to the answer (recorded as "with help").
import Phaser from 'phaser';
import { Button, Fx, HUD, W, go } from '../../ui/ui';
import { Learn, type Task } from '../../learning/engine';
import { Voice } from '../../core/voice';
import { Sound } from '../../core/audio';
import { Save } from '../../core/save';
import { Rewards, type Unlock } from '../../core/rewards';
import { Adventure } from '../../core/adventure';
import { gameDef, letterWord, numberWord, type SkillId } from '../../core/content';

export const PRAISE = ['מעולה, נועם! הצלחת!', 'איזה גיבור אתה!', 'כל הכבוד!', 'יופי! נכון מאוד!', 'וואו, אתה אלוף!', 'בדיוק! כל הכבוד, נועם!'];
export const RETRY = ['כמעט הצלחנו, בוא ננסה שוב.', 'לא נורא, ננסה עוד פעם.', 'עוד ניסיון קטן, אתה יכול!'];
export const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export function itemName(skill: SkillId, item: string): string {
  if (skill === 'letters' || skill === 'letterMatch') return `האות ${letterWord(item)}`;
  return `המספר ${numberWord(Number(item))}`;
}

export abstract class BaseGame extends Phaser.Scene {
  abstract gameId: string;
  rounds = 4;
  round = 0;
  task!: Task;
  wrong = 0;
  hints = 0;
  helped = false;
  locked = false;
  hud!: HUD;
  adventure = false;
  forcedSkill?: SkillId;
  starsEarned = 0;
  hintBtn!: Button;
  /** Unlocks earned during play (trophies, hatched dinos) shown on the reward screen. */
  pending: Unlock[] = [];

  init(data: { adventure?: boolean; skill?: SkillId }) {
    this.adventure = !!data?.adventure;
    this.forcedSkill = data?.skill;
    this.round = 0; this.starsEarned = 0; this.locked = false; this.pending = [];
  }

  get worldId(): string { return gameDef(this.gameId)?.world.id ?? 'stadium'; }

  create() {
    this.cameras.main.fadeIn(400, 20, 16, 60);
    Sound.musicTheme = 'play';
    this.buildWorld();
    this.hud = new HUD(this, { home: () => this.exit() });
    this.hintBtn = new Button(this, 230, 80, { w: 120, h: 120, color: '#ffb627', icon: 'magic' }, () => this.giveHint(true)).setScrollFactor(0).setDepth(8000);
    Save.data.plays[this.gameId] = (Save.data.plays[this.gameId] ?? 0) + 1;
    Save.day().games++;
    Save.save();
    this.time.delayedCall(450, () => this.intro());
  }

  /** Build the environment (once). */
  abstract buildWorld(): void;
  /** Pick the skill for the next round. */
  abstract chooseSkill(): SkillId;
  /** Set up the objects for a round. */
  abstract setupRound(task: Task): void;
  /** The spoken instruction. */
  abstract promptText(task: Task): string;
  /** Visual hint: 1 = gentle glow, 2 = clear arrow on the answer. */
  abstract showHint(level: 1 | 2): void;
  /** Optional opening line before the first round. */
  introText(): string | null { return null; }
  taskOptions(): { maxChoices?: number; minChoices?: number } { return {}; }

  protected intro() {
    const t = this.introText();
    if (t) { Voice.say(t); this.time.delayedCall(2600, () => this.nextRound()); }
    else this.nextRound();
  }

  enabledSkill(preferred: SkillId[], weights?: number[]): SkillId {
    if (this.forcedSkill && Learn.skillEnabled(this.forcedSkill)) return this.forcedSkill;
    const ok = preferred.filter((s) => Learn.skillEnabled(s));
    if (!ok.length) return preferred[0];
    if (!weights) return pick(ok);
    const w = preferred.map((s, i) => (ok.includes(s) ? weights[i] : 0));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < preferred.length; i++) { r -= w[i]; if (r <= 0) return preferred[i]; }
    return ok[0];
  }

  nextRound() {
    this.wrong = 0; this.hints = 0; this.helped = false; this.locked = false;
    const skill = this.chooseSkill();
    this.task = Learn.nextTask(skill, this.taskOptions());
    this.setupRound(this.task);
    this.time.delayedCall(250, () => this.sayPrompt());
  }

  sayPrompt() { Voice.say(this.promptText(this.task)); }

  /** Call when the player completes the round correctly. */
  correct(x: number, y: number, praise?: string) {
    if (this.locked) return;
    this.locked = true;
    Learn.report(this.task, { wrong: this.wrong, hints: this.hints, helped: this.helped });
    Sound.play('success');
    Voice.say(praise ?? pick(PRAISE));
    Fx.sparkle(this, x, y, 24);
    this.starsEarned++;
    Rewards.addStars(1);
    Save.data.gameStars[this.gameId] = (Save.data.gameStars[this.gameId] ?? 0) + 1;
    Fx.flyStar(this, x, y, () => this.hud.bumpStar());
    this.round++;
    this.time.delayedCall(2300, () => (this.round >= this.rounds ? this.finish() : this.nextRound()));
  }

  /** Call when the player chose something else. `chosen` is named aloud to teach it. */
  mistake(chosen?: string, custom?: string) {
    this.wrong++;
    Sound.play('wrong');
    const named = custom ? `${custom} ` : chosen ? `זה ${itemName(this.task.skill, chosen)}. ` : '';
    if (this.wrong === 1) {
      Voice.say(`${named}${pick(RETRY)} ${this.promptText(this.task)}`);
      this.giveHint(false, 1);
    } else {
      Voice.say(`${named}הנה, אני אעזור לך. ${this.promptText(this.task)}`);
      this.giveHint(false, 2);
    }
  }

  giveHint(asked: boolean, level?: 1 | 2) {
    if (this.locked) return;
    const lvl: 1 | 2 = level ?? (this.hints > 0 || this.wrong > 0 ? 2 : 1);
    this.hints++;
    if (lvl === 2) this.helped = true;
    if (asked) { Sound.play('magic'); this.sayPrompt(); }
    this.showHint(lvl);
  }

  /** Bouncing arrow over a world position (used for strong hints). */
  pointAt(x: number, y: number, depth = 6000) {
    const a = this.add.image(x, y - 40, 'icon_down').setScale(0.9).setDepth(depth).setTint(0xffe14d);
    this.tweens.add({ targets: a, y: y - 80, yoyo: true, repeat: 5, duration: 300, onComplete: () => a.destroy() });
    return a;
  }

  glow(obj: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject, scale = 1.6) {
    const g = this.add.image(obj.x, obj.y, 'glow').setScale(scale).setDepth(((obj as unknown as { depth: number }).depth ?? 0) - 1).setBlendMode('ADD').setAlpha(0);
    this.tweens.add({ targets: g, alpha: 0.9, yoyo: true, repeat: 3, duration: 380, onComplete: () => g.destroy() });
    return g;
  }

  finish() {
    Save.data.gems += 1;
    const wasDone = Rewards.worldCompleted(this.worldId);
    Save.data.gamesDone[this.gameId] = (Save.data.gamesDone[this.gameId] ?? 0) + 1;
    if (!wasDone && Rewards.worldCompleted(this.worldId)) this.pending.push(...Rewards.trophy('worldDone'));
    const unlocks: Unlock[] = [...this.pending, ...Rewards.checkUnlocks()];
    Save.save();
    this.scene.launch('Reward', { from: this.scene.key, stars: this.starsEarned, unlocks, adventure: this.adventure, world: this.worldId, gameId: this.gameId });
    this.scene.pause();
  }

  exit() {
    if (this.adventure) go(this, 'Map');
    else go(this, 'WorldHub', { world: this.worldId, from: this.gameId });
  }

  /** Used by the reward screen to continue. */
  static afterReward(scene: Phaser.Scene, opts: { adventure: boolean; world: string; from: string; unlocks: Unlock[] }) {
    if (opts.adventure) {
      Adventure.advance();
      go(scene, 'Map', { fromAdventure: true });
    } else {
      const w = opts.unlocks.find((u) => u.kind === 'world');
      if (w) go(scene, 'Map', { unlocked: w.item.id });
      else go(scene, 'WorldHub', { world: opts.world, from: opts.from });
    }
  }

  get W() { return W; }
}
