// Hebrew narration. Order of preference:
// 1. a recorded clip listed in content/voice.json,
// 2. the browser's Hebrew speech voice (Edge, Safari, Android and Windows/macOS with Hebrew voices),
// 3. "parent reads aloud" mode: the sentence is shown in a large bubble for the parent to read.
// Every sentence is also shown as a subtitle, and the speaker button repeats it.
import Phaser from 'phaser';
import { Content } from './content';
import { Save } from './save';

export const bus = new Phaser.Events.EventEmitter();

class VoiceManager {
  private voice: SpeechSynthesisVoice | null = null;
  private audio: HTMLAudioElement | null = null;
  last = '';
  voicesLoaded = false;

  init() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      if (vs.length) this.voicesLoaded = true;
      const he = vs.filter((v) => /^(he|iw)/i.test(v.lang));
      // Prefer natural/online voices when there are several.
      this.voice = he.find((v) => /natural|online|google/i.test(v.name)) ?? he[0] ?? null;
      bus.emit('voices');
    };
    pick();
    speechSynthesis.addEventListener?.('voiceschanged', pick);
  }

  get hebrewVoiceName(): string | null { return this.voice?.name ?? null; }

  /** True when the game can speak by itself. */
  get canSpeak(): boolean {
    const mode = Save.data.settings.voice;
    if (mode === 'parent') return false;
    if (!('speechSynthesis' in window)) return false;
    return mode === 'tts' || !!this.voice;
  }

  say(text: string, opts: { quiet?: boolean } = {}) {
    if (!text) return;
    this.last = text;
    this.stop();
    const clip = Content.voiceClips[text];
    const parentReads = !clip && !this.canSpeak;
    if (!opts.quiet) bus.emit('subtitle', text, parentReads);
    if (clip) {
      this.audio = new Audio(clip);
      void this.audio.play().catch(() => this.speak(text));
      return;
    }
    if (!parentReads) this.speak(text);
  }

  private speak(text: string) {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL';
    if (this.voice) u.voice = this.voice;
    u.rate = Save.data.settings.rate;
    u.pitch = 1.08;
    speechSynthesis.speak(u);
  }

  repeat() { if (this.last) this.say(this.last); }

  stop() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (this.audio) { this.audio.pause(); this.audio = null; }
  }
}

export const Voice = new VoiceManager();
