import { readApiError } from '@/lib/api/errors';
import { rampErrorFields } from '@/lib/api/ramp';

/**
 * O que a tela do Depositar faz com cada recusa da cotação ou da criação.
 *
 * - `belowMin` / `aboveMax`: volta ao valor com o aviso (50d);
 * - `expired`: a cotação venceu (50h), atualiza;
 * - `unavailable`: a forma não está liberada para a conta (50t2);
 * - `rejected`: o parceiro recusou (50t3);
 * - `kyc`: o cadastro deixou de estar aprovado; leva à Sua verificação;
 * - `payer`: celular ou banco da Colômbia (50e), com o campo;
 * - `failed`: parceiro fora do ar, rede, ou o que não tem tela própria (50t).
 */
export type DepositErrorKind =
  | { kind: 'belowMin' }
  | { kind: 'aboveMax' }
  | { kind: 'expired' }
  | { kind: 'unavailable' }
  | { kind: 'rejected' }
  | { kind: 'kyc' }
  | { kind: 'payer'; phone: boolean; bank: boolean }
  | { kind: 'failed' };

export function classifyDepositError(error: unknown): DepositErrorKind {
  const { code } = readApiError(error);
  switch (code) {
    case 'RAMP_AMOUNT_BELOW_MIN':
      return { kind: 'belowMin' };
    case 'RAMP_AMOUNT_ABOVE_MAX':
      return { kind: 'aboveMax' };
    case 'RAMP_QUOTE_EXPIRED':
    case 'RAMP_QUOTE_NOT_FOUND':
      return { kind: 'expired' };
    case 'RAMP_ROUTE_UNAVAILABLE':
    case 'RAMP_COUNTRY_UNSUPPORTED':
      return { kind: 'unavailable' };
    case 'RAMP_PROVIDER_REJECTED':
      return { kind: 'rejected' };
    case 'RAMP_KYC_REQUIRED':
      return { kind: 'kyc' };
    case 'PAYER_RULES_INVALID': {
      const fields = rampErrorFields(error);
      const phone = 'payerPhone' in fields;
      const bank = 'payerBankCode' in fields;
      // Sem o campo, os dois: a pessoa confere o que digitou.
      return { kind: 'payer', phone: phone || !bank, bank: bank || !phone };
    }
    default:
      return { kind: 'failed' };
  }
}
