import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import type { CountryCode } from '@/lib/locale/countries';

/**
 * De volta a um país com o cadastro aprovado (Figma 53e): no topo da Carteira,
 * uma vez, no lugar do aviso de aprovado. Só informa: não abre nada.
 */
function BackNoticeView({ country }: { country: CountryCode }) {
  const { t } = useTranslation('locale');
  return (
    <View style={styles.notice} accessibilityRole="text">
      <V2Icon name="check" size={18} color={V2Colors.success} />
      <Text style={styles.text}>{t('back', { country: t(`countries.${country}.backTo`) })}</Text>
    </View>
  );
}

export const BackNotice = memo(BackNoticeView);

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(61,224,138,0.12)',
  },
  text: {
    flex: 1,
    fontFamily: V2Font.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: V2Colors.text,
  },
});
