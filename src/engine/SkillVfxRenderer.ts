import type { SpriteKey } from './SpriteBank';

export interface ActiveSkillVfx {
  id: string;
  sprite: SpriteKey;
  casterX: number;
  casterY: number;
  targetX: number;
  targetY: number;
  side: 'ally' | 'enemy';
  life: number;
  maxLife: number;
  targets?: Array<{ x: number; y: number }>;
}

/**
 * Per-character signature procedural Canvas 2D Skill VFX Renderer.
 * Covers all 5 Allied Heroes + all 11 Enemy/Boss characters in Van Lam Academy.
 */
export class SkillVfxRenderer {
  private effects: ActiveSkillVfx[] = [];

  public spawn(
    sprite: SpriteKey,
    casterX: number,
    casterY: number,
    targetX: number,
    targetY: number,
    side: 'ally' | 'enemy',
    targets?: Array<{ x: number; y: number }>,
  ): void {
    const durationMap: Partial<Record<SpriteKey, number>> = {
      naruto: 0.95,
      sasuke: 0.9,
      kakashi: 1.0,
      shikamaru: 1.15,
      sakura: 1.05,
      itachi: 1.15,
      orochimaru: 1.05,
      pain: 1.0,
      madara: 1.15,
    };
    const maxLife = durationMap[sprite] ?? 0.85;
    this.effects.push({
      id: `vfx-${Date.now()}-${Math.random()}`,
      sprite,
      casterX,
      casterY,
      targetX,
      targetY,
      side,
      life: maxLife,
      maxLife,
      targets,
    });
  }

  public clear(): void {
    this.effects = [];
  }

  public update(dt: number): void {
    this.effects = this.effects.filter((fx) => {
      fx.life -= dt;
      return fx.life > 0;
    });
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (const fx of this.effects) {
      const progress = 1 - fx.life / fx.maxLife; // 0 -> 1
      const alpha = fx.life < 0.2 ? fx.life / 0.2 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      switch (fx.sprite) {
        case 'naruto':
          this.drawNarutoRasenshuriken(ctx, fx, progress);
          break;
        case 'sasuke':
          this.drawSasukeSusanooChidori(ctx, fx, progress);
          break;
        case 'kakashi':
          this.drawKakashiKamuiMeteors(ctx, fx, progress);
          break;
        case 'shikamaru':
          this.drawShikamaruShadowBind(ctx, fx, progress);
          break;
        case 'sakura':
          this.drawSakuraCherryBlossom(ctx, fx, progress);
          break;
        case 'itachi':
          this.drawItachiOrangeSusanoo(ctx, fx, progress);
          break;
        case 'orochimaru':
          this.drawOrochimaruPurpleSnakes(ctx, fx, progress);
          break;
        case 'kisame':
          this.drawKisameWaterShark(ctx, fx, progress);
          break;
        case 'hidan':
          this.drawHidanCrimsonScythe(ctx, fx, progress);
          break;
        case 'deidara':
          this.drawDeidaraClayExplosion(ctx, fx, progress);
          break;
        case 'sasori':
          this.drawSasoriPoisonNeedles(ctx, fx, progress);
          break;
        case 'kakuzu':
          this.drawKakuzuElementalBeams(ctx, fx, progress);
          break;
        case 'konan':
          this.drawKonanPaperStorm(ctx, fx, progress);
          break;
        case 'tobi':
          this.drawTobiSpiralVortex(ctx, fx, progress);
          break;
        case 'pain':
          this.drawPainShinraTensei(ctx, fx, progress);
          break;
        case 'madara':
          this.drawMadaraBlueSusanoo(ctx, fx, progress);
          break;
        case 'minato':
          this.drawMinatoYellowFlash(ctx, fx, progress);
          break;
        case 'gaara':
          this.drawGaaraSandWave(ctx, fx, progress);
          break;
        case 'jiraiya':
          this.drawJiraiyaGiantFireball(ctx, fx, progress);
          break;
        case 'hashirama':
        case 'yamato':
          this.drawWoodStylePillars(ctx, fx, progress);
          break;
        case 'neji':
        case 'hinata':
          this.drawByakuganTrigrams(ctx, fx, progress);
          break;
        case 'temari':
        case 'rocklee':
          this.drawEmeraldWindTornado(ctx, fx, progress);
          break;
        case 'tsunade':
        case 'ino':
          this.drawSakuraCherryBlossom(ctx, fx, progress);
          break;
        default:
          this.drawGenericChakraBurst(ctx, fx, progress);
          break;
      }

      ctx.restore();
    }
  }

  // 1. NARUTO: Spinning Rasenshuriken + Golden Kurama Chakra Aura
  private drawNarutoRasenshuriken(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    // Golden Kurama aura behind Naruto
    const auraR = 45 + Math.sin(t * Math.PI) * 35;
    const aura = ctx.createRadialGradient(fx.casterX, fx.casterY - 20, 8, fx.casterX, fx.casterY - 20, auraR);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
    aura.addColorStop(0.6, 'rgba(249, 115, 22, 0.45)');
    aura.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(fx.casterX, fx.casterY - 20, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Flying Rasenshuriken
    const flyT = Math.min(1, t * 1.45);
    const x = fx.casterX + (fx.targetX - fx.casterX) * flyT;
    const y = fx.casterY - 18 + (fx.targetY - fx.casterY) * flyT;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 28);

    // 4 wind blades
    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, -16, 48, -4);
      ctx.quadraticCurveTo(22, 14, 0, 0);
      ctx.fill();
      ctx.stroke();
    }

    // Core sphere
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    core.addColorStop(0, '#FFFFFF');
    core.addColorStop(0.6, '#38BDF8');
    core.addColorStop(1, '#0284C7');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Explosion dome upon arrival
    if (t > 0.65) {
      const expT = (t - 0.65) / 0.35;
      ctx.strokeStyle = '#38BDF8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(fx.targetX, fx.targetY - 10, 20 + expT * 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 2. SASUKE: Purple Susanoo Silhouette + Chidori Lightning Beam + Cross Slashes
  private drawSasukeSusanooChidori(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    // Purple Susanoo Ribcage & Arm behind Sasuke
    ctx.save();
    ctx.translate(fx.casterX - 10, fx.casterY - 25);
    ctx.fillStyle = 'rgba(147, 51, 234, 0.28)';
    ctx.strokeStyle = '#C084FC';
    ctx.shadowColor = '#A855F7';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 58, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    // Ribs
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(0, i * 16, 44, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.restore();

    // Crackling Chidori Lightning Beam to Target
    ctx.save();
    ctx.strokeStyle = '#38BDF8';
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 5;
    for (let bolt = 0; bolt < 2; bolt += 1) {
      ctx.beginPath();
      ctx.moveTo(fx.casterX + 18, fx.casterY - 18);
      const segs = 8;
      for (let i = 1; i < segs; i += 1) {
        const px = fx.casterX + ((fx.targetX - fx.casterX) * i) / segs;
        const py = fx.casterY - 18 + ((fx.targetY - fx.casterY) * i) / segs + Math.sin(t * 40 + i * 2 + bolt) * 20;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(fx.targetX, fx.targetY - 14);
      ctx.stroke();
    }

    // 3 Crimson-Blue Cross Slashes at Target
    const slashScale = 0.6 + Math.sin(t * Math.PI) * 0.6;
    ctx.translate(fx.targetX, fx.targetY - 14);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 5;
    [-0.7, 0.7, 0].forEach((ang) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-48 * slashScale, 0);
      ctx.lineTo(48 * slashScale, 0);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  // 3. KAKASHI: Swirling Kamui Vortex + Crashing Geometric Meteors
  private drawKakashiKamuiMeteors(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const targets = fx.targets && fx.targets.length > 0 ? fx.targets : [{ x: fx.targetX, y: fx.targetY }];
    for (const tg of targets) {
      // Swirling Kamui portal above target
      ctx.save();
      ctx.translate(tg.x, tg.y - 95);
      ctx.rotate(t * 10);
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 3.5;
      for (let arm = 0; arm < 3; arm += 1) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(10, 0, 22, 0, Math.PI * 1.1);
        ctx.stroke();
      }
      ctx.restore();

      // Crashing Geometric Meteor
      const dropT = Math.min(1, t * 1.6);
      const mx = tg.x - 50 * (1 - dropT);
      const my = tg.y - 110 + 100 * dropT;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(t * 8);
      ctx.fillStyle = '#2563EB';
      ctx.strokeStyle = '#DBEAFE';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(17, 12);
      ctx.lineTo(-17, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (t > 0.55) {
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(tg.x, tg.y + 12, 50 * (t - 0.4), 16 * (t - 0.4), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // 4. SHIKAMARU: Shadow Possession Tendrils crawling across ground to bind enemies
  private drawShikamaruShadowBind(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const targets = fx.targets && fx.targets.length > 0 ? fx.targets : [{ x: fx.targetX, y: fx.targetY }];
    const reach = Math.min(1, t * 2.2);

    for (const tg of targets) {
      const endX = fx.casterX + (tg.x - fx.casterX) * reach;
      const endY = fx.casterY + 22 + (tg.y - fx.casterY) * reach;

      ctx.save();
      ctx.strokeStyle = '#0F172A';
      ctx.shadowColor = '#8B5CF6';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx.casterX, fx.casterY + 22);
      const midX = (fx.casterX + endX) / 2;
      const midY = (fx.casterY + 22 + endY) / 2 + Math.sin(t * 14 + tg.y) * 18;
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      // Purple bind seal under enemy's feet
      if (reach >= 0.95) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(tg.x, tg.y + 20, 34, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 5. SAKURA: Emerald Healing Pillars + Swirling Pink Cherry Blossoms
  private drawSakuraCherryBlossom(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const targets = fx.targets && fx.targets.length > 0 ? fx.targets : [{ x: fx.casterX, y: fx.casterY }];
    for (const ally of targets) {
      // Rising green chakra pillar
      const grad = ctx.createLinearGradient(ally.x, ally.y - 110, ally.x, ally.y + 24);
      grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      grad.addColorStop(0.6, 'rgba(52, 211, 153, 0.38)');
      grad.addColorStop(1, 'rgba(16, 185, 129, 0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(ally.x - 24, ally.y - 110 * Math.sin(t * Math.PI), 48, 134 * Math.sin(t * Math.PI));

      // Orbiting cherry blossom petals
      for (let i = 0; i < 4; i += 1) {
        const ang = t * 9 + (i * Math.PI) / 2;
        const px = ally.x + Math.cos(ang) * 32;
        const py = ally.y + 10 - t * 65 + Math.sin(ang) * 10;
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.ellipse(px, py, 7, 4, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 6. ITACHI (Boss Ch.1): Giant Glowing Orange-Red Susanoo Spirit Hand sweeping across arena!
  private drawItachiOrangeSusanoo(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const dir = fx.side === 'enemy' ? -1 : 1;
    const sweep = Math.sin(Math.min(1, t * 1.4) * Math.PI);

    ctx.save();
    ctx.translate(fx.casterX, fx.casterY - 25);
    ctx.scale(dir, 1);

    // Giant glowing orange Susanoo upper torso & reaching arm (just like user's reference screenshot!)
    ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
    ctx.strokeStyle = '#FDE047';
    ctx.shadowColor = '#EA580C';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 4.5;

    // Torso aura
    ctx.beginPath();
    ctx.arc(0, 0, 74, Math.PI * 0.8, Math.PI * 2.2);
    ctx.fill();
    ctx.stroke();

    // Sweeping giant Susanoo Arm & Clawed Hand reaching out
    const armLen = 90 + sweep * 190;
    ctx.beginPath();
    ctx.moveTo(20, -24);
    ctx.quadraticCurveTo(armLen * 0.5, -45, armLen, -14);
    ctx.lineTo(armLen + 26, -26); // fingers
    ctx.lineTo(armLen + 14, -4);
    ctx.lineTo(armLen + 28, 8);
    ctx.lineTo(armLen, 14);
    ctx.quadraticCurveTo(armLen * 0.5, 4, 20, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Black Amaterasu flame rings on target
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(fx.targetX, fx.targetY + 14, 42 * sweep, 14 * sweep, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 7. OROCHIMARU: Multiple Twisting Purple Snakes shooting from hands (just like user's screenshot!)
  private drawOrochimaruPurpleSnakes(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const reach = Math.sin(Math.min(1, t * 1.35) * Math.PI);
    const dx = (fx.targetX - fx.casterX) * Math.min(1, reach * 1.25);
    const dy = (fx.targetY - fx.casterY) * Math.min(1, reach * 1.25);

    for (let s = 0; s < 3; s += 1) {
      const yOffset = (s - 1) * 14;
      ctx.save();
      ctx.strokeStyle = '#7E22CE';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx.casterX, fx.casterY - 6 + yOffset * 0.4);
      const segs = 10;
      let lastX = fx.casterX;
      let lastY = fx.casterY - 6;
      for (let i = 1; i <= segs; i += 1) {
        const f = i / segs;
        const px = fx.casterX + dx * f;
        const py = fx.casterY - 6 + dy * f + yOffset + Math.sin(f * 10 - t * 22 + s * 2) * 11;
        ctx.lineTo(px, py);
        lastX = px;
        lastY = py;
      }
      ctx.stroke();

      // Lighter purple belly highlight
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Snake head & yellow eyes
      ctx.fillStyle = '#6B21A8';
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(lastX, lastY, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(lastX + (dx < 0 ? -4 : 4), lastY - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 8. KISAME: Surging Water Shark Missile
  private drawKisameWaterShark(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const x = fx.casterX + (fx.targetX - fx.casterX) * t;
    const y = fx.casterY - 12 + (fx.targetY - fx.casterY) * t;
    ctx.save();
    ctx.translate(x, y);
    if (fx.side === 'enemy') ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(14, 165, 233, 0.78)';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.quadraticCurveTo(10, -24, -36, -8);
    ctx.lineTo(-48, -20);
    ctx.lineTo(-38, 0);
    ctx.lineTo(-48, 20);
    ctx.lineTo(-36, 8);
    ctx.quadraticCurveTo(10, 24, 42, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 9. HIDAN: Spinning Crimson Scythe + Ritual Circle
  private drawHidanCrimsonScythe(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const x = fx.casterX + (fx.targetX - fx.casterX) * Math.sin(t * Math.PI);
    const y = fx.casterY - 12 + (fx.targetY - fx.casterY) * Math.sin(t * Math.PI);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 24);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();
  }

  // 10. DEIDARA: Golden Clay Blast Explosion
  private drawDeidaraClayExplosion(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const r = 18 + t * 90;
    const grad = ctx.createRadialGradient(fx.targetX, fx.targetY - 15, 6, fx.targetX, fx.targetY - 15, r);
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.55, 'rgba(249, 115, 22, 0.8)');
    grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fx.targetX, fx.targetY - 15, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 11. SASORI: Volley of Purple Poison Senbon Needles
  private drawSasoriPoisonNeedles(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    for (let i = 0; i < 6; i += 1) {
      const f = Math.min(1, t * 1.4 - i * 0.05);
      if (f <= 0) continue;
      const x = fx.casterX + (fx.targetX - fx.casterX) * f;
      const y = fx.casterY - 14 + (fx.targetY - fx.casterY) * f + (i - 2.5) * 9;
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 16, y);
      ctx.lineTo(x + 16, y);
      ctx.stroke();
    }
  }

  // 12. KAKUZU: Twin Fire + Wind Elemental Beams
  private drawKakuzuElementalBeams(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const w = 14 * Math.sin(t * Math.PI);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(fx.casterX, fx.casterY - 18);
    ctx.lineTo(fx.targetX, fx.targetY - 16);
    ctx.stroke();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = w * 0.65;
    ctx.beginPath();
    ctx.moveTo(fx.casterX, fx.casterY - 4);
    ctx.lineTo(fx.targetX, fx.targetY - 4);
    ctx.stroke();
  }

  // 13. KONAN: Origami Paper Shuriken Storm
  private drawKonanPaperStorm(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    for (let i = 0; i < 8; i += 1) {
      const x = fx.casterX + (fx.targetX - fx.casterX) * t + Math.sin(i * 2 + t * 12) * 24;
      const y = fx.casterY - 20 + (fx.targetY - fx.casterY) * t + (i - 3.5) * 10;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 18 + i);
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-7, -7, 14, 14);
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }

  // 14. TOBI: Red-Orange Kamui Distortion Spiral
  private drawTobiSpiralVortex(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    ctx.save();
    ctx.translate(fx.targetX, fx.targetY - 16);
    ctx.rotate(t * 14);
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.arc(14, 0, 26, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 15. PAIN (Boss Ch.2): Massive Shinra Tensei Repulsion Dome
  private drawPainShinraTensei(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const r = 30 + t * 240;
    ctx.save();
    ctx.strokeStyle = '#E0F2FE';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(fx.casterX, fx.casterY - 20, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 16. MADARA (Boss Ch.3): Giant Blue Susanoo Slash + Flaming Twin Meteors
  private drawMadaraBlueSusanoo(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    ctx.save();
    ctx.translate(fx.casterX, fx.casterY - 30);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.34)';
    ctx.strokeStyle = '#60A5FA';
    ctx.shadowColor = '#3B82F6';
    ctx.shadowBlur = 26;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Giant flaming meteor crashing onto ally side
    const drop = Math.min(1, t * 1.4);
    const mx = 320 + (1 - drop) * 260;
    const my = -40 + drop * 360;
    ctx.save();
    const grad = ctx.createRadialGradient(mx, my, 10, mx, my, 52);
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.5, '#EA580C');
    grad.addColorStop(1, '#7C2D12');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(mx, my, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 17. MINATO (SSR): Yellow Flash Teleport Lightning Kunai Streaks
  private drawMinatoYellowFlash(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    ctx.save();
    ctx.strokeStyle = '#FACC15';
    ctx.shadowColor = '#FEF08A';
    ctx.shadowBlur = 22;
    ctx.lineWidth = 6;
    const pts = [
      { x: fx.casterX, y: fx.casterY - 20 },
      { x: (fx.casterX + fx.targetX) * 0.5, y: fx.targetY - 90 },
      { x: fx.targetX + 40, y: fx.targetY - 20 },
      { x: fx.targetX - 30, y: fx.targetY + 10 },
      { x: fx.targetX, y: fx.targetY - 15 },
    ];
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.stroke();

    // Golden Rasengan burst at target
    const r = 20 + Math.sin(t * Math.PI) * 58;
    const g = ctx.createRadialGradient(fx.targetX, fx.targetY - 15, 4, fx.targetX, fx.targetY - 15, r);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#FACC15');
    g.addColorStop(1, 'rgba(234, 179, 8, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx.targetX, fx.targetY - 15, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 18. GAARA (SR): Swirling Desert Sand Tsunami
  private drawGaaraSandWave(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const x = fx.casterX + (fx.targetX - fx.casterX) * t;
    ctx.save();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.72)';
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, fx.targetY, 54, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 19. JIRAIYA (SSR): Giant Sage Fireball & Toad Oil Flame Wave
  private drawJiraiyaGiantFireball(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const x = fx.casterX + (fx.targetX - fx.casterX) * Math.min(1, t * 1.25);
    const y = fx.casterY - 22 + (fx.targetY - fx.casterY) * Math.min(1, t * 1.25);
    const r = 34 + Math.sin(t * Math.PI) * 44;
    const grad = ctx.createRadialGradient(x, y, 8, x, y, r);
    grad.addColorStop(0, '#FEF9C3');
    grad.addColorStop(0.5, '#F97316');
    grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 20. HASHIRAMA (SSR) / YAMATO (SR): Giant Wood Style Rising Pillars
  private drawWoodStylePillars(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const h = Math.sin(t * Math.PI) * 135;
    ctx.save();
    [-45, 0, 45].forEach((dx) => {
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 3;
      ctx.fillRect(fx.targetX + dx - 14, fx.targetY + 20 - h, 28, h);
      ctx.strokeRect(fx.targetX + dx - 14, fx.targetY + 20 - h, 28, h);
    });
    ctx.restore();
  }

  // 21. NEJI / HINATA: Glowing Cyan Eight Trigrams (Bát Quái) Circle on Floor
  private drawByakuganTrigrams(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    ctx.save();
    ctx.translate(fx.targetX, fx.targetY + 14);
    ctx.strokeStyle = '#38BDF8';
    ctx.shadowColor = '#0EA5E9';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 72 * Math.min(1, t * 2), 26 * Math.min(1, t * 2), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 42 * Math.min(1, t * 2), 15 * Math.min(1, t * 2), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 22. TEMARI / ROCK LEE: Emerald Wind Hurricane Cyclone
  private drawEmeraldWindTornado(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    const x = fx.casterX + (fx.targetX - fx.casterX) * t;
    ctx.save();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i += 1) {
      const w = 18 + i * 11;
      const y = fx.targetY + 20 - i * 24;
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(t * 20 + i) * 8, y, w, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawGenericChakraBurst(ctx: CanvasRenderingContext2D, fx: ActiveSkillVfx, t: number): void {
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(fx.targetX, fx.targetY - 12, 16 + t * 60, 0, Math.PI * 2);
    ctx.stroke();
  }
}
