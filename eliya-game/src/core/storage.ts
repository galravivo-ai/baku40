// Local-only persistence. Nothing here ever leaves the device.
// Settings, words, logs and progress live in localStorage; parent media
// (pictures and recordings of words) live in IndexedDB.

import defaultWords from '../content/words.json';

export type WorldId = 'jungle' | 'farm' | 'cars' | 'kitchen' | 'feelings' | 'music' | 'home';
export type Level = 1 | 2 | 3;
export type Familiarity = 'new' | 'emerging' | 'known';
export type Mark = 'chose' | 'tried' | 'independent' | 'combo' | 'modeled' | 'declined';

export const MARK_LABELS: Record<Mark, string> = {
  chose: 'הצביע / בחר',
  tried: 'ניסה לומר',
  independent: 'אמר לבד',
  combo: 'צירוף מילים',
  modeled: 'אחרי הדגמה',
  declined: 'לא רצה עכשיו',
};

export interface Word {
  id: string;
  text: string;           // the word itself, e.g. "כדור"
  phrase: string;         // a short 2-word phrase, e.g. "כדור גדול"
  sentence: string;       // a short sentence, e.g. "אליה זורק כדור"
  category: string;
  action: string;         // related action, e.g. "זורקים"
  image: string | null;   // "builtin:<art id>" or "idb:<key>"
  audio: string | null;   // "idb:<key>" recording made by the parent
  familiarity: Familiarity;
  lastPracticed: string | null;
  goal: string;
  active: boolean;        // part of the current small focus set
}

export interface Look {
  skin: string;
  hair: string;
  hairStyle: 'short' | 'curly' | 'spiky';
  eyes: string;
  shirt: string;
  shorts: string;
}

export interface Settings {
  childName: string;
  level: Level;
  activitiesPerAdventure: number; // 2..5
  roundsPerActivity: number;      // 3..8
  worlds: Record<WorldId, boolean>;
  coPlay: boolean;                // parent sits next to the child
  realTasks: boolean;             // real-world tasks between activities
  music: boolean;
  musicVolume: number;            // 0..1
  sfxVolume: number;              // 0..1
  voiceVolume: number;            // 0..1
  speechRate: number;             // 0.6..1.1
  voiceName: string;              // '' = automatic Hebrew voice
  subtitles: boolean;
  waitSeconds: number;            // how long the guide waits before re-inviting
  weeklyGoals: string[];
  look: Look;
}

export interface LogEntry {
  t: string;
  session: string;
  world: WorldId | 'home';
  activity: string;
  word: string;
  mark: Mark;
}

export interface Note { t: string; text: string; }

export interface SessionRec {
  id: string;
  start: string;
  end: string | null;
  world: WorldId;
  activities: string[];
  realTasks: number;
  stickers: string[];
}

export interface SaveData {
  version: 1;
  settings: Settings;
  words: Word[];
  logs: LogEntry[];
  notes: Note[];
  sessions: SessionRec[];
  stickers: string[];
}

const KEY = 'eliya-magic-land.v1';

export function defaultSettings(): Settings {
  return {
    childName: 'אליה',
    level: 1,
    activitiesPerAdventure: 3,
    roundsPerActivity: 4,
    worlds: { jungle: true, farm: true, cars: true, kitchen: true, feelings: true, music: true, home: true },
    coPlay: true,
    realTasks: true,
    music: true,
    musicVolume: 0.45,
    sfxVolume: 0.7,
    voiceVolume: 1,
    speechRate: 0.85,
    voiceName: '',
    subtitles: true,
    waitSeconds: 6,
    weeklyGoals: ['לבקש "עוד" במילה או בתנועה', 'לחקות תנועות פשוטות', 'שמות של חיות'],
    look: { skin: '#f2c29b', hair: '#5a3825', hairStyle: 'short', eyes: '#4a2d18', shirt: '#ffc93c', shorts: '#3d7bd9' },
  };
}

function freshData(): SaveData {
  return {
    version: 1,
    settings: defaultSettings(),
    words: (defaultWords as Omit<Word, 'lastPracticed' | 'audio' | 'goal'>[]).map((w) => ({
      ...w, audio: null, lastPracticed: null, goal: '',
    })) as Word[],
    logs: [],
    notes: [],
    sessions: [],
    stickers: [],
  };
}

let data: SaveData = load();

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshData();
    const parsed = JSON.parse(raw) as SaveData;
    const base = freshData();
    // Merge so that new settings added in later versions get defaults.
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...parsed.settings, worlds: { ...base.settings.worlds, ...parsed.settings?.worlds }, look: { ...base.settings.look, ...parsed.settings?.look } },
    };
  } catch {
    return freshData();
  }
}

export function save(): void {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked: keep playing */ }
}

export const store = {
  get data(): SaveData { return data; },
  get settings(): Settings { return data.settings; },
  update(fn: (d: SaveData) => void): void { fn(data); save(); },
  resetAll(): void { data = freshData(); save(); },
  replace(d: SaveData): void { data = d; save(); },
};

export function uid(prefix = 'id'): string {
  return prefix + '-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

// ---------- word helpers ----------

export function activeWords(): Word[] {
  return data.words.filter((w) => w.active);
}

/** What the guide models for a word, depending on the language level chosen by the parent. */
export function wordAtLevel(w: Word, level: Level = data.settings.level): string {
  if (level >= 3 && w.sentence) return w.sentence;
  if (level >= 2 && w.phrase) return w.phrase;
  return w.text;
}

export function touchWord(text: string): void {
  const w = data.words.find((x) => x.text === text);
  if (w) { w.lastPracticed = new Date().toISOString(); save(); }
}

// ---------- logging ----------

let currentSession: SessionRec | null = null;

export function startSession(world: WorldId): SessionRec {
  currentSession = { id: uid('s'), start: new Date().toISOString(), end: null, world, activities: [], realTasks: 0, stickers: [] };
  data.sessions.push(currentSession);
  save();
  return currentSession;
}

export function session(): SessionRec | null { return currentSession; }

export function endSession(): void {
  if (currentSession) { currentSession.end = new Date().toISOString(); save(); }
  currentSession = null;
}

export function logMark(entry: Omit<LogEntry, 't' | 'session'>): void {
  data.logs.push({ ...entry, t: new Date().toISOString(), session: currentSession?.id ?? 'free' });
  if (entry.word) touchWord(entry.word);
  save();
}

// ---------- IndexedDB media ----------

const DB_NAME = 'eliya-media';
let dbp: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('media');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  return dbp;
}

export async function putMedia(key: string, blob: Blob): Promise<void> {
  const d = await db();
  await new Promise<void>((res, rej) => {
    const tx = d.transaction('media', 'readwrite');
    tx.objectStore('media').put(blob, key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

export async function getMedia(key: string): Promise<Blob | null> {
  try {
    const d = await db();
    return await new Promise((res, rej) => {
      const tx = d.transaction('media', 'readonly');
      const r = tx.objectStore('media').get(key);
      r.onsuccess = () => res((r.result as Blob) ?? null);
      r.onerror = () => rej(r.error);
    });
  } catch {
    return null;
  }
}

export async function delMedia(key: string): Promise<void> {
  try {
    const d = await db();
    await new Promise<void>((res) => {
      const tx = d.transaction('media', 'readwrite');
      tx.objectStore('media').delete(key);
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    });
  } catch { /* ignore */ }
}

const urlCache = new Map<string, string>();
export async function mediaUrl(ref: string | null): Promise<string | null> {
  if (!ref || !ref.startsWith('idb:')) return null;
  const key = ref.slice(4);
  if (urlCache.has(key)) return urlCache.get(key)!;
  const b = await getMedia(key);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  urlCache.set(key, u);
  return u;
}
export function forgetMediaUrl(ref: string): void {
  const key = ref.slice(4);
  const u = urlCache.get(key);
  if (u) { URL.revokeObjectURL(u); urlCache.delete(key); }
}
