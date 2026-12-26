// Motor de audio procedural WebAudio para Duelo Cultura v7
// Sin archivos con copyright y sin autoplay antes de la interacción del usuario.

const SIMON_FREQS = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5
const MUSIC_NOTES = [
  220, 261.63, 329.63, 293.66,
  220, 261.63, 392.0, 329.63,
  196, 246.94, 329.63, 293.66,
  174.61, 220, 261.63, 329.63,
];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = false;
    this.musicVol = 0.25;
    this.sfxVol = 0.55;
    this.musicTimer = null;
    this.step = 0;
    this.musicActive = false;
  }

  configure({ muted, musicVol, sfxVol }) {
    if (typeof muted === 'boolean') this.muted = muted;
    if (typeof musicVol === 'number') this.musicVol = Math.max(0, Math.min(1, musicVol));
    if (typeof sfxVol === 'number') this.sfxVol = Math.max(0, Math.min(1, sfxVol));
    if (this.muted || this.musicVol <= 0.01) {
      this.stopMusic();
    } else if (this.musicActive && this.unlocked && !this.musicTimer) {
      this._startMusicLoop();
    }
  }

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.unlocked = true;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicActive && !this.muted && this.musicVol > 0.01) {
        this._startMusicLoop();
      }
    } catch {
      // Sin soporte de AudioContext
    }
  }

  _tone(freq, dur = 0.14, type = 'triangle', gainPeak = 0.14, delay = 0, slideTo = null) {
    if (this.muted || this.sfxVol <= 0.01 || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      }
      const vol = gainPeak * this.sfxVol;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // Ignorar errores transitorios de audio
    }
  }

  startMusic() {
    this.musicActive = true;
    if (!this.unlocked || this.muted || this.musicVol <= 0.01) return;
    if (!this.musicTimer) this._startMusicLoop();
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _startMusicLoop() {
    this.stopMusic();
    this.musicTimer = setInterval(() => {
      if (this.muted || this.musicVol <= 0.01 || !this.ctx || document.hidden) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = MUSIC_NOTES[this.step % MUSIC_NOTES.length];
      // Arpegio synthwave suave
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.step % 4 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const v = 0.065 * this.musicVol;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(v, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);

      // Bajo cada 4 pasos
      if (this.step % 4 === 0) {
        const bass = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bass.type = 'sawtooth';
        bass.frequency.setValueAtTime(freq / 2, now);
        const bv = 0.022 * this.musicVol;
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.linearRampToValueAtTime(bv, now + 0.02);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, now);
        bass.connect(filter);
        filter.connect(bg);
        bg.connect(this.ctx.destination);
        bass.start(now);
        bass.stop(now + 0.44);
      }

      this.step++;
    }, 290);
  }

  play(name, extra = 0) {
    if (this.muted || this.sfxVol <= 0.01 || !this.ctx) return;
    switch (name) {
      case 'click':
        this._tone(620, 0.06, 'sine', 0.08);
        break;
      case 'correct':
        this._tone(523.25, 0.12, 'triangle', 0.14, 0);
        this._tone(659.25, 0.12, 'triangle', 0.14, 0.07);
        this._tone(783.99, 0.2, 'triangle', 0.16, 0.14);
        break;
      case 'wrong':
        this._tone(220, 0.16, 'sawtooth', 0.11, 0, 140);
        this._tone(160, 0.24, 'sawtooth', 0.1, 0.12, 95);
        break;
      case 'tick':
        this._tone(880, 0.05, 'square', 0.05);
        break;
      case 'fever':
        this._tone(440, 0.1, 'triangle', 0.14, 0);
        this._tone(554.37, 0.1, 'triangle', 0.14, 0.06);
        this._tone(659.25, 0.1, 'triangle', 0.14, 0.12);
        this._tone(880, 0.24, 'triangle', 0.16, 0.18);
        break;
      case 'bossHit':
        this._tone(190, 0.16, 'sawtooth', 0.15, 0, 72);
        this._tone(420, 0.12, 'square', 0.09, 0.05, 180);
        break;
      case 'victory':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this._tone(f, 0.24, 'triangle', 0.15, i * 0.1);
        });
        break;
      case 'defeat':
        [329.63, 293.66, 261.63, 196.0].forEach((f, i) => {
          this._tone(f, 0.22, 'sawtooth', 0.09, i * 0.11);
        });
        break;
      case 'spin':
        this._tone(360 + (extra % 5) * 70, 0.06, 'sine', 0.09);
        break;
      case 'simon': {
        const idx = Math.max(0, Math.min(3, extra | 0));
        this._tone(SIMON_FREQS[idx], 0.22, 'triangle', 0.18);
        break;
      }
      default:
        break;
    }
  }
}

export const audio = new AudioEngine();
