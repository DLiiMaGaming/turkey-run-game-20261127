// Gobble Dash — all sound, synthesized live with WebAudio.
// One clear job: every beep, gobble and jingle the game makes, with no
// audio files at all. Nothing here loads over the network.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this._musicTimer = null;
    this._musicStep = 0;
  }

  // The browser only lets audio start after a user gesture, so the first
  // click or keypress wakes the context; every call before that is a no-op.
  ensure() {
    if (!this.context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.context = new AudioContext();
      } catch (err) {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
    return this.context;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, startAt, length, type, volume, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + startAt + length);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startAt + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + length + 0.05);
  }

  // The turkey's signature: three fast descending clucks.
  gobble() {
    this._tone(620, 0, 0.09, 'square', 0.12, 420);
    this._tone(540, 0.1, 0.09, 'square', 0.12, 360);
    this._tone(460, 0.2, 0.14, 'square', 0.12, 300);
  }

  // A close shave with a carving knife: two quick notes, higher than a
  // pickup, so the ear knows it was skill, not a snack.
  nearMiss() {
    this._tone(990, 0, 0.08, 'triangle', 0.14);
    this._tone(1320, 0.07, 0.12, 'triangle', 0.14);
  }

  jump() {
    this._tone(300, 0, 0.16, 'sine', 0.14, 640);
  }

  pickup(combo) {
    const base = 660 + Math.min(combo, 5) * 60;
    this._tone(base, 0, 0.1, 'triangle', 0.16);
    this._tone(base * 1.5, 0.08, 0.14, 'triangle', 0.16);
  }

  hurt() {
    this._tone(220, 0, 0.25, 'sawtooth', 0.16, 90);
  }

  // Two-tone alarm when the farmer spots the turkey.
  spotted() {
    this._tone(880, 0, 0.14, 'square', 0.14);
    this._tone(660, 0.15, 0.14, 'square', 0.14);
    this._tone(880, 0.3, 0.2, 'square', 0.14);
  }

  hide() {
    this._tone(500, 0, 0.12, 'sine', 0.1, 320);
    this._tone(320, 0.12, 0.18, 'sine', 0.1, 200);
  }

  caught() {
    // A little descending "womp womp" for the dinner table.
    const notes = [392, 370, 349, 311];
    notes.forEach((freq, i) => this._tone(freq, i * 0.22, 0.24, 'triangle', 0.16));
  }

  escaped() {
    // A bright little fanfare for the woods.
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => this._tone(freq, i * 0.12, 0.22, 'triangle', 0.16));
    this._tone(1319, 0.5, 0.4, 'triangle', 0.14);
  }

  click() {
    this._tone(800, 0, 0.06, 'sine', 0.1);
  }

  // A cheerful plucky bassline that loops while the run is on. Deliberately
  // simple: four bars of root notes with a hop on the off-beat.
  startMusic() {
    if (this._musicTimer) return;
    const bassline = [131, 131, 165, 196, 131, 131, 175, 196];
    this._musicStep = 0;
    this._musicTimer = setInterval(() => {
      if (this.muted) return;
      const note = bassline[this._musicStep % bassline.length];
      this._tone(note, 0, 0.22, 'triangle', 0.07);
      if (this._musicStep % 2 === 1) this._tone(note * 2, 0, 0.1, 'sine', 0.04);
      this._musicStep += 1;
    }, 240);
  }

  stopMusic() {
    if (this._musicTimer) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
  }
}
