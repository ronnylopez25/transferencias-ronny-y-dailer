import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';

export const SeasonalOverlay: React.FC = () => {
  const { seasonalEffect } = useApp();

  // En teléfonos desactivamos partículas fijas animadas para máxima fluidez y ahorro de batería
  const isMobile =
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 768px)').matches;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const particles = useMemo(() => {
    return Array.from({ length: 14 }, (_, idx) => ({
      id: idx,
      left: `${(idx * 7.1 + (idx % 3) * 4) % 98}%`,
      delay: `${(idx * 0.9) % 10}s`,
      duration: `${12 + (idx % 5) * 2.5}s`,
      size: 4 + (idx % 3) * 2,
      opacity: 0.28 + (idx % 3) * 0.14,
      isGold: idx % 3 === 0,
    }));
  }, []);

  if (seasonalEffect === 'none' || isMobile || prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      <style>{`
        @keyframes seasonalFall {
          0% {
            transform: translate3d(0, -6vh, 0);
          }
          100% {
            transform: translate3d(0, 106vh, 0);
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
              seasonalEffect === 'confetti' ? `${p.size * 1.6}px` : `${p.size}px`,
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
          }}
          className="absolute -top-4 block"
        />
      ))}
    </div>
  );
};
