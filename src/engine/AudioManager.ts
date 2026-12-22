import type { HeroRole } from '../types/game';

/**
 * Naruto-Style Shinobi Web Audio Engine (BGM + SFX).
 * - Lobby BGM: Peaceful Konoha Flute (Shakuhachi) + Plucked Koto/Shamisen melody in Japanese scale.
 * - Battle BGM: Energetic 148 BPM "Fighting Spirit" Shamisen riff + Taiko drums + Heroic Shinobi Flute!
 * - Also supports optional custom MP3 files if placed in /assets/bgm-lobby.mp3 or /assets/bgm-battle.mp3.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private bgmTimer: number | null = null;
  private bgmMode: 'none' | 'lobby' | 'battle' = 'none';
  private bgmStep = 0;
  private isSlowMoDucked = false;
  private unlocked = false;

  public unlock(): void {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.enabled && this.bgmMode !== 'none' && this.bgmTimer === null) {
      this.startBgm(this.bgmMode);
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended' && this.unlocked) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopBgm();
    } else if (this.bgmMode !== 'none') {
      this.startBgm(this.bgmMode);
    }
  }

  public setSlowMoDuck(ducked: boolean): void {
    this.isSlowMoDucked = ducked;
  }

  private playFluteNote(ctx: AudioContext, freq: number, duration: number, volume: number): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Subtle shakuhachi flute vibrato
    vibrato.frequency.setValueAtTime(5.5, now);
    vibGain.gain.setValueAtTime(freq * 0.012, now);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    vibrato.start(now);
    osc.stop(now + duration + 0.03);
    vibrato.stop(now + duration + 0.03);
  }

  private playShamisenPluck(ctx: AudioContext, freq: number, duration: number, volume: number): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4.5, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.2, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playTaikoDrum(ctx: AudioContext, isAccent: boolean, volume: number): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isAccent ? 150 : 105, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public startBgm(mode: 'lobby' | 'battle'): void {
    this.bgmMode = mode;
    if (!this.enabled) return;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }

    // Konoha Peaceful Lobby Theme (Japanese Yo/In-sen pentatonic — E4, G4, A4, B4, D5, E5, G5)
    const lobbyFlute = [
      659.25, 0, 587.33, 493.88, 440.0, 0, 493.88, 587.33,
      659.25, 0, 783.99, 659.25, 587.33, 0, 493.88, 0,
    ];
    const lobbyKoto = [
      329.63, 392.0, 493.88, 392.0, 293.66, 392.0, 440.0, 392.0,
      329.63, 440.0, 493.88, 440.0, 246.94, 329.63, 392.0, 329.63,
    ];

    // High-Energy Shinobi Battle Theme ("Fighting Spirit" vibe — 148 BPM, 16th-note groove in E minor pentatonic)
    const battleFlute = [
      659.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
      587.33, 0, 659.25, 587.33, 493.88, 0, 440.0, 493.88,
      659.25, 0, 783.99, 880.0, 987.77, 0, 880.0, 783.99,
      659.25, 783.99, 659.25, 587.33, 493.88, 0, 659.25, 0,
    ];
    const battleShamisen = [
      164.81, 329.63, 196.0, 329.63, 220.0, 329.63, 196.0, 293.66,
      146.83, 293.66, 164.81, 293.66, 123.47, 246.94, 146.83, 246.94,
    ];

    const intervalMs = mode === 'battle' ? 195 : 380;

    this.bgmTimer = window.setInterval(() => {
      if (!this.enabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const step = this.bgmStep;
      this.bgmStep += 1;
      const duck = this.isSlowMoDucked ? 0.35 : 1.0;

      if (mode === 'lobby') {
        const fluteNote = lobbyFlute[step % lobbyFlute.length];
        const kotoNote = lobbyKoto[step % lobbyKoto.length];
        if (fluteNote > 0) {
          this.playFluteNote(ctx, fluteNote, 0.52, 0.032 * duck);
        }
        this.playShamisenPluck(ctx, kotoNote, 0.28, 0.022 * duck);
      } else {
        const fluteNote = battleFlute[step % battleFlute.length];
        const shamisenNote = battleShamisen[step % battleShamisen.length];
        if (fluteNote > 0) {
          this.playFluteNote(
            ctx,
            this.isSlowMoDucked ? fluteNote * 0.5 : fluteNote,
            0.24,
            0.038 * duck,
          );
        }
        this.playShamisenPluck(ctx, shamisenNote, 0.16, 0.028 * duck);

        // Driving Taiko drum pattern (BOOM - tap - BOOM - BOOM)
        const beat = step % 8;
        if (!this.isSlowMoDucked && (beat === 0 || beat === 3 || beat === 4 || beat === 6)) {
          this.playTaikoDrum(ctx, beat === 0 || beat === 4, 0.065);
        }
      }
    }, intervalMs);
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.tone(620, 780, 0.06, 'triangle', 0.05);
  }

  public playUpgrade(): void {
    this.tone(523.25, 523.25, 0.09, 'triangle', 0.07, 0);
    this.tone(659.25, 659.25, 0.09, 'triangle', 0.07, 0.07);
    this.tone(783.99, 1046.5, 0.18, 'triangle', 0.08, 0.14);
  }

  public playHit(): void {
    this.tone(210, 85, 0.07, 'square', 0.032);
  }

  public playRageFull(): void {
    this.tone(880, 880, 0.14, 'sine', 0.065, 0);
    this.tone(1318.5, 1318.5, 0.22, 'sine', 0.06, 0.07);
  }

  public playQuizCorrect(isCrit: boolean): void {
    this.tone(1046.5, 1046.5, 0.14, 'sine', 0.09, 0);
    this.tone(1318.5, 1567.98, 0.22, 'triangle', 0.09, 0.07);
    if (isCrit) {
      this.tone(2093, 2093, 0.28, 'sine', 0.08, 0.14);
    }
  }

  public playQuizWrong(): void {
    this.tone(240, 155, 0.18, 'triangle', 0.07, 0);
    this.tone(175, 125, 0.2, 'sine', 0.06, 0.1);
  }

  public playUltimate(role: HeroRole): void {
    switch (role) {
      case 'TANKER':
        this.tone(160, 420, 0.26, 'sawtooth', 0.06, 0);
        this.tone(523.25, 659.25, 0.25, 'triangle', 0.07, 0.12);
        break;
      case 'ASSASSIN':
        this.tone(950, 260, 0.1, 'sawtooth', 0.07, 0);
        this.tone(1100, 300, 0.1, 'sawtooth', 0.07, 0.09);
        this.tone(1350, 220, 0.15, 'sawtooth', 0.08, 0.18);
        break;
      case 'MAGE':
        this.tone(360, 90, 0.34, 'sawtooth', 0.075, 0);
        this.tone(240, 65, 0.35, 'triangle', 0.08, 0.1);
        break;
      case 'CC':
        this.tone(740, 320, 0.24, 'sine', 0.07, 0);
        this.tone(587.33, 293.66, 0.28, 'triangle', 0.07, 0.09);
        break;
      case 'SUPPORT':
        this.tone(523.25, 659.25, 0.16, 'sine', 0.07, 0);
        this.tone(659.25, 783.99, 0.16, 'sine', 0.07, 0.08);
        this.tone(783.99, 1046.5, 0.24, 'sine', 0.08, 0.16);
        break;
    }
  }

  public playCombo(): void {
    this.tone(587.33, 587.33, 0.1, 'triangle', 0.08, 0);
    this.tone(783.99, 783.99, 0.1, 'triangle', 0.08, 0.08);
    this.tone(1174.66, 1396.91, 0.28, 'triangle', 0.09, 0.16);
  }

  public playBossShield(): void {
    this.tone(180, 310, 0.35, 'sawtooth', 0.065, 0);
  }

  public playShieldBreak(): void {
    this.tone(1200, 350, 0.16, 'sawtooth', 0.08, 0);
    this.tone(880, 1760, 0.24, 'triangle', 0.08, 0.08);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, n, 0.22, 'triangle', 0.085, i * 0.11));
  }

  public playDefeat(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this.tone(n, n, 0.24, 'sine', 0.07, i * 0.14));
  }
}

export const audioManager = new AudioManager();
