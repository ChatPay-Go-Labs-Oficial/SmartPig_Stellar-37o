import { useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

/** Abaixo disso o texto fica pequeno demais: quebra a linha no tamanho cheio. */
const MIN_SCALE = 0.8;
/** Folga para o arredondamento da medida não empurrar a última letra. */
const SAFETY = 0.97;

interface FitTextProps extends Omit<TextProps, 'style' | 'numberOfLines' | 'children'> {
  /** O texto, com trechos aninhados (<Text>) sem fontSize próprio, se precisar. */
  children: ReactNode;
  /** Estilo do texto, com o fontSize cheio. */
  style: StyleProp<TextStyle>;
  /** Estilo da caixa que dá a largura disponível (ex.: flex 1 numa linha). */
  containerStyle?: StyleProp<ViewStyle>;
  /** Menor escala aceita antes de quebrar a linha. */
  minScale?: number;
}

/**
 * Texto que nunca é cortado nem ganha reticências: numa linha só, diminui até
 * 80% do tamanho para caber; se nem assim couber, volta ao tamanho cheio e
 * quebra a linha. A largura natural vem de uma cópia invisível, numa linha só.
 */
export function FitText({
  children,
  style,
  containerStyle,
  minScale = MIN_SCALE,
  ...rest
}: FitTextProps) {
  const fontSize = StyleSheet.flatten(style)?.fontSize ?? 14;
  const [natural, setNatural] = useState(0);
  const [room, setRoom] = useState(0);

  const scale = natural > room && room > 0 ? (room / natural) * SAFETY : 1;
  const size = scale >= minScale ? fontSize * scale : fontSize;

  return (
    <View style={containerStyle} onLayout={(e) => setRoom(e.nativeEvent.layout.width)}>
      <Text {...rest} style={[style, { fontSize: size }]}>
        {children}
      </Text>
      <View
        style={styles.measure}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Text
          style={style}
          numberOfLines={1}
          onTextLayout={(e) =>
            setNatural(Math.max(0, ...e.nativeEvent.lines.map((line) => line.width)))
          }
        >
          {children}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Larga o bastante para nenhum texto de uma linha quebrar.
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 4000,
    opacity: 0,
  },
});
