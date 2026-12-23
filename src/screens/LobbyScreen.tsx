import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Gift,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import { AcademyNavBar } from '../components/AcademyNavBar';
import { ChibiSprite } from '../components/ChibiSprite';
import { RoamingNinjaSprite } from '../components/RoamingNinjaSprite';
import { SafeImage } from '../components/SafeImage';
import { calcTeamPower, getHeroById } from '../data/heroes';
import { audioManager } from '../engine/AudioManager';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

interface MoveMarker {
  id: number;
  xPct: number;
  yPct: number;
}

type BuildingAction = 'ramen' | 'campaign' | 'notebook' | null;

const BUILDING_COORDS: Record<Exclude<BuildingAction, null>, { x: number; y: number }> = {
  ramen: { x: 22, y: 50 },
  campaign: { x: 50, y: 40 },
  notebook: { x: 76, y: 52 },
};

export const LobbyScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const setScreen = useGameStore((s) => s.setScreen);
  const heroLevels = useGameStore((s) => s.heroLevels);
  const activeSquadIds = useGameStore((s) => s.activeSquadIds);
  const totalQuestionsSolved = useGameStore((s) => s.totalQuestionsSolved);
  const dailyCheckinClaimed = useGameStore((s) => s.dailyCheckinClaimed);
  const claimDailyCheckin = useGameStore((s) => s.claimDailyCheckin);

  const [toast, setToast] = useState<string | null>(null);
  const [selectedWalkerId, setSelectedWalkerId] = useState<string>(
    () => activeSquadIds[0] ?? 'hero-arithmetic',
  );

  // Roaming Ninja position (% of village container)
  const [walkerPos, setWalkerPos] = useState({ x: 48, y: 72 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [marker, setMarker] = useState<MoveMarker | null>(null);

  const lobbyRef = useRef<HTMLElement | null>(null);
  const posRef = useRef({ x: 48, y: 72 });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const pendingActionRef = useRef<BuildingAction>(null);
  const markerIdRef = useRef(0);

  const teamPower = calcTeamPower(heroLevels, activeSquadIds);
  const activeSquadHeroes = activeSquadIds.map((id) => getHeroById(id));
  const walkerHero = getHeroById(
    activeSquadIds.includes(selectedWalkerId) ? selectedWalkerId : (activeSquadIds[0] ?? 'hero-arithmetic'),
  );

  const academicRank =
    totalQuestionsSolved >= 60
      ? 'Hokage Tri Thức'
      : totalQuestionsSolved >= 30
        ? 'Jōnin Toán Học'
        : totalQuestionsSolved >= 12
          ? 'Chūnin Tinh Anh'
          : 'Genin Học Viện';
  const rankProgressPct = Math.min(100, ((totalQuestionsSolved % 15) / 15) * 100);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleCheckin = () => {
    if (claimDailyCheckin()) {
      showToast('🍜 Quán Mì Năng Lượng: Đã nhận +250 Vàng, +30 Ngọc & +30 Thể Lực!');
    } else {
      showToast('✅ Bạn đã điểm danh nhận thưởng hôm nay rồi!');
    }
  };

  const executeBuildingAction = (action: BuildingAction) => {
    if (action === 'ramen') {
      handleCheckin();
    } else if (action === 'campaign') {
      setScreen('campaign');
    } else if (action === 'notebook') {
      setScreen('notebook');
    }
  };

  // Smooth 60 FPS movement loop for the roaming Ninja
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const target = targetRef.current;
      if (target) {
        const dx = target.x - posRef.current.x;
        const dy = target.y - posRef.current.y;
        const dist = Math.hypot(dx, dy);
        const speedPctPerSec = 32; // brisk ninja sprint across the village

        if (dist <= 1.2) {
          posRef.current = { x: target.x, y: target.y };
          targetRef.current = null;
          setWalkerPos({ ...posRef.current });
          setIsRunning(false);
          const action = pendingActionRef.current;
          pendingActionRef.current = null;
          if (action) {
            executeBuildingAction(action);
          }
        } else {
          const step = Math.min(dist, speedPctPerSec * dt);
          posRef.current = {
            x: posRef.current.x + (dx / dist) * step,
            y: posRef.current.y + (dy / dist) * step,
          };
          setWalkerPos({ ...posRef.current });
          setFacingLeft(dx < -0.2);
          setIsRunning(true);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const commandMoveTo = (xPct: number, yPct: number, action: BuildingAction = null) => {
    const clampedX = Math.max(8, Math.min(92, xPct));
    const clampedY = Math.max(28, Math.min(82, yPct));
    targetRef.current = { x: clampedX, y: clampedY };
    pendingActionRef.current = action;
    setFacingLeft(clampedX < posRef.current.x);
    setIsRunning(true);

    markerIdRef.current += 1;
    const newId = markerIdRef.current;
    setMarker({ id: newId, xPct: clampedX, yPct: clampedY });
    audioManager.playClick();

    window.setTimeout(() => {
      setMarker((curr) => (curr && curr.id === newId ? null : curr));
    }, 900);
  };

  const handleGroundMove = (clientX: number, clientY: number) => {
    const el = lobbyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((clientY - rect.top) / rect.height) * 100;
    commandMoveTo(xPct, yPct, null);
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    handleGroundMove(e.clientX, e.clientY);
  };

  const handleGroundClick = (e: React.MouseEvent<HTMLElement>) => {
    // Only move on left-click/tap if clicking directly on the village background (not on UI buttons)
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('button, .lobby-account-card, .village-squad-lineup, .lobby-bottom-dock, .lobby-right-events')) {
      return;
    }
    handleGroundMove(e.clientX, e.clientY);
  };

  const handleBuildingClick = (action: Exclude<BuildingAction, null>) => {
    // If already running toward this exact building, open immediately
    if (pendingActionRef.current === action) {
      pendingActionRef.current = null;
      targetRef.current = null;
      setIsRunning(false);
      executeBuildingAction(action);
      return;
    }
    const dest = BUILDING_COORDS[action];
    const dist = Math.hypot(dest.x - posRef.current.x, dest.y - posRef.current.y);
    if (dist < 10) {
      executeBuildingAction(action);
    } else {
      commandMoveTo(dest.x, dest.y, action);
    }
  };

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main
          ref={lobbyRef}
          className="village-lobby"
          onContextMenu={handleContextMenu}
          onClick={handleGroundClick}
        >
          <div className="adventure-map-bg" />
          <div className="village-overlay-gradient" />

          {/* Right-Click / Tap Move Waypoint Marker */}
          {marker && (
            <div
              key={marker.id}
              className="village-move-marker"
              style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
              aria-hidden="true"
            >
              <span className="move-marker-ring" />
              <span className="move-marker-ring delay" />
              <span className="move-marker-core" />
            </div>
          )}

          {/* Controllable Roaming Chibi Ninja (60 FPS Action Sprite + Afterimage Trail) */}
          <div
            className="village-roaming-ninja"
            style={{
              left: `${walkerPos.x}%`,
              top: `${walkerPos.y}%`,
            }}
          >
            <div className="roaming-name-pill">
              {walkerHero.name.split(' ')[0]} • Lv.{heroLevels[walkerHero.id] ?? 1}
            </div>
            <RoamingNinjaSprite
              sprite={walkerHero.sprite}
              accentColor={walkerHero.accentColor}
              isRunning={isRunning}
              facingLeft={facingLeft}
              size={88}
            />
          </div>

          {/* Top-Left Account Info Card (Avatar + Level + Combat Power + Academic Rank) */}
          <div className="lobby-account-card">
            <div className="account-avatar-ring">
              <ChibiSprite sprite={walkerHero.sprite} size={56} alt="Avatar" />
            </div>
            <div className="account-meta">
              <div className="account-name-row">
                <strong>{user?.displayName ?? 'Học Viên'}</strong>
                <span className="account-lv-badge">Lv.{user?.level ?? 1}</span>
              </div>
              <div className="account-power">
                <Swords size={13} color="#ea580c" /> Lực chiến:{' '}
                <strong>{teamPower.toLocaleString('vi-VN')}</strong>
              </div>
              <div className="account-rank-row">
                <span className="rank-label">
                  <Award size={12} color="#b45309" /> {academicRank}
                </span>
                <div className="rank-bar">
                  <div className="rank-bar-fill" style={{ width: `${Math.max(15, rankProgressPct)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right-Side Event & Feature Icons */}
          <div className="lobby-right-events">
            <button type="button" className="event-icon-btn" onClick={handleCheckin}>
              <CalendarCheck size={20} color={dailyCheckinClaimed ? '#64748b' : '#ea580c'} />
              <span>{dailyCheckinClaimed ? 'Đã nhận' : 'Điểm Danh'}</span>
            </button>
            <button
              type="button"
              className="event-icon-btn"
              onClick={() => setScreen('arena')}
            >
              <Gift size={20} color="#dc2626" />
              <span>Nhiệm Vụ</span>
            </button>
            <button
              type="button"
              className="event-icon-btn"
              onClick={() => setScreen('arena')}
            >
              <Trophy size={20} color="#ca8a04" />
              <span>Xếp Hạng</span>
            </button>
          </div>

          {/* Center Interactive Village Buildings */}
          <div className="village-buildings-layer">
            <button
              type="button"
              className="village-hotspot"
              style={{ left: '22%', top: '44%' }}
              onClick={() => handleBuildingClick('ramen')}
            >
              <SafeImage
                src="/assets/icons/icon-ramen.png"
                alt=""
                className="hotspot-custom-icon"
                draggable={false}
              />
              <div className="hotspot-label">🍜 Quán Mì Thể Lực</div>
            </button>

            <button
              type="button"
              className="village-hotspot main-tower"
              style={{ left: '50%', top: '32%' }}
              onClick={() => handleBuildingClick('campaign')}
            >
              <SafeImage
                src="/assets/icons/icon-tower.png"
                alt=""
                className="hotspot-custom-icon main"
                draggable={false}
              />
              <div className="hotspot-label highlight">🏯 Tháp Học Viện (Chiến Dịch 15 Ải)</div>
            </button>

            <button
              type="button"
              className="village-hotspot"
              style={{ left: '76%', top: '46%' }}
              onClick={() => handleBuildingClick('notebook')}
            >
              <SafeImage
                src="/assets/icons/icon-library.png"
                alt=""
                className="hotspot-custom-icon"
                draggable={false}
              />
              <div className="hotspot-label">📚 Thư Viện Sổ Tay</div>
            </button>

            {/* Bottom-Left Squad Selector (Click to control that Ninja in the Village!) */}
            <div className="village-squad-lineup">
              {activeSquadHeroes.map((hero) => {
                const isSelected = hero.id === walkerHero.id;
                return (
                  <div
                    key={hero.id}
                    className={`village-chibi-stand ${isSelected ? 'selected-walker' : ''}`}
                    onClick={() => {
                      setSelectedWalkerId(hero.id);
                      audioManager.playClick();
                    }}
                    title={`Chọn ${hero.name} chạy dạo Làng Lá`}
                  >
                    {isSelected && <span className="walker-active-dot">Đang chọn</span>}
                    <ChibiSprite sprite={hero.sprite} size={82} alt={hero.name} />
                    <span className="chibi-stand-tag">
                      {hero.topicSymbol} Lv.{heroLevels[hero.id] ?? 1}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subtle Roam Control Hint */}
          <div className="village-roam-hint">
            🖱️ Chuột phải (hoặc chạm đất) để chạy • Chọn tướng góc trái
          </div>

          {/* Bottom-Right Core Feature Navigation Dock */}
          <div className="lobby-bottom-dock">
            <button type="button" className="dock-btn" onClick={() => setScreen('squad')}>
              <Users size={18} />
              <span>Nhẫn Giả</span>
            </button>
            <button type="button" className="dock-btn" onClick={() => setScreen('formation')}>
              <Shield size={18} />
              <span>Đội Hình</span>
            </button>
            <button
              type="button"
              className="dock-btn"
              onClick={() => setScreen('gacha')}
            >
              <Sparkles size={18} />
              <span>Mở Thẻ</span>
            </button>
            <button type="button" className="dock-btn" onClick={() => setScreen('notebook')}>
              <BookOpen size={18} />
              <span>Sổ Tay</span>
            </button>
            <button
              type="button"
              className="dock-btn primary"
              onClick={() => setScreen('campaign')}
            >
              <Swords size={18} />
              <span>Ra Trận!</span>
            </button>
          </div>

          {toast && <div className="lobby-toast">{toast}</div>}
        </main>
      </div>
    </div>
  );
};
