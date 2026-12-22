import React, { useEffect, useState } from 'react';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

/**
 * Renders a crisp golden Ninja Chakra ring ripple wherever the user clicks in-game.
 */
export const ChakraClickEffect: React.FC = () => {
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 420);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <div className="chakra-click-layer" aria-hidden="true">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="chakra-click-ring"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </div>
  );
};
