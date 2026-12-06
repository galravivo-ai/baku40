// Content Manager: learning content, worlds, adventures and rewards live in JSON.
// Defaults are bundled; a file with the same name in ./content/ next to index.html
// overrides them at start-up, so new adventures can be added without touching code.
import curriculumJson from '../content/curriculum.json';
import worldsJson from '../content/worlds.json';
import adventuresJson from '../content/adventures.json';
import rewardsJson from '../content/rewards.json';
import voiceJson from '../content/voice.json';

export type SkillId = 'numbers' | 'counting' | 'letters' | 'letterMatch' | 'sequence';

export interface StageDef {
  name: string; numMax: number; countMax: number; letterCount: number; choicesMax: number; skills: SkillId[];
}
export interface Curriculum {
  numbers: { n: number; say: string }[];
  letters: { l: string; say: string }[];
  letterOrder: string[];
  stages: Record<string, StageDef>;
}
export interface GameDef { id: string; name: string; icon: string }
export interface WorldDef { id: string; name: string; starsToUnlock: number; ready: boolean; games: GameDef[] }
export interface AdventureStep { game?: string; explore?: string; skill?: SkillId; letters?: string[] }
export interface AdventureDay { title: string; review?: boolean; steps: AdventureStep[] }
export interface RewardItem { id: string; name: string; color?: string; stars?: number }
export interface Rewards { cars: RewardItem[]; costumes: RewardItem[]; dinos: RewardItem[]; trophies: RewardItem[] }

export const Content = {
  curriculum: curriculumJson as unknown as Curriculum,
  worlds: (worldsJson as { worlds: WorldDef[] }).worlds,
  days: (adventuresJson as { days: AdventureDay[] }).days,
  rewards: rewardsJson as Rewards,
  voiceClips: (voiceJson as { clips: Record<string, string> }).clips,
};

export async function loadContentOverrides(): Promise<void> {
  if (location.protocol === 'file:') return;
  const get = async (name: string) => {
    try {
      const r = await fetch(`content/${name}.json`, { cache: 'no-cache' });
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null;
      return await r.json();
    } catch { return null; }
  };
  const [c, w, a, r, v] = await Promise.all(['curriculum', 'worlds', 'adventures', 'rewards', 'voice'].map(get));
  if (c?.numbers && c?.letters) Content.curriculum = c;
  if (w?.worlds) Content.worlds = w.worlds;
  if (a?.days?.length) Content.days = a.days;
  if (r?.cars) Content.rewards = r;
  if (v?.clips) Content.voiceClips = v.clips;
}

export function numberWord(n: number): string {
  return Content.curriculum.numbers.find((x) => x.n === n)?.say ?? String(n);
}
export function letterWord(l: string): string {
  return Content.curriculum.letters.find((x) => x.l === l)?.say ?? l;
}
export function gameDef(id: string): { world: WorldDef; game: GameDef } | null {
  for (const world of Content.worlds) {
    const game = world.games.find((g) => g.id === id);
    if (game) return { world, game };
  }
  return null;
}
