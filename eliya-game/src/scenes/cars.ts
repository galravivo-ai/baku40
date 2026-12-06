// World 3 – Car City: go/stop, open/close, more, fast/slow, big/small.

import { burst, swap, type Ctx } from '../core/game';
import { sfx } from '../core/audio';
import { store } from '../core/storage';
import { cityBG } from '../art/scenery';
import { carSVG, carWashSVG, garageSVG, gateSVG, pumpSVG, trafficLightSVG, truckSVG } from '../art/vehicles';
import { animalSVG } from '../art/animals';
import { itemSVG } from '../art/props';
import { expand, type WorldDef } from './common';

const OUTL = 'stroke="#3b2416" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const BTN = {
  go: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#30c85a" ${OUTL}/><circle cx="60" cy="60" r="54" fill="url(#gHi)"/><path d="M46 34 L88 60 L46 86z" fill="#fff" ${OUTL}/></svg>`,
  stop: `<svg viewBox="0 0 120 120"><path d="M38 6 h44 l32 32 v44 l-32 32 h-44 l-32 -32 v-44z" fill="#ef3e36" ${OUTL}/><path d="M38 6 h44 l32 32 v44 l-32 32 h-44 l-32 -32 v-44z" fill="url(#gHi)"/><rect x="28" y="50" width="64" height="20" rx="6" fill="#fff"/></svg>`,
  horn: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#ffc93c" ${OUTL}/><circle cx="60" cy="60" r="54" fill="url(#gHi)"/><path d="M28 50 h18 l28 -18 v56 l-28 -18 h-18z" fill="#fff" ${OUTL}/><path d="M84 46 q8 14 0 28 M94 38 q14 22 0 44" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
  hose: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#5ab8ff" ${OUTL}/><path d="M30 80 q0 -40 40 -40 h16 v-8 h12 v28 h-12 v-8 h-16 q-20 0 -20 28z" fill="#ffd23f" ${OUTL}/><circle cx="104" cy="44" r="5" fill="#fff"/><circle cx="110" cy="56" r="4" fill="#fff"/></svg>`,
  rabbit: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#ff7ab0" ${OUTL}/><ellipse cx="46" cy="36" rx="9" ry="22" fill="#fff" ${OUTL}/><ellipse cx="72" cy="36" rx="9" ry="22" fill="#fff" ${OUTL}/><circle cx="60" cy="72" r="24" fill="#fff" ${OUTL}/><circle cx="52" cy="68" r="3.5" fill="#3b2416"/><circle cx="68" cy="68" r="3.5" fill="#3b2416"/><ellipse cx="60" cy="78" rx="4" ry="3" fill="#ff7ab0"/><path d="M84 92 l14 6 M84 84 l16 -2" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
  snail: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#9be15d" ${OUTL}/><path d="M22 88 h70 q10 0 10 -10 v-22 q0 -4 -4 -2 l-6 8 v8 h-70z" fill="#ffd9a0" ${OUTL}/><circle cx="56" cy="62" r="24" fill="#c97a3a" ${OUTL}/><path d="M56 62 m-12 0 a12 12 0 1 1 12 12 a6 6 0 1 1 -6 -6" fill="none" stroke="#3b2416" stroke-width="4"/><path d="M94 52 l4 -16 M100 54 l10 -12" stroke="#3b2416" stroke-width="4" stroke-linecap="round"/></svg>`,
};

function roundBtn(ctx: Ctx, svg: string, x: number, y: number, size = 150): HTMLElement {
  const b = ctx.add(svg, x, y, size, size, 'tappable', 'center');
  b.style.zIndex = '12';
  return b;
}

function slide(el: HTMLElement, x: number, ms: number) {
  el.style.transition = `left ${ms}ms linear`;
  el.style.left = `${x - el.offsetWidth / 2}px`;
}

// ---------- Activity 1: driving ----------
async function drive(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(cityBG());
  const guide = ctx.addGuide(140, 640, 330);
  const look = store.settings.look;
  // Choose a car
  const c1 = ctx.add(carSVG('#ff4d4d'), 560, 820, 360, 192, 'pop-in');
  const c2 = ctx.add(carSVG('#2f7de1', undefined, 'sport'), 1060, 820, 360, 192, 'pop-in');
  await ctx.say(`${ctx.name}, איזה אוטו אתה רוצה? האדום או הכחול?`);
  const pickR = await ctx.turn({ targets: [c1, c2], word: 'אוטו', tip: 'תנו לו לבחור. אם אמר צבע או הצביע – מעולה. "אוטו אדום!"' });
  const red = pickR.index !== 1;
  await ctx.say(red ? 'אוטו אדום! יופי!' : 'אוטו כחול! מכונית מרוץ!');
  c1.remove(); c2.remove();
  const car = ctx.add(carSVG(red ? '#ff4d4d' : '#2f7de1', look, red ? 'car' : 'sport'), 560, 820, 380, 203, 'pop-in');
  car.style.zIndex = '6';
  sfx('engine');
  const go = roundBtn(ctx, BTN.go, 1480, 300);
  const stop = roundBtn(ctx, BTN.stop, 1480, 470);
  const horn = roundBtn(ctx, BTN.horn, 1480, 640, 130);
  let driving = false;
  const setDriving = (on: boolean) => {
    driving = on;
    ctx.root.classList.toggle('road-moving', on);
    car.classList.toggle('driving', on);
    if (on) sfx('engine'); else sfx('brake');
  };
  // Free play buttons (always work).
  horn.addEventListener('pointerdown', () => { sfx('horn'); burst({ x: 1480, y: 640 }, 6, 'star'); });
  stop.addEventListener('pointerdown', () => { if (driving) setDriving(false); });
  go.addEventListener('pointerdown', () => { if (!driving) setDriving(true); });

  await ctx.say('לוחצים על הכפתור הירוק – ונוסעים!');
  const r0 = await ctx.turn({ targets: [go], word: 'סע', tip: 'הדגימו "סע!" כשהוא לוחץ. אפשר גם "בְּרְרְרְם!"' });
  setDriving(true);
  await expand(ctx, { text: 'סע!', phrase: 'נוסעים מהר!', sentence: 'האוטו נוסע על הכביש' }, r0);
  await ctx.sleep(1200);

  const events = ['light', 'gate', 'pump', 'duck', 'speed'].slice(0, Math.max(3, Math.min(5, store.settings.roundsPerActivity)));
  for (const ev of events) {
    if (!driving) setDriving(true);
    if (ev === 'light') {
      const tl = ctx.add(trafficLightSVG(), 1800, 650, 110, 330);
      tl.classList.add('red');
      slide(tl, 1050, 1800);
      await ctx.sleep(1800);
      setDriving(false);
      await ctx.say('אור אדום! עוצרים.');
      await ctx.sleep(1800);
      tl.classList.remove('red'); tl.classList.add('green'); sfx('ding');
      await ctx.say('אור ירוק! סע!');
      const r = await ctx.turn({ targets: [go], word: 'סע', tip: 'חכו שילחץ. אפשר להגיד יחד "אחת, שתיים... סע!"' });
      setDriving(true);
      if (r.marks.length) await expand(ctx, { text: 'סע!', phrase: 'סע מהר!', sentence: 'האוטו נוסע באור ירוק' }, r);
      slide(tl, -200, 1600);
      await ctx.sleep(1600); tl.remove();
    }
    if (ev === 'gate') {
      const gate = ctx.add(gateSVG(), 1900, 840, 380, 232);
      slide(gate, 1000, 1800);
      await ctx.sleep(1800);
      setDriving(false);
      await ctx.say('השער סגור. בוא נפתח!');
      const r = await ctx.turn({ targets: [gate], word: 'פתח', tip: 'קבלו מילה, מחווה או לחיצה. הדגימו: "פתח!"', remodel: async () => { await ctx.say('פתח את השער!'); } });
      sfx('door');
      (gate.querySelector('.gate-arm') as SVGGElement).style.cssText += ';transition:transform .8s;transform:rotate(-80deg)';
      await ctx.sleep(800);
      await ctx.say('פתוח!');
      if (r.marks.length) await expand(ctx, { text: 'פתח!', phrase: 'השער פתוח!', sentence: 'פתחנו את השער' }, r);
      await ctx.say('סע!');
      await ctx.turn({ targets: [go], word: 'סע', tip: 'שימו לב אם הוא יוזם "סע" לבד – סמנו "אמר לבד".' });
      setDriving(true);
      slide(gate, -300, 1600);
      await ctx.sleep(1600); gate.remove();
    }
    if (ev === 'pump') {
      const pump = ctx.add(pumpSVG(), 1900, 650, 170, 276);
      slide(pump, 1000, 1800);
      await ctx.sleep(1800);
      setDriving(false);
      await ctx.say('האוטו צמא! צריך דלק. לוחצים על המשאבה.');
      await ctx.turn({ targets: [pump], word: 'דלק', tip: 'אפשר לשחק יחד "גלוג גלוג גלוג".' });
      const fill = pump.querySelector('.pump-fill') as SVGRectElement;
      sfx('fuel'); fill.style.transition = 'width 1s'; fill.setAttribute('width', '25');
      await ctx.sleep(1100);
      await ctx.say('עוד?');
      const more = await ctx.turn({ targets: [pump], word: 'עוד', tip: 'חכו לבקשה ל"עוד" – כל תגובה נחשבת.', remodel: async () => { await ctx.say('עוד דלק?'); } });
      sfx('fuel'); fill.setAttribute('width', '50');
      await expand(ctx, { text: 'עוד!', phrase: 'עוד דלק!', sentence: 'האוטו רוצה עוד דלק' }, more);
      await ctx.say('מלא! סע!');
      await ctx.turn({ targets: [go], word: 'סע' });
      setDriving(true);
      slide(pump, -300, 1600);
      await ctx.sleep(1600); pump.remove();
    }
    if (ev === 'duck') {
      await ctx.sleep(800);
      setDriving(false);
      const duck = ctx.add(animalSVG('duck'), 1060, 600, 170, 170, 'actor pose-happy');
      duck.style.transition = 'top 1.4s ease-in-out';
      requestAnimationFrame(() => { duck.style.top = `${820 - 170}px`; });
      await ctx.sleep(1400);
      await ctx.say('גַּע גַּע!', 'none', { pitch: 1.8 });
      await ctx.say('ברווז על הכביש! בוא נצפצף: טוּט טוּט!');
      const r = await ctx.turn({ targets: [horn], word: 'טוט', tip: 'צפצפו יחד בקול: "טוּט טוּט!" – משחק קולות זה מצוין.' });
      sfx('horn');
      if (r.marks.length) await expand(ctx, { text: 'טוּט טוּט!', phrase: 'זוז ברווז!', sentence: 'הברווז הולך מהכביש' }, r);
      duck.style.top = `${560 - 170}px`;
      await ctx.say('גַּע גַּע! להתראות!', 'none', { pitch: 1.8 });
      await ctx.sleep(600);
      duck.remove();
      await ctx.say('סע!');
      await ctx.turn({ targets: [go], word: 'סע' });
      setDriving(true);
    }
    if (ev === 'speed') {
      await ctx.sleep(600);
      setDriving(false);
      const fast = roundBtn(ctx, BTN.rabbit, 820, 420, 170);
      const slow = roundBtn(ctx, BTN.snail, 1100, 420, 170);
      fast.classList.add('pop-in'); slow.classList.add('pop-in');
      await ctx.say('איך נוסעים? מהר כמו ארנב, או לאט כמו חילזון?');
      const r = await ctx.turn({ targets: [fast, slow], word: 'מהר/לאט', tip: 'תנו לו לבחור. "מהר!" או "לאט..." – בקול מתאים.' });
      const isFast = r.index !== 1;
      fast.remove(); slow.remove();
      setDriving(true);
      const dash = ctx.root.querySelector('.road-dash') as SVGGElement | null;
      if (dash) dash.style.animationDuration = isFast ? '.35s' : '2.4s';
      car.querySelectorAll<SVGGElement>('.wheel').forEach((w) => { w.style.animationDuration = isFast ? '.2s' : '1.4s'; });
      await ctx.say(isFast ? 'מהר! מהר! מהר!' : 'לאט... לאט... לאט...', ctx.guide, { rate: isFast ? 1.25 : 0.7 });
      await expand(ctx, isFast ? { text: 'מהר!', phrase: 'נוסעים מהר!', sentence: 'האוטו נוסע מהר מאוד' } : { text: 'לאט', phrase: 'נוסעים לאט', sentence: 'האוטו נוסע לאט לאט' }, r);
      await ctx.sleep(1500);
      if (dash) dash.style.animationDuration = '';
      car.querySelectorAll<SVGGElement>('.wheel').forEach((w) => { w.style.animationDuration = ''; });
    }
  }
  setDriving(false);
  guide.pose('celebrate', 1500);
  await ctx.praise({ x: 560, y: 560 }, 'איזה נהג מעולה!');
}

// ---------- Activity 2: car wash ----------
async function carWash(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(cityBG());
  const guide = ctx.addGuide(170, 880, 420);
  ctx.add(carWashSVG(), 820, 880, 600, 415);
  const car = ctx.add(carSVG('#ffc93c', store.settings.look), 820, 860, 440, 235);
  car.style.zIndex = '3';
  const muds: HTMLElement[] = [];
  const spots = [[640, 720, 70], [720, 680, 54], [820, 740, 80], [930, 700, 60], [1000, 760, 50], [760, 790, 46]];
  for (const [x, y, r] of spots) {
    const m = document.createElement('div');
    m.className = 'mud';
    Object.assign(m.style, { left: `${x - r / 2}px`, top: `${y - r / 2}px`, width: `${r}px`, height: `${r * 0.8}px`, zIndex: '7' });
    ctx.root.appendChild(m);
    muds.push(m);
  }
  const hose = roundBtn(ctx, BTN.hose, 1350, 420, 160);
  const sponge = ctx.add(itemSVG('sponge'), 1350, 720, 150, 150);
  sponge.style.zIndex = '15';
  await ctx.say(`אוי! האוטו של ${ctx.name} מלוכלך! בוא נשטוף אותו.`);
  await ctx.say('קודם מים! לוחצים על הצינור.');
  const splash = async () => {
    sfx('splash');
    for (let i = 0; i < 3; i++) { burst({ x: 700 + i * 120, y: 640 }, 8, 'bubble'); await ctx.sleep(150); }
  };
  await ctx.turn({ targets: [hose], word: 'מים', tip: 'הדגימו "מים!" כשהמים יוצאים. "שְׁפְּרִיץ!"' });
  await splash();
  await ctx.say('מים! שפריץ!');
  await ctx.say('עוד מים?');
  const more = await ctx.turn({ targets: [hose], word: 'עוד', tip: 'חכו לבקשה. כל דרך לבקש "עוד" מתקבלת.' });
  await splash();
  await expand(ctx, { text: 'עוד מים!', phrase: 'עוד מים!', sentence: 'שופכים עוד מים על האוטו' }, more);
  await ctx.say('עכשיו סבון! משפשפים עם הספוג על הבוץ.');
  // Rubbing (or tapping) every mud spot.
  let left = muds.length;
  let allClean!: () => void;
  const clean = new Promise<void>((r) => { allClean = r; });
  const wipe = (m: HTMLElement) => {
    if (m.classList.contains('clean')) return;
    m.classList.add('clean'); sfx('bubble');
    burst({ x: m.offsetLeft + m.offsetWidth / 2, y: m.offsetTop }, 6, 'bubble');
    if (--left === 0) allClean();
  };
  muds.forEach((m) => m.addEventListener('pointerdown', (e) => { e.stopPropagation(); wipe(m); }));
  const home = { left: sponge.offsetLeft, top: sponge.offsetTop };
  let drag = false;
  sponge.classList.add('draggable');
  sponge.addEventListener('pointerdown', (e) => { drag = true; sponge.setPointerCapture(e.pointerId); sponge.classList.add('dragging'); e.stopPropagation(); });
  sponge.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const r = (ctx.root.parentElement as HTMLElement).getBoundingClientRect();
    const s = r.width / 1600;
    const x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
    sponge.style.left = `${x - 75}px`; sponge.style.top = `${y - 75}px`;
    muds.forEach((m) => { const mx = m.offsetLeft + m.offsetWidth / 2, my = m.offsetTop + m.offsetHeight / 2; if (Math.hypot(mx - x, my - y) < 80) wipe(m); });
  });
  const release = () => { drag = false; sponge.classList.remove('dragging'); sponge.style.transition = 'left .4s, top .4s'; sponge.style.left = `${home.left}px`; sponge.style.top = `${home.top}px`; setTimeout(() => { sponge.style.transition = ''; }, 420); };
  sponge.addEventListener('pointerup', release);
  sponge.addEventListener('pointercancel', release);
  await ctx.turn({ until: clean, word: 'נקי', tip: 'אפשר לשפשף יחד, או ללחוץ על כתמי הבוץ.', remodel: async () => { await ctx.say('משפשפים... שפשף שפשף!'); } });
  muds.forEach(wipe);
  await splash();
  sfx('sparkle');
  burst({ x: 820, y: 640 }, 18, 'star');
  car.classList.add('driving');
  await ctx.say('נקי! האוטו נקי ומבריק!');
  guide.pose('celebrate', 1500);
  await ctx.praise({ x: 820, y: 500 });
  car.classList.remove('driving');
}

// ---------- Activity 3: big garage, small garage ----------
async function garages(ctx: Ctx): Promise<void> {
  await swap(ctx);
  ctx.bg(cityBG());
  const guide = ctx.addGuide(130, 880, 360);
  const big = ctx.add(garageSVG('big', '#ff9f68'), 560, 640, 460, 329);
  const small = ctx.add(garageSVG('small', '#69b7ff'), 1220, 640, 300, 230);
  const doors = new Map<HTMLElement, boolean>([[big, false], [small, false]]);
  const setDoor = (g: HTMLElement, open: boolean) => {
    const d = g.querySelector('.garage-door') as SVGGElement;
    d.style.cssText = `transform-box:fill-box;transform-origin:50% 0%;transition:transform .7s;transform:scaleY(${open ? 0.05 : 1})`;
    doors.set(g, open);
    sfx('door');
  };
  await ctx.say('יש פה מוסך גדול, ומוסך קטן. בוא נחנה את המכוניות!');
  const list = [
    { kind: 'big' as const, name: 'משאית', html: truckSVG('#2f7de1', '#ff4d7a'), w: 360, h: 180, adj: 'גדולה' },
    { kind: 'small' as const, name: 'אוטו', html: carSVG('#3fbf5f'), w: 220, h: 117, adj: 'קטן' },
    { kind: 'small' as const, name: 'מכונית מרוץ', html: carSVG('#b46cff', undefined, 'sport'), w: 220, h: 117, adj: 'קטנה' },
    { kind: 'big' as const, name: 'משאית', html: truckSVG('#ff8a1f', '#5ab8ff'), w: 360, h: 180, adj: 'גדולה' },
  ].slice(0, Math.max(2, Math.min(4, Math.ceil(store.settings.roundsPerActivity / 1.5))));
  for (const v of list) {
    const el = ctx.add(v.html, -250, 830, v.w, v.h);
    el.style.zIndex = '6';
    el.classList.add('driving');
    sfx('engine');
    slide(el, 880, 1600);
    await ctx.sleep(1600);
    el.classList.remove('driving');
    const fem = v.adj.endsWith('ה');
    await ctx.say(`הנה ${v.name} ${v.adj}! לאיזה מוסך ${fem ? 'היא נכנסת' : 'הוא נכנס'}?`);
    let r = await ctx.turn({ targets: [big, small], word: v.kind === 'big' ? 'גדול' : 'קטן', tip: 'גדול/קטן: אפשר להראות בידיים "גדול!" ו"קטן".' });
    let g = r.index === 1 ? small : big;
    if (v.kind === 'big' && g === small) {
      // Too big – a funny bump, never a failure.
      if (!doors.get(small)) { setDoor(small, true); await ctx.sleep(700); }
      el.style.transition = 'left .8s ease-in';
      el.style.left = `${1220 - v.w / 2 - 120}px`;
      await ctx.sleep(800);
      sfx('boing');
      el.style.transition = 'left .5s cubic-bezier(.3,1.6,.6,1)';
      el.style.left = `${880 - v.w / 2}px`;
      await ctx.say('אופס! המשאית גדולה מדי! המוסך קטן. בוא ננסה את המוסך הגדול!');
      setDoor(small, false);
      r = await ctx.turn({ targets: [big], word: 'גדול' });
      g = big;
    }
    if (!doors.get(g)) {
      await ctx.say('השער סגור. פותחים!');
      setDoor(g, true);
      await ctx.sleep(700);
      await ctx.say('פתוח!');
    }
    const gx = g === big ? 560 : 1220;
    el.classList.add('driving');
    sfx('engine');
    el.style.transition = 'left 1s ease-in-out, top 1s ease-in-out, transform 1s';
    el.style.left = `${gx - v.w / 2}px`;
    el.style.top = `${600 - v.h}px`;
    el.style.transform = 'scale(.8)';
    await ctx.sleep(1000);
    el.classList.remove('driving');
    el.style.zIndex = '1';
    await ctx.say(`${v.name} ${v.adj} במוסך ה${g === big ? 'גדול' : 'קטן'}!`);
    if (r.marks.length) await expand(ctx, { text: g === big ? 'גדול' : 'קטן', phrase: `מוסך ${g === big ? 'גדול' : 'קטן'}`, sentence: `ה${v.name} ${fem ? 'נכנסה' : 'נכנס'} למוסך` }, r);
    await ctx.say('עכשיו סוגרים את השער!');
    const rc = await ctx.turn({ targets: [g], word: 'סגור', tip: 'הדגימו "סגור!" עם תנועת יד.' });
    setDoor(g, false);
    await ctx.sleep(700);
    el.remove();
    await ctx.say('סגור!');
    if (rc.marks.length) await expand(ctx, { text: 'סגור!', phrase: 'השער סגור', sentence: 'סגרנו את השער של המוסך' }, rc);
    await ctx.praise({ x: gx, y: 360 });
  }
  guide.pose('celebrate', 1500);
  await ctx.say('כל המכוניות במוסך. לילה טוב, מכוניות!');
}

export const CARS: WorldDef = {
  id: 'cars',
  name: 'עיר המכוניות',
  music: 'cars',
  bg: cityBG,
  activities: [
    { id: 'drive', title: 'נוסעים בעיר', run: drive },
    { id: 'wash', title: 'שטיפת מכונית', run: carWash },
    { id: 'garage', title: 'מוסך גדול ומוסך קטן', run: garages },
  ],
  wordFilter: (w) => ['אוטו', 'משאית', 'מים', 'כדור'].includes(w.text),
};
