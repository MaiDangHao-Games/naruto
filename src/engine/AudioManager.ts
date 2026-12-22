import type { HeroRole } from '../types/game';

/**
 * Van Lam Academy Audio Engine (Real MP3 BGM + Web Audio SFX).
 * - Auth & Lobby/Map BGM: /assets/bgm-lobby.mp3
 * - Battle BGM: /assets/bgm-battle.mp3
 * - Automatic Slow-Motion volume ducking during Math Quiz.
 * - Web Audio synthesized SFX for hits, ultimates, quiz feedback, and UI clicks.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private bgmMode: 'none' | 'lobby' | 'battle' = 'none';
  private isSlowMoDucked = false;
  private unlocked = false;

  private lobbyAudio: HTMLAudioElement | null = null;
  private battleAudio: HTMLAudioElement | null = null;
  private readonly NORMAL_BGM_VOLUME = 0.42;
  private readonly DUCKED_BGM_VOLUME = 0.14;

  private ensureTrack(mode: 'lobby' | 'battle'): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;

    if (mode === 'lobby') {
      if (!this.lobbyAudio) {
        const audio = new Audio('/assets/bgm-lobby.mp3');
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = this.getTargetVolume();
        this.lobbyAudio = audio;
      }
      return this.lobbyAudio;
    }

    if (!this.battleAudio) {
      const audio = new Audio('/assets/bgm-battle.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.getTargetVolume();
      this.battleAudio = audio;
    }
    return this.battleAudio;
  }

  private getTargetVolume(): number {
    return this.isSlowMoDucked ? this.DUCKED_BGM_VOLUME : this.NORMAL_BGM_VOLUME;
  }

  private syncActiveVolume(): void {
    const vol = this.getTargetVolume();
    if (this.lobbyAudio) this.lobbyAudio.volume = vol;
    if (this.battleAudio) this.battleAudio.volume = vol;
  }

  private tryPlayTrack(track: HTMLAudioElement | null): void {
    if (!track || !this.enabled) return;
    track.volume = this.getTargetVolume();
    const playPromise = track.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.unlocked = true;
        })
        .catch(() => {
          // Blocked by browser autoplay policy until first user gesture
          this.unlocked = false;
        });
    }
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.enabled && this.bgmMode !== 'none') {
      const active = this.ensureTrack(this.bgmMode);
      if (active && active.paused) {
        this.tryPlayTrack(active);
      }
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
      if (this.lobbyAudio) this.lobbyAudio.pause();
      if (this.battleAudio) this.battleAudio.pause();
    } else if (this.bgmMode !== 'none') {
      const active = this.ensureTrack(this.bgmMode);
      this.tryPlayTrack(active);
    }
  }

  public setSlowMoDuck(ducked: boolean): void {
    this.isSlowMoDucked = ducked;
    this.syncActiveVolume();
  }

  public startBgm(mode: 'lobby' | 'battle'): void {
    const isSameMode = this.bgmMode === mode;
    this.bgmMode = mode;

    const target = this.ensureTrack(mode);
    const other = mode === 'lobby' ? this.battleAudio : this.lobbyAudio;

    if (other && !other.paused) {
      other.pause();
    }

    if (!this.enabled || !target) return;

    // If switching to a different track, restart from beginning for clean transition
    if (!isSameMode) {
      try {
        target.currentTime = 0;
      } catch {
        // Ignore if metadata not loaded yet
      }
    }

    target.volume = this.getTargetVolume();
    if (target.paused) {
      this.tryPlayTrack(target);
    }
  }

  public stopBgm(): void {
    this.bgmMode = 'none';
    if (this.lobbyAudio) {
      this.lobbyAudio.pause();
    }
    if (this.battleAudio) {
      this.battleAudio.pause();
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
