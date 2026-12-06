import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, SheetLink, V2Sheet } from '@/components/v2';
import { CountryOptions } from '@/components/country/CountryOptions';
import { LocaleScreen } from '@/components/country/LocaleScreen';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useCountry, useLocaleActions } from '@/hooks/use-locale';
import type { KycStatus } from '@/lib/api/blindpay';
import type { CountryCode } from '@/lib/locale/countries';
import { useKycStatus } from '@/lib/queries/blindpay.queries';
import { useAuthStore } from '@/lib/stores/auth.store';

/** Cadastro aprovado ou em análise: a troca de país pede confirmação (49d). */
const STATUSES_WITH_CADASTRO: readonly KycStatus[] = [
  'APPROVED',
  'APPROVED_RFI',
  'VERIFYING',
  'COMPLIANCE_REQUEST',
];

/**
 * País do cadastro existente. A situação do KYC não diz o país, e até o
 * backend ter o cadastro por país todo cadastro feito no app é o do Brasil.
 */
const CADASTRO_COUNTRY: CountryCode = 'BR';

/**
 * País onde você mora, pelas Preferências (49b), com o país atual marcado.
 * Sem cadastro, ou de volta ao país do cadastro, tocar já troca e volta; com
 * cadastro, ir para outro país abre o aviso (49d): o novo país pede o próprio
 * cadastro.
 */
export default function CountryChangeScreen() {
  const { t } = useTranslation('locale');
  const contractId = useAuthStore((s) => s.contractId);
  const { data: kyc } = useKycStatus(contractId);
  const current = useCountry();
  const { setCountry } = useLocaleActions();
  const [pending, setPending] = useState<CountryCode | null>(null);
  const hasCadastro = !!kyc && STATUSES_WITH_CADASTRO.includes(kyc.kycStatus);

  const apply = (country: CountryCode) => {
    setCountry(country);
    router.back();
  };

  const select = (country: CountryCode) => {
    if (country === current) return;
    if (hasCadastro && country !== CADASTRO_COUNTRY) setPending(country);
    else apply(country);
  };

  return (
    <LocaleScreen
      onBack={() => router.back()}
      title={t('change.title')}
      subtitle={t('change.subtitle')}
    >
      <CountryOptions selected={current} onSelect={select} />

      <V2Sheet
        visible={pending !== null}
        onClose={() => setPending(null)}
        icon="globe"
        title={t('switch.title')}
      >
        <View style={styles.body}>
          <Text style={styles.message}>
            {t('switch.message', { country: t(`countries.${CADASTRO_COUNTRY}.withArticle`) })}
          </Text>
          <Button3D
            label={t('switch.confirm')}
            onPress={() => {
              const next = pending;
              setPending(null);
              if (next) apply(next);
            }}
          />
          <SheetLink accent label={t('switch.cancel')} onPress={() => setPending(null)} />
        </View>
      </V2Sheet>
    </LocaleScreen>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 12,
  },
  message: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    color: V2Colors.textSecondary,
  },
});
