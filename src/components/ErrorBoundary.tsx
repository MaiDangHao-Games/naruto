import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Top-level React Error Boundary so unexpected runtime exceptions never leave
 * students on a blank white screen. Offers 1-tap reload recovery.
 */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false, errorMessage: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Lỗi không xác định' };
  }

  public componentDidCatch(error: Error): void {
    console.error('[VanLamAcademy ErrorBoundary]', error);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          padding: 24,
          textAlign: 'center',
          background: 'radial-gradient(circle at top, #1e293b 0%, #090d16 100%)',
          color: '#fffbeb',
        }}
      >
        <ShieldAlert size={52} color="#f59e0b" />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: '#fde047', margin: 0 }}>
          Kết Giới Gặp Sự Cố Nhỏ!
        </h2>
        <p style={{ maxWidth: 420, fontSize: 13.5, color: '#cbd5e1', lineHeight: 1.5, margin: 0 }}>
          Tiến trình &amp; tướng của bạn vẫn được lưu an toàn. Hãy bấm nút bên dưới để phục hồi lại
          Học Viện ngay nhé!
        </p>
        <code
          style={{
            maxWidth: 420,
            padding: '6px 12px',
            borderRadius: 8,
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255,255,255,0.14)',
            color: '#fca5a5',
            fontSize: 11.5,
            wordBreak: 'break-word',
          }}
        >
          {this.state.errorMessage}
        </code>
        <button
          type="button"
          className="cream-cta-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          onClick={this.handleReload}
        >
          <RefreshCw size={16} /> Phục Hồi &amp; Tải Lại
        </button>
      </div>
    );
  }
}
