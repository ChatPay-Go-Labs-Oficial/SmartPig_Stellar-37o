import type { BlindPayBankAccountRecord } from '@/lib/api/blindpay';
import { coBankName } from '@/lib/kyc/bank-account';
import { formatPhone } from '@/lib/kyc/pix-key';
import { formatCpf, onlyDigits } from '@/lib/kyc/validation';

/**
 * A conta que recebe o saque ("Recebe em", Figma 51a), a partir da conta do
 * cadastro que o backend guarda: a chave Pix no Brasil e, fora dele, os dados
 * da conta como o parceiro os recebeu (`details`). Funções puras: os textos
 * ficam na tela.
 *
 * - Brasil: "CPF · 123.456.789-09", "Celular · (21) 99999-9999";
 * - México: "CLABE · 012180001234567890";
 * - Argentina: "CBU · …", "CVU · …" ou "Alias · ana.fernandez.mp";
 * - Colômbia: "Bancolombia · Poupança · 4321".
 *
 * Conta sem os dados (cadastro anterior a eles): só o tipo.
 */
export type PayoutAccount =
  | { kind: 'pix'; keyType: 'cpf' | 'email' | 'phone' | 'evp'; key: string }
  | { kind: 'clabe'; clabe: string }
  | { kind: 'transfers'; type: 'CBU' | 'CVU' | 'ALIAS'; account: string }
  | { kind: 'achCop'; bank: string; accountKind: 'saving' | 'checking'; last: string }
  | { kind: 'unknown' };

/**
 * A conta que o saque usa: a mais recente do cadastro, a mesma que o backend
 * escolhe quando o pedido não diz qual.
 */
export function latestPayoutAccount(
  accounts: readonly BlindPayBankAccountRecord[] | undefined,
): BlindPayBankAccountRecord | null {
  if (!accounts || accounts.length === 0) return null;
  return accounts.reduce((latest, account) =>
    Date.parse(account.createdAt) > Date.parse(latest.createdAt) ? account : latest,
  );
}

function text(details: Record<string, unknown> | null | undefined, key: string): string {
  const value = details?.[key];
  return typeof value === 'string' ? value.trim() : '';
}

/** Tipo da chave Pix pelo formato: celular com +55, e-mail, CPF ou aleatória. */
function pixAccount(key: string): PayoutAccount {
  const value = key.trim();
  if (value.startsWith('+')) return { kind: 'pix', keyType: 'phone', key: formatPhone(value) };
  if (value.includes('@')) return { kind: 'pix', keyType: 'email', key: value.toLowerCase() };
  if (/^\d{11}$/.test(onlyDigits(value)) && !/[a-f]/i.test(value)) {
    return { kind: 'pix', keyType: 'cpf', key: formatCpf(value) };
  }
  return { kind: 'pix', keyType: 'evp', key: value.toLowerCase() };
}

export function payoutAccountOf(account: BlindPayBankAccountRecord): PayoutAccount {
  const details = account.details;
  switch (account.type) {
    case 'pix':
      return account.pixKey ? pixAccount(account.pixKey) : { kind: 'unknown' };
    case 'spei_bitso': {
      const clabe = onlyDigits(text(details, 'spei_clabe'));
      return clabe ? { kind: 'clabe', clabe } : { kind: 'unknown' };
    }
    case 'transfers_bitso': {
      const value = text(details, 'transfers_account');
      const type = text(details, 'transfers_type').toUpperCase();
      if (!value) return { kind: 'unknown' };
      return {
        kind: 'transfers',
        type: type === 'CBU' || type === 'CVU' ? type : 'ALIAS',
        account: value,
      };
    }
    case 'ach_cop_bitso': {
      const number = onlyDigits(text(details, 'ach_cop_bank_account'));
      const code = text(details, 'ach_cop_bank_code');
      if (!number || !code) return { kind: 'unknown' };
      return {
        kind: 'achCop',
        bank: coBankName(code) ?? code,
        accountKind: text(details, 'account_type') === 'checking' ? 'checking' : 'saving',
        last: number.slice(-4),
      };
    }
    default:
      return { kind: 'unknown' };
  }
}
