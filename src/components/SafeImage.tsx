import React, { useEffect, useState } from 'react';

export const CORE_UI_ASSETS = [
  '/assets/map-bg.jpg',
  '/assets/map-suna.jpg',
  '/assets/map-ame.jpg',
  '/assets/icons/icon-ramen.png',
  '/assets/icons/icon-tower.png',
  '/assets/icons/icon-library.png',
  '/assets/icons/node-normal.png',
  '/assets/icons/node-active.png',
  '/assets/icons/node-locked.png',
  '/assets/icons/node-boss.png',
];

const preloadedImages = new Map<string, HTMLImageElement>();

/**
 * Eagerly preload all Village Maps & UI Icons into browser memory at app boot
 * with automatic retry so switching villages or screens never shows broken images.
 */
export function preloadCoreAssets(): void {
  if (typeof window === 'undefined') return;
  for (const url of CORE_UI_ASSETS) {
    if (preloadedImages.has(url)) continue;
    const loadWithRetry = (attempt: number) => {
      const img = new Image();
      img.onload = () => {
        preloadedImages.set(url, img);
      };
      img.onerror = () => {
        if (attempt < 4) {
          window.setTimeout(() => loadWithRetry(attempt + 1), 400 * (attempt + 1));
        }
      };
      img.src = attempt === 0 ? url : `${url}?r=${attempt}`;
    };
    loadWithRetry(0);
  }
}

interface SafeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  fallback?: React.ReactNode;
}

/**
 * Resilient <img> that automatically retries on transient network/dev-server errors
 * and never renders the ugly browser broken-image icon.
 */
export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt = '',
  className,
  style,
  fallback = null,
  ...rest
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setRetryCount(0);
    setFailed(false);
  }, [src]);

  const resolvedSrc = retryCount === 0 ? src : `${src}?retry=${retryCount}`;

  const handleError = () => {
    if (retryCount < 4) {
      const next = retryCount + 1;
      window.setTimeout(() => {
        setRetryCount(next);
      }, 350 * next);
    } else {
      setFailed(true);
    }
  };

  if (failed && fallback) {
    return <>{fallback}</>;
  }

  return (
    <img
      {...rest}
      src={resolvedSrc}
      alt={failed ? '' : alt}
      className={className}
      style={{
        ...style,
        opacity: failed ? 0 : style?.opacity,
      }}
      onError={handleError}
    />
  );
};
