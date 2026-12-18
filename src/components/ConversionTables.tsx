import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildDailyRateBulletin, formatCurrencyNumber } from '../utils/format';

const BCV_TIERS = [5, 10, 15, 20, 30, 40, 50, 60, 80, 100];

export const ConversionTables: React.FC = () => {
  const { lang, t, market, effectiveRates, settings, applyCalculatorPreset } = useApp();
  const [copied, setCopied] = useState(false);

  const bulletinText = useMemo(
    () =>
      buildDailyRateBulletin({
        rateBrVe: effectiveRates.brVe,
        rateVeBr: effectiveRates.veBr,
        usdBcv: market.usdBcv,
        minBrl: settings.min_amount_brl,
        whatsappDailer: settings.whatsapp_dailer,
        whatsappRonny: settings.whatsapp_ronny,
        lang,
      }),
    [effectiveRates, market.usdBcv, settings, lang]
  );

  const handleCopyBulletin = async () => {
    try {
      await navigator.clipboard.writeText(bulletinText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback copy
      const ta = document.createElement('textarea');
      ta.value = bulletinText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const handleShareWhatsapp = () => {
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(bulletinText)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="tablas" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Encabezado + Botones de Copiar / Compartir */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#073524]/80 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
              🏛️ {t.tables.badge} • {formatCurrencyNumber(market.usdBcv, 2, lang)} Bs/$
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.tables.title}
            </h2>
            <p className="mt-2 text-sm text-emerald-100/80 sm:text-base">
              {t.tables.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleCopyBulletin()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#f7d774]/55 bg-[#073524] px-4 py-3 text-xs font-extrabold text-[#f7d774] shadow-sm transition hover:border-[#f7d774] hover:bg-[#0a4630] sm:text-sm"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" />
                  <span className="text-emerald-200">{t.tables.copiedBulletin}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{t.tables.copyBulletin}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareWhatsapp}
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm"
            >
              <Share2 className="h-4 w-4" />
              <span>{t.tables.shareWhatsapp}</span>
            </button>
          </div>
        </div>

        {/* Grilla con las Dos Tablas Dinámicas: Ida y Vuelta */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* TABLA 1: Brasil ➔ Venezuela */}
          <div className="glass-card overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/25 bg-[#073524]/70 px-5 py-4 sm:px-6">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-white">
                  <span>🇧🇷</span>
                  <span>{t.tables.tableBrVeTitle}</span>
                  <span>🇻🇪</span>
                </h3>
                <p className="mt-0.5 text-xs text-emerald-100/70">
                  {t.tables.tableBrVeDesc}
                </p>
              </div>
              <span className="rounded-full border border-[#f7d774]/45 bg-[#041f15] px-3 py-1 text-xs font-extrabold text-[#f7d774] tabular-nums">
                {formatCurrencyNumber(effectiveRates.brVe, 2, lang)} Bs / R$
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-[#031710]/70 text-[11px] font-bold uppercase tracking-wider text-emerald-200/70">
                    <th className="px-4 py-3 sm:px-6">{t.tables.colUsdBcv}</th>
                    <th className="px-4 py-3">{t.tables.colVes}</th>
                    <th className="px-4 py-3 text-right sm:px-6">{t.tables.colBrlSend}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {BCV_TIERS.map((usd) => {
                    const ves = usd * market.usdBcv;
                    const brlRequired =
                      effectiveRates.brVe > 0 ? ves / effectiveRates.brVe : 0;

                    return (
                      <tr
                        key={`brve-${usd}`}
                        onClick={() => applyCalculatorPreset('BR_VE', brlRequired)}
                        className="group cursor-pointer transition hover:bg-[#0a4630]/60"
                      >
                        <td className="px-4 py-3 font-extrabold text-emerald-300 tabular-nums sm:px-6">
                          ${usd} <span className="text-[10px] font-semibold text-emerald-200/60">BCV</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-white/90 tabular-nums">
                          {formatCurrencyNumber(ves, 2, lang)} Bs
                        </td>
                        <td className="px-4 py-3 text-right sm:px-6">
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#f7d774] tabular-nums">
                            R$ {formatCurrencyNumber(brlRequired, 2, lang)}
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* TABLA 2: Venezuela ➔ Brasil */}
          <div className="glass-card overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/25 bg-[#073524]/70 px-5 py-4 sm:px-6">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-white">
                  <span>🇻🇪</span>
                  <span>{t.tables.tableVeBrTitle}</span>
                  <span>🇧🇷</span>
                </h3>
                <p className="mt-0.5 text-xs text-emerald-100/70">
                  {t.tables.tableVeBrDesc}
                </p>
              </div>
              <span className="rounded-full border border-[#f7d774]/45 bg-[#041f15] px-3 py-1 text-xs font-extrabold text-[#f7d774] tabular-nums">
                {formatCurrencyNumber(effectiveRates.veBr, 2, lang)} Bs / R$
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-[#031710]/70 text-[11px] font-bold uppercase tracking-wider text-emerald-200/70">
                    <th className="px-4 py-3 sm:px-6">{t.tables.colUsdBcv}</th>
                    <th className="px-4 py-3">{t.tables.colVes}</th>
                    <th className="px-4 py-3 text-right sm:px-6">{t.tables.colBrlReceive}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {BCV_TIERS.map((usd) => {
                    const ves = usd * market.usdBcv;
                    const brlReceived =
                      effectiveRates.veBr > 0 ? ves / effectiveRates.veBr : 0;

                    return (
                      <tr
                        key={`vebr-${usd}`}
                        onClick={() => applyCalculatorPreset('VE_BR', brlReceived)}
                        className="group cursor-pointer transition hover:bg-[#0a4630]/60"
                      >
                        <td className="px-4 py-3 font-extrabold text-emerald-300 tabular-nums sm:px-6">
                          ${usd} <span className="text-[10px] font-semibold text-emerald-200/60">BCV</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-white/90 tabular-nums">
                          {formatCurrencyNumber(ves, 2, lang)} Bs
                        </td>
                        <td className="px-4 py-3 text-right sm:px-6">
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#f7d774] tabular-nums">
                            R$ {formatCurrencyNumber(brlReceived, 2, lang)}
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
