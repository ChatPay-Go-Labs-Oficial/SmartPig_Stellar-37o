import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { retryUnlessClientError } from '@/lib/api/errors';
import * as rampApi from '@/lib/api/ramp';
import {
  FINAL_RAMP_STATUSES,
  type DepositQuoteRequest,
  type RampOrder,
  type WithdrawalQuoteRequest,
} from '@/lib/api/ramp';

export const rampKeys = {
  capabilities: ['ramp', 'capabilities'] as const,
  kycSituations: (accountId: string) => ['ramp', 'kyc', accountId] as const,
  deposit: (id: string) => ['ramp', 'deposit', id] as const,
  withdrawal: (id: string) => ['ramp', 'withdrawal', id] as const,
};

/** De quanto em quanto tempo a operação em andamento é consultada. */
const ORDER_POLL_MS = 4000;

/** Consulta de novo enquanto a operação não chega a um estado final. */
function pollUntilFinal(data: RampOrder | undefined): number | false {
  return data?.status && FINAL_RAMP_STATUSES.has(data.status) ? false : ORDER_POLL_MS;
}

/**
 * O que existe em cada país para a conta. A configuração muda sem versão nova
 * do app (o administrador liga e desliga rotas), então vale por pouco tempo.
 */
export function useRampCapabilities(enabled = true) {
  return useQuery({
    queryKey: rampKeys.capabilities,
    queryFn: rampApi.getRampCapabilities,
    enabled,
    staleTime: 60_000,
    retry: retryUnlessClientError,
  });
}

/**
 * Os cadastros da conta em todos os países (53a). Lidos de novo a cada
 * abertura: a situação do país atual pode ter mudado há pouco.
 */
export function useKycSituations(accountId: string | null) {
  return useQuery({
    queryKey: rampKeys.kycSituations(accountId ?? ''),
    queryFn: rampApi.listKycSituations,
    enabled: !!accountId,
    staleTime: 0,
    retry: retryUnlessClientError,
    meta: { skipErrorToast: true },
  });
}

export function useDepositQuote() {
  return useMutation({
    mutationFn: (dto: DepositQuoteRequest) => rampApi.quoteDeposit(dto),
  });
}

export function useCreateDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quoteId: string) => rampApi.createDeposit(quoteId),
    onSuccess: (order) => {
      queryClient.setQueryData(rampKeys.deposit(order.id), order);
    },
  });
}

/**
 * O depósito em acompanhamento: consulta enquanto não chega a um estado final.
 * Só roda com a janela aberta; fechada, o depósito segue no backend e aparece
 * no Histórico.
 */
export function useDepositOrder(id: string | null) {
  return useQuery({
    queryKey: rampKeys.deposit(id ?? ''),
    queryFn: () => rampApi.getDeposit(id!),
    enabled: !!id,
    retry: retryUnlessClientError,
    refetchInterval: (query) => pollUntilFinal(query.state.data),
  });
}

export function useWithdrawalQuote() {
  return useMutation({
    mutationFn: (dto: WithdrawalQuoteRequest) => rampApi.quoteWithdrawal(dto),
  });
}

/**
 * O saque em acompanhamento, como o depósito: só com a janela aberta. O
 * backend confere com o parceiro a cada consulta.
 */
export function useWithdrawalOrder(id: string | null) {
  return useQuery({
    queryKey: rampKeys.withdrawal(id ?? ''),
    queryFn: () => rampApi.getWithdrawal(id!),
    enabled: !!id,
    retry: retryUnlessClientError,
    refetchInterval: (query) => pollUntilFinal(query.state.data),
  });
}
