import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Keyboard, Platform } from 'react-native';
import {
  KeyboardState,
  runOnJS,
  useAnimatedKeyboard,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  type DerivedValue,
} from 'react-native-reanimated';

const KeyboardHeightContext = createContext<DerivedValue<number> | null>(null);
const SettledKeyboardHeightContext = createContext<number | null>(null);

/**
 * Mede a altura do teclado, quadro a quadro, para as telas abaixo dele. No
 * Android o React Native só avisa quando o teclado abre ou fecha: trocar do
 * teclado numérico para o de letras, mais alto, deixava o botão do rodapé
 * atrás dele. O Reanimated acompanha também a troca de altura.
 *
 * Uma medição só, no layout do fluxo: a tela que chega com o teclado já aberto
 * começaria do zero se medisse por conta própria.
 *
 * No Android, aberto ou fechado vem do React Native. O teclado que fecha por
 * baixo de um aviso (o 40k, o cadeado) passa despercebido pelo Reanimated, que
 * guardava a última altura e deixava o rodapé no meio da tela.
 *
 * A altura em que o teclado parou vai também por um estado do React
 * (useSettledKeyboardHeight). Durante um desenho do React, o Reanimated pausa
 * as mudanças de layout que faz sozinho e só retoma quando um desenho chega à
 * tela. No Android, às vezes a pausa fica até o próximo desenho: o rodapé
 * ficava atrás do teclado aberto até a primeira letra digitada (05/12, telas de
 * 690 × 829 e 800 × 1280). Com o estado, a tela é desenhada quando o teclado
 * para, e o rodapé chega ao lugar também nesse caso.
 */
export function KeyboardHeightProvider({ children }: { children: ReactNode }) {
  const keyboard = useAnimatedKeyboard();
  const open = useSharedValue(Platform.OS !== 'android' || Keyboard.isVisible());
  const [settled, setSettled] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', () => {
        open.value = true;
      }),
      Keyboard.addListener('keyboardDidHide', () => {
        open.value = false;
      }),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, [open]);

  const height = useDerivedValue(() => (open.value ? keyboard.height.value : 0));

  // Só com o teclado parado: durante a animação, quem move a tela é o Reanimated.
  useAnimatedReaction(
    () => {
      const state = keyboard.state.value;
      const moving = state === KeyboardState.OPENING || state === KeyboardState.CLOSING;
      return moving ? null : height.value;
    },
    (value, previous) => {
      if (value !== null && value !== previous) runOnJS(setSettled)(value);
    },
  );

  return (
    <KeyboardHeightContext value={height}>
      <SettledKeyboardHeightContext value={settled}>{children}</SettledKeyboardHeightContext>
    </KeyboardHeightContext>
  );
}

/** Altura do teclado a partir da base da tela; zero com ele fechado. */
export function useKeyboardHeight(): DerivedValue<number> {
  const height = useContext(KeyboardHeightContext);
  if (!height) throw new Error('useKeyboardHeight precisa do KeyboardHeightProvider acima.');
  return height;
}

/**
 * Altura em que o teclado parou, pelo React. Vai no estilo do que acompanha o
 * teclado, depois do estilo animado: garante a posição final quando o
 * Reanimated atrasa (ver o KeyboardHeightProvider).
 */
export function useSettledKeyboardHeight(): number {
  const settled = useContext(SettledKeyboardHeightContext);
  if (settled === null) {
    throw new Error('useSettledKeyboardHeight precisa do KeyboardHeightProvider acima.');
  }
  return settled;
}
