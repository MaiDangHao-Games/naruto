import type { SpriteKey } from '../engine/SpriteBank';

export type ScreenId =
  | 'auth'
  | 'lobby'
  | 'campaign'
  | 'grades'
  | 'gacha'
  | 'formation'
  | 'squad'
  | 'notebook'
  | 'arena'
  | 'admin'
  | 'battle';

export type HeroRarity = 'R' | 'SR' | 'SSR';

export interface DailyQuest {
  id: string;
  title: string;
  target: number;
  progress: number;
  rewardGold: number;
  rewardGems: number;
  claimed: boolean;
}

export interface CustomQuestion {
  id: string;
  topic: MathTopic;
  gradeTier: GradeTier;
  difficulty: 1 | 2 | 3;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
}

export interface ClassRoom {
  code: string;
  name: string;
  stageId: string;
  hostName: string;
  participants: Array<{ name: string; stars: number; accuracy: number; dmg: number }>;
}

export type UserRole = 'student' | 'teacher' | 'admin';

export type GradeTier = 1 | 2 | 3; // 1: Tiểu học (3-5), 2: THCS (6-9), 3: THPT (10-12)

export type MathTopic = 'ARITHMETIC' | 'ALGEBRA' | 'GEOMETRY' | 'LOGIC' | 'FRACTION';

export type HeroRole = 'TANKER' | 'ASSASSIN' | 'MAGE' | 'CC' | 'SUPPORT';

export type RowPosition = 'front' | 'back';

export interface WrongAnswerEntry {
  id: string;
  topic: MathTopic;
  prompt: string;
  correctAnswer: string;
  hint: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  gradeTier: GradeTier;
  gold: number;
  stars: number;
  level: number;
  createdAt: string;
}

export interface HeroDefinition {
  id: string;
  sprite: SpriteKey;
  rarity: HeroRarity;
  name: string;
  title: string;
  role: HeroRole;
  roleLabel: string;
  topic: MathTopic;
  topicLabel: string;
  topicSymbol: string;
  row: RowPosition;
  accentColor: string;
  bgGradient: string;
  ultimateName: string;
  ultimateDesc: string;
  baseStats: {
    hp: number;
    atk: number;
    def: number;
    aspd: number;
  };
}

export interface StageDefinition {
  id: string; // e.g., '1-1'
  chapterId: number;
  stageNumber: number;
  name: string;
  isBoss: boolean;
  bossName?: string;
  recommendedTopics: MathTopic[];
  waves: number;
  rewardGold: number;
}

export interface ChapterDefinition {
  id: number;
  name: string;
  subtitle: string;
  themeColor: string;
  bgGradient: string;
  bossName: string;
  bossMechanic: string;
  stages: StageDefinition[];
}

export interface EngineTelemetry {
  fps: number;
  tickCount: number;
  timeScale: number;
  isSlowMo: boolean;
  isPaused: boolean;
}
