import type {
  PayinMethod,
  PayoutMethod,
  RampCountry,
  RampFiatCurrency,
} from '@/lib/api/ramp';

/**
 * A forma de cada país quando a configuração ainda não chegou, e o país de uma
 * operação pela moeda dela (o Histórico não traz o país).
 */
export const PAYIN_METHOD_BY_COUNTRY: Record<RampCountry, PayinMethod> = {
  BR: 'pix',
  MX: 'spei',
  AR: 'transfers',
  CO: 'pse',
};

export const PAYOUT_METHOD_BY_COUNTRY: Record<RampCountry, PayoutMethod> = {
  BR: 'pix',
  MX: 'spei',
  AR: 'transfers',
  CO: 'ach_cop',
};

const COUNTRY_BY_CURRENCY: Record<RampFiatCurrency, RampCountry> = {
  BRL: 'BR',
  MXN: 'MX',
  ARS: 'AR',
  COP: 'CO',
};

/** País da operação; sem moeda (backend de antes do país), o Brasil. */
export function rampCountryOf(currency: string | null | undefined): RampCountry {
  return COUNTRY_BY_CURRENCY[currency as RampFiatCurrency] ?? 'BR';
}
