import { apiClient } from './client';
import type { RampFiatCurrency } from './ramp';

export type RampStatus =
  | 'PENDING'
  | 'AWAITING_PAYMENT'
  | 'PROCESSING'
  | 'ON_HOLD'
  | 'DELEGATION_NEEDED'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED';

export interface RampHistoryTransaction {
  id: string;
  direction: 'ONRAMP' | 'OFFRAMP';
  /** Moeda local da operação: diz o país e a forma. Antes do país, sempre BRL. */
  fiatCurrency?: RampFiatCurrency | null;
  /** Valor na moeda local; `amountBrl` só vem no real. */
  amountFiat?: string | null;
  /** Valores decimais normalizados pelo backend, sem unidades internas. */
  amountBrl: string | null;
  amountUsdc: string | null;
  /** O saque que venceu sem assinatura vem como FAILED. */
  status: RampStatus;
  completedAt: string | null;
  createdAt: string;
}

/** Depósitos e saques de todos os países, do mais novo ao mais antigo. */
export async function listRampTransactions(): Promise<RampHistoryTransaction[]> {
  const { data } = await apiClient.get<RampHistoryTransaction[]>('/ramp/transactions');
  return data;
}
