import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, UserPlus, Volume2, VolumeX } from 'lucide-react';
import { syncAccountsWithServer, useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import type { GradeTier, UserRole } from '../types/game';

const LEAVES = [
  { left: '12%', delay: '0s', duration: '9s' },
  { left: '28%', delay: '2.2s', duration: '11s' },
  { left: '46%', delay: '4.1s', duration: '8.5s' },
  { left: '64%', delay: '1.3s', duration: '10.5s' },
  { left: '82%', delay: '3.5s', duration: '9.5s' },
  { left: '94%', delay: '5.4s', duration: '12s' },
];

const SPARKS = [
  { left: '16%', delay: '0.5s', duration: '5.5s' },
  { left: '34%', delay: '2.1s', duration: '6.2s' },
  { left: '48%', delay: '1.2s', duration: '4.8s' },
  { left: '24%', delay: '3.4s', duration: '5.9s' },
  { left: '41%', delay: '4.0s', duration: '6.6s' },
];

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [gradeTier, setGradeTier] = useState<GradeTier>(2);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const setScreen = useGameStore((s) => s.setScreen);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Sync accounts with PC/LAN server first so accounts created on PC work on Mobile
    await syncAccountsWithServer();

    const result =
      mode === 'login'
        ? login(username, password)
        : register({ username, password, displayName, role, gradeTier });

    if (!result.ok) {
      setError(result.error ?? 'Có lỗi xảy ra, vui lòng thử lại.');
      return;
    }

    setScreen('lobby');
  };

  const handleQuickFillDemo = () => {
    setMode('login');
    setUsername('hocvien01');
    setPassword('123456');
    setError(null);
  };

  return (
    <div className="auth-screen">
      {/* Floating Sound Toggle on Outer Screen */}
      <button
        type="button"
        onClick={toggleSound}
        title={soundEnabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 50,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 14px',
          borderRadius: 999,
          border: '2px solid rgba(255, 215, 130, 0.85)',
          background: 'rgba(20, 12, 6, 0.72)',
          color: '#fff8e7',
          fontWeight: 800,
          fontSize: 13,
          backdropFilter: 'blur(6px)',
          boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
        }}
      >
        {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        <span>{soundEnabled ? 'Nhạc: Bật' : 'Nhạc: Tắt'}</span>
      </button>

      {/* Animated Chibi Ninja Background */}
      <div className="auth-bg-layer" aria-hidden="true" />
      <div className="auth-bg-vignette" aria-hidden="true" />

      {/* Floating Leaves & Golden Chakra Particles */}
      <div className="auth-particles" aria-hidden="true">
        {LEAVES.map((leaf, idx) => (
          <span
            key={`leaf-${idx}`}
            className="leaf-particle"
            style={{
              left: leaf.left,
              animationDelay: leaf.delay,
              animationDuration: leaf.duration,
            }}
          />
        ))}
        {SPARKS.map((spark, idx) => (
          <span
            key={`spark-${idx}`}
            className="chakra-spark"
            style={{
              left: spark.left,
              animationDelay: spark.delay,
              animationDuration: spark.duration,
            }}
          />
        ))}
      </div>

      <div className="auth-content">
        {/* Left: Game Logo & Slogan over Chibi Ninja Artwork */}
        <div className="auth-hero-brand">
          <div className="brand-emblem">
            <span className="brand-emblem-tag">Học Viện Nhẫn Giả Toán Học 5v5</span>
            <h1 className="brand-emblem-title">Van Lam Academy</h1>
          </div>
          <p className="brand-slogan">
            KHAI MỞ NHẪN THUẬT
            <br />
            CHINH PHỤC 15 ẢI TRI THỨC
          </p>
          <div className="brand-sub-badges">
            <span className="brand-pill">⚔️ Tự Động Chiến Đấu 5v5</span>
            <span className="brand-pill">⚡ Giải Toán Tung Tuyệt Kỹ</span>
            <span className="brand-pill">🏆 3 Vùng Đất • 15 Ải Boss</span>
          </div>
        </div>

        {/* Right: Login / Register Card */}
        <div className="auth-card">
          <div className="auth-card-header">
            <div>
              <h2>{mode === 'login' ? 'Đăng Nhập Tài Khoản' : 'Đăng Ký Nhập Học'}</h2>
              <p>Học sinh, Giáo viên &amp; Quản trị viên đăng nhập tại đây</p>
            </div>
            <div className="mini-logo-badge">
              <span>VAN LAM</span>
              <span>ACADEMY</span>
            </div>
          </div>

          <div className="auth-card-body">
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
              >
                <LogIn size={16} />
                Đăng nhập
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
              >
                <UserPlus size={16} />
                Đăng ký mới
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor="auth-username">
                  Tên đăng nhập *
                </label>
                <input
                  id="auth-username"
                  className="form-input"
                  type="text"
                  placeholder="VD: minhanh_6a1"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>

              {mode === 'register' && (
                <>
                  <div className="form-field">
                    <label className="form-label" htmlFor="auth-displayname">
                      Họ và tên học viên *
                    </label>
                    <input
                      id="auth-displayname"
                      className="form-input"
                      type="text"
                      placeholder="VD: Nguyễn Minh Anh"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="form-field">
                      <label className="form-label" htmlFor="auth-role">
                        Vai trò
                      </label>
                      <select
                        id="auth-role"
                        className="form-select"
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                      >
                        <option value="student">Học sinh</option>
                        <option value="teacher">Giáo viên</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="auth-grade">
                        Cấp học Toán
                      </label>
                      <select
                        id="auth-grade"
                        className="form-select"
                        value={gradeTier}
                        onChange={(e) => setGradeTier(Number(e.target.value) as GradeTier)}
                      >
                        <option value={1}>Tiểu học (Lớp 3–5)</option>
                        <option value={2}>THCS (Lớp 6–9)</option>
                        <option value={3}>THPT (Lớp 10–12)</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="auth-password">
                  Mật khẩu *
                </label>
                <div className="form-input-wrap">
                  <input
                    id="auth-password"
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    style={{ paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button type="submit" className="auth-submit-btn">
                {mode === 'login' ? 'Đăng Nhập & Nhập Học!' : 'Đăng Ký & Gia Nhập Học Viện!'}
              </button>
            </form>

            <div className="auth-demo-hint">
              <span>
                Tài khoản thử: <strong>hocvien01</strong> / <strong>123456</strong>
              </span>
              <button type="button" className="demo-fill-btn" onClick={handleQuickFillDemo}>
                Điền nhanh
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
