import type { MonthlyLogo, ReceiptItem, SiteSettings } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const hasPublicSupabaseEnv = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('tu-proyecto.supabase.co')
);

const LS_SETTINGS_KEY = 'rd_site_settings_v1';
const LS_LOGOS_KEY = 'rd_monthly_logos_v1';
const LS_RECEIPTS_KEY = 'rd_receipts_v1';

export const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  tasa_br_ve: 175,
  tasa_ve_br: 215,
  auto_rate_enabled: false,
  target_margin_pct: 10,
  p2p_spread_pct: 1.5,
  is_open: true,
  banner_enabled: false,
  banner_text_es: '⚡ Tasas especiales actualizadas — Envíos inmediatos PIX ⇄ Pago Móvil',
  banner_text_pt: '⚡ Taxas especiais atualizadas — Envios imediatos PIX ⇄ Pago Móvil',
  min_amount_brl: 5,
  schedule_es: 'Todos los días (Lunes a Domingo)',
  schedule_pt: 'Todos os dias (Segunda a Domingo)',
  delivery_time_es: '5 a 15 minutos',
  delivery_time_pt: '5 a 15 minutos',
  whatsapp_ronny: '584142047037',
  whatsapp_dailer: '559581047435',
  whatsapp_group_url: '',
  instagram_url: 'https://www.instagram.com/ronny.lopez.5201/',
  facebook_url: 'https://www.facebook.com/profile.php?id=61593571703663',
  logo_mode: 'auto',
  pinned_logo_month: 12,
  seasonal_effects_enabled: true,
  updated_at: new Date().toISOString(),
};

export const DEFAULT_MONTHLY_LOGOS: MonthlyLogo[] = MONTH_NAMES_ES.map((label, idx) => ({
  month: idx + 1,
  logo_url: idx + 1 === 12 ? '/media/logo-diciembre-sm.webp' : '',
  label_es: label,
}));

function buildProofSvgDataUrl(params: {
  refCode: string;
  routeText: string;
  sentText: string;
  receivedText: string;
  bankText: string;
  minutes: number;
}): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 480 600">
    <rect width="480" height="600" rx="28" fill="#062c1e"/>
    <rect x="12" y="12" width="456" height="576" rx="22" fill="none" stroke="#d4af37" stroke-opacity="0.45" stroke-width="2"/>
    <circle cx="240" cy="86" r="34" fill="#10b981" fill-opacity="0.18" stroke="#34d399" stroke-width="2.5"/>
    <path d="M225 86 L236 97 L257 75" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="240" y="150" text-anchor="middle" fill="#f7d774" font-family="sans-serif" font-size="15" font-weight="700" letter-spacing="2">OPERACIÓN VERIFICADA</text>
    <text x="240" y="178" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="21" font-weight="800">Ronny y Dailer</text>
    <rect x="38" y="206" width="404" height="284" rx="18" fill="#031710" fill-opacity="0.72" stroke="#d4af37" stroke-opacity="0.25"/>
    <text x="64" y="248" fill="#9ca3af" font-family="sans-serif" font-size="13">Ruta</text>
    <text x="416" y="248" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="15" font-weight="700">${params.routeText}</text>
    <text x="64" y="304" fill="#9ca3af" font-family="sans-serif" font-size="13">Monto enviado</text>
    <text x="416" y="304" text-anchor="end" fill="#e5e7eb" font-family="sans-serif" font-size="17" font-weight="700">${params.sentText}</text>
    <text x="64" y="362" fill="#9ca3af" font-family="sans-serif" font-size="13">Monto acreditado</text>
    <text x="416" y="362" text-anchor="end" fill="#f7d774" font-family="sans-serif" font-size="20" font-weight="800">${params.receivedText}</text>
    <text x="64" y="420" fill="#9ca3af" font-family="sans-serif" font-size="13">Destino</text>
    <text x="416" y="420" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="600">${params.bankText}</text>
    <text x="64" y="460" fill="#9ca3af" font-family="sans-serif" font-size="13">Tiempo de entrega</text>
    <text x="416" y="460" text-anchor="end" fill="#34d399" font-family="sans-serif" font-size="14" font-weight="700">⚡ ${params.minutes} minutos</text>
    <text x="240" y="535" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="12">Comprobante protegido • Datos sensibles ocultos</text>
    <text x="240" y="558" text-anchor="middle" fill="#d4af37" font-family="sans-serif" font-size="12" font-weight="600">REF #${params.refCode}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_RECEIPTS: ReceiptItem[] = [
  {
    id: 'seed-1',
    title: 'PIX Nubank ➔ Pago Móvil BDV',
    route: 'BR_VE',
    amount_label: 'R$ 200,00 ➔ 35.000,00 Bs',
    delivery_minutes: 6,
    image_url: buildProofSvgDataUrl({
      refCode: 'RD-84920',
      routeText: 'Brasil ➔ Venezuela',
      sentText: 'R$ 200,00 (PIX)',
      receivedText: '35.000,00 Bs',
      bankText: 'Pago Móvil • Banco de Venezuela',
      minutes: 6,
    }),
    created_at: new Date().toISOString(),
  },
  {
    id: 'seed-2',
    title: 'PIX Itaú ➔ Banesco Pago Móvil',
    route: 'BR_VE',
    amount_label: 'R$ 350,00 ➔ 61.250,00 Bs',
    delivery_minutes: 8,
    image_url: buildProofSvgDataUrl({
      refCode: 'RD-84951',
      routeText: 'Brasil ➔ Venezuela',
      sentText: 'R$ 350,00 (PIX)',
      receivedText: '61.250,00 Bs',
      bankText: 'Pago Móvil • Banesco',
      minutes: 8,
    }),
    created_at: new Date().toISOString(),
  },
  {
    id: 'seed-3',
    title: 'Pago Móvil Mercantil ➔ PIX Nubank',
    route: 'VE_BR',
    amount_label: '32.250,00 Bs ➔ R$ 150,00',
    delivery_minutes: 9,
    image_url: buildProofSvgDataUrl({
      refCode: 'RD-85014',
      routeText: 'Venezuela ➔ Brasil',
      sentText: '32.250,00 Bs',
      receivedText: 'R$ 150,00 (PIX)',
      bankText: 'PIX Inmediato • Nubank',
      minutes: 9,
    }),
    created_at: new Date().toISOString(),
  },
  {
    id: 'seed-4',
    title: 'PIX Bradesco ➔ Provincial',
    route: 'BR_VE',
    amount_label: 'R$ 100,00 ➔ 17.500,00 Bs',
    delivery_minutes: 5,
    image_url: buildProofSvgDataUrl({
      refCode: 'RD-85079',
      routeText: 'Brasil ➔ Venezuela',
      sentText: 'R$ 100,00 (PIX)',
      receivedText: '17.500,00 Bs',
      bankText: 'Pago Móvil • BBVA Provincial',
      minutes: 5,
    }),
    created_at: new Date().toISOString(),
  },
];

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore
  }
}

async function fetchSupabaseRest<T>(path: string, timeoutMs = 4500): Promise<T | null> {
  if (!hasPublicSupabaseEnv) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
      signal: controller.signal,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function mergeLogosWithDefaults(items: MonthlyLogo[]): MonthlyLogo[] {
  const map = new Map<number, MonthlyLogo>();
  for (const def of DEFAULT_MONTHLY_LOGOS) {
    map.set(def.month, { ...def });
  }
  for (const item of items) {
    if (item.month >= 1 && item.month <= 12) {
      map.set(item.month, {
        month: item.month,
        label_es: item.label_es || MONTH_NAMES_ES[item.month - 1],
        logo_url:
          item.logo_url === '/media/logo-diciembre.jpg'
            ? '/media/logo-diciembre-sm.webp'
            : item.logo_url || (item.month === 12 ? '/media/logo-diciembre-sm.webp' : ''),
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.month - b.month);
}

/**
 * Lecturas públicas 100% livianas con fetch() nativo (0 KB de SDK de Supabase en el bundle inicial).
 */
export async function loadPublicSiteSettings(): Promise<SiteSettings> {
  const localSettings = {
    ...DEFAULT_SETTINGS,
    ...readLocal<Partial<SiteSettings>>(LS_SETTINGS_KEY, {}),
  };

  const rows = await fetchSupabaseRest<SiteSettings[]>('site_settings?id=eq.1&select=*');
  const data = rows?.[0];
  if (!data) return localSettings;

  const normalized: SiteSettings = {
    ...DEFAULT_SETTINGS,
    ...data,
    tasa_br_ve: Number(data.tasa_br_ve) || DEFAULT_SETTINGS.tasa_br_ve,
    tasa_ve_br: Number(data.tasa_ve_br) || DEFAULT_SETTINGS.tasa_ve_br,
    target_margin_pct: Number(data.target_margin_pct ?? DEFAULT_SETTINGS.target_margin_pct),
    p2p_spread_pct: Number(data.p2p_spread_pct ?? DEFAULT_SETTINGS.p2p_spread_pct),
    min_amount_brl: Number(data.min_amount_brl) || DEFAULT_SETTINGS.min_amount_brl,
    pinned_logo_month: Number(data.pinned_logo_month) || 12,
  };

  writeLocal(LS_SETTINGS_KEY, normalized);
  return normalized;
}

export async function loadPublicMonthlyLogos(): Promise<MonthlyLogo[]> {
  const localLogos = readLocal<MonthlyLogo[]>(LS_LOGOS_KEY, DEFAULT_MONTHLY_LOGOS);
  const rows = await fetchSupabaseRest<MonthlyLogo[]>('monthly_logos?select=*&order=month.asc');
  if (!rows || rows.length === 0) return mergeLogosWithDefaults(localLogos);

  const merged = mergeLogosWithDefaults(rows);
  writeLocal(LS_LOGOS_KEY, merged);
  return merged;
}

export async function loadPublicReceipts(): Promise<ReceiptItem[]> {
  const localReceipts = readLocal<ReceiptItem[]>(LS_RECEIPTS_KEY, DEFAULT_RECEIPTS);
  const rows = await fetchSupabaseRest<ReceiptItem[]>('receipts?select=*&order=created_at.desc');
  if (!rows || rows.length === 0) return localReceipts;
  return rows;
}

export function resolveActiveBrand(
  settings: SiteSettings,
  logos: MonthlyLogo[]
): {
  activeMonth: number;
  logoUrl: string;
  seasonalEffect: 'snow' | 'confetti' | 'none';
} {
  const currentMonth = new Date().getMonth() + 1;
  const targetMonth =
    settings.logo_mode === 'manual' ? settings.pinned_logo_month : currentMonth;

  const entry = logos.find((l) => l.month === targetMonth);
  let logoUrl = entry?.logo_url?.trim() || '';

  if (logoUrl === '/media/logo-diciembre.jpg') {
    logoUrl = '/media/logo-diciembre-sm.webp';
  }

  if (!logoUrl) {
    logoUrl = targetMonth === 12 ? '/media/logo-diciembre-sm.webp' : '/media/logo-corporativo.svg';
  }

  let seasonalEffect: 'snow' | 'confetti' | 'none' = 'none';
  if (settings.seasonal_effects_enabled) {
    if (targetMonth === 12) {
      seasonalEffect = 'snow';
    } else if (targetMonth === 1) {
      seasonalEffect = 'confetti';
    }
  }

  return {
    activeMonth: targetMonth,
    logoUrl,
    seasonalEffect,
  };
}
