import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { V2Colors } from '@/constants/theme-v2';
import { KeyboardHeightProvider } from '@/hooks/use-keyboard-height';
import { useKycCountry } from '@/hooks/use-kyc-country';
import { useLocaleReady } from '@/hooks/use-locale';
import { sweepKycTempFiles } from '@/lib/kyc/files';
import { useAuthStore } from '@/lib/stores/auth.store';
import { holdKycDraft, useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Cadastro Pix novo (Figma "Carteira · Cadastro Pix (novo)"), aberto por cima
 * das abas. As telas só aparecem com o rascunho desta conta já lido e no país
 * da conta: a abertura (40a ou 40f) depende dele, e o rascunho de outra conta
 * ou de outro país nunca chega à tela.
 */
export default function KycLayout() {
  const contractId = useAuthStore((s) => s.contractId);
  const country = useKycCountry();
  const localeReady = useLocaleReady();
  const hydrated = useKycDraftStore(
    (s) => contractId !== null && s.hydrated && s.owner === contractId,
  );
  const ready = useKycDraftStore((s) => hydrated && localeReady && s.draft.country === country);

  useEffect(() => {
    if (contractId) void useKycDraftStore.getState().hydrate(contractId);
  }, [contractId]);

  useEffect(() => {
    if (hydrated && localeReady) useKycDraftStore.getState().adoptCountry(country);
  }, [hydrated, localeReady, country]);

  // Aprovação vista com o cadastro aberto: o rascunho só sai quando ele fechar.
  useEffect(() => holdKycDraft(), []);

  // Foto ou PDF que ficou para trás (app fechado no meio, erro): sai ao abrir
  // e ao fechar o cadastro.
  useEffect(() => {
    sweepKycTempFiles();
    return sweepKycTempFiles;
  }, []);

  if (!ready) return <View style={styles.loading} />;

  // O teclado é medido aqui, uma vez para o fluxo todo, para o rodapé das telas.
  return (
    <KeyboardHeightProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: V2Colors.background },
          // Sem animação entre as telas: a de deslizar dispara o
          // startViewTransition nas views das telas, e com o Fabric o mount
          // layer estoura com "addViewAt: cannot insert view [...] View
          // already has a parent" ao reinserir a view
          // (software-mansion/react-native-screens#3249; o fix #3250 no RNS
          // não basta, o RN core pré-compilado ainda não trata isso).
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
