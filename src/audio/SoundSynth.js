/**
 * Qixi Dreamy Celestial Sound Synthesizer (Web Audio API)
 * Generates ambient galactic soundscapes, harp chimes, and interactive spark tones.
 */

export class SoundSynth {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.35;
    this.masterGain = null;
    this.timer = null;
    
    // Pentatonic romantic celestial scale (Hz)
    // D major / F# minor pentatonic notes (Celestial harmony)
    this.scale = [
      293.66, // D4
      329.63, // E4
      369.99, // F#4
      440.00, // A4
      493.88, // B4
      587.33, // D5
      659.25, // E5
      739.99, // F#5
      880.00, // A5
      987.77, // B5
      1174.66 // D6
    ];
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Audio init failed:", e);
    }
  }

  start() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = true;
    this.scheduleAmbientChimes();
    this.startDronePad();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  setVolume(val) {
    this.volume = val;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.linearRampToValueAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime + 0.1
      );
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.linearRampToValueAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime + 0.1
      );
    }
    return this.isMuted;
  }

  startDronePad() {
    if (!this.ctx || !this.isPlaying) return;

    try {
      const baseFreqs = [146.83, 220.00, 293.66, 369.99]; // D3, A3, D4, F#4
      baseFreqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400 + idx * 100, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 3);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        
        setInterval(() => {
          if (!this.isPlaying || !this.ctx) return;
          const detune = Math.sin(Date.now() * 0.001 + idx) * 15;
          osc.detune.setValueAtTime(detune, this.ctx.currentTime);
        }, 100);
      });
    } catch (e) {
      console.warn("Drone pad error:", e);
    }
  }

  scheduleAmbientChimes() {
    if (!this.isPlaying) return;

    const note = this.scale[Math.floor(Math.random() * this.scale.length)];
    this.playTone(note, 'sine', 1.8, 0.08);

    if (Math.random() > 0.6) {
      setTimeout(() => {
        const harmonyNote = this.scale[Math.floor(Math.random() * this.scale.length)];
        this.playTone(harmonyNote, 'triangle', 2.2, 0.05);
      }, 250);
    }

    const nextDelay = 800 + Math.random() * 2200;
    this.timer = setTimeout(() => this.scheduleAmbientChimes(), nextDelay);
  }

  playTone(freq, type = 'sine', duration = 1.5, vol = 0.1) {
    if (!this.ctx) this.init();
    if (!this.ctx || this.isMuted) return;

    try {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    } catch (e) {
      console.warn("Audio playback error:", e);
    }
  }

  playSpark(xPercentage = 0.5) {
    this.playSparkEffect(xPercentage);
  }

  playSparkEffect(xPercentage = 0.5) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const pct = typeof xPercentage === 'number' ? xPercentage : 0.5;
      const index = Math.floor(Math.abs(pct) * this.scale.length) % this.scale.length;
      const freq = this.scale[clamp(index, 0, this.scale.length - 1)];

      this.playTone(freq, 'sine', 1.2, 0.15);
      this.playTone(freq * 1.5, 'triangle', 0.8, 0.05);
    } catch (e) {
      console.warn("Spark audio error:", e);
    }
  }

  playChime() {
    this.playTone(880.00, 'sine', 1.2, 0.15);
    setTimeout(() => this.playTone(1174.66, 'sine', 1.5, 0.12), 120);
  }

  playWhoosh() {
    this.playTone(220.00, 'triangle', 0.6, 0.08);
  }

  playMagpieChirp() {
    this.playTone(987.77, 'sine', 0.3, 0.12);
    setTimeout(() => this.playTone(1318.51, 'sine', 0.4, 0.10), 80);
  }

  playOrbChime() {
    this.playTone(587.33, 'sine', 0.8, 0.18);
    setTimeout(() => this.playTone(880.00, 'sine', 1.0, 0.15), 100);
    setTimeout(() => this.playTone(1174.66, 'sine', 1.4, 0.12), 200);
  }
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
