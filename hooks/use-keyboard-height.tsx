import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { Keyboard, Platform } from 'react-native';
import {
  useAnimatedKeyboard,
  useDerivedValue,
  useSharedValue,
  type DerivedValue,
} from 'react-native-reanimated';

const KeyboardHeightContext = createContext<DerivedValue<number> | null>(null);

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
 */
export function KeyboardHeightProvider({ children }: { children: ReactNode }) {
  const keyboard = useAnimatedKeyboard();
  const open = useSharedValue(Platform.OS !== 'android' || Keyboard.isVisible());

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
  return <KeyboardHeightContext value={height}>{children}</KeyboardHeightContext>;
}

/** Altura do teclado a partir da base da tela; zero com ele fechado. */
export function useKeyboardHeight(): DerivedValue<number> {
  const height = useContext(KeyboardHeightContext);
  if (!height) throw new Error('useKeyboardHeight precisa do KeyboardHeightProvider acima.');
  return height;
}
