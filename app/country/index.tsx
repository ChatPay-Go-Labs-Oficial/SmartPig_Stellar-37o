import { useCallback, useLayoutEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { CountryOptions } from '@/components/country/CountryOptions';
import { LanguageChip } from '@/components/country/LanguageChip';
import { LocaleScreen } from '@/components/country/LocaleScreen';
import { LINK_HIT_SLOP } from '@/components/kyc/KycScreenParts';
import { V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useLanguage, useLocaleActions } from '@/hooks/use-locale';
import { SUGGESTED_LANGUAGE, type CountryCode } from '@/lib/locale/countries';

/**
 * Onde você mora? (48a), uma vez por conta, depois do login e antes da Home
 * (components/country/CountryGate). A escolha é obrigatória: sem voltar nem
 * gesto até o fim do fluxo.
 */
export default function CountryWhereScreen() {
  const { t } = useTranslation('locale');
  const { t: tc } = useTranslation();
  const accent = useAccent();
  const navigation = useNavigation();
  const language = useLanguage();
  const { setLanguage } = useLocaleActions();
  const [selected, setSelected] = useState<CountryCode | null>(null);

  useLayoutEffect(() => {
    navigation.getParent()?.setOptions({ gestureEnabled: false });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => subscription.remove();
    }, []),
  );

  // 48b já abre no idioma sugerido para o país.
  const next = () => {
    if (!selected) return;
    setLanguage(SUGGESTED_LANGUAGE[selected]);
    router.push({ pathname: '/country/language', params: { from: 'flow', country: selected } });
  };

  return (
    <LocaleScreen
      headerRight={
        <LanguageChip
          language={language}
          onPress={() =>
            router.push({
              pathname: '/country/language',
              params: selected ? { from: 'chip', country: selected } : { from: 'chip' },
            })
          }
        />
      }
      title={t('where.title')}
      subtitle={t('where.subtitle')}
      footer={<Button3D label={tc('actions.continue')} disabled={!selected} onPress={next} />}
    >
      <CountryOptions selected={selected} onSelect={setSelected} />
      <Pressable
        onPress={() => router.push('/country/unavailable')}
        hitSlop={LINK_HIT_SLOP}
        accessibilityRole="button"
      >
        <Text style={[styles.link, { color: accent.light }]}>{t('where.notListed')}</Text>
      </Pressable>
    </LocaleScreen>
  );
}

const styles = StyleSheet.create({
  link: {
    fontFamily: V2Font.bold,
    fontSize: 14,
    textAlign: 'center',
  },
});
