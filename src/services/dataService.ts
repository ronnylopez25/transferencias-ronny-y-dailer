import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  MonthlyLogo,
  PaymentVaultItem,
  ReceiptItem,
  SiteSettings,
} from '../types';

const LS_SETTINGS_KEY = 'rd_site_settings_v1';
const LS_LOGOS_KEY = 'rd_monthly_logos_v1';
const LS_RECEIPTS_KEY = 'rd_receipts_v1';
const LS_VAULT_KEY = 'rd_private_vault_demo_v1';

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

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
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
  logo_url: idx + 1 === 12 ? '/media/logo-diciembre.jpg' : '',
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
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#083b28"/>
        <stop offset="100%" stop-color="#041f15"/>
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f7d774"/>
        <stop offset="100%" stop-color="#d4af37"/>
      </linearGradient>
    </defs>
    <rect width="480" height="600" rx="28" fill="url(#bg)"/>
    <rect x="12" y="12" width="456" height="576" rx="22" fill="none" stroke="url(#gold)" stroke-opacity="0.45" stroke-width="2"/>
    <circle cx="240" cy="86" r="34" fill="#10b981" fill-opacity="0.18" stroke="#34d399" stroke-width="2.5"/>
    <path d="M225 86 L236 97 L257 75" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="240" y="150" text-anchor="middle" fill="#f7d774" font-family="Inter, sans-serif" font-size="15" font-weight="700" letter-spacing="2">OPERACIÓN VERIFICADA</text>
    <text x="240" y="178" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="21" font-weight="800">Ronny y Dailer</text>
    <rect x="38" y="206" width="404" height="284" rx="18" fill="#031710" fill-opacity="0.72" stroke="#d4af37" stroke-opacity="0.25"/>
    <text x="64" y="248" fill="#9ca3af" font-family="Inter, sans-serif" font-size="13">Ruta</text>
    <text x="416" y="248" text-anchor="end" fill="#ffffff" font-family="Inter, sans-serif" font-size="15" font-weight="700">${params.routeText}</text>
    <line x1="64" y1="268" x2="416" y2="268" stroke="#ffffff" stroke-opacity="0.08"/>
    <text x="64" y="304" fill="#9ca3af" font-family="Inter, sans-serif" font-size="13">Monto enviado</text>
    <text x="416" y="304" text-anchor="end" fill="#e5e7eb" font-family="Inter, sans-serif" font-size="17" font-weight="700">${params.sentText}</text>
    <line x1="64" y1="324" x2="416" y2="324" stroke="#ffffff" stroke-opacity="0.08"/>
    <text x="64" y="362" fill="#9ca3af" font-family="Inter, sans-serif" font-size="13">Monto acreditado</text>
    <text x="416" y="362" text-anchor="end" fill="#f7d774" font-family="Inter, sans-serif" font-size="20" font-weight="800">${params.receivedText}</text>
    <line x1="64" y1="384" x2="416" y2="384" stroke="#ffffff" stroke-opacity="0.08"/>
    <text x="64" y="420" fill="#9ca3af" font-family="Inter, sans-serif" font-size="13">Destino</text>
    <text x="416" y="420" text-anchor="end" fill="#ffffff" font-family="Inter, sans-serif" font-size="14" font-weight="600">${params.bankText}</text>
    <text x="64" y="460" fill="#9ca3af" font-family="Inter, sans-serif" font-size="13">Tiempo de entrega</text>
    <text x="416" y="460" text-anchor="end" fill="#34d399" font-family="Inter, sans-serif" font-size="14" font-weight="700">⚡ ${params.minutes} minutos</text>
    <text x="240" y="535" text-anchor="middle" fill="#9ca3af" font-family="Inter, sans-serif" font-size="12">Comprobante protegido • Datos sensibles ocultos por seguridad</text>
    <text x="240" y="558" text-anchor="middle" fill="#d4af37" font-family="Inter, sans-serif" font-size="12" font-weight="600">REF #${params.refCode}</text>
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

// Helpers de almacenamiento local para modo fallback / caché rápida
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
    // Ignore quota errors
  }
}

export async function loadSiteSettings(): Promise<SiteSettings> {
  const localSettings = {
    ...DEFAULT_SETTINGS,
    ...readLocal<Partial<SiteSettings>>(LS_SETTINGS_KEY, {}),
  };

  if (!isSupabaseConfigured || !supabase) {
    return localSettings;
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) {
    return localSettings;
  }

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

export async function saveSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await loadSiteSettings();
  const updated: SiteSettings = {
    ...current,
    ...patch,
    id: 1,
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('site_settings')
      .upsert(updated, { onConflict: 'id' });
    if (error) {
      throw new Error(error.message);
    }
  }

  writeLocal(LS_SETTINGS_KEY, updated);
  return updated;
}

export async function loadMonthlyLogos(): Promise<MonthlyLogo[]> {
  const localLogos = readLocal<MonthlyLogo[]>(LS_LOGOS_KEY, DEFAULT_MONTHLY_LOGOS);

  if (!isSupabaseConfigured || !supabase) {
    return mergeLogosWithDefaults(localLogos);
  }

  const { data, error } = await supabase
    .from('monthly_logos')
    .select('*')
    .order('month', { ascending: true });

  if (error || !data || data.length === 0) {
    return mergeLogosWithDefaults(localLogos);
  }

  const merged = mergeLogosWithDefaults(data as MonthlyLogo[]);
  writeLocal(LS_LOGOS_KEY, merged);
  return merged;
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
          item.logo_url ||
          (item.month === 12 ? '/media/logo-diciembre.jpg' : ''),
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.month - b.month);
}

export async function updateMonthlyLogo(month: number, logoUrl: string): Promise<MonthlyLogo[]> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('monthly_logos').upsert(
      {
        month,
        logo_url: logoUrl,
        label_es: MONTH_NAMES_ES[month - 1] || `Mes ${month}`,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'month' }
    );
    if (error) {
      throw new Error(error.message);
    }
  }

  const current = await loadMonthlyLogos();
  const next = current.map((item) =>
    item.month === month ? { ...item, logo_url: logoUrl } : item
  );
  writeLocal(LS_LOGOS_KEY, next);
  return next;
}

export async function uploadPublicAsset(
  bucket: 'logos' | 'receipts',
  file: File,
  prefix = 'asset'
): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    // En modo local sin Supabase convierte la imagen a DataURL para vista previa inmediata
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No se pudo leer la imagen localmente'));
      reader.readAsDataURL(file);
    });
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const cleanExt = ext.replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${cleanExt}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: true,
  });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function loadReceipts(): Promise<ReceiptItem[]> {
  const localReceipts = readLocal<ReceiptItem[]>(LS_RECEIPTS_KEY, DEFAULT_RECEIPTS);

  if (!isSupabaseConfigured || !supabase) {
    return localReceipts;
  }

  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return localReceipts;
  }

  if (!data || data.length === 0) {
    return DEFAULT_RECEIPTS;
  }

  return data as ReceiptItem[];
}

export async function addReceiptItem(input: {
  title: string;
  route: 'BR_VE' | 'VE_BR';
  amount_label: string;
  delivery_minutes: number;
  image_url: string;
}): Promise<ReceiptItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('receipts').insert([input]);
    if (error) {
      throw new Error(error.message);
    }
    return loadReceipts();
  }

  const current = readLocal<ReceiptItem[]>(LS_RECEIPTS_KEY, DEFAULT_RECEIPTS);
  const created: ReceiptItem = {
    id: `local-${Date.now()}`,
    ...input,
    created_at: new Date().toISOString(),
  };
  const next = [created, ...current];
  writeLocal(LS_RECEIPTS_KEY, next);
  return next;
}

export async function deleteReceiptItem(id: string): Promise<ReceiptItem[]> {
  if (isSupabaseConfigured && supabase && !id.startsWith('seed-')) {
    const { error } = await supabase.from('receipts').delete().eq('id', id);
    if (error) {
      throw new Error(error.message);
    }
    return loadReceipts();
  }

  const current = readLocal<ReceiptItem[]>(LS_RECEIPTS_KEY, DEFAULT_RECEIPTS);
  const next = current.filter((r) => r.id !== id);
  writeLocal(LS_RECEIPTS_KEY, next);
  return next;
}

// ============================================================================
// BÓVEDA PRIVADA DE DATOS DE COBRO — SOLO ACCESIBLE EN /admin AUTENTICADO
// ============================================================================
export async function loadPrivateVault(): Promise<PaymentVaultItem[]> {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      throw new Error('Acceso denegado: sesión no autenticada.');
    }

    const { data, error } = await supabase
      .from('payment_vault')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('updated_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data || []) as PaymentVaultItem[];
  }

  return readLocal<PaymentVaultItem[]>(LS_VAULT_KEY, []);
}

export async function upsertPrivateVaultItem(
  item: Partial<PaymentVaultItem> & { label: string; category: PaymentVaultItem['category'] }
): Promise<PaymentVaultItem[]> {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      throw new Error('Acceso denegado: sesión no autenticada.');
    }

    const payload = {
      ...(item.id ? { id: item.id } : {}),
      category: item.category,
      label: item.label,
      bank_name: item.bank_name || '',
      holder_name: item.holder_name || '',
      key_or_phone: item.key_or_phone || '',
      document_id: item.document_id || '',
      formatted_message: item.formatted_message || '',
      sort_order: item.sort_order ?? 0,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('payment_vault').upsert(payload);
    if (error) {
      throw new Error(error.message);
    }
    return loadPrivateVault();
  }

  const current = readLocal<PaymentVaultItem[]>(LS_VAULT_KEY, []);
  const now = new Date().toISOString();
  if (item.id) {
    const next = current.map((existing) =>
      existing.id === item.id
        ? {
            ...existing,
            ...item,
            updated_at: now,
          }
        : existing
    );
    writeLocal(LS_VAULT_KEY, next);
    return next;
  }

  const created: PaymentVaultItem = {
    id: `vault-${Date.now()}`,
    category: item.category,
    label: item.label,
    bank_name: item.bank_name || '',
    holder_name: item.holder_name || '',
    key_or_phone: item.key_or_phone || '',
    document_id: item.document_id || '',
    formatted_message: item.formatted_message || '',
    sort_order: current.length,
    updated_at: now,
  };
  const next = [...current, created];
  writeLocal(LS_VAULT_KEY, next);
  return next;
}

export async function deletePrivateVaultItem(id: string): Promise<PaymentVaultItem[]> {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) {
      throw new Error('Acceso denegado: sesión no autenticada.');
    }
    const { error } = await supabase.from('payment_vault').delete().eq('id', id);
    if (error) {
      throw new Error(error.message);
    }
    return loadPrivateVault();
  }

  const current = readLocal<PaymentVaultItem[]>(LS_VAULT_KEY, []);
  const next = current.filter((item) => item.id !== id);
  writeLocal(LS_VAULT_KEY, next);
  return next;
}

export function resolveActiveBrand(
  settings: SiteSettings,
  logos: MonthlyLogo[]
): {
  activeMonth: number;
  logoUrl: string;
  seasonalEffect: 'snow' | 'confetti' | 'none';
} {
  const currentMonth = new Date().getMonth() + 1; // 1..12
  const targetMonth =
    settings.logo_mode === 'manual' ? settings.pinned_logo_month : currentMonth;

  const entry = logos.find((l) => l.month === targetMonth);
  let logoUrl = entry?.logo_url?.trim() || '';

  if (!logoUrl) {
    if (targetMonth === 12) {
      logoUrl = '/media/logo-diciembre.jpg';
    } else {
      logoUrl = '/media/logo-corporativo.svg';
    }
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
