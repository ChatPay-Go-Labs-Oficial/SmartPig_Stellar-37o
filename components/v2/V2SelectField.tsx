import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { V2Icon } from './V2Icon';

interface V2SelectFieldProps {
  label: string;
  /** O que está escolhido. Vazio mostra o placeholder. */
  value: string;
  placeholder: string;
  /** Abre a lista de opções. */
  onPress: () => void;
  /** Largura e flex do bloco (rótulo e campo). */
  style?: StyleProp<ViewStyle>;
}

/**
 * Campo de escolha V2 (Figma 40j e 40o, como o "Banco" do 42i): o desenho do
 * campo de texto com a seta à direita. O valor vem de uma lista, nunca é
 * digitado: tocar abre a lista.
 */
export function V2SelectField({ label, value, placeholder, onPress, style }: V2SelectFieldProps) {
  const accent = useAccent();

  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value || placeholder }}
        style={({ pressed }) => [styles.box, pressed && { borderColor: accent.alpha(0.48) }]}
      >
        <Text style={[styles.value, !value && styles.placeholder]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <V2Icon name="chevron-right" size={16} color={V2Colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  // Mesma caixa do V2TextField: 48 de altura, borda de 1.
  box: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    backgroundColor: V2Colors.surface,
  },
  value: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 15,
    color: V2Colors.text,
    includeFontPadding: false,
  },
  placeholder: {
    color: V2Colors.textTertiary,
  },
});
