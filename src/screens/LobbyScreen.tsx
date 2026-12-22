import React, { useState } from 'react';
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
import { calcTeamPower, getHeroById } from '../data/heroes';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

export const LobbyScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const setScreen = useGameStore((s) => s.setScreen);
  const heroLevels = useGameStore((s) => s.heroLevels);
  const activeSquadIds = useGameStore((s) => s.activeSquadIds);
  const totalQuestionsSolved = useGameStore((s) => s.totalQuestionsSolved);
  const dailyCheckinClaimed = useGameStore((s) => s.dailyCheckinClaimed);
  const claimDailyCheckin = useGameStore((s) => s.claimDailyCheckin);

  const [toast, setToast] = useState<string | null>(null);

  const teamPower = calcTeamPower(heroLevels, activeSquadIds);
  const activeSquadHeroes = activeSquadIds.map((id) => getHeroById(id));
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

  return (
    <div className="stage-viewport">
      <div className="stage-frame-16x9 cream-theme">
        <AcademyNavBar />

        <main className="village-lobby">
          <div className="adventure-map-bg" />
          <div className="village-overlay-gradient" />

          {/* Top-Left Account Info Card (Avatar + Level + Combat Power + Academic Rank) */}
          <div className="lobby-account-card">
            <div className="account-avatar-ring">
              <ChibiSprite sprite="naruto" size={56} alt="Avatar" />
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
              onClick={handleCheckin}
            >
              <img
                src="/assets/icons/icon-ramen.png"
                alt="Quán Mì Thể Lực"
                className="hotspot-custom-icon"
                draggable={false}
              />
              <div className="hotspot-label">🍜 Quán Mì Thể Lực</div>
            </button>

            <button
              type="button"
              className="village-hotspot main-tower"
              style={{ left: '50%', top: '32%' }}
              onClick={() => setScreen('campaign')}
            >
              <img
                src="/assets/icons/icon-tower.png"
                alt="Tháp Học Viện"
                className="hotspot-custom-icon main"
                draggable={false}
              />
              <div className="hotspot-label highlight">🏯 Tháp Học Viện (Chiến Dịch 15 Ải)</div>
            </button>

            <button
              type="button"
              className="village-hotspot"
              style={{ left: '76%', top: '46%' }}
              onClick={() => setScreen('notebook')}
            >
              <img
                src="/assets/icons/icon-library.png"
                alt="Thư Viện Sổ Tay"
                className="hotspot-custom-icon"
                draggable={false}
              />
              <div className="hotspot-label">📚 Thư Viện Sổ Tay</div>
            </button>

            {/* Center Squad Showcase Standing in the Village Square */}
            <div className="village-squad-lineup">
              {activeSquadHeroes.map((hero) => (
                <div
                  key={hero.id}
                  className="village-chibi-stand"
                  onClick={() => setScreen('squad')}
                  title={`${hero.name} — Bấm để nâng cấp`}
                >
                  <ChibiSprite sprite={hero.sprite} size={86} alt={hero.name} />
                  <span className="chibi-stand-tag">
                    {hero.topicSymbol} Lv.{heroLevels[hero.id] ?? 1}
                  </span>
                </div>
              ))}
            </div>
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
