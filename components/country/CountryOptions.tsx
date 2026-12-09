import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AVAILABLE_COUNTRIES, COUNTRIES, type CountryCode } from '@/lib/locale/countries';
import { ChoiceOption, type ChoiceBadgeTone } from './ChoiceOption';
import { CountryFlag } from './CountryFlag';

export interface CountryBadge {
  label: string;
  tone: ChoiceBadgeTone;
}

interface CountryOptionsProps {
  selected: CountryCode | null;
  onSelect: (country: CountryCode) => void;
  /** Etiqueta ao lado do nome: a situação do cadastro em cada país (53a). */
  badges?: Partial<Record<CountryCode, CountryBadge>>;
}

/** Os quatro países com bandeira, moeda e forma de pagamento (48a, 49b). */
export function CountryOptions({ selected, onSelect, badges }: CountryOptionsProps) {
  const { t } = useTranslation('locale');
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {COUNTRIES.map((country) => {
        const available = AVAILABLE_COUNTRIES.includes(country);
        const badge = available ? badges?.[country] : { label: t('soon'), tone: 'neutral' as const };
        return (
          <ChoiceOption
            key={country}
            title={t(`countries.${country}.name`)}
            subtitle={t(`countries.${country}.rails`)}
            leading={<CountryFlag country={country} size={32} />}
            badge={badge?.label}
            badgeTone={badge?.tone}
            disabled={!available}
            selected={country === selected}
            onPress={() => onSelect(country)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 12,
  },
});
