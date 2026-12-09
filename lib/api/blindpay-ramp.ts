import { apiClient } from './client';

export type RampStatus =
  | 'PENDING'
  | 'AWAITING_PAYMENT'
  | 'PROCESSING'
  | 'DELEGATION_NEEDED'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED';

export interface RampHistoryTransaction {
  id: string;
  direction: 'ONRAMP' | 'OFFRAMP';
  /** Valores decimais normalizados pelo backend, sem unidades internas. */
  amountBrl: string | null;
  amountUsdc: string | null;
  status: RampStatus;
  completedAt: string | null;
  createdAt: string;
}

export async function listRampTransactions(): Promise<RampHistoryTransaction[]> {
  const { data } = await apiClient.get<RampHistoryTransaction[]>('/ramp/transactions');
  return data;
}
