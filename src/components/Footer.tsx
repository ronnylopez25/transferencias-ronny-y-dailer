import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Lock, MessageCircle, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cleanWhatsappDigits } from '../utils/format';

export const Footer: React.FC = () => {
  const { t, settings, activeLogoUrl } = useApp();

  const ronnyUrl = `https://wa.me/${cleanWhatsappDigits(settings.whatsapp_ronny)}`;
  const dailerUrl = `https://wa.me/${cleanWhatsappDigits(settings.whatsapp_dailer)}`;
  const hasGroup = Boolean(settings.whatsapp_group_url?.trim());

  return (
    <footer className="relative border-t border-[#d4af37]/25 bg-[#02120c] pb-24 pt-14 text-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Marca y Eslogan */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <img
                src={activeLogoUrl}
                alt="Transferencias Ronny y Dailer"
                className="h-14 w-14 rounded-full border-2 border-[#f7d774] object-cover shadow-gold-glow"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
                }}
              />
              <div>
                <div className="text-lg font-extrabold text-white">
                  Transferencias Ronny y Dailer
                </div>
                <div className="text-xs font-bold text-[#f7d774]">
                  🇧🇷 Brasil ⇄ Venezuela 🇻🇪
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-emerald-100/75 sm:text-sm">
              {t.footer.tagline}
            </p>
          </div>

          {/* Contactos Directos WhatsApp */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
              {t.footer.contactsTitle}
            </h3>
            <div className="mt-4 space-y-2.5">
              <a
                href={dailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#041f15] px-3.5 py-2.5 text-xs font-bold text-white transition hover:border-[#f7d774]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <span>🇧🇷 Dailer (Brasil): +55 95 8104-7435</span>
              </a>
              <a
                href={ronnyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#041f15] px-3.5 py-2.5 text-xs font-bold text-white transition hover:border-[#f7d774]"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <span>🇻🇪 Ronny (Venezuela): +58 414-2047037</span>
              </a>
            </div>
          </div>

          {/* Redes Sociales y Comunidad */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#f7d774]">
              {t.footer.socialsTitle}
            </h3>
            <div className="mt-4 flex flex-col gap-2.5">
              {hasGroup ? (
                <a
                  href={settings.whatsapp_group_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  <Users className="h-4 w-4 text-emerald-300" />
                  <span>{t.footer.groupActive}</span>
                </a>
              ) : (
                <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white/45">
                  <Users className="h-4 w-4" />
                  <span>{t.footer.groupPending}</span>
                </span>
              )}

              <div className="flex items-center gap-2.5">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#041f15] px-3 py-2.5 text-xs font-bold text-white transition hover:border-[#f7d774] hover:text-[#f7d774]"
                  >
                    <Instagram className="h-4 w-4" />
                    <span>Instagram</span>
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#041f15] px-3 py-2.5 text-xs font-bold text-white transition hover:border-[#f7d774] hover:text-[#f7d774]"
                  >
                    <Facebook className="h-4 w-4" />
                    <span>Facebook</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Línea inferior + Candado Discreto a /admin */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-emerald-100/50">
          <p>
            © {new Date().getFullYear()} Transferencias Ronny y Dailer. {t.footer.rights}
          </p>

          <Link
            to="/admin"
            title={t.footer.adminAccess}
            aria-label={t.footer.adminAccess}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-emerald-100/40 transition hover:border-[#d4af37]/40 hover:text-[#f7d774]"
          >
            <Lock className="h-3 w-3" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
