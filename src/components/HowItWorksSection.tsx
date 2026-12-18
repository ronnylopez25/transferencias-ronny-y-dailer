import React from 'react';
import { Calculator, MessageCircle, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TiltCard } from './TiltCard';

export const HowItWorksSection: React.FC = () => {
  const { t } = useApp();

  const steps = [
    {
      num: '01',
      icon: Calculator,
      title: t.steps.step1Title,
      desc: t.steps.step1Desc,
    },
    {
      num: '02',
      icon: MessageCircle,
      title: t.steps.step2Title,
      desc: t.steps.step2Desc,
    },
    {
      num: '03',
      icon: Zap,
      title: t.steps.step3Title,
      desc: t.steps.step3Desc,
    },
  ];

  return (
    <section
      id="como-funciona"
      className="relative border-y border-[#d4af37]/20 bg-[#031710]/60 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#073524]/80 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
            ✨ {t.steps.badge}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t.steps.title}
          </h2>
          <p className="mt-2 text-sm text-emerald-100/80 sm:text-base">
            {t.steps.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <TiltCard
                key={step.num}
                maxTilt={10}
                className="glass-card group rounded-3xl p-6 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f7d774]/45 bg-gradient-to-br from-[#f7d774]/20 to-[#073524] text-[#f7d774] shadow-gold-glow transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="text-4xl font-black tracking-tighter text-[#d4af37]/25 tabular-nums transition group-hover:text-[#f7d774]/45">
                    {step.num}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-extrabold text-white">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/75">
                  {step.desc}
                </p>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};
