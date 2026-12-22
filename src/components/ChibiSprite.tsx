import React, { useEffect, useState } from 'react';
import { getSpriteDataUrl, type SpriteKey } from '../engine/SpriteBank';

interface ChibiSpriteProps {
  sprite: SpriteKey;
  size?: number;
  flipX?: boolean;
  className?: string;
  alt?: string;
}

export const ChibiSprite: React.FC<ChibiSpriteProps> = ({
  sprite,
  size = 56,
  flipX = false,
  className,
  alt = sprite,
}) => {
  const [src, setSrc] = useState<string>('');

  useEffect(() => {
    let active = true;
    getSpriteDataUrl(sprite).then((url) => {
      if (active) setSrc(url);
    });
    return () => {
      active = false;
    };
  }, [sprite]);

  if (!src) {
    return (
      <span
        className={className}
        style={{
          display: 'inline-block',
          width: size,
          height: size,
        }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      draggable={false}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        transform: flipX ? 'scaleX(-1)' : undefined,
        pointerEvents: 'none',
      }}
    />
  );
};
