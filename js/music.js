// A soft, original music-box lullaby generated live with the Web Audio API.
// If CONFIG.musicUrl is set, that audio file is played instead.

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// D – Bm – G – A   (8 bars, eighth notes, null = rest)
const CHORDS = [
  [50, 'M'], [47, 'm'], [43, 'M'], [45, 'M'],
  [50, 'M'], [47, 'm'], [43, 'M'], [45, 'M'],
];
const MELODY = [
  [66, null, 69, null, 74, null, 73, 74],
  [76, null, 74, null, 71, null, null, null],
  [71, null, 74, null, 79, null, 78, 76],
  [76, null, null, 73, 69, null, null, null],
  [66, null, 69, null, 74, null, 76, 78],
  [78, null, 76, null, 74, null, 71, null],
  [74, null, 71, null, 67, null, 69, 71],
  [69, null, null, null, 73, null, null, null],
];
const ARP = { M: [0, 7, 12, 16, 19, 16, 12, 7], m: [0, 7, 12, 15, 19, 15, 12, 7] };

export class Music {
  constructor(url) {
    this.url = url;
    this.on = false;
    this.started = false;
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.on = true;
    if (this.url) {
      this.audio = new Audio(this.url);
      this.audio.loop = true;
      this.audio.volume = 0;
      this.audio.play().catch(() => {});
      this.fadeAudio(0.6);
      return;
    }
    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 4);
    // reverb
    const len = ctx.sampleRate * 3.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    const dry = ctx.createGain(); dry.gain.value = 0.7;
    this.bus = ctx.createGain();
    this.bus.connect(dry).connect(this.master);
    this.bus.connect(verb).connect(wet).connect(this.master);
    this.master.connect(ctx.destination);

    this.step = 0;
    this.eighth = 60 / 72 / 2;
    this.next = ctx.currentTime + 0.3;
    this.timer = setInterval(() => this.schedule(), 40);
  }

  note(midi, time, gain, decay, bright = 0.25) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(gain, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    g.connect(this.bus);
    const f = mtof(midi);
    const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 3.0;
    const g2 = ctx.createGain(); g2.gain.value = bright * 0.35;
    o1.connect(g); o2.connect(g2).connect(g);
    o1.start(time); o2.start(time);
    o1.stop(time + decay + 0.05); o2.stop(time + decay + 0.05);
  }

  schedule() {
    if (!this.ctx) return;
    while (this.next < this.ctx.currentTime + 0.25) {
      const bar = Math.floor(this.step / 8) % 8, s = this.step % 8;
      const [root, q] = CHORDS[bar];
      this.note(root + 12 + ARP[q][s], this.next, 0.05, 1.6, 0.1);
      if (s === 0) this.note(root - 12 + 12, this.next, 0.08, 3.2, 0.02);
      const m = MELODY[bar][s];
      const cycle = Math.floor(this.step / 64);
      if (m && cycle % 3 !== 2) this.note(m + 12, this.next + (Math.random() * 0.012), 0.11, 2.4, 0.3);
      this.next += this.eighth;
      this.step++;
    }
  }

  fadeAudio(to) {
    const a = this.audio, from = a.volume, t0 = performance.now();
    const f = () => {
      const k = Math.min(1, (performance.now() - t0) / 1500);
      a.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(f); else if (to === 0) a.pause();
    };
    if (to > 0) a.play().catch(() => {});
    f();
  }

  toggle() {
    if (!this.started) { this.start(); return true; }
    this.on = !this.on;
    if (this.audio) this.fadeAudio(this.on ? 0.6 : 0);
    else {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(this.on ? 0.55 : 0, t + 1.2);
    }
    return this.on;
  }

  // a little sparkle sound for interactions
  chime(high = 0) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime;
    [81, 86, 90].forEach((m, i) => this.note(m + high, t + i * 0.07, 0.06, 1.4, 0.4));
  }
}
