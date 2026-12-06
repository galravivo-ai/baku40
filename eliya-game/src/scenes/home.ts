// Home screen: the illustrated map of the Magic Land, and the sticker album.

import { burst, go, setHud, swap, type Ctx } from '../core/game';
import { jingle, playMusic, sfx } from '../core/audio';
import { startSession, store, type WorldId } from '../core/storage';
import { LANDMARKS, mapBG } from '../art/scenery';
import { STICKERS, stickerHTML, runAdventure, type WorldDef } from './common';
import { JUNGLE } from './jungle';
import { FARM_WORLD } from './farm';
import { CARS } from './cars';
import { openParentArea } from '../parent/dashboard';

const PLAYABLE: Partial<Record<WorldId, WorldDef>> = { jungle: JUNGLE, farm: FARM_WORLD, cars: CARS };

const SPOTS: { id: WorldId; name: string; x: number; y: number; color: string; notes: string[] }[] = [
  { id: 'jungle', name: 'ג׳ונגל הריקודים', x: 420, y: 320, color: '#3fbf5f', notes: ['A4', 'C5', 'E5'] },
  { id: 'farm', name: 'חוות החיות', x: 1180, y: 310, color: '#ff4d4d', notes: ['G4', 'B4', 'D5'] },
  { id: 'cars', name: 'עיר המכוניות', x: 420, y: 700, color: '#2f7de1', notes: ['C5', 'C5', 'G5'] },
  { id: 'feelings', name: 'ממלכת הרגשות', x: 800, y: 190, color: '#b46cff', notes: ['E5', 'G5', 'B5'] },
  { id: 'kitchen', name: 'המטבח הקסום', x: 1210, y: 700, color: '#ff8a1f', notes: ['F4', 'A4', 'C5'] },
  { id: 'home', name: 'הבית של אליה', x: 800, y: 745, color: '#ffc93c', notes: ['D5', 'F5', 'A5'] },
  { id: 'music', name: 'אי המוזיקה', x: 1440, y: 420, color: '#ff4d7a', notes: ['C5', 'E5', 'G5', 'C6'] },
];

let greeted = false;

export function goHome(): void { void go(homeScene, 'home'); }

function hud() {
  setHud({ home: false, onBook: () => void go(stickerBook, 'home'), onParent: () => openParentArea(goHome) });
}

export async function homeScene(ctx: Ctx): Promise<void> {
  hud();
  playMusic('home');
  ctx.bg(mapBG());
  const zzz = '<svg class="zzz" viewBox="0 0 60 60"><text x="6" y="44" font-size="34" font-weight="700" fill="#fff" stroke="#3b2416" stroke-width="2" font-family="Rubik">z</text><text x="30" y="26" font-size="24" font-weight="700" fill="#fff" stroke="#3b2416" stroke-width="2" font-family="Rubik">z</text></svg>';
  const marks = SPOTS.map((s) => {
    const name = s.id === 'home' ? `הבית של ${ctx.name}` : s.name;
    const el = ctx.add(LANDMARKS[s.id] + `<div class="plate" style="--c:${s.color}">${name}</div>${PLAYABLE[s.id] ? '' : zzz}`, s.x, s.y + 90, 230, 196, 'landmark' + (PLAYABLE[s.id] ? '' : ' soon'));
    el.dataset.world = s.id;
    if (!store.settings.worlds[s.id]) el.classList.add('disabled');
    return { spot: s, el };
  });
  const guide = ctx.addGuide(735, 640, 290);
  const eliya = ctx.addEliya(870, 640, 210);
  eliya.face(-1);
  eliya.el.addEventListener('pointerdown', () => { eliya.pose('laugh', 1200); sfx('boing'); });
  guide.el.addEventListener('pointerdown', () => { guide.pose('dance', 1500); sfx('pop'); });

  if (!greeted) {
    greeted = true;
    guide.pose('wave'); eliya.pose('wave');
    await ctx.say(`${ctx.name}, איזה כיף שבאת!`);
    guide.pose('idle'); eliya.pose('idle');
  }
  // Wait for a choice; gently suggest a world if nothing happens for a while.
  for (;;) {
    guide.pose('point');
    await ctx.say('לאן נלך היום?');
    guide.pose('idle');
    const available = marks.filter((m) => !m.el.classList.contains('disabled'));
    const playable = available.filter((m) => PLAYABLE[m.spot.id]);
    const tapP = ctx.tapOnce(available.map((m) => m.el), 'x-none').then((i) => available[i]);
    let choice: (typeof available)[number] | null = null;
    while (!choice) {
      choice = await Promise.race([tapP, ctx.sleep(16000).then(() => null)]);
      if (!choice) {
        const s = playable[Math.floor(Math.random() * playable.length)];
        if (s) { s.el.classList.add('invite'); await ctx.say(`אולי ${s.spot.name}?`); await ctx.sleep(3000); s.el.classList.remove('invite'); }
      }
    }
    jingle(choice.spot.notes, 0.12, 'triangle', 0.25);
    burst({ x: choice.spot.x, y: choice.spot.y }, 12);
    const world = PLAYABLE[choice.spot.id];
    if (!world) {
      choice.el.classList.add('wiggle');
      await ctx.say(`${choice.spot.name} עוד מתכוננת לבוא שלך! בוא נבחר הרפתקה אחרת.`.replace('מתכוננת', choice.spot.id === 'home' || choice.spot.id === 'music' ? 'מתכונן' : 'מתכוננת'));
      choice.el.classList.remove('wiggle');
      continue;
    }
    guide.pose('celebrate'); eliya.pose('celebrate');
    await ctx.say(`${world.name}! יאללה!`);
    void go((c) => worldScene(c, world), world.id);
    return;
  }
}

async function worldScene(ctx: Ctx, world: WorldDef): Promise<void> {
  setHud({ home: true, onHome: goHome, onParent: () => openParentArea(goHome) });
  await runAdventure(ctx, world, () => startSession(world.id), () => goHome());
}

export async function stickerBook(ctx: Ctx): Promise<void> {
  setHud({ home: true, onHome: goHome, onParent: () => openParentArea(goHome) });
  playMusic('home');
  ctx.bg(`<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bkG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b48cff"/><stop offset="1" stop-color="#ff7ab0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#bkG)"/>
    <rect x="150" y="130" width="1300" height="720" rx="50" fill="#fff" opacity=".25"/></svg>`);
  const owned = new Set(store.data.stickers);
  const cols = 8;
  const els: { el: HTMLElement; name: string; has: boolean }[] = [];
  STICKERS.forEach((s, i) => {
    const x = 260 + (i % cols) * 155, y = 230 + Math.floor(i / cols) * 200;
    const has = owned.has(s.id);
    const el = ctx.add(`<div class="sticker ${has ? '' : 'empty'}" style="width:100%;height:100%">${has ? stickerHTML(s.id) : ''}</div>`, x, y, 130, 130, 'pop-in', 'center');
    el.style.animationDelay = `${i * 30}ms`;
    els.push({ el, name: s.name, has });
  });
  const guide = ctx.addGuide(1490, 880, 300);
  guide.face(-1);
  await ctx.say(owned.size ? `האלבום של ${ctx.name}! יש לך ${owned.size} מדבקות.` : 'האלבום עוד ריק. בהרפתקה נקבל מדבקות!');
  const have = els.filter((e) => e.has);
  for (;;) {
    if (!have.length) { await ctx.sleep(100000); continue; }
    const i = await ctx.tapOnce(have.map((e) => e.el), 'x-none');
    const e = have[i];
    e.el.classList.remove('wiggle'); void e.el.offsetWidth; e.el.classList.add('wiggle');
    sfx('pop');
    burst({ x: e.el.offsetLeft + 65, y: e.el.offsetTop + 65 }, 8);
    await ctx.say(e.name + '!');
    e.el.classList.remove('wiggle');
  }
}

void swap;
