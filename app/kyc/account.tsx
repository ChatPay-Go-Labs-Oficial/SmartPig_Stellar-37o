import { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Button3D, V2Icon, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useOpenKycReview } from '@/hooks/use-kyc-flow';
import {
  accountLooksComplete,
  accountType,
  bankNameOf,
  formatAccountInput,
  isValidAccount,
  normalizeAccountInput,
  type BankAccountCountry,
} from '@/lib/kyc/bank-account';
import { cleanName } from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Tamanho do campo: a CLABE com os espaços dos grupos; o CBU e o CVU com 22 dígitos. */
const MAX_LENGTH: Record<BankAccountCountry, number> = { MX: 21, AR: 22 };

/**
 * Conta dos saques no México e na Argentina (42i; conta inválida, 42k), no
 * lugar da chave Pix: a CLABE, ou o CBU, CVU ou alias. O banco aparece pelo
 * começo do número; o titular é o nome do cadastro, e a BlindPay confere a
 * conta ao criá-la, no envio. Não há consulta da conta antes (42j e 42l).
 */
export default function KycAccountScreen() {
  const { t, country } = useKycTranslation();
  if (country === 'BR') return <Redirect href="/kyc/pix" />;
  return <AccountForm country={country} t={t} />;
}

function AccountForm({
  country,
  t,
}: {
  country: BankAccountCountry;
  t: ReturnType<typeof useKycTranslation>['t'];
}) {
  const accent = useAccent();
  const account = useKycDraftStore((s) => s.draft.account);
  const firstName = useKycDraftStore((s) => s.draft.firstName);
  const lastName = useKycDraftStore((s) => s.draft.lastName);
  const update = useKycDraftStore((s) => s.update);
  const openReview = useOpenKycReview();
  const [touched, setTouched] = useState(false);
  const [focusOnArrival] = useState(() => account === '');

  const valid = isValidAccount(country, account);
  // Como o CPF (40h): o erro aparece com o número completo ou ao sair do campo.
  const showError =
    account !== '' && !valid && (touched || accountLooksComplete(country, account));
  const type = accountType(country, account);
  const bank = valid ? bankNameOf(country, account) : null;
  // México: o banco. Argentina: o banco e o tipo; sem o banco, só o tipo do
  // número (o alias não diz o banco).
  const bankLine =
    !valid || type === 'ALIAS'
      ? null
      : country === 'MX'
        ? bank
        : bank
          ? t('account.bankType', { bank, type: t(`account.types.${type}` as const) })
          : t(`account.types.${type}` as const);
  const holder = [cleanName(firstName), cleanName(lastName)].filter(Boolean).join(' ');

  function next() {
    if (!valid) {
      setTouched(true);
      return;
    }
    Keyboard.dismiss();
    openReview();
  }

  return (
    <KycScreen
      progress={{ stage: 'pix', step: 1 }}
      onBack={() => router.back()}
      title={t('pix.title')}
      subtitle={t('pix.subtitle')}
      footer={<Button3D label={t('common:actions.continue')} onPress={next} disabled={!valid} />}
    >
      <View style={styles.block}>
        <V2TextField
          label={t(`account.label_${country}` as const)}
          value={formatAccountInput(country, account)}
          onChangeText={(text) => update({ account: normalizeAccountInput(country, text) })}
          onBlur={() => setTouched(true)}
          error={showError ? t(`account.invalid_${country}` as const) : null}
          hint={t(`account.hint_${country}` as const)}
          placeholder={t(`account.placeholder_${country}` as const)}
          autoFocus={focusOnArrival}
          // O alias argentino tem letras.
          keyboardType={country === 'MX' ? 'number-pad' : 'default'}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          maxLength={MAX_LENGTH[country]}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={next}
        />
        {bankLine ? (
          <View style={styles.confirmation}>
            <V2Icon name="landmark" size={14} color={accent.light} />
            <Text style={[styles.confirmationText, { color: accent.light }]}>{bankLine}</Text>
          </View>
        ) : null}
        {valid && holder ? (
          <View style={styles.confirmation}>
            <V2Icon name="check" size={14} color={V2Colors.success} />
            <Text style={[styles.confirmationText, styles.holder]}>
              {t('account.holder', { name: holder })}
            </Text>
          </View>
        ) : null}
        <Text style={styles.hint}>{t('account.holderHint')}</Text>
      </View>
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  // Figma 42i: 14 entre o campo, a linha do banco, o titular e o aviso.
  block: {
    gap: 14,
  },
  confirmation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confirmationText: {
    flexShrink: 1,
    fontFamily: V2Font.semiBold,
    fontSize: 12.5,
  },
  holder: {
    color: V2Colors.success,
  },
  hint: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
});
