import type { ItemKind } from './levels';

/** All sounds are made on the fly with Web Audio. */
export class Sound {
  muted = false;
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private lastThud = 0;

  /** Browsers only allow sound after a tap or key press, so call this from one. */
  wake(): void {
    if (!this.ctx) {
      if (typeof AudioContext === 'undefined') return;
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.5;
      const squash = this.ctx.createDynamicsCompressor();
      this.out.connect(squash).connect(this.ctx.destination);
      this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  break(kind: ItemKind): void {
    if (kind === 'castle' || kind === 'snowman') {
      this.hiss(0.28, 700, 0.8); // a soft crumble
      this.tone('sine', 150, 70, 0.14, 0.3);
    } else if (kind === 'pot' || kind === 'gnome') {
      this.hiss(0.25, 500, 0.7);
      this.tone('sine', 110, 50, 0.2, 0.6);
    } else {
      this.hiss(0.3, 3500, 0.5);
      for (let i = 0; i < 4; i++) {
        this.tone('triangle', 1800 + Math.random() * 2600, 1500, 0.12, 0.12, i * 0.035);
      }
    }
    if (kind === 'bowl') this.sad();
  }

  chime(multiplier: number): void {
    const note = 392 * 2 ** ([0, 2, 4, 7, 12][multiplier - 1] / 12);
    this.tone('sine', note, note, 0.22, 0.25, 0.04);
  }

  thud(speed: number): void {
    const now = this.ctx?.currentTime ?? 0;
    if (now - this.lastThud < 0.05) return;
    this.lastThud = now;
    this.tone('sine', 150, 60, 0.1, Math.min(0.5, speed / 25));
  }

  pounce(): void {
    this.hiss(0.18, 900, 0.25);
    this.meow(620, 0.22);
  }

  bounce(): void {
    this.tone('sine', 130, 420, 0.28, 0.5);
  }

  treat(): void {
    this.hiss(0.07, 1800, 0.4); // crunch
    this.tone('triangle', 660, 660, 0.12, 0.3, 0.08);
    this.tone('triangle', 990, 990, 0.25, 0.3, 0.18);
  }

  catnip(): void {
    [660, 830, 990, 1320].forEach((note, i) => this.tone('sine', note, note * 1.02, 0.2, 0.22, i * 0.07));
  }

  /** A hard knock on something that is still in one piece. */
  crack(): void {
    this.hiss(0.06, 2600, 0.4);
    this.tone('triangle', 1250, 1150, 0.14, 0.25, 0.02);
    this.tone('triangle', 1700, 1600, 0.12, 0.2, 0.07); // coins
  }

  bark(): void {
    for (const delay of [0, 0.24, 0.62]) {
      this.tone('sawtooth', 340, 150, 0.13, 0.4, delay);
      this.tone('square', 230, 110, 0.12, 0.18, delay);
    }
  }

  footstep(urgency: number): void {
    this.tone('sine', 85, 40, 0.16, 0.3 + 0.7 * urgency);
    this.hiss(0.06, 250, 0.2 + 0.3 * urgency);
  }

  win(stars: number): void {
    for (let i = 0; i < stars; i++) {
      const note = [523, 659, 784][i];
      this.tone('triangle', note, note, 0.4, 0.35, 0.3 + i * 0.28);
    }
    this.meow(520, 0.5, 0.35 + stars * 0.28);
  }

  sad(): void {
    this.tone('triangle', 330, 220, 0.5, 0.3, 0.1);
  }

  private meow(pitch: number, length: number, delay = 0): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(pitch * 0.8, t);
    osc.frequency.linearRampToValueAtTime(pitch * 1.25, t + length * 0.35);
    osc.frequency.linearRampToValueAtTime(pitch * 0.7, t + length);
    const mouth = this.ctx.createBiquadFilter();
    mouth.type = 'bandpass';
    mouth.Q.value = 3;
    mouth.frequency.setValueAtTime(800, t);
    mouth.frequency.linearRampToValueAtTime(1900, t + length * 0.4);
    mouth.frequency.linearRampToValueAtTime(700, t + length);
    osc.connect(mouth).connect(this.envelope(t, length, 0.3));
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  private tone(type: OscillatorType, from: number, to: number, length: number, volume: number, delay = 0): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    osc.connect(this.envelope(t, length, volume));
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  private hiss(length: number, pitch: number, volume: number): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = pitch;
    filter.Q.value = 0.8;
    src.connect(filter).connect(this.envelope(t, length, volume));
    src.start(t, Math.random() * 0.5);
    src.stop(t + length + 0.05);
  }

  private envelope(t: number, length: number, volume: number): GainNode {
    const gain = this.ctx!.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.001), t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    gain.connect(this.out);
    return gain;
  }
}
