// Audio manager: original synthesized music loops and sound effects (Web Audio).
// No external audio files are needed, so everything works offline.

import { store } from './storage';

let ctx: AudioContext | null = null;
let master: GainNode, musicBus: GainNode, sfxBus: GainNode, duckGain: GainNode;

export function audioCtx(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    duckGain = ctx.createGain(); duckGain.gain.value = 1; duckGain.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(duckGain);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    applyVolumes();
  }
  return ctx;
}

export function unlockAudio(): void {
  const c = audioCtx();
  if (c.state === 'suspended') void c.resume();
}

export function applyVolumes(): void {
  if (!ctx) return;
  const s = store.settings;
  musicBus.gain.setTargetAtTime(s.music ? s.musicVolume * 0.5 : 0, ctx.currentTime, 0.05);
  sfxBus.gain.setTargetAtTime(s.sfxVolume, ctx.currentTime, 0.05);
}

/** Lower the music while someone speaks (no loud music under speech). */
export function duck(on: boolean): void {
  if (!ctx) return;
  duckGain.gain.setTargetAtTime(on ? 0.18 : 1, ctx.currentTime, on ? 0.06 : 0.4);
}

// ---------------- low level helpers ----------------

function tone(freq: number, t: number, dur: number, type: OscillatorType, vol: number, bus: AudioNode, opts: { slideTo?: number; attack?: number; release?: number } = {}) {
  const c = audioCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t + dur);
  const a = opts.attack ?? 0.01;
  const r = opts.release ?? Math.min(0.15, dur * 0.6);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.setValueAtTime(vol, t + Math.max(a, dur - r));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + dur + 0.02);
}

let noiseBuf: AudioBuffer | null = null;
function noise(t: number, dur: number, vol: number, bus: AudioNode, filterType: BiquadFilterType = 'highpass', freq = 6000, q = 0.7) {
  const c = audioCtx();
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 1, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus);
  s.start(t); s.stop(t + dur + 0.02);
}

function kick(t: number, bus: AudioNode, vol = 0.7) {
  tone(140, t, 0.22, 'sine', vol, bus, { slideTo: 45, attack: 0.002, release: 0.18 });
}

const NOTE: Record<string, number> = {};
(() => {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let o = 1; o <= 7; o++) names.forEach((n, i) => { NOTE[n + o] = 440 * Math.pow(2, (o * 12 + i - 57) / 12); });
})();
export const note = (n: string) => NOTE[n] ?? 440;

// ---------------- sound effects ----------------

export type Sfx = 'pop' | 'tap' | 'whoosh' | 'sparkle' | 'cheer' | 'boing' | 'horn' | 'engine' | 'door' | 'munch' | 'splash'
  | 'drum' | 'clap' | 'gift' | 'click' | 'bubble' | 'brake' | 'fuel' | 'swish' | 'squeak' | 'stomp' | 'ding';

export function sfx(name: Sfx): void {
  const c = audioCtx();
  if (c.state !== 'running') return;
  const t = c.currentTime + 0.01;
  const b = sfxBus;
  switch (name) {
    case 'pop': tone(500, t, 0.12, 'sine', 0.5, b, { slideTo: 1200 }); break;
    case 'tap': tone(880, t, 0.06, 'triangle', 0.3, b); break;
    case 'click': tone(1400, t, 0.03, 'square', 0.12, b); break;
    case 'whoosh': noise(t, 0.45, 0.35, b, 'bandpass', 900, 0.8); break;
    case 'swish': noise(t, 0.2, 0.25, b, 'bandpass', 2500, 1.5); break;
    case 'sparkle': ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => tone(note(n), t + i * 0.06, 0.25, 'sine', 0.18, b)); break;
    case 'ding': tone(note('E6'), t, 0.5, 'sine', 0.3, b); tone(note('B6'), t, 0.5, 'sine', 0.1, b); break;
    case 'cheer':
      ['C5', 'E5', 'G5', 'C6', 'G5', 'C6'].forEach((n, i) => tone(note(n), t + i * 0.09, 0.2, 'square', 0.12, b));
      noise(t + 0.1, 0.8, 0.12, b, 'bandpass', 1800, 0.5);
      break;
    case 'boing': tone(180, t, 0.35, 'sine', 0.5, b, { slideTo: 520 }); tone(520, t + 0.12, 0.25, 'triangle', 0.15, b, { slideTo: 260 }); break;
    case 'horn': tone(note('A4'), t, 0.22, 'sawtooth', 0.18, b); tone(note('C#5'), t, 0.22, 'sawtooth', 0.12, b);
      tone(note('A4'), t + 0.3, 0.3, 'sawtooth', 0.18, b); tone(note('C#5'), t + 0.3, 0.3, 'sawtooth', 0.12, b); break;
    case 'engine': for (let i = 0; i < 6; i++) tone(70 + i * 12, t + i * 0.09, 0.12, 'sawtooth', 0.12, b); break;
    case 'brake': noise(t, 0.4, 0.2, b, 'bandpass', 3200, 6); break;
    case 'door': tone(220, t, 0.25, 'triangle', 0.3, b, { slideTo: 140 }); noise(t, 0.1, 0.2, b, 'lowpass', 600); break;
    case 'munch': for (let i = 0; i < 3; i++) noise(t + i * 0.14, 0.08, 0.35, b, 'bandpass', 1200, 2); break;
    case 'splash': noise(t, 0.6, 0.35, b, 'highpass', 2000); tone(600, t, 0.2, 'sine', 0.2, b, { slideTo: 200 }); break;
    case 'bubble': tone(600 + Math.random() * 500, t, 0.08, 'sine', 0.25, b, { slideTo: 1500 }); break;
    case 'drum': kick(t, b, 0.8); noise(t, 0.12, 0.25, b, 'lowpass', 900); break;
    case 'clap': noise(t, 0.12, 0.5, b, 'bandpass', 1500, 1); noise(t + 0.02, 0.1, 0.4, b, 'bandpass', 1300, 1); break;
    case 'gift': ['G4', 'C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(note(n), t + i * 0.07, 0.3, 'triangle', 0.2, b)); break;
    case 'fuel': for (let i = 0; i < 8; i++) tone(300 + i * 60, t + i * 0.08, 0.07, 'sine', 0.15, b); break;
    case 'squeak': tone(1200, t, 0.1, 'sine', 0.2, b, { slideTo: 1800 }); tone(1800, t + 0.1, 0.1, 'sine', 0.2, b, { slideTo: 1200 }); break;
    case 'stomp': kick(t, b, 0.6); break;
  }
}

// ---------------- music ----------------
// Each song is an original little loop: melody, bass and beat in 16th steps.

interface Song {
  bpm: number;
  lead: OscillatorType;
  melody: (string | null)[]; // one entry per 8th note
  bass: (string | null)[];   // one entry per quarter note
  beat: string;              // per 8th: k=kick, h=hat, s=snare/clap, '.'=rest
}

const SONGS: Record<string, Song> = {
  home: {
    bpm: 104, lead: 'triangle',
    melody: ['E5', null, 'G5', 'E5', 'D5', null, 'C5', null, 'D5', 'E5', 'G5', null, 'A5', 'G5', null, null,
      'E5', null, 'G5', 'E5', 'D5', null, 'C5', 'D5', 'E5', null, 'D5', null, 'C5', null, null, null],
    bass: ['C3', 'G2', 'A2', 'E2', 'F2', 'C3', 'G2', 'G2'],
    beat: 'k.h.s.h.k.h.s.hh',
  },
  jungle: {
    bpm: 116, lead: 'square',
    melody: ['A4', 'C5', 'D5', null, 'E5', null, 'D5', 'C5', 'D5', null, 'A4', null, 'G4', 'A4', null, null,
      'A4', 'C5', 'D5', null, 'E5', 'G5', 'E5', 'D5', 'C5', null, 'D5', null, 'A4', null, null, null],
    bass: ['A2', 'A2', 'D3', 'D3', 'C3', 'C3', 'E3', 'E3'],
    beat: 'k.hkskh.k.hkskhs',
  },
  farm: {
    bpm: 112, lead: 'triangle',
    melody: ['G4', 'G4', 'B4', 'D5', 'G5', null, 'D5', null, 'E5', 'D5', 'B4', 'G4', 'A4', null, null, null,
      'G4', 'G4', 'B4', 'D5', 'G5', null, 'E5', 'D5', 'C5', 'B4', 'A4', 'B4', 'G4', null, null, null],
    bass: ['G2', 'D3', 'G2', 'D3', 'C3', 'G2', 'D3', 'G2'],
    beat: 'k.s.k.s.k.s.kks.',
  },
  cars: {
    bpm: 124, lead: 'sawtooth',
    melody: ['C5', null, 'C5', 'D5', 'E5', null, 'G5', null, 'F5', null, 'E5', 'D5', 'C5', null, null, null,
      'C5', null, 'C5', 'D5', 'E5', null, 'G5', 'A5', 'G5', null, 'E5', null, 'D5', null, null, null],
    bass: ['C3', 'C3', 'F2', 'F2', 'G2', 'G2', 'C3', 'G2'],
    beat: 'khhhskhhkhhhskhs',
  },
  dance: {
    bpm: 128, lead: 'square',
    melody: ['C5', 'C5', 'E5', 'G5', 'A5', 'G5', 'E5', null, 'F5', 'F5', 'A5', 'C6', 'G5', null, null, null,
      'C5', 'C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5', 'E5', 'D5', 'B4', 'C5', null, null, null],
    bass: ['C3', 'C3', 'F2', 'F2', 'G2', 'G2', 'C3', 'C3'],
    beat: 'khskkhskkhskkhss',
  },
  win: {
    bpm: 132, lead: 'square',
    melody: ['C5', 'E5', 'G5', 'C6', null, 'G5', 'C6', null, 'D6', 'C6', 'B5', 'G5', 'C6', null, null, null],
    bass: ['C3', 'E3', 'G2', 'C3'],
    beat: 'kskskskskskskkss',
  },
};

let currentSong: string | null = null;
let schedTimer: number | null = null;
let nextTime = 0;
let step = 0;
let paused = false;

export function playMusic(name: keyof typeof SONGS | string): void {
  if (currentSong === name && schedTimer !== null) { paused = false; return; }
  stopMusic();
  const c = audioCtx();
  currentSong = name;
  paused = false;
  step = 0;
  nextTime = c.currentTime + 0.1;
  schedTimer = window.setInterval(schedule, 50);
}

export function stopMusic(): void {
  if (schedTimer !== null) clearInterval(schedTimer);
  schedTimer = null;
  currentSong = null;
}

/** Freeze/resume for "stop and go" games. */
export function pauseMusic(p: boolean): void { paused = p; }
export function musicPlaying(): string | null { return currentSong; }

function schedule() {
  const c = audioCtx();
  if (!currentSong) return;
  const song = SONGS[currentSong];
  const eighth = 60 / song.bpm / 2;
  while (nextTime < c.currentTime + 0.2) {
    if (!paused) {
      const t = nextTime;
      const mi = step % song.melody.length;
      const m = song.melody[mi];
      if (m) tone(note(m), t, eighth * 0.95, song.lead, 0.09, musicBus, { attack: 0.01, release: 0.06 });
      if (step % 2 === 0) {
        const bn = song.bass[(step / 2) % song.bass.length];
        if (bn) tone(note(bn), t, eighth * 1.8, 'triangle', 0.22, musicBus);
      }
      const ch = song.beat[step % song.beat.length];
      if (ch === 'k') kick(t, musicBus, 0.45);
      if (ch === 'h') noise(t, 0.04, 0.08, musicBus, 'highpass', 8000);
      if (ch === 's') noise(t, 0.12, 0.16, musicBus, 'bandpass', 1600, 0.9);
      step++;
    }
    nextTime += eighth;
  }
}

/** Play a short melody once (jingles, instruments). */
export function jingle(notes: string[], gap = 0.12, type: OscillatorType = 'triangle', vol = 0.22): void {
  const c = audioCtx();
  const t0 = c.currentTime + 0.02;
  notes.forEach((n, i) => { if (n) tone(note(n), t0 + i * gap, gap * 1.6, type, vol, sfxBus); });
}

/** Single instrument note for musical toys. */
export function pluck(n: string, type: OscillatorType = 'triangle', vol = 0.3): void {
  const c = audioCtx();
  tone(note(n), c.currentTime + 0.01, 0.5, type, vol, sfxBus, { attack: 0.005, release: 0.4 });
}
