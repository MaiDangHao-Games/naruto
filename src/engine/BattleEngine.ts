import { buildEnemyWave } from '../data/enemies';
import { getHeroById, HERO_ROSTER, STARTER_HERO_IDS } from '../data/heroes';
import type {
  BattlePhase,
  BattleSnapshot,
  BossShieldState,
  CombatUnitSnapshot,
  UltimateOutcome,
  UnitSide,
} from '../types/combat';
import type { HeroRole, MathTopic, RowPosition, StageDefinition } from '../types/game';
import { getAnimFrameSync, preloadAnimSheetsForSprites } from './AnimSpriteBank';
import { audioManager } from './AudioManager';
import {
  getHeroAdFxSlash,
  getHeroFlipbookColor,
  getHeroVfxHue,
  HdVfxAtlasPlayer,
} from './HdVfxAtlasPlayer';
import { FixedTimestepLoop } from './Loop';
import { SkillVfxRenderer } from './SkillVfxRenderer';
import { loadSpriteSheet, type SpriteKey } from './SpriteBank';
import {
  getHeroWeaponType,
  renderMeleeWeaponStrike,
  renderWeaponProjectile,
  type WeaponProjectileType,
} from './WeaponProjectileRenderer';

type AnimState = 'idle' | 'run' | 'attack' | 'skill' | 'hurt';

interface InternalUnit {
  id: string;
  heroId?: string;
  sprite: SpriteKey;
  name: string;
  symbol: string;
  role: HeroRole;
  topic: MathTopic;
  side: UnitSide;
  row: RowPosition;
  slotIndex: number;
  color: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  aspd: number;
  shield: number;
  shieldTimer: number;
  rage: number;
  rageNotified: boolean;
  alive: boolean;
  attackCooldown: number;
  stunTimer: number;
  tauntTimer: number;
  rageBuffTimer: number;
  hitFlash: number;
  attackAnim: number;
  skillAnim: number;
  animState: AnimState;
  phase: number;
  isBoss: boolean;
}

interface Projectile {
  x: number;
  y: number;
  targetId: string;
  speed: number;
  color: string;
  damage: number;
  attackerId: string;
  radius: number;
  weapon: WeaponProjectileType;
  angle: number;
  age: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface RingVfx {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SlashVfx {
  x: number;
  y: number;
  angle: number;
  color: string;
  life: number;
  maxLife: number;
  weapon?: WeaponProjectileType;
  flipX?: boolean;
}

interface ParticleVfx {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: 'circle' | 'petal' | 'triangle' | 'square';
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
}

interface MeteorVfx {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
  life: number;
  maxLife: number;
}

interface LightningVfx {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

const ARENA_W = 1280;
const ARENA_H = 454;

const ALLY_FRONT_SLOTS = [
  { x: 415, y: 325 },
  { x: 435, y: 398 },
];
const ALLY_BACK_SLOTS = [
  { x: 185, y: 298 },
  { x: 158, y: 356 },
  { x: 205, y: 412 },
];

const ENEMY_FRONT_SLOTS = [
  { x: 865, y: 325 },
  { x: 845, y: 398 },
];
const ENEMY_BACK_SLOTS = [
  { x: 1095, y: 298 },
  { x: 1122, y: 356 },
  { x: 1075, y: 412 },
];

const arenaBgCache = new Map<number, HTMLImageElement>();

function getArenaBgImage(chapterId: number): HTMLImageElement | null {
  const existing = arenaBgCache.get(chapterId);
  if (existing && existing.complete && existing.naturalWidth > 0) return existing;
  if (!existing) {
    const img = new Image();
    img.src = `/assets/arena-ch${chapterId}.jpg`;
    arenaBgCache.set(chapterId, img);
  }
  return null;
}

export class BattleEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly loop: FixedTimestepLoop;
  private readonly stage: StageDefinition;
  private readonly heroLevels: Record<string, number>;
  private readonly activeSquadIds: string[];
  private readonly onSnapshot: (snapshot: BattleSnapshot) => void;

  private phase: BattlePhase = 'prep';
  private waveIndex = 1;
  private timeRemaining = 90;
  private simTime = 0;
  private transitionTimer = 0;
  private bannerText: string | null = 'SẮP XẾP ĐỘI HÌNH & BẤM BẮT ĐẦU!';
  private bannerTimer = 0;

  private baseSpeed: 1 | 2 | 3 = 1;
  private isSlowMo = false;
  private screenShake = 0;

  // Stage 3 & 4 Mechanics
  private totalDamageDealt = 0;
  private lastCorrectUltTime = -999;
  private comboBuffTimer = 0;
  private bossShieldTriggered = false;
  private bossShield: BossShieldState | null = null;

  // Stage 4 Ultimate Cut-in VFX & Village Weather
  private cutinTimer = 0;
  private cutinTitle = '';
  private cutinColor = '#F59E0B';
  private ambientSpawnTimer = 0;
  private lightningFlash = 0;
  private rainDrops: Array<{ x: number; y: number; len: number; speed: number }> = [];
  private sandRibbons: Array<{ x: number; y: number; len: number; speed: number }> = [];

  private allies: InternalUnit[] = [];
  private enemies: InternalUnit[] = [];
  private projectiles: Projectile[] = [];
  private floatingTexts: FloatingText[] = [];
  private rings: RingVfx[] = [];
  private slashes: SlashVfx[] = [];
  private particles: ParticleVfx[] = [];
  private meteors: MeteorVfx[] = [];
  private lightnings: LightningVfx[] = [];
  private readonly skillVfx = new SkillVfxRenderer();
  private readonly hdVfx = new HdVfxAtlasPlayer();

  private quizAttempts = 0;
  private quizCorrect = 0;
  private quizCrits = 0;
  private starsEarned = 0;
  private snapshotAccum = 0;

  constructor(
    canvas: HTMLCanvasElement,
    stage: StageDefinition,
    heroLevels: Record<string, number>,
    onSnapshot: (snapshot: BattleSnapshot) => void,
    activeSquadIds: string[] = STARTER_HERO_IDS,
  ) {
    this.canvas = canvas;
    this.canvas.width = ARENA_W;
    this.canvas.height = ARENA_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D Canvas context');
    }
    this.ctx = ctx;
    this.stage = stage;
    this.heroLevels = heroLevels;
    this.activeSquadIds = activeSquadIds.length === 5 ? activeSquadIds : STARTER_HERO_IDS;
    this.onSnapshot = onSnapshot;

    void loadSpriteSheet();
    getArenaBgImage(stage.chapterId);
    this.hdVfx.preload();

    // Initialize Village Weather Particles
    if (stage.chapterId === 3) {
      for (let i = 0; i < 65; i += 1) {
        this.rainDrops.push({
          x: Math.random() * ARENA_W,
          y: Math.random() * ARENA_H,
          len: 14 + Math.random() * 14,
          speed: 520 + Math.random() * 240,
        });
      }
    } else if (stage.chapterId === 2) {
      for (let i = 0; i < 16; i += 1) {
        this.sandRibbons.push({
          x: Math.random() * ARENA_W,
          y: 120 + Math.random() * (ARENA_H - 140),
          len: 80 + Math.random() * 140,
          speed: 220 + Math.random() * 150,
        });
      }
    }

    this.initAllies();
    this.spawnWave(1);
    preloadAnimSheetsForSprites([
      ...this.allies.map((u) => u.sprite),
      ...this.enemies.map((u) => u.sprite),
    ]);

    this.loop = new FixedTimestepLoop({
      onFixedUpdate: (dt) => this.fixedUpdate(dt),
      onRender: () => this.render(),
      onTelemetry: () => this.emitSnapshot(),
    });
  }

  public start(): void {
    this.emitSnapshot();
    this.loop.start();
  }

  public destroy(): void {
    audioManager.setSlowMoDuck(false);
    this.loop.stop();
  }

  public beginCombat(): void {
    if (this.phase !== 'prep') return;
    this.phase = 'fighting';
    audioManager.playClick();
    audioManager.startBgm('battle');
    this.showBanner('⚔️ ĐỢT 1/3 — XUẤT CHIẾN!', 1.6);
    this.emitSnapshot();
  }

  public skipBattleInstantWin(): void {
    if (this.phase === 'victory' || this.phase === 'defeat') return;
    this.phase = 'victory';
    this.starsEarned = 3;
    this.totalDamageDealt += 4200;
    audioManager.playVictory();
    this.bannerText = '⚡ CÀN QUÉT THÀNH CÔNG — ĐẠT 3 SAO!';
    this.emitSnapshot();
  }

  public swapAllyPositions(heroIdA: string, heroIdB: string): void {
    if (this.phase !== 'prep' || heroIdA === heroIdB) return;
    const a = this.allies.find((u) => u.heroId === heroIdA);
    const b = this.allies.find((u) => u.heroId === heroIdB);
    if (!a || !b) return;

    audioManager.playClick();
    const tmpRow = a.row;
    const tmpSlot = a.slotIndex;
    const tmpHomeX = a.homeX;
    const tmpHomeY = a.homeY;

    a.row = b.row;
    a.slotIndex = b.slotIndex;
    a.homeX = b.homeX;
    a.homeY = b.homeY;
    a.x = b.homeX;
    a.y = b.homeY;

    b.row = tmpRow;
    b.slotIndex = tmpSlot;
    b.homeX = tmpHomeX;
    b.homeY = tmpHomeY;
    b.x = tmpHomeX;
    b.y = tmpHomeY;

    this.emitSnapshot();
  }

  public setBaseSpeed(speed: 1 | 2 | 3): void {
    this.baseSpeed = speed;
    this.syncTimeScale();
    this.emitSnapshot();
  }

  public setPaused(paused: boolean): void {
    this.loop.setPaused(paused);
    this.emitSnapshot();
  }

  public setSlowMo(enabled: boolean): void {
    this.isSlowMo = enabled;
    audioManager.setSlowMoDuck(enabled);
    this.syncTimeScale();
    this.emitSnapshot();
  }

  public canCastUltimate(heroId: string): boolean {
    if (this.phase !== 'fighting') return false;
    const unit = this.allies.find((u) => u.heroId === heroId);
    return Boolean(unit && unit.alive && unit.rage >= 100 && unit.stunTimer <= 0);
  }

  public resolveBossShieldQuestion(isCorrect: boolean): void {
    this.setSlowMo(false);
    const boss = this.enemies.find((e) => e.isBoss && e.alive);
    if (!boss || !this.bossShield || !this.bossShield.active) return;

    this.quizAttempts += 1;
    if (isCorrect) {
      this.quizCorrect += 1;
      this.bossShield.hitsRemaining = Math.max(0, this.bossShield.hitsRemaining - 1);
      this.screenShake = 9;
      audioManager.playShieldBreak();
      this.rings.push({ x: boss.x, y: boss.y, radius: 14, maxRadius: 110, color: '#FACC15', life: 0.55, maxLife: 0.55 });
      this.burstParticles(boss.x, boss.y - 10, '#FACC15', 16, 'triangle');

      if (this.bossShield.hitsRemaining <= 0) {
        this.bossShield.active = false;
        this.bossShield = null;
        boss.stunTimer = 4.0;
        const shatterDmg = Math.round(boss.maxHp * 0.14);
        boss.hp = Math.max(1, boss.hp - shatterDmg);
        this.totalDamageDealt += shatterDmg;
        this.screenShake = 15;
        this.hdVfx.spawnExplosion(boss.x, boss.y + 10, { scale: 0.95, hueRotateDeg: 38 });
        this.spawnText(boss.x, boss.y - 78, `💥 PHÁ KHIÊN! -${shatterDmg} & CHOÁNG 4s!`, '#FACC15', 22);
        this.showBanner('💥 ĐÃ PHÁ KHIÊN BOSS! BOSS BỊ CHOÁNG 4 GIÂY!', 2.2);
      } else {
        this.spawnText(boss.x, boss.y - 68, '⚡ NỨT KHIÊN BOSS! (Còn 1 câu)', '#38BDF8', 17);
      }
    } else {
      audioManager.playQuizWrong();
      this.spawnText(boss.x, boss.y - 68, '🛡️ KHIÊN BOSS VẪN VỮNG!', '#F87171', 16);
    }

    this.emitSnapshot();
  }

  public resolveUltimate(heroId: string, outcome: UltimateOutcome): void {
    this.setSlowMo(false);
    const caster = this.allies.find((u) => u.heroId === heroId);
    if (!caster || !caster.alive || this.phase !== 'fighting') return;

    caster.rage = 0;
    caster.rageNotified = false;
    caster.skillAnim = 1.0;
    caster.animState = 'skill';

    this.quizAttempts += 1;
    if (outcome !== 'fizzle') {
      this.quizCorrect += 1;
      audioManager.playUltimate(caster.role);
      // Combo Chain check: 2 correct Ultimates within 10s
      if (this.simTime - this.lastCorrectUltTime <= 10) {
        this.comboBuffTimer = 8;
        audioManager.playCombo();
        this.showBanner('🔥 COMBO x2! CHUỖI TRI THỨC (+20% SÁT THƯƠNG 8s)', 2.4);
        this.spawnText(ARENA_W * 0.42, 130, '🔥 COMBO x2! +20% DMG', '#F97316', 25);
      }
      this.lastCorrectUltTime = this.simTime;
    } else {
      audioManager.playQuizWrong();
    }
    if (outcome === 'crit') this.quizCrits += 1;

    const dmgMult = outcome === 'crit' ? 2.5 : outcome === 'normal' ? 2.0 : 0.6;
    const fxScale = outcome === 'crit' ? 1.5 : outcome === 'normal' ? 1.0 : 0.35;

    // Dramatic Anime Cut-in Banner
    const heroMeta = HERO_ROSTER.find((h) => h.id === heroId);
    if (outcome !== 'fizzle' && heroMeta) {
      this.cutinTimer = 1.1;
      this.cutinTitle = `${heroMeta.ultimateName.toUpperCase()}!`;
      this.cutinColor = heroMeta.accentColor;
    }

    if (outcome === 'crit') {
      this.screenShake = 13;
      this.spawnText(caster.x, caster.y - 76, '⚡ CHÍ MẠNG x2.5!', '#FACC15', 23);
    } else if (outcome === 'normal') {
      this.screenShake = 6;
      this.spawnText(caster.x, caster.y - 72, 'TUYỆT KỸ!', '#38BDF8', 18);
    } else {
      this.spawnText(caster.x, caster.y - 72, 'XỊT CHIÊU (30%)', '#94A3B8', 15);
    }

    const aliveEnemies = this.enemies.filter((e) => e.alive);
    const aliveAllies = this.allies.filter((a) => a.alive);
    const primaryEnemy = aliveEnemies[0];

    // Trigger per-character signature Skill VFX + 30-sheet HD Anime VFX Combo!
    const hue = getHeroVfxHue(caster.sprite);
    const fbColor = getHeroFlipbookColor(caster.sprite);
    const slashId = getHeroAdFxSlash(caster.sprite);
    const ultScale = outcome === 'crit' ? 1.0 : outcome === 'normal' ? 0.85 : 0.48;

    if (caster.role === 'TANKER' && primaryEnemy) {
      this.skillVfx.spawn(caster.sprite, caster.x, caster.y, primaryEnemy.x, primaryEnemy.y, 'ally');
      // Flying Energy Ball (Rasengan / Sand / Wood) + Elemental Slash + Shockwave + Ally Shield Sparkles
      this.hdVfx.spawnFlipbook('energy_ball_loop', fbColor, caster.x + 25, caster.y - 14, {
        scale: 0.72 * ultScale,
        vx: (primaryEnemy.x - caster.x) * 1.1,
        vy: (primaryEnemy.y - caster.y) * 1.1,
        fps: 38,
      });
      this.hdVfx.spawnAdFxSlash(slashId, primaryEnemy.x, primaryEnemy.y - 10, { scale: 0.95 * ultScale });
      this.hdVfx.spawnFlipbook('shockwave', fbColor, primaryEnemy.x, primaryEnemy.y + 10, { scale: 0.88 * ultScale });
      this.hdVfx.spawnExplosion(primaryEnemy.x, primaryEnemy.y + 12, { scale: 0.75 * ultScale, hueRotateDeg: hue });
      aliveAllies.forEach((ally) => {
        this.hdVfx.spawnFlipbook('sparkle_loop', fbColor, ally.x, ally.y - 8, { scale: 0.56 });
      });
    } else if (caster.role === 'ASSASSIN' && aliveEnemies.length > 0) {
      const topTarget = [...aliveEnemies].sort((a, b) => (b.isBoss ? 1 : 0) - (a.isBoss ? 1 : 0) || b.hp - a.hp)[0];
      this.skillVfx.spawn(caster.sprite, caster.x, caster.y, topTarget.x, topTarget.y, 'ally');
      // Teleport Ninja Smoke + Double Electric/Gold AD_FX Slashes + Arcane Crescent Slash + Hit Spark
      this.hdVfx.spawnFlipbook('smoke_puff', 'smoke', caster.x, caster.y, { scale: 0.55, additive: false });
      this.hdVfx.spawnAdFxSlash(slashId, topTarget.x, topTarget.y - 10, { scale: 1.05 * ultScale, rotation: -0.25 });
      this.hdVfx.spawnAdFxSlash(slashId, topTarget.x, topTarget.y - 10, { scale: 0.95 * ultScale, rotation: 0.35, flipX: true });
      this.hdVfx.spawnSlash(topTarget.x, topTarget.y, { scale: 0.86 * ultScale, hueRotateDeg: hue });
      this.hdVfx.spawnFlipbook('hit_spark', fbColor, topTarget.x, topTarget.y - 12, { scale: 0.85 * ultScale });
      this.hdVfx.spawnExplosion(topTarget.x, topTarget.y + 14, { scale: 0.62 * ultScale, hueRotateDeg: hue });
    } else if (caster.role === 'MAGE') {
      this.skillVfx.spawn(
        caster.sprite,
        caster.x,
        caster.y,
        primaryEnemy?.x ?? 860,
        primaryEnemy?.y ?? 350,
        'ally',
        aliveEnemies.map((e) => ({ x: e.x, y: e.y })),
      );
      this.hdVfx.spawnAdFxSlash(slashId, caster.x + 50, caster.y - 15, { scale: 0.9 * ultScale });
      aliveEnemies.slice(0, 4).forEach((e) => {
        this.hdVfx.spawnFlipbook('fire_loop', fbColor, e.x, e.y - 16, { scale: 0.72 * ultScale });
        this.hdVfx.spawnFlipbook('shockwave', fbColor, e.x, e.y + 12, { scale: 0.72 * ultScale });
        this.hdVfx.spawnExplosion(e.x, e.y + 14, { scale: 0.62 * ultScale, hueRotateDeg: hue });
      });
    } else if (caster.role === 'CC') {
      const ccTargets = [...aliveEnemies].sort((a, b) => a.x - b.x).slice(0, 3);
      this.skillVfx.spawn(
        caster.sprite,
        caster.x,
        caster.y,
        ccTargets[0]?.x ?? 860,
        ccTargets[0]?.y ?? 350,
        'ally',
        ccTargets.map((e) => ({ x: e.x, y: e.y })),
      );
      ccTargets.forEach((e) => {
        this.hdVfx.spawnAdFxSlash(slashId, e.x, e.y - 10, { scale: 0.82 * ultScale });
        this.hdVfx.spawnFlipbook('shockwave', fbColor, e.x, e.y + 12, { scale: 0.78 * ultScale });
        this.hdVfx.spawnFlipbook('energy_ball_loop', fbColor, e.x, e.y - 14, { scale: 0.52 * ultScale });
      });
      if (ccTargets[0]) {
        this.hdVfx.spawnSlash(ccTargets[0].x, ccTargets[0].y, { scale: 0.72 * ultScale, hueRotateDeg: hue });
      }
    } else if (caster.role === 'SUPPORT') {
      this.skillVfx.spawn(
        caster.sprite,
        caster.x,
        caster.y,
        caster.x,
        caster.y,
        'ally',
        aliveAllies.map((a) => ({ x: a.x, y: a.y })),
      );
      this.hdVfx.spawnAdFxSlash(slashId, caster.x + 20, caster.y - 10, { scale: 0.85 * ultScale });
      aliveAllies.forEach((ally) => {
        this.hdVfx.spawnFlipbook('sparkle_loop', fbColor, ally.x, ally.y - 12, { scale: 0.72 * ultScale });
        this.hdVfx.spawnFlipbook('shockwave', fbColor, ally.x, ally.y + 14, { scale: 0.52 * ultScale });
      });
    }

    switch (caster.role) {
      case 'TANKER': {
        // Naruto: Spinning Rasengan + Team Shield Domes
        const shieldAmount = Math.round(caster.maxHp * 0.28 * fxScale);
        this.burstParticles(caster.x, caster.y - 16, '#38BDF8', 20, 'circle');
        for (const ally of aliveAllies) {
          ally.shield += shieldAmount;
          ally.shieldTimer = 6;
          this.rings.push({ x: ally.x, y: ally.y, radius: 14, maxRadius: 68, color: '#F59E0B', life: 0.6, maxLife: 0.6 });
        }
        caster.tauntTimer = 6;
        this.spawnText(caster.x, caster.y - 48, `RASENGAN KHIÊN +${shieldAmount}!`, '#FDE047', 14);
        for (const enemy of aliveEnemies.slice(0, 2)) {
          this.applyDamage(caster, enemy, dmgMult * 0.55, false, true);
          this.burstParticles(enemy.x, enemy.y - 12, '#F59E0B', 12, 'circle');
        }
        break;
      }
      case 'ASSASSIN': {
        // Sasuke: Chidori Lightning Bolts + 3 Armor-Piercing Cross Slashes
        const target = [...aliveEnemies].sort((a, b) => (b.isBoss ? 1 : 0) - (a.isBoss ? 1 : 0) || b.hp - a.hp)[0];
        if (target) {
          this.lightnings.push({
            x1: caster.x + 20,
            y1: caster.y - 20,
            x2: target.x,
            y2: target.y - 16,
            color: '#38BDF8',
            life: 0.45,
            maxLife: 0.45,
          });
          for (let i = 0; i < 3; i += 1) {
            this.applyDamage(caster, target, dmgMult * 0.46, true, true);
            this.slashes.push({
              x: target.x + (i - 1) * 18,
              y: target.y - 12 + (i - 1) * 10,
              angle: -0.8 + i * 0.8,
              color: i === 1 ? '#38BDF8' : '#EF4444',
              life: 0.45,
              maxLife: 0.45,
            });
          }
          this.burstParticles(target.x, target.y - 10, '#38BDF8', 22, 'triangle');
          this.rings.push({ x: target.x, y: target.y, radius: 12, maxRadius: 82, color: '#EF4444', life: 0.5, maxLife: 0.5 });
        }
        break;
      }
      case 'MAGE': {
        // Kakashi: Falling Geometric Meteors on ALL alive enemies
        for (const enemy of aliveEnemies) {
          this.meteors.push({
            x: enemy.x - 160,
            y: -40,
            targetX: enemy.x,
            targetY: enemy.y - 10,
            color: '#3B82F6',
            life: 0.42,
            maxLife: 0.42,
          });
          this.applyDamage(caster, enemy, dmgMult * 0.74, false, true);
          this.rings.push({ x: enemy.x, y: enemy.y, radius: 15, maxRadius: 92, color: '#3B82F6', life: 0.65, maxLife: 0.65 });
          this.burstParticles(enemy.x, enemy.y - 10, '#60A5FA', 14, 'square');
        }
        break;
      }
      case 'CC': {
        // Shikamaru: Shadow Matrix Freeze on up to 3 frontmost enemies
        const targets = [...aliveEnemies].sort((a, b) => a.x - b.x).slice(0, 3);
        const stunDur = outcome === 'fizzle' ? 1.2 : 3.5;
        for (const enemy of targets) {
          enemy.stunTimer = Math.max(enemy.stunTimer, stunDur);
          enemy.rage = Math.max(0, enemy.rage - 35);
          this.applyDamage(caster, enemy, dmgMult * 0.5, false, true);
          this.spawnText(enemy.x, enemy.y - 60, `ẢNH PHƯỢC ${stunDur.toFixed(1)}s`, '#C084FC', 14);
          this.rings.push({ x: enemy.x, y: enemy.y, radius: 10, maxRadius: 76, color: '#8B5CF6', life: 0.7, maxLife: 0.7 });
          this.burstParticles(enemy.x, enemy.y, '#A855F7', 12, 'square');
        }
        break;
      }
      case 'SUPPORT': {
        // Sakura: Emerald Healing Wave & Cherry Blossom Petals
        for (const ally of aliveAllies) {
          const healAmt = Math.round(ally.maxHp * 0.35 * fxScale);
          ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
          ally.rageBuffTimer = 6;
          this.spawnText(ally.x, ally.y - 52, `+${healAmt} HP`, '#4ADE80', 16);
          this.rings.push({ x: ally.x, y: ally.y, radius: 12, maxRadius: 68, color: '#10B981', life: 0.65, maxLife: 0.65 });
          this.burstParticles(ally.x, ally.y - 12, '#F472B6', 10, 'petal');
        }
        break;
      }
    }

    this.checkWaveOrEnd();
    this.emitSnapshot();
  }

  private burstParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    shape: ParticleVfx['shape'],
  ): void {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 60 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 4 + Math.random() * 5,
        color,
        shape,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  private initAllies(): void {
    const squadHeroes = this.activeSquadIds.map((id) => getHeroById(id));
    // Slot 0 & 1 = Front Row (Hàng trước); Slot 2, 3, 4 = Back Row (Hàng sau)
    this.allies = squadHeroes.map((hero, idx) => {
      const lv = this.heroLevels[hero.id] ?? 1;
      const hpScale = Math.pow(1.08, lv - 1);
      const atkScale = Math.pow(1.06, lv - 1);

      const isFront = idx < 2;
      const row: RowPosition = isFront ? 'front' : 'back';
      const slot = isFront ? ALLY_FRONT_SLOTS[idx] : ALLY_BACK_SLOTS[idx - 2];

      const maxHp = Math.round(hero.baseStats.hp * hpScale);
      return {
        id: `ally-${idx}`,
        heroId: hero.id,
        sprite: hero.sprite,
        name: hero.name,
        symbol: hero.topicSymbol,
        role: hero.role,
        topic: hero.topic,
        side: 'ally',
        row,
        slotIndex: idx,
        color: hero.accentColor,
        x: slot.x,
        y: slot.y,
        homeX: slot.x,
        homeY: slot.y,
        hp: maxHp,
        maxHp,
        atk: Math.round(hero.baseStats.atk * atkScale),
        def: hero.baseStats.def + (lv - 1) * 3,
        aspd: hero.baseStats.aspd,
        shield: 0,
        shieldTimer: 0,
        rage: 40,
        rageNotified: false,
        alive: true,
        attackCooldown: 0.3 + idx * 0.1,
        stunTimer: 0,
        tauntTimer: 0,
        rageBuffTimer: 0,
        hitFlash: 0,
        attackAnim: 0,
        skillAnim: 0,
        animState: 'idle',
        phase: idx * 1.1,
        isBoss: false,
      };
    });
  }

  private spawnWave(waveIdx: number): void {
    this.waveIndex = waveIdx;
    this.bossShieldTriggered = false;
    this.bossShield = null;

    const templates = buildEnemyWave(
      this.stage.chapterId,
      this.stage.stageNumber,
      waveIdx,
      this.stage.isBoss,
    );

    let frontIdx = 0;
    let backIdx = 0;

    this.enemies = templates.map((tpl, idx) => {
      const slot =
        tpl.row === 'front'
          ? ENEMY_FRONT_SLOTS[frontIdx++ % ENEMY_FRONT_SLOTS.length]
          : ENEMY_BACK_SLOTS[backIdx++ % ENEMY_BACK_SLOTS.length];

      return {
        id: `enemy-w${waveIdx}-${idx}`,
        sprite: tpl.sprite,
        name: tpl.name,
        symbol: tpl.symbol,
        role: tpl.role,
        topic: tpl.topic,
        side: 'enemy',
        row: tpl.row,
        slotIndex: idx,
        color: tpl.color,
        x: slot.x + 120,
        y: slot.y,
        homeX: slot.x,
        homeY: slot.y,
        hp: tpl.hp,
        maxHp: tpl.hp,
        atk: tpl.atk,
        def: tpl.def,
        aspd: tpl.aspd,
        shield: 0,
        shieldTimer: 0,
        rage: 0,
        rageNotified: false,
        alive: true,
        attackCooldown: 0.6 + idx * 0.15,
        stunTimer: 0,
        tauntTimer: 0,
        rageBuffTimer: 0,
        hitFlash: 0,
        attackAnim: 0,
        skillAnim: 0,
        animState: 'idle',
        phase: idx * 1.3 + 2,
        isBoss: Boolean(tpl.isBoss),
      };
    });
  }

  private syncTimeScale(): void {
    this.loop.setTimeScale(this.isSlowMo ? 0.2 : this.baseSpeed);
  }

  private showBanner(text: string, duration: number): void {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  private fixedUpdate(dt: number): void {
    this.simTime += dt;

    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 28);
    if (this.comboBuffTimer > 0) this.comboBuffTimer = Math.max(0, this.comboBuffTimer - dt);
    if (this.cutinTimer > 0) this.cutinTimer = Math.max(0, this.cutinTimer - dt);

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0 && this.phase === 'fighting') {
        this.bannerText = null;
      }
    }

    // Ambient Village Weather Update (runs smoothly & slows down in Slow-Motion!)
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.4);
    }
    if (this.stage.chapterId === 3) {
      for (const drop of this.rainDrops) {
        drop.x -= drop.speed * 0.25 * dt;
        drop.y += drop.speed * dt;
        if (drop.y > ARENA_H) {
          drop.y = -20;
          drop.x = Math.random() * (ARENA_W + 180);
        }
      }
      if (Math.random() < dt * 0.22) {
        this.lightningFlash = 0.75;
      }
    } else if (this.stage.chapterId === 2) {
      for (const s of this.sandRibbons) {
        s.x -= s.speed * dt;
        s.y += Math.sin(this.simTime * 3 + s.len) * 18 * dt;
        if (s.x + s.len < 0) {
          s.x = ARENA_W + 40;
          s.y = 110 + Math.random() * (ARENA_H - 130);
        }
      }
    }

    // Ambient chapter particles (Konoha leaves+sakura / Suna sand+gems / Ame mist)
    this.ambientSpawnTimer -= dt;
    if (this.ambientSpawnTimer <= 0 && this.particles.length < 75) {
      this.ambientSpawnTimer = this.stage.chapterId === 1 ? 0.2 : 0.3;
      const isSakura = this.stage.chapterId === 1 && Math.random() < 0.48;
      this.particles.push({
        x: ARENA_W + 10,
        y: 15 + Math.random() * (ARENA_H * 0.7),
        vx: this.stage.chapterId === 2 ? -150 - Math.random() * 70 : -65 - Math.random() * 45,
        vy: 18 + Math.random() * 28,
        size: 5 + Math.random() * 4.5,
        color:
          this.stage.chapterId === 1
            ? isSakura
              ? '#F9A8D4'
              : '#4ADE80'
            : this.stage.chapterId === 2
              ? Math.random() < 0.65
                ? '#FDE68A'
                : '#60A5FA'
              : '#C084FC',
        shape:
          this.stage.chapterId === 1
            ? 'petal'
            : this.stage.chapterId === 2
              ? 'triangle'
              : 'square',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.2,
        life: 6,
        maxLife: 6,
      });
    }

    this.updateVfx(dt);

    if (this.phase === 'prep') {
      for (const e of this.enemies) {
        e.x += (e.homeX - e.x) * Math.min(1, dt * 5);
        e.animState = Math.abs(e.homeX - e.x) > 4 ? 'run' : 'idle';
      }
      return;
    }

    if (this.phase === 'wave_transition') {
      this.transitionTimer -= dt;
      for (const a of this.allies) {
        if (a.alive) {
          a.x += (a.homeX - a.x) * Math.min(1, dt * 4);
          a.y += (a.homeY - a.y) * Math.min(1, dt * 4);
          a.animState = 'run';
        }
      }
      if (this.transitionTimer <= 0) {
        this.spawnWave(this.waveIndex + 1);
        this.phase = 'fighting';
        const isBossWave = this.waveIndex === this.stage.waves && this.stage.isBoss;
        this.showBanner(
          isBossWave
            ? `👑 ĐỢT ${this.waveIndex}/${this.stage.waves} — BOSS XUẤT HIỆN!`
            : `⚔️ ĐỢT ${this.waveIndex}/${this.stage.waves} — TIẾN LÊN!`,
          1.8,
        );
        this.emitSnapshot();
      }
      return;
    }

    if (this.phase !== 'fighting') return;

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.phase = 'defeat';
      audioManager.playDefeat();
      this.bannerText = '⏱️ HẾT GIỜ! THẤT BẠI';
      this.emitSnapshot();
      return;
    }

    const allUnits = [...this.allies, ...this.enemies];
    for (const unit of allUnits) {
      this.updateUnit(unit, dt);
    }

    this.updateProjectiles(dt);
    this.checkWaveOrEnd();

    this.snapshotAccum += dt;
    if (this.snapshotAccum >= 0.08) {
      this.snapshotAccum = 0;
      this.emitSnapshot();
    }
  }

  private updateUnit(unit: InternalUnit, dt: number): void {
    if (!unit.alive) return;

    if (unit.hitFlash > 0) unit.hitFlash = Math.max(0, unit.hitFlash - dt * 4.5);
    if (unit.attackAnim > 0) unit.attackAnim = Math.max(0, unit.attackAnim - dt * 4);
    if (unit.skillAnim > 0) unit.skillAnim = Math.max(0, unit.skillAnim - dt * 1.8);

    if (unit.shieldTimer > 0) {
      unit.shieldTimer -= dt;
      if (unit.shieldTimer <= 0) unit.shield = 0;
    }
    if (unit.tauntTimer > 0) unit.tauntTimer = Math.max(0, unit.tauntTimer - dt);
    if (unit.rageBuffTimer > 0) unit.rageBuffTimer = Math.max(0, unit.rageBuffTimer - dt);

    if (unit.stunTimer > 0) {
      unit.stunTimer = Math.max(0, unit.stunTimer - dt);
      unit.animState = 'hurt';
      return;
    }

    const opponents = (unit.side === 'ally' ? this.enemies : this.allies).filter((u) => u.alive);
    if (opponents.length === 0) {
      unit.animState = 'idle';
      return;
    }

    const taunter = opponents.find((o) => o.tauntTimer > 0);
    let target = taunter;
    if (!target) {
      const frontOpps = opponents.filter((o) => o.row === 'front');
      const pool = frontOpps.length > 0 ? frontOpps : opponents;
      target = pool.reduce((best, cur) => {
        const dCur = Math.hypot(cur.x - unit.x, cur.y - unit.y);
        const dBest = Math.hypot(best.x - unit.x, best.y - unit.y);
        return dCur < dBest ? cur : best;
      });
    }

    const isMelee = unit.role === 'TANKER' || unit.role === 'ASSASSIN';
    const attackRange = isMelee ? 92 : 365;
    const moveSpeed = isMelee ? 120 : 88;

    const dx = target.x - unit.x;
    const dy = target.y - unit.y;
    const dist = Math.hypot(dx, dy);

    if (dist > attackRange) {
      unit.x += (dx / dist) * moveSpeed * dt;
      unit.y += (dy / dist) * moveSpeed * dt;
      unit.animState = unit.skillAnim > 0 ? 'skill' : unit.hitFlash > 0.3 ? 'hurt' : 'run';
    } else {
      unit.attackCooldown -= dt;
      unit.animState =
        unit.skillAnim > 0
          ? 'skill'
          : unit.attackAnim > 0.2
            ? 'attack'
            : unit.hitFlash > 0.35
              ? 'hurt'
              : 'idle';

      if (unit.attackCooldown <= 0) {
        unit.attackCooldown = 1 / unit.aspd;
        unit.attackAnim = 1;
        unit.animState = 'attack';

        if (unit.side === 'enemy' && unit.rage >= 100) {
          unit.rage = 0;
          unit.skillAnim = 0.85;
          const enemyHue = getHeroVfxHue(unit.sprite);
          const enemyFbColor = getHeroFlipbookColor(unit.sprite);
          const enemySlash = getHeroAdFxSlash(unit.sprite);
          this.skillVfx.spawn(unit.sprite, unit.x, unit.y, target.x, target.y, 'enemy');
          if (unit.isBoss) {
            this.hdVfx.spawnAdFxSlash(enemySlash, target.x, target.y - 10, { scale: 1.0, flipX: true });
            this.hdVfx.spawnFlipbook(unit.sprite === 'pain' ? 'shockwave' : 'fire_loop', enemyFbColor, target.x, target.y, { scale: 0.9 });
            this.hdVfx.spawnSlash(target.x, target.y, { scale: 0.85, flipX: true, hueRotateDeg: enemyHue });
            this.hdVfx.spawnExplosion(target.x, target.y + 14, { scale: 0.82, flipX: true, hueRotateDeg: enemyHue });
            this.spawnText(unit.x, unit.y - 68, '⚡ BOSS TUNG CHIÊU!', '#FCA5A5', 16);
            this.screenShake = 8;
            audioManager.playUltimate('MAGE');
            for (const ally of this.allies.filter((a) => a.alive)) {
              this.applyDamage(unit, ally, 1.35, false, false);
            }
          } else {
            this.hdVfx.spawnAdFxSlash(enemySlash, target.x, target.y - 10, { scale: 0.72, flipX: true });
            this.hdVfx.spawnFlipbook('hit_spark', enemyFbColor, target.x, target.y - 10, { scale: 0.65 });
            this.spawnText(unit.x, unit.y - 58, '⚡ NHẪN THUẬT ĐỊCH!', '#F87171', 13);
            audioManager.playUltimate(unit.role);
            this.applyDamage(unit, target, 1.5, false, false);
          }
          return;
        }

        if (isMelee) {
          audioManager.playHit();
          this.applyDamage(unit, target, 1.0, false, false);
          this.hdVfx.spawnAdFxSlash(getHeroAdFxSlash(unit.sprite), target.x, target.y - 10, {
            scale: 0.44,
            flipX: unit.side === 'enemy',
            fps: 42,
          });
          this.hdVfx.spawnFlipbook('hit_spark', getHeroFlipbookColor(unit.sprite), target.x, target.y - 10, {
            scale: 0.36,
            fps: 42,
          });
          this.slashes.push({
            x: target.x,
            y: target.y - 8,
            angle: unit.side === 'ally' ? -0.4 : 0.4,
            color: unit.color,
            life: 0.26,
            maxLife: 0.26,
            weapon: getHeroWeaponType(unit.sprite),
            flipX: unit.side === 'enemy',
          });
        } else {
          const sx = unit.x + (unit.side === 'ally' ? 24 : -24);
          const sy = unit.y - 12;
          const initialAngle = Math.atan2(target.y - 12 - sy, target.x - sx);
          this.projectiles.push({
            x: sx,
            y: sy,
            targetId: target.id,
            speed: 540,
            color: unit.color,
            damage: 1.0,
            attackerId: unit.id,
            radius: unit.isBoss ? 11 : 8,
            weapon: getHeroWeaponType(unit.sprite),
            angle: initialAngle,
            age: 0,
          });
        }

        this.addRage(unit, 17);
      }
    }
  }

  private addRage(unit: InternalUnit, baseAmount: number): void {
    const rageGain = baseAmount * (unit.rageBuffTimer > 0 ? 1.25 : 1);
    unit.rage = Math.min(100, unit.rage + rageGain);
    if (unit.side === 'ally' && unit.rage >= 100 && !unit.rageNotified) {
      unit.rageNotified = true;
      audioManager.playRageFull();
    }
  }

  private updateProjectiles(dt: number): void {
    const allUnits = [...this.allies, ...this.enemies];
    const remaining: Projectile[] = [];

    for (const p of this.projectiles) {
      const target = allUnits.find((u) => u.id === p.targetId && u.alive);
      if (!target) continue;

      const dx = target.x - p.x;
      const dy = target.y - 12 - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= p.speed * dt + 14) {
        const attacker = allUnits.find((u) => u.id === p.attackerId);
        if (attacker) {
          audioManager.playHit();
          this.applyDamage(attacker, target, p.damage, false, false);
          this.hdVfx.spawnFlipbook('hit_spark', getHeroFlipbookColor(attacker.sprite), target.x, target.y - 12, {
            scale: 0.42,
            fps: 42,
          });
        }
        this.rings.push({ x: target.x, y: target.y - 10, radius: 4, maxRadius: 28, color: p.color, life: 0.22, maxLife: 0.22 });
      } else {
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
        p.angle = Math.atan2(dy, dx);
        p.age += dt;
        remaining.push(p);
      }
    }

    this.projectiles = remaining;
  }

  private applyDamage(
    attacker: InternalUnit,
    defender: InternalUnit,
    skillMultiplier: number,
    ignoreHalfDef: boolean,
    isUltimate: boolean,
  ): void {
    if (!defender.alive) return;

    if (defender.isBoss && this.bossShield?.active && !isUltimate) {
      this.spawnText(defender.x, defender.y - 54, '🛡️ MIỄN NHIỄM!', '#E879F9', 13);
      return;
    }

    const effDef = ignoreHalfDef ? defender.def * 0.5 : defender.def;
    const comboMult = attacker.side === 'ally' && this.comboBuffTimer > 0 ? 1.2 : 1.0;
    const variance = 0.95 + Math.random() * 0.1;
    let dmg = Math.max(
      12,
      Math.round(attacker.atk * (100 / (100 + effDef)) * skillMultiplier * comboMult * variance),
    );

    if (defender.shield > 0) {
      const absorbed = Math.min(defender.shield, dmg);
      defender.shield -= absorbed;
      dmg -= absorbed;
      if (absorbed > 0) {
        this.spawnText(defender.x, defender.y - 52, `-${absorbed} KHIÊN`, '#38BDF8', 12);
      }
    }

    if (dmg > 0) {
      defender.hp = Math.max(0, defender.hp - dmg);
      defender.hitFlash = 1;
      defender.animState = 'hurt';

      if (attacker.side === 'ally') {
        this.totalDamageDealt += dmg;
      }

      this.addRage(defender, 11);

      const isBig = skillMultiplier >= 2.0;
      this.spawnText(
        defender.x + (Math.random() - 0.5) * 20,
        defender.y - 40,
        `-${dmg}`,
        isBig ? '#FACC15' : defender.side === 'enemy' ? '#FFFFFF' : '#FCA5A5',
        isBig ? 21 : 14,
      );

      if (defender.isBoss && !this.bossShieldTriggered && defender.hp > 0 && defender.hp <= defender.maxHp * 0.5) {
        this.bossShieldTriggered = true;
        this.bossShield = {
          active: true,
          topic: defender.topic,
          hitsRemaining: 2,
          totalHitsRequired: 2,
        };
        this.screenShake = 10;
        audioManager.playBossShield();
        this.showBanner('🛡️ BOSS BẬT KHIÊN KIẾN THỨC! GIẢI 2 CÂU TOÁN ĐỂ PHÁ KHIÊN!', 3.2);
        this.rings.push({ x: defender.x, y: defender.y, radius: 18, maxRadius: 115, color: '#D946EF', life: 0.75, maxLife: 0.75 });
      }
    }

    if (defender.hp <= 0) {
      defender.alive = false;
      defender.shield = 0;
      if (defender.isBoss) this.bossShield = null;
      this.hdVfx.spawnFlipbook('smoke_puff', 'smoke', defender.x, defender.y - 6, {
        scale: 0.65,
        additive: false,
      });
      this.burstParticles(defender.x, defender.y - 10, '#E2E8F0', 14, 'circle');
      this.rings.push({ x: defender.x, y: defender.y, radius: 10, maxRadius: 48, color: '#94A3B8', life: 0.4, maxLife: 0.4 });
    }
  }

  private checkWaveOrEnd(): void {
    if (this.phase !== 'fighting') return;

    const alliesAlive = this.allies.filter((a) => a.alive).length;
    if (alliesAlive === 0) {
      this.phase = 'defeat';
      audioManager.playDefeat();
      this.bannerText = '💀 ĐỘI HÌNH ĐÃ GỤC NGÃ!';
      this.emitSnapshot();
      return;
    }

    const enemiesAlive = this.enemies.filter((e) => e.alive).length;
    if (enemiesAlive === 0) {
      if (this.waveIndex < this.stage.waves) {
        this.phase = 'wave_transition';
        this.transitionTimer = 1.5;
        this.projectiles = [];
        for (const a of this.allies) {
          if (a.alive) {
            a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * 0.2));
          }
        }
        this.bannerText = `✨ ĐÃ DỌN SẠCH ĐỢT ${this.waveIndex}! CHUẨN BỊ ĐỢT ${this.waveIndex + 1}...`;
        this.emitSnapshot();
      } else {
        this.phase = 'victory';
        audioManager.playVictory();
        const accuracy = this.quizAttempts === 0 ? 1 : this.quizCorrect / this.quizAttempts;
        this.starsEarned =
          alliesAlive >= 4 && accuracy >= 0.6 ? 3 : alliesAlive >= 3 ? 2 : 1;
        this.bannerText = `🏆 CHIẾN THẮNG! ĐẠT ${this.starsEarned} SAO`;
        this.emitSnapshot();
      }
    }
  }

  private updateVfx(dt: number): void {
    this.skillVfx.update(dt);
    this.hdVfx.update(dt);
    this.floatingTexts = this.floatingTexts.filter((t) => {
      t.y += t.vy * dt;
      t.life -= dt;
      return t.life > 0;
    });

    this.rings = this.rings.filter((r) => {
      r.life -= dt;
      r.radius = r.maxRadius * (1 - r.life / r.maxLife);
      return r.life > 0;
    });

    this.slashes = this.slashes.filter((s) => {
      s.life -= dt;
      return s.life > 0;
    });

    this.meteors = this.meteors.filter((m) => {
      m.life -= dt;
      return m.life > 0;
    });

    this.lightnings = this.lightnings.filter((l) => {
      l.life -= dt;
      return l.life > 0;
    });

    this.particles = this.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.life -= dt;
      return p.life > 0 && p.x > -30 && p.y < ARENA_H + 30;
    });
  }

  private spawnText(x: number, y: number, text: string, color: string, size: number): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -38,
      text,
      color,
      size,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  private toUnitSnapshot(u: InternalUnit): CombatUnitSnapshot {
    return {
      id: u.id,
      heroId: u.heroId,
      sprite: u.sprite,
      name: u.name,
      symbol: u.symbol,
      role: u.role,
      topic: u.topic,
      side: u.side,
      row: u.row,
      color: u.color,
      hp: u.hp,
      maxHp: u.maxHp,
      shield: u.shield,
      rage: Math.round(u.rage),
      alive: u.alive,
      stunTimer: u.stunTimer,
      tauntTimer: u.tauntTimer,
      rageBuffTimer: u.rageBuffTimer,
      isBoss: u.isBoss,
    };
  }

  private emitSnapshot(): void {
    const boss = this.enemies.find((e) => e.isBoss && e.alive) ?? null;
    this.onSnapshot({
      phase: this.phase,
      stageId: this.stage.id,
      waveIndex: this.waveIndex,
      totalWaves: this.stage.waves,
      timeRemaining: Math.ceil(this.timeRemaining),
      totalDamageDealt: this.totalDamageDealt,
      comboBuffTimer: this.comboBuffTimer,
      bossShield: this.bossShield ? { ...this.bossShield } : null,
      allies: this.allies.map((u) => this.toUnitSnapshot(u)),
      enemies: this.enemies.map((u) => this.toUnitSnapshot(u)),
      bossUnit: boss ? this.toUnitSnapshot(boss) : null,
      quizAttempts: this.quizAttempts,
      quizCorrect: this.quizCorrect,
      quizCrits: this.quizCrits,
      starsEarned: this.starsEarned,
      fps: this.loop.getFps(),
      timeScale: this.loop.getTimeScale(),
      isSlowMo: this.isSlowMo,
      isPaused: this.loop.isPaused(),
      bannerText: this.bannerText,
    });
  }

  private render(): void {
    const { ctx } = this;
    ctx.save();

    if (this.screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.screenShake, (Math.random() - 0.5) * this.screenShake);
    }

    ctx.clearRect(-20, -20, ARENA_W + 40, ARENA_H + 40);

    // 1. Custom Chapter Battle Arena Art (with smooth fallback gradient)
    const bgImg = getArenaBgImage(this.stage.chapterId);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, ARENA_W, ARENA_H);
      // Subtle floor contrast vignette so characters pop crisply
      const grad = ctx.createLinearGradient(0, ARENA_H * 0.35, 0, ARENA_H);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.22)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, ARENA_H * 0.35, ARENA_W, ARENA_H * 0.65);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, ARENA_H);
      sky.addColorStop(0, '#0EA5E9');
      sky.addColorStop(0.55, '#BAE6FD');
      sky.addColorStop(0.56, '#4ADE80');
      sky.addColorStop(1, '#166534');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    }

    // Prep formation hints — cleanly anchored on the wooden bridge floor without covering heads
    if (this.phase === 'prep') {
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.strokeRect(108, 275, 145, 162);
      ctx.strokeRect(355, 295, 138, 138);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.fillRect(118, 246, 125, 22);
      ctx.fillRect(362, 266, 125, 22);
      ctx.fillStyle = '#FDE047';
      ctx.font = '800 12px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HÀNG SAU (3)', 180, 261);
      ctx.fillText('HÀNG TRƯỚC (2)', 424, 281);
      ctx.restore();
    }

    // 2. Rings
    for (const r of this.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Units sorted by Y
    const units = [...this.allies, ...this.enemies].filter((u) => u.alive).sort((a, b) => a.y - b.y);
    for (const unit of units) {
      this.drawUnit(unit);
    }

    // 3b. Per-Character Signature Skill VFX + 60 FPS HD Arcane Combat VFX Atlases
    this.skillVfx.render(ctx);
    this.hdVfx.render(ctx);

    // 4. Naruto Signature Weapon Projectiles (Kunai, Fuma Shuriken, Ink Bird, Fireball, etc.)
    for (const p of this.projectiles) {
      renderWeaponProjectile(ctx, p);
    }

    // 5. Geometric Meteors (Kakashi Ultimate)
    for (const m of this.meteors) {
      const t = 1 - m.life / m.maxLife;
      const mx = m.x + (m.targetX - m.x) * t;
      const my = m.y + (m.targetY - m.y) * t;
      ctx.save();
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(mx - 42, my - 58);
      ctx.lineTo(mx, my);
      ctx.stroke();

      ctx.translate(mx, my);
      ctx.rotate(t * 6);
      ctx.fillStyle = m.color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(16, 12);
      ctx.lineTo(-16, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 6. Chidori Lightning Bolts (Sasuke Ultimate)
    for (const l of this.lightnings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, l.life / l.maxLife);
      ctx.strokeStyle = l.color;
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      const segs = 6;
      for (let i = 1; i < segs; i += 1) {
        const px = l.x1 + ((l.x2 - l.x1) * i) / segs;
        const py = l.y1 + ((l.y2 - l.y1) * i) / segs + (Math.random() - 0.5) * 32;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Slashes & Melee Signature Weapons (Kusanagi Sword, Flying Raijin Kunai, Mini Rasengan...)
    for (const s of this.slashes) {
      if (s.weapon) {
        renderMeleeWeaponStrike(ctx, {
          x: s.x,
          y: s.y,
          angle: s.angle,
          color: s.color,
          life: s.life,
          maxLife: s.maxLife,
          weapon: s.weapon,
          flipX: Boolean(s.flipX),
        });
      } else {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 36, -0.85, 0.85);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 8. Particles (leaves, petals, sparks, geometric shards)
    for (const p of this.particles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(0.95, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size, p.size);
        ctx.lineTo(-p.size, p.size);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }

    // 8b. Village Weather Overlay (Konoha Sunbeams / Suna Sand Wind / Ame Rain & Lightning)
    if (this.stage.chapterId === 1) {
      // Soft diagonal Konoha sunbeams
      ctx.save();
      ctx.fillStyle = 'rgba(254, 249, 195, 0.08)';
      for (let i = 0; i < 3; i += 1) {
        const bx = 220 + i * 360 + Math.sin(this.simTime * 0.4 + i) * 35;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 90, 0);
        ctx.lineTo(bx - 60, ARENA_H);
        ctx.lineTo(bx - 150, ARENA_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (this.stage.chapterId === 2) {
      // Sweeping golden Suna sand-wind ribbons
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.34)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const s of this.sandRibbons) {
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.quadraticCurveTo(s.x + s.len * 0.5, s.y - 10, s.x + s.len, s.y + 4);
        ctx.stroke();
      }
      ctx.restore();
    } else if (this.stage.chapterId === 3) {
      // Amegakure rain streaks + soft sky lightning flash
      if (this.lightningFlash > 0.02) {
        ctx.fillStyle = `rgba(196, 181, 253, ${this.lightningFlash * 0.28})`;
        ctx.fillRect(0, 0, ARENA_W, ARENA_H * 0.55);
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const drop of this.rainDrops) {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - drop.len * 0.25, drop.y + drop.len);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 9. Floating Numbers
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.font = `800 ${ft.size}px "Baloo 2", sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 10. Ultimate Anime Cut-in Ribbon
    if (this.cutinTimer > 0) {
      const alpha = Math.min(1, this.cutinTimer * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.fillRect(0, 56, ARENA_W, 44);
      ctx.fillStyle = this.cutinColor;
      ctx.fillRect(0, 56, ARENA_W, 4);
      ctx.fillRect(0, 96, ARENA_W, 4);
      ctx.font = '800 24px "Baloo 2", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FEF08A';
      ctx.fillText(`⚡ ${this.cutinTitle}`, ARENA_W * 0.5, 86);
      ctx.restore();
    }

    if (this.isSlowMo) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    }

    ctx.restore();
  }

  private drawUnit(u: InternalUnit): void {
    const { ctx } = this;
    const scale = u.isBoss ? 1.35 : 1.0;

    // 5-State Chibi Procedural Animation transforms (Idle / Run / Attack / Skill / Hurt)
    let offsetY = 0;
    let tilt = 0;
    let stretchX = 1;
    let stretchY = 1;

    if (u.animState === 'idle') {
      const breath = Math.sin(this.simTime * 4.5 + u.phase);
      stretchY = 1 + breath * 0.035;
      stretchX = 1 - breath * 0.025;
    } else if (u.animState === 'run') {
      offsetY = -Math.abs(Math.sin(this.simTime * 11 + u.phase)) * 9;
      tilt = u.side === 'ally' ? 0.12 : -0.12;
    } else if (u.animState === 'attack') {
      tilt = (u.side === 'ally' ? 0.18 : -0.18) * u.attackAnim;
      stretchX = 1 + u.attackAnim * 0.08;
    } else if (u.animState === 'skill') {
      offsetY = -Math.sin(u.skillAnim * Math.PI) * 26;
      stretchX = 1.12;
      stretchY = 1.12;
    } else if (u.animState === 'hurt') {
      tilt = (u.side === 'ally' ? -0.16 : 0.16) * Math.max(0.4, u.hitFlash);
    }

    const lunge = u.attackAnim * (u.side === 'ally' ? 18 : -18);
    const x = u.x + lunge;
    const y = u.y;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y + 26 * scale, 26 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y + offsetY);

    // Skill Chakra Pillar Glow
    if (u.skillAnim > 0.15) {
      ctx.save();
      ctx.globalAlpha = u.skillAnim * 0.45;
      const pillar = ctx.createLinearGradient(0, -140, 0, 26);
      pillar.addColorStop(0, 'rgba(250, 204, 21, 0)');
      pillar.addColorStop(1, u.color);
      ctx.fillStyle = pillar;
      ctx.fillRect(-26, -140, 52, 166);
      ctx.restore();
    }

    // Boss Knowledge Shield Dome
    if (u.isBoss && this.bossShield?.active) {
      ctx.strokeStyle = '#E879F9';
      ctx.fillStyle = 'rgba(217, 70, 239, 0.2)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -10, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Tanker Shield Dome
    if (u.shield > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -8, 38 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Full Chakra golden aura
    if (u.side === 'ally' && u.rage >= 100) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.95)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -6, 36 + Math.sin(this.simTime * 10) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw Animated Multi-Frame Chibi Sprite (Idle / Run / Attack / Ultimate Skill Pose!)
    const spriteCanvas = getAnimFrameSync(u.sprite, u.animState, this.simTime, u.phase);
    if (spriteCanvas) {
      const drawW = 88 * scale;
      const drawH = drawW * (spriteCanvas.height / spriteCanvas.width);
      ctx.save();
      ctx.rotate(tilt);
      ctx.scale((u.side === 'enemy' ? -1 : 1) * stretchX, stretchY);
      if (u.hitFlash > 0.25) {
        ctx.filter = 'brightness(2.1)';
      }
      ctx.drawImage(spriteCanvas, -drawW / 2, -drawH + 26 * scale, drawW, drawH);
      ctx.restore();
    }

    // Stun indicator
    if (u.stunTimer > 0) {
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -48 * scale, 18, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Overhead HP & Chakra Bars
    const barW = 54 * (u.isBoss ? 1.25 : 1);
    const barY = -56 * scale;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(-barW / 2, barY, barW, 7);
    ctx.fillStyle = u.side === 'ally' ? '#22C55E' : '#EF4444';
    ctx.fillRect(-barW / 2 + 1, barY + 1, (barW - 2) * (u.hp / u.maxHp), 5);

    if (u.shield > 0) {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-barW / 2 + 1, barY + 1, (barW - 2) * Math.min(1, u.shield / u.maxHp), 3);
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(-barW / 2, barY + 8, barW, 4);
    ctx.fillStyle = u.rage >= 100 ? '#FACC15' : '#38BDF8';
    ctx.fillRect(-barW / 2, barY + 8, barW * (u.rage / 100), 4);

    // Name Tag
    ctx.font = '800 11px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.lineWidth = 3;
    const shortName = u.name.split('(')[0].trim();
    ctx.strokeText(shortName, 0, barY - 6);
    ctx.fillStyle = u.isBoss ? '#FDE047' : '#FFFFFF';
    ctx.fillText(shortName, 0, barY - 6);

    ctx.restore();
  }
}
