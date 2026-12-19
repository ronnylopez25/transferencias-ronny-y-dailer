import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Music, Volume2, VolumeX, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cleanWhatsappDigits } from '../utils/format';

type MusicTrack = 'none' | 've' | 'br';

export const FloatingWidgets: React.FC = () => {
  const { t, settings } = useApp();

  // Reproductor de música opcional (NUNCA automático, preload="none")
  const [musicOpen, setMusicOpen] = useState(false);
  const [activeTrack, setActiveTrack] = useState<MusicTrack>('none');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Botón flotante de WhatsApp (esquina inferior derecha)
  const [waOpen, setWaOpen] = useState(false);

  // Si cualquier video en la página activa sonido, pausar la música automáticamente
  useEffect(() => {
    const checkVideoAudio = (e: Event) => {
      const target = e.target;
      if (target instanceof HTMLVideoElement) {
        if (!target.paused && !target.muted && target.volume > 0) {
          if (audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
            setIsPlaying(false);
          }
        }
      }
    };

    document.addEventListener('volumechange', checkVideoAudio, true);
    document.addEventListener('play', checkVideoAudio, true);
    return () => {
      document.removeEventListener('volumechange', checkVideoAudio, true);
      document.removeEventListener('play', checkVideoAudio, true);
    };
  }, []);

  const selectTrack = async (track: MusicTrack) => {
    const audio = audioRef.current;
    setActiveTrack(track);

    if (!audio) return;

    if (track === 'none') {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      return;
    }

    const nextSrc =
      track === 've'
        ? '/media/musica-venezuela.mp3'
        : '/media/musica-brasil.mp3';

    audio.src = nextSrc;
    audio.volume = volume;
    audio.loop = true;

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    if (audioRef.current) {
      audioRef.current.volume = nextVol;
    }
  };

  const dailerWa = `https://wa.me/${cleanWhatsappDigits(settings.whatsapp_dailer)}`;
  const ronnyWa = `https://wa.me/${cleanWhatsappDigits(settings.whatsapp_ronny)}`;

  return (
    <>
      {/* Elemento de audio único con preload="none" para cero consumo de datos hasta pulsar Play */}
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* ESQUINA INFERIOR IZQUIERDA: Reproductor de Música Opcional */}
      <div className="fixed bottom-4 left-4 z-40">
        {musicOpen && (
          <div className="mb-3 w-72 rounded-3xl border border-[#f7d774]/45 bg-[#041f15] p-4 shadow-2xl md:bg-[#041f15]/95 md:backdrop-blur-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-extrabold text-white">
                  {t.music.title}
                </h4>
                <p className="text-[11px] text-emerald-100/70">
                  {t.music.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMusicOpen(false)}
                aria-label="Cerrar reproductor"
                className="rounded-lg p-1 text-emerald-100/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => void selectTrack('ve')}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                  activeTrack === 've' && isPlaying
                    ? 'border-[#f7d774] bg-[#0a4630] text-[#f7d774]'
                    : 'border-white/10 bg-[#031710]/80 text-white hover:border-[#d4af37]/40'
                }`}
              >
                <span>{t.music.trackVe}</span>
                {activeTrack === 've' && isPlaying && (
                  <span className="flex h-3.5 items-end gap-0.5">
                    <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-1" />
                    <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-2" />
                    <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-3" />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => void selectTrack('br')}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                  activeTrack === 'br' && isPlaying
                    ? 'border-[#f7d774] bg-[#0a4630] text-[#f7d774]'
                    : 'border-white/10 bg-[#031710]/80 text-white hover:border-[#d4af37]/40'
                }`}
              >
                <span>{t.music.trackBr}</span>
                {activeTrack === 'br' && isPlaying && (
                  <span className="flex h-3.5 items-end gap-0.5">
                    <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-1" />
                    <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-2" />
                    <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-3" />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => void selectTrack('none')}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                  activeTrack === 'none' || !isPlaying
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-white/10 bg-[#031710]/60 text-emerald-100/75 hover:text-white'
                }`}
              >
                <span>{t.music.mute}</span>
              </button>
            </div>

            {/* Control de Volumen */}
            <div className="mt-3 flex items-center gap-2.5 border-t border-white/10 pt-3">
              {volume === 0 ? (
                <VolumeX className="h-4 w-4 shrink-0 text-emerald-200/70" />
              ) : (
                <Volume2 className="h-4 w-4 shrink-0 text-[#f7d774]" />
              )}
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                aria-label={t.music.volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#f7d774]"
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMusicOpen((v) => !v)}
          aria-label={t.music.buttonLabel}
          className={`group flex items-center gap-2.5 rounded-full border px-4 py-3 text-xs font-extrabold shadow-xl transition ${
            isPlaying
              ? 'border-[#f7d774] bg-[#073524] text-[#f7d774] shadow-gold-glow'
              : 'border-[#d4af37]/40 bg-[#041f15] text-emerald-100 hover:border-[#f7d774] hover:text-[#f7d774]'
          }`}
        >
          {isPlaying ? (
            <span className="flex h-4 items-end gap-0.5">
              <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-1" />
              <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-2" />
              <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-3" />
              <span className="h-full w-1 origin-bottom rounded-full bg-[#f7d774] animate-eq-4" />
            </span>
          ) : (
            <Music className="h-4 w-4 text-[#f7d774]" />
          )}
          <span className="hidden sm:inline">{t.music.buttonLabel}</span>
          <span className="sm:hidden">
            {activeTrack === 've' && isPlaying
              ? '🇻🇪'
              : activeTrack === 'br' && isPlaying
              ? '🇧🇷'
              : '🎵'}
          </span>
        </button>
      </div>

      {/* ESQUINA INFERIOR DERECHA: Botón Flotante de WhatsApp Directo */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
        {waOpen && (
          <div className="mb-3 w-68 rounded-3xl border border-emerald-400/40 bg-[#041f15] p-4 shadow-2xl md:bg-[#041f15]/95 md:backdrop-blur-xl">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold text-white">
                WhatsApp Oficial
              </span>
              <button
                type="button"
                onClick={() => setWaOpen(false)}
                className="rounded-lg p-1 text-emerald-100/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              <a
                href={dailerWa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-[#073524] px-3.5 py-2.5 text-xs font-bold text-white transition hover:border-[#f7d774]"
              >
                <span>🇧🇷 Dailer (Brasil)</span>
                <span className="text-[11px] text-emerald-300">+55 95 8104-7435</span>
              </a>
              <a
                href={ronnyWa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-[#073524] px-3.5 py-2.5 text-xs font-bold text-white transition hover:border-[#f7d774]"
              >
                <span>🇻🇪 Ronny (Venezuela)</span>
                <span className="text-[11px] text-emerald-300">+58 414-2047037</span>
              </a>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setWaOpen((v) => !v)}
          aria-label="WhatsApp Oficial"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-200/50 bg-gradient-to-br from-emerald-400 to-emerald-600 text-[#041f15] shadow-lg shadow-emerald-500/30 transition hover:scale-105"
        >
          <MessageCircle className="h-7 w-7 fill-current" />
        </button>
      </div>
    </>
  );
};
