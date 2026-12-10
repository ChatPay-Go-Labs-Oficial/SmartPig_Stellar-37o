import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useCountry } from '@/hooks/use-locale';
import { kycCountryFor, type KycCountry } from '@/lib/kyc/country';

/** País do cadastro: o da conta (48a), com o Brasil sem escolha. */
export function useKycCountry(): KycCountry {
  return kycCountryFor(useCountry());
}

/** Namespace com o que o cadastro de cada país troca no `kyc` (kyc-mx.ts, kyc-ar.ts, kyc-co.ts). */
const COUNTRY_NS: Partial<Record<KycCountry, 'kycMX' | 'kycAR' | 'kycCO'>> = {
  MX: 'kycMX',
  AR: 'kycAR',
  CO: 'kycCO',
};

/**
 * `useTranslation(['kyc', 'common'])` com os textos do país do cadastro: a
 * chave que o país troca vem do namespace dele; as outras, do `kyc`. O
 * contexto (`_DRIVERS`) e o plural seguem as regras do i18next em cada um.
 *
 * `forCountry`: o país de um cadastro já feito (Sua verificação), quando ele
 * não é o país atual da conta.
 */
export function useKycTranslation(forCountry?: KycCountry) {
  const accountCountry = useKycCountry();
  const country = forCountry ?? accountCountry;
  const { t, i18n } = useTranslation(['kyc', 'common']);
  const ns = COUNTRY_NS[country];

  const translate = useCallback(
    (key: string, options?: Record<string, unknown>) => {
      // As chaves já foram conferidas pelo tipo de `t`, que esta função imita.
      const plain = t as unknown as (k: string, o?: object) => string;
      if (ns && !key.includes(':') && i18n.exists(key, { ...options, ns })) {
        return plain(key, { ...options, ns });
      }
      return plain(key, options);
    },
    [t, i18n, ns],
  ) as unknown as typeof t;

  return { t: translate, i18n, country };
}
