export const EXCHANGE_RATE_USD_TO_MZN = 66; // 1 USD = 66 MT
export const CARD_CREATION_FEE_USD = 9; // 9 USD = 594 MT

export function convertUsdToMzn(usd: number): number {
  return Number((usd * EXCHANGE_RATE_USD_TO_MZN).toFixed(2));
}

export function convertMznToUsd(mzn: number): number {
  return Number((mzn / EXCHANGE_RATE_USD_TO_MZN).toFixed(2));
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

export function formatMZN(value: number): string {
  return `${new Intl.NumberFormat('pt-MZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)} MT`;
}

export function formatDualCurrency(amountUsd: number): { usd: string; mzn: string; combined: string } {
  const usdFormatted = formatUSD(amountUsd);
  const mznFormatted = formatMZN(convertUsdToMzn(amountUsd));
  return {
    usd: usdFormatted,
    mzn: mznFormatted,
    combined: `${usdFormatted} (${mznFormatted})`
  };
}

// Backward compatibility alias
export function formatCurrencyBRL(value: number): string {
  return formatUSD(value);
}

export function formatMozambiquePhone(phone: string): string {
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 9) {
    return `+258 ${clean.slice(0, 2)} ${clean.slice(2, 5)} ${clean.slice(5)}`;
  }
  if (clean.startsWith('258') && clean.length === 12) {
    return `+258 ${clean.slice(3, 5)} ${clean.slice(5, 8)} ${clean.slice(8)}`;
  }
  return phone;
}

export function formatCardNumber(num: string, masked: boolean = false): string {
  const clean = num.replace(/\s+/g, '');
  if (masked) {
    if (clean.length < 16) return clean;
    return `${clean.slice(0, 4)} •••• •••• ${clean.slice(12, 16)}`;
  }
  return clean.replace(/(\d{4})/g, '$1 ').trim();
}

export function formatDateBR(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    
    // Check if today
    if (date.toDateString() === now.toDateString()) {
      return `Hoje às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // Check if yesterday
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return `Ontem às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    }

    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function generateRandomCardNumber(brand: 'mastercard' | 'visa' | 'elo' = 'mastercard'): string {
  let prefix = '5';
  if (brand === 'visa') prefix = '4';
  if (brand === 'elo') prefix = '6';

  let digits = prefix;
  for (let i = 0; i < 15; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return formatCardNumber(digits);
}

export function generateCVV(): string {
  return Math.floor(100 + Math.random() * 900).toString();
}

export function generateExpiry(): { month: string; year: string } {
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const futureYear = currentYear + Math.floor(Math.random() * 4) + 3;
  const month = (Math.floor(Math.random() * 12) + 1).toString().padStart(2, '0');
  return {
    month,
    year: futureYear.toString()
  };
}
