import React, { useState } from 'react';
import { Download, Globe, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePwaInstall } from '../hooks/usePwaInstall';

export const Navbar: React.FC = () => {
  const { lang, setLang, t, settings, activeLogoUrl } = useApp();
  const { canInstall, promptInstall } = usePwaInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#calculadora', label: t.nav.calculator },
    { href: '#tablas', label: t.nav.tables },
    { href: '#como-funciona', label: t.nav.howItWorks },
    { href: '#confianza', label: t.nav.trust },
    { href: '#faq', label: t.nav.faq },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#d4af37]/20 bg-[#041f15]/95 md:bg-[#041f15]/85 md:backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Marca + Logo Mensual Activo */}
        <a
          href="#inicio"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#f7d774] bg-[#073524] shadow-gold-glow transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
            <img
              src={activeLogoUrl}
              alt="Transferencias Ronny y Dailer"
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
              }}
            />
          </div>
          <div className="leading-tight">
            <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#f7d774]">
              Transferencias
            </span>
            <span className="block text-base font-extrabold tracking-tight text-white sm:text-lg">
              Ronny y Dailer
            </span>
          </div>
        </a>

        {/* Navegación Desktop */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-emerald-100/80 transition hover:text-[#f7d774]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Controles: Estado en Vivo + Selector ES/PT + PWA */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Insignia en vivo controlable desde Admin */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:text-xs ${
              settings.is_open
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
            }`}
          >
            <span aria-hidden="true">{settings.is_open ? '🟢' : '🌙'}</span>
            <span className="hidden xs:inline sm:inline">
              {settings.is_open ? t.nav.openNow : t.nav.closedNow}
            </span>
          </div>

          {/* Botón rápido de cambio de idioma ES / PT */}
          <button
            type="button"
            onClick={() => setLang(lang === 'es' ? 'pt' : 'es')}
            aria-label="Cambiar idioma Español / Português"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/45 bg-[#073524]/90 px-3 py-1.5 text-xs font-extrabold text-[#f7d774] shadow-sm transition hover:border-[#f7d774] hover:bg-[#0a4630]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === 'es' ? 'ES' : 'PT'}</span>
            <span className="text-emerald-200/50">/</span>
            <span className="text-emerald-100/70">{lang === 'es' ? 'PT' : 'ES'}</span>
          </button>

          {/* Botón Instalar PWA cuando está disponible */}
          {canInstall && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f7d774] to-[#d4af37] px-3 py-1.5 text-xs font-extrabold text-[#041f15] shadow-gold-glow transition hover:brightness-105 md:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              {t.nav.installApp}
            </button>
          )}

          {/* Botón Menú Móvil */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#073524]/80 text-[#f7d774] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {mobileMenuOpen && (
        <div className="border-t border-[#d4af37]/20 bg-[#041f15]/98 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-50 transition hover:bg-[#073524] hover:text-[#f7d774]"
              >
                {link.label}
              </a>
            ))}
            {canInstall && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void promptInstall();
                }}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl gold-btn px-4 py-2.5 text-sm"
              >
                <Download className="h-4 w-4" />
                {t.nav.installApp}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
