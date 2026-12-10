import { Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font, V2Radius } from '@/constants/theme-v2';
import { LANGUAGE_NAMES, type AppLanguage } from '@/lib/i18n/languages';

/** Seletor de idioma no topo de "Onde você mora?" (Figma 48a, "idioma"). */
export function LanguageChip({ language, onPress }: { language: AppLanguage; onPress: () => void }) {
  const { t } = useTranslation('locale');
  const name = LANGUAGE_NAMES[language];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={t('where.languageButton', { language: name })}
      hitSlop={6}
    >
      <V2Icon name="languages" size={16} color={V2Colors.onPrimary} />
      <Text style={styles.label}>{name}</Text>
      <V2Icon name="chevron-down" size={14} color={V2Colors.onPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: V2Radius.full,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.chip,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.onPrimary,
  },
});
