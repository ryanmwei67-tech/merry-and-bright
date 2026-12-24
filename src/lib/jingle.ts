// A soft "Jingle Bells" played with synthesized bells, so no audio file is needed.
const NOTE: Record<string, number> = {
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

// [note, beats]
const MELODY: ReadonlyArray<readonly [string, number]> = [
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1],
  ["D5", 2], ["G5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5],
  ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1],
  ["C5", 4],
];

const BEAT = 0.36; // seconds
const LOOKAHEAD = 0.4;

export class JinglePlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private index = 0;
  private nextTime = 0;
  private beatsUntilShake = 0;

  async start(): Promise<void> {
    if (!this.ctx) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
      const channel = noise.getChannelData(0);
      for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
      this.ctx = ctx;
      this.master = master;
      this.noise = noise;
    }
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    await ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.16, ctx.currentTime, 0.4);
    if (this.timer === null) {
      this.index = 0;
      this.beatsUntilShake = 0;
      this.nextTime = ctx.currentTime + 0.1;
      this.timer = window.setInterval(() => this.schedule(), 100);
      this.schedule();
    }
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    window.setTimeout(() => {
      if (this.timer === null) void ctx.suspend();
    }, 500);
  }

  dispose(): void {
    this.stop();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }

  private schedule(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      const step = MELODY[this.index];
      if (!step) break;
      const [name, beats] = step;
      const freq = NOTE[name];
      if (freq !== undefined) this.bell(freq, this.nextTime, beats * BEAT);
      // sleigh bells on every beat
      let offset = this.beatsUntilShake;
      while (offset < beats) {
        this.shake(this.nextTime + offset * BEAT);
        offset += 1;
      }
      this.beatsUntilShake = offset - beats;
      this.nextTime += beats * BEAT;
      this.index = (this.index + 1) % MELODY.length;
      if (this.index === 0) this.nextTime += BEAT * 2;
    }
  }

  private bell(freq: number, at: number, length: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const decay = Math.max(0.9, length + 0.7);
    const partials: ReadonlyArray<readonly [number, number, OscillatorType]> = [
      [1, 0.5, "sine"],
      [2, 0.16, "sine"],
      [3.01, 0.07, "sine"],
      [0.5, 0.12, "triangle"],
    ];
    for (const [ratio, level, type] of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq * ratio;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + decay / Math.sqrt(ratio));
      osc.connect(gain).connect(master);
      osc.start(at);
      osc.stop(at + decay + 0.05);
    }
  }

  private shake(at: number): void {
    const ctx = this.ctx;
    const master = this.master;
    const noise = this.noise;
    if (!ctx || !master || !noise) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 7200;
    filter.Q.value = 3;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.09, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
    src.connect(filter).connect(gain).connect(master);
    src.start(at);
    src.stop(at + 0.18);
  }
}
