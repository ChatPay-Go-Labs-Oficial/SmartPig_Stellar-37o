import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { V2Colors, V2Layout, withAlpha } from '@/constants/theme-v2';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';

/** Faixa do degradê que passa por cima do fim da rolagem (Figma: 34). */
export const BOTTOM_BAR_FADE = 34;
/** Distância do botão até o teclado aberto. */
const KEYBOARD_GAP = 16;

interface BottomBarProps {
  children: ReactNode;
}

/**
 * Rodapé fixo com a ação da tela (Figma "rodapé", cadastro Pix): degradê do
 * fundo, de transparente a sólido em 18% da altura, por cima do fim da
 * rolagem. Fica abaixo da rolagem, não sobre ela: subindo junto com o teclado,
 * nunca cobre o campo em foco. Com o teclado aberto, encosta nele.
 *
 * Precisa do KeyboardHeightProvider acima (o layout do cadastro).
 */
export function BottomBar({ children }: BottomBarProps) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const restingSpace = Math.max(insets.bottom, 20);

  // O teclado ocupa o espaço embaixo do degradê, que mantém o tamanho. A folga
  // do botão passa da barra do sistema (fechado) para 16 (aberto) junto com o
  // teclado, sem pulo no fim da animação.
  const actionsSpace = useAnimatedStyle(() => ({
    paddingBottom: Math.max(KEYBOARD_GAP, restingSpace - keyboardHeight.value),
  }));
  const keyboardSpace = useAnimatedStyle(() => ({ height: keyboardHeight.value }));

  return (
    <>
      <LinearGradient
        colors={[withAlpha(V2Colors.background, 0), V2Colors.background, V2Colors.background]}
        locations={[0, 0.18, 1]}
        pointerEvents="box-none"
        style={styles.bar}
      >
        <Animated.View style={[styles.actions, actionsSpace]}>{children}</Animated.View>
      </LinearGradient>
      <Animated.View style={keyboardSpace} />
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginTop: -BOTTOM_BAR_FADE,
    paddingTop: BOTTOM_BAR_FADE,
    paddingHorizontal: 22,
  },
  actions: {
    width: '100%',
    maxWidth: V2Layout.maxWidth,
    alignSelf: 'center',
    gap: 12,
  },
});
