import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  Clock,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrencyNumber, formatTimeShort } from '../utils/format';
import { DualCalculator } from './DualCalculator';
import { SpinningGoldEmblem } from './SpinningGoldEmblem';

export const HeroSection: React.FC = () => {
  const { lang, t, route, settings, market } = useApp();
  const veVideoRef = useRef<HTMLVideoElement>(null);
  const brVideoRef = useRef<HTMLVideoElement>(null);
  const mobileVideoRef = useRef<HTMLVideoElement>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  );
  const [allowVideo, setAllowVideo] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);

    // Respetar ahorro de datos o movimiento reducido en teléfonos
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!conn?.saveData && !reduced) {
      // Cargar video tras la primera pintura para que el Hero y la calculadora abran al instante
      const timer = window.setTimeout(() => setAllowVideo(true), isMobile ? 350 : 50);
      return () => {
        window.clearTimeout(timer);
        mq.removeEventListener('change', onChange);
      };
    }

    return () => mq.removeEventListener('change', onChange);
  }, [isMobile]);

  useEffect(() => {
    if (!allowVideo) return;
    const playSafe = (video: HTMLVideoElement | null) => {
      if (!video) return;
      video.muted = true;
      const promise = video.play();
      if (promise !== undefined) {
        promise.catch(() => {});
      }
    };

    if (isMobile) {
      playSafe(mobileVideoRef.current);
    } else {
      // En escritorio pausar el video oculto para ahorrar CPU/GPU
      if (route === 'BR_VE') {
        playSafe(veVideoRef.current);
        brVideoRef.current?.pause();
      } else {
        playSafe(brVideoRef.current);
        veVideoRef.current?.pause();
      }
    }
  }, [route, isMobile, allowVideo]);

  const hasGroupUrl = Boolean(settings.whatsapp_group_url?.trim());

  const referenceCards = [
    {
      label: t.ticker.dolarBcv,
      value: `${formatCurrencyNumber(market.usdBcv, 2, lang)} Bs`,
      tag: 'BCV Oficial',
    },
    {
      label: t.ticker.euroBcv,
      value: `${formatCurrencyNumber(market.eurBcv, 2, lang)} Bs`,
      tag: 'EUR Oficial',
    },
    {
      label: t.ticker.usdtVes,
      value: `${formatCurrencyNumber(market.usdtVes, 2, lang)} Bs`,
      tag: 'Ref. P2P',
    },
    {
      label: 'USD / USDT (BRL)',
      value: `R$ ${formatCurrencyNumber(market.usdBrl, 2, lang)} / ${formatCurrencyNumber(
        market.usdtBrl,
        2,
        lang
      )}`,
      tag: 'Brasil Spot',
    },
  ];

  const activePoster =
    route === 'BR_VE'
      ? '/media/bandera-venezuela-poster.webp'
      : '/media/bandera-brasil-poster.webp';

  const activeMobileSrc =
    route === 'BR_VE'
      ? '/media/bandera-venezuela-mobile.mp4'
      : '/media/bandera-brasil-mobile.mp4';

  return (
    <section
      id="inicio"
      className="relative isolate overflow-hidden border-b border-[#d4af37]/25"
    >
      {/* Fondo Inteligente: Póster instantáneo (<20 KB) + Video optimizado para móvil (470 KB) o HD en PC */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <img
          src={activePoster}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-35 transition-opacity duration-500"
        />

        {allowVideo && isMobile && (
          <video
            key={activeMobileSrc}
            ref={mobileVideoRef}
            src={activeMobileSrc}
            poster={activePoster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}

        {allowVideo && !isMobile && (
          <>
            <video
              ref={veVideoRef}
              src="/media/bandera-venezuela.mp4"
              poster="/media/bandera-venezuela-poster.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${
                route === 'BR_VE' ? 'opacity-45' : 'opacity-0'
              }`}
            />
            <video
              ref={brVideoRef}
              src="/media/bandera-brasil.mp4"
              poster="/media/bandera-brasil-poster.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${
                route === 'VE_BR' ? 'opacity-45' : 'opacity-0'
              }`}
            />
          </>
        )}

        {/* Capas oscuras degradadas para contraste perfecto */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#041f15]/80 via-[#041f15]/84 to-[#041f15]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(212,175,55,0.16),_transparent_58%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:pb-24 lg:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Columna Izquierda: Identidad Fintech + Emblema 3D + Tarjetas de Referencia */}
          <div className="animate-fade-up lg:col-span-6">
            <div className="mb-5 flex items-center gap-4">
              <SpinningGoldEmblem />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/45 bg-[#073524]/90 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#f7d774]">
                  🇧🇷 ⇄ 🇻🇪 {t.hero.badge}
                </span>
                <p className="mt-2 text-xs font-semibold text-emerald-200/80">
                  PIX Brasil • Pago Móvil • Banco de Venezuela y Banca Nacional
                </p>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl">
              {t.hero.titleStart}{' '}
              <span className="gold-gradient-text block sm:inline">
                {t.hero.titleHighlight}
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              {t.hero.subtitle}
            </p>

            {/* Insignias clave del servicio */}
            <div className="mt-5 flex flex-wrap gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37]/30 bg-[#073524]/85 px-3.5 py-2 text-xs font-bold text-white">
                <Clock className="h-4 w-4 text-[#f7d774]" />
                <span>
                  {lang === 'pt' ? settings.delivery_time_pt : settings.delivery_time_es}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37]/30 bg-[#073524]/85 px-3.5 py-2 text-xs font-bold text-white tabular-nums">
                <Wallet className="h-4 w-4 text-[#f7d774]" />
                <span>
                  {t.hero.pillMin}
                  {settings.min_amount_brl}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>{t.hero.pillSecurity}</span>
              </div>
            </div>

            {/* Botones secundarios: Ver Tablas + Grupo de WhatsApp */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#tablas"
                className="inline-flex items-center gap-2 rounded-xl border border-[#f7d774]/50 bg-[#073524]/95 px-4 py-2.5 text-xs font-extrabold text-[#f7d774] transition hover:border-[#f7d774] hover:bg-[#0a4630] sm:text-sm"
              >
                <span>{t.hero.ctaTables}</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>

              {hasGroupUrl ? (
                <a
                  href={settings.whatsapp_group_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-500/25 sm:text-sm"
                >
                  <Users className="h-4 w-4 text-emerald-300" />
                  <span>{t.hero.ctaGroup}</span>
                </a>
              ) : (
                <span
                  title="Editable desde el Panel Admin"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white/50 sm:text-sm"
                >
                  <Users className="h-4 w-4" />
                  <span>{t.hero.ctaGroupSoon}</span>
                </span>
              )}
            </div>

            {/* Tarjetas de Referencia de Indicadores en Vivo */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-emerald-100/65">
                <span>Indicadores Internacionales de Referencia</span>
                <span className="tabular-nums">
                  {t.ticker.updated}: {formatTimeShort(market.updatedAt, lang)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {referenceCards.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-[#d4af37]/20 bg-[#031710]/90 p-3 md:bg-[#031710]/75 md:backdrop-blur-md"
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#f7d774]/85">
                      {card.tag}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-emerald-100/75">
                      {card.label}
                    </span>
                    <span className="mt-1 block text-sm font-extrabold text-white tabular-nums">
                      {card.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Calculadora Doble en Vivo (Protagonista) */}
          <div className="animate-fade-up lg:col-span-6">
            <DualCalculator />
          </div>
        </div>
      </div>
    </section>
  );
};
