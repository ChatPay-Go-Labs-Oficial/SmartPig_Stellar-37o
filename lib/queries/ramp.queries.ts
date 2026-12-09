import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { retryUnlessClientError } from '@/lib/api/errors';
import * as rampApi from '@/lib/api/ramp';
import {
  FINAL_RAMP_STATUSES,
  type RampCountry,
  type RampOrder,
  type RampProvider,
} from '@/lib/api/ramp';

export const rampKeys = {
  capabilities: ['ramp', 'capabilities'] as const,
  kycSituations: (accountId: string) => ['ramp', 'kyc', accountId] as const,
  kycSituation: (accountId: string, country: string, provider: string) =>
    ['ramp', 'kyc', accountId, country, provider] as const,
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

/**
 * O cadastro de um parceiro num país, consultado no parceiro: no México, o da
 * Etherfuse, que a segunda forma pede (o passo extra). Lido a cada abertura do
 * Depositar e do Sacar.
 */
export function useProviderKycSituation(
  accountId: string | null,
  country: RampCountry | null,
  provider: RampProvider | null,
  /** Consulta de novo enquanto está em análise (a tela do passo extra, 52l). */
  poll = false,
) {
  return useQuery({
    queryKey: rampKeys.kycSituation(accountId ?? '', country ?? '', provider ?? ''),
    queryFn: () => rampApi.getKycSituation(country!, provider!),
    enabled: !!accountId && !!country && !!provider,
    staleTime: 0,
    retry: retryUnlessClientError,
    refetchInterval: (query) =>
      poll && query.state.data?.status === 'in_review' ? KYC_POLL_MS : false,
    meta: { skipErrorToast: true },
  });
}

/** De quanto em quanto tempo o passo extra em análise é consultado. */
const KYC_POLL_MS = 10_000;

/**
 * As profissões do parceiro do passo extra (52e): o código e o nome em
 * inglês. A lista quase não muda.
 */
export function useExtraStepOccupations(enabled: boolean) {
  return useQuery({
    queryKey: ['ramp', 'extra-step', 'occupations'] as const,
    queryFn: rampApi.listExtraStepOccupations,
    enabled,
    staleTime: 24 * 60 * 60_000,
    retry: retryUnlessClientError,
    meta: { skipErrorToast: true },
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
