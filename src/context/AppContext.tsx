import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { translations } from '../i18n/translations';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  DEFAULT_MONTHLY_LOGOS,
  DEFAULT_RECEIPTS,
  DEFAULT_SETTINGS,
  loadMonthlyLogos,
  loadReceipts,
  loadSiteSettings,
  resolveActiveBrand,
} from '../services/dataService';
import {
  calculateSuggestedOperationalRates,
  fetchLiveMarketRates,
  getInitialMarketRates,
} from '../services/exchangeRates';
import type {
  Language,
  MarketRates,
  MonthlyLogo,
  ReceiptItem,
  SiteSettings,
  TransferRoute,
} from '../types';

interface CalculatorPreset {
  route: TransferRoute;
  brlAmount: number;
  nonce: number;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof translations)[Language];
  route: TransferRoute;
  setRoute: (route: TransferRoute) => void;
  settings: SiteSettings;
  setSettingsState: React.Dispatch<React.SetStateAction<SiteSettings>>;
  monthlyLogos: MonthlyLogo[];
  setMonthlyLogosState: React.Dispatch<React.SetStateAction<MonthlyLogo[]>>;
  receipts: ReceiptItem[];
  setReceiptsState: React.Dispatch<React.SetStateAction<ReceiptItem[]>>;
  market: MarketRates;
  refreshMarketRates: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  activeLogoUrl: string;
  activeLogoMonth: number;
  seasonalEffect: 'snow' | 'confetti' | 'none';
  effectiveRates: {
    brVe: number;
    veBr: number;
  };
  calcPreset: CalculatorPreset | null;
  applyCalculatorPreset: (route: TransferRoute, brlAmount: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_STORAGE_KEY = 'rd_lang_pref';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangInternal] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'pt' || saved === 'es') return saved;
    } catch {
      // Default to Spanish (90% Venezuelan customer base)
    }
    return 'es';
  });

  const [route, setRoute] = useState<TransferRoute>('BR_VE');
  const [settings, setSettingsState] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [monthlyLogos, setMonthlyLogosState] = useState<MonthlyLogo[]>(DEFAULT_MONTHLY_LOGOS);
  const [receipts, setReceiptsState] = useState<ReceiptItem[]>(DEFAULT_RECEIPTS);
  const [market, setMarket] = useState<MarketRates>(() => getInitialMarketRates());
  const [calcPreset, setCalcPreset] = useState<CalculatorPreset | null>(null);

  const setLang = useCallback((nextLang: Language) => {
    setLangInternal(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      document.documentElement.lang = nextLang === 'pt' ? 'pt-BR' : 'es';
    } catch {
      // Ignore storage error
    }
  }, []);

  const refreshMarketRates = useCallback(async () => {
    const live = await fetchLiveMarketRates();
    setMarket(live);
  }, []);

  const refreshPublicData = useCallback(async () => {
    const [loadedSettings, loadedLogos, loadedReceipts] = await Promise.all([
      loadSiteSettings(),
      loadMonthlyLogos(),
      loadReceipts(),
    ]);
    setSettingsState(loadedSettings);
    setMonthlyLogosState(loadedLogos);
    setReceiptsState(loadedReceipts);
  }, []);

  useEffect(() => {
    void refreshPublicData();
    void refreshMarketRates();

    // Refrescar indicadores del mercado cada 3 minutos
    const interval = window.setInterval(() => {
      void refreshMarketRates();
    }, 180_000);

    // Suscripción en vivo a cambios de tasas en Supabase (si está configurado)
    let cleanupRealtime: (() => void) | undefined;
    if (isSupabaseConfigured && supabase) {
      const sb = supabase;
      const channel = sb
        .channel('public-settings-sync')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'site_settings' },
          () => {
            void refreshPublicData();
          }
        )
        .subscribe();
      cleanupRealtime = () => {
        void sb.removeChannel(channel);
      };
    }

    return () => {
      window.clearInterval(interval);
      cleanupRealtime?.();
    };
  }, [refreshMarketRates, refreshPublicData]);

  const brand = useMemo(
    () => resolveActiveBrand(settings, monthlyLogos),
    [settings, monthlyLogos]
  );

  // Si en el futuro activan auto_rate_enabled en Admin, usa el asistente automático; por defecto usa control manual
  const effectiveRates = useMemo(() => {
    if (settings.auto_rate_enabled) {
      const suggested = calculateSuggestedOperationalRates(
        market.usdtVes,
        market.usdtBrl,
        settings.target_margin_pct,
        settings.p2p_spread_pct
      );
      return {
        brVe: suggested.suggestedBrVe,
        veBr: suggested.suggestedVeBr,
      };
    }
    return {
      brVe: settings.tasa_br_ve,
      veBr: settings.tasa_ve_br,
    };
  }, [settings, market]);

  const applyCalculatorPreset = useCallback((targetRoute: TransferRoute, brlAmount: number) => {
    setRoute(targetRoute);
    setCalcPreset({
      route: targetRoute,
      brlAmount,
      nonce: Date.now(),
    });
    const el = document.getElementById('calculadora');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      t: translations[lang],
      route,
      setRoute,
      settings,
      setSettingsState,
      monthlyLogos,
      setMonthlyLogosState,
      receipts,
      setReceiptsState,
      market,
      refreshMarketRates,
      refreshPublicData,
      activeLogoUrl: brand.logoUrl,
      activeLogoMonth: brand.activeMonth,
      seasonalEffect: brand.seasonalEffect,
      effectiveRates,
      calcPreset,
      applyCalculatorPreset,
    }),
    [
      lang,
      setLang,
      route,
      settings,
      monthlyLogos,
      receipts,
      market,
      refreshMarketRates,
      refreshPublicData,
      brand,
      effectiveRates,
      calcPreset,
      applyCalculatorPreset,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return ctx;
}
