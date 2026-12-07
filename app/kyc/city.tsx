import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { KycPickerScreen } from '@/components/kyc/KycPickerScreen';
import { foldForSearch } from '@/lib/kyc/option-search';
import { citiesOf, findPlaceState } from '@/lib/kyc/places';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Seus dados, passo 3: a cidade do endereço (40n; México 40s, Argentina 40v),
 * na lista oficial do estado escolhido (lib/kyc/places). Abre com a busca em
 * foco. Escolhida, volta ao endereço (40o).
 */
export default function KycCityScreen() {
  const { t, country } = useKycTranslation();
  const code = useKycDraftStore((s) => s.draft.state);
  const city = useKycDraftStore((s) => s.draft.city);
  const update = useKycDraftStore((s) => s.update);

  const options = useMemo(
    () =>
      citiesOf(country, code).map((name) => ({
        key: name,
        label: name,
        search: foldForSearch(name),
      })),
    [country, code],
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

  const state = findPlaceState(country, code);
  // Sem estado não há lista: ele vem antes.
  if (!state) return <Redirect href="/kyc/state" />;

  return (
    <KycPickerScreen
      progress={{ stage: 'data', step: 3 }}
      onBack={() => router.back()}
      title={t('cityPicker.title')}
      // "Bogotá, D.C." já termina em ponto: o da frase não se repete.
      subtitle={t('cityPicker.subtitle', {
        state: state.name.replace(/\.$/, ''),
        context: state.article,
      })}
      searchPlaceholder={t('cityPicker.search')}
      autoFocusSearch
      options={options}
      selectedKey={selectedKey}
      onSelect={select}
      emptyText={t('cityPicker.empty')}
    />
  );
}
