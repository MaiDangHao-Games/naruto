import React from 'react';
import { ChevronLeft, ChevronRight, Compass, Flame, MapPin, Star } from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { ChibiSprite } from '../components/ChibiSprite';
import { SafeImage } from '../components/SafeImage';
import { CAMPAIGN_CHAPTERS } from '../data/campaign';
import type { SpriteKey } from '../engine/SpriteBank';
import { useGameStore } from '../store/gameStore';

const NODE_COORDS: Array<{ x: number; y: number }> = [
  { x: 14, y: 66 },
  { x: 32, y: 42 },
  { x: 50, y: 68 },
  { x: 68, y: 40 },
  { x: 86, y: 58 },
];

const CHAPTER_BOSS_SPRITE: Record<number, SpriteKey> = {
  1: 'itachi',
  2: 'pain',
  3: 'madara',
};

const VILLAGE_MAP_BG: Record<number, string> = {
  1: '/assets/map-bg.jpg',
  2: '/assets/map-suna.jpg',
  3: '/assets/map-ame.jpg',
};

const VILLAGE_PILLS = [
  { id: 1, label: '🍃 Làng Lá (Konoha)' },
  { id: 2, label: '🏜️ Làng Cát (Suna)' },
  { id: 3, label: '🌧️ Làng Mưa (Amegakure)' },
];

const WEATHER_SLOTS = Array.from({ length: 16 }, (_, i) => i);

export const CampaignScreen: React.FC = () => {
  const selectedChapterId = useGameStore((s) => s.selectedChapterId);
  const selectedGrade = useGameStore((s) => s.selectedGrade);
  const unlockedStageIds = useGameStore((s) => s.unlockedStageIds);
  const stageStars = useGameStore((s) => s.stageStars);
  const selectChapter = useGameStore((s) => s.selectChapter);
  const setScreen = useGameStore((s) => s.setScreen);
  const enterStage = useGameStore((s) => s.enterStage);

  const chapter =
    CAMPAIGN_CHAPTERS.find((c) => c.id === selectedChapterId) ?? CAMPAIGN_CHAPTERS[0];

  const totalStars = Object.values(stageStars).reduce((a, b) => a + b, 0);
  const clearedCount = Object.keys(stageStars).length;

  const activeStageIndex = (() => {
    let lastUnlocked = 0;
    chapter.stages.forEach((st, idx) => {
      if (unlockedStageIds.includes(st.id)) lastUnlocked = idx;
    });
    return lastUnlocked;
  })();

  const handlePrevChapter = () => selectChapter(chapter.id === 1 ? 3 : chapter.id - 1);
  const handleNextChapter = () => selectChapter(chapter.id === 3 ? 1 : chapter.id + 1);

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main
          className="adventure-map-stage"
          style={{
            background:
              chapter.id === 1
                ? 'linear-gradient(180deg, #7dd3fc 0%, #86efac 55%, #15803d 100%)'
                : chapter.id === 2
                  ? 'linear-gradient(180deg, #fde68a 0%, #f59e0b 55%, #b45309 100%)'
                  : 'linear-gradient(180deg, #312e81 0%, #1e293b 55%, #0f172a 100%)',
          }}
        >
          {/* Dynamic Village World Map Backgrounds (Preloaded + Auto-Retry + GPU opacity crossfade) */}
          {([1, 2, 3] as const).map((villageId) => (
            <SafeImage
              key={`village-bg-${villageId}`}
              src={VILLAGE_MAP_BG[villageId]}
              alt=""
              className={`adventure-map-bg-img ${chapter.id === villageId ? 'active' : ''}`}
              draggable={false}
            />
          ))}
          <div
            className="adventure-map-tint"
            style={{
              background:
                chapter.id === 1
                  ? 'linear-gradient(180deg, rgba(16,185,129,0.06) 0%, rgba(16,185,129,0.1) 100%)'
                  : chapter.id === 2
                    ? 'linear-gradient(180deg, rgba(245,158,11,0.08) 0%, rgba(180,83,9,0.14) 100%)'
                    : 'linear-gradient(180deg, rgba(30,27,75,0.22) 0%, rgba(15,23,42,0.3) 100%)',
            }}
          />

          {/* Live Village Weather Overlay */}
          <div className={`map-weather-layer village-${chapter.id}`} aria-hidden="true">
            {chapter.id === 1 &&
              WEATHER_SLOTS.map((i) => (
                <span
                  key={`leaf-${i}`}
                  className={i % 2 === 0 ? 'map-leaf' : 'map-sakura'}
                  style={{
                    left: `${(i * 7 + 5) % 98}%`,
                    animationDelay: `${(i * 0.7) % 6}s`,
                    animationDuration: `${7 + (i % 4)}s`,
                  }}
                />
              ))}

            {chapter.id === 2 &&
              WEATHER_SLOTS.map((i) => (
                <span
                  key={`sand-${i}`}
                  className="map-sand-gust"
                  style={{
                    top: `${(i * 6 + 10) % 88}%`,
                    animationDelay: `${(i * 0.45) % 4}s`,
                    animationDuration: `${3.2 + (i % 3)}s`,
                  }}
                />
              ))}

            {chapter.id === 3 && (
              <>
                <div className="map-lightning-flash" />
                {WEATHER_SLOTS.map((i) => (
                  <span
                    key={`rain-${i}`}
                    className="map-rain-streak"
                    style={{
                      left: `${(i * 6.4 + 2) % 98}%`,
                      animationDelay: `${(i * 0.14) % 1.2}s`,
                      animationDuration: `${0.75 + (i % 3) * 0.15}s`,
                    }}
                  />
                ))}
              </>
            )}
          </div>

          {/* Top-Left Floating Village & Grade Card */}
          <div className="map-floating-card left">
            <span className="map-grade-tag">Lớp {selectedGrade}</span>
            <div>
              <div className="map-chapter-title">{chapter.name}</div>
              <div className="map-chapter-sub">{chapter.subtitle}</div>
            </div>
            <button type="button" className="map-switch-btn" onClick={() => setScreen('grades')}>
              <Compass size={13} /> Đổi lớp
            </button>
          </div>

          {/* Top-Right Floating Progress Pills */}
          <div className="map-floating-right">
            <span className="map-progress-pill">
              <MapPin size={14} color="#c2410c" /> Đã vượt: <strong>{clearedCount}/15</strong>
            </span>
            <span className="map-progress-pill star">
              <Star size={14} color="#78350f" fill="#78350f" /> <strong>{totalStars}/45</strong>
            </span>
          </div>

          {/* Left / Right Village Switcher Arrows */}
          <button
            type="button"
            className="map-arrow-btn left"
            onClick={handlePrevChapter}
            aria-label="Làng trước"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            className="map-arrow-btn right"
            onClick={handleNextChapter}
            aria-label="Làng tiếp theo"
          >
            <ChevronRight size={24} />
          </button>

          {/* Winding Dashed Trail SVG */}
          <svg
            className="map-trail-svg"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 140 330 Q 230 245 320 210 T 500 340 T 680 200 T 860 290"
              fill="none"
              stroke={chapter.id === 2 ? 'rgba(254, 243, 199, 0.92)' : 'rgba(255, 249, 238, 0.9)'}
              strokeWidth="8"
              strokeDasharray="16 14"
              strokeLinecap="round"
            />
          </svg>

          {/* 5 Interactive Stage Islands/Nodes */}
          {chapter.stages.map((stage, idx) => {
            const pos = NODE_COORDS[idx];
            const isUnlocked = unlockedStageIds.includes(stage.id);
            const stars = stageStars[stage.id] ?? 0;
            const isActiveFrontier = idx === activeStageIndex && isUnlocked;

            return (
              <div
                key={stage.id}
                className="map-node-anchor"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                {isActiveFrontier && (
                  <div className="exploring-pill">
                    <Flame size={12} fill="#ea580c" color="#ea580c" /> Đang khám phá
                  </div>
                )}

                <div className="node-stars-pill">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      size={13}
                      color={n <= stars ? '#f59e0b' : '#cbd5e1'}
                      fill={n <= stars ? '#facc15' : '#ffffff'}
                    />
                  ))}
                </div>

                {isActiveFrontier && (
                  <div className="map-explorer-chibi">
                    <ChibiSprite sprite="naruto" size={76} alt="Naruto" />
                  </div>
                )}

                <button
                  type="button"
                  disabled={!isUnlocked}
                  className={`map-stage-disc-art ${stage.isBoss ? 'boss' : ''} ${
                    isActiveFrontier ? 'frontier' : ''
                  } ${isUnlocked ? 'unlocked' : 'locked'}`}
                  onClick={() => enterStage(stage.id)}
                >
                  <SafeImage
                    src={
                      !isUnlocked
                        ? '/assets/icons/node-locked.png'
                        : stage.isBoss
                          ? '/assets/icons/node-boss.png'
                          : isActiveFrontier
                            ? '/assets/icons/node-active.png'
                            : '/assets/icons/node-normal.png'
                    }
                    alt=""
                    className="stage-node-art-img"
                    draggable={false}
                  />
                  {isUnlocked && stage.isBoss && (
                    <div className="boss-art-chibi-overlay">
                      <ChibiSprite
                        sprite={CHAPTER_BOSS_SPRITE[chapter.id] ?? 'itachi'}
                        size={52}
                        alt={stage.bossName ?? 'Boss'}
                      />
                    </div>
                  )}
                  {isUnlocked && !stage.isBoss && (
                    <span className="stage-art-num-plaque">{stage.id}</span>
                  )}
                </button>

                <div className="map-stage-label">
                  <div className="stage-label-id">
                    {stage.isBoss ? '👑 BOSS' : `⚔️ ẢI ${stage.id}`}
                  </div>
                  <div className="stage-label-name">{stage.name}</div>
                </div>
              </div>
            );
          })}

          {/* Bottom-Center 3-Village Quick Switcher */}
          <div className="map-village-dock">
            {VILLAGE_PILLS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`village-dock-pill ${chapter.id === v.id ? 'active' : ''}`}
                onClick={() => selectChapter(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};
