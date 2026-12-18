import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const FaqSection: React.FC = () => {
  const { lang, t, settings } = useApp();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const interpolate = (text: string): string => {
    const schedule = lang === 'pt' ? settings.schedule_pt : settings.schedule_es;
    const delivery = lang === 'pt' ? settings.delivery_time_pt : settings.delivery_time_es;
    return text
      .replace('{min}', String(settings.min_amount_brl))
      .replace('{delivery}', delivery)
      .replace('{schedule}', schedule);
  };

  return (
    <section
      id="faq"
      className="relative border-t border-[#d4af37]/20 bg-[#031710]/55 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#073524]/80 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
            <HelpCircle className="h-3.5 w-3.5" />
            {t.faq.badge}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t.faq.title}
          </h2>
          <p className="mt-2 text-sm text-emerald-100/80 sm:text-base">
            {t.faq.subtitle}
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {t.faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border transition ${
                  isOpen
                    ? 'border-[#f7d774]/55 bg-[#073524]/85 shadow-gold-glow'
                    : 'border-[#d4af37]/20 bg-[#041f15]/75 hover:border-[#d4af37]/45'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-white sm:text-base">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#f7d774] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-5 pb-4 pt-3 text-xs leading-relaxed text-emerald-100/80 sm:text-sm">
                    {interpolate(item.a)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
