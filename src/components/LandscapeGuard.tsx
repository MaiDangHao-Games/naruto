import React, { useEffect, useState } from 'react';
import { Maximize2, Smartphone } from 'lucide-react';

/**
 * Guides mobile portrait users to rotate their device to 16:9 landscape mode.
 * Offers 1-tap Fullscreen + Landscape Orientation Lock on supported Android browsers,
 * plus a dismiss button so users can still inspect in portrait if desired.
 */
export const LandscapeGuard: React.FC = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const isMobilePortrait = window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
      setShowPrompt(isMobilePortrait);
      if (!isMobilePortrait) {
        setDismissed(false);
      }
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  const handleEnterLandscapeFullscreen = async () => {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation?.lock) {
        await orientation.lock('landscape');
      }
    } catch {
      // iOS Safari or desktop browsers don't allow JS orientation lock; user can rotate manually
    }
    setDismissed(true);
  };

  if (!showPrompt || dismissed) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.95)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        padding: 24,
        textAlign: 'center',
        color: '#fffbeb',
      }}
    >
      <Smartphone size={54} color="#facc15" style={{ transform: 'rotate(90deg)' }} />
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#fde047', margin: 0 }}>
        Xoay Ngang Điện Thoại (16:9)
      </h2>
      <p style={{ fontSize: 13.5, color: '#cbd5e1', maxWidth: 320, lineHeight: 1.5, margin: 0 }}>
        <strong>Van Lam Academy</strong> chơi mượt nhất ở chế độ ngang toàn màn hình để điều khiển
        5 Nhẫn Giả và bấm đáp án Toán siêu nhanh!
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 260 }}>
        <button
          type="button"
          className="cream-cta-btn"
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          onClick={handleEnterLandscapeFullscreen}
        >
          <Maximize2 size={16} /> Toàn màn hình &amp; Xoay ngang
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          style={{
            background: 'transparent',
            border: '1.5px solid rgba(255,255,255,0.28)',
            color: '#e2e8f0',
            borderRadius: 999,
            padding: '8px 16px',
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          Tiếp tục xem dọc
        </button>
      </div>
    </div>
  );
};
