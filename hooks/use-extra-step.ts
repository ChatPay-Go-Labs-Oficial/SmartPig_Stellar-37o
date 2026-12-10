import { useCallback, useState } from 'react';
import { Keyboard } from 'react-native';
import { router, useNavigation } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { readApiError } from '@/lib/api/errors';
import { submitExtraStep, type ExtraStepSubmit, type RampKycSituationDetail } from '@/lib/api/ramp';
import type { ExtraStepScreen } from '@/lib/extra-step/flow';
import { rampKeys } from '@/lib/queries/ramp.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepFlowStore } from '@/lib/stores/extra-step.store';

/**
 * Navegação do passo extra (Figma 52c a 52p), aberto por cima das abas a
 * partir do Depositar ou do Sacar.
 */
export function useExtraStepNavigation() {
  const navigation = useNavigation();

  /**
   * Fecha o passo extra inteiro (X, "Sair", "Continuar com a forma atual",
   * "Entendi" ou a aprovação). A Carteira reabre o Depositar ou o Sacar onde
   * a pessoa estava; com `approved`, na forma nova (52m).
   */
  const exit = useCallback(
    (approved = false) => {
      Keyboard.dismiss();
      useExtraStepFlowStore.getState().finish(approved);
      const parent = navigation.getParent();
      if (parent?.canGoBack()) parent.goBack();
      else router.dismissTo('/(tabs)');
    },
    [navigation],
  );

  /**
   * Leva a uma tela com só a abertura embaixo: depois do envio, o voltar não
   * passa de novo pelos dados já enviados. A situação fica sozinha na pilha.
   */
  const resetTo = useCallback(
    (screen: ExtraStepScreen) => {
      navigation.dispatch(
        CommonActions.reset(
          screen === 'status'
            ? { index: 0, routes: [{ name: 'status' }] }
            : { index: 1, routes: [{ name: 'index' }, { name: screen }] },
        ),
      );
    },
    [navigation],
  );

  return { exit, resetTo };
}

export type ExtraStepSendNotice = 'taxId' | 'failed' | null;

/**
 * Envio do passo extra (52g) ou de um item recusado (52n). A situação que o
 * servidor devolve vai direto para a consulta: a tela seguinte já abre com ela.
 */
export function useExtraStepSend() {
  const queryClient = useQueryClient();
  const contractId = useAuthStore((s) => s.contractId);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<ExtraStepSendNotice>(null);

  const send = useCallback(
    async (dto: ExtraStepSubmit): Promise<RampKycSituationDetail | null> => {
      setSending(true);
      try {
        const situation = await submitExtraStep(dto);
        queryClient.setQueryData(
          rampKeys.kycSituation(contractId ?? '', 'MX', 'etherfuse'),
          situation,
        );
        return situation;
      } catch (error) {
        const { status, code } = readApiError(error);
        // Já aprovado (outro aparelho, um aviso que chegou antes): a situação
        // mostra a aprovação.
        if (status === 409 && code === 'RAMP_KYC_ALREADY_APPROVED') {
          await queryClient.invalidateQueries({
            queryKey: rampKeys.kycSituation(contractId ?? '', 'MX', 'etherfuse'),
          });
          return queryClient.getQueryData<RampKycSituationDetail>(
            rampKeys.kycSituation(contractId ?? '', 'MX', 'etherfuse'),
          ) ?? null;
        }
        const fields = isFieldsError(error) ? error.response.data.fields : null;
        setNotice(fields?.taxId ? 'taxId' : 'failed');
        return null;
      } finally {
        setSending(false);
      }
    },
    [contractId, queryClient],
  );

  return { send, sending, notice, closeNotice: () => setNotice(null) };
}

/** Erro de validação do envio, com os campos recusados (VALIDATION_ERROR). */
function isFieldsError(
  error: unknown,
): error is { response: { data: { fields: Record<string, string> } } } {
  const data = (error as { response?: { data?: { fields?: unknown } } })?.response?.data;
  return !!data && typeof data.fields === 'object' && data.fields !== null;
}
