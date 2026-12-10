import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { FitText } from './FitText';
import { V2Icon } from './V2Icon';

interface V2SelectFieldProps {
  /** Sem ele, só a caixa: o rótulo fica com a tela (pedido de informação, 43h). */
  label?: string;
  /** Nome do campo para o leitor de tela, quando o rótulo fica fora. */
  accessibilityLabel?: string;
  /** O que está escolhido. Vazio mostra o placeholder. */
  value: string;
  placeholder: string;
  /** Abre a lista de opções. */
  onPress: () => void;
  /** A seta: para a direita (abre outra tela) ou para baixo (lista no lugar, 43h). */
  icon?: 'chevron-right' | 'chevron-down';
  /** Largura e flex do bloco (rótulo e campo). */
  style?: StyleProp<ViewStyle>;
}

/**
 * Campo de escolha V2 (Figma 40j e 40o, como o "Banco" do 42i): o desenho do
 * campo de texto com a seta à direita. O valor vem de uma lista, nunca é
 * digitado: tocar abre a lista. O valor nunca é cortado: diminui para caber
 * ou quebra a linha.
 */
export function V2SelectField({
  label,
  accessibilityLabel,
  value,
  placeholder,
  onPress,
  icon = 'chevron-right',
  style,
}: V2SelectFieldProps) {
  const accent = useAccent();

  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label ?? accessibilityLabel}
        accessibilityValue={{ text: value || placeholder }}
        style={({ pressed }) => [styles.box, pressed && { borderColor: accent.alpha(0.48) }]}
      >
        <FitText
          style={[styles.value, !value && styles.placeholder]}
          containerStyle={styles.valueBox}
        >
          {value || placeholder}
        </FitText>
        <V2Icon name={icon} size={16} color={V2Colors.textSecondary} />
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
  // Mesma caixa do V2TextField: 48 de altura, borda de 1. Cresce só quando o
  // valor quebra a linha.
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    backgroundColor: V2Colors.surface,
  },
  valueBox: {
    flex: 1,
    minWidth: 0,
  },
  value: {
    fontFamily: V2Font.medium,
    fontSize: 15,
    color: V2Colors.text,
    includeFontPadding: false,
  },
  placeholder: {
    color: V2Colors.textTertiary,
  },
});
