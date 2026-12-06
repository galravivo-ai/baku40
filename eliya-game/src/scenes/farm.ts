// World 2 – the Talking Animal Farm: animal names, sounds, feeding, hide & seek.

import { burst, draggable, hit, pick, shuffle, swap, type Actor, type Ctx } from '../core/game';
import { sfx } from '../core/audio';
import { activeWords, store } from '../core/storage';
import { farmBG } from '../art/scenery';
import { itemSVG } from '../art/props';
import { ANIMAL_INFO, type AnimalId } from '../art/animals';
import { expand, type WorldDef } from './common';

type FarmAnimal = keyof typeof ANIMAL_INFO;
const FARM: FarmAnimal[] = ['dog', 'cat', 'cow', 'duck', 'horse', 'sheep', 'monkey', 'lion'];
const PITCH: Record<FarmAnimal, number> = { dog: 1.3, cat: 1.7, cow: 0.5, duck: 1.8, horse: 1.1, sheep: 1.5, monkey: 1.6, lion: 0.5 };

/** Animals from the parent's focus words come first. */
function preferred(n: number): FarmAnimal[] {
  const focus = activeWords().map((w) => FARM.find((a) => ANIMAL_INFO[a].name === w.text)).filter(Boolean) as FarmAnimal[];
  const rest = shuffle(FARM.filter((a) => !focus.includes(a)));
  return [...shuffle(focus), ...rest].slice(0, n);
}

/** masculine / feminine form for the animal */
const g = (a: FarmAnimal, m: string, f: string) => (ANIMAL_INFO[a].fem ? f : m);

function animalWord(a: FarmAnimal) {
  const i = ANIMAL_INFO[a];
  return { text: i.name, phrase: i.verb, sentence: i.verbFast };
}

async function animalSpeaks(ctx: Ctx, actor: Actor, a: FarmAnimal) {
  actor.pose('talk');
  sfx('squeak');
  await ctx.say(ANIMAL_INFO[a].sound, actor, { pitch: PITCH[a] });
  actor.pose('idle');
}

/** Level-based modelling: "כלב" → "כלב רץ" → "הכלב רץ מהר", with the matching action. */
async function modelAnimal(ctx: Ctx, actor: Actor, a: FarmAnimal) {
  const lv = store.settings.level;
  const w = animalWord(a);
  const act = /רץ|הולכת/.test(w.phrase) ? 'run' : /קופץ/.test(w.phrase) ? 'jump' : /אוכלת/.test(w.phrase) ? 'eat' : /ישן/.test(w.phrase) ? 'sleep' : 'happy';
  actor.pose(act as 'run');
  await ctx.say(lv >= 3 ? w.sentence : lv === 2 ? w.phrase : w.text + '!');
  await ctx.sleep(600);
  actor.pose('idle');
}

// ---------- Activity 1: who makes the sound? ----------
async function whoSays(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(farmBG());
  const guide = ctx.addGuide(230, 870, 430);
  const targets = preferred(store.settings.roundsPerActivity);
  await ctx.say(`${ctx.name}, ברוך הבא לחווה! החיות פה מדברות. בוא נשמע!`);
  for (const t of targets) {
    const other = pick(FARM.filter((a) => a !== t));
    const pair = shuffle([t, other]);
    const actors = pair.map((a, i) => {
      const ac = ctx.addAnimal(a, 700 + i * 480, 840, 280);
      ac.el.classList.add('pop-in');
      return ac;
    });
    sfx('pop');
    await ctx.sleep(500);
    guide.pose('think');
    await ctx.say('שומעים? מי אומר...');
    sfx('ding');
    await ctx.say(ANIMAL_INFO[t].sound, 'none', { pitch: PITCH[t] });
    guide.pose('idle');
    let r = await ctx.turn({
      targets: actors.map((a) => a.el), word: ANIMAL_INFO[t].name,
      tip: 'אפשר להצביע, לבחור או לחקות את הקול. כל בחירה מקבלת תגובה טובה.',
      remodel: async () => { await ctx.say(`מי אומר ${ANIMAL_INFO[t].sound}`); },
    });
    if (r.via === 'tap' && pair[r.index] !== t) {
      // Not a mistake – the chosen animal answers with its own sound.
      const o = pair[r.index];
      const oa = actors[r.index];
      await animalSpeaks(ctx, oa, o);
      await ctx.say(`זה ${ANIMAL_INFO[o].name}! ${ANIMAL_INFO[o].def} ${g(o, 'אומר', 'אומרת')} ${ANIMAL_INFO[o].sound} ומי אומר ${ANIMAL_INFO[t].sound}`);
      const ti = pair.indexOf(t);
      actors[ti].pose('happy');
      r = await ctx.turn({ targets: [actors[ti].el], word: ANIMAL_INFO[t].name, tip: 'אם צריך – הצביעו יחד על החיה.' });
    }
    const ta = actors[pair.indexOf(t)];
    burst({ x: ta.x, y: ta.y - 200 }, 12);
    await animalSpeaks(ctx, ta, t);
    await ctx.say(`${ANIMAL_INFO[t].name}! ${ANIMAL_INFO[t].def} ${g(t, 'אומר', 'אומרת')} ${ANIMAL_INFO[t].sound}`);
    await modelAnimal(ctx, ta, t);
    // The animal invites imitation (only if he wants to).
    ta.pose('talk');
    await ctx.say(`בוא תעשה כמוני: ${ANIMAL_INFO[t].sound}`, ta, { pitch: PITCH[t] });
    const r2 = await ctx.turn({ targets: [ta.el], word: ANIMAL_INFO[t].name, tip: 'חקו את הקול יחד, בכיף. לא חובה לחקות.' });
    ta.pose('happy', 1000);
    if (r2.marks.length) await expand(ctx, animalWord(t), r2);
    await ctx.praise();
    actors.forEach((a) => a.remove());
  }
}

// ---------- Activity 2: feeding time ----------
async function feeding(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(farmBG());
  const guide = ctx.addGuide(180, 880, 400);
  const chosen = preferred(3).filter((a, i, arr) => arr.findIndex((b) => ANIMAL_INFO[b].food === ANIMAL_INFO[a].food) === i);
  while (chosen.length < 3) { const c = pick(FARM.filter((a) => !chosen.includes(a) && !chosen.some((b) => ANIMAL_INFO[b].food === ANIMAL_INFO[a].food))); if (!c) break; chosen.push(c); }
  const animals = chosen.map((a, i) => ({ id: a, actor: ctx.addAnimal(a, 560 + i * 380, 640, 260) }));
  const foods = shuffle(chosen.map((a) => ANIMAL_INFO[a].food));
  const tray = foods.map((f, i) => ({ food: f, el: ctx.add(itemSVG(f), 650 + i * 280, 880, 140, 140, '') }));
  await ctx.say('החיות רעבות! בוא נאכיל אותן.');
  const order = shuffle(animals).slice(0, Math.min(animals.length, store.settings.roundsPerActivity));
  for (const target of order) {
    const info = ANIMAL_INFO[target.id];
    target.actor.pose('happy');
    await ctx.say(`${info.def} ${g(target.id, 'רעב', 'רעבה')}! בוא ניתן ל${info.name} ${info.foodName}.`);
    target.actor.pose('idle');
    let fedTarget = false;
    let resolveFed!: () => void;
    const fed = new Promise<void>((r) => { resolveFed = r; });
    const offs = tray.map((t) => draggable(t.el, {
      tapTo: () => {
        const who = animals.find((a) => ANIMAL_INFO[a.id].food === t.food);
        return who ? { x: who.actor.x, y: who.actor.y - 120 } : null;
      },
      onDrop: async (x, y) => {
        const who = animals.find((a) => hit(a.actor.el, x, y, 30));
        if (!who) return false;
        const winfo = ANIMAL_INFO[who.id];
        if (winfo.food !== t.food) {
          who.actor.pose('no', 1200);
          sfx('squeak');
          void ctx.say(`${winfo.def} לא ${g(who.id, 'רוצה', 'רוצה')} ${foodName(t.food)}. ${g(who.id, 'הוא', 'היא')} רוצה ${winfo.foodName}!`).catch(() => {});
          return false;
        }
        t.el.style.visibility = 'hidden';
        who.actor.pose('eat');
        sfx('munch'); setTimeout(() => sfx('munch'), 450);
        burst({ x: who.actor.x, y: who.actor.y - 150 }, 10, 'heart');
        setTimeout(() => {
          who.actor.pose('happy', 900);
          // put the food back on the tray for "more"
          t.el.style.transition = 'none';
          t.el.style.left = `${(650 + tray.indexOf(t) * 280) - 70}px`;
          t.el.style.top = `${880 - 140}px`;
          t.el.style.visibility = 'visible';
          t.el.classList.add('pop-in');
        }, 1300);
        if (who === target) { fedTarget = true; resolveFed(); }
        else void ctx.say(`גם ${winfo.def} ${g(who.id, 'היה רעב', 'הייתה רעבה')}! יאמי!`).catch(() => {});
        return true;
      },
    }));
    await ctx.turn({ until: fed, targets: [], word: info.foodName, tip: `תנו לו לבחור את האוכל ולגרור (או ללחוץ). אמרו: "${info.foodName}!"`, remodel: async () => { await ctx.say(`${info.def} רוצה ${info.foodName}.`); } });
    await ctx.sleep(1400);
    if (fedTarget) {
      await ctx.say('יאמי! טעים!', target.actor, { pitch: PITCH[target.id] });
      await ctx.say(`${info.def} ${g(target.id, 'אוכל', 'אוכלת')} ${info.foodName}. טעים!`);
    }
    offs.forEach((f) => f());
    // "More" opportunity.
    target.actor.pose('talk');
    await ctx.say('עוד!', target.actor, { pitch: PITCH[target.id] });
    await ctx.say(`${info.def} רוצה עוד? עוד ${info.foodName}?`);
    const more = await ctx.turn({ targets: tray.filter((t) => t.food === info.food).map((t) => t.el), word: 'עוד', tip: 'הזדמנות ל"עוד": חכו לבקשה – מילה, הצבעה או תנועה.' });
    target.actor.pose('eat'); sfx('munch');
    await expand(ctx, { text: 'עוד!', phrase: `עוד ${info.foodName}!`, sentence: `${info.def} רוצה עוד ${info.foodName}` }, more);
    target.actor.pose('happy', 800);
    await ctx.praise({ x: target.actor.x, y: 360 });
    guide.pose('idle');
  }
}

function foodName(f: string): string {
  return ({ bone: 'עצם', fish: 'דג', hay: 'עשב', bread: 'לחם', carrot: 'גזר', banana: 'בננה' } as Record<string, string>)[f] ?? f;
}

// ---------- Activity 3: who is hiding? ----------
function hideSpot(kind: 'door' | 'bush' | 'hay'): string {
  const S = 'stroke="#3b2416" stroke-width="5" stroke-linejoin="round"';
  if (kind === 'door') return `<svg viewBox="0 0 260 300" overflow="visible"><rect x="10" y="10" width="240" height="290" rx="12" fill="#8a2a22" ${S}/>
    <g class="door-l" style="transform-box:fill-box;transform-origin:0% 50%;transition:transform .6s"><rect x="18" y="18" width="112" height="282" fill="#e2463c" ${S}/><path d="M18 18 l112 282 M130 18 l-112 282" stroke="#fff" stroke-width="8"/></g>
    <g class="door-r" style="transform-box:fill-box;transform-origin:100% 50%;transition:transform .6s"><rect x="130" y="18" width="112" height="282" fill="#e2463c" ${S}/><path d="M130 18 l112 282 M242 18 l-112 282" stroke="#fff" stroke-width="8"/></g></svg>`;
  if (kind === 'bush') return `<svg viewBox="0 0 260 240" overflow="visible"><path d="M10 236 q-16 -80 40 -100 q0 -80 80 -76 q70 -20 90 50 q60 10 30 126z" fill="#3fbf5f" ${S}/><path d="M60 170 q30 -30 60 -6 M140 120 q30 -20 56 6" stroke="#2fae4f" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="140" r="9" fill="#ff4d7a"/><circle cx="190" cy="170" r="9" fill="#ffd23f"/><circle cx="140" cy="90" r="9" fill="#ff4d7a"/></svg>`;
  return `<svg viewBox="0 0 260 220" overflow="visible"><path d="M10 216 q0 -150 120 -170 q120 20 120 170z" fill="#f2c94c" ${S}/>
    <path d="M40 200 q20 -80 90 -130 M90 210 q10 -70 50 -150 M150 210 q0 -60 -10 -140 M200 200 q-20 -70 -60 -130" stroke="#d9a520" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
}

async function hideAndSeek(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(farmBG());
  const guide = ctx.addGuide(200, 880, 420);
  const kinds: ('door' | 'bush' | 'hay')[] = ['door', 'bush', 'hay'];
  const who = preferred(3);
  const xs = [620, 1000, 1380];
  const spots = kinds.map((k, i) => ({ kind: k, animal: who[i], el: ctx.add(hideSpot(k), xs[i], 860, 280, k === 'door' ? 320 : 260, 'hide-spot'), found: false }));
  await ctx.say('מישהו מסתתר! בוא נגלה מי. לוחצים – ומגלים!');
  for (let n = 0; n < spots.length; n++) {
    const left = spots.filter((s) => !s.found);
    left.forEach((s) => s.el.classList.add('wiggle'));
    sfx('squeak');
    const r = await ctx.turn({ targets: left.map((s) => s.el), word: 'מי', tip: 'שאלו בהתלהבות "מי שם?" וחכו. אל תמהרו.', remodel: async () => { await ctx.say('מי מסתתר? בוא נפתח!'); } });
    left.forEach((s) => s.el.classList.remove('wiggle'));
    const s = r.via === 'tap' ? left[r.index] : left[0];
    s.found = true;
    if (s.kind === 'door') {
      sfx('door');
      (s.el.querySelector('.door-l') as SVGGElement).style.transform = 'scaleX(.15)';
      (s.el.querySelector('.door-r') as SVGGElement).style.transform = 'scaleX(.15)';
    } else {
      sfx('swish');
      s.el.style.transition = 'transform .5s';
      s.el.style.transform = `translateX(${s.kind === 'bush' ? -170 : 170}px) translateY(40px) rotate(${s.kind === 'bush' ? -8 : 8}deg) scale(.8)`;
    }
    const a = ctx.addAnimal(s.animal as AnimalId, xs[spots.indexOf(s)], 850, 240);
    a.el.classList.add('reveal');
    a.el.style.zIndex = '6';
    s.el.style.zIndex = '2';
    await ctx.sleep(400);
    await animalSpeaks(ctx, a, s.animal);
    await ctx.say(`${ANIMAL_INFO[s.animal].name}! מצאנו ${ANIMAL_INFO[s.animal].name}!`);
    await modelAnimal(ctx, a, s.animal);
    await ctx.say(`בוא נעשה כמו ה${ANIMAL_INFO[s.animal].name}: ${ANIMAL_INFO[s.animal].sound}`);
    const im = await ctx.turn({ targets: [a.el], word: ANIMAL_INFO[s.animal].name, tip: 'חקו יחד את החיה – קול או תנועה. לא צריך לדרוש.' });
    a.pose('happy', 1200);
    if (im.marks.length) await expand(ctx, animalWord(s.animal), im);
    await ctx.praise({ x: a.x, y: 400 });
  }
  guide.pose('celebrate', 1500);
  await ctx.say('מצאנו את כולם!');
}

export const FARM_WORLD: WorldDef = {
  id: 'farm',
  name: 'חוות החיות המדברות',
  music: 'farm',
  bg: farmBG,
  activities: [
    { id: 'sound', title: 'מי עושה את הקול?', run: whoSays },
    { id: 'hide', title: 'מי מסתתר?', run: hideAndSeek },
    { id: 'feed', title: 'מאכילים את החיות', run: feeding },
  ],
  wordFilter: (w) => FARM.some((a) => ANIMAL_INFO[a].name === w.text) || ['לחם', 'בננה', 'תפוח', 'מים'].includes(w.text),
};
