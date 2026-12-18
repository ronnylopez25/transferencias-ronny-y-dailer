import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Calendar,
  Image,
  KeyRound,
  Lock,
  LogOut,
  Settings2,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { AdminLogosTab } from '../components/admin/AdminLogosTab';
import { AdminRatesTab } from '../components/admin/AdminRatesTab';
import { AdminReceiptsTab } from '../components/admin/AdminReceiptsTab';
import { AdminRulesTab } from '../components/admin/AdminRulesTab';
import { AdminVaultTab } from '../components/admin/AdminVaultTab';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type AdminTabId = 'rates' | 'logos' | 'rules' | 'vault' | 'receipts';

const PARTNER_EMAIL_MAP: Record<string, string> = {
  ronny: 'ronny@ronnyydailer.app',
  dailer: 'dailer@ronnyydailer.app',
};

const LOCAL_FALLBACK_CREDENTIALS: Record<string, string> = {
  ronny: 'Ronny2026$RD',
  dailer: 'Dailer2026$RD',
};

function resolveAuthEmail(usernameOrEmail: string): string {
  const clean = usernameOrEmail.trim().toLowerCase();
  if (PARTNER_EMAIL_MAP[clean]) {
    return PARTNER_EMAIL_MAP[clean];
  }
  if (clean.includes('@')) {
    return clean;
  }
  return `${clean}@ronnyydailer.app`;
}

function formatPartnerDisplayName(emailOrUser: string | undefined): string {
  if (!emailOrUser) return 'Socio';
  const lower = emailOrUser.toLowerCase();
  if (lower.startsWith('ronny')) return 'Ronny 🇻🇪';
  if (lower.startsWith('dailer')) return 'Dailer 🇧🇷';
  return emailOrUser;
}

export const AdminPage: React.FC = () => {
  const { activeLogoUrl } = useApp();

  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [localPartner, setLocalPartner] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('rd_local_partner');
    } catch {
      return null;
    }
  });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTabId>('rates');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setCheckingAuth(false);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setCheckingAuth(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setAuthError(null);

    const cleanUser = username.trim().toLowerCase();

    if (!isSupabaseConfigured || !supabase) {
      const expectedPass = LOCAL_FALLBACK_CREDENTIALS[cleanUser];
      if (expectedPass && password === expectedPass) {
        setLocalPartner(cleanUser);
        try {
          sessionStorage.setItem('rd_local_partner', cleanUser);
        } catch {
          // ignore
        }
      } else {
        setAuthError('Nombre de socio o clave incorrectos.');
      }
      setSigningIn(false);
      return;
    }

    const mappedEmail = resolveAuthEmail(username);
    const { error } = await supabase.auth.signInWithPassword({
      email: mappedEmail,
      password,
    });

    if (error) {
      setAuthError('Nombre de socio o clave incorrectos.');
    }
    setSigningIn(false);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setLocalPartner(null);
    try {
      sessionStorage.removeItem('rd_local_partner');
    } catch {
      // ignore
    }
  };

  const isAuthenticated = isSupabaseConfigured
    ? Boolean(session?.user)
    : Boolean(localPartner);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#041f15] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#f7d774] border-t-transparent" />
          <p className="mt-3 text-xs font-semibold text-emerald-100/75">
            Verificando sesión segura...
          </p>
        </div>
      </div>
    );
  }

  // PANTALLA DE LOGIN POR NOMBRE DE SOCIO (RONNY / DAILER) + CLAVE
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#041f15] px-4 py-10 text-white">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-emerald-100/75 transition hover:text-[#f7d774]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a la página pública</span>
          </Link>

          <div className="glass-card-bright rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <img
                src={activeLogoUrl}
                alt="Ronny y Dailer"
                className="h-16 w-16 rounded-full border-2 border-[#f7d774] object-cover shadow-gold-glow"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
                }}
              />
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#041f15] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#f7d774]">
                <Lock className="h-3 w-3" />
                Acceso Privado Socios
              </span>
              <h1 className="mt-2 text-xl font-extrabold text-white">
                Panel Ronny y Dailer
              </h1>
              <p className="mt-1 text-xs text-emerald-100/70">
                Ingresa tu nombre (<strong>Ronny</strong> o <strong>Dailer</strong>) y tu clave privada.
              </p>
            </div>

            <form onSubmit={(e) => void handleLogin(e)} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-emerald-100">
                  Usuario
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUsername('Ronny')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                      username.trim().toLowerCase() === 'ronny'
                        ? 'border-[#f7d774] bg-[#0a4630] text-[#f7d774]'
                        : 'border-white/10 bg-[#031710]/70 text-emerald-100/75 hover:text-white'
                    }`}
                  >
                    <span>🇻🇪 Ronny</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUsername('Dailer')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold transition ${
                      username.trim().toLowerCase() === 'dailer'
                        ? 'border-[#f7d774] bg-[#0a4630] text-[#f7d774]'
                        : 'border-white/10 bg-[#031710]/70 text-emerald-100/75 hover:text-white'
                    }`}
                  >
                    <span>🇧🇷 Dailer</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Escribe Ronny o Dailer"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#031710] px-4 py-3 text-sm font-semibold text-white focus:border-[#f7d774] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-100">
                  Clave de acceso
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#031710] px-4 py-3 text-sm text-white focus:border-[#f7d774] focus:outline-none"
                />
              </div>

              {authError && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="gold-btn flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold"
              >
                <KeyRound className="h-4 w-4" />
                <span>{signingIn ? 'Verificando...' : 'Entrar al Panel'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const partnerLabel = formatPartnerDisplayName(
    session?.user?.email || localPartner || undefined
  );

  // DASHBOARD AUTENTICADO (Optimizado Mobile-First para Ronny y Dailer)
  const tabs: { id: AdminTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'rates', label: 'Tasas y Margen', icon: TrendingUp },
    { id: 'vault', label: 'Bóveda Cobro', icon: Lock },
    { id: 'logos', label: 'Logos 12 Meses', icon: Calendar },
    { id: 'rules', label: 'Redes y Reglas', icon: Settings2 },
    { id: 'receipts', label: 'Comprobantes', icon: Image },
  ];

  return (
    <div className="min-h-screen bg-[#041f15] pb-16 text-white">
      {/* Topbar del Dashboard */}
      <header className="sticky top-0 z-30 border-b border-[#d4af37]/25 bg-[#031710]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={activeLogoUrl}
              alt="Logo"
              className="h-10 w-10 rounded-full border border-[#f7d774] object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/media/logo-corporativo.svg';
              }}
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold text-white sm:text-base">
                  Admin • Ronny y Dailer
                </h1>
                {!isSupabaseConfigured && (
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    Modo Local
                  </span>
                )}
              </div>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                <UserCheck className="h-3 w-3" />
                <span>Socio activo: {partnerLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37]/35 bg-[#073524] px-3 py-2 text-xs font-bold text-[#f7d774] transition hover:border-[#f7d774]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ver Web</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-emerald-100 transition hover:bg-rose-500/20 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* Navegación de Pestañas Mobile-First */}
        <div className="mx-auto max-w-5xl overflow-x-auto px-4 pb-3 sm:px-6">
          <div className="flex w-max min-w-full gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-gradient-to-r from-[#f7d774] to-[#d4af37] text-[#041f15] shadow-gold-glow'
                      : 'border border-white/10 bg-[#041f15] text-emerald-100/80 hover:border-[#d4af37]/40 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Contenido de la Pestaña Activa */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        {activeTab === 'rates' && <AdminRatesTab />}
        {activeTab === 'vault' && <AdminVaultTab />}
        {activeTab === 'logos' && <AdminLogosTab />}
        {activeTab === 'rules' && <AdminRulesTab />}
        {activeTab === 'receipts' && <AdminReceiptsTab />}
      </main>
    </div>
  );
};

export default AdminPage;
