// Daily content system: each day gets an adventure from content/adventures.json. Days advance in a
// cycle, the number of mini-games follows the parent's "tasks per day", and day 6 is a review day.
import { Content, type AdventureDay, type AdventureStep } from './content';
import { Save, today } from './save';
import { Learn } from '../learning/engine';
import { Rewards, type Unlock } from './rewards';

export const GAME_SCENES: Record<string, string> = {
  ballCount: 'BallCount', kickGoal: 'KickGoal', laneDrive: 'LaneDrive', parking: 'Parking', eggRescue: 'EggRescue', feedDino: 'FeedDino',
  hoopShot: 'HoopShot', basketCount: 'BasketCount',
};

export const Adventure = {
  ensureToday() {
    const a = Save.data.adventure;
    const d = today();
    if (a.date !== d) {
      const first = a.date === '';
      Save.data.adventure = { date: d, day: first ? 0 : (a.day + 1) % Content.days.length, step: 0, done: false, plan: [], extra: 0 };
      Save.save();
    }
  },

  day(): AdventureDay {
    this.ensureToday();
    return Content.days[Save.data.adventure.day % Content.days.length];
  },

  /** Build the step list for the current day, trimmed so the number of mini-games matches the parent's setting. */
  buildPlan(): AdventureStep[] {
    const max = Save.data.settings.tasksPerDay;
    const out: AdventureStep[] = [];
    let games = 0;
    const src = this.day().steps.filter((s) => !s.game || this.playable(s.game));
    for (let i = 0; games < max && i < src.length * 3; i++) {
      const s = src[i % src.length];
      if (s.game) games++;
      out.push(s);
    }
    return out;
  },

  /**
   * Today's steps. The list is fixed once the adventure starts, so unlocking a world in the
   * middle (which makes more games playable) doesn't shift the steps under the child's feet.
   */
  steps(): AdventureStep[] {
    const a = Save.data.adventure;
    this.ensureToday();
    if (!a.plan?.length || (a.step === 0 && !a.done)) {
      a.plan = this.buildPlan();
      Save.save();
    }
    return a.plan!;
  },

  /** Start the next adventure right away (after today's one is finished). */
  startNext() {
    const a = Save.data.adventure;
    a.day = (a.day + 1) % Content.days.length;
    a.step = 0;
    a.done = false;
    a.extra = (a.extra ?? 0) + 1;
    a.plan = [];
    Save.save();
  },

  /** Restart today's adventure from the first step (parent area). */
  restart() {
    const a = Save.data.adventure;
    a.step = 0; a.done = false; a.plan = [];
    Save.save();
  },

  playable(gameId: string): boolean {
    const w = Content.worlds.find((x) => x.games.some((g) => g.id === gameId));
    return !!w && Rewards.worldUnlocked(w.id);
  },

  current(): AdventureStep | null {
    if (Save.data.adventure.done) return null;
    return this.steps()[Save.data.adventure.step] ?? null;
  },

  /** Apply the step's content focus to the learning engine. */
  applyFocus(step: AdventureStep | null) {
    Learn.focus = step?.letters ? { letters: step.letters } : {};
    Learn.reviewDay = !!this.day().review;
  },

  advance(): Unlock[] {
    const a = Save.data.adventure;
    if (a.done) return [];
    this.steps();
    a.step++;
    let unlocks: Unlock[] = [];
    if (a.step >= this.steps().length) {
      a.done = true;
      Rewards.addGems(3);
      unlocks = Rewards.trophy('dayDone');
    }
    Save.save();
    return unlocks;
  },

  /** Scene + data to launch for a step. */
  launch(step: AdventureStep): { key: string; data: object } {
    this.applyFocus(step);
    if (step.explore) return { key: 'WorldHub', data: { world: step.explore, adventure: true, collect: 5 } };
    return { key: GAME_SCENES[step.game!], data: { adventure: true, skill: step.skill } };
  },
};
