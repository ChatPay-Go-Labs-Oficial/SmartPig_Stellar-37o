import type { AppLanguage } from '@/lib/i18n/languages';

/** Países atendidos, na ordem da lista (Figma 48a). */
export const COUNTRIES = ['BR', 'AR', 'CO', 'MX'] as const;

export type CountryCode = (typeof COUNTRIES)[number];

export function isCountryCode(value: unknown): value is CountryCode {
  return typeof value === 'string' && (COUNTRIES as readonly string[]).includes(value);
}

/**
 * Países liberados para escolha. Os de fora aparecem como "Em breve", apagados
 * e sem toque (48e). Hoje todos; com a configuração por país no backend, a
 * lista passa a vir de lá.
 */
export const AVAILABLE_COUNTRIES: readonly CountryCode[] = COUNTRIES;

/** Idioma sugerido para cada país (48b). */
export const SUGGESTED_LANGUAGE: Record<CountryCode, AppLanguage> = {
  BR: 'pt-BR',
  AR: 'es',
  CO: 'es',
  MX: 'es',
};

/** Bandeiras do Figma (v2/Bandeira), em SVG: o expo-image desenha sem perder nitidez. */
export const COUNTRY_FLAGS: Record<CountryCode, number> = {
  BR: require('@/assets/images/v2/bandeira-br.svg'),
  AR: require('@/assets/images/v2/bandeira-ar.svg'),
  CO: require('@/assets/images/v2/bandeira-co.svg'),
  MX: require('@/assets/images/v2/bandeira-mx.svg'),
};
