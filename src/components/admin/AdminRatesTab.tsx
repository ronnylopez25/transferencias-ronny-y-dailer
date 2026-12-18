import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Megaphone,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { saveSiteSettings } from '../../services/dataService';
import { calculateSuggestedOperationalRates } from '../../services/exchangeRates';
import { formatCurrencyNumber } from '../../utils/format';

export const AdminRatesTab: React.FC = () => {
  const { settings, setSettingsState, market, refreshMarketRates } = useApp();

  const [tasaBrVe, setTasaBrVe] = useState(String(settings.tasa_br_ve));
  const [tasaVeBr, setTasaVeBr] = useState(String(settings.tasa_ve_br));
  const [isOpen, setIsOpen] = useState(settings.is_open);
  const [bannerEnabled, setBannerEnabled] = useState(settings.banner_enabled);
  const [bannerEs, setBannerEs] = useState(settings.banner_text_es);
  const [bannerPt, setBannerPt] = useState(settings.banner_text_pt);

  // Asistente privado de margen (default 10%)
  const [marginPct, setMarginPct] = useState(String(settings.target_margin_pct ?? 10));
  const [spreadPct, setSpreadPct] = useState(String(settings.p2p_spread_pct ?? 1.5));
  const [autoRateEnabled, setAutoRateEnabled] = useState(settings.auto_rate_enabled);

  const [saving, setSaving] = useState(false);
  const [refreshingMarket, setRefreshingMarket] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setTasaBrVe(String(settings.tasa_br_ve));
    setTasaVeBr(String(settings.tasa_ve_br));
    setIsOpen(settings.is_open);
    setBannerEnabled(settings.banner_enabled);
    setBannerEs(settings.banner_text_es);
    setBannerPt(settings.banner_text_pt);
    setMarginPct(String(settings.target_margin_pct ?? 10));
    setSpreadPct(String(settings.p2p_spread_pct ?? 1.5));
    setAutoRateEnabled(settings.auto_rate_enabled);
  }, [settings]);

  const suggestion = useMemo(() => {
    const m = parseFloat(marginPct) || 0;
    const s = parseFloat(spreadPct) || 0;
    return calculateSuggestedOperationalRates(market.usdtVes, market.usdtBrl, m, s);
  }, [market.usdtVes, market.usdtBrl, marginPct, spreadPct]);

  const handleApplySuggested = () => {
    setTasaBrVe(String(suggestion.suggestedBrVe));
    setTasaVeBr(String(suggestion.suggestedVeBr));
    setFeedback('✨ Tasas sugeridas copiadas al formulario. Pulsa "Guardar Tasas" para publicarlas.');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await saveSiteSettings({
        tasa_br_ve: Math.max(0.01, parseFloat(tasaBrVe) || settings.tasa_br_ve),
        tasa_ve_br: Math.max(0.01, parseFloat(tasaVeBr) || settings.tasa_ve_br),
        is_open: isOpen,
        banner_enabled: bannerEnabled,
        banner_text_es: bannerEs.trim(),
        banner_text_pt: bannerPt.trim(),
        target_margin_pct: parseFloat(marginPct) || 10,
        p2p_spread_pct: parseFloat(spreadPct) || 0,
        auto_rate_enabled: autoRateEnabled,
      });
      setSettingsState(updated);
      setFeedback('✅ Tasas y estado de atención publicados en vivo correctamente.');
    } catch (err) {
      setFeedback(
        `❌ Error al guardar: ${err instanceof Error ? err.message : 'Intenta nuevamente'}`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshMarket = async () => {
    setRefreshingMarket(true);
    try {
      await refreshMarketRates();
    } finally {
      setRefreshingMarket(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
      {/* 1. CONTROL PRINCIPAL DE TASAS Y ESTADO */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">
              Tasas Operativas en Vivo
            </h2>
            <p className="text-xs text-emerald-100/70">
              Estos valores actualizan al instante la calculadora y las tablas públicas.
            </p>
          </div>

          {/* Switch Abierto / Cerrado */}
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-extrabold transition ${
              isOpen
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                : 'border-amber-400/45 bg-amber-500/15 text-amber-200'
            }`}
          >
            <span>{isOpen ? '🟢 Atendiendo ahora (Abierto)' : '🌙 Fuera de horario (Cerrado)'}</span>
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#f7d774]/40 bg-[#031710]/90 p-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
              🇧🇷 Brasil ➔ Venezuela 🇻🇪 (Bs por 1 R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={tasaBrVe}
              onChange={(e) => setTasaBrVe(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#073524]/70 px-4 py-3 text-2xl font-black text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
            />
            <span className="mt-1.5 block text-[11px] text-emerald-100/65">
              Ej: R$ 100 = {formatCurrencyNumber((parseFloat(tasaBrVe) || 0) * 100, 2)} Bs
            </span>
          </div>

          <div className="rounded-2xl border border-[#f7d774]/40 bg-[#031710]/90 p-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
              🇻🇪 Venezuela ➔ Brasil 🇧🇷 (Bs por 1 R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={tasaVeBr}
              onChange={(e) => setTasaVeBr(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#073524]/70 px-4 py-3 text-2xl font-black text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
            />
            <span className="mt-1.5 block text-[11px] text-emerald-100/65">
              Ej: Para recibir R$ 100 envían {formatCurrencyNumber((parseFloat(tasaVeBr) || 0) * 100, 2)} Bs
            </span>
          </div>
        </div>
      </div>

      {/* 2. ASISTENTE INTELIGENTE DE MARGEN (10%) */}
      <div className="glass-card rounded-3xl border-[#f7d774]/40 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7d774]/20 text-[#f7d774]">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Asistente Privado de Margen P2P
              </h3>
              <p className="text-xs text-emerald-100/70">
                Calcula tus tasas sugeridas cruzando USDT/VES y USDT/BRL en tiempo real.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRefreshMarket()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37]/35 bg-[#041f15] px-3 py-2 text-xs font-bold text-[#f7d774] hover:border-[#f7d774]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshingMarket ? 'animate-spin' : ''}`} />
            <span>Actualizar P2P</span>
          </button>
        </div>

        {/* Referencias base en vivo */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#031710]/80 p-3">
            <span className="text-[10px] font-bold uppercase text-emerald-200/65">USDT / VES</span>
            <div className="mt-0.5 text-sm font-extrabold text-white tabular-nums">
              {formatCurrencyNumber(market.usdtVes, 2)} Bs
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#031710]/80 p-3">
            <span className="text-[10px] font-bold uppercase text-emerald-200/65">USDT / BRL</span>
            <div className="mt-0.5 text-sm font-extrabold text-white tabular-nums">
              R$ {formatCurrencyNumber(market.usdtBrl, 4)}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#031710]/80 p-3">
            <span className="text-[10px] font-bold uppercase text-emerald-200/65">Dólar BCV</span>
            <div className="mt-0.5 text-sm font-extrabold text-emerald-300 tabular-nums">
              {formatCurrencyNumber(market.usdBcv, 2)} Bs
            </div>
          </div>
          <div className="rounded-xl border border-[#d4af37]/30 bg-[#073524]/70 p-3">
            <span className="text-[10px] font-bold uppercase text-[#f7d774]">Paridad Pura</span>
            <div className="mt-0.5 text-sm font-extrabold text-[#f7d774] tabular-nums">
              {formatCurrencyNumber(suggestion.baseParityBsPerBrl, 2)} Bs/R$
            </div>
          </div>
        </div>

        {/* Controles de % Ganancia Objetivo y Spread P2P */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              % de Ganancia Objetivo (Default: 10%)
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="45"
              value={marginPct}
              onChange={(e) => setMarginPct(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-base font-bold text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-emerald-100">
              Spread Operativo P2P (%)
            </label>
            <input
              type="number"
              step="0.25"
              min="0"
              max="20"
              value={spreadPct}
              onChange={(e) => setSpreadPct(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-base font-bold text-white tabular-nums focus:border-[#f7d774] focus:outline-none"
            />
          </div>
        </div>

        {/* Resultado Sugerido + Botón Aplicar en 1 Toque */}
        <div className="mt-4 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-[#f7d774]/35 bg-[#041f15] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-6">
            <div>
              <span className="text-[11px] font-bold text-emerald-200/70">
                Sugerida BR ➔ VE
              </span>
              <div className="text-xl font-black text-[#f7d774] tabular-nums">
                {formatCurrencyNumber(suggestion.suggestedBrVe, 2)} Bs/R$
              </div>
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-200/70">
                Sugerida VE ➔ BR
              </span>
              <div className="text-xl font-black text-[#f7d774] tabular-nums">
                {formatCurrencyNumber(suggestion.suggestedVeBr, 2)} Bs/R$
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplySuggested}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#f7d774] bg-[#073524] px-4 py-3 text-xs font-extrabold text-[#f7d774] transition hover:bg-[#f7d774] hover:text-[#041f15]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Aplicar tasas sugeridas</span>
          </button>
        </div>

        {/* Opción de modo automático a futuro */}
        <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#031710]/60 px-4 py-3">
          <div>
            <span className="block text-xs font-bold text-white">
              Modo Automático Continuo (Opcional)
            </span>
            <span className="text-[11px] text-emerald-100/65">
              Déjalo apagado para mantener control manual. Si lo activas, la web aplicará las tasas sugeridas en automático.
            </span>
          </div>
          <input
            type="checkbox"
            checked={autoRateEnabled}
            onChange={(e) => setAutoRateEnabled(e.target.checked)}
            className="h-5 w-5 accent-[#f7d774]"
          />
        </label>
      </div>

      {/* 3. BANNER SUPERIOR OPCIONAL */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Megaphone className="h-5 w-5 text-[#f7d774]" />
            <div>
              <h3 className="text-base font-extrabold text-white">
                Aviso / Banner Superior Opcional
              </h3>
              <p className="text-xs text-emerald-100/70">
                Muestra una franja dorada destacada arriba de toda la página.
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={bannerEnabled}
            onChange={(e) => setBannerEnabled(e.target.checked)}
            className="h-5 w-5 accent-[#f7d774]"
          />
        </div>

        {bannerEnabled && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-emerald-100">
                Texto del aviso (Español)
              </label>
              <input
                type="text"
                value={bannerEs}
                onChange={(e) => setBannerEs(e.target.value)}
                placeholder="⚡ Súper tasa activa hoy — Envíos en 5 minutos"
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-100">
                Texto del aviso (Português)
              </label>
              <input
                type="text"
                value={bannerPt}
                onChange={(e) => setBannerPt(e.target.value)}
                placeholder="⚡ Super taxa ativa hoje — Envios em 5 minutos"
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#031710] px-3.5 py-2.5 text-sm text-white focus:border-[#f7d774] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#f7d774]/40 bg-[#073524] px-4 py-3 text-xs font-bold text-white sm:text-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#f7d774]" />
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="gold-btn flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-extrabold disabled:opacity-60"
      >
        <Save className="h-5 w-5" />
        <span>{saving ? 'Guardando cambios...' : 'Guardar Tasas y Estado'}</span>
      </button>
    </form>
  );
};
