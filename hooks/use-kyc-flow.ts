import { useCallback, useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import {
  KYC_DATA_SCREENS,
  useKycDraftStore,
  type KycDataScreen,
  type KycStage,
} from '@/lib/stores/kyc-draft.store';

/**
 * Para onde vai o "Continuar de onde parei" (40f): a tela onde a pessoa parou
 * ou, sem ela, o começo da primeira etapa pendente. Null quando não há tela
 * para a próxima etapa.
 */
export function nextKycScreen(
  resumeAt: KycDataScreen | null,
  completed: readonly KycStage[],
): KycDataScreen | null {
  if (resumeAt) return resumeAt;
  if (!completed.includes('data')) return 'name';
  // TODO(parte 2): "Documento e selfie" entra aqui.
  return null;
}

/** Navegação do cadastro Pix (pilha app/kyc, aberta por cima das abas). */
export function useKycFlow() {
  const navigation = useNavigation();

  /**
   * Fecha o cadastro inteiro (X, "Sair"), com o rascunho já gravado. A pilha
   * do cadastro sai de uma vez e volta para onde a pessoa estava.
   */
  const close = useCallback(() => {
    Keyboard.dismiss();
    void useKycDraftStore.getState().flush();
    const parent = navigation.getParent();
    if (parent?.canGoBack()) parent.goBack();
    // Aberto direto por link, sem as abas embaixo.
    else router.dismissTo('/(tabs)');
  }, [navigation]);

  const start = useCallback(() => {
    router.push('/kyc/name');
  }, []);

  /** Reabre a tela onde a pessoa parou, com as anteriores na pilha (o voltar segue funcionando). */
  const resume = useCallback(
    (screen: KycDataScreen) => {
      const chain = KYC_DATA_SCREENS.slice(0, KYC_DATA_SCREENS.indexOf(screen) + 1);
      navigation.dispatch(
        CommonActions.reset({
          index: chain.length,
          routes: [{ name: 'index' }, ...chain.map((name) => ({ name }))],
        }),
      );
    },
    [navigation],
  );

  return { close, start, resume };
}

/**
 * Teclado entre as telas do cadastro. O OK do teclado avança sem fechá-lo
 * (submitBehavior "submit") e a tela seguinte só troca o foco de campo: fechar
 * e abrir em seguida às vezes deixava o campo novo focado com o teclado
 * fechado, porque o pedido de fechar chegava depois. A tela que chega sem campo
 * para focar (já preenchida) fecha o teclado: o foco ficaria no campo da tela
 * de trás, escondida embaixo desta.
 */
export function useKeyboardOnArrival(focusesField: boolean) {
  const [closeOnArrival] = useState(!focusesField);
  useEffect(() => {
    if (closeOnArrival) Keyboard.dismiss();
  }, [closeOnArrival]);
}

/** Grava a tela como ponto de retomada sempre que ela aparece. */
export function useKycResumePoint(screen: KycDataScreen) {
  useFocusEffect(
    useCallback(() => {
      useKycDraftStore.getState().setResumeAt(screen);
    }, [screen]),
  );
}
