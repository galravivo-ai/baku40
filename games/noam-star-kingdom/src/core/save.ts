import type { AdventureStep } from './content';
// Progress Manager: everything is stored locally in this browser (localStorage).
// Nothing is sent anywhere.
import type { SkillId } from './content';

export interface ItemStat {
  seen: number;        // times asked
  firstTry: number;    // answered right on the first try with no hint
  hinted: number;      // needed at least one hint
  wrong: number;       // wrong attempts
  mastery: number;     // 0..1
  last: number;        // timestamp
}
export interface SkillState { level: number; streak: number; errStreak: number; items: Record<string, ItemStat> }
export interface SkillDay { n: number; ft: number; hints: number; wrong: number }
export interface DayLog {
  date: string; tasks: number; firstTry: number; hints: number; games: number; seconds: number;
  skills: Partial<Record<SkillId, SkillDay>>;
  items: Record<string, { n: number; ft: number }>; // key "skill:item"
}
export interface Settings {
  stage: 1 | 2 | 3 | 4;
  numbers: number[] | null;   // null = automatic
  letters: string[] | null;   // null = automatic
  skills: Record<SkillId, boolean>;
  tasksPerDay: number;        // mini-games in the daily adventure
  minutes: number;            // recommended play time
  voice: 'auto' | 'tts' | 'parent';
  rate: number;
  music: boolean;
  sfx: boolean;
  hair: string;
  skin: string;
}
export interface SaveData {
  version: 1;
  stars: number;
  gems: number;
  gameStars: Record<string, number>;
  gamesDone: Record<string, number>;   // finished plays per mini-game
  plays: Record<string, number>;
  cars: string[]; activeCar: string;
  costumes: string[]; activeCostume: string;
  dinos: Record<string, number>;
  trophies: string[];
  seenUnlocks: string[];
  skills: Record<SkillId, SkillState>;
  settings: Settings;
  log: Record<string, DayLog>;
  adventure: { date: string; day: number; step: number; done: boolean; plan?: AdventureStep[]; extra?: number };
  daysPlayed: string[];
  lastWorld: string;
}

const KEY = 'noam-star-kingdom-v1';

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const emptySkill = (): SkillState => ({ level: 1, streak: 0, errStreak: 0, items: {} });

function fresh(): SaveData {
  return {
    version: 1, stars: 0, gems: 0, gameStars: {}, gamesDone: {}, plays: {},
    cars: ['red'], activeCar: 'red', costumes: ['classic'], activeCostume: 'classic',
    dinos: {}, trophies: [], seenUnlocks: [],
    skills: { numbers: emptySkill(), counting: emptySkill(), letters: emptySkill(), letterMatch: emptySkill(), sequence: emptySkill() },
    settings: {
      stage: 1, numbers: null, letters: null,
      skills: { numbers: true, counting: true, letters: true, letterMatch: true, sequence: true },
      tasksPerDay: 4, minutes: 15, voice: 'auto', rate: 0.9, music: true, sfx: true,
      hair: '#5a3a22', skin: '#f2c7a0',
    },
    log: {}, adventure: { date: '', day: 0, step: 0, done: false, plan: [], extra: 0 }, daysPlayed: [], lastWorld: 'stadium',
  };
}

function merge<T>(base: T, saved: unknown): T {
  if (saved === null || typeof saved !== 'object' || Array.isArray(saved) || base === null || typeof base !== 'object' || Array.isArray(base)) {
    return (saved === undefined ? base : saved) as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
    out[k] = k in out ? merge(out[k], v) : v;
  }
  return out as T;
}

class SaveManager {
  data: SaveData = fresh();
  private timer = 0;

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) this.data = merge(fresh(), JSON.parse(raw));
    } catch { this.data = fresh(); }
  }

  save() {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.flush(), 150);
  }

  flush() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* storage full or blocked */ }
  }

  reset() { this.data = fresh(); this.flush(); }

  day(): DayLog {
    const d = today();
    if (!this.data.log[d]) {
      this.data.log[d] = { date: d, tasks: 0, firstTry: 0, hints: 0, games: 0, seconds: 0, skills: {}, items: {} };
    }
    if (!this.data.daysPlayed.includes(d)) this.data.daysPlayed.push(d);
    return this.data.log[d];
  }

  export(): string { return JSON.stringify(this.data, null, 2); }
  import(json: string) { this.data = merge(fresh(), JSON.parse(json)); this.flush(); }
}

export const Save = new SaveManager();
