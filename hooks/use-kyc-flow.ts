import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import { documentsReady, documentsResumeRoutes, type KycRoute } from '@/lib/kyc/documents';
import { hasBrazilProfile, hasIdentityDeclaration, isNationality, requiresBrazilProfile } from '@/lib/kyc/blindpay-profile';
import { proofsReady, proofsResumeRoutes } from '@/lib/kyc/proofs';
import {
  dataScreensFor,
  draftCountry,
  useKycDraftStore,
  type KycDataScreen,
  type KycDraft,
  type KycStage,
} from '@/lib/stores/kyc-draft.store';

/**
 * Para onde vai o "Continuar de onde parei" (40f): as telas até onde a pessoa
 * parou ou, sem isso, até o primeiro item que falta na primeira etapa pendente.
 * Null quando não há tela para a próxima etapa.
 */
export function nextKycRoutes(
  resumeAt: KycDataScreen | null,
  completed: readonly KycStage[],
  draft: KycDraft,
): KycRoute[] | null {
  const country = draftCountry(draft);
  if (resumeAt) {
    const screens = dataScreensFor(country);
    // O código postal só existe no Brasil: fora dele, a retomada vai ao endereço.
    const until = screens.includes(resumeAt) ? resumeAt : 'address';
    return screens.slice(0, screens.indexOf(until) + 1).map((name) => ({ name }));
  }
  if (!completed.includes('data')) return [{ name: 'name' }];
  if (!isNationality(draft.nationality) || (draft.nationality!==country && !draft.nationalTaxId.trim())) return [{name:'identity'}];
  // Um "Editar" na revisão pode ter parado no meio de uma foto nova.
  if (!completed.includes('documents') || !documentsReady(draft) || !hasIdentityDeclaration(draft)) {
    return documentsResumeRoutes(draft);
  }
  // Os comprovantes, só na Colômbia.
  if (country === 'CO' && !proofsReady(draft)) return proofsResumeRoutes(draft);
  if (requiresBrazilProfile(draft) && !hasBrazilProfile(draft)) {
    return !draft.addressProofType || !draft.addressProofUrl ? [{name:'address-proof'}] : [{name:'brazil-profile'}];
  }
  // A chave escolhida fica no rascunho: a 42a abre com ela marcada (fora do
  // Brasil, a 42i com a conta). Com tudo feito (enviado e recusado,
  // "Refazer"), a revisão, por cima da chave.
  const payout = country === 'BR' ? 'pix' : 'account';
  if (!completed.includes('pix')) return [{ name: payout }];
  return [{ name: payout }, { name: 'review' }];
}

/** A revisão (42b) está na pilha: a pessoa veio de um "Editar". */
function reviewInStack(navigation: { getState: () => { routes: { name: string }[] } | undefined }) {
  return navigation.getState()?.routes.some((route) => route.name === 'review') ?? false;
}

/**
 * Fim de uma etapa: de volta à revisão quando a pessoa veio do "Editar" dela;
 * senão à abertura (40f), que mostra o que falta.
 */
export function useFinishKycStage() {
  const navigation = useNavigation();
  return useCallback(() => {
    // A tela seguinte não tem campo: o teclado fecha antes.
    Keyboard.dismiss();
    if (reviewInStack(navigation)) router.dismissTo('/kyc/review');
    else router.dismissAll();
  }, [navigation]);
}

/** Abre a revisão (42b), ou volta a ela quando a chave foi trocada pelo "Editar". */
export function useOpenKycReview() {
  const navigation = useNavigation();
  return useCallback(() => {
    if (reviewInStack(navigation)) router.dismissTo('/kyc/review');
    else router.push('/kyc/review');
  }, [navigation]);
}

/** Navegação do cadastro (pilha app/kyc, aberta por cima das abas). */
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
    (routes: KycRoute[]) => {
      navigation.dispatch(
        CommonActions.reset({
          index: routes.length,
          routes: [{ name: 'index' }, ...routes],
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

/** Grava a tela como ponto de retomada sempre que ela aparece (null: não grava, como no reenvio). */
export function useKycResumePoint(screen: KycDataScreen | null) {
  useFocusEffect(
    useCallback(() => {
      if (screen) useKycDraftStore.getState().setResumeAt(screen);
    }, [screen]),
  );
}

/**
 * Segura o voltar enquanto `holding` (a foto ou o PDF indo para o servidor):
 * o voltar do cabeçalho já espera o envio, mas a tecla voltar do Android e o
 * gesto de voltar do iPhone tiravam a tela no meio dele.
 */
export function useHoldBack(holding: boolean) {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !holding });
  }, [holding, navigation]);

  useFocusEffect(
    useCallback(() => {
      if (!holding) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => subscription.remove();
    }, [holding]),
  );
}
