import type { SpriteKey } from '../engine/SpriteBank';
import type { HeroRole, MathTopic, RowPosition } from './game';

export type BattlePhase = 'prep' | 'fighting' | 'wave_transition' | 'victory' | 'defeat';

export type UnitSide = 'ally' | 'enemy';

export type UltimateOutcome = 'crit' | 'normal' | 'fizzle';

export interface CombatUnitSnapshot {
  id: string;
  heroId?: string;
  sprite: SpriteKey;
  name: string;
  symbol: string;
  role: HeroRole;
  topic: MathTopic;
  side: UnitSide;
  row: RowPosition;
  color: string;
  hp: number;
  maxHp: number;
  shield: number;
  rage: number; // 0..100
  alive: boolean;
  stunTimer: number;
  tauntTimer: number;
  rageBuffTimer: number;
  isBoss: boolean;
}

export interface BossShieldState {
  active: boolean;
  topic: MathTopic;
  hitsRemaining: number;
  totalHitsRequired: number;
}

export interface BattleSnapshot {
  phase: BattlePhase;
  stageId: string;
  waveIndex: number; // 1-based
  totalWaves: number;
  timeRemaining: number; // seconds
  totalDamageDealt: number;
  comboBuffTimer: number; // >0 means +20% team damage active!
  bossShield: BossShieldState | null;
  allies: CombatUnitSnapshot[];
  enemies: CombatUnitSnapshot[];
  bossUnit: CombatUnitSnapshot | null;
  quizAttempts: number;
  quizCorrect: number;
  quizCrits: number;
  starsEarned: number;
  fps: number;
  timeScale: number;
  isSlowMo: boolean;
  isPaused: boolean;
  bannerText: string | null;
}
