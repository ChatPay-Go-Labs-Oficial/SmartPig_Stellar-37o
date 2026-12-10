import type { CreateBankAccountRequest } from '@/lib/api/blindpay';
import { onlyDigits } from '@/lib/kyc/validation';

/**
 * Conta dos saques no México, na Argentina e na Colômbia (42i, 42k e 42p), no
 * lugar da chave Pix. Funções puras: o rascunho guarda o que a pessoa digitou
 * (`account`), e o tipo sai dele.
 *
 * - México: CLABE de 18 dígitos (SPEI), com dígito verificador.
 * - Argentina: CBU ou CVU de 22 dígitos (o CVU, de carteira digital, começa
 *   com 000), ou o alias de 6 a 20 caracteres.
 * - Colômbia: o banco numa lista, o tipo (poupança ou corrente) e o número da
 *   conta (ACH COP).
 */

/** Países em que a conta é um número só, que diz o tipo e o banco. */
export type BankAccountCountry = 'MX' | 'AR';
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

// ─── Colômbia ────────────────────────────────────────────────────────────────

export interface CoBank {
  /** Código na lista da BlindPay (`ach_cop_bank_code`), como ela escreve. */
  code: string;
  name: string;
  /** Outros nomes que a busca encontra. */
  alias?: string;
}

/**
 * Bancos da ACH COP na BlindPay (GET /v1/available/bank-details?rail=
 * ach_cop_bitso, conferido em 06/12/2026: 45, todos ativos). Os 8 do Figma
 * (42p) vêm primeiro, na ordem dele; os outros, em ordem alfabética. O
 * Scotiabank Colpatria virou DAVIbank em 12/2025, e a BlindPay já usa o nome
 * novo: a lista mostra os dois.
 */
export const CO_BANKS: readonly CoBank[] = [
  { code: '007', name: 'Bancolombia' },
  { code: '051', name: 'Davivienda', alias: 'Banco Davivienda' },
  { code: '001', name: 'Banco de Bogotá' },
  { code: '013', name: 'BBVA Colombia' },
  { code: '023', name: 'Banco de Occidente' },
  { code: '2', name: 'Banco Popular' },
  { code: '019', name: 'DAVIbank (Scotiabank Colpatria)', alias: 'Colpatria Scotiabank' },
  { code: '507', name: 'Nequi' },
  { code: '040', name: 'Banco Agrario' },
  { code: '052', name: 'Banco AV Villas' },
  { code: '032', name: 'Banco Caja Social', alias: 'BCSC' },
  { code: '067', name: 'Banco Compartir' },
  { code: '097', name: 'Banco Dale' },
  { code: '062', name: 'Banco Falabella' },
  { code: '063', name: 'Banco Finandina' },
  { code: '064', name: 'Banco Multibank' },
  { code: '047', name: 'Banco Mundo Mujer' },
  { code: '060', name: 'Banco Pichincha' },
  { code: '058', name: 'Banco ProCredit' },
  { code: '069', name: 'Banco Serfinanza' },
  { code: '012', name: 'Banco Sudameris', alias: 'GNB' },
  { code: '053', name: 'Banco W' },
  { code: '059', name: 'Bancamía' },
  { code: '031', name: 'Bancóldex' },
  { code: '061', name: 'Bancoomeva' },
  { code: '9', name: 'Citibank' },
  { code: '1812', name: 'Coink' },
  { code: '370', name: 'Coltefinanciera' },
  { code: '292', name: 'Confiar' },
  { code: '66', name: 'Coopcentral' },
  { code: '283', name: 'Cooperativa Financiera de Antioquia', alias: 'CFA' },
  { code: '289', name: 'Cotrafa Cooperativa Financiera' },
  { code: '118', name: 'Crezcamos' },
  { code: '551', name: 'Daviplata' },
  { code: '121', name: 'Financiera Juriscoop' },
  { code: '1814', name: 'Global66' },
  { code: '637', name: 'Iris' },
  { code: '006', name: 'Itaú' },
  { code: '1070', name: 'Lulo Bank' },
  { code: '801', name: 'Movii' },
  { code: '1809', name: 'Nubank', alias: 'Nu' },
  { code: '1803', name: 'Powwi' },
  { code: '1811', name: 'RappiPay' },
  { code: '65', name: 'Santander Business Bank Colombia' },
  { code: '1804', name: 'Ualá' },
];

/** Nome do banco pelo código; null fora da lista. */
export function coBankName(code: string): string | null {
  return CO_BANKS.find((bank) => bank.code === code)?.name ?? null;
}

/** O número da conta tem só dígitos; o tamanho muda de banco para banco. */
export const CO_ACCOUNT_MIN_LENGTH = 6;
export const CO_ACCOUNT_MAX_LENGTH = 20;

export function normalizeCoAccount(value: string): string {
  return onlyDigits(value).slice(0, CO_ACCOUNT_MAX_LENGTH);
}

export function isValidCoAccount(value: string): boolean {
  return value.length >= CO_ACCOUNT_MIN_LENGTH && /^\d+$/.test(value);
}

/** Banco da lista, tipo e número escolhidos. */
export function coAccountReady(bankCode: string, kind: string, account: string): boolean {
  return coBankName(bankCode) !== null && (kind === 'saving' || kind === 'checking') &&
    isValidCoAccount(account);
}

/**
 * A conta como o backend recebe (`achCop`, PR #49). O titular é a pessoa do
 * cadastro, com nome e sobrenome separados, e o documento é a cédula de Seus
 * dados: de estrangeiro (`CE`) quando esse foi o documento enviado, de
 * cidadania (`CC`) nos outros casos, passaporte incluído.
 */
export function coAccountDetails(input: {
  firstName: string;
  lastName: string;
  cedula: string;
  foreignId: boolean;
  email: string;
  bankCode: string;
  account: string;
  kind: 'saving' | 'checking';
}): Pick<CreateBankAccountRequest, 'achCop'> {
  return {
    achCop: {
      beneficiaryFirstName: input.firstName,
      beneficiaryLastName: input.lastName,
      documentType: input.foreignId ? 'CE' : 'CC',
      documentId: input.cedula,
      email: input.email,
      bankCode: input.bankCode,
      bankAccount: input.account,
      accountType: input.kind,
    },
  };
}

/** A conta colombiana já registrada na BlindPay tem este banco e este número. */
export function sameStoredCoAccount(
  bankCode: string,
  account: string,
  details: Record<string, unknown> | null | undefined,
): boolean {
  if (!details) return false;
  return details.ach_cop_bank_code === bankCode && details.ach_cop_bank_account === account;
}

/** Os 4 últimos dígitos da conta, para o resumo (42b): "Bancolombia · Poupança · 4321". */
export function lastDigits(account: string): string {
  return account.slice(-4);
}
