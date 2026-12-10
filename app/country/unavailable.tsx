import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, V2Icon } from '@/components/v2';
import { LocaleScreen } from '@/components/country/LocaleScreen';
import { V2Colors, withAlpha } from '@/constants/theme-v2';

/**
 * País fora da lista (48d). Quem mora fora dos países atendidos ainda não tem
 * caminho no app (decisão pendente de produto): a tela só informa e volta.
 */
export default function CountryUnavailableScreen() {
  const { t } = useTranslation('locale');
  return (
    <LocaleScreen
      onBack={() => router.back()}
      badge={
        <View style={styles.seal}>
          <V2Icon name="globe" size={35} color={V2Colors.error} />
        </View>
      }
      title={t('unavailable.title')}
      subtitle={t('unavailable.subtitle')}
      footer={<Button3D label={t('unavailable.back')} onPress={() => router.back()} />}
    />
  );
}

const styles = StyleSheet.create({
  seal: {
    width: 76,
    height: 76,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.error, 0.32),
    backgroundColor: withAlpha(V2Colors.error, 0.14),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
