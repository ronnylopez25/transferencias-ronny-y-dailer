import React, { useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Eye,
  ShieldAlert,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ReceiptItem } from '../types';
import { TiltCard } from './TiltCard';

const BRAZIL_BANKS = [
  { name: 'PIX Instantâneo', badge: '⚡ PIX', color: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200' },
  { name: 'Nubank', badge: '🟣 Nu', color: 'border-purple-400/40 bg-purple-500/15 text-purple-200' },
  { name: 'Itaú', badge: '🟠 Itaú', color: 'border-orange-400/40 bg-orange-500/15 text-orange-200' },
  { name: 'Bradesco', badge: '🔴 Bradesco', color: 'border-rose-400/40 bg-rose-500/15 text-rose-200' },
  { name: 'Banco do Brasil', badge: '🟡 BB', color: 'border-yellow-400/40 bg-yellow-500/15 text-yellow-200' },
  { name: 'Caixa & Todos', badge: '🔵 Caixa +', color: 'border-sky-400/40 bg-sky-500/15 text-sky-200' },
];

const VENEZUELA_BANKS = [
  { name: 'Pago Móvil Interbancario', badge: '📲 Pago Móvil', color: 'border-[#f7d774]/50 bg-[#d4af37]/15 text-[#f7d774]' },
  { name: 'Banco de Venezuela', badge: '🇻🇪 BDV', color: 'border-red-400/40 bg-red-500/15 text-red-200' },
  { name: 'Banesco', badge: '🟢 Banesco', color: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200' },
  { name: 'Mercantil', badge: '🔵 Mercantil', color: 'border-blue-400/40 bg-blue-500/15 text-blue-200' },
  { name: 'BBVA Provincial', badge: '🔷 Provincial', color: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200' },
  { name: 'BNC y Banca Nacional', badge: '🏛️ Todos', color: 'border-amber-400/40 bg-amber-500/15 text-amber-200' },
];

export const TrustAndReceiptsSection: React.FC = () => {
  const { lang, t, settings, receipts } = useApp();
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptItem | null>(null);

  const stats = [
    {
      icon: Clock,
      value: lang === 'pt' ? settings.delivery_time_pt : settings.delivery_time_es,
      label: t.trust.statDeliveryLabel,
    },
    {
      icon: CalendarCheck2,
      value: lang === 'pt' ? settings.schedule_pt : settings.schedule_es,
      label: t.trust.statScheduleLabel,
    },
    {
      icon: Wallet,
      value: `R$ ${settings.min_amount_brl}`,
      label: t.trust.statMinLabel,
    },
  ];

  return (
    <section id="confianza" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Encabezado */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#073524]/80 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
            🛡️ {t.trust.badge}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t.trust.title}
          </h2>
          <p className="mt-2 text-sm text-emerald-100/80 sm:text-base">
            {t.trust.subtitle}
          </p>
        </div>

        {/* Contadores de Confianza */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {stats.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.label}
                className="glass-card flex items-center gap-4 rounded-2xl p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#f7d774]/40 bg-[#073524] text-[#f7d774]">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-lg font-extrabold text-white tabular-nums sm:text-xl">
                    {st.value}
                  </div>
                  <div className="text-xs font-medium text-emerald-100/70">
                    {st.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Badges Visuales de Bancos y Métodos Aceptados */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="glass-card rounded-3xl p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-white">
              <span>🇧🇷</span>
              <span>{t.trust.banksBrTitle}</span>
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {BRAZIL_BANKS.map((bank) => (
                <div
                  key={bank.name}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${bank.color}`}
                >
                  <span>{bank.badge}</span>
                  <span className="text-white/90">{bank.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-white">
              <span>🇻🇪</span>
              <span>{t.trust.banksVeTitle}</span>
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {VENEZUELA_BANKS.map((bank) => (
                <div
                  key={bank.name}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${bank.color}`}
                >
                  <span>{bank.badge}</span>
                  <span className="text-white/90">{bank.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Aviso Público Anti-Fraude (sin CPF ni cuentas expuestas) */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#d4af37]/35 bg-[#031710]/85 p-4 text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#f7d774]" />
          <p>{t.trust.privacyVaultCallout}</p>
        </div>

        {/* Galería / Carrusel de Comprobantes Exitosos */}
        <div className="mt-14">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                {t.trust.receiptsTitle}
              </h3>
              <p className="text-xs text-emerald-100/70 sm:text-sm">
                {t.trust.receiptsSub}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              100% Operaciones Reales
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {receipts.map((item) => (
              <TiltCard
                key={item.id}
                maxTilt={7}
                className="glass-card group flex flex-col overflow-hidden rounded-3xl"
              >
                <div
                  onClick={() => setSelectedReceipt(item)}
                  className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-[#031710]"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7d774] px-3.5 py-1.5 text-xs font-extrabold text-[#041f15]">
                      <Eye className="h-3.5 w-3.5" />
                      Ver comprobante
                    </span>
                  </div>
                  <span className="absolute left-3 top-3 rounded-full border border-emerald-400/40 bg-[#041f15]/90 px-2.5 py-1 text-[10px] font-extrabold text-emerald-300">
                    ⚡ {item.delivery_minutes} min
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#f7d774]">
                      {item.route === 'BR_VE' ? '🇧🇷 Brasil ➔ Venezuela 🇻🇪' : '🇻🇪 Venezuela ➔ Brasil 🇧🇷'}
                    </span>
                    <h4 className="mt-1 text-sm font-bold text-white">
                      {item.title}
                    </h4>
                  </div>
                  {item.amount_label && (
                    <p className="mt-2 text-xs font-semibold text-emerald-200/80 tabular-nums">
                      {item.amount_label}
                    </p>
                  )}
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Lightbox para ampliar comprobante */}
      {selectedReceipt && (
        <div
          onClick={() => setSelectedReceipt(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-3xl border border-[#f7d774]/45 bg-[#041f15] p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              aria-label="Cerrar"
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#041f15]/90 text-white ring-1 ring-[#f7d774]/50 transition hover:bg-[#f7d774] hover:text-[#041f15]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={selectedReceipt.image_url}
              alt={selectedReceipt.title}
              className="max-h-[75vh] w-full rounded-2xl object-contain"
            />
            <div className="px-2 pb-1 pt-3 text-center">
              <div className="text-sm font-extrabold text-white">
                {selectedReceipt.title}
              </div>
              {selectedReceipt.amount_label && (
                <div className="text-xs font-semibold text-[#f7d774] tabular-nums">
                  {selectedReceipt.amount_label}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
