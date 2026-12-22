import React, { useEffect, useRef } from 'react';
import { getAnimFrameSync, preloadAnimSheetsForSprites } from '../engine/AnimSpriteBank';
import { loadSpriteSheet, type SpriteKey } from '../engine/SpriteBank';

interface RoamingNinjaSpriteProps {
  sprite: SpriteKey;
  accentColor: string;
  isRunning: boolean;
  facingLeft: boolean;
  size?: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

/**
 * 60 FPS Animated Chibi Ninja Canvas for Village Roaming.
 * - Switches between real Action Sprite Sheet 'idle' and 'run' poses (AnimSpriteBank).
 * - Adds dynamic squash-and-stretch stride bounce, forward Naruto sprint lean,
 *   colored Chakra speed-afterimages, wind streaks, and footstep dust puffs!
 */
export const RoamingNinjaSprite: React.FC<RoamingNinjaSpriteProps> = ({
  sprite,
  accentColor,
  isRunning,
  facingLeft,
  size = 92,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ isRunning, facingLeft, sprite, accentColor });

  stateRef.current = { isRunning, facingLeft, sprite, accentColor };

  useEffect(() => {
    void loadSpriteSheet();
    preloadAnimSheetsForSprites([sprite]);
  }, [sprite]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 160;
    const H = 132;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTs = performance.now();
    let t = 0;
    let dustTimer = 0;
    const dust: DustParticle[] = [];

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      t += dt;

      const {
        isRunning: running,
        facingLeft: left,
        sprite: sp,
        accentColor: accent,
      } = stateRef.current;

      ctx.clearRect(0, 0, W, H);

      const cx = W * 0.5;
      const groundY = H * 0.84;
      const dir = left ? -1 : 1;

      // Spawn footstep dust clouds while running
      if (running) {
        dustTimer += dt;
        if (dustTimer >= 0.08) {
          dustTimer = 0;
          dust.push({
            x: cx - dir * 16 + (Math.random() - 0.5) * 6,
            y: groundY - 2 + (Math.random() - 0.5) * 4,
            vx: -dir * (38 + Math.random() * 28),
            vy: -(12 + Math.random() * 18),
            r: 4 + Math.random() * 4,
            life: 0.36,
            maxLife: 0.36,
          });
        }
      }

      // Update & draw dust puffs
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i];
        p.life -= dt;
        if (p.life <= 0) {
          dust.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 14;
        const alpha = (p.life / p.maxLife) * 0.65;
        ctx.save();
        ctx.fillStyle = `rgba(255, 248, 225, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Stride math
      const stride = t * 16;
      const hop = running ? Math.abs(Math.sin(stride)) * 11 : 0;
      const pushOff = running ? Math.cos(stride * 2) : 0;
      const scaleX = running ? 1 + pushOff * 0.07 : 1 - Math.sin(t * 3.2) * 0.018;
      const scaleY = running ? 1 - pushOff * 0.07 : 1 + Math.sin(t * 3.2) * 0.032;
      const tilt = running ? 0.14 + Math.sin(stride) * 0.06 : Math.sin(t * 1.8) * 0.025;

      // Ground contact shadow (shrinks dynamically during hop!)
      const shadowScale = 1 - hop * 0.022;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, groundY, 26 * shadowScale, 7.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle Chakra foot ring when idle or sprinting
      ctx.save();
      ctx.strokeStyle = running ? accent : 'rgba(250, 204, 21, 0.45)';
      ctx.globalAlpha = running ? 0.55 : 0.3 + Math.sin(t * 3) * 0.12;
      ctx.lineWidth = running ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, groundY, running ? 30 : 25, running ? 8.5 : 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const frame = getAnimFrameSync(sp, running ? 'run' : 'idle', t);

      if (frame) {
        const drawH = size;
        const drawW = (frame.width / frame.height) * drawH;

        // 1. Speed afterimage ghosts when sprinting!
        if (running) {
          for (let g = 2; g >= 1; g--) {
            ctx.save();
            ctx.translate(cx - dir * g * 15, groundY - hop * (1 - g * 0.25));
            ctx.scale(dir * scaleX, scaleY);
            ctx.rotate(tilt);
            ctx.globalAlpha = g === 2 ? 0.18 : 0.34;
            ctx.shadowColor = accent;
            ctx.shadowBlur = 10;
            ctx.drawImage(frame, -drawW / 2, -drawH, drawW, drawH);
            ctx.restore();
          }

          // Anime horizontal wind speed-lines
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            const ly = groundY - 18 - i * 22 + Math.sin(t * 25 + i * 2) * 4;
            const lx = cx - dir * (22 + ((t * 140 + i * 25) % 28));
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx - dir * 18, ly);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. Main Chibi Ninja body
        ctx.save();
        ctx.translate(cx, groundY - hop);
        ctx.scale(dir * scaleX, scaleY);
        ctx.rotate(tilt);
        ctx.shadowColor = running ? accent : 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = running ? 12 : 6;
        ctx.drawImage(frame, -drawW / 2, -drawH, drawW, drawH);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: 160,
        height: 132,
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
};
