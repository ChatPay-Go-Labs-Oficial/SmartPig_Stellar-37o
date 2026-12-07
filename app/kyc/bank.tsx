import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { KycPickerScreen } from '@/components/kyc/KycPickerScreen';
import { CO_BANKS } from '@/lib/kyc/bank-account';
import { foldForSearch } from '@/lib/kyc/option-search';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Conta para saques na Colômbia: o banco (42p), na lista da BlindPay. Os
 * maiores vêm primeiro, como no Figma; os outros, em ordem alfabética. A busca
 * acha pelo nome, pelo nome antigo ou oficial e pelo código.
 */
export default function KycBankScreen() {
  const { t } = useKycTranslation();
  const bankCode = useKycDraftStore((s) => s.draft.bankCode);
  const update = useKycDraftStore((s) => s.update);
  const options = useMemo(
    () =>
      CO_BANKS.map((bank) => ({
        key: bank.code,
        label: bank.name,
        search: foldForSearch(`${bank.name} ${bank.alias ?? ''} ${bank.code}`),
      })),
    [],
  );

  const select = useCallback(
    (code: string) => {
      update({ bankCode: code });
      Keyboard.dismiss();
      router.back();
    },
    [update],
  );

  return (
    <KycPickerScreen
      progress={{ stage: 'pix', step: 1 }}
      onBack={() => router.back()}
      title={t('bankPicker.title')}
      subtitle={t('bankPicker.subtitle')}
      searchPlaceholder={t('bankPicker.search')}
      options={options}
      selectedKey={bankCode || undefined}
      onSelect={select}
      emptyText={t('bankPicker.empty')}
    />
  );
}
