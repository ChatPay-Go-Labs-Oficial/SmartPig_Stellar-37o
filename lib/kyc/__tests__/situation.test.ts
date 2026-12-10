import { describe, expect, it } from '@jest/globals';

import type { BlindPayReceiverRecord, KycStatus, KycStatusResponse } from '@/lib/api/blindpay';
import { isRampCleared, kycSituationOf } from '@/lib/kyc/situation';

const receiver = {
  createdAt: '2026-12-01T10:00:00.000Z',
  bankAccounts: [{ id: 'ba_1' }],
  blockchainWallets: [{ id: 'bw_1', address: 'GABC' }],
} as unknown as BlindPayReceiverRecord;

function status(kycStatus: KycStatus, rfi: unknown = null): KycStatusResponse {
  return {
    kycStatus,
    rejectionReason: null,
    warnings: null,
    rfi,
    canResubmit: false,
    updatedAt: '2026-12-02T10:00:00.000Z',
  };
}

function situation(kycStatus: KycStatus, extra: { rfi?: unknown; answeredAt?: string } = {}) {
  return kycSituationOf({
    receiver,
    receiverError: false,
    status: status(kycStatus, extra.rfi ?? null),
    statusError: false,
    draftReady: true,
    draftStarted: false,
    remaining: 0,
    country: 'BR',
    answeredAt: extra.answeredAt ?? null,
  });
}

const ANSWERED = '2026-12-03T10:00:00.000Z';

describe('liberação de depósito e saque', () => {
  it('aprovado libera', () => {
    expect(isRampCleared(situation('APPROVED'))).toBe(true);
  });

  it('pedido respondido com operações ativas: aviso de análise, depósito e saque liberados', () => {
    const answered = situation('APPROVED_RFI', { answeredAt: ANSWERED });
    expect(answered).toMatchObject({ kind: 'review', answeredAt: ANSWERED, operational: true });
    expect(isRampCleared(answered)).toBe(true);
  });

  it('pedido respondido em outro aparelho, com operações ativas, também libera', () => {
    const answered = situation('APPROVED_RFI', {
      rfi: { status: 'submitted', submitted_at: ANSWERED },
    });
    expect(answered).toMatchObject({ kind: 'review', operational: true });
    expect(isRampCleared(answered)).toBe(true);
  });

  it('pedido respondido com operações suspensas segue travado até a análise', () => {
    const answered = situation('COMPLIANCE_REQUEST', { answeredAt: ANSWERED });
    expect(answered).toMatchObject({ kind: 'review', operational: false });
    expect(isRampCleared(answered)).toBe(false);
  });

  it('cadastro em análise trava', () => {
    const review = situation('VERIFYING');
    expect(review).toMatchObject({ kind: 'review', operational: false });
    expect(isRampCleared(review)).toBe(false);
  });
});
