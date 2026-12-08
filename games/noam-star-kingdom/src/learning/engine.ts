// Learning Engine + Adaptive Difficulty.
// Each skill is tracked on its own: numbers (recognising a numeral), counting (number ↔ quantity),
// letters (recognising a letter by its name), letterMatch (finding an identical letter) and sequence.
// Content mix per task: ~70% review, ~20% slightly harder, ~10% new — always inside the stage the
// parent approved. 3 first-try successes in a row raise the level (more choices / wider range);
// 2 mistakes simplify the next task; items Noam struggled with come back more often.
import { Content, type SkillId, type StageDef } from '../core/content';
import { Save, type ItemStat } from '../core/save';

export interface Task {
  skill: SkillId;
  target: string;
  choices: string[];
  level: number;
  kind: 'review' | 'stretch' | 'new' | 'easy';
  seq?: (number | null)[];
}
export interface TaskResult { wrong: number; hints: number; helped: boolean }

const CONFUSABLE: string[][] = [['ב', 'כ'], ['ד', 'ר', 'ך'], ['ה', 'ח', 'ת'], ['ו', 'ז', 'ן'], ['ם', 'ס'], ['ג', 'נ'], ['ע', 'צ'], ['מ', 'ט']];
const INITIAL: Record<SkillId, number> = { numbers: 5, counting: 3, letters: 2, letterMatch: 3, sequence: 4 };
const CHOICES_BY_LEVEL = [2, 2, 3, 3, 4];

const rand = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const shuffle = <T>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
function weighted<T>(items: T[], w: (t: T) => number): T {
  const ws = items.map((i) => Math.max(0.01, w(i)));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

class LearningEngine {
  private lastTarget: Partial<Record<SkillId, string>> = {};
  private easyNext: Partial<Record<SkillId, boolean>> = {};
  /** Adventure steps can bias content (e.g. the letters of the name נועם). */
  focus: { letters?: string[] } = {};
  reviewDay = false;

  get stage(): StageDef { return Content.curriculum.stages[String(Save.data.settings.stage)]; }

  skillEnabled(skill: SkillId): boolean {
    return Save.data.settings.skills[skill] !== false && this.stage.skills.includes(skill);
  }

  /** The full ordered set of items the parent's stage allows for this skill. */
  universe(skill: SkillId): string[] {
    const s = Save.data.settings;
    if (skill === 'letters' || skill === 'letterMatch') {
      const focus = s.letters?.length ? this.focus.letters?.filter((l) => s.letters!.includes(l)) : this.focus.letters;
      if (focus?.length) return focus;
      if (s.letters?.length) return s.letters;
      return Content.curriculum.letterOrder.slice(0, this.stage.letterCount);
    }
    const max = skill === 'counting' ? this.stage.countMax : this.stage.numMax;
    let nums = Array.from({ length: max }, (_, i) => i + 1);
    if (s.numbers?.length) nums = s.numbers.filter((n) => n <= 10).sort((a, b) => a - b);
    if (skill === 'sequence') nums = nums.filter((n) => n >= 2);
    return nums.map(String);
  }

  stat(skill: SkillId, item: string): ItemStat {
    const items = Save.data.skills[skill].items;
    return items[item] ?? { seen: 0, firstTry: 0, hinted: 0, wrong: 0, mastery: 0.3, last: 0 };
  }

  /** Items already practised (or chosen by the parent), in curriculum order. */
  introduced(skill: SkillId): string[] {
    const u = this.universe(skill);
    const manual = (skill.startsWith('letter') ? Save.data.settings.letters || this.focus.letters : Save.data.settings.numbers);
    if (manual?.length) return u;
    const n0 = Math.min(INITIAL[skill], u.length);
    return u.filter((it, i) => i < n0 || this.stat(skill, it).seen >= 3);
  }

  /** Next item that may be shown as "new", if Noam is ready for it. */
  newCandidate(skill: SkillId): string | null {
    const u = this.universe(skill);
    const intro = this.introduced(skill);
    const next = u.find((it) => !intro.includes(it));
    if (!next) return null;
    const avg = intro.reduce((a, it) => a + this.stat(skill, it).mastery, 0) / Math.max(1, intro.length);
    const st = Save.data.skills[skill];
    if (st.errStreak > 0) return null;
    // Already started meeting it: keep showing it until it's introduced.
    if (this.stat(skill, next).seen > 0 || avg >= 0.55) return next;
    return null;
  }

  choiceCount(skill: SkillId, max = 4): number {
    const lvl = Save.data.skills[skill].level;
    return Math.max(2, Math.min(CHOICES_BY_LEVEL[lvl - 1] ?? 2, this.stage.choicesMax, max));
  }

  nextTask(skill: SkillId, opts: { maxChoices?: number; minChoices?: number; exclude?: string[] } = {}): Task {
    const st = Save.data.skills[skill];
    const intro = this.introduced(skill);
    const last = this.lastTarget[skill];
    const pool = intro.filter((i) => !opts.exclude?.includes(i));
    const usable = pool.length ? pool : intro;
    let kind: Task['kind'] = 'review';
    let target: string;
    const r = Math.random();
    const nc = this.newCandidate(skill);

    if (this.easyNext[skill]) {
      kind = 'easy';
      const sorted = [...usable].sort((a, b) => this.stat(skill, b).mastery - this.stat(skill, a).mastery);
      target = sorted.find((t) => t !== last) ?? sorted[0];
      this.easyNext[skill] = false;
    } else if (r < 0.1 && nc) {
      kind = 'new'; target = nc;
    } else if (r < 0.3 && usable.length > 2) {
      kind = 'stretch';
      const upper = usable.slice(Math.floor(usable.length / 2));
      target = weighted(upper, (t) => (t === last ? 0.15 : 1 + (1 - this.stat(skill, t).mastery)));
    } else {
      target = weighted(usable, (t) => {
        const s = this.stat(skill, t);
        let w = 1 + 2 * (1 - s.mastery);
        if (s.seen >= 2 && s.mastery < 0.45) w *= this.reviewDay ? 3 : 1.6;
        if (t === last) w *= 0.15;
        return w;
      });
    }
    this.lastTarget[skill] = target;

    let n = kind === 'easy' || kind === 'new' ? 2 : this.choiceCount(skill, opts.maxChoices ?? 4);
    if (opts.minChoices) n = Math.max(n, opts.minChoices);
    const task: Task = { skill, target, choices: [], level: st.level, kind };

    if (skill === 'sequence') {
      const t = Number(target);
      const len = st.level >= 3 ? 4 : 3;
      const missing = st.level <= 2 ? len - 1 : Math.floor(Math.random() * len);
      let start = t - missing;
      if (start < 1) start = 1;
      const seq: (number | null)[] = Array.from({ length: len }, (_, i) => start + i);
      const mi = t - start;
      seq[mi] = null;
      task.seq = seq;
      task.target = String(t);
    }
    task.choices = shuffle([task.target, ...this.distractors(skill, task.target, n - 1, st.level)]);
    return task;
  }

  private distractors(skill: SkillId, target: string, count: number, level: number): string[] {
    let pool = this.introduced(skill).filter((x) => x !== target);
    if (pool.length < count) pool = this.universe(skill).filter((x) => x !== target);
    if (skill.startsWith('letter')) {
      if (pool.length < count) pool = Content.curriculum.letterOrder.filter((x) => x !== target);
      if (level <= 2) {
        const group = CONFUSABLE.find((g) => g.includes(target)) ?? [];
        const safe = pool.filter((x) => !group.includes(x));
        if (safe.length >= count) pool = safe;
      }
    } else {
      const t = Number(target);
      if (pool.length < count) pool = Array.from({ length: 10 }, (_, i) => String(i + 1)).filter((x) => x !== target);
      if (level <= 2) {
        const far = pool.filter((x) => Math.abs(Number(x) - t) >= 2);
        if (far.length >= count) pool = far;
      }
    }
    return shuffle(pool).slice(0, count);
  }

  report(task: Task, res: TaskResult) {
    const st = Save.data.skills[task.skill];
    const s = { ...this.stat(task.skill, task.target) };
    const firstTry = res.wrong === 0 && res.hints === 0;
    s.seen++; s.last = Date.now(); s.wrong += res.wrong;
    if (firstTry) { s.firstTry++; s.mastery += (1 - s.mastery) * 0.3; }
    else if (!res.helped) { s.hinted++; s.mastery += (1 - s.mastery) * 0.06; }
    else { s.hinted++; s.mastery *= 0.7; }
    s.mastery = Math.min(1, Math.max(0, s.mastery));
    st.items[task.target] = s;

    if (firstTry) {
      st.streak++; st.errStreak = 0;
      if (st.streak >= 3) { st.level = Math.min(5, st.level + 1); st.streak = 0; }
    } else {
      st.streak = 0; st.errStreak++;
      if (res.wrong >= 2 || st.errStreak >= 2) {
        st.level = Math.max(1, st.level - 1);
        this.easyNext[task.skill] = true;
        st.errStreak = 0;
      }
    }

    const day = Save.day();
    day.tasks++; if (firstTry) day.firstTry++; day.hints += res.hints;
    const sd = day.skills[task.skill] ?? { n: 0, ft: 0, hints: 0, wrong: 0 };
    sd.n++; if (firstTry) sd.ft++; sd.hints += res.hints; sd.wrong += res.wrong;
    day.skills[task.skill] = sd;
    const key = `${task.skill}:${task.target}`;
    const it = day.items[key] ?? { n: 0, ft: 0 };
    it.n++; if (firstTry) it.ft++;
    day.items[key] = it;
    Save.save();
  }

  // ---- parent analytics -----------------------------------------------------------------
  summary(skill: SkillId) {
    const items = Object.entries(Save.data.skills[skill].items);
    const seen = items.reduce((a, [, s]) => a + s.seen, 0);
    const ft = items.reduce((a, [, s]) => a + s.firstTry, 0);
    const hinted = items.reduce((a, [, s]) => a + s.hinted, 0);
    return { seen, firstTryPct: seen ? Math.round((ft / seen) * 100) : null, hinted, level: Save.data.skills[skill].level, items };
  }

  independent(skill: SkillId): string[] {
    return Object.entries(Save.data.skills[skill].items)
      .filter(([, s]) => s.seen >= 3 && s.mastery >= 0.7 && s.firstTry / s.seen >= 0.6).map(([k]) => k);
  }

  struggling(skill: SkillId): string[] {
    return Object.entries(Save.data.skills[skill].items)
      .filter(([, s]) => s.seen >= 2 && (s.mastery < 0.42 || s.firstTry / s.seen < 0.4)).map(([k]) => k);
  }

  /** Is Noam ready for the next stage? Only a suggestion — the parent decides. */
  stageReady(): boolean {
    if (Save.data.settings.stage >= 4) return false;
    const core: SkillId[] = ['numbers', 'counting', 'letters'];
    return core.every((sk) => {
      const u = this.universe(sk);
      return u.every((it) => { const s = this.stat(sk, it); return s.seen >= 3 && s.mastery >= 0.7; });
    });
  }

  recommendation(): string[] {
    const out: string[] = [];
    const sl = this.struggling('letters').concat(this.struggling('letterMatch'));
    const sn = this.struggling('numbers');
    const sc = this.struggling('counting');
    if (sc.length) out.push(`לתרגל ספירה של ${[...new Set(sc)].sort((a, b) => +a - +b).join(', ')} חפצים – למשל להאכיל את הדינוזאור או לאסוף כדורים.`);
    if (sn.length) out.push(`לחזור על זיהוי המספרים ${[...new Set(sn)].sort((a, b) => +a - +b).join(', ')} – בעיטה לשער או חניון המכוניות.`);
    if (sl.length) out.push(`לחזור על האותיות ${[...new Set(sl)].join(', ')} – הצלת ביצי הדינוזאורים.`);
    for (const sk of ['counting', 'letters'] as SkillId[]) {
      const nc = this.newCandidate(sk);
      if (nc && !out.length) out.push(sk === 'letters' ? `נועם מוכן להכיר אות חדשה: ${nc}.` : `נועם מוכן לספור עד ${nc}.`);
    }
    if (this.stageReady()) out.push(`נועם שולט בחומר של שלב ${Save.data.settings.stage}. אפשר לשקול מעבר לשלב הבא בהגדרות.`);
    if (!out.length) out.push('להמשיך בהרפתקה היומית – החזרה על חומר מוכר בונה ביטחון.');
    return out;
  }
}

export const Learn = new LearningEngine();
export { rand };
