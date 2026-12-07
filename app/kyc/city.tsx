import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { KycPickerScreen } from '@/components/kyc/KycPickerScreen';
import { citiesOf, findState } from '@/lib/kyc/br-places';
import { foldForSearch } from '@/lib/kyc/option-search';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Seus dados, passo 3: a cidade do endereço (40n), na lista do IBGE do estado
 * escolhido. Abre com a busca em foco. Escolhida, volta ao endereço (40o).
 */
export default function KycCityScreen() {
  const { t } = useTranslation('kyc');
  const uf = useKycDraftStore((s) => s.draft.state);
  const city = useKycDraftStore((s) => s.draft.city);
  const update = useKycDraftStore((s) => s.update);

  const options = useMemo(
    () => citiesOf(uf).map((name) => ({ key: name, label: name, search: foldForSearch(name) })),
    [uf],
  );
  // A cidade do CEP pode vir escrita de outro jeito ("Olho-d'Água"): a marca
  // compara pela forma da busca.
  const selectedKey = useMemo(() => {
    const wanted = foldForSearch(city);
    return wanted ? options.find((option) => option.search === wanted)?.key : undefined;
  }, [options, city]);

  const select = useCallback(
    (name: string) => {
      update({ city: name });
      Keyboard.dismiss();
      router.back();
    },
    [update],
  );

  const state = findState(uf);
  // Sem estado não há lista: ele vem antes.
  if (!state) return <Redirect href="/kyc/state" />;

  return (
    <KycPickerScreen
      progress={{ stage: 'data', step: 3 }}
      onBack={() => router.back()}
      title={t('cityPicker.title')}
      subtitle={t('cityPicker.subtitle', { state: state.name, context: state.article })}
      searchPlaceholder={t('cityPicker.search')}
      autoFocusSearch
      options={options}
      selectedKey={selectedKey}
      onSelect={select}
      emptyText={t('cityPicker.empty')}
    />
  );
}
