export type Language = 'es' | 'pt';

export type TransferRoute = 'BR_VE' | 'VE_BR';

export type AdvisorId = 'dailer' | 'ronny';

export interface SiteSettings {
  id: number;
  tasa_br_ve: number; // Bs por 1 R$ (Brasil -> Venezuela)
  tasa_ve_br: number; // Bs por 1 R$ (Venezuela -> Brasil)
  auto_rate_enabled: boolean;
  target_margin_pct: number;
  p2p_spread_pct: number;
  is_open: boolean;
  banner_enabled: boolean;
  banner_text_es: string;
  banner_text_pt: string;
  min_amount_brl: number;
  schedule_es: string;
  schedule_pt: string;
  delivery_time_es: string;
  delivery_time_pt: string;
  whatsapp_ronny: string;
  whatsapp_dailer: string;
  whatsapp_group_url: string;
  instagram_url: string;
  facebook_url: string;
  logo_mode: 'auto' | 'manual';
  pinned_logo_month: number;
  seasonal_effects_enabled: boolean;
  updated_at: string;
}

export interface MonthlyLogo {
  month: number; // 1..12
  logo_url: string;
  label_es: string;
  updated_at?: string;
}

export interface ReceiptItem {
  id: string;
  title: string;
  route: TransferRoute;
  amount_label: string;
  delivery_minutes: number;
  image_url: string;
  created_at: string;
}

export type VaultCategory = 'PIX' | 'PAGO_MOVIL' | 'TRANSFERENCIA' | 'OTRO';

export interface PaymentVaultItem {
  id: string;
  category: VaultCategory;
  label: string;
  bank_name: string;
  holder_name: string;
  key_or_phone: string;
  document_id: string;
  formatted_message: string;
  sort_order: number;
  updated_at: string;
}

export interface MarketRates {
  usdBcv: number;       // Bs / USD oficial BCV
  eurBcv: number;       // Bs / EUR oficial BCV
  usdtVes: number;      // Bs / USDT referencia paralelo / P2P
  usdBrl: number;       // BRL / USD comercial (AwesomeAPI)
  usdtBrl: number;      // BRL / USDT (Binance USDTBRL)
  updatedAt: string;    // ISO timestamp
  isFallback: boolean;  // true solo si aún no respondió ninguna red y usa caché/semilla
}
