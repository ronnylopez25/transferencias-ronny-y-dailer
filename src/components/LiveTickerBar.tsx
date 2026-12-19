import React, { useState } from 'react';
import { RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrencyNumber, formatTimeShort } from '../utils/format';

export const LiveTickerBar: React.FC = () => {
  const { lang, t, market, effectiveRates, settings, refreshMarketRates } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refreshMarketRates();
    } finally {
      window.setTimeout(() => setRefreshing(false), 600);
    }
  };

  const bannerText =
    lang === 'pt'
      ? settings.banner_text_pt || settings.banner_text_es
      : settings.banner_text_es;

  const items = [
    {
      label: t.ticker.rateBrVe,
      value: `${formatCurrencyNumber(effectiveRates.brVe, 2, lang)} Bs/R$`,
      highlight: true,
      flag: '🇧🇷➔🇻🇪',
    },
    {
      label: t.ticker.rateVeBr,
      value: `${formatCurrencyNumber(effectiveRates.veBr, 2, lang)} Bs/R$`,
      highlight: true,
      flag: '🇻🇪➔🇧🇷',
    },
    {
      label: t.ticker.dolarBcv,
      value: `${formatCurrencyNumber(market.usdBcv, 2, lang)} Bs`,
      highlight: false,
      flag: '🏛️',
    },
    {
      label: t.ticker.euroBcv,
      value: `${formatCurrencyNumber(market.eurBcv, 2, lang)} Bs`,
      highlight: false,
      flag: '💶',
    },
    {
      label: t.ticker.usdtVes,
      value: `${formatCurrencyNumber(market.usdtVes, 2, lang)} Bs`,
      highlight: false,
      flag: '₮',
    },
    {
      label: t.ticker.usdBrl,
      value: `R$ ${formatCurrencyNumber(market.usdBrl, 4, lang)}`,
      highlight: false,
      flag: '💵',
    },
    {
      label: t.ticker.usdtBrl,
      value: `R$ ${formatCurrencyNumber(market.usdtBrl, 4, lang)}`,
      highlight: false,
      flag: '📊',
    },
  ];

  return (
    <div className="relative z-40">
      {/* Banner de aviso opcional activable desde el Panel Admin */}
      {settings.banner_enabled && bannerText && (
        <div className="bg-gradient-to-r from-[#b59022] via-[#f7d774] to-[#b59022] px-4 py-1.5 text-center text-xs font-extrabold tracking-wide text-[#041f15] sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            {bannerText}
          </span>
        </div>
      )}

      {/* Cinta superior financiera en vivo */}
      <div className="border-b border-[#d4af37]/25 bg-[#031710] md:bg-[#031710]/95 md:backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            {t.ticker.liveLabel}
          </div>

          <div className="relative flex-1 overflow-x-auto md:overflow-hidden">
            <div className="flex w-max items-center gap-5 md:animate-marquee md:gap-6 md:hover:[animation-play-state:paused]">
              {items.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap"
                >
                  <span>{item.flag}</span>
                  <span className="text-emerald-100/70 font-medium">{item.label}:</span>
                  <span
                    className={`tabular-nums font-bold ${
                      item.highlight ? 'text-[#f7d774]' : 'text-white'
                    }`}
                  >
                    {item.value}
                  </span>
                  <span className="ml-2 text-[#d4af37]/30">•</span>
                </div>
              ))}
              {/* Duplicado solo en escritorio para el bucle infinito de marquesina */}
              {items.map((item, idx) => (
                <div
                  key={`dup-${item.label}-${idx}`}
                  className="hidden items-center gap-1.5 text-xs whitespace-nowrap md:inline-flex"
                >
                  <span>{item.flag}</span>
                  <span className="text-emerald-100/70 font-medium">{item.label}:</span>
                  <span
                    className={`tabular-nums font-bold ${
                      item.highlight ? 'text-[#f7d774]' : 'text-white'
                    }`}
                  >
                    {item.value}
                  </span>
                  <span className="ml-2 text-[#d4af37]/30">•</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            title={`${t.ticker.updated}: ${formatTimeShort(market.updatedAt, lang)}`}
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#d4af37]/25 bg-[#073524]/60 px-2.5 py-0.5 text-[11px] text-emerald-100/80 transition hover:border-[#f7d774]/60 hover:text-[#f7d774] sm:inline-flex"
          >
            <TrendingUp className="h-3 w-3 text-[#f7d774]" />
            <span className="tabular-nums">{formatTimeShort(market.updatedAt, lang)}</span>
            <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin text-[#f7d774]' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
