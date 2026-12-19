import type { MarketRates } from '../types';

const CACHE_KEY = 'rd_live_market_rates_v1';

const SEED_RATES: MarketRates = {
  usdBcv: 965.4,
  eurBcv: 1052.28,
  usdtVes: 1125.0,
  usdBrl: 5.76,
  usdtBrl: 5.79,
  updatedAt: new Date().toISOString(),
  isFallback: true,
};

function readCachedRates(): MarketRates {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return SEED_RATES;
    const parsed = JSON.parse(raw) as Partial<MarketRates>;
    if (
      typeof parsed.usdBcv === 'number' &&
      parsed.usdBcv > 0 &&
      typeof parsed.eurBcv === 'number' &&
      parsed.eurBcv > 0 &&
      typeof parsed.usdtVes === 'number' &&
      parsed.usdtVes > 0 &&
      typeof parsed.usdBrl === 'number' &&
      parsed.usdBrl > 0 &&
      typeof parsed.usdtBrl === 'number' &&
      parsed.usdtBrl > 0
    ) {
      return {
        usdBcv: parsed.usdBcv,
        eurBcv: parsed.eurBcv,
        usdtVes: parsed.usdtVes,
        usdBrl: parsed.usdBrl,
        usdtBrl: parsed.usdtBrl,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        isFallback: false,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return SEED_RATES;
}

function saveCachedRates(rates: MarketRates): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(rates));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

interface DolarApiItem {
  fuente: string;
  nombre: string;
  promedio: number;
  fechaActualizacion?: string;
}

interface EuroApiItem {
  fuente?: string;
  promedio?: number;
}

interface AwesomeUsdBrl {
  USDBRL?: {
    bid?: string;
    ask?: string;
  };
}

interface BinanceTicker {
  symbol?: string;
  price?: string;
}

interface CriptoYaP2P {
  ask?: number;
  bid?: number;
  totalAsk?: number;
  totalBid?: number;
}

interface OpenErResponse {
  rates?: Record<string, number>;
}

export function getInitialMarketRates(): MarketRates {
  return readCachedRates();
}

export async function fetchLiveMarketRates(force = false): Promise<MarketRates> {
  const previous = readCachedRates();

  // Si hay caché fresco (< 2 minutos) y no es recarga manual, evitar 6 peticiones en datos móviles
  if (!force && !previous.isFallback && previous.updatedAt) {
    const ageMs = Date.now() - new Date(previous.updatedAt).getTime();
    if (Number.isFinite(ageMs) && ageMs >= 0 && ageMs < 120_000) {
      return previous;
    }
  }

  const [
    veDolaresRes,
    veEuroRes,
    criptoYaP2pRes,
    awesomeUsdBrlRes,
    binanceVisionRes,
    openErRes,
  ] = await Promise.allSettled([
    fetchJsonWithTimeout<DolarApiItem[]>('https://ve.dolarapi.com/v1/dolares'),
    fetchJsonWithTimeout<EuroApiItem>('https://ve.dolarapi.com/v1/euros/oficial'),
    fetchJsonWithTimeout<CriptoYaP2P>('https://criptoya.com/api/binancep2p/USDT/VES/0.1'),
    fetchJsonWithTimeout<AwesomeUsdBrl>('https://economia.awesomeapi.com.br/json/last/USD-BRL'),
    fetchJsonWithTimeout<BinanceTicker>('https://data-api.binance.vision/api/v3/ticker/price?symbol=USDTBRL'),
    fetchJsonWithTimeout<OpenErResponse>('https://open.er-api.com/v6/latest/USD'),
  ]);

  let usdBcv = previous.usdBcv;
  let usdtVes = previous.usdtVes;
  let eurBcv = previous.eurBcv;
  let usdBrl = previous.usdBrl;
  let usdtBrl = previous.usdtBrl;
  let anySuccess = false;

  // 1. Dólar BCV + Paralelo desde ve.dolarapi.com
  let dolarParalelo = 0;
  if (veDolaresRes.status === 'fulfilled' && Array.isArray(veDolaresRes.value)) {
    const oficial = veDolaresRes.value.find((d) => d.fuente === 'oficial');
    const paralelo = veDolaresRes.value.find((d) => d.fuente === 'paralelo');
    if (oficial && typeof oficial.promedio === 'number' && oficial.promedio > 0) {
      usdBcv = oficial.promedio;
      anySuccess = true;
    }
    if (paralelo && typeof paralelo.promedio === 'number' && paralelo.promedio > 0) {
      dolarParalelo = paralelo.promedio;
      usdtVes = paralelo.promedio;
      anySuccess = true;
    }
  } else if (openErRes.status === 'fulfilled' && openErRes.value.rates?.VES) {
    const vesRate = openErRes.value.rates.VES;
    if (vesRate > 0) {
      usdBcv = vesRate;
      anySuccess = true;
    }
  }

  // 2. USDT / VES desde Binance P2P (CriptoYa) o fallback paralelo
  if (criptoYaP2pRes.status === 'fulfilled' && criptoYaP2pRes.value) {
    const p2pMid =
      criptoYaP2pRes.value.totalBid && criptoYaP2pRes.value.totalAsk
        ? (criptoYaP2pRes.value.totalBid + criptoYaP2pRes.value.totalAsk) / 2
        : criptoYaP2pRes.value.ask || criptoYaP2pRes.value.bid || 0;
    if (typeof p2pMid === 'number' && p2pMid > 0) {
      usdtVes = p2pMid;
      anySuccess = true;
    }
  } else if (dolarParalelo > 0) {
    usdtVes = dolarParalelo;
  }

  // 3. Euro BCV directo o calculado por paridad internacional EUR/USD oficial
  if (
    veEuroRes.status === 'fulfilled' &&
    typeof veEuroRes.value?.promedio === 'number' &&
    veEuroRes.value.promedio > 0
  ) {
    eurBcv = veEuroRes.value.promedio;
    anySuccess = true;
  } else if (openErRes.status === 'fulfilled' && openErRes.value.rates?.EUR) {
    const eurPerUsd = openErRes.value.rates.EUR;
    if (eurPerUsd > 0 && usdBcv > 0) {
      eurBcv = Number((usdBcv / eurPerUsd).toFixed(2));
      anySuccess = true;
    }
  } else if (usdBcv > 0) {
    eurBcv = Number((usdBcv * 1.09).toFixed(2));
  }

  // 4. USD / BRL desde AwesomeAPI (con fallback a OpenExchangeRates)
  if (awesomeUsdBrlRes.status === 'fulfilled' && awesomeUsdBrlRes.value?.USDBRL) {
    const bid = parseFloat(awesomeUsdBrlRes.value.USDBRL.bid || '0');
    const ask = parseFloat(awesomeUsdBrlRes.value.USDBRL.ask || '0');
    const val = bid > 0 ? bid : ask;
    if (val > 0) {
      usdBrl = val;
      anySuccess = true;
    }
  } else if (openErRes.status === 'fulfilled' && openErRes.value.rates?.BRL) {
    const brlRate = openErRes.value.rates.BRL;
    if (brlRate > 0) {
      usdBrl = brlRate;
      anySuccess = true;
    }
  }

  // 5. USDT / BRL desde Ticker Público de Binance
  const binancePriceStr =
    (binanceVisionRes.status === 'fulfilled' && binanceVisionRes.value?.price) || '';
  const parsedBinance = parseFloat(binancePriceStr);
  if (!Number.isNaN(parsedBinance) && parsedBinance > 0) {
    usdtBrl = parsedBinance;
    anySuccess = true;
  } else if (usdBrl > 0) {
    usdtBrl = Number((usdBrl * 1.005).toFixed(4));
  }

  const nextRates: MarketRates = {
    usdBcv: Number(usdBcv.toFixed(2)),
    eurBcv: Number(eurBcv.toFixed(2)),
    usdtVes: Number(usdtVes.toFixed(2)),
    usdBrl: Number(usdBrl.toFixed(4)),
    usdtBrl: Number(usdtBrl.toFixed(4)),
    updatedAt: anySuccess ? new Date().toISOString() : previous.updatedAt,
    isFallback: !anySuccess && previous.isFallback,
  };

  if (anySuccess) {
    saveCachedRates(nextRates);
  }

  return nextRates;
}

/**
 * Calcula las tasas sugeridas para ambas rutas tomando USDT/VES y USDT/BRL en vivo,
 * % de ganancia objetivo (ej. 10%) y spread P2P.
 */
export function calculateSuggestedOperationalRates(
  usdtVes: number,
  usdtBrl: number,
  targetMarginPct: number,
  p2pSpreadPct: number
): {
  baseParityBsPerBrl: number;
  suggestedBrVe: number;
  suggestedVeBr: number;
} {
  const safeUsdtBrl = usdtBrl > 0 ? usdtBrl : 5.78;
  const safeUsdtVes = usdtVes > 0 ? usdtVes : 1120;
  const baseParity = safeUsdtVes / safeUsdtBrl;

  const totalDeltaFraction = Math.max(0, (targetMarginPct + p2pSpreadPct) / 100);

  // Brasil -> Venezuela: entregamos menos Bs por R$ para cubrir spread y margen
  const suggestedBrVe = Math.max(1, Number((baseParity * (1 - totalDeltaFraction)).toFixed(2)));

  // Venezuela -> Brasil: cobramos más Bs por R$ entregado para cubrir spread y margen
  const suggestedVeBr = Math.max(1, Number((baseParity * (1 + totalDeltaFraction)).toFixed(2)));

  return {
    baseParityBsPerBrl: Number(baseParity.toFixed(2)),
    suggestedBrVe,
    suggestedVeBr,
  };
}
