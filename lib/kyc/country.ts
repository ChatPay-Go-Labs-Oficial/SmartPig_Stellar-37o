import type { CountryCode } from '@/lib/locale/countries';

/**
 * Países com cadastro próprio no app. A Colômbia tem o cadastro reforçado da
 * BlindPay (`enhanced`), com a etapa dos comprovantes.
 */
export const KYC_COUNTRIES = ['BR', 'MX', 'AR', 'CO'] as const;
export type KycCountry = (typeof KYC_COUNTRIES)[number];

export function isKycCountry(value: unknown): value is KycCountry {
  return (KYC_COUNTRIES as readonly unknown[]).includes(value);
}

/** País do cadastro para o país da conta (48a); sem escolha, o Brasil. */
export function kycCountryFor(country: CountryCode | null): KycCountry {
  return isKycCountry(country) ? country : 'BR';
}
