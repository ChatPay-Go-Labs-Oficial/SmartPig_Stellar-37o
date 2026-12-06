import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { APP_LANGUAGES, LANGUAGE_NAMES, type AppLanguage } from '@/lib/i18n/languages';
import { ChoiceOption } from './ChoiceOption';

interface LanguageOptionsProps {
  selected: AppLanguage;
  /** Idioma do país escolhido, marcado como sugerido. */
  suggested: AppLanguage | null;
  onSelect: (language: AppLanguage) => void;
}

/** Português e Español, cada um no próprio idioma (48b, 48c, 49c). */
export function LanguageOptions({ selected, suggested, onSelect }: LanguageOptionsProps) {
  const { t } = useTranslation('locale');
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {APP_LANGUAGES.map((language) => (
        <ChoiceOption
          key={language}
          title={LANGUAGE_NAMES[language]}
          subtitle={language === suggested ? t('language.suggested') : undefined}
          subtitleHighlight
          selected={language === selected}
          onPress={() => onSelect(language)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 12,
  },
});
