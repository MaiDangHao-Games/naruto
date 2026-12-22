/**
 * Fixed-Timestep 60Hz Game Loop (pure TypeScript, zero React dependency).
 * Supports dynamic timeScale (1.0x, 1.5x, 0.2x Slow-motion for Math Quiz) and pause.
 */
export interface LoopCallbacks {
  onFixedUpdate: (dt: number, tick: number) => void;
  onRender: (alpha: number) => void;
  onTelemetry?: (fps: number, tick: number) => void;
}

export class FixedTimestepLoop {
  public static readonly FIXED_DT = 1 / 60;
  private static readonly MAX_FRAME_TIME = 0.25;

  private rafId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private tickCount = 0;

  private fpsFrameCount = 0;
  private fpsTimer = 0;
  private currentFps = 60;

  private timeScale = 1;
  private paused = false;
  private running = false;

  private readonly callbacks: LoopCallbacks;

  constructor(callbacks: LoopCallbacks) {
    this.callbacks = callbacks;
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.fpsFrameCount = 0;
    this.fpsTimer = 0;
    this.rafId = requestAnimationFrame(this.frame);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setTimeScale(scale: number): void {
    this.timeScale = Math.max(0.05, Math.min(3, scale));
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public getTimeScale(): number {
    return this.timeScale;
  }

  public getFps(): number {
    return this.currentFps;
  }

  public getTickCount(): number {
    return this.tickCount;
  }

  private frame = (now: number): void => {
    if (!this.running) return;

    const rawDelta = Math.min((now - this.lastTime) / 1000, FixedTimestepLoop.MAX_FRAME_TIME);
    this.lastTime = now;

    // FPS tracking
    this.fpsFrameCount += 1;
    this.fpsTimer += rawDelta;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.fpsFrameCount / this.fpsTimer);
      this.fpsFrameCount = 0;
      this.fpsTimer = 0;
      this.callbacks.onTelemetry?.(this.currentFps, this.tickCount);
    }

    if (!this.paused) {
      this.accumulator += rawDelta * this.timeScale;
      while (this.accumulator >= FixedTimestepLoop.FIXED_DT) {
        this.tickCount += 1;
        this.callbacks.onFixedUpdate(FixedTimestepLoop.FIXED_DT, this.tickCount);
        this.accumulator -= FixedTimestepLoop.FIXED_DT;
      }
    }

    const alpha = this.accumulator / FixedTimestepLoop.FIXED_DT;
    this.callbacks.onRender(alpha);

    this.rafId = requestAnimationFrame(this.frame);
  };
}
