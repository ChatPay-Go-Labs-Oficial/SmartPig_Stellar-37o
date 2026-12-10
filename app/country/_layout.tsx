import { Stack } from 'expo-router';
import { V2Colors } from '@/constants/theme-v2';
import { KeyboardHeightProvider } from '@/hooks/use-keyboard-height';

/**
 * País e idioma (Figma "Entrada · País e idioma" e "Perfil · País e idioma"),
 * por cima das abas: a escolha do primeiro acesso (48a a 48d) e as trocas
 * pelas Preferências (49b a 49d). O rodapé das telas usa a altura do teclado.
 */
export default function CountryLayout() {
  return (
    <KeyboardHeightProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: V2Colors.background },
          freezeOnBlur: false,
          // Sem animação entre as telas, como no cadastro: a de deslizar
          // derruba o app no Android com o Fabric (react-native-screens#3249).
          animation: 'none',
        }}
      />
    </KeyboardHeightProvider>
  );
}
