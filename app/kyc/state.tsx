import { useCallback } from 'react';
import { Keyboard } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { KycPickerScreen } from '@/components/kyc/KycPickerScreen';
import { BR_STATES } from '@/lib/kyc/br-places';
import { foldForSearch } from '@/lib/kyc/option-search';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** As 27 UFs. A busca acha pelo nome e pela sigla: "minas", "mg". */
const STATE_OPTIONS = BR_STATES.map((state) => ({
  key: state.uf,
  label: state.name,
  search: foldForSearch(`${state.name} ${state.uf}`),
}));

/**
 * Seus dados, passo 3: o estado do endereço (40m). Escolhido, a lista de
 * cidades dele (40n) toma o lugar desta, e o voltar de lá leva ao endereço.
 */
export default function KycStateScreen() {
  const { t } = useTranslation('kyc');
  const state = useKycDraftStore((s) => s.draft.state);
  const update = useKycDraftStore((s) => s.update);

  const select = useCallback(
    (uf: string) => {
      const { draft } = useKycDraftStore.getState();
      if (uf === draft.state && draft.city) {
        // O mesmo estado, com a cidade já escolhida: nada muda.
        Keyboard.dismiss();
        router.back();
        return;
      }
      // A cidade escolhida antes é do outro estado: sai junto.
      if (uf !== draft.state) update({ state: uf, city: '' });
      router.replace('/kyc/city');
    },
    [update],
  );

  return (
    <KycPickerScreen
      progress={{ stage: 'data', step: 3 }}
      onBack={() => router.back()}
      title={t('statePicker.title')}
      searchPlaceholder={t('statePicker.search')}
      options={STATE_OPTIONS}
      selectedKey={state || undefined}
      onSelect={select}
      emptyText={t('statePicker.empty')}
    />
  );
}
