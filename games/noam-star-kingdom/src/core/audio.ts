// Audio Manager: all sound effects and the music are synthesised with Web Audio,
// so the game needs no sound files and works offline.
import { Save } from './save';

export type Sfx =
  | 'click' | 'pop' | 'collect' | 'star' | 'success' | 'wrong' | 'kick' | 'whoosh' | 'crack'
  | 'cheer' | 'honk' | 'chomp' | 'unlock' | 'magic' | 'bounce' | 'goal' | 'roar' | 'jump' | 'chest' | 'step';

class AudioManager {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private musicTimer = 0;
  private musicStep = 0;
  private engineOsc: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  musicTheme: 'map' | 'play' = 'map';

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = 0.55; this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain(); this.musicBus.gain.value = 0.11; this.musicBus.connect(this.master);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (Save.data.settings.music) this.startMusic();
  }

  private tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; at?: number; to?: number; attack?: number } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (opts.at ?? 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = opts.type ?? 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    const v = opts.vol ?? 0.4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (opts.attack ?? 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  private noise(dur: number, opts: { vol?: number; at?: number; freq?: number; q?: number; type?: BiquadFilterType; sweepTo?: number } = {}) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime + (opts.at ?? 0);
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = opts.type ?? 'bandpass'; f.frequency.setValueAtTime(opts.freq ?? 1200, t); f.Q.value = opts.q ?? 1;
    if (opts.sweepTo) f.frequency.exponentialRampToValueAtTime(opts.sweepTo, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  play(name: Sfx) {
    if (!this.ctx || !Save.data.settings.sfx) return;
    const N = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
    switch (name) {
      case 'click': this.tone(660, 0.08, { type: 'triangle', vol: 0.25, to: 880 }); break;
      case 'pop': this.tone(400, 0.12, { type: 'sine', vol: 0.4, to: 900 }); break;
      case 'step': this.tone(180, 0.05, { type: 'triangle', vol: 0.08, to: 120 }); break;
      case 'collect': this.tone(N[2], 0.12, { type: 'triangle', vol: 0.3 }); this.tone(N[4], 0.18, { type: 'triangle', vol: 0.3, at: 0.07 }); break;
      case 'star': [0, 2, 4, 5].forEach((n, i) => this.tone(N[n] * 1.5, 0.22, { type: 'sine', vol: 0.22, at: i * 0.06 })); break;
      case 'success': [0, 2, 4, 7].forEach((n, i) => this.tone(N[n], 0.35, { type: 'triangle', vol: 0.28, at: i * 0.1 })); break;
      case 'wrong': this.tone(330, 0.22, { type: 'sine', vol: 0.25, to: 260 }); this.tone(262, 0.3, { type: 'sine', vol: 0.2, at: 0.15, to: 220 }); break;
      case 'kick': this.tone(140, 0.18, { type: 'sine', vol: 0.7, to: 50 }); this.noise(0.06, { vol: 0.35, freq: 2500 }); break;
      case 'whoosh': this.noise(0.45, { vol: 0.2, freq: 400, sweepTo: 3000, q: 2 }); break;
      case 'crack': this.noise(0.12, { vol: 0.4, freq: 3000, q: 4 }); this.noise(0.1, { vol: 0.35, freq: 2000, q: 4, at: 0.12 }); break;
      case 'cheer': this.noise(1.6, { vol: 0.28, freq: 1400, q: 0.7 }); [0, 0.2, 0.45].forEach((a) => this.noise(0.3, { vol: 0.12, freq: 2600, q: 3, at: a })); break;
      case 'honk': this.tone(392, 0.18, { type: 'square', vol: 0.12 }); this.tone(494, 0.18, { type: 'square', vol: 0.1 }); this.tone(392, 0.2, { type: 'square', vol: 0.12, at: 0.22 }); break;
      case 'chomp': [0, 0.16, 0.32].forEach((a) => { this.tone(220, 0.08, { type: 'square', vol: 0.12, at: a, to: 120 }); this.noise(0.05, { vol: 0.2, freq: 900, at: a }); }); break;
      case 'unlock': [0, 2, 4, 7, 9, 12].forEach((s, i) => this.tone(523.25 * Math.pow(2, s / 12), 0.3, { type: 'triangle', vol: 0.2, at: i * 0.08 })); break;
      case 'magic': for (let i = 0; i < 8; i++) this.tone(1200 + Math.random() * 1600, 0.25, { type: 'sine', vol: 0.08, at: i * 0.05 }); break;
      case 'bounce': this.tone(300, 0.15, { type: 'sine', vol: 0.35, to: 600 }); break;
      case 'goal': this.play('cheer'); [0, 4, 7, 12].forEach((s, i) => this.tone(392 * Math.pow(2, s / 12), 0.4, { type: 'square', vol: 0.07, at: 0.1 + i * 0.12 })); break;
      case 'roar': this.tone(160, 0.5, { type: 'sawtooth', vol: 0.12, to: 320 }); this.noise(0.4, { vol: 0.15, freq: 600 }); break;
      case 'jump': this.tone(300, 0.2, { type: 'triangle', vol: 0.25, to: 700 }); break;
      case 'chest': this.tone(200, 0.3, { type: 'triangle', vol: 0.2, to: 120 }); this.play('unlock'); break;
    }
  }

  // ---- music: a gentle looping tune -------------------------------------------------------
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const beat = 0.26;
    let next = this.ctx.currentTime + 0.1;
    const tick = () => {
      if (!this.ctx) return;
      while (next < this.ctx.currentTime + 0.5) { this.musicNote(this.musicStep++, next); next += beat; }
    };
    this.musicTimer = window.setInterval(tick, 100);
  }

  stopMusic() { window.clearInterval(this.musicTimer); this.musicTimer = 0; }

  setMusic(on: boolean) { Save.data.settings.music = on; Save.save(); on ? this.startMusic() : this.stopMusic(); }

  private musicNote(step: number, t: number) {
    if (!this.ctx) return;
    const chords = this.musicTheme === 'map'
      ? [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
      : [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]];
    const melodyA = [12, -1, 14, 16, 19, -1, 16, 14, 12, -1, 9, 12, 14, -1, -1, -1];
    const melodyB = [7, 9, 12, -1, 11, -1, 9, 7, 9, -1, 12, 14, 12, -1, -1, -1];
    const bar = Math.floor(step / 8) % 4;
    const chord = chords[bar];
    const base = 261.63;
    const f = (s: number) => base * Math.pow(2, s / 12);
    const voice = (freq: number, dur: number, vol: number, type: OscillatorType) => {
      const o = this.ctx!.createOscillator(); const g = this.ctx!.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.musicBus); o.start(t); o.stop(t + dur + 0.05);
    };
    if (step % 8 === 0) voice(f(chord[0] - 12), 1.9, 0.5, 'triangle');
    if (step % 2 === 0) voice(f(chord[(step / 2) % 3]), 0.45, 0.22, 'sine');
    const mel = (Math.floor(step / 32) % 2 === 0 ? melodyA : melodyB)[step % 16];
    if (mel >= 0) voice(f(mel), 0.4, 0.35, 'triangle');
  }

  // ---- car engine hum ---------------------------------------------------------------------
  engine(on: boolean, speed = 0.5) {
    if (!this.ctx || !Save.data.settings.sfx) return;
    if (on && !this.engineOsc) {
      this.engineOsc = this.ctx.createOscillator(); this.engineOsc.type = 'sawtooth';
      this.engineOsc2 = this.ctx.createOscillator(); this.engineOsc2.type = 'square';
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
      this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0.05;
      this.engineOsc.connect(f); this.engineOsc2.connect(f); f.connect(this.engineGain); this.engineGain.connect(this.sfxBus);
      this.engineOsc.start(); this.engineOsc2.start();
    }
    if (on && this.engineOsc && this.engineOsc2) {
      this.engineOsc.frequency.setTargetAtTime(55 + speed * 50, this.ctx.currentTime, 0.2);
      this.engineOsc2.frequency.setTargetAtTime(27 + speed * 25, this.ctx.currentTime, 0.2);
    }
    if (!on && this.engineOsc) {
      this.engineGain?.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      const a = this.engineOsc, b = this.engineOsc2;
      window.setTimeout(() => { a.stop(); b?.stop(); }, 400);
      this.engineOsc = null; this.engineOsc2 = null; this.engineGain = null;
    }
  }
}

export const Sound = new AudioManager();
