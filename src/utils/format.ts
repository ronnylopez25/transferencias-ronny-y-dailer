import type { Language, TransferRoute } from '../types';

export function formatCurrencyNumber(
  value: number,
  decimals = 2,
  lang: Language = 'es'
): string {
  if (!Number.isFinite(value)) return '0,00';
  return new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'es-VE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatTimeShort(iso: string, lang: Language = 'es'): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'es-VE', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}

export function cleanWhatsappDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildTransferWhatsappUrl(params: {
  phone: string;
  advisorName: 'Dailer' | 'Ronny';
  route: TransferRoute;
  brlAmount: number;
  vesAmount: number;
  usdBcvEquivalent: number;
  appliedRate: number;
  usdBcvRate: number;
  lang: Language;
}): string {
  const digits = cleanWhatsappDigits(params.phone);
  const brlFmt = `R$ ${formatCurrencyNumber(params.brlAmount, 2, params.lang)}`;
  const vesFmt = `${formatCurrencyNumber(params.vesAmount, 2, params.lang)} Bs`;
  const bcvFmt = `$${formatCurrencyNumber(params.usdBcvEquivalent, 2, params.lang)} USD (BCV)`;
  const rateFmt = `${formatCurrencyNumber(params.appliedRate, 2, params.lang)} Bs/R$`;
  const bcvRateFmt = `${formatCurrencyNumber(params.usdBcvRate, 2, params.lang)} Bs/$`;

  const isBrVe = params.route === 'BR_VE';

  const message =
    params.lang === 'pt'
      ? [
          `👋 Olá *${params.advisorName}*! Quero realizar uma transferência com *Transferencias Ronny y Dailer* ✨`,
          ``,
          `🔄 *Rota:* ${isBrVe ? '🇧🇷 Brasil ➔ Venezuela 🇻🇪' : '🇻🇪 Venezuela ➔ Brasil 🇧🇷'}`,
          `💸 *Valor que envio:* ${isBrVe ? `${brlFmt} (PIX)` : `${vesFmt} (Pago Móvil / Transferência)`}`,
          `💰 *Valor a receber:* ${isBrVe ? `${vesFmt} (Venezuela)` : `${brlFmt} (PIX Brasil)`}`,
          `🏛️ *Equivalente BCV:* ${bcvFmt} _(BCV: ${bcvRateFmt})_`,
          `📈 *Taxa aplicada:* ${rateFmt}`,
          ``,
          `🔒 Pode me enviar os dados oficiais para realizar o pagamento? Obrigado!`,
        ].join('\n')
      : [
          `👋 ¡Hola *${params.advisorName}*! Deseo realizar un envío con *Transferencias Ronny y Dailer* ✨`,
          ``,
          `🔄 *Ruta:* ${isBrVe ? '🇧🇷 Brasil ➔ Venezuela 🇻🇪' : '🇻🇪 Venezuela ➔ Brasil 🇧🇷'}`,
          `💸 *Monto que envío:* ${isBrVe ? `${brlFmt} (PIX)` : `${vesFmt} (Pago Móvil / Banco)`}`,
          `💰 *Monto a recibir:* ${isBrVe ? `${vesFmt} (Venezuela)` : `${brlFmt} (PIX Brasil)`}`,
          `🏛️ *Equivalente Dólar BCV:* ${bcvFmt} _(BCV: ${bcvRateFmt})_`,
          `📈 *Tasa aplicada:* ${rateFmt}`,
          ``,
          `🔒 ¿Me indicas por favor los datos oficiales para realizar el pago? ¡Gracias!`,
        ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildDailyRateBulletin(params: {
  rateBrVe: number;
  rateVeBr: number;
  usdBcv: number;
  minBrl: number;
  whatsappDailer: string;
  whatsappRonny: string;
  lang: Language;
}): string {
  const dateStr = new Intl.DateTimeFormat(params.lang === 'pt' ? 'pt-BR' : 'es-VE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const tiers = [10, 20, 50, 100];
  const linesBrVe = tiers
    .map((usd) => {
      const ves = usd * params.usdBcv;
      const brl = ves / params.rateBrVe;
      return `• *$${usd} BCV* (${formatCurrencyNumber(ves, 2, params.lang)} Bs) = *R$ ${formatCurrencyNumber(brl, 2, params.lang)}*`;
    })
    .join('\n');

  if (params.lang === 'pt') {
    return [
      `🌟 *TRANSFERENCIAS RONNY Y DAILER* 🌟`,
      `🇧🇷 *BRASIL ⇄ VENEZUELA* 🇻🇪`,
      `📅 _Atualizado: ${dateStr}_`,
      ``,
      `✅ *Brasil ➔ Venezuela:* *${formatCurrencyNumber(params.rateBrVe, 2, 'pt')} Bs / R$*`,
      `✅ *Venezuela ➔ Brasil:* *${formatCurrencyNumber(params.rateVeBr, 2, 'pt')} Bs / R$*`,
      `🏛️ *Dólar BCV Oficial:* ${formatCurrencyNumber(params.usdBcv, 2, 'pt')} Bs/$`,
      ``,
      `📊 *Referência Rápida (Brasil ➔ Venezuela):*`,
      linesBrVe,
      ``,
      `⚡ Entrega em 5 a 15 min | Mínimo R$ ${params.minBrl}`,
      `📲 Brasil (Dailer): https://wa.me/${cleanWhatsappDigits(params.whatsappDailer)}`,
      `📲 Venezuela (Ronny): https://wa.me/${cleanWhatsappDigits(params.whatsappRonny)}`,
    ].join('\n');
  }

  return [
    `🌟 *TRANSFERENCIAS RONNY Y DAILER* 🌟`,
    `🇧🇷 *BRASIL ⇄ VENEZUELA* 🇻🇪`,
    `📅 _Actualizado: ${dateStr}_`,
    ``,
    `✅ *Brasil ➔ Venezuela:* *${formatCurrencyNumber(params.rateBrVe, 2, 'es')} Bs / R$*`,
    `✅ *Venezuela ➔ Brasil:* *${formatCurrencyNumber(params.rateVeBr, 2, 'es')} Bs / R$*`,
    `🏛️ *Dólar BCV Oficial:* ${formatCurrencyNumber(params.usdBcv, 2, 'es')} Bs/$`,
    ``,
    `📊 *Referencia Rápida (Brasil ➔ Venezuela):*`,
    linesBrVe,
    ``,
    `⚡ Entrega de 5 a 15 min | Mínimo R$ ${params.minBrl}`,
    `📲 Brasil (Dailer): https://wa.me/${cleanWhatsappDigits(params.whatsappDailer)}`,
    `📲 Venezuela (Ronny): https://wa.me/${cleanWhatsappDigits(params.whatsappRonny)}`,
  ].join('\n');
}
