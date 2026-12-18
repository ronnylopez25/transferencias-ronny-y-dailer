import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';

export const SeasonalOverlay: React.FC = () => {
  const { seasonalEffect } = useApp();

  const particles = useMemo(() => {
    return Array.from({ length: 24 }, (_, idx) => ({
      id: idx,
      left: `${(idx * 4.3 + (idx % 3) * 7) % 100}%`,
      delay: `${(idx * 0.65) % 9}s`,
      duration: `${10 + (idx % 6) * 2.2}s`,
      size: 4 + (idx % 4) * 2,
      opacity: 0.25 + (idx % 4) * 0.14,
      isGold: idx % 3 === 0,
    }));
  }, []);

  if (seasonalEffect === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <style>{`
        @keyframes seasonalFall {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(18px, 50vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(-12px, 108vh, 0) rotate(360deg);
          }
        }
      `}</style>
      {particles.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left,
            width: `${p.size}px`,
            height:
              seasonalEffect === 'confetti' ? `${p.size * 1.7}px` : `${p.size}px`,
            opacity: p.opacity,
            animation: `seasonalFall ${p.duration} linear ${p.delay} infinite`,
            backgroundColor:
              seasonalEffect === 'confetti'
                ? p.isGold
                  ? '#f7d774'
                  : '#34d399'
                : p.isGold
                ? '#fff3c4'
                : '#ffffff',
            borderRadius: seasonalEffect === 'confetti' ? '2px' : '9999px',
            boxShadow: p.isGold ? '0 0 8px rgba(247, 215, 116, 0.5)' : 'none',
          }}
          className="absolute -top-6 block"
        />
      ))}
    </div>
  );
};
