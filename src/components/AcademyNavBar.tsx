import React, { useEffect, useState } from 'react';
import { BookOpen, Coins, Compass, Gem, GraduationCap, Home, LogOut, Map, Maximize2, Minimize2, Sparkles, Star, Trophy, Users, Volume2, VolumeX, Zap } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import type { ScreenId } from '../types/game';

export const AcademyNavBar: React.FC = () => {
  const logout = useAuthStore((s) => s.logout);
  const currentScreen = useGameStore((s) => s.currentScreen);
  const setScreen = useGameStore((s) => s.setScreen);
  const gold = useGameStore((s) => s.gold);
  const gems = useGameStore((s) => s.gems);
  const stamina = useGameStore((s) => s.stamina);
  const maxStamina = useGameStore((s) => s.maxStamina);
  const stageStars = useGameStore((s) => s.stageStars);
  const wrongCount = useGameStore((s) => s.wrongAnswers.length);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (mode: string) => Promise<void>;
        };
        if (orientation?.lock) {
          await orientation.lock('landscape').catch(() => {});
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore on browsers that restrict fullscreen
    }
  };

  const totalStars = Object.values(stageStars).reduce((a, b) => a + b, 0);

  const navItems: Array<{ id: ScreenId; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'campaign', label: 'Bản Đồ', icon: <Map size={14} /> },
    { id: 'grades', label: 'Chọn Lớp', icon: <Compass size={14} /> },
    { id: 'gacha', label: 'Mở Thẻ', icon: <Sparkles size={14} /> },
    { id: 'lobby', label: 'Sảnh', icon: <Home size={14} /> },
    { id: 'squad', label: 'Nhẫn Giả', icon: <Users size={14} /> },
    { id: 'arena', label: 'Đấu Trường', icon: <Trophy size={14} /> },
    { id: 'notebook', label: 'Sổ Tay', icon: <BookOpen size={14} />, badge: wrongCount },
    { id: 'admin', label: 'CMS', icon: <GraduationCap size={14} /> },
  ];

  const handleLogout = () => {
    logout();
    setScreen('auth');
  };

  return (
    <header className="cream-navbar">
      <div className="cream-nav-brand" onClick={() => setScreen('lobby')}>
        <span className="cream-brand-pill">VAN LAM ACADEMY</span>
      </div>

      <nav className="cream-nav-tabs" aria-label="Điều hướng chính">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`cream-nav-btn ${currentScreen === item.id ? 'active' : ''}`}
            onClick={() => setScreen(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="nav-count-badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="cream-nav-resources">
        <span className="res-pill" title="Vàng (nâng cấp tướng)">
          <Coins size={14} color="#d97706" /> {gold}
        </span>
        <span className="res-pill" title="Ngọc Tri Thức">
          <Gem size={14} color="#0284c7" /> {gems}
        </span>
        <span className="res-pill" title="Thể Lực đi ải">
          <Zap size={14} color="#16a34a" fill="#16a34a" /> {stamina}/{maxStamina}
        </span>
        <span className="res-pill star" title="Tổng Sao chiến dịch">
          <Star size={14} color="#78350f" fill="#78350f" /> {totalStars}
        </span>
        <button
          type="button"
          className="cream-icon-circle"
          title={soundEnabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          onClick={toggleSound}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          type="button"
          className="cream-icon-circle"
          title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
          onClick={toggleFullscreen}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
        <button
          type="button"
          className="cream-icon-circle"
          title="Đăng xuất"
          onClick={handleLogout}
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
};
