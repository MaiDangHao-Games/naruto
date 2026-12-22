import React, { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';

/**
 * Guides mobile portrait users to rotate their device to 16:9 landscape mode.
 * Includes a dismiss button so users can still inspect if desired.
 */
export const LandscapeGuard: React.FC = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const isMobilePortrait = window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
      setShowPrompt(isMobilePortrait);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  if (!showPrompt || dismissed) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.94)',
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
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: '#fde047' }}>
        Xoay Ngang Điện Thoại (16:9)
      </h2>
      <p style={{ fontSize: 14, color: '#cbd5e1', maxWidth: 320, lineHeight: 1.5 }}>
        <strong>Van Lam Academy</strong> được tối ưu cho chế độ màn hình ngang 16:9 để bạn điều
        khiển 5 Nhẫn Giả và bấm đáp án Toán nhanh nhất!
      </p>
      <button
        type="button"
        className="cream-cta-btn"
        onClick={() => setDismissed(true)}
      >
        Tiếp tục xem dọc
      </button>
    </div>
  );
};
