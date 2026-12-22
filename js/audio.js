/**
 * Web Audio receiver: looping soundtrack with dynamic lowpass clarity,
 * bidirectional scrub playback (forward + reversed buffer), ambient holds,
 * stereo-panned sound effects, and synthesized pentatonic lock chimes.
 */

import { AUDIO_FILES } from "./config.js";

const STORAGE_KEY = "hrishikesh:muted";
const PENTATONIC = [0, 3, 5, 7, 10];

export class Receiver {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.filter = null;
    this.analyser = null;
    this.music = null;
    this.buffers = new Map();
    this.wave = new Uint8Array(1024);
    this.lastHover = 0;
    this.scrubVoice = null;
    this.holds = new Map();
    this.muted = true;
  }

  static storedMuted() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  get started() {
    return this.ctx !== null;
  }

  start(withSound) {
    if (!this.ctx) this.boot();
    this.setMuted(!withSound);
  }

  boot() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.master.connect(this.analyser).connect(ctx.destination);

    this.music = new Audio(AUDIO_FILES.music);
    this.music.loop = true;
    this.music.preload = "none";

    const src = ctx.createMediaElementSource(this.music);
    this.filter = ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 2400;
    this.filter.Q.value = 0.9;

    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0.55;
    src.connect(this.filter).connect(this.musicGain).connect(this.master);

    for (const [key, url] of Object.entries(AUDIO_FILES)) {
      if (key === "music") continue;
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => this.buffers.set(key, decoded))
        .catch(() => {});
    }
  }

  setMuted(muted) {
    if (!this.ctx || !this.master || !this.music) return;
    this.muted = muted;
    try {
      localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
    } catch {}
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(muted ? 0 : 1, now, muted ? 0.15 : 0.6);
    if (muted) {
      setTimeout(() => {
        if (this.muted) this.music?.pause();
      }, 900);
    } else {
      this.ctx.resume();
      this.music.play().catch(() => {});
    }
  }

  setClarity(value, seconds = 2) {
    if (!this.ctx || !this.filter) return;
    const freq = 900 * 20 ** Math.min(1, Math.max(0, value));
    this.filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, seconds / 3);
  }

  duck(level, seconds = 1.2) {
    if (!this.ctx || !this.musicGain) return;
    this.musicGain.gain.setTargetAtTime(0.55 * level, this.ctx.currentTime, seconds / 3);
  }

  makeScrub(ctx, dest, buffer) {
    const rev = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
    for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
      rev.getChannelData(ch).set(buffer.getChannelData(ch).slice().reverse());
    }
    const spawn = (buf) => {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(dest);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(0, Math.random() * buf.duration);
      return { gain, src };
    };
    const fwd = spawn(buffer);
    const bwd = spawn(rev);
    return { forward: fwd.gain, reverse: bwd.gain, sources: [fwd.src, bwd.src] };
  }

  scrub(velocity) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    if (!this.scrubVoice) {
      const buf = this.buffers.get("scrub");
      if (!buf || velocity === 0) return;
      this.scrubVoice = this.makeScrub(ctx, this.master, buf);
    }
    const v = Math.max(-1, Math.min(1, velocity));
    const now = ctx.currentTime;
    const { forward, reverse, sources } = this.scrubVoice;
    for (const [gain, mag] of [
      [forward, Math.max(0, v)],
      [reverse, Math.max(0, -v)],
    ]) {
      const target = mag ** 0.8 * 0.55;
      gain.gain.setTargetAtTime(target, now, target > gain.gain.value ? 0.04 : 0.22);
    }
    for (const src of sources) {
      src.playbackRate.setTargetAtTime(0.9 + 0.25 * Math.abs(v), now, 0.1);
    }
  }

  hold(key, active, volume = 0.5) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    const existing = this.holds.get(key);
    if (!active) {
      if (existing) {
        this.holds.delete(key);
        existing.gain.gain.cancelScheduledValues(now);
        existing.gain.gain.setTargetAtTime(0, now, 0.25);
        existing.src.stop(now + 1.6);
      }
      return;
    }
    const buf = this.buffers.get(key);
    if (existing || !buf) return;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(volume, now, 0.35);
    gain.connect(this.master);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain);
    src.start(now, Math.random() * buf.duration);
    this.holds.set(key, { gain, src });
  }

  playLock(ctx, dest, pitch) {
    const semitones = PENTATONIC[((pitch % 5) + 5) % 5] + 12 * Math.floor(pitch / 5);
    const freq = 440 * 2 ** (semitones / 12);
    const now = ctx.currentTime;
    for (const [mult, peak, dur, type] of [
      [1, 0.02, 0.6, "sine"],
      [2.005, 0.006, 0.25, "triangle"],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq * mult;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
      osc.connect(gain).connect(dest);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  }

  play(name, opts = {}) {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.muted) return;
    const buf = this.buffers.get(name);
    if (!buf && name !== "lock") return;
    if (name === "hover") {
      const now = performance.now();
      if (now - this.lastHover < 60) return;
      this.lastHover = now;
    }
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, opts.pan ?? 0));
    const gain = ctx.createGain();
    gain.gain.value = opts.volume ?? 1;
    gain.connect(panner).connect(this.master);

    if (!buf) {
      this.playLock(ctx, gain, opts.pitch ?? 0);
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 2 ** ((opts.pitch ?? 0) / 12);
    src.connect(gain);
    src.start();

    if (opts.seconds) {
      const stopAt = ctx.currentTime + opts.seconds;
      gain.gain.setValueAtTime(gain.gain.value, Math.max(ctx.currentTime, stopAt - 0.3));
      gain.gain.linearRampToValueAtTime(0, stopAt);
      src.stop(stopAt + 0.05);
    }
  }

  level = () => {
    if (!this.analyser || this.muted) return 0;
    this.analyser.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (const v of this.wave) {
      const d = (v - 128) / 128;
      sum += d * d;
    }
    return Math.min(1, 4 * Math.sqrt(sum / this.wave.length));
  };

  waveform() {
    if (!this.analyser || this.muted) return null;
    this.analyser.getByteTimeDomainData(this.wave);
    return this.wave;
  }

  pause() {
    this.ctx?.suspend();
  }

  resume() {
    if (!this.muted) this.ctx?.resume();
  }
}
