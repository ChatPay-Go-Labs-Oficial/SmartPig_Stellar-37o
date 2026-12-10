import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { LanguageOptions } from '@/components/country/LanguageOptions';
import { LocaleScreen } from '@/components/country/LocaleScreen';
import { useCountry, useLanguage, useLocaleActions } from '@/hooks/use-locale';
import { SUGGESTED_LANGUAGE, isCountryCode } from '@/lib/locale/countries';

/**
 * Idioma do app. Tocar numa opção troca o app na hora e fica salvo.
 * - `flow`: segunda tela do primeiro acesso (48b); Continuar guarda o país e
 *   vai para a Home.
 * - `chip`: aberta pelo seletor do topo de "Onde você mora?" (48c); Continuar
 *   volta para a escolha do país.
 * - `profile`: aberta pelas Preferências (49c), sem rodapé; a seta volta.
 */
export default function CountryLanguageScreen() {
  const { t } = useTranslation('locale');
  const { t: tc } = useTranslation();
  const navigation = useNavigation();
  const { from, country: countryParam } = useLocalSearchParams<{
    from?: string;
    country?: string;
  }>();
  const accountCountry = useCountry();
  const language = useLanguage();
  const { setLanguage, setCountry } = useLocaleActions();
  const country = isCountryCode(countryParam) ? countryParam : accountCountry;
  const suggested = country ? SUGGESTED_LANGUAGE[country] : null;
  const fromProfile = from === 'profile';

  const finish = () => {
    if (from === 'flow' && country) {
      setCountry(country);
      // O fluxo inteiro sai de uma vez e a Home aparece.
      const parent = navigation.getParent();
      if (parent?.canGoBack()) parent.goBack();
      else router.replace('/(tabs)');
      return;
    }
    router.back();
  };

  return (
    <LocaleScreen
      onBack={() => router.back()}
      title={t('language.title')}
      subtitle={fromProfile ? t('language.subtitleProfile') : t('language.subtitle')}
      footer={
        fromProfile ? undefined : <Button3D label={tc('actions.continue')} onPress={finish} />
      }
    >
      <LanguageOptions selected={language} suggested={suggested} onSelect={setLanguage} />
    </LocaleScreen>
  );
}
