import type { SpriteKey } from './SpriteBank';

export type FlipbookEffect =
  | 'energy_ball_loop'
  | 'fire_loop'
  | 'hit_spark'
  | 'shockwave'
  | 'sparkle_loop'
  | 'smoke_puff';

export type FlipbookColor = 'fire' | 'ice' | 'magic' | 'toxic' | 'smoke';

export type AdFxSlashId =
  | 'Slash_01_moon_arcane'
  | 'Slash_02_moon_gold'
  | 'Slash_03_glow_ice'
  | 'Slash_04_glow_fire'
  | 'Slash_05_hook_pink'
  | 'Slash_06_hook_poison'
  | 'Slash_07_claw_blood'
  | 'Slash_08_spin_void'
  | 'Slash_09_double_electric';

interface ActiveVfxInstance {
  kind: 'arcane_slash' | 'arcane_explosion' | 'adfx_slash' | 'flipbook';
  url?: string;
  cols?: number;
  frameSize?: number;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  frameFloat: number;
  maxFrames: number;
  fps: number;
  scale: number;
  flipX: boolean;
  rotation: number;
  hueRotateDeg: number;
  additive: boolean;
}

const ARCANE_SLASH_URL =
  '/Arcane-Combat-VFX-Lite/exports/hero-crescent-slash/hd/512/atlases/combined/page-000.png';
const ARCANE_EXPLOSION_URLS = [
  '/Arcane-Combat-VFX-Lite/exports/combat-explosion/hd/512/atlases/combined/page-000.png',
  '/Arcane-Combat-VFX-Lite/exports/combat-explosion/hd/512/atlases/combined/page-001.png',
  '/Arcane-Combat-VFX-Lite/exports/combat-explosion/hd/512/atlases/combined/page-002.png',
  '/Arcane-Combat-VFX-Lite/exports/combat-explosion/hd/512/atlases/combined/page-003.png',
  '/Arcane-Combat-VFX-Lite/exports/combat-explosion/hd/512/atlases/combined/page-004.png',
];

const ADFX_BASE = '/AD_FX%20Slashes/Sprite%20Sheets%20(1024x1024)';

const imageCache = new Map<string, HTMLImageElement>();

function loadAtlasImage(url: string): HTMLImageElement | null {
  const existing = imageCache.get(url);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  img.src = url;
  imageCache.set(url, img);
  return null;
}

export function getHeroVfxHue(sprite: SpriteKey): number {
  switch (sprite) {
    case 'sasuke':
    case 'kakashi':
    case 'neji':
    case 'hinata':
    case 'kisame':
    case 'pain':
      return 190;
    case 'shikamaru':
    case 'orochimaru':
    case 'sasori':
    case 'ino':
      return 275;
    case 'sakura':
    case 'tsunade':
    case 'hashirama':
    case 'yamato':
    case 'temari':
    case 'rocklee':
      return 115;
    case 'minato':
    case 'gaara':
    case 'choji':
      return 38;
    default:
      return 0;
  }
}

export function getHeroFlipbookColor(sprite: SpriteKey): Exclude<FlipbookColor, 'smoke'> {
  switch (sprite) {
    case 'naruto':
    case 'sasuke':
    case 'neji':
    case 'hinata':
    case 'kisame':
    case 'pain':
      return 'ice';
    case 'kakashi':
    case 'shikamaru':
    case 'ino':
    case 'sai':
    case 'konan':
    case 'tobi':
      return 'magic';
    case 'sakura':
    case 'tsunade':
    case 'hashirama':
    case 'yamato':
    case 'temari':
    case 'rocklee':
    case 'orochimaru':
    case 'sasori':
      return 'toxic';
    default:
      return 'fire'; // Jiraiya, Itachi, Madara, Minato, Gaara, Choji, Deidara, Hidan, Kiba, Tenten, Kakuzu
  }
}

export function getHeroAdFxSlash(sprite: SpriteKey): AdFxSlashId {
  switch (sprite) {
    case 'sasuke':
    case 'kakashi':
      return 'Slash_09_double_electric';
    case 'minato':
    case 'naruto':
    case 'gaara':
    case 'choji':
      return 'Slash_02_moon_gold';
    case 'itachi':
    case 'jiraiya':
    case 'deidara':
    case 'tobi':
      return 'Slash_04_glow_fire';
    case 'neji':
    case 'hinata':
    case 'kisame':
    case 'pain':
      return 'Slash_03_glow_ice';
    case 'madara':
    case 'shikamaru':
    case 'sai':
    case 'konan':
      return 'Slash_08_spin_void';
    case 'sakura':
    case 'ino':
      return 'Slash_05_hook_pink';
    case 'orochimaru':
    case 'sasori':
    case 'hashirama':
    case 'yamato':
    case 'tsunade':
    case 'rocklee':
      return 'Slash_06_hook_poison';
    case 'kiba':
    case 'hidan':
      return 'Slash_07_claw_blood';
    default:
      return 'Slash_01_moon_arcane'; // Temari, Tenten, Kakuzu
  }
}

/**
 * Unified 60 FPS HD Anime VFX Player combining:
 * 1. Arcane-Combat-VFX-Lite (512x512 @ 60 FPS Slash & Explosion)
 * 2. AD_FX Slashes (9 Hand-Painted 1024x1024 4x4 Elemental Slash Sheets)
 * 3. Cartoon VFX Flipbooks Lite (21 6x6 Elemental Energy Balls, Fire, Shockwaves, Sparkles, Hit Sparks & Ninja Smoke)
 */
export class HdVfxAtlasPlayer {
  private instances: ActiveVfxInstance[] = [];

  public preload(): void {
    loadAtlasImage(ARCANE_SLASH_URL);
    ARCANE_EXPLOSION_URLS.forEach((url) => loadAtlasImage(url));
    // Preload core commonly used flipbooks & slashes
    [
      '/sheets/smoke_puff_smoke.png',
      '/sheets/hit_spark_fire.png',
      '/sheets/hit_spark_ice.png',
      '/sheets/hit_spark_magic.png',
      '/sheets/hit_spark_toxic.png',
      '/sheets/energy_ball_loop_ice.png',
      '/sheets/energy_ball_loop_fire.png',
      '/sheets/energy_ball_loop_magic.png',
      '/sheets/shockwave_ice.png',
      '/sheets/shockwave_fire.png',
      '/sheets/shockwave_magic.png',
      '/sheets/shockwave_toxic.png',
      '/sheets/fire_loop_fire.png',
      '/sheets/fire_loop_magic.png',
      '/sheets/sparkle_loop_toxic.png',
      `${ADFX_BASE}/Slash_02_moon_gold.png`,
      `${ADFX_BASE}/Slash_09_double_electric.png`,
      `${ADFX_BASE}/Slash_04_glow_fire.png`,
      `${ADFX_BASE}/Slash_05_hook_pink.png`,
      `${ADFX_BASE}/Slash_06_hook_poison.png`,
      `${ADFX_BASE}/Slash_08_spin_void.png`,
    ].forEach((url) => loadAtlasImage(url));
  }

  public spawnSlash(
    x: number,
    y: number,
    opts?: { scale?: number; flipX?: boolean; hueRotateDeg?: number; fps?: number },
  ): void {
    this.instances.push({
      kind: 'arcane_slash',
      x,
      y,
      frameFloat: 4,
      maxFrames: 48,
      fps: opts?.fps ?? 64,
      scale: opts?.scale ?? 0.62,
      flipX: opts?.flipX ?? false,
      rotation: 0,
      hueRotateDeg: opts?.hueRotateDeg ?? 0,
      additive: true,
    });
  }

  public spawnExplosion(
    x: number,
    y: number,
    opts?: { scale?: number; flipX?: boolean; hueRotateDeg?: number; fps?: number },
  ): void {
    this.instances.push({
      kind: 'arcane_explosion',
      x,
      y,
      frameFloat: 10,
      maxFrames: 74,
      fps: opts?.fps ?? 60,
      scale: opts?.scale ?? 0.68,
      flipX: opts?.flipX ?? false,
      rotation: 0,
      hueRotateDeg: opts?.hueRotateDeg ?? 0,
      additive: false,
    });
  }

  public spawnAdFxSlash(
    slashId: AdFxSlashId,
    x: number,
    y: number,
    opts?: { scale?: number; flipX?: boolean; rotation?: number; fps?: number },
  ): void {
    const url = `${ADFX_BASE}/${slashId}.png`;
    loadAtlasImage(url);
    this.instances.push({
      kind: 'adfx_slash',
      url,
      cols: 4,
      frameSize: 256,
      x,
      y,
      frameFloat: 0,
      maxFrames: 16,
      fps: opts?.fps ?? 34,
      scale: opts?.scale ?? 0.72,
      flipX: opts?.flipX ?? false,
      rotation: opts?.rotation ?? 0,
      hueRotateDeg: 0,
      additive: true,
    });
  }

  public spawnFlipbook(
    effect: FlipbookEffect,
    color: FlipbookColor,
    x: number,
    y: number,
    opts?: {
      scale?: number;
      flipX?: boolean;
      fps?: number;
      vx?: number;
      vy?: number;
      additive?: boolean;
    },
  ): void {
    const finalColor = effect === 'smoke_puff' ? 'smoke' : color === 'smoke' ? 'fire' : color;
    const url = `/sheets/${effect}_${finalColor}.png`;
    loadAtlasImage(url);
    this.instances.push({
      kind: 'flipbook',
      url,
      cols: 6,
      frameSize: 256,
      x,
      y,
      vx: opts?.vx ?? 0,
      vy: opts?.vy ?? 0,
      frameFloat: 0,
      maxFrames: 36,
      fps: opts?.fps ?? 32,
      scale: opts?.scale ?? 0.65,
      flipX: opts?.flipX ?? false,
      rotation: 0,
      hueRotateDeg: 0,
      additive: opts?.additive ?? (effect !== 'smoke_puff'),
    });
  }

  public update(dt: number): void {
    this.instances = this.instances.filter((inst) => {
      if (inst.vx) inst.x += inst.vx * dt;
      if (inst.vy) inst.y += inst.vy * dt;
      inst.frameFloat += dt * inst.fps;
      return inst.frameFloat < inst.maxFrames;
    });
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (const inst of this.instances) {
      const frameIndex = Math.min(inst.maxFrames - 1, Math.floor(inst.frameFloat));

      if (inst.kind === 'arcane_slash') {
        const img = loadAtlasImage(ARCANE_SLASH_URL);
        if (!img) continue;
        const col = frameIndex % 8;
        const row = Math.floor(frameIndex / 8);
        const drawSize = 512 * inst.scale;

        ctx.save();
        ctx.translate(inst.x, inst.y);
        if (inst.flipX) ctx.scale(-1, 1);
        if (inst.additive) ctx.globalCompositeOperation = 'lighter';
        if (inst.hueRotateDeg !== 0) ctx.filter = `hue-rotate(${inst.hueRotateDeg}deg) saturate(1.25)`;
        ctx.drawImage(img, col * 512, row * 512, 512, 512, -drawSize * 0.45, -drawSize * 0.58, drawSize, drawSize);
        ctx.restore();
      } else if (inst.kind === 'arcane_explosion') {
        const pageIdx = Math.min(4, Math.floor(frameIndex / 18));
        const localIdx = frameIndex - pageIdx * 18;
        const img = loadAtlasImage(ARCANE_EXPLOSION_URLS[pageIdx]);
        if (!img) continue;
        const col = localIdx % 6;
        const row = Math.floor(localIdx / 6);
        const drawSize = 512 * inst.scale;

        ctx.save();
        ctx.translate(inst.x, inst.y);
        if (inst.flipX) ctx.scale(-1, 1);
        if (inst.hueRotateDeg !== 0) ctx.filter = `hue-rotate(${inst.hueRotateDeg}deg) saturate(1.25)`;
        ctx.drawImage(img, col * 512, row * 512, 512, 512, -drawSize * 0.47, -drawSize * 0.704, drawSize, drawSize);
        ctx.restore();
      } else if (inst.url) {
        const img = loadAtlasImage(inst.url);
        if (!img) continue;
        const cols = inst.cols ?? 4;
        const fSize = inst.frameSize ?? 256;
        const col = frameIndex % cols;
        const row = Math.floor(frameIndex / cols);
        const drawSize = fSize * inst.scale;

        ctx.save();
        ctx.translate(inst.x, inst.y);
        if (inst.rotation !== 0) ctx.rotate(inst.rotation);
        if (inst.flipX) ctx.scale(-1, 1);
        if (inst.additive) ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(img, col * fSize, row * fSize, fSize, fSize, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }
    }
  }
}
