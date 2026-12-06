import { createContext, useContext, useRef, useState, type Ref, type RefObject } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';

/**
 * Quem rola a tela até o campo em foco (as telas do cadastro Pix): recebe o
 * bloco do campo, com o rótulo e o texto de baixo, quando ele ganha o foco.
 */
export const FieldRevealContext = createContext<((field: RefObject<View | null>) => void) | null>(
  null,
);

interface V2TextFieldProps extends Omit<TextInputProps, 'style'> {
  /** Sem ele, só a entrada (a busca das listas, 40m e 40n). */
  label?: string;
  /** "(opcional)" ao lado do rótulo. */
  optional?: boolean;
  /** Erro abaixo do campo; com ele a borda fica vermelha. */
  error?: string | null;
  /** Texto de apoio abaixo do campo (Figma 40g); some quando há erro. */
  hint?: string;
  /** Largura e flex do bloco (rótulo, campo e texto de baixo). */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInput>;
}

/**
 * Campo de texto V2 (Figma "campo", cadastro Pix): rótulo, entrada e, abaixo,
 * o erro ou o texto de apoio. A borda acende no destaque com o foco e fica
 * vermelha com erro.
 */
export function V2TextField({
  label,
  optional = false,
  error,
  hint,
  style,
  ref,
  editable = true,
  onFocus,
  onBlur,
  ...inputProps
}: V2TextFieldProps) {
  const { t } = useTranslation();
  const accent = useAccent();
  const reveal = useContext(FieldRevealContext);
  const block = useRef<View>(null);
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? withAlpha(V2Colors.error, 0.7)
    : focused
      ? accent.alpha(0.48)
      : V2Colors.chipBorder;

  return (
    <View ref={block} style={[styles.field, style]}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {optional ? <Text style={styles.optional}>{t('fields.optional')}</Text> : null}
        </View>
      ) : null}
      <TextInput
        ref={ref}
        accessibilityLabel={label ?? inputProps.placeholder}
        {...inputProps}
        editable={editable}
        onFocus={(event) => {
          setFocused(true);
          reveal?.(block);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor={V2Colors.textTertiary}
        selectionColor={accent.alpha(0.48)}
        cursorColor={accent.base}
        style={[styles.input, { borderColor }, !editable && styles.inputLocked]}
      />
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 3,
  },
  label: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  optional: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textTertiary,
  },
  // Figma: 14 em cima e embaixo, texto de 15 e borda de 1 = 48.
  input: {
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 0,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: V2Colors.surface,
    fontFamily: V2Font.medium,
    fontSize: 15,
    color: V2Colors.text,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  inputLocked: {
    color: V2Colors.textSecondary,
  },
  error: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.error,
  },
  hint: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
});
