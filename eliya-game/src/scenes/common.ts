// Shared pieces of every adventure: word surprises (the parent's personal
// word list woven into the worlds), real-world tasks, rewards and stickers.

import { burst, confetti, pick, shuffle, swap, W, type Ctx, type TurnResult } from '../core/game';
import { jingle, playMusic, sfx, stopMusic } from '../core/audio';
import { activeWords, endSession, mediaUrl, session, store, wordAtLevel, type Word, type WorldId } from '../core/storage';
import { itemSVG, giftSVG } from '../art/props';
import { animalSVG, ANIMALS, type AnimalId } from '../art/animals';
import { carSVG, truckSVG } from '../art/vehicles';

// ---------------- language expansion ----------------

export interface Wordish { text: string; phrase: string; sentence: string; audio?: string | null; }

/**
 * After the child's turn, respond like a good conversation partner:
 * accept whatever happened, and model language one small step above it.
 * The child is never asked to repeat.
 */
export async function expand(ctx: Ctx, w: Wordish, r: TurnResult): Promise<void> {
  const m = new Set(r.marks);
  if (m.has('combo')) { await ctx.say(`כן! ${w.sentence}!`); return; }
  if (m.has('independent') || m.has('tried')) {
    await ctx.say(`כן! ${store.settings.level >= 2 ? w.sentence : w.phrase}!`);
    return;
  }
  const lv = store.settings.level;
  await ctx.say(lv >= 3 ? w.sentence : lv === 2 ? w.phrase : w.text, ctx.guide, { audioRef: lv === 1 ? w.audio ?? null : null });
}

// ---------------- art lookup for words / stickers ----------------

export function artFor(ref: string | null): string {
  if (!ref) return itemSVG('star');
  const id = ref.replace(/^builtin:/, '');
  if (id in ANIMALS) return animalSVG(id as AnimalId);
  if (id === 'car') return carSVG('#ff4d4d');
  if (id === 'truck') return truckSVG();
  if (id === 'sport') return carSVG('#2f7de1', undefined, 'sport');
  return itemSVG(id);
}

export async function wordArtHTML(w: Word): Promise<string> {
  if (w.image?.startsWith('idb:')) {
    const u = await mediaUrl(w.image);
    if (u) return `<img src="${u}" alt="">`;
  }
  return `<div class="art">${artFor(w.image)}</div>`;
}

// ---------------- word surprise ----------------

const SURPRISE_COLORS: Record<string, [string, string]> = {
  jungle: ['#3fbf5f', '#ffd23f'], farm: ['#ff4d4d', '#fff'], cars: ['#2f7de1', '#ffd23f'],
};

/** A gift appears in the world and reveals one of the parent's focus words. */
export async function wordSurprise(ctx: Ctx, bgHTML: string, words?: Word[]): Promise<void> {
  const pool = words ?? activeWords();
  if (!pool.length) return;
  ctx.activity = 'הפתעת מילים';
  await swap(ctx);
  ctx.bg(bgHTML);
  const guide = ctx.addGuide(260, 860, 440);
  const eliya = ctx.addEliya(1340, 860, 320);
  eliya.face(-1);
  const chosen = shuffle(pool).slice(0, Math.min(2, pool.length));
  for (const w of chosen) {
    const [c1, c2] = SURPRISE_COLORS[ctx.world] ?? ['#ff4d7a', '#ffd23f'];
    const gift = ctx.add(giftSVG(c1, c2), W / 2, 760, 300, 300, 'gift-wrap pop-in');
    sfx('pop');
    guide.pose('point');
    await ctx.say(`${ctx.name}, יש פה הפתעה! מה יש בקופסה?`);
    guide.pose('idle');
    gift.classList.add('shake');
    await ctx.turn({ targets: [gift], word: w.text, tip: 'תנו לו לפתוח את המתנה. אפשר לשאול "מה יש שם?" ולחכות.' });
    gift.classList.remove('shake');
    gift.querySelector('svg')!.classList.add('open');
    sfx('gift');
    burst({ x: W / 2, y: 520 }, 16);
    await ctx.sleep(400);
    gift.remove();
    const card = ctx.add(`<div class="word-card" style="width:100%;height:100%">${await wordArtHTML(w)}</div>`, W / 2, 780, 420, 420, 'reveal');
    eliya.pose('happy', 1200);
    await ctx.sleep(500);
    // Model the word at the chosen level (the parent's own recording if there is one).
    await ctx.say(w.text + '!', guide, { audioRef: w.audio });
    await ctx.sleep(600);
    const r = await ctx.turn({
      targets: [card], word: w.text,
      tip: `הדגימו "${w.text}" ותנו כמה שניות. כל תגובה מתקבלת.`,
      remodel: async () => { await ctx.say(w.text + '.', guide, { audioRef: w.audio }); },
    });
    card.classList.add('wiggle');
    await expand(ctx, w, r);
    if (w.action) {
      guide.pose('dance', 1500); eliya.pose('dance', 1500);
      await ctx.say(`${w.text}! ${w.action}!`);
    }
    await ctx.praise({ x: W / 2, y: 400 });
    card.remove();
    await ctx.sleep(300);
  }
}

// ---------------- real-world tasks ----------------

interface RealTask { say: string; art: string; tip: string; }
const REAL_TASKS: Record<string, RealTask[]> = {
  jungle: [
    { say: 'משימה בבית! בואו נקפוץ ביחד, אחת, שתיים, שלוש!', art: 'star', tip: 'קפצו יחד איתו. אמרו "קופצים!" בזמן הקפיצה.' },
    { say: 'משימה בבית! תן כיף לאבא או לאמא!', art: 'heart', tip: 'הושיטו יד לכיף וחכו שיבוא אליכם.' },
    { say: 'משימה בבית! בואו נעשה כמו קוף: או או אה אה!', art: 'banana', tip: 'חקו יחד קוף. אם יעשה קול – חקו אותו בחזרה.' },
  ],
  farm: [
    { say: 'משימה בבית! בואו נמצא בובה של חיה!', art: 'star', tip: 'חפשו יחד. כשמוצאים – אמרו את שם החיה בשמחה.' },
    { say: 'משימה בבית! בואו נעשה כמו פרה: מוּוּוּ!', art: 'heart', tip: 'חקו יחד. אין צורך לבקש ממנו – פשוט תעשו ביחד.' },
    { say: 'משימה בבית! בואו נמצא כדור!', art: 'ball', tip: 'כשמוצאים: "כדור! כדור גדול!" – ושחקו רגע.' },
  ],
  cars: [
    { say: 'משימה בבית! בואו נחפש מכונית צעצוע!', art: 'car', tip: 'כשמוצאים – נסעו איתה יחד ואמרו "נוסע... עצור!"' },
    { say: 'משימה בבית! תביא משהו שאתה אוהב!', art: 'heart', tip: 'קבלו כל חפץ ותנו לו שם: "אה, דובי!"' },
    { say: 'משימה בבית! בואו נעשה רעש של אוטו: בְּרְרְרְרְם!', art: 'star', tip: 'חקו יחד רעש של מכונית ונסעו בחדר.' },
  ],
};

export async function realTask(ctx: Ctx, bgHTML: string): Promise<void> {
  const t = pick(REAL_TASKS[ctx.world] ?? REAL_TASKS.jungle);
  ctx.activity = 'משימה בבית';
  await swap(ctx);
  ctx.bg(bgHTML);
  const guide = ctx.addGuide(420, 860, 460);
  const card = ctx.add(`<div class="word-card" style="width:100%;height:100%;border-color:#3fbf5f"><div class="art">${artFor(t.art)}</div></div>`, 1050, 700, 380, 380, 'pop-in float');
  sfx('ding');
  guide.pose('wave');
  await ctx.say(t.say);
  guide.pose('dance');
  const r = await ctx.turn({ targets: [], word: '', tip: t.tip + ' כשתסיימו – לחצו על החץ הירוק.' });
  void r;
  const s = session(); if (s) { s.realTasks++; store.update(() => {}); }
  guide.pose('celebrate', 1500);
  void card;
  await ctx.praise({ x: 1050, y: 500 }, 'איזה כיף לשחק ביחד!');
}

// ---------------- stickers & reward ----------------

export const STICKERS: { id: string; name: string }[] = [
  { id: 'dog', name: 'כלב' }, { id: 'cat', name: 'חתול' }, { id: 'cow', name: 'פרה' }, { id: 'duck', name: 'ברווז' },
  { id: 'horse', name: 'סוס' }, { id: 'monkey', name: 'קוף' }, { id: 'sheep', name: 'כבשה' }, { id: 'lion', name: 'אריה' },
  { id: 'parrot', name: 'תוכי' }, { id: 'car', name: 'אוטו' }, { id: 'truck', name: 'משאית' }, { id: 'sport', name: 'מכונית מרוץ' },
  { id: 'ball', name: 'כדור' }, { id: 'drum', name: 'תוף' }, { id: 'guitar', name: 'גיטרה' }, { id: 'trumpet', name: 'חצוצרה' },
  { id: 'balloon', name: 'בלון' }, { id: 'crown', name: 'כתר' }, { id: 'hat', name: 'כובע' }, { id: 'rocket', name: 'חללית' },
  { id: 'sun', name: 'שמש' }, { id: 'star', name: 'כוכב' }, { id: 'heart', name: 'לב' }, { id: 'apple', name: 'תפוח' },
];

export function stickerHTML(id: string): string { return artFor('builtin:' + id); }

/** The end of every adventure: a present for taking part (never for "correct" speech). */
export async function reward(ctx: Ctx, bgHTML: string): Promise<void> {
  ctx.activity = 'פרס';
  await swap(ctx);
  ctx.bg(bgHTML);
  stopMusic();
  const guide = ctx.addGuide(300, 860, 460);
  const eliya = ctx.addEliya(1300, 860, 330);
  eliya.face(-1);
  const gift = ctx.add(giftSVG('#7a5ae0', '#ffd23f'), W / 2, 780, 320, 320, 'gift-wrap pop-in shake');
  guide.pose('celebrate', 1800);
  await ctx.say(`${ctx.name}, איזו הרפתקה! שיחקנו יחד, והבאתי לך מתנה!`);
  await ctx.turn({ targets: [gift], word: '', tip: 'הפרס הוא על ההשתתפות והמשחק המשותף. אפשר לשאול "מה יש בפנים?"' });
  gift.classList.remove('shake');
  gift.querySelector('svg')!.classList.add('open');
  sfx('gift');
  const owned = new Set(store.data.stickers);
  const fresh = STICKERS.filter((s) => !owned.has(s.id));
  const st = fresh.length ? fresh[0] : pick(STICKERS);
  store.update((d) => { if (!d.stickers.includes(st.id)) d.stickers.push(st.id); });
  const s = session(); if (s) s.stickers.push(st.id);
  await ctx.sleep(300);
  gift.remove();
  ctx.add(`<div class="sticker" style="width:100%;height:100%">${stickerHTML(st.id)}</div>`, W / 2, 760, 360, 360, 'reveal');
  confetti(80);
  playMusic('win');
  jingle(['C5', 'E5', 'G5', 'C6'], 0.12, 'square', 0.15);
  guide.pose('dance'); eliya.pose('dance');
  await ctx.say(`מדבקה של ${st.name}! ${st.name}!`);
  await ctx.sleep(1200);
  await ctx.say('שמנו אותה באלבום המדבקות. להתראות בהרפתקה הבאה!');
  guide.pose('wave'); eliya.pose('wave');
  endSession();
  await ctx.sleep(1800);
}

// ---------------- adventure manager ----------------

export interface Activity { id: string; title: string; run: (ctx: Ctx) => Promise<void>; }
export interface WorldDef {
  id: WorldId;
  name: string;
  music: string;
  bg: () => string;
  activities: Activity[];
  /** words from the parent's list that fit this world best */
  wordFilter?: (w: Word) => boolean;
}

export async function runAdventure(ctx: Ctx, world: WorldDef, startSessionFn: () => void, onDone: () => void): Promise<void> {
  startSessionFn();
  const st = store.settings;
  const count = Math.max(1, Math.min(st.activitiesPerAdventure, world.activities.length));
  // Rotate the starting activity so every visit feels a bit different.
  const offset = store.data.sessions.filter((x) => x.world === world.id).length % world.activities.length;
  const plan = Array.from({ length: count }, (_, i) => world.activities[(offset + i) % world.activities.length]);
  const words = activeWords();
  const themed = world.wordFilter ? words.filter(world.wordFilter) : [];
  for (let i = 0; i < plan.length; i++) {
    const act = plan[i];
    ctx.activity = act.title;
    session()?.activities.push(act.id);
    playMusic(world.music);
    await act.run(ctx);
    if (i === 0 && words.length) {
      playMusic(world.music);
      await wordSurprise(ctx, world.bg(), themed.length ? [...themed, ...words].slice(0, 4) : words);
    }
    if (st.coPlay && st.realTasks && i === Math.min(1, plan.length - 1) && plan.length > 1) {
      await realTask(ctx, world.bg());
    }
  }
  await reward(ctx, world.bg());
  onDone();
}

export { wordAtLevel };
