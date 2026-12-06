// World 1 – the Dancing Jungle: movement, imitation and simple instructions.

import { burst, pick, shuffle, swap, W, type Actor, type Ctx, type Pose } from '../core/game';
import { pauseMusic, playMusic, sfx } from '../core/audio';
import { store } from '../core/storage';
import { jungleBG } from '../art/scenery';
import { itemSVG } from '../art/props';
import { type AnimalId } from '../art/animals';
import { expand, type WorldDef } from './common';

interface Move { id: string; pose: Pose; cmd: string; word: string; phrase: string; sentence: string; sound?: 'clap' | 'boing' | 'stomp' | 'swish'; }

const MOVES: Move[] = [
  { id: 'clap',  pose: 'clap',     cmd: 'בוא נמחא כפיים!',     word: 'כפיים',   phrase: 'מוחאים כפיים', sentence: 'אליה מוחא כפיים', sound: 'clap' },
  { id: 'jump',  pose: 'jump',     cmd: 'בוא נקפוץ ביחד!',     word: 'קופצים',  phrase: 'קופצים גבוה',  sentence: 'אליה קופץ גבוה', sound: 'boing' },
  { id: 'sit',   pose: 'sit',      cmd: 'שב!',                 word: 'שב',      phrase: 'יושבים למטה',  sentence: 'אליה יושב על הרצפה' },
  { id: 'stand', pose: 'stand',    cmd: 'קום!',                word: 'קום',     phrase: 'קמים למעלה',   sentence: 'אליה קם מהר' },
  { id: 'raise', pose: 'raise',    cmd: 'הרם ידיים!',           word: 'ידיים',   phrase: 'ידיים למעלה',  sentence: 'מרימים ידיים גבוה' },
  { id: 'spin',  pose: 'spin',     cmd: 'הסתובב!',             word: 'מסתובבים', phrase: 'מסתובבים סביב', sentence: 'אליה מסתובב מהר', sound: 'swish' },
  { id: 'walk',  pose: 'walk',     cmd: 'לך!',                 word: 'לך',      phrase: 'הולכים ביחד',  sentence: 'אנחנו הולכים בג׳ונגל', sound: 'stomp' },
  { id: 'stop',  pose: 'stop',     cmd: 'עצור!',               word: 'עצור',    phrase: 'עוצרים עכשיו', sentence: 'כולם עוצרים בשקט' },
  { id: 'five',  pose: 'highfive', cmd: 'תן כיף!',             word: 'כיף',     phrase: 'תן כיף',       sentence: 'אליה נותן כיף לבומי', sound: 'clap' },
  { id: 'wave',  pose: 'wave',     cmd: 'נופף לשלום!',          word: 'שלום',    phrase: 'שלום שלום',    sentence: 'אליה אומר שלום' },
];

function setup(ctx: Ctx): { guide: Actor; eliya: Actor } {
  ctx.bg(jungleBG());
  const guide = ctx.addGuide(420, 850, 480);
  const eliya = ctx.addEliya(1000, 850, 340);
  eliya.face(-1);
  return { guide, eliya };
}

async function playSound(ctx: Ctx, m: Move, times = 3) {
  if (!m.sound) return;
  for (let i = 0; i < times; i++) { sfx(m.sound); await ctx.sleep(420); }
}

// ---------- Activity 1: copy Boomi ----------
async function copyMe(ctx: Ctx): Promise<void> {
  await swap(ctx);
  const { guide, eliya } = setup(ctx);
  playMusic('jungle');
  guide.pose('wave');
  await ctx.say(`${ctx.name}, איזה כיף שבאת לג׳ונגל!`);
  await ctx.say('אני עושה, ואז אתה עושה. מוכן?');
  let moves = shuffle(MOVES).slice(0, store.settings.roundsPerActivity);
  // "stand up" only makes sense after "sit"
  moves = moves.filter((m) => m.id !== 'stand');
  const si = moves.findIndex((m) => m.id === 'sit');
  if (si >= 0) moves.splice(si + 1, 0, MOVES.find((m) => m.id === 'stand')!);

  for (const m of moves) {
    pauseMusic(false);
    guide.pose(m.pose);
    const snd = playSound(ctx, m);
    await ctx.say(m.cmd);
    await snd;
    // Freeze the music and give Eliya time to do it in the real world.
    pauseMusic(true);
    guide.pose(m.id === 'sit' ? 'sit' : 'idle');
    await ctx.say('עכשיו אתה!');
    const r = await ctx.turn({
      targets: [eliya.el], word: m.word,
      tip: 'עשו את התנועה ביחד איתו, בעולם האמיתי. לחיצה על אליה – והדמות עושה את זה.',
      remodel: async () => { guide.pose(m.pose); await ctx.say(m.cmd); guide.pose('idle'); },
    });
    pauseMusic(false);
    eliya.pose(m.pose);
    if (m.id !== 'sit') guide.pose(m.pose);
    if (m.id === 'five') { await ctx.sleep(500); sfx('clap'); burst({ x: 720, y: 420 }, 14); }
    await playSound(ctx, m, 2);
    await expand(ctx, { text: m.word, phrase: m.phrase, sentence: m.sentence.replace('אליה', ctx.name) }, r);
    if (m.id !== 'sit') { eliya.pose('idle'); guide.pose('idle'); }
    await ctx.praise({ x: 1000, y: 420 });
  }
  eliya.pose('idle'); guide.pose('idle');
}

// ---------- Activity 2: freeze dance with "more" ----------
const SONG: { line: string; pose: Pose; sound?: 'boing' | 'clap' }[] = [
  { line: 'קופצים וקופצים,', pose: 'jump', sound: 'boing' },
  { line: 'ידיים מרימים,', pose: 'raise' },
  { line: 'מוחאים כפיים,', pose: 'clap', sound: 'clap' },
  { line: 'ועכשיו עוצרים!', pose: 'stop' },
];

async function freezeDance(ctx: Ctx): Promise<void> {
  await swap(ctx);
  const { guide, eliya } = setup(ctx);
  const dancers: Actor[] = [ctx.addAnimal('monkey', 700, 860, 210), ctx.addAnimal('parrot', 1330, 760, 170), ctx.addAnimal('lion', 1420, 880, 230)];
  const drum = ctx.add(itemSVG('drum'), 640, 600, 150, 150, 'float');
  const all = [guide, eliya, ...dancers];
  await ctx.say('מסיבת ריקודים בג׳ונגל! כשהמוזיקה עוצרת – כולם עוצרים!');
  const rounds = Math.max(2, Math.min(4, store.settings.roundsPerActivity - 1));
  for (let r = 0; r < rounds; r++) {
    playMusic('dance');
    pauseMusic(false);
    for (const s of SONG) {
      all.forEach((a, i) => a.pose(a === guide || a === eliya ? s.pose : (['happy', 'dance', 'talk'] as Pose[])[i % 3]));
      if (s.sound) { sfx(s.sound); }
      await ctx.say(s.line, guide, { rate: 1.05 });
      if (s.sound) sfx(s.sound);
    }
    // Freeze!
    pauseMusic(true);
    all.forEach((a) => a.pose('idle'));
    ctx.root.classList.add('frozen');
    sfx('brake');
    await ctx.sleep(900);
    guide.pose('think');
    await ctx.say(r === 0 ? 'עצרנו! רוצה עוד? מתופפים על התוף – עוד!' : 'עוד?');
    const res = await ctx.turn({
      targets: [drum, eliya.el], word: 'עוד',
      tip: 'חכו. אם הוא מבקש בתנועה, במבט או במילה – זה "עוד". הדגימו: "עוד!"',
      remodel: async () => { guide.pose('point'); await ctx.say('עוד? בוא נתופף!'); },
    });
    ctx.root.classList.remove('frozen');
    sfx('drum'); burst({ x: 640, y: 520 }, 10, 'star');
    await expand(ctx, { text: 'עוד!', phrase: 'עוד ריקוד!', sentence: 'אני רוצה עוד ריקוד!' }, res);
  }
  pauseMusic(false);
  playMusic('jungle');
  all.forEach((a) => a.pose('dance'));
  await ctx.praise(undefined, 'איזה רקדן אתה!');
  all.forEach((a) => a.pose('idle'));
}

// ---------- Activity 3: jungle walk – go / stop / hello ----------
async function jungleWalk(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(jungleBG());
  const guide = ctx.addGuide(150, 870, 400);
  const eliya = ctx.addEliya(320, 860, 300);
  const spots: { x: number; animal: AnimalId }[] = shuffle([
    { x: 760, animal: 'monkey' as AnimalId }, { x: 760, animal: 'parrot' as AnimalId }, { x: 760, animal: 'lion' as AnimalId },
  ]).slice(0, 3).map((s, i) => ({ ...s, x: 640 + i * 340 }));
  const bushes = spots.map((s) => ctx.add(`<svg viewBox="0 0 200 140" overflow="visible"><path d="M10 136 q-14 -56 30 -70 q6 -50 60 -46 q48 -14 64 30 q46 4 34 86z" fill="#2fae4f" stroke="#3b2416" stroke-width="4" stroke-linejoin="round"/><path d="M50 90 q20 -24 46 -6 M110 64 q20 -16 40 6" stroke="#27984a" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`, s.x, 880, 240, 170, 'bush-hide'));
  await ctx.say(`${ctx.name}, יוצאים לטיול בג׳ונגל! לוחצים על ${ctx.name} – והולכים.`);
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    guide.pose('point');
    await ctx.say('לך!');
    guide.pose('idle');
    await ctx.turn({ targets: [eliya.el], word: 'לך', tip: 'אפשר לצעוד יחד במקום ולומר "הולכים, הולכים..."', remodel: async () => { await ctx.say('לך! הולכים!'); } });
    sfx('stomp');
    await eliya.moveTo(s.x - 190, 860, 1500);
    eliya.pose('stop');
    sfx('brake');
    await ctx.say('עצור!');
    bushes[i].classList.add('wiggle');
    sfx('squeak');
    await ctx.say('מי מסתתר בשיח?');
    await ctx.turn({ targets: [bushes[i]], word: 'מי', tip: 'תנו לו לגלות. "מי זה?" ולחכות.' });
    bushes[i].classList.remove('wiggle');
    const a = ctx.addAnimal(s.animal, s.x, 780, s.animal === 'parrot' ? 170 : 210);
    a.el.classList.add('reveal');
    a.pose('happy', 1500);
    sfx('pop');
    const name = s.animal === 'monkey' ? 'קוף' : s.animal === 'lion' ? 'אריה' : 'תוכי';
    await ctx.say(`${name}!`);
    await ctx.say(`${s.animal === 'monkey' ? 'אוּ אוּ אָה!' : s.animal === 'lion' ? 'רוֹאָאָר!' : 'קְרָה קְרָה!'}`, a, { pitch: s.animal === 'lion' ? 0.6 : 1.5 });
    eliya.pose('wave');
    await ctx.say(`בוא נגיד לו שלום! נופפים: שלום ${name}!`);
    const r = await ctx.turn({ targets: [a.el, eliya.el], word: 'שלום', tip: 'נופפו יחד לשלום. גם נפנוף בלי מילים זה מעולה.' });
    a.pose('happy', 1200);
    eliya.pose('wave', 1200);
    await expand(ctx, { text: 'שלום!', phrase: `שלום ${name}!`, sentence: `שלום ${name}, מה שלומך?` }, r);
    eliya.pose('idle');
  }
  guide.pose('celebrate', 1500);
  await ctx.say('איזה טיול! פגשנו חברים חדשים בג׳ונגל!');
  pick([0]);
}

export const JUNGLE: WorldDef = {
  id: 'jungle',
  name: 'ג׳ונגל הריקודים',
  music: 'jungle',
  bg: jungleBG,
  activities: [
    { id: 'copy', title: 'חקו את בומי', run: copyMe },
    { id: 'freeze', title: 'ריקוד עצור', run: freezeDance },
    { id: 'walk', title: 'טיול בג׳ונגל', run: jungleWalk },
  ],
  wordFilter: (w) => ['קוף', 'אריה', 'בננה', 'תוף', 'כדור'].includes(w.text),
};

void W;
