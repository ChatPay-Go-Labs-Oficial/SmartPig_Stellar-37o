import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { V2Colors } from '@/constants/theme-v2';
import { KeyboardHeightProvider } from '@/hooks/use-keyboard-height';
import { useLocaleReady } from '@/hooks/use-locale';
import { sweepKycTempFiles } from '@/lib/kyc/files';
import { useExtraStepDraftStore } from '@/lib/stores/extra-step.store';

/**
 * Passo extra da segunda forma do México (Figma 52c a 52p), aberto por cima
 * das abas a partir do Depositar ou do Sacar. As telas só aparecem com o
 * rascunho lido do aparelho.
 */
export default function ExtraStepLayout() {
  const localeReady = useLocaleReady();
  const [hydrated, setHydrated] = useState(() => useExtraStepDraftStore.persist.hasHydrated());

  useEffect(() => {
    if (hydrated) return;
    const unsubscribe = useExtraStepDraftStore.persist.onFinishHydration(() => setHydrated(true));
    if (useExtraStepDraftStore.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, [hydrated]);

  // Foto ou PDF do comprovante que ficou para trás (app fechado no meio).
  useEffect(() => {
    sweepKycTempFiles();
    return sweepKycTempFiles;
  }, []);

  if (!hydrated || !localeReady) return <View style={styles.loading} />;

  return (
    <KeyboardHeightProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: V2Colors.background },
          // Sem animação entre as telas, como no cadastro (app/kyc/_layout).
          animation: 'none',
        }}
      />
    </KeyboardHeightProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
});
