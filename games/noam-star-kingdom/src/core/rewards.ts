// Reward System: stars, gems, unlockable cars and costumes, the dino collection and trophies.
// Rewards are given for effort and for finishing practice, never taken away.
import { Content, type RewardItem } from './content';
import { Save } from './save';

export interface Unlock { kind: 'car' | 'costume' | 'dino' | 'trophy' | 'world'; item: RewardItem }

export const Rewards = {
  addStars(n: number): Unlock[] {
    Save.data.stars += n;
    Save.save();
    return this.checkUnlocks();
  },

  addGems(n: number) { Save.data.gems += n; Save.save(); },

  checkUnlocks(): Unlock[] {
    const d = Save.data;
    const out: Unlock[] = [];
    for (const c of Content.rewards.cars) {
      if ((c.stars ?? 0) <= d.stars && !d.cars.includes(c.id)) { d.cars.push(c.id); out.push({ kind: 'car', item: c }); }
    }
    for (const c of Content.rewards.costumes) {
      if ((c.stars ?? 0) <= d.stars && !d.costumes.includes(c.id)) { d.costumes.push(c.id); out.push({ kind: 'costume', item: c }); }
    }
    for (const w of Content.worlds) {
      const key = `world:${w.id}`;
      if (w.ready && w.starsToUnlock > 0 && this.worldUnlocked(w.id) && !d.seenUnlocks.includes(key)) {
        d.seenUnlocks.push(key);
        out.push({ kind: 'world', item: { id: w.id, name: w.name } });
      }
    }
    if (d.stars >= 1) out.push(...this.trophy('firstStar'));
    if (d.stars >= 25) out.push(...this.trophy('stars25'));
    if (d.daysPlayed.length >= 3) out.push(...this.trophy('threeDays'));
    Save.save();
    return out;
  },

  trophy(id: string): Unlock[] {
    if (Save.data.trophies.includes(id)) return [];
    const t = Content.rewards.trophies.find((x) => x.id === id);
    if (!t) return [];
    Save.data.trophies.push(id);
    Save.save();
    return [{ kind: 'trophy', item: t }];
  },

  /** A baby dino hatched: returns which one joined the collection. */
  hatchDino(): RewardItem {
    const list = Content.rewards.dinos;
    const owned = Save.data.dinos;
    const missing = list.filter((x) => !owned[x.id]);
    const pick = missing.length ? missing[0] : list[Math.floor(Math.random() * list.length)];
    owned[pick.id] = (owned[pick.id] ?? 0) + 1;
    Save.save();
    return pick;
  },

  /** A world opens with enough stars, or as soon as every game of the world before it was completed. */
  worldUnlocked(id: string): boolean {
    const i = Content.worlds.findIndex((x) => x.id === id);
    const w = Content.worlds[i];
    if (!w || !w.ready) return false;
    if (Save.data.stars >= w.starsToUnlock) return true;
    const prev = Content.worlds[i - 1];
    return !!prev && this.worldCompleted(prev.id) && this.worldUnlocked(prev.id);
  },

  /** Every mini-game of the world was finished at least once. */
  worldCompleted(id: string): boolean {
    const w = Content.worlds.find((x) => x.id === id);
    return !!w && w.ready && w.games.length > 0 && w.games.every((g) => (Save.data.gamesDone?.[g.id] ?? 0) > 0 || (Save.data.gameStars[g.id] ?? 0) >= 3);
  },

  carColor(id = Save.data.activeCar): string {
    return Content.rewards.cars.find((c) => c.id === id)?.color ?? '#e8423a';
  },
};
