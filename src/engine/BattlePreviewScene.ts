import { HERO_ROSTER } from '../data/heroes';
import { FixedTimestepLoop } from './Loop';
import type { EngineTelemetry } from '../types/game';

interface PreviewFighter {
  id: string;
  label: string;
  symbol: string;
  color: string;
  side: 'ally' | 'enemy';
  baseX: number;
  baseY: number;
  phase: number;
  hpRatio: number;
  rageRatio: number;
}

interface FloatingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
}

/**
 * Stage 1 Canvas 2D Battle Arena Shell.
 * Demonstrates decoupled 60Hz fixed-timestep rendering, 5v5 two-row formation,
 * Slow-motion 20% visual feedback, and smooth animation ready for Stage 2 Combat AI.
 */
export class BattlePreviewScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly loop: FixedTimestepLoop;
  private readonly onTelemetry?: (telemetry: EngineTelemetry) => void;

  private simTime = 0;
  private isSlowMo = false;
  private baseSpeed: 1 | 1.5 = 1;
  private chapterId = 1;

  private readonly fighters: PreviewFighter[] = [];
  private readonly leaves: FloatingLeaf[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    chapterId: number,
    onTelemetry?: (telemetry: EngineTelemetry) => void,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D Canvas context');
    }
    this.ctx = context;
    this.chapterId = chapterId;
    this.onTelemetry = onTelemetry;

    this.initFighters();
    this.initLeaves();

    this.loop = new FixedTimestepLoop({
      onFixedUpdate: (dt) => this.update(dt),
      onRender: () => this.render(),
      onTelemetry: (fps, tickCount) => {
        this.onTelemetry?.({
          fps,
          tickCount,
          timeScale: this.loop.getTimeScale(),
          isSlowMo: this.isSlowMo,
          isPaused: this.loop.isPaused(),
        });
      },
    });
  }

  private initFighters(): void {
    // 5 Allies on the left (2 Front row, 3 Back row)
    const allyPositions: Array<{ x: number; y: number }> = [
      { x: 0.30, y: 0.56 }, // Tanker front-top
      { x: 0.32, y: 0.78 }, // Assassin front-bottom
      { x: 0.14, y: 0.48 }, // Mage back-top
      { x: 0.12, y: 0.67 }, // CC back-mid
      { x: 0.16, y: 0.85 }, // Support back-bottom
    ];

    HERO_ROSTER.forEach((hero, i) => {
      this.fighters.push({
        id: hero.id,
        label: hero.name.split(' ').slice(0, 2).join(' '),
        symbol: hero.topicSymbol,
        color: hero.accentColor,
        side: 'ally',
        baseX: allyPositions[i].x,
        baseY: allyPositions[i].y,
        phase: i * 1.15,
        hpRatio: 0.85 + (i % 2) * 0.12,
        rageRatio: 0.4 + i * 0.14,
      });
    });

    // 5 Enemies on the right (2 Front row, 3 Back row)
    const enemyPositions: Array<{ x: number; y: number; name: string; color: string }> = [
      { x: 0.70, y: 0.56, name: 'Slime +', color: '#475569' },
      { x: 0.68, y: 0.78, name: 'Goblin x', color: '#64748B' },
      { x: 0.85, y: 0.48, name: 'Cung △', color: '#334155' },
      { x: 0.88, y: 0.67, name: 'Hộ Vệ ?', color: '#1E293B' },
      { x: 0.84, y: 0.85, name: 'Boss Ải', color: '#991B1B' },
    ];

    enemyPositions.forEach((enemy, i) => {
      this.fighters.push({
        id: `enemy-${i}`,
        label: enemy.name,
        symbol: i === 4 ? '★' : '!',
        color: enemy.color,
        side: 'enemy',
        baseX: enemy.x,
        baseY: enemy.y,
        phase: i * 1.3 + 2,
        hpRatio: 0.9,
        rageRatio: 0.25 + i * 0.12,
      });
    });
  }

  private initLeaves(): void {
    for (let i = 0; i < 16; i += 1) {
      this.leaves.push({
        x: Math.random(),
        y: Math.random() * 0.75,
        vx: -0.025 - Math.random() * 0.03,
        vy: 0.015 + Math.random() * 0.025,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.5,
        size: 5 + Math.random() * 5,
      });
    }
  }

  public start(): void {
    this.loop.start();
  }

  public destroy(): void {
    this.loop.stop();
  }

  public setBaseSpeed(speed: 1 | 1.5): void {
    this.baseSpeed = speed;
    this.syncTimeScale();
  }

  public setSlowMo(enabled: boolean): void {
    this.isSlowMo = enabled;
    this.syncTimeScale();
  }

  public setPaused(paused: boolean): void {
    this.loop.setPaused(paused);
    this.onTelemetry?.({
      fps: this.loop.getFps(),
      tickCount: this.loop.getTickCount(),
      timeScale: this.loop.getTimeScale(),
      isSlowMo: this.isSlowMo,
      isPaused: paused,
    });
  }

  private syncTimeScale(): void {
    this.loop.setTimeScale(this.isSlowMo ? 0.2 : this.baseSpeed);
  }

  private update(dt: number): void {
    this.simTime += dt;

    for (const leaf of this.leaves) {
      leaf.x += leaf.vx * dt;
      leaf.y += leaf.vy * dt + Math.sin(this.simTime * 2 + leaf.rot) * 0.005 * dt;
      leaf.rot += leaf.vrot * dt;
      if (leaf.x < -0.05 || leaf.y > 0.95) {
        leaf.x = 1.05;
        leaf.y = Math.random() * 0.45;
      }
    }
  }

  private render(): void {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Sky gradient per chapter
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    if (this.chapterId === 1) {
      sky.addColorStop(0, '#38BDF8');
      sky.addColorStop(1, '#BAE6FD');
    } else if (this.chapterId === 2) {
      sky.addColorStop(0, '#1D4ED8');
      sky.addColorStop(1, '#93C5FD');
    } else {
      sky.addColorStop(0, '#312E81');
      sky.addColorStop(1, '#818CF8');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.62);

    // Sun / Energy Orb
    ctx.save();
    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.18, 8, w * 0.5, h * 0.18, 90);
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
    sunGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.18, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant Mountains / Academy Silhouette
    ctx.fillStyle = this.chapterId === 1 ? '#15803D' : this.chapterId === 2 ? '#334155' : '#4C1D95';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.52);
    ctx.lineTo(w * 0.16, h * 0.32);
    ctx.lineTo(w * 0.34, h * 0.46);
    ctx.lineTo(w * 0.52, h * 0.28);
    ctx.lineTo(w * 0.72, h * 0.45);
    ctx.lineTo(w * 0.88, h * 0.31);
    ctx.lineTo(w, h * 0.5);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(0, h * 0.62);
    ctx.closePath();
    ctx.fill();

    // 2. Arena Ground
    const ground = ctx.createLinearGradient(0, h * 0.42, 0, h);
    if (this.chapterId === 1) {
      ground.addColorStop(0, '#4ADE80');
      ground.addColorStop(1, '#166534');
    } else if (this.chapterId === 2) {
      ground.addColorStop(0, '#94A3B8');
      ground.addColorStop(1, '#334155');
    } else {
      ground.addColorStop(0, '#6366F1');
      ground.addColorStop(1, '#1E1B4B');
    }
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.42, w, h * 0.58);

    // Subtle Center Divider & Formation Lanes
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.44);
    ctx.lineTo(w * 0.5, h * 0.94);
    ctx.stroke();
    ctx.restore();

    // 3. Animated Clash Spark in center (demonstrates live 60Hz motion & Slow-Mo)
    const pulse = (Math.sin(this.simTime * 5) + 1) * 0.5;
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.35 + pulse * 0.45})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.67, 18 + pulse * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Render 5v5 Chibi Placeholders sorted by Y
    const sorted = [...this.fighters].sort((a, b) => a.baseY - b.baseY);
    for (const f of sorted) {
      this.drawFighter(f, w, h);
    }

    // 5. Floating Ninja Leaves
    for (const leaf of this.leaves) {
      ctx.save();
      ctx.translate(leaf.x * w, leaf.y * h);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = this.chapterId === 1 ? '#22C55E' : '#FDE047';
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Slow-motion Tint Overlay (when Math Quiz is active)
    if (this.isSlowMo) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.fillStyle = '#FACC15';
      ctx.font = '800 18px "Baloo 2", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ SLOW-MOTION 20% — CHẾ ĐỘ GIẢI TOÁN TUYỆT KỸ ⚡', w * 0.5, 34);
      ctx.restore();
    }
  }

  private drawFighter(f: PreviewFighter, w: number, h: number): void {
    const { ctx } = this;
    const bob = Math.sin(this.simTime * 4.5 + f.phase) * 4;
    const lunge = Math.sin(this.simTime * 2.2 + f.phase) * (f.side === 'ally' ? 5 : -5);
    const x = f.baseX * w + lunge;
    const y = f.baseY * h;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 22, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chibi Body
    ctx.save();
    ctx.translate(x, y + bob);

    // Torso
    ctx.fillStyle = f.color;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-16, -4, 32, 24, 8);
    ctx.fill();
    ctx.stroke();

    // Chibi Head (1:1.5 proportion feel)
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(0, -18, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ninja Headband
    ctx.fillStyle = f.side === 'ally' ? '#1E3A8A' : '#7F1D1D';
    ctx.fillRect(-17, -27, 34, 8);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(-7, -26, 14, 6);

    // Eyes
    const eyeDir = f.side === 'ally' ? 4 : -4;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(eyeDir - 4, -15, 2.5, 0, Math.PI * 2);
    ctx.arc(eyeDir + 5, -15, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Math Branch Badge on Chest
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px "Baloo 2", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.symbol, 0, 8);

    // Mini HP bar above head
    const barW = 46;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(-barW / 2, -46, barW, 6);
    ctx.fillStyle = f.side === 'ally' ? '#22C55E' : '#EF4444';
    ctx.fillRect(-barW / 2 + 1, -45, (barW - 2) * f.hpRatio, 4);

    // Name Tag
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.label, 0, -54);
    ctx.fillText(f.label, 0, -54);

    ctx.restore();
  }
}
