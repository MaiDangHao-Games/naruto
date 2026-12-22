import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Crown,
  FastForward,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  SkipForward,
  Star,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ChibiSprite } from '../components/ChibiSprite';
import { CAMPAIGN_CHAPTERS } from '../data/campaign';
import { getHeroById, HERO_ROSTER } from '../data/heroes';
import { BattleEngine } from '../engine/BattleEngine';
import { audioManager } from '../engine/AudioManager';
import {
  generateMathQuestion,
  getQuizTimeLimit,
  type MathQuestion,
} from '../engine/MathEngine';
import { useGameStore } from '../store/gameStore';
import type { BattleSnapshot, UltimateOutcome } from '../types/combat';
import type { HeroDefinition } from '../types/game';

interface ActiveQuiz {
  mode: 'ultimate' | 'boss_shield';
  hero?: HeroDefinition;
  question: MathQuestion;
  timeLimit: number;
  startedAt: number;
  timeLeft: number;
  resolvedFeedback: { outcome: UltimateOutcome; message: string } | null;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BattleScreen: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BattleEngine | null>(null);

  const selectedStageId = useGameStore((s) => s.selectedStageId);
  const gradeTier = useGameStore((s) => s.gradeTier);
  const heroLevels = useGameStore((s) => s.heroLevels);
  const activeSquadIds = useGameStore((s) => s.activeSquadIds);
  const activeSquadHeroes = useMemo(
    () => activeSquadIds.map((id) => getHeroById(id)),
    [activeSquadIds],
  );
  const stageStars = useGameStore((s) => s.stageStars);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const battleSpeed = useGameStore((s) => s.battleSpeed);
  const autoBattle = useGameStore((s) => s.autoBattle);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const cycleBattleSpeed = useGameStore((s) => s.cycleBattleSpeed);
  const toggleAutoBattle = useGameStore((s) => s.toggleAutoBattle);
    const recordTopicAnswer = useGameStore((s) => s.recordTopicAnswer);
  const completeStage = useGameStore((s) => s.completeStage);
  const addWrongAnswer = useGameStore((s) => s.addWrongAnswer);
  const enterStage = useGameStore((s) => s.enterStage);
  const setScreen = useGameStore((s) => s.setScreen);

  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [swapHeroId, setSwapHeroId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<BattleSnapshot | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);

  const allStages = useMemo(() => CAMPAIGN_CHAPTERS.flatMap((c) => c.stages), []);
  const stageInfo = useMemo(
    () => allStages.find((st) => st.id === selectedStageId) ?? allStages[0],
    [allStages, selectedStageId],
  );
  const nextStage = useMemo(() => {
    const idx = allStages.findIndex((s) => s.id === stageInfo.id);
    return idx >= 0 && idx + 1 < allStages.length ? allStages[idx + 1] : null;
  }, [allStages, stageInfo.id]);

  // Allow Skip on previously 3-starred non-boss stages
  const canSkipStage = !stageInfo.isBoss && (stageStars[stageInfo.id] ?? 0) >= 3;

  // Mount 60Hz BattleEngine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setPaused(false);
    setActiveQuiz(null);
    setSwapHeroId(null);

    const engine = new BattleEngine(
      canvas,
      stageInfo,
      heroLevels,
      (nextSnap) => {
        setSnapshot(nextSnap);
      },
      activeSquadIds,
    );
    engineRef.current = engine;
    engine.setBaseSpeed(battleSpeed);
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageInfo.id, runKey]);

  useEffect(() => {
    engineRef.current?.setBaseSpeed(battleSpeed);
  }, [battleSpeed]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  // Stage 6 Mobile QA: Auto-Pause when tab is hidden or screen turns off
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setPaused(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Auto-Battle: automatically open Quiz when a Hero hits 100% Rage
  useEffect(() => {
    if (!autoBattle || activeQuiz || paused || snapshot?.phase !== 'fighting') return;
    const readyUnit = snapshot.allies.find((a) => a.alive && a.rage >= 100 && a.stunTimer <= 0);
    if (readyUnit?.heroId) {
      const hero = HERO_ROSTER.find((h) => h.id === readyUnit.heroId);
      if (hero) {
        openUltimateQuiz(hero);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoBattle, snapshot, activeQuiz, paused]);

  // Record Victory once
  const recordedWinRef = useRef<string | null>(null);
  useEffect(() => {
    if (snapshot?.phase === 'victory') {
      const key = `${stageInfo.id}-${runKey}`;
      if (recordedWinRef.current !== key) {
        recordedWinRef.current = key;
        completeStage(stageInfo.id, snapshot.starsEarned, stageInfo.rewardGold, snapshot.quizCorrect);
      }
    }
  }, [snapshot?.phase, snapshot?.starsEarned, snapshot?.quizCorrect, stageInfo, runKey, completeStage]);

  // Real-time countdown for Active Quiz
  useEffect(() => {
    if (!activeQuiz || activeQuiz.resolvedFeedback) return;

    const timer = window.setInterval(() => {
      setActiveQuiz((prev) => {
        if (!prev || prev.resolvedFeedback) return prev;
        const elapsed = (performance.now() - prev.startedAt) / 1000;
        const left = Math.max(0, prev.timeLimit - elapsed);
        if (left <= 0) {
          addWrongAnswer({
            topic: prev.question.topic,
            prompt: prev.question.prompt,
            correctAnswer: prev.question.options[prev.question.correctIndex],
            hint: prev.question.hint,
          });
          window.setTimeout(() => {
            if (prev.mode === 'boss_shield') {
              engineRef.current?.resolveBossShieldQuestion(false);
            } else if (prev.hero) {
              engineRef.current?.resolveUltimate(prev.hero.id, 'fizzle');
            }
            setActiveQuiz(null);
          }, 1200);
          return {
            ...prev,
            timeLeft: 0,
            resolvedFeedback: {
              outcome: 'fizzle',
              message: `⏱️ Hết giờ! Đã lưu vào Sổ Tay Lỗi Sai. Gợi ý: ${prev.question.hint}`,
            },
          };
        }
        return { ...prev, timeLeft: left };
      });
    }, 50);

    return () => window.clearInterval(timer);
  }, [activeQuiz, addWrongAnswer]);

  const openUltimateQuiz = (hero: HeroDefinition) => {
    const engine = engineRef.current;
    if (!engine || !engine.canCastUltimate(hero.id)) return;
    const difficulty: 1 | 2 | 3 = stageInfo.chapterId === 3 ? 3 : stageInfo.chapterId === 2 ? 2 : 1;
    const question = generateMathQuestion(hero.topic, gradeTier, difficulty);
    const timeLimit = getQuizTimeLimit(gradeTier, difficulty);

    engine.setSlowMo(true);
    setActiveQuiz({
      mode: 'ultimate',
      hero,
      question,
      timeLimit,
      startedAt: performance.now(),
      timeLeft: timeLimit,
      resolvedFeedback: null,
    });
  };

  const openBossShieldQuiz = () => {
    const engine = engineRef.current;
    if (!engine || !snapshot?.bossShield?.active || activeQuiz) return;
    const question = generateMathQuestion(snapshot.bossShield.topic, gradeTier, 3);
    const timeLimit = getQuizTimeLimit(gradeTier, 3);

    engine.setSlowMo(true);
    setActiveQuiz({
      mode: 'boss_shield',
      question,
      timeLimit,
      startedAt: performance.now(),
      timeLeft: timeLimit,
      resolvedFeedback: null,
    });
  };

  const handleCardClick = (hero: HeroDefinition) => {
    const engine = engineRef.current;
    if (!engine || !snapshot) return;

    if (snapshot.phase === 'prep') {
      if (!swapHeroId) {
        setSwapHeroId(hero.id);
      } else if (swapHeroId === hero.id) {
        setSwapHeroId(null);
      } else {
        engine.swapAllyPositions(swapHeroId, hero.id);
        setSwapHeroId(null);
      }
      return;
    }

    if (snapshot.phase === 'fighting' && !activeQuiz) {
      openUltimateQuiz(hero);
    }
  };

  const handleAnswer = (optionIdx: number) => {
    if (!activeQuiz || activeQuiz.resolvedFeedback) return;
    const elapsedSec = (performance.now() - activeQuiz.startedAt) / 1000;
    const isCorrect = optionIdx === activeQuiz.question.correctIndex;

    recordTopicAnswer(activeQuiz.question.topic, isCorrect, isCorrect && elapsedSec < 3);
    if (!isCorrect) {
      audioManager.playQuizWrong();
      addWrongAnswer({
        topic: activeQuiz.question.topic,
        prompt: activeQuiz.question.prompt,
        correctAnswer: activeQuiz.question.options[activeQuiz.question.correctIndex],
        hint: activeQuiz.question.hint,
      });
    } else {
      audioManager.playQuizCorrect(elapsedSec < 3);
    }

    let outcome: UltimateOutcome = 'fizzle';
    let message = `💡 Chưa đúng (đã lưu Sổ Tay). Gợi ý: ${activeQuiz.question.hint}`;

    if (activeQuiz.mode === 'boss_shield') {
      outcome = isCorrect ? 'crit' : 'fizzle';
      message = isCorrect
        ? '💥 CHÍNH XÁC! Đã giáng 1 đòn phá Khiên Kiến Thức của Boss!'
        : `🛡️ Chưa phá được khiên! Gợi ý: ${activeQuiz.question.hint}`;
    } else if (isCorrect && elapsedSec < 3) {
      outcome = 'crit';
      message = `⚡ CHÍ MẠNG SIÊU TỐC (${elapsedSec.toFixed(1)}s) — Sát thương x2.5!`;
    } else if (isCorrect) {
      outcome = 'normal';
      message = `✅ CHÍNH XÁC (${elapsedSec.toFixed(1)}s) — Tung Tuyệt Kỹ chuẩn 100%!`;
    }

    setActiveQuiz((prev) => (prev ? { ...prev, resolvedFeedback: { outcome, message } } : null));

    window.setTimeout(
      () => {
        if (activeQuiz.mode === 'boss_shield') {
          engineRef.current?.resolveBossShieldQuestion(isCorrect);
        } else if (activeQuiz.hero) {
          engineRef.current?.resolveUltimate(activeQuiz.hero.id, outcome);
        }
        setActiveQuiz(null);
      },
      isCorrect ? 650 : 1450,
    );
  };

  const boss = snapshot?.bossUnit ?? null;

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9">
        <div className="battle-shell">
          {/* 1. Top HUD (~12%): Stage, Timer, Total DMG, Boss HP, Controls */}
          <header className="battle-top-hud">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="button" className="icon-btn" onClick={() => setScreen('campaign')}>
                <ArrowLeft size={15} /> Bản đồ
              </button>
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 15.5,
                    fontWeight: 800,
                    color: '#fde047',
                  }}
                >
                  Ải {stageInfo.id}: {stageInfo.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#cbd5e1', display: 'flex', gap: 10 }}>
                  <span>
                    Đợt {snapshot?.waveIndex ?? 1}/{snapshot?.totalWaves ?? stageInfo.waves}
                  </span>
                  <span>⏱️ {formatClock(snapshot?.timeRemaining ?? 90)}</span>
                  <span style={{ color: '#fb923c', fontWeight: 700 }}>
                    ⚔️ DMG: {(snapshot?.totalDamageDealt ?? 0).toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Boss HP Bar or Active Combo Buff Indicator */}
            {boss ? (
              <div style={{ flex: 1, maxWidth: 300, margin: '0 6px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    fontWeight: 800,
                    color: '#fca5a5',
                    marginBottom: 3,
                  }}
                >
                  <span>
                    <Crown size={12} style={{ display: 'inline', verticalAlign: 'text-top' }} />{' '}
                    {boss.name}
                  </span>
                  <span>
                    {boss.hp}/{boss.maxHp}
                  </span>
                </div>
                <div className="bar-track" style={{ height: 9, border: '1px solid #ef4444' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`,
                      background: snapshot?.bossShield?.active
                        ? 'linear-gradient(90deg, #c026d3, #e879f9)'
                        : 'linear-gradient(90deg, #dc2626, #f87171)',
                      transition: 'width 0.1s linear',
                    }}
                  />
                </div>
              </div>
            ) : (snapshot?.comboBuffTimer ?? 0) > 0 ? (
              <span className="combo-hud-pill">
                <Flame size={14} /> COMBO x2 (+20% DMG • {snapshot?.comboBuffTimer.toFixed(1)}s)
              </span>
            ) : null}

            {/* Battle Control Cluster: x1/x2/x3, Auto, Skip, Pause, Sound */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="icon-btn"
                title="Đổi tốc độ x1 / x2 / x3"
                onClick={cycleBattleSpeed}
              >
                <FastForward size={14} /> x{battleSpeed}
              </button>
              <button
                type="button"
                className={`icon-btn ${autoBattle ? 'primary' : ''}`}
                title="Tự động kích hoạt Tuyệt kỹ khi đầy Nộ"
                onClick={toggleAutoBattle}
              >
                <Bot size={14} /> Auto
              </button>
              {canSkipStage && snapshot?.phase !== 'victory' && (
                <button
                  type="button"
                  className="icon-btn primary"
                  title="Bỏ qua ải phụ đã đạt 3 Sao"
                  onClick={() => engineRef.current?.skipBattleInstantWin()}
                >
                  <SkipForward size={14} /> Skip
                </button>
              )}
              <button type="button" className="icon-btn" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
              <button type="button" className="icon-btn" onClick={toggleSound}>
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
            </div>
          </header>

          {/* 2. Battle Arena 2D Canvas 60Hz (~63%) */}
          <section className="battle-arena-zone">
            <canvas ref={canvasRef} className="battle-canvas" />

            <div className="telemetry-badge">
              60Hz • {snapshot?.fps ?? 60} FPS • x{snapshot?.timeScale ?? 1}
            </div>

            {/* Banner */}
            {snapshot?.bannerText && snapshot.phase !== 'victory' && snapshot.phase !== 'defeat' && (
              <div className="arena-center-banner">{snapshot.bannerText}</div>
            )}

            {/* Boss Knowledge Shield Break CTA */}
            {snapshot?.bossShield?.active && !activeQuiz && snapshot.phase === 'fighting' && (
              <button
                type="button"
                className="boss-shield-break-btn"
                onClick={openBossShieldQuiz}
              >
                <ShieldAlert size={18} />
                <span>
                  PHÁ KHIÊN KIẾN THỨC BOSS (Còn {snapshot.bossShield.hitsRemaining}/
                  {snapshot.bossShield.totalHitsRequired} câu) — BẤM GIẢI NGAY!
                </span>
              </button>
            )}

            {/* Prep Phase Floating Action Bar */}
            {snapshot?.phase === 'prep' && (
              <div className="prep-action-bar">
                <span style={{ fontSize: 12.5, color: '#fef3c7' }}>
                  {swapHeroId
                    ? '👆 Chọn thẻ tướng thứ 2 ở hàng dưới để đổi vị trí!'
                    : '💡 Bấm 2 thẻ tướng ở dưới để đổi Hàng trước / Hàng sau'}
                </span>
                <button
                  type="button"
                  className="icon-btn primary"
                  onClick={() => engineRef.current?.beginCombat()}
                >
                  <Swords size={16} /> Bắt Đầu Trận Đấu!
                </button>
              </div>
            )}

            {/* Slow-Motion Math Quiz Overlay (with SVG support for Geometry) */}
            {activeQuiz && (
              <div className="quiz-overlay">
                <div className="quiz-modal">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontWeight: 800, color: '#b45309', fontSize: 13 }}>
                      <Zap size={14} style={{ display: 'inline', verticalAlign: 'text-bottom' }} />{' '}
                      {activeQuiz.mode === 'boss_shield'
                        ? '🛡️ PHÁ KHIÊN KIẾN THỨC CỦA BOSS!'
                        : `${activeQuiz.hero?.name}: ${activeQuiz.hero?.ultimateName}`}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        background: activeQuiz.timeLeft > 3 ? '#dcfce7' : '#fee2e2',
                        color: activeQuiz.timeLeft > 3 ? '#166534' : '#991b1b',
                        padding: '2px 9px',
                        borderRadius: 999,
                      }}
                    >
                      ⏱️ {activeQuiz.timeLeft.toFixed(1)}s{' '}
                      {activeQuiz.mode === 'ultimate' &&
                      activeQuiz.timeLeft > activeQuiz.timeLimit - 3
                        ? '• CHÍ MẠNG!'
                        : ''}
                    </span>
                  </div>

                  <div className="bar-track" style={{ height: 6, marginBottom: 8 }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${(activeQuiz.timeLeft / activeQuiz.timeLimit) * 100}%`,
                        background:
                          activeQuiz.timeLeft > activeQuiz.timeLimit - 3
                            ? '#f59e0b'
                            : activeQuiz.timeLeft > 2
                              ? '#22c55e'
                              : '#ef4444',
                        transition: 'width 0.05s linear',
                      }}
                    />
                  </div>

                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 20,
                      fontWeight: 800,
                      textAlign: 'center',
                      padding: '4px 0 6px',
                    }}
                  >
                    {activeQuiz.question.prompt}
                  </div>

                  {activeQuiz.question.visualSvg && (
                    <div
                      style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}
                      dangerouslySetInnerHTML={{ __html: activeQuiz.question.visualSvg }}
                    />
                  )}

                  {activeQuiz.resolvedFeedback ? (
                    <div
                      style={{
                        padding: 11,
                        borderRadius: 10,
                        background:
                          activeQuiz.resolvedFeedback.outcome === 'fizzle' ? '#fef2f2' : '#ecfdf5',
                        border: `1.5px solid ${
                          activeQuiz.resolvedFeedback.outcome === 'fizzle' ? '#ef4444' : '#10b981'
                        }`,
                        color:
                          activeQuiz.resolvedFeedback.outcome === 'fizzle' ? '#991b1b' : '#065f46',
                        fontWeight: 700,
                        fontSize: 13.5,
                        textAlign: 'center',
                      }}
                    >
                      {activeQuiz.resolvedFeedback.message}
                    </div>
                  ) : (
                    <div className="quiz-options-grid">
                      {activeQuiz.question.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="quiz-opt-btn"
                          onClick={() => handleAnswer(idx)}
                        >
                          {String.fromCharCode(65 + idx)}. {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Victory / Defeat Modal */}
            {(snapshot?.phase === 'victory' || snapshot?.phase === 'defeat') && (
              <div className="quiz-overlay">
                <div className="quiz-modal" style={{ textAlign: 'center', maxWidth: 460 }}>
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 28,
                      color: snapshot.phase === 'victory' ? '#047857' : '#b91c1c',
                    }}
                  >
                    {snapshot.phase === 'victory' ? '🏆 CHIẾN THẮNG!' : '💀 THẤT BẠI!'}
                  </h2>

                  {snapshot.phase === 'victory' && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, margin: '8px 0' }}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          size={30}
                          color={n <= snapshot.starsEarned ? '#f59e0b' : '#cbd5e1'}
                          fill={n <= snapshot.starsEarned ? '#facc15' : 'none'}
                        />
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 6,
                      margin: '12px 0 16px',
                      background: '#fef3c7',
                      padding: 10,
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <div style={{ color: '#78350f' }}>Tổng DMG</div>
                      <strong>{snapshot.totalDamageDealt.toLocaleString('vi-VN')}</strong>
                    </div>
                    <div>
                      <div style={{ color: '#78350f' }}>Giải Toán</div>
                      <strong>
                        {snapshot.quizCorrect}/{snapshot.quizAttempts}
                      </strong>
                    </div>
                    <div>
                      <div style={{ color: '#78350f' }}>Chí Mạng</div>
                      <strong>{snapshot.quizCrits}</strong>
                    </div>
                    <div>
                      <div style={{ color: '#78350f' }}>Thưởng</div>
                      <strong>
                        +{snapshot.phase === 'victory' ? stageInfo.rewardGold : 30} Vàng
                      </strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setRunKey((k) => k + 1)}
                    >
                      <RotateCcw size={15} /> Chơi lại
                    </button>
                    {snapshot.phase === 'victory' && nextStage && (
                      <button
                        type="button"
                        className="icon-btn primary"
                        onClick={() => enterStage(nextStage.id)}
                      >
                        Ải tiếp ({nextStage.id}) →
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setScreen('campaign')}
                    >
                      Bản đồ
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 3. Bottom Bar Portrait Cards (~19%) with Real Chibi Ninja Portraits */}
          <footer className="battle-bottom-bar">
            {activeSquadHeroes.map((hero) => {
              const unit = snapshot?.allies.find((a) => a.heroId === hero.id);
              const hpPct = unit ? Math.max(0, (unit.hp / unit.maxHp) * 100) : 100;
              const ragePct = unit ? unit.rage : 0;
              const isAlive = unit ? unit.alive : true;
              const isReady =
                snapshot?.phase === 'fighting' &&
                isAlive &&
                ragePct >= 100 &&
                (unit?.stunTimer ?? 0) <= 0;
              const isSelectedSwap = swapHeroId === hero.id;

              return (
                <button
                  key={hero.id}
                  type="button"
                  disabled={!isAlive}
                  className={`battle-hero-card ${isReady ? 'ready' : ''}`}
                  style={{
                    opacity: isAlive ? 1 : 0.42,
                    borderColor: isSelectedSwap ? '#38bdf8' : undefined,
                  }}
                  onClick={() => handleCardClick(hero)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 10,
                        background: hero.bgGradient,
                        border: '2px solid rgba(255,255,255,0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        overflow: 'hidden',
                      }}
                    >
                      <ChibiSprite sprite={hero.sprite} size={46} alt={hero.name} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 4,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 800,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {hero.name.split('(')[0].trim()}
                        </span>
                        {isReady ? (
                          <span className="ult-ready-tag">NỘ!</span>
                        ) : unit && unit.shield > 0 ? (
                          <Shield size={13} color="#38bdf8" />
                        ) : (
                          <span style={{ fontSize: 11, fontWeight: 800, color: hero.accentColor }}>
                            {hero.topicSymbol}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 5 }}>
                        <div className="bar-track">
                          <div className="bar-fill-hp" style={{ width: `${hpPct}%` }} />
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill-rage"
                            style={{
                              width: `${ragePct}%`,
                              background:
                                ragePct >= 100
                                  ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                                  : 'linear-gradient(90deg, #0284c7, #38bdf8)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 10,
                      color: isReady ? '#fde047' : '#94a3b8',
                      fontWeight: isReady ? 800 : 600,
                      marginTop: 4,
                    }}
                  >
                    <span>
                      {!isAlive
                        ? 'Đã gục'
                        : snapshot?.phase === 'prep'
                          ? unit?.row === 'front'
                            ? 'Hàng trước'
                            : 'Hàng sau'
                          : isReady
                            ? '⚡ BẤM TUNG CHIÊU!'
                            : `Chakra ${ragePct}%`}
                    </span>
                    {unit && isAlive && (
                      <span>
                        {unit.hp}/{unit.maxHp}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </footer>
        </div>
      </div>
    </div>
  );
};
