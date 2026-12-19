import React from 'react';
import { useApp } from '../context/AppContext';

export const SpinningGoldEmblem: React.FC = () => {
  const { activeLogoUrl, route } = useApp();

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      {/* Versión móvil ultra liviana: emblema circular limpio sin compositing 3D continuo */}
      <div className="h-20 w-20 overflow-hidden rounded-full border-[3px] border-[#f7d774] bg-[#041f15] shadow-md md:hidden">
        <img
          src={activeLogoUrl}
          alt="Emblema Ronny y Dailer"
          width={80}
          height={80}
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
          }}
        />
      </div>

      {/* Versión escritorio: moneda/emblema dorado 3D giratorio */}
      <div className="perspective-1000 relative hidden md:inline-flex md:items-center md:justify-center">
        <div className="pointer-events-none absolute -inset-3 rounded-full bg-[#d4af37]/20 blur-xl" />
        <div
          className="preserve-3d animate-emblem-3d relative h-28 w-28 cursor-pointer"
          title="Transferencias Ronny y Dailer — Emblema 3D"
        >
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
          <div className="absolute inset-0.5 rounded-full border-4 border-[#b59022]/80 bg-gradient-to-br from-[#f7d774] via-[#d4af37] to-[#8e6f14]" />
          <div
            style={{ transform: 'rotateY(180deg) translateZ(4px)' }}
            className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-full border-[3px] border-[#fff1b8] bg-gradient-to-br from-[#fbe69c] via-[#d4af37] to-[#8e6f14] text-[#041f15]"
          >
            <div className="flex h-[84%] w-[84%] flex-col items-center justify-center rounded-full border border-dashed border-[#041f15]/40">
              <span className="text-[10px] font-black uppercase tracking-widest">
                {route === 'BR_VE' ? '🇧🇷 ➔ 🇻🇪' : '🇻🇪 ➔ 🇧🇷'}
              </span>
              <span className="text-3xl font-black leading-none tracking-tight">R&amp;D</span>
              <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider">
                PIX ⇄ Bs
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
