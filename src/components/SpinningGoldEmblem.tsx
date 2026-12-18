import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export const SpinningGoldEmblem: React.FC = () => {
  const { activeLogoUrl, route } = useApp();

  return (
    <div className="perspective-1000 relative inline-flex items-center justify-center">
      {/* Halo dorado ambiental */}
      <div className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-[#d4af37]/35 via-[#f7d774]/20 to-emerald-400/20 blur-xl" />

      <motion.div
        animate={{
          rotateY: [0, 360],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="preserve-3d relative h-24 w-24 cursor-pointer sm:h-28 sm:w-28"
        title="Transferencias Ronny y Dailer — Emblema 3D"
      >
        {/* Cara frontal: Logo oficial del mes con bisel metálico dorado */}
        <div
          style={{ transform: 'translateZ(5px)' }}
          className="backface-hidden absolute inset-0 overflow-hidden rounded-full border-[3px] border-[#f7d774] bg-[#041f15] shadow-gold-glow-lg"
        >
          <img
            src={activeLogoUrl}
            alt="Emblema Ronny y Dailer"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
            }}
          />
          <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/30" />
        </div>

        {/* Canto metálico intermedio para volumen 3D */}
        <div className="absolute inset-0.5 rounded-full border-4 border-[#b59022]/80 bg-gradient-to-br from-[#f7d774] via-[#d4af37] to-[#8e6f14]" />

        {/* Cara trasera: Moneda Fintech Dorada Grabada */}
        <div
          style={{ transform: 'rotateY(180deg) translateZ(5px)' }}
          className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-full border-[3px] border-[#fff1b8] bg-gradient-to-br from-[#fbe69c] via-[#d4af37] to-[#8e6f14] text-[#041f15] shadow-gold-glow-lg"
        >
          <div className="flex h-[84%] w-[84%] flex-col items-center justify-center rounded-full border border-dashed border-[#041f15]/40">
            <span className="text-[10px] font-black uppercase tracking-widest">
              {route === 'BR_VE' ? '🇧🇷 ➔ 🇻🇪' : '🇻🇪 ➔ 🇧🇷'}
            </span>
            <span className="text-2xl font-black leading-none tracking-tight sm:text-3xl">
              R&amp;D
            </span>
            <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider">
              PIX ⇄ Bs
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
