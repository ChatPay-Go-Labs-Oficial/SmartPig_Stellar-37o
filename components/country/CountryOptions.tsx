import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AVAILABLE_COUNTRIES, COUNTRIES, type CountryCode } from '@/lib/locale/countries';
import { ChoiceOption } from './ChoiceOption';
import { CountryFlag } from './CountryFlag';

interface CountryOptionsProps {
  selected: CountryCode | null;
  onSelect: (country: CountryCode) => void;
}

/** Os quatro países com bandeira, moeda e forma de pagamento (48a, 49b). */
export function CountryOptions({ selected, onSelect }: CountryOptionsProps) {
  const { t } = useTranslation('locale');
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {COUNTRIES.map((country) => {
        const available = AVAILABLE_COUNTRIES.includes(country);
        return (
          <ChoiceOption
            key={country}
            title={t(`countries.${country}.name`)}
            subtitle={t(`countries.${country}.rails`)}
            leading={<CountryFlag country={country} size={32} />}
            badge={available ? undefined : t('soon')}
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
