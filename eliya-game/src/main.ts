import './styles.css';
import { installDefs } from './art/defs';
import { go, initStage, setHud, type Ctx } from './core/game';
import { sfx, unlockAudio } from './core/audio';
import { store } from './core/storage';
import { mapBG } from './art/scenery';
import { ICONS } from './art/props';
import { goHome, homeScene } from './scenes/home';
import { openParentArea } from './parent/dashboard';

async function titleScene(ctx: Ctx): Promise<void> {
  setHud({ home: false, onParent: () => openParentArea(goHome) });
  ctx.bg(mapBG());
  const name = store.settings.childName || 'אליה';
  const t = ctx.add(`<div class="title-badge" style="position:static;font-size:76px;padding:18px 60px">${name} בארץ הקסמים</div>`, 800, 290, 900, 150, 'pop-in', 'center');
  t.style.display = 'flex'; t.style.justifyContent = 'center';
  ctx.addGuide(470, 860, 460).pose('wave');
  ctx.addEliya(1140, 860, 330).face(-1).pose('happy');
  const play = ctx.add(`<button class="big-round" aria-label="מתחילים">${ICONS.play}</button>`, 800, 610, 220, 220, 'pop-in', 'center');
  await ctx.tapOnce([play], 'x-none');
  unlockAudio();
  sfx('pop');
  void go(homeScene, 'home');
}

installDefs();
initStage(document.getElementById('app')!);
void go(titleScene, 'home');

// Exposed for automated tests only.
(window as unknown as { __eliya: unknown }).__eliya = { store, goHome };
