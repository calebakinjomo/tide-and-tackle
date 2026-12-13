// Tide & Tackle — sound. Every sound is synthesized live with WebAudio:
// no audio files, no network, just oscillators and filtered noise.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.waveGain = null;
    this._waveTimer = null;
  }

  // Created lazily on the first user gesture, so browsers allow it.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startAmbience();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol, filterFreq, type) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // A soft cast whoosh, then a plop when the bobber lands.
  cast() {
    this._noise(0.25, 0.18, 900, 'highpass');
    setTimeout(() => this.splash(0.5), 320);
  }

  splash(strength) {
    this._noise(0.35, 0.25 * strength, 700);
    this._tone(320, 0.18, 'sine', 0.10, 90);
  }

  // The bite: a bright pluck, twice, like a bell on the rod tip.
  bite() {
    this._tone(880, 0.12, 'triangle', 0.22);
    setTimeout(() => this._tone(1174, 0.16, 'triangle', 0.22), 110);
  }

  // Reel clicks while the player holds the reel.
  reelClick() {
    this._tone(1900, 0.03, 'square', 0.05);
  }

  // A rising arpeggio when a catch lands on the dock.
  catchFanfare(rare) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => setTimeout(() => this._tone(n, 0.22, 'triangle', 0.18), i * 90));
    this._noise(0.3, 0.08, 2400, 'highpass');
  }

  // A dull snap when the line gives way.
  lineSnap() {
    this._noise(0.12, 0.3, 2500, 'highpass');
    this._tone(180, 0.25, 'sawtooth', 0.12, 60);
  }

  // A soft escape blip when a fish slips away.
  escape() {
    this._tone(420, 0.3, 'sine', 0.12, 160);
  }

  // Coins: a small two-note clink.
  coin() {
    this._tone(1320, 0.09, 'sine', 0.14);
    setTimeout(() => this._tone(1760, 0.14, 'sine', 0.14), 70);
  }

  // Shop purchase: a warm chime.
  buy() {
    this._tone(660, 0.15, 'triangle', 0.16);
    setTimeout(() => this._tone(990, 0.25, 'triangle', 0.16), 90);
  }

  // Gentle looping waves: a slow swell of filtered noise, re-triggered.
  startAmbience() {
    if (!this.ctx || this._waveTimer) return;
    const swell = () => {
      if (!this.muted && this.ctx) {
        const t0 = this.ctx.currentTime;
        const len = Math.floor(this.ctx.sampleRate * 3.2);
        const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = Math.sin((i / len) * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env * 0.5;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.05;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(t0);
      }
      this._waveTimer = setTimeout(swell, 3200 + Math.random() * 1200);
    };
    swell();
  }
}
