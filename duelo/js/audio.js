// Motor de audio procedural WebAudio v8.1 para Duelo Cultura
// - Limitador DynamicsCompressor para evitar saturación en altavoces móviles
// - 4 temas de ambiente (menu, game, tension, victory) + 4 estilos v6 (funk, chip, pop, retro)
// - Reproductor de secuencias MELODY_BANK (v6) y síntesis de voz TTS en es-MX

const SIMON_FREQS = [261.63, 329.63, 392.0, 523.25];

const STYLES = {
  funk: { wave: 'triangle', bassWave: 'sawtooth', tempoMult: 1.0, filterHz: 380 },
  chip: { wave: 'square', bassWave: 'square', tempoMult: 0.92, filterHz: 900 },
  pop: { wave: 'sine', bassWave: 'triangle', tempoMult: 1.06, filterHz: 520 },
  retro: { wave: 'sawtooth', bassWave: 'triangle', tempoMult: 1.0, filterHz: 320 },
};

const THEMES = {
  menu: { tempo: 360, notes: [220, 261.63, 329.63, 392, 329.63, 261.63, 246.94, 293.66], bassEvery: 4, gain: 0.044 },
  game: { tempo: 270, notes: [220, 261.63, 329.63, 293.66, 220, 261.63, 392, 329.63, 196, 246.94, 329.63, 293.66, 174.61, 220, 261.63, 329.63], bassEvery: 4, gain: 0.05 },
  tension: { tempo: 205, notes: [220, 233.08, 220, 261.63, 220, 233.08, 293.66, 261.63], bassEvery: 2, gain: 0.056 },
  victory: { tempo: 240, notes: [261.63, 329.63, 392, 523.25, 392, 523.25, 659.25, 523.25], bassEvery: 4, gain: 0.05 },
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.unlocked = false;
    this.muted = false;
    this.musicVol = 0.25;
    this.sfxVol = 0.55;
    this.musicTimer = null;
    this.step = 0;
    this.musicActive = false;
    this.theme = 'menu';
    this.style = 'funk';
  }

  configure({ muted, musicVol, sfxVol, style }) {
    if (typeof muted === 'boolean') this.muted = muted;
    if (typeof musicVol === 'number') this.musicVol = Math.max(0, Math.min(1, musicVol));
    if (typeof sfxVol === 'number') this.sfxVol = Math.max(0, Math.min(1, sfxVol));
    if (style && STYLES[style]) this.style = style;
    if (this.muted || this.musicVol <= 0.01) {
      this.stopMusic();
    } else if (this.musicActive && this.unlocked && !this.musicTimer) {
      this._startMusicLoop();
    }
  }

  setStyle(name) {
    if (!STYLES[name]) return;
    this.style = name;
    if (this.musicActive && this.unlocked && !this.muted && this.musicVol > 0.01) {
      this._startMusicLoop();
    }
  }

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
      comp.knee.setValueAtTime(18, this.ctx.currentTime);
      comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      comp.connect(this.ctx.destination);
      this.master = comp;
      this.unlocked = true;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      if (this.musicActive && !this.muted && this.musicVol > 0.01) this._startMusicLoop();
    } catch {
      // Sin soporte AudioContext
    }
  }

  setTheme(name) {
    if (!THEMES[name] || this.theme === name) return;
    this.theme = name;
    this.step = 0;
    if (this.musicActive && this.unlocked && !this.muted && this.musicVol > 0.01) {
      this._startMusicLoop();
    }
  }

  _dest() {
    return this.master || (this.ctx && this.ctx.destination);
  }

  _tone(freq, dur = 0.14, type = 'triangle', gainPeak = 0.14, delay = 0, slideTo = null) {
    if (this.muted || this.sfxVol <= 0.01 || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      const vol = gainPeak * this.sfxVol;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this._dest());
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // ignore
    }
  }

  // Reproduce secuencias [[freq, dur], ...] de MELODY_BANK v6
  playMelodySeq(notes) {
    this.unlock();
    if (!Array.isArray(notes) || !this.ctx || this.muted) return;
    let offset = 0;
    notes.forEach(([freq, dur]) => {
      const d = Number(dur) || 0.24;
      if (freq > 0) this._tone(freq, d * 0.9, 'triangle', 0.22, offset);
      offset += d;
    });
  }

  speakText(text, enabled = true) {
    if (!enabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'es-MX';
      u.rate = 1.04;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }

  stopSpeak() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  startMusic(theme) {
    if (theme && THEMES[theme]) this.theme = theme;
    this.musicActive = true;
    if (!this.unlocked || this.muted || this.musicVol <= 0.01) return;
    this._startMusicLoop();
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _startMusicLoop() {
    this.stopMusic();
    const cfg = THEMES[this.theme] || THEMES.game;
    const st = STYLES[this.style] || STYLES.funk;
    const tempo = Math.round(cfg.tempo * st.tempoMult);

    this.musicTimer = setInterval(() => {
      if (this.muted || this.musicVol <= 0.01 || !this.ctx || document.hidden) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = cfg.notes[this.step % cfg.notes.length];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.step % 4 === 0 ? st.wave : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const v = (st.wave === 'square' ? cfg.gain * 0.65 : cfg.gain) * this.musicVol;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(v, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + tempo / 1000 * 0.9);
      osc.connect(gain);
      gain.connect(this._dest());
      osc.start(now);
      osc.stop(now + tempo / 1000 + 0.02);

      if (this.step % cfg.bassEvery === 0) {
        const bass = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        bass.type = st.bassWave;
        bass.frequency.setValueAtTime(freq / 2, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(this.theme === 'tension' ? st.filterHz + 120 : st.filterHz, now);
        const bv = 0.022 * this.musicVol;
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.linearRampToValueAtTime(bv, now + 0.02);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + tempo / 1000 * 1.5);
        bass.connect(filter);
        filter.connect(bg);
        bg.connect(this._dest());
        bass.start(now);
        bass.stop(now + tempo / 1000 * 1.6);
      }
      this.step++;
    }, tempo);
  }

  play(name, extra = 0) {
    if (this.muted || this.sfxVol <= 0.01 || !this.ctx) return;
    switch (name) {
      case 'click': this._tone(620, 0.06, 'sine', 0.08); break;
      case 'buzz': this._tone(780, 0.14, 'square', 0.12, 0, 520); break;
      case 'taunt': this._tone(440, 0.08, 'triangle', 0.1, 0, 680); break;
      case 'turnSwitch': this._tone(420, 0.09, 'triangle', 0.1, 0, 580); break;
      case 'countdown': this._tone(440, 0.11, 'sine', 0.14, 0, 480); break;
      case 'go':
        this._tone(523.25, 0.12, 'triangle', 0.16, 0);
        this._tone(659.25, 0.12, 'triangle', 0.16, 0.05);
        this._tone(783.99, 0.24, 'triangle', 0.18, 0.1);
        break;
      case 'special':
        this._tone(587.33, 0.1, 'triangle', 0.15, 0);
        this._tone(783.99, 0.1, 'triangle', 0.15, 0.07);
        this._tone(1046.5, 0.22, 'triangle', 0.16, 0.14);
        break;
      case 'correct':
        this._tone(523.25, 0.11, 'triangle', 0.14, 0);
        this._tone(659.25, 0.11, 'triangle', 0.14, 0.065);
        this._tone(783.99, 0.18, 'triangle', 0.15, 0.13);
        break;
      case 'streak':
        this._tone(587.33, 0.1, 'triangle', 0.14, 0);
        this._tone(739.99, 0.1, 'triangle', 0.14, 0.055);
        this._tone(880, 0.1, 'triangle', 0.15, 0.11);
        this._tone(1174.66, 0.22, 'triangle', 0.16, 0.165);
        break;
      case 'wrong':
        this._tone(220, 0.16, 'sawtooth', 0.1, 0, 140);
        this._tone(160, 0.24, 'sawtooth', 0.09, 0.12, 95);
        break;
      case 'tick': this._tone(880, 0.045, 'square', 0.045); break;
      case 'countdown': this._tone(extra > 0 ? 520 : 880, extra > 0 ? 0.1 : 0.22, 'triangle', 0.13); break;
      case 'fever':
        this._tone(440, 0.1, 'triangle', 0.14, 0);
        this._tone(554.37, 0.1, 'triangle', 0.14, 0.06);
        this._tone(659.25, 0.1, 'triangle', 0.14, 0.12);
        this._tone(880, 0.24, 'triangle', 0.16, 0.18);
        break;
      case 'suddenDeath':
        this._tone(196, 0.18, 'sawtooth', 0.13, 0, 293.66);
        this._tone(392, 0.26, 'triangle', 0.14, 0.16, 523.25);
        break;
      case 'bossHit':
        this._tone(190, 0.16, 'sawtooth', 0.14, 0, 72);
        this._tone(420, 0.12, 'square', 0.08, 0.05, 180);
        break;
      case 'victory':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone(f, 0.25, 'triangle', 0.15, i * 0.095));
        break;
      case 'defeat':
        [329.63, 293.66, 261.63, 196.0].forEach((f, i) => this._tone(f, 0.22, 'sawtooth', 0.085, i * 0.11));
        break;
      case 'spin': this._tone(360 + (extra % 5) * 70, 0.055, 'sine', 0.085); break;
      case 'simon': {
        const idx = Math.max(0, Math.min(3, extra | 0));
        this._tone(SIMON_FREQS[idx], 0.22, 'triangle', 0.18);
        break;
      }
      case 'bank':
        this._tone(587.33, 0.08, 'triangle', 0.14, 0);
        this._tone(880, 0.12, 'triangle', 0.15, 0.06);
        this._tone(1174.66, 0.2, 'sine', 0.14, 0.12);
        break;
      case 'shield':
        this._tone(340, 0.14, 'sine', 0.14, 0, 560);
        this._tone(680, 0.16, 'triangle', 0.11, 0.06, 520);
        break;
      case 'levelUp':
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => this._tone(f, 0.24, 'triangle', 0.16, i * 0.08));
        break;
      case 'unlock':
        this._tone(659.25, 0.1, 'triangle', 0.14, 0);
        this._tone(987.77, 0.12, 'triangle', 0.14, 0.07);
        this._tone(1318.5, 0.24, 'sine', 0.14, 0.14);
        break;
      default: break;
    }
  }

  haptic(pattern = 12, enabled = true) {
    if (!enabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Sin soporte de vibración
    }
  }

  playCharVoice(chibiId = 'nova', kind = 'correct') {
    if (this.muted || this.sfxVol <= 0.01 || !this.ctx) return;
    const profiles = {
      michi: { base: 680, wave: 'sine', shift: 180 },
      lomito: { base: 340, wave: 'triangle', shift: 140 },
      colibri: { base: 860, wave: 'sine', shift: 240 },
      capibara: { base: 250, wave: 'sine', shift: 60 },
      luchador: { base: 220, wave: 'sawtooth', shift: 110 },
      rex: { base: 195, wave: 'square', shift: 90 },
      ajolote: { base: 560, wave: 'triangle', shift: 130 },
      taco: { base: 490, wave: 'triangle', shift: 140 },
      elote: { base: 460, wave: 'triangle', shift: 120 },
      concha: { base: 520, wave: 'sine', shift: 110 },
      calaverita: { base: 600, wave: 'triangle', shift: 160 },
      luna: { base: 580, wave: 'sine', shift: 150 },
    };
    const p = profiles[chibiId] || { base: 480, wave: 'triangle', shift: 130 };
    if (kind === 'correct') {
      this._tone(p.base, 0.08, p.wave, 0.09, 0.04, p.base + p.shift);
    } else {
      this._tone(p.base * 0.9, 0.11, p.wave, 0.075, 0.03, Math.max(90, p.base * 0.55));
    }
  }
}

export const audio = new AudioEngine();
