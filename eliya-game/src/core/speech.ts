// Speech manager: Hebrew text-to-speech with a warm, slow, clear delivery.
// Uses the device's own Hebrew voice (Web Speech API). If a parent recorded a
// word, that recording is used instead. If no voice exists, the text is still
// shown as a subtitle and timing is estimated so the game never gets stuck.

import { duck } from './audio';
import { mediaUrl, store } from './storage';

let voices: SpeechSynthesisVoice[] = [];
const synth: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

function refreshVoices() {
  if (!synth) return;
  voices = synth.getVoices();
}
if (synth) {
  refreshVoices();
  synth.addEventListener?.('voiceschanged', refreshVoices);
}

export function hebrewVoices(): SpeechSynthesisVoice[] {
  refreshVoices();
  return voices.filter((v) => /^he|^iw/i.test(v.lang));
}

export function pickVoice(): SpeechSynthesisVoice | null {
  const hv = hebrewVoices();
  const wanted = store.settings.voiceName;
  if (wanted) {
    const v = hv.find((x) => x.name === wanted);
    if (v) return v;
  }
  // Prefer natural / online voices when available.
  return hv.find((v) => /natural|online|google/i.test(v.name)) ?? hv[0] ?? null;
}

export function hasHebrewVoice(): boolean { return !!pickVoice(); }

type Listener = (text: string | null, who: string) => void;
const listeners: Listener[] = [];
export function onSpeech(fn: Listener): void { listeners.push(fn); }
function emit(text: string | null, who: string) { listeners.forEach((l) => l(text, who)); }

let token = 0;
let currentAudio: HTMLAudioElement | null = null;

export function stopSpeech(): void {
  token++;
  synth?.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  duck(false);
  emit(null, '');
}

export interface SayOpts { who?: string; pitch?: number; rate?: number; audioRef?: string | null; }

/**
 * Speak a line. Resolves when finished (or when interrupted).
 * Short pauses between sentences come from splitting on punctuation.
 */
export async function speak(text: string, opts: SayOpts = {}): Promise<void> {
  const my = ++token;
  synth?.cancel();
  const who = opts.who ?? 'guide';
  emit(text, who);
  duck(true);
  try {
    const url = await mediaUrl(opts.audioRef ?? null);
    if (my !== token) return;
    if (url) {
      await playUrl(url, my);
    } else {
      const parts = text.split(/(?<=[.!?،])\s+/).filter(Boolean);
      for (const p of parts) {
        if (my !== token) return;
        await speakPart(p, opts, my);
        if (my !== token) return;
        await new Promise((r) => setTimeout(r, 260 * TIME_SCALE));
      }
    }
  } finally {
    if (my === token) { duck(false); emit(null, who); }
  }
}

/** Automated tests run with ?fast to make every wait shorter. */
export const TIME_SCALE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('fast') ? 0.08 : 1;

function estimate(text: string, rate: number): number {
  return Math.max(900, (text.length * 85 + 400) / rate) * TIME_SCALE;
}

function speakPart(text: string, opts: SayOpts, my: number): Promise<void> {
  const s = store.settings;
  const rate = (opts.rate ?? 1) * s.speechRate;
  const v = pickVoice();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(guard); resolve(); } };
    // Safety net: some browsers never fire `end`.
    const guard = window.setTimeout(finish, v ? estimate(text, rate) * 2.2 + 1500 : estimate(text, rate));
    if (!synth || !v || s.voiceVolume <= 0) return; // subtitle-only mode: timer finishes
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = v.lang;
    u.rate = rate;
    u.pitch = opts.pitch ?? 1.12;
    u.volume = s.voiceVolume;
    u.onend = finish;
    u.onerror = finish;
    if (my !== token) { finish(); return; }
    synth.speak(u);
    // Chrome sometimes pauses long queues; nudge it.
    window.setTimeout(() => { if (!done && synth.paused) synth.resume(); }, 300);
  });
}

function playUrl(url: string, my: number): Promise<void> {
  return new Promise((resolve) => {
    const a = new Audio(url);
    currentAudio = a;
    a.volume = store.settings.voiceVolume;
    const end = () => { if (currentAudio === a) currentAudio = null; resolve(); };
    a.onended = end; a.onerror = end;
    a.play().catch(end);
    const check = window.setInterval(() => { if (my !== token) { a.pause(); clearInterval(check); end(); } }, 100);
    a.addEventListener('ended', () => clearInterval(check));
  });
}

/** Replay the last thing said (the "say it again" button). */
let lastLine: { text: string; opts: SayOpts } | null = null;
export function remember(text: string, opts: SayOpts): void { lastLine = { text, opts }; }
export function replayLast(): Promise<void> | void {
  if (lastLine) return speak(lastLine.text, lastLine.opts);
}
