import type { CountryCode } from '@/lib/locale/countries';

/**
 * Países com cadastro próprio no app. A Colômbia (cadastro `enhanced`, com
 * comprovantes) entra depois; até lá a conta da Colômbia segue o do Brasil,
 * como antes da escolha do país.
 */
export const KYC_COUNTRIES = ['BR', 'MX', 'AR'] as const;
export type KycCountry = (typeof KYC_COUNTRIES)[number];

export function isKycCountry(value: unknown): value is KycCountry {
  return (KYC_COUNTRIES as readonly unknown[]).includes(value);
}

/** País do cadastro para o país da conta (48a); sem escolha, o Brasil. */
export function kycCountryFor(country: CountryCode | null): KycCountry {
  return isKycCountry(country) ? country : 'BR';
}
