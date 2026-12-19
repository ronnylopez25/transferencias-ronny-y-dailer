import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Landmark,
  Lock,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AdvisorId, TransferRoute } from '../types';
import { buildTransferWhatsappUrl, formatCurrencyNumber } from '../utils/format';
import { TiltCard } from './TiltCard';

export const DualCalculator: React.FC = () => {
  const { lang, t, route, setRoute, settings, market, effectiveRates, calcPreset } = useApp();

  const activeRate = route === 'BR_VE' ? effectiveRates.brVe : effectiveRates.veBr;

  // Estados de texto independientes para escritura bidireccional fluida en móvil
  const [brlInput, setBrlInput] = useState<string>('100');
  const [vesInput, setVesInput] = useState<string>(() => (100 * activeRate).toFixed(2));
  const [lastEdited, setLastEdited] = useState<'BRL' | 'VES'>('BRL');
  const [advisor, setAdvisor] = useState<AdvisorId>('dailer');
  const prevRateRef = useRef<number>(activeRate);

  // Al cambiar la ruta, sugerir automáticamente Dailer (BR->VE) o Ronny (VE->BR)
  const handleSelectRoute = (nextRoute: TransferRoute) => {
    setRoute(nextRoute);
    setAdvisor(nextRoute === 'BR_VE' ? 'dailer' : 'ronny');
    const nextRate = nextRoute === 'BR_VE' ? effectiveRates.brVe : effectiveRates.veBr;
    prevRateRef.current = nextRate;
    const currentBrl = parseFloat(brlInput) || 0;
    setVesInput(currentBrl > 0 ? (currentBrl * nextRate).toFixed(2) : '');
    setLastEdited('BRL');
  };

  // Recalcular SOLO cuando realmente cambie la tasa desde Supabase / Admin (cero re-renders extra al escribir)
  useEffect(() => {
    if (prevRateRef.current === activeRate) return;
    prevRateRef.current = activeRate;

    if (lastEdited === 'BRL') {
      const brl = parseFloat(brlInput);
      if (!Number.isNaN(brl) && brl >= 0) {
        setVesInput((brl * activeRate).toFixed(2));
      }
    } else {
      const ves = parseFloat(vesInput);
      if (!Number.isNaN(ves) && ves >= 0 && activeRate > 0) {
        setBrlInput((ves / activeRate).toFixed(2));
      }
    }
  }, [activeRate, brlInput, vesInput, lastEdited]);

  // Recibir monto desde las tablas dinámicas cuando el cliente toca una fila
  useEffect(() => {
    if (!calcPreset) return;
    const rate = calcPreset.route === 'BR_VE' ? effectiveRates.brVe : effectiveRates.veBr;
    const brlFixed = calcPreset.brlAmount.toFixed(2);
    setAdvisor(calcPreset.route === 'BR_VE' ? 'dailer' : 'ronny');
    setBrlInput(brlFixed);
    setVesInput((calcPreset.brlAmount * rate).toFixed(2));
    setLastEdited('BRL');
  }, [calcPreset, effectiveRates.brVe, effectiveRates.veBr]);

  const handleBrlChange = (raw: string) => {
    const normalized = raw.replace(',', '.');
    if (normalized !== '' && !/^\d*\.?\d{0,2}$/.test(normalized)) return;
    setLastEdited('BRL');
    setBrlInput(normalized);
    const num = parseFloat(normalized);
    if (Number.isNaN(num)) {
      setVesInput('');
    } else {
      setVesInput((num * activeRate).toFixed(2));
    }
  };

  const handleVesChange = (raw: string) => {
    const normalized = raw.replace(',', '.');
    if (normalized !== '' && !/^\d*\.?\d{0,2}$/.test(normalized)) return;
    setLastEdited('VES');
    setVesInput(normalized);
    const num = parseFloat(normalized);
    if (Number.isNaN(num) || activeRate <= 0) {
      setBrlInput('');
    } else {
      setBrlInput((num / activeRate).toFixed(2));
    }
  };

  const applyQuickBrl = (amountBrl: number) => {
    setLastEdited('BRL');
    setBrlInput(String(amountBrl));
    setVesInput((amountBrl * activeRate).toFixed(2));
  };

  const applyQuickUsdBcv = (usdAmount: number) => {
    if (market.usdBcv <= 0 || activeRate <= 0) return;
    const targetVes = usdAmount * market.usdBcv;
    const targetBrl = targetVes / activeRate;
    setLastEdited('VES');
    setVesInput(targetVes.toFixed(2));
    setBrlInput(targetBrl.toFixed(2));
  };

  const numericBrl = parseFloat(brlInput) || 0;
  const numericVes = parseFloat(vesInput) || 0;
  const minBrl = settings.min_amount_brl || 5;
  const isBelowMin = numericBrl < minBrl;

  const usdBcvEquivalent = useMemo(() => {
    if (market.usdBcv <= 0 || numericVes <= 0) return 0;
    return numericVes / market.usdBcv;
  }, [numericVes, market.usdBcv]);

  const handleSendWhatsapp = () => {
    if (isBelowMin) return;
    const phone =
      advisor === 'dailer' ? settings.whatsapp_dailer : settings.whatsapp_ronny;
    const advisorName = advisor === 'dailer' ? 'Dailer' : 'Ronny';

    const url = buildTransferWhatsappUrl({
      phone,
      advisorName,
      route,
      brlAmount: numericBrl,
      vesAmount: numericVes,
      usdBcvEquivalent,
      appliedRate: activeRate,
      usdBcvRate: market.usdBcv,
      lang,
    });

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const isBrVe = route === 'BR_VE';

  return (
    <div id="calculadora" className="w-full">
      <TiltCard maxTilt={5} className="glass-card-bright rounded-3xl p-5 sm:p-7">
        {/* Encabezado de la Calculadora */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#f7d774] shadow-gold-glow" />
            <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              {t.calc.cardTitle}
            </h2>
          </div>
          <div className="rounded-full border border-[#d4af37]/40 bg-[#041f15]/85 px-3 py-1 text-xs font-bold text-[#f7d774] tabular-nums">
            {t.calc.appliedRate}: {formatCurrencyNumber(activeRate, 2, lang)} Bs/R$
          </div>
        </div>

        {/* Selector Grande de Ruta con Banderas */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-[#d4af37]/25 bg-[#031710]/85 p-1.5">
          <button
            type="button"
            onClick={() => handleSelectRoute('BR_VE')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-3 text-xs font-extrabold transition-all sm:text-sm ${
              isBrVe
                ? 'bg-gradient-to-r from-[#f7d774] to-[#d4af37] text-[#041f15] shadow-gold-glow'
                : 'text-emerald-100/75 hover:bg-[#073524]/60 hover:text-white'
            }`}
          >
            <span className="text-base">🇧🇷</span>
            <span>Brasil ➔ Venezuela</span>
            <span className="text-base">🇻🇪</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectRoute('VE_BR')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-3 text-xs font-extrabold transition-all sm:text-sm ${
              !isBrVe
                ? 'bg-gradient-to-r from-[#f7d774] to-[#d4af37] text-[#041f15] shadow-gold-glow'
                : 'text-emerald-100/75 hover:bg-[#073524]/60 hover:text-white'
            }`}
          >
            <span className="text-base">🇻🇪</span>
            <span>Venezuela ➔ Brasil</span>
            <span className="text-base">🇧🇷</span>
          </button>
        </div>

        {/* Inputs Bidireccionales */}
        <div className="relative space-y-3">
          {/* Input Superior: Lo que el cliente envía */}
          <div className="rounded-2xl border border-[#d4af37]/30 bg-[#031710]/90 p-4 transition focus-within:border-[#f7d774]">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-emerald-100/75">
              <span>{isBrVe ? t.calc.youSendBrl : t.calc.youSendVes}</span>
              <span className="text-[#f7d774]/90">
                {isBrVe ? 'PIX • Brasil' : 'Pago Móvil / Transferencia'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={isBrVe ? brlInput : vesInput}
                onChange={(e) =>
                  isBrVe ? handleBrlChange(e.target.value) : handleVesChange(e.target.value)
                }
                placeholder="0.00"
                aria-label={isBrVe ? t.calc.youSendBrl : t.calc.youSendVes}
                className="w-full bg-transparent text-2xl font-extrabold tracking-tight text-white tabular-nums placeholder:text-white/25 focus:outline-none sm:text-3xl"
              />
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#d4af37]/30 bg-[#073524] px-3 py-2">
                <span className="text-lg">{isBrVe ? '🇧🇷' : '🇻🇪'}</span>
                <span className="text-sm font-extrabold text-white">
                  {isBrVe ? 'R$' : 'Bs'}
                </span>
              </div>
            </div>
          </div>

          {/* Botón central para invertir ruta en 1 clic */}
          <div className="relative z-20 -my-5 flex justify-center">
            <button
              type="button"
              onClick={() => handleSelectRoute(isBrVe ? 'VE_BR' : 'BR_VE')}
              aria-label="Cambiar ruta"
              className="group flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#f7d774] bg-[#073524] text-[#f7d774] shadow-gold-glow transition hover:scale-110 hover:bg-[#f7d774] hover:text-[#041f15]"
            >
              <ArrowUpDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
            </button>
          </div>

          {/* Input Inferior: Lo que reciben */}
          <div className="rounded-2xl border border-[#d4af37]/30 bg-[#031710]/90 p-4 transition focus-within:border-[#f7d774]">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-emerald-100/75">
              <span>{isBrVe ? t.calc.theyReceiveVes : t.calc.theyReceiveBrl}</span>
              <span className="text-emerald-300">
                ⚡ {lang === 'pt' ? settings.delivery_time_pt : settings.delivery_time_es}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={isBrVe ? vesInput : brlInput}
                onChange={(e) =>
                  isBrVe ? handleVesChange(e.target.value) : handleBrlChange(e.target.value)
                }
                placeholder="0.00"
                aria-label={isBrVe ? t.calc.theyReceiveVes : t.calc.theyReceiveBrl}
                className="w-full bg-transparent text-2xl font-extrabold tracking-tight text-[#f7d774] tabular-nums placeholder:text-white/25 focus:outline-none sm:text-3xl"
              />
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#d4af37]/30 bg-[#073524] px-3 py-2">
                <span className="text-lg">{isBrVe ? '🇻🇪' : '🇧🇷'}</span>
                <span className="text-sm font-extrabold text-[#f7d774]">
                  {isBrVe ? 'Bs' : 'R$'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Validación en tiempo real del mínimo de 5 R$ */}
        {isBelowMin && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              {t.calc.minWarningPrefix}{' '}
              <strong className="text-white tabular-nums">
                R$ {formatCurrencyNumber(minBrl, 2, lang)}
              </strong>{' '}
              ({formatCurrencyNumber(minBrl * activeRate, 2, lang)} Bs).
            </span>
          </div>
        )}

        {/* Chips rápidos de monto (R$ 50, R$ 100, R$ 200, $10 BCV, $50 BCV) */}
        <div className="mt-4">
          <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-emerald-100/65">
            {t.calc.quickAmounts}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[50, 100, 200].map((val) => (
              <button
                key={`brl-${val}`}
                type="button"
                onClick={() => applyQuickBrl(val)}
                className="rounded-lg border border-[#d4af37]/30 bg-[#073524]/80 px-2.5 py-1.5 text-xs font-bold text-white tabular-nums transition hover:border-[#f7d774] hover:bg-[#0a4630] hover:text-[#f7d774]"
              >
                R$ {val}
              </button>
            ))}
            {[10, 50].map((usdVal) => (
              <button
                key={`bcv-${usdVal}`}
                type="button"
                onClick={() => applyQuickUsdBcv(usdVal)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-200 tabular-nums transition hover:border-emerald-300 hover:bg-emerald-500/25"
              >
                <Sparkles className="h-3 w-3 text-[#f7d774]" />${usdVal} BCV
              </button>
            ))}
          </div>
        </div>

        {/* Equivalente exacto en Dólares a tasa BCV en vivo */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-gradient-to-r from-[#073524]/90 to-[#041f15]/95 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/35 bg-[#041f15] text-[#f7d774]">
              <Landmark className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-100">
                {t.calc.bcvEquivalent}
              </div>
              <div className="text-[11px] text-emerald-200/65">
                BCV: {formatCurrencyNumber(market.usdBcv, 2, lang)} Bs/$
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-black text-emerald-300 tabular-nums sm:text-xl">
              ${formatCurrencyNumber(usdBcvEquivalent, 2, lang)}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/70">
              USD Oficial BCV
            </div>
          </div>
        </div>

        {/* Selector Inteligente de Asesor (Dailer BR / Ronny VE) */}
        <div className="mt-4">
          <span className="mb-2 block text-xs font-bold text-emerald-100/80">
            {t.calc.chooseAdvisor}
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setAdvisor('dailer')}
              className={`relative flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                advisor === 'dailer'
                  ? 'border-[#f7d774] bg-[#0a4630]/90 shadow-gold-glow'
                  : 'border-[#d4af37]/20 bg-[#031710]/65 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-extrabold text-white">Dailer</span>
                {isBrVe && (
                  <span className="rounded-full bg-[#f7d774]/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#f7d774]">
                    {t.calc.recommended}
                  </span>
                )}
              </div>
              <span className="mt-0.5 text-[11px] text-emerald-100/75">
                {t.calc.advisorDailerSub}
              </span>
              {advisor === 'dailer' && (
                <CheckCircle2 className="absolute bottom-2.5 right-2.5 h-4 w-4 text-[#f7d774]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setAdvisor('ronny')}
              className={`relative flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                advisor === 'ronny'
                  ? 'border-[#f7d774] bg-[#0a4630]/90 shadow-gold-glow'
                  : 'border-[#d4af37]/20 bg-[#031710]/65 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-extrabold text-white">Ronny</span>
                {!isBrVe && (
                  <span className="rounded-full bg-[#f7d774]/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-[#f7d774]">
                    {t.calc.recommended}
                  </span>
                )}
              </div>
              <span className="mt-0.5 text-[11px] text-emerald-100/75">
                {t.calc.advisorRonnySub}
              </span>
              {advisor === 'ronny' && (
                <CheckCircle2 className="absolute bottom-2.5 right-2.5 h-4 w-4 text-[#f7d774]" />
              )}
            </button>
          </div>
        </div>

        {/* Botón CTA Principal a WhatsApp */}
        <button
          type="button"
          onClick={handleSendWhatsapp}
          disabled={isBelowMin}
          className={`mt-5 flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-base font-extrabold tracking-tight transition ${
            isBelowMin
              ? 'cursor-not-allowed border border-white/10 bg-white/10 text-white/40'
              : 'gold-btn'
          }`}
        >
          <MessageCircle className="h-5 w-5" />
          <span>{t.calc.sendNowBtn}</span>
        </button>

        {/* Nota de Seguridad Fintech (sin datos privados públicos) */}
        <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-emerald-100/65">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f7d774]" />
          <span>{t.calc.securityNote}</span>
        </p>
      </TiltCard>
    </div>
  );
};
