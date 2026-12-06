// Game engine: fixed 1600x900 stage scaled to any screen, scene manager,
// actors, HUD, the parent co-play strip, and the "turn" helper that implements
// the learning loop: situation → model → invite → wait → accept any response
// → positive feedback + expansion → carry on.

import { applyVolumes, pauseMusic, sfx, stopMusic, unlockAudio, playMusic, musicPlaying } from './audio';
import { onSpeech, remember, replayLast, speak, stopSpeech, TIME_SCALE, type SayOpts } from './speech';
import { logMark, MARK_LABELS, store, type Mark, type WorldId } from './storage';
import { eliyaSVG, guideSVG } from '../art/characters';
import { animalSVG, type AnimalId } from '../art/animals';
import { ICONS } from '../art/props';

export const W = 1600;
export const H = 900;

export class Aborted extends Error { constructor() { super('aborted'); } }

// ---------------- stage ----------------

let stage: HTMLElement;
let layer: HTMLElement;
let hud: HTMLElement;
let strip: HTMLElement;
let caption: HTMLElement;
let curtain: HTMLElement;
let pauseVeil: HTMLElement;
let scale = 1;
let paused = false;

export function stageEl(): HTMLElement { return stage; }
export function stageScale(): number { return scale; }

export function initStage(app: HTMLElement): void {
  app.innerHTML = `
    <div id="stage">
      <div id="layer"></div>
      <div id="hud"></div>
      <div id="strip" hidden></div>
      <div id="caption" hidden></div>
      <div id="pauseVeil" hidden></div>
      <div id="curtain"></div>
    </div>
    <div id="rotate-hint"><div>סובבו את המכשיר לרוחב</div></div>`;
  stage = app.querySelector('#stage')!;
  layer = app.querySelector('#layer')!;
  hud = app.querySelector('#hud')!;
  strip = app.querySelector('#strip')!;
  caption = app.querySelector('#caption')!;
  curtain = app.querySelector('#curtain')!;
  pauseVeil = app.querySelector('#pauseVeil')!;
  const fit = () => {
    scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  };
  window.addEventListener('resize', fit);
  fit();
  // Unlock audio on the very first touch (browsers require a gesture).
  const unlock = () => { unlockAudio(); };
  window.addEventListener('pointerdown', unlock, { capture: true });
  onSpeech((text, who) => {
    if (!text || !store.settings.subtitles) { caption.hidden = true; return; }
    caption.hidden = false;
    caption.className = 'who-' + who.replace(/[^a-z]/g, '');
    caption.textContent = text.replace(/[֑-ׇ]/g, ''); // show without niqqud
  });
  buildPauseVeil();
}

/** Convert a pointer event to stage coordinates. */
export function toStage(e: { clientX: number; clientY: number }): { x: number; y: number } {
  const r = stage.getBoundingClientRect();
  return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
}

// ---------------- HUD ----------------

export interface HudOpts { home?: boolean; onHome?: () => void; onBook?: () => void; onParent?: () => void; }

export function setHud(opts: HudOpts): void {
  hud.innerHTML = '';
  const btn = (cls: string, icon: string, label: string, fn: () => void) => {
    const b = document.createElement('button');
    b.className = 'hud-btn ' + cls;
    b.innerHTML = icon;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', (e) => { e.stopPropagation(); sfx('click'); fn(); });
    hud.appendChild(b);
    return b;
  };
  if (opts.home && opts.onHome) btn('hb-home', ICONS.home, 'בית', opts.onHome);
  btn('hb-replay', ICONS.replay, 'שוב', () => { void replayLast(); });
  if (opts.onBook) btn('hb-book', ICONS.book, 'אלבום מדבקות', opts.onBook);
  btn('hb-pause', ICONS.pause, 'עצירה', () => setPaused(true));
  const mb = btn('hb-music', store.settings.music ? ICONS.music : ICONS.musicOff, 'מוזיקה', () => {
    store.update((d) => { d.settings.music = !d.settings.music; });
    applyVolumes();
    mb.innerHTML = store.settings.music ? ICONS.music : ICONS.musicOff;
  });
  btn('hb-full', ICONS.fullscreen, 'מסך מלא', toggleFullscreen);
  if (opts.onParent) {
    // Parent gate: press and hold for 2 seconds (a 3-year-old rarely does this by accident).
    const pb = document.createElement('button');
    pb.className = 'hud-btn hb-parent';
    pb.innerHTML = ICONS.lock + '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/></svg>';
    pb.setAttribute('aria-label', 'אזור הורים – לחיצה ארוכה');
    pb.title = 'אזור הורים: לחצו והחזיקו';
    let timer = 0;
    const start = (e: Event) => { e.preventDefault(); pb.classList.add('holding'); timer = window.setTimeout(() => { pb.classList.remove('holding'); opts.onParent!(); }, 1800); };
    const cancel = () => { pb.classList.remove('holding'); clearTimeout(timer); };
    pb.addEventListener('pointerdown', start);
    pb.addEventListener('pointerup', cancel);
    pb.addEventListener('pointerleave', cancel);
    pb.addEventListener('keydown', (e) => { if (e.key === 'Enter') opts.onParent!(); });
    hud.appendChild(pb);
  }
}

export function toggleFullscreen(): void {
  const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (document.fullscreenElement || d.webkitFullscreenElement) {
    (document.exitFullscreen?.bind(document) ?? d.webkitExitFullscreen)?.();
  } else {
    (el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen)?.();
  }
}

// ---------------- pause ----------------

function buildPauseVeil() {
  pauseVeil.innerHTML = `<button class="big-round play" aria-label="המשך">${ICONS.play}</button>`;
  pauseVeil.querySelector('button')!.addEventListener('click', () => setPaused(false));
}

let musicBeforePause: string | null = null;
export function setPaused(p: boolean): void {
  paused = p;
  pauseVeil.hidden = !p;
  stage.classList.toggle('paused', p);
  if (p) { stopSpeech(); musicBeforePause = musicPlaying(); pauseMusic(true); }
  else { pauseMusic(false); if (musicBeforePause) playMusic(musicBeforePause); }
}
export function isPaused(): boolean { return paused; }

// ---------------- scene manager ----------------

export type SceneFn = (ctx: Ctx) => Promise<void>;
let controller: AbortController | null = null;
let navToken = 0;

export async function go(scene: SceneFn, world: WorldId | 'home' = 'home'): Promise<void> {
  controller?.abort();
  const my = ++navToken;
  stopSpeech();
  hideStrip();
  setPaused(false);
  await curtainIn();
  if (my !== navToken) return;
  layer.innerHTML = '';
  layer.className = '';
  const ac = new AbortController();
  controller = ac;
  const ctx = new Ctx(layer, ac.signal, world);
  curtainOut();
  try {
    await scene(ctx);
  } catch (e) {
    if (!(e instanceof Aborted)) {
      console.error(e);
    }
  }
}

/** Change the picture inside the same adventure (between activities). */
export async function swap(ctx: Ctx, bgClass = ''): Promise<void> {
  stopSpeech();
  await curtainIn();
  ctx.check();
  ctx.root.innerHTML = '';
  ctx.root.className = bgClass;
  ctx.guide = null; ctx.eliya = null;
  curtainOut();
}

function curtainIn(): Promise<void> {
  return new Promise((res) => {
    curtain.className = 'in';
    sfx('whoosh');
    setTimeout(res, 520);
  });
}
function curtainOut() { curtain.className = 'out'; setTimeout(() => { if (curtain.className === 'out') curtain.className = ''; }, 600); }

// ---------------- actors ----------------

export type Pose = 'idle' | 'talk' | 'wave' | 'clap' | 'jump' | 'dance' | 'spin' | 'sit' | 'stand' | 'raise'
  | 'walk' | 'stop' | 'highfive' | 'celebrate' | 'laugh' | 'sleep' | 'point' | 'think' | 'sad' | 'happy' | 'eat' | 'no' | 'run';

export class Actor {
  el: HTMLElement;
  private poseTimer = 0;
  constructor(public ctx: Ctx, html: string, public x: number, public y: number, public w: number, public h: number, cls: string) {
    this.el = document.createElement('div');
    this.el.className = 'actor ' + cls + ' pose-idle';
    this.el.innerHTML = html;
    this.place();
    ctx.root.appendChild(this.el);
  }
  place(): void {
    Object.assign(this.el.style, { left: `${this.x - this.w / 2}px`, top: `${this.y - this.h}px`, width: `${this.w}px`, height: `${this.h}px` });
  }
  pose(p: Pose, ms = 0): this {
    clearTimeout(this.poseTimer);
    this.el.className = this.el.className.replace(/\bpose-\S+/g, '').trim() + ' pose-' + p;
    if (ms > 0) this.poseTimer = window.setTimeout(() => this.pose('idle'), ms);
    return this;
  }
  talk(on: boolean): this { this.el.classList.toggle('talking', on); return this; }
  face(dir: 1 | -1): this { this.el.classList.toggle('flip', dir === -1); return this; }
  async moveTo(x: number, y: number, ms = 1200, walkPose: Pose = 'walk'): Promise<void> {
    this.el.style.transition = `left ${ms}ms ease-in-out, top ${ms}ms ease-in-out`;
    if (x !== this.x) this.face(x > this.x ? 1 : -1);
    this.pose(walkPose);
    this.x = x; this.y = y; this.place();
    await this.ctx.sleep(ms);
    this.el.style.transition = '';
    this.pose('idle');
  }
  show(on: boolean): this { this.el.style.visibility = on ? 'visible' : 'hidden'; return this; }
  remove(): void { this.el.remove(); }
}

// ---------------- strip (parent co-play coach) ----------------

const TIPS = [
  'חכו כמה שניות בשקט – תנו לו זמן להגיב.',
  'הדגימו את המילה בטבעיות, בלי לבקש לחזור.',
  'גם הצבעה, מבט או תנועה הם תגובה מצוינת.',
  'אם אמר מילה – הוסיפו מילה אחת: "כדור" ← "כדור גדול".',
  'תנו לו לבחור. בחירה היא תקשורת.',
  'לא צריך לדרוש לחזור על המילה.',
  'אפשר לתת לו להוביל – לכו אחרי מה שמעניין אותו.',
];
let tipIdx = 0;

function hideStrip() { strip.hidden = true; strip.innerHTML = ''; }

interface StripResult { marks: Set<Mark>; }

function showStrip(tip: string, word: string, onContinue: () => void): StripResult {
  const res: StripResult = { marks: new Set() };
  if (!store.settings.coPlay) { hideStrip(); return res; }
  strip.hidden = false;
  strip.innerHTML = `
    <div class="tip"><b>להורה:</b> ${tip}${word ? ` <span class="w">מילה: ${word}</span>` : ''}</div>
    <div class="marks">${(Object.keys(MARK_LABELS) as Mark[]).map((m) => `<button data-m="${m}">${MARK_LABELS[m]}</button>`).join('')}</div>`;
  strip.querySelectorAll<HTMLButtonElement>('button[data-m]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const m = b.dataset.m as Mark;
      if (res.marks.has(m)) { res.marks.delete(m); b.classList.remove('on'); }
      else { res.marks.add(m); b.classList.add('on'); sfx('tap'); }
    });
  });
  void onContinue;
  return res;
}

// ---------------- context ----------------

export interface TurnOpts {
  targets?: HTMLElement[];   // child can tap any of these
  word?: string;             // the word being practised (for the log)
  tip?: string;              // coaching tip for the parent
  remodel?: () => Promise<void>; // what the guide does if nobody responds for a while
  continueBtn?: boolean;     // show the big "continue" button (default true)
  timeoutMs?: number;        // auto-continue after this long (0 = never)
  until?: Promise<unknown>;  // the child completed the action some other way (e.g. a drag)
}

export interface TurnResult { via: 'tap' | 'continue' | 'timeout'; index: number; marks: Mark[]; }

export class Ctx {
  activity = '';
  guide: Actor | null = null;
  eliya: Actor | null = null;
  constructor(public root: HTMLElement, public signal: AbortSignal, public world: WorldId | 'home') {}

  check(): void { if (this.signal.aborted) throw new Aborted(); }

  /** Abortable, pause-aware sleep. */
  sleep(ms: number): Promise<void> {
    ms *= TIME_SCALE;
    return new Promise((resolve, reject) => {
      let left = ms;
      let last = performance.now();
      const tick = () => {
        if (this.signal.aborted) { reject(new Aborted()); return; }
        const now = performance.now();
        if (!paused) left -= now - last;
        last = now;
        if (left <= 0) resolve(); else setTimeout(tick, Math.min(60, Math.max(10, left)));
      };
      setTimeout(tick, Math.min(60, ms));
    });
  }

  async untilUnpaused(): Promise<void> { while (paused) await this.sleep(100); }

  add(html: string, x: number, y: number, w: number, h: number, cls = '', anchor: 'bottom' | 'center' | 'topleft' = 'bottom'): HTMLElement {
    const el = document.createElement('div');
    el.className = 'obj ' + cls;
    el.innerHTML = html;
    const left = anchor === 'topleft' ? x : x - w / 2;
    const top = anchor === 'bottom' ? y - h : anchor === 'center' ? y - h / 2 : y;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
    this.root.appendChild(el);
    return el;
  }

  bg(html: string): HTMLElement {
    const el = document.createElement('div');
    el.className = 'bg-wrap';
    el.innerHTML = html;
    this.root.appendChild(el);
    return el;
  }

  addGuide(x = 300, y = 820, h = 470): Actor {
    this.guide = new Actor(this, guideSVG(), x, y, h * 220 / 420, h, 'guide');
    return this.guide;
  }
  addEliya(x = 560, y = 820, h = 330): Actor {
    this.eliya = new Actor(this, eliyaSVG(store.settings.look), x, y, h * 200 / 320, h, 'eliya');
    return this.eliya;
  }
  addAnimal(id: AnimalId, x: number, y: number, size = 220): Actor {
    return new Actor(this, animalSVG(id), x, y, size, size, 'animal-actor a-' + id);
  }

  /** Someone speaks: their mouth moves, music ducks, subtitle shows. */
  async say(text: string, who: Actor | null | 'none' = this.guide, opts: SayOpts = {}): Promise<void> {
    this.check();
    await this.untilUnpaused();
    const actor = who === 'none' ? null : who;
    const name = actor === this.eliya ? 'eliya' : actor === this.guide ? 'guide' : actor ? 'animal' : 'none';
    const o = { ...opts, who: name };
    remember(text, o);
    actor?.talk(true);
    try {
      await Promise.race([speak(text, o), this.abortPromise()]);
    } finally {
      actor?.talk(false);
    }
    this.check();
  }

  private abortPromise(): Promise<never> {
    return new Promise((_, rej) => {
      if (this.signal.aborted) rej(new Aborted());
      this.signal.addEventListener('abort', () => { stopSpeech(); rej(new Aborted()); }, { once: true });
    });
  }

  get name(): string { return store.settings.childName || 'אליה'; }

  /** Wait for a single tap on one of the elements. Returns its index. */
  tapOnce(els: HTMLElement[], cls = 'invite'): Promise<number> {
    return new Promise((resolve, reject) => {
      const offs: (() => void)[] = [];
      const cleanup = () => { offs.forEach((f) => f()); els.forEach((e) => e.classList.remove(cls)); };
      els.forEach((el, i) => {
        el.classList.add(cls, 'tappable');
        const h = (e: Event) => { e.stopPropagation(); if (paused) return; cleanup(); resolve(i); };
        el.addEventListener('pointerdown', h);
        offs.push(() => el.removeEventListener('pointerdown', h));
      });
      this.signal.addEventListener('abort', () => { cleanup(); reject(new Aborted()); }, { once: true });
    });
  }

  /**
   * The heart of the learning loop: invite and WAIT for the child.
   * Any response counts: a tap on a target, or the parent pressing continue
   * after a word, a gesture, a look — or nothing at all. Never a "wrong".
   */
  async turn(o: TurnOpts = {}): Promise<TurnResult> {
    this.check();
    const targets = o.targets ?? [];
    const tip = o.tip ?? TIPS[tipIdx++ % TIPS.length];
    let resolveFn!: (r: { via: TurnResult['via']; index: number }) => void;
    const done = new Promise<{ via: TurnResult['via']; index: number }>((r) => { resolveFn = r; });
    let finished = false;
    const finish = (via: TurnResult['via'], index = -1) => { if (!finished) { finished = true; resolveFn({ via, index }); } };

    const stripRes = showStrip(tip, o.word ?? '', () => finish('continue'));
    let cont: HTMLButtonElement | null = null;
    if (o.continueBtn !== false) {
      cont = document.createElement('button');
      cont.className = 'continue-btn';
      cont.innerHTML = ICONS.next;
      cont.setAttribute('aria-label', 'המשך');
      cont.addEventListener('click', (e) => { e.stopPropagation(); sfx('tap'); finish('continue'); });
      stage.appendChild(cont);
    }
    const offs: (() => void)[] = [];
    targets.forEach((el, i) => {
      el.classList.add('invite', 'tappable');
      const h = (e: Event) => { e.stopPropagation(); if (!paused) finish('tap', i); };
      el.addEventListener('pointerdown', h);
      offs.push(() => { el.removeEventListener('pointerdown', h); el.classList.remove('invite'); });
    });
    o.until?.then(() => finish('tap', 0));
    const onAbort = () => finish('continue');
    this.signal.addEventListener('abort', onAbort, { once: true });

    // Gentle re-invitation once, then keep waiting patiently.
    const waitMs = store.settings.waitSeconds * 1000;
    const remodelLoop = (async () => {
      try {
        await this.sleep(waitMs);
        if (finished) return;
        if (o.remodel) await o.remodel();
        if (o.timeoutMs) { await this.sleep(o.timeoutMs); finish('timeout'); }
      } catch { /* aborted */ }
    })();

    const r = await done;
    void remodelLoop;
    offs.forEach((f) => f());
    cont?.remove();
    hideStrip();
    this.signal.removeEventListener('abort', onAbort);
    this.check();

    const marks = [...stripRes.marks];
    if (marks.length === 0 && r.via === 'tap') marks.push('chose');
    for (const m of marks) logMark({ world: this.world, activity: this.activity, word: o.word ?? '', mark: m });
    return { via: r.via, index: r.index, marks };
  }

  /** Celebrate: stars, a cheer and a warm (never judging) sentence. */
  async praise(at?: { x: number; y: number }, line?: string): Promise<void> {
    sfx('sparkle');
    burst(at ?? { x: W / 2, y: H / 2 - 100 }, 14);
    const n = this.name;
    const lines = [`כל הכבוד, ${n}!`, 'איזה יופי!', `וואו, ${n}!`, 'מעולה!', 'הידד!', 'יופי של משחק!', 'כיף איתך!'];
    this.guide?.pose('celebrate', 1600);
    this.eliya?.pose('celebrate', 1600);
    await this.say(line ?? lines[Math.floor(Math.random() * lines.length)]);
  }
}

// ---------------- effects ----------------

const FX_COLORS = ['#ff4d6d', '#ffd23f', '#3fbf5f', '#2f8fff', '#b46cff', '#ff8a1f'];

export function burst(at: { x: number; y: number }, n = 12, kind: 'star' | 'confetti' | 'bubble' | 'heart' = 'star'): void {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'fx fx-' + kind;
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 120 + Math.random() * 160;
    p.style.left = `${at.x}px`;
    p.style.top = `${at.y}px`;
    p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * d - (kind === 'bubble' ? 120 : 0)}px`);
    p.style.setProperty('--c', FX_COLORS[i % FX_COLORS.length]);
    p.style.setProperty('--r', `${Math.random() * 360}deg`);
    stage.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

export function confetti(n = 60): void {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'fx fx-fall';
    p.style.left = `${Math.random() * W}px`;
    p.style.top = `-30px`;
    p.style.setProperty('--c', FX_COLORS[i % FX_COLORS.length]);
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 200}px`);
    p.style.animationDelay = `${Math.random() * 0.8}s`;
    p.style.animationDuration = `${1.8 + Math.random() * 1.2}s`;
    stage.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
}

// ---------------- drag ----------------

export interface DragOpts {
  onDrop: (x: number, y: number) => boolean | Promise<boolean>; // return true if accepted
  onStart?: () => void;
  tapTo?: () => { x: number; y: number } | null; // tapping (no drag) sends the item here
}

/** Simple, forgiving drag for small hands. A tap also works (item flies to its target). */
export function draggable(el: HTMLElement, o: DragOpts): () => void {
  let start: { x: number; y: number } | null = null;
  let origin = { left: el.offsetLeft, top: el.offsetTop };
  let moved = false;
  const down = (e: PointerEvent) => {
    if (paused) return;
    e.preventDefault();
    e.stopPropagation();
    el.setPointerCapture(e.pointerId);
    start = toStage(e);
    origin = { left: el.offsetLeft, top: el.offsetTop };
    moved = false;
    el.classList.add('dragging');
    el.style.transition = 'none';
    o.onStart?.();
  };
  const move = (e: PointerEvent) => {
    if (!start) return;
    const p = toStage(e);
    const dx = p.x - start.x, dy = p.y - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 12) moved = true;
    el.style.left = `${origin.left + dx}px`;
    el.style.top = `${origin.top + dy}px`;
  };
  const up = async (e: PointerEvent) => {
    if (!start) return;
    start = null;
    el.classList.remove('dragging');
    let cx = el.offsetLeft + el.offsetWidth / 2;
    let cy = el.offsetTop + el.offsetHeight / 2;
    if (!moved && o.tapTo) {
      const t = o.tapTo();
      if (t) {
        el.style.transition = 'left .6s ease-in-out, top .6s ease-in-out';
        el.style.left = `${t.x - el.offsetWidth / 2}px`;
        el.style.top = `${t.y - el.offsetHeight / 2}px`;
        await new Promise((r) => setTimeout(r, 620));
        cx = t.x; cy = t.y;
      }
    }
    void e;
    const ok = await o.onDrop(cx, cy);
    if (!ok) {
      el.style.transition = 'left .45s cubic-bezier(.3,1.6,.6,1), top .45s cubic-bezier(.3,1.6,.6,1)';
      el.style.left = `${origin.left}px`;
      el.style.top = `${origin.top}px`;
    }
  };
  el.classList.add('draggable');
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    el.classList.remove('draggable');
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
}

export function hit(el: HTMLElement, x: number, y: number, pad = 40): boolean {
  const l = el.offsetLeft - pad, t = el.offsetTop - pad;
  return x >= l && x <= l + el.offsetWidth + pad * 2 && y >= t && y <= t + el.offsetHeight + pad * 2;
}

export function cleanupGame(): void { stopMusic(); stopSpeech(); }

export function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
export function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }
