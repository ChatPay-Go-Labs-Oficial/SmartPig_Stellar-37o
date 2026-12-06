import type { CreateBankAccountRequest } from '@/lib/api/blindpay';
import type { KycCountry } from '@/lib/kyc/country';
import { onlyDigits } from '@/lib/kyc/validation';

/**
 * Conta dos saques no México e na Argentina (42i e 42k), no lugar da chave Pix.
 * Funções puras: o rascunho guarda o que a pessoa digitou (`account`), e o
 * tipo sai dele.
 *
 * - México: CLABE de 18 dígitos (SPEI), com dígito verificador.
 * - Argentina: CBU ou CVU de 22 dígitos (o CVU, de carteira digital, começa
 *   com 000), ou o alias de 6 a 20 caracteres.
 */

export type BankAccountCountry = Exclude<KycCountry, 'BR'>;
export type BankAccountType = 'CLABE' | 'CBU' | 'CVU' | 'ALIAS';

export const CLABE_LENGTH = 18;
export const CBU_LENGTH = 22;
/** Mesma regra do backend (ramp-rail-validation) e da BlindPay. */
const ALIAS = /^[A-Za-z0-9.-]{6,20}$/;
const ALIAS_MAX_LENGTH = 20;

/** O que o rascunho guarda: os dígitos da CLABE; na Argentina, o texto sem espaços. */
export function normalizeAccountInput(country: BankAccountCountry, value: string): string {
  if (country === 'MX') return onlyDigits(value).slice(0, CLABE_LENGTH);
  const text = value.replace(/\s/g, '');
  // Só dígitos é CBU ou CVU (22); com letra, alias (até 20).
  return /^\d*$/.test(text) ? text.slice(0, CBU_LENGTH) : text.slice(0, ALIAS_MAX_LENGTH);
}

/** Tipo da conta pelo que foi digitado. Na Argentina, só dígitos é CBU ou CVU. */
export function accountType(country: BankAccountCountry, account: string): BankAccountType {
  if (country === 'MX') return 'CLABE';
  if (/^\d+$/.test(account)) return account.startsWith('000') ? 'CVU' : 'CBU';
  return 'ALIAS';
}

/**
 * Dígito verificador da CLABE: os 17 primeiros dígitos com os pesos 3, 7 e 1,
 * somando só a unidade de cada produto.
 */
export function isValidClabe(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== CLABE_LENGTH) return false;
  const weights = [3, 7, 1];
  let sum = 0;
  for (let i = 0; i < CLABE_LENGTH - 1; i++) sum += (Number(d[i]) * weights[i % 3]) % 10;
  return (10 - (sum % 10)) % 10 === Number(d[CLABE_LENGTH - 1]);
}

/** Dígito de um bloco do CBU: pesos 3, 1, 7 e 9, repetidos a partir da direita. */
function cbuBlockValid(block: string): boolean {
  const weights = [3, 1, 7, 9];
  const body = block.slice(0, -1);
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    sum += Number(body[body.length - 1 - i]) * weights[i % 4];
  }
  return (10 - (sum % 10)) % 10 === Number(block[block.length - 1]);
}

/**
 * CBU: 22 dígitos em dois blocos, cada um com o seu dígito verificador (banco
 * e agência; conta). O CVU tem os 22 dígitos e o 000 do início; o verificador
 * dele fica com a BlindPay, que confere a conta ao criá-la.
 */
export function isValidCbu(value: string): boolean {
  if (!/^\d{22}$/.test(value)) return false;
  return cbuBlockValid(value.slice(0, 8)) && cbuBlockValid(value.slice(8));
}

/** A conta digitada está completa e no formato certo. */
export function isValidAccount(country: BankAccountCountry, account: string): boolean {
  switch (accountType(country, account)) {
    case 'CLABE':
      return isValidClabe(account);
    case 'CBU':
      return isValidCbu(account);
    case 'CVU':
      return /^\d{22}$/.test(account);
    case 'ALIAS':
      return ALIAS.test(account);
  }
}

/**
 * Já dá para dizer que a conta está errada: a CLABE e o CBU com todos os
 * dígitos, e o alias com caractere que ele não aceita. Antes disso o campo não
 * mostra erro, como o CPF (40h).
 */
export function accountLooksComplete(country: BankAccountCountry, account: string): boolean {
  const type = accountType(country, account);
  if (type === 'ALIAS') return /[^A-Za-z0-9.-]/.test(account);
  return account.length === (type === 'CLABE' ? CLABE_LENGTH : CBU_LENGTH);
}

/** CLABE em grupos, como no Figma: 012 180 00123456789 0. */
export function formatAccountInput(country: BankAccountCountry, account: string): string {
  if (country !== 'MX') return account;
  const d = account;
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
  if (d.length <= 17) return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 17)} ${d.slice(17)}`;
}

/**
 * Bancos mais usados, pelo código do início da conta: os 3 primeiros dígitos
 * da CLABE (Banxico) e do CBU (BCRA); no CVU, os 7 primeiros. Banco fora da
 * lista não aparece: a conta segue valendo.
 */
const MX_BANKS: Record<string, string> = {
  '002': 'Banamex',
  '012': 'BBVA México',
  '014': 'Santander',
  '021': 'HSBC',
  '030': 'BanBajío',
  '036': 'Inbursa',
  '044': 'Scotiabank',
  '058': 'Banregio',
  '072': 'Banorte',
  '127': 'Banco Azteca',
  '137': 'BanCoppel',
  '638': 'Nu México',
  '646': 'STP',
  '722': 'Mercado Pago',
  '728': 'Spin by OXXO',
};

const AR_BANKS: Record<string, string> = {
  '007': 'Banco Galicia',
  '011': 'Banco Nación',
  '014': 'Banco Provincia',
  '015': 'ICBC',
  '017': 'BBVA',
  '027': 'Banco Supervielle',
  '029': 'Banco Ciudad',
  '034': 'Banco Patagonia',
  '044': 'Banco Hipotecario',
  '072': 'Banco Santander',
  '143': 'Brubank',
  '191': 'Banco Credicoop',
  '285': 'Banco Macro',
  '299': 'Banco Comafi',
};

const AR_WALLETS: Record<string, string> = {
  '0000003': 'Mercado Pago',
};

/** Nome do banco pela conta digitada; null quando não dá para saber (alias, código fora da lista). */
export function bankNameOf(country: BankAccountCountry, account: string): string | null {
  const type = accountType(country, account);
  if (type === 'CLABE') return account.length >= 3 ? (MX_BANKS[account.slice(0, 3)] ?? null) : null;
  if (type === 'CBU') return account.length >= 3 ? (AR_BANKS[account.slice(0, 3)] ?? null) : null;
  if (type === 'CVU') return account.length >= 7 ? (AR_WALLETS[account.slice(0, 7)] ?? null) : null;
  return null;
}

/**
 * Os dados da conta como o backend recebe (PR #49): `spei` no México,
 * `transfers` na Argentina. O titular é o nome do cadastro: a conta precisa
 * estar no nome da pessoa.
 */
export function bankAccountDetails(
  country: BankAccountCountry,
  account: string,
  beneficiaryName: string,
): Pick<CreateBankAccountRequest, 'spei' | 'transfers'> {
  const type = accountType(country, account);
  if (type === 'CLABE') {
    return { spei: { beneficiaryName, speiProtocol: 'clabe', speiClabe: account } };
  }
  return { transfers: { transfersType: type, transfersAccount: account, beneficiaryName } };
}

/** A conta já registrada na BlindPay tem estes dados (para o envio continuar sem duplicar). */
export function sameStoredAccount(
  country: BankAccountCountry,
  account: string,
  details: Record<string, unknown> | null | undefined,
): boolean {
  if (!details) return false;
  return country === 'MX'
    ? details.spei_clabe === account
    : details.transfers_account === account;
}
