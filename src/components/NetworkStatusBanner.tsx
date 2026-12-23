import React, { useEffect, useState } from 'react';
import { CloudOff, WifiOff } from 'lucide-react';
import { onApiSyncError } from '../services/apiClient';

/**
 * Displays a sleek, non-intrusive status toast when the device goes offline
 * or when a Cloud API sync request fails.
 */
export const NetworkStatusBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);

    const unsubscribe = onApiSyncError((msg) => {
      setSyncNotice(msg);
      window.setTimeout(() => {
        setSyncNotice((curr) => (curr === msg ? null : curr));
      }, 4000);
    });

    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      unsubscribe();
    };
  }, []);

  if (!isOffline && !syncNotice) return null;

  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        top: 10,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9990,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 14px',
        borderRadius: 999,
        background: 'rgba(20, 12, 6, 0.9)',
        border: '2px solid #f59e0b',
        color: '#fef3c7',
        fontSize: 12,
        fontWeight: 700,
        boxShadow: '0 6px 18px rgba(0,0,0,0.4)',
        maxWidth: '92vw',
      }}
    >
      {isOffline ? <WifiOff size={15} color="#fbbf24" /> : <CloudOff size={15} color="#fbbf24" />}
      <span>
        {isOffline
          ? 'Đang ngoại tuyến (Offline) — Tiến trình vẫn được lưu trên máy.'
          : syncNotice}
      </span>
    </div>
  );
};
