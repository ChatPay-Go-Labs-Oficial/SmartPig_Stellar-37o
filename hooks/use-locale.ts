import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { isAppLanguage, DEFAULT_LANGUAGE, type AppLanguage } from '@/lib/i18n/languages';
import type { CountryCode } from '@/lib/locale/countries';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useLocaleStore } from '@/lib/stores/locale.store';

/** Idioma em que o app está agora. */
export function useLanguage(): AppLanguage {
  const { i18n } = useTranslation();
  const current = i18n.resolvedLanguage ?? i18n.language;
  return isAppLanguage(current) ? current : DEFAULT_LANGUAGE;
}

/** País da conta que está no app; nulo até a escolha do primeiro acesso (48a). */
export function useCountry(): CountryCode | null {
  const accountId = useAuthStore((s) => s.contractId);
  return useLocaleStore((s) => (accountId ? (s.countryByAccount[accountId] ?? null) : null));
}

/** true quando país e idioma guardados já foram lidos do disco. */
export function useLocaleReady(): boolean {
  return useLocaleStore((s) => s._hydrated);
}

export function useLocaleActions() {
  const accountId = useAuthStore((s) => s.contractId);
  const setLanguage = useLocaleStore((s) => s.setLanguage);
  const setStoredCountry = useLocaleStore((s) => s.setCountry);

  const setCountry = useCallback(
    (country: CountryCode) => {
      if (accountId) setStoredCountry(accountId, country);
    },
    [accountId, setStoredCountry],
  );

  return { setLanguage, setCountry };
}
