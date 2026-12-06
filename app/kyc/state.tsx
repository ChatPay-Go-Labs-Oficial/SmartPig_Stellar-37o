import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { KycPickerScreen } from '@/components/kyc/KycPickerScreen';
import { foldForSearch } from '@/lib/kyc/option-search';
import { statesOf } from '@/lib/kyc/places';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Seus dados, passo 3: o estado do endereço (40m; México 40r, Argentina 40u).
 * Escolhido, a lista de cidades dele (40n) toma o lugar desta, e o voltar de
 * lá leva ao endereço. A busca acha pelo nome, pela forma curta e pelo nome
 * oficial: "minas", "mg", "cdmx", "michoacán de ocampo".
 */
export default function KycStateScreen() {
  const { t, country } = useKycTranslation();
  const options = useMemo(
    () =>
      statesOf(country).map((state) => ({
        key: state.code,
        label: state.name,
        search: foldForSearch(`${state.name} ${state.short} ${state.alias ?? ''}`),
      })),
    [country],
  );
  const state = useKycDraftStore((s) => s.draft.state);
  const update = useKycDraftStore((s) => s.update);

  const select = useCallback(
    (code: string) => {
      const { draft } = useKycDraftStore.getState();
      if (code === draft.state && draft.city) {
        // O mesmo estado, com a cidade já escolhida: nada muda.
        Keyboard.dismiss();
        router.back();
        return;
      }
      // A cidade escolhida antes é do outro estado: sai junto.
      if (code !== draft.state) update({ state: code, city: '' });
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
      options={options}
      selectedKey={state || undefined}
      onSelect={select}
      emptyText={t('statePicker.empty')}
    />
  );
}
