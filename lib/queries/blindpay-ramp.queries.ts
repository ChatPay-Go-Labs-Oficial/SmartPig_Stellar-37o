import { useQuery } from '@tanstack/react-query';
import { signXdr } from '@/lib/stellar/kit';
import * as rampApi from '@/lib/api/blindpay-ramp';

export const blindpayRampKeys = {
  history: (userId: string) => ['blindpay-ramp-history', userId] as const,
};

const TERMINAL_STATUSES = new Set(['COMPLETED', 'FAILED', 'REFUNDED']);

export function useRampTransactions(userId: string | null) {
  return useQuery({
    queryKey: blindpayRampKeys.history(userId ?? ''),
    queryFn: rampApi.listRampTransactions,
    enabled: !!userId,
    staleTime: 30_000,
    refetchInterval: (query) =>
      query.state.data?.some((transaction) => !TERMINAL_STATUSES.has(transaction.status))
        ? 5_000
        : false,
  });
}

/** Assina um XDR montado pelo backend (ex.: a trustline do cadastro). */
export async function signBlindPayXdr(unsignedXdr: string): Promise<string> {
  return signXdr(unsignedXdr);
}
