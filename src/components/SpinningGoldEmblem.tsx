import React from 'react';
import { useApp } from '../context/AppContext';

export const SpinningGoldEmblem: React.FC = () => {
  const { activeLogoUrl, route } = useApp();

  return (
    <div className="perspective-1000 relative inline-flex items-center justify-center">
      {/* Halo dorado ligero sin blur costoso en móvil */}
      <div className="pointer-events-none absolute -inset-2 rounded-full bg-[#d4af37]/20 md:-inset-3 md:blur-xl" />

      <div
        className="preserve-3d animate-emblem-3d relative h-20 w-20 cursor-pointer sm:h-28 sm:w-28"
        title="Transferencias Ronny y Dailer — Emblema 3D"
      >
        {/* Cara frontal: Logo oficial del mes */}
        <div
          style={{ transform: 'translateZ(4px)' }}
          className="backface-hidden absolute inset-0 overflow-hidden rounded-full border-[3px] border-[#f7d774] bg-[#041f15] shadow-gold-glow"
        >
          <img
            src={activeLogoUrl}
            alt="Emblema Ronny y Dailer"
            width={112}
            height={112}
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
            }}
          />
        </div>

        {/* Canto metálico */}
        <div className="absolute inset-0.5 rounded-full border-4 border-[#b59022]/80 bg-gradient-to-br from-[#f7d774] via-[#d4af37] to-[#8e6f14]" />

        {/* Cara trasera: Moneda Fintech Dorada */}
        <div
          style={{ transform: 'rotateY(180deg) translateZ(4px)' }}
          className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-full border-[3px] border-[#fff1b8] bg-gradient-to-br from-[#fbe69c] via-[#d4af37] to-[#8e6f14] text-[#041f15]"
        >
          <div className="flex h-[84%] w-[84%] flex-col items-center justify-center rounded-full border border-dashed border-[#041f15]/40">
            <span className="text-[9px] font-black uppercase tracking-widest sm:text-[10px]">
              {route === 'BR_VE' ? '🇧🇷 ➔ 🇻🇪' : '🇻🇪 ➔ 🇧🇷'}
            </span>
            <span className="text-xl font-black leading-none tracking-tight sm:text-3xl">
              R&amp;D
            </span>
            <span className="mt-0.5 text-[8px] font-extrabold uppercase tracking-wider sm:text-[9px]">
              PIX ⇄ Bs
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
