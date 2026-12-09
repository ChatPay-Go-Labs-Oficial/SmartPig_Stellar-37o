import { isAxiosError } from 'axios';
import { apiClient } from './client';

/**
 * Depósito e saque no formato neutro do backend (`/ramp/capabilities`,
 * `/ramp/deposits`). O app não sabe qual parceiro atende nem recebe
 * identificador dele: só o país, a forma e os valores. As rotas antigas do Pix
 * (`/ramp/onramp`, `/ramp/offramp`, em blindpay-ramp.ts) ficam para o app que
 * está nas lojas.
 *
 * Valores em unidades inteiras da moeda, como texto ("200.00").
 */

export type RampCountry = 'BR' | 'MX' | 'AR' | 'CO';
export type RampFiatCurrency = 'BRL' | 'MXN' | 'ARS' | 'COP';
export type RampProvider = 'blindpay' | 'etherfuse';
/** Como a pessoa paga o depósito. */
export type PayinMethod = 'pix' | 'spei' | 'transfers' | 'pse';
/** Como o saque chega a ela. */
export type PayoutMethod = 'pix' | 'spei' | 'transfers' | 'ach_cop';

// ─── O que existe em cada país ──────────────────────────────────────────────

export interface RampRouteCapability {
  provider: RampProvider;
  method: PayinMethod | PayoutMethod;
  /** Já resolvido para a conta: ligado, ou restrito com ela na lista. */
  available: boolean;
  /** Limites por operação, em dólar ("10.00"). */
  minUsd: string;
  maxUsd: string;
  kyc: { provider: RampProvider; level: 'standard' | 'enhanced' };
  /** Prazo típico até o dinheiro chegar, em minutos; null: não informado. */
  estimatedArrivalMinutes: number | null;
}

export interface RampCountryCapabilities {
  country: RampCountry;
  fiatCurrency: RampFiatCurrency;
  /** Valor em moeda local só em unidades inteiras (sem centavos). */
  wholeUnitOnly: boolean;
  deposit: RampRouteCapability[];
  withdraw: RampRouteCapability[];
}

export async function getRampCapabilities(): Promise<RampCountryCapabilities[]> {
  const { data } = await apiClient.get<RampCountryCapabilities[]>('/ramp/capabilities');
  return data;
}

// ─── Cadastro ────────────────────────────────────────────────────────────────

/** Situação de um cadastro, só em código: os textos ficam no app. */
export type RampKycStatus =
  | 'not_started'
  | 'incomplete'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'info_requested';

export interface RampKycSituation {
  country: RampCountry;
  status: RampKycStatus;
  /** Quem faz o cadastro no país; `null` sem cadastro. */
  provider: RampProvider | null;
}

/**
 * Os cadastros da conta em todos os países (`GET /ramp/kyc`), pela última
 * situação guardada, sem consultar o parceiro: é o que a troca de país mostra.
 */
export async function listKycSituations(): Promise<RampKycSituation[]> {
  const { data } = await apiClient.get<RampKycSituation[]>('/ramp/kyc');
  return data;
}

// ─── Cotação ─────────────────────────────────────────────────────────────────

export interface RampQuote {
  id: string;
  direction: 'deposit' | 'withdrawal';
  country: RampCountry;
  provider: RampProvider;
  method: PayinMethod | PayoutMethod;
  fiatCurrency: RampFiatCurrency;
  wholeUnitOnly: boolean;
  /** Depósito: quanto a pessoa paga. Saque: quanto chega na conta. */
  fiatAmount: string;
  /** Depósito: quanto chega na carteira. Saque: quanto sai dela. */
  usdAmount: string;
  /** Moeda local por dólar: o comercial e o aplicado, que já inclui a taxa do PigFi. */
  exchangeRate: { commercial: string; applied: string };
  fees: { providerUsd: string; pigfiUsd: string };
  limits: { minUsd: string; maxUsd: string; minFiat: string; maxFiat: string };
  expiresAt: string;
}

export interface DepositQuoteRequest {
  country: RampCountry;
  amountUsd: string;
  provider?: RampProvider;
  /** Só na Colômbia (PSE): celular com +57 e o código do banco no PSE. */
  payerPhone?: string;
  payerBankCode?: string;
}

export async function quoteDeposit(dto: DepositQuoteRequest): Promise<RampQuote> {
  const { data } = await apiClient.post<RampQuote>('/ramp/deposits/quote', dto);
  return data;
}

// ─── Operação ────────────────────────────────────────────────────────────────

export type RampOrderStatus =
  | 'awaiting_payment'
  | 'awaiting_signature'
  | 'processing'
  | 'on_hold'
  | 'completed'
  | 'failed'
  | 'refunded'
  | 'expired';

/** O que a pessoa precisa para pagar, por forma. */
export type PaymentInstructions =
  | { method: 'pix'; pixCode: string }
  | {
      method: 'spei';
      clabe: string;
      reference?: string;
      bankName?: string;
      recipientName?: string;
      amount?: string;
      deadline?: string;
      sourceClabeEnding?: string;
    }
  | { method: 'transfers'; account: string; accountType: string | null }
  | { method: 'pse'; paymentLink: string };

/** Motivo da falha ou do estorno. */
export type RampFailureCode = 'PAYMENT_NOT_RECEIVED' | 'BANK_TRANSFER_FAILED' | 'PROVIDER_FAILED';

export interface RampOrder {
  id: string;
  direction: 'deposit' | 'withdrawal';
  status: RampOrderStatus;
  country: RampCountry | null;
  method: PayinMethod | PayoutMethod | null;
  fiatCurrency: RampFiatCurrency;
  fiatAmount: string | null;
  usdAmount: string | null;
  /** Depósito, enquanto espera o pagamento (pode chegar depois da criação). */
  paymentInstructions: PaymentInstructions | null;
  /** Saque, enquanto espera a assinatura. */
  signing: { delegationXdr: string; trustlineXdr: string | null } | null;
  estimatedArrival: string | null;
  failure: { code: RampFailureCode | string } | null;
  createdAt: string;
  completedAt: string | null;
}

/** Estados em que a operação não muda mais. */
export const FINAL_RAMP_STATUSES: ReadonlySet<RampOrderStatus> = new Set([
  'completed',
  'failed',
  'refunded',
  'expired',
]);

export async function createDeposit(quoteId: string): Promise<RampOrder> {
  const { data } = await apiClient.post<RampOrder>('/ramp/deposits', { quoteId });
  return data;
}

export async function getDeposit(id: string): Promise<RampOrder> {
  const { data } = await apiClient.get<RampOrder>(`/ramp/deposits/${id}`);
  return data;
}

// ─── Saque ───────────────────────────────────────────────────────────────────

export interface WithdrawalQuoteRequest {
  country: RampCountry;
  /** Quanto sai da carteira, em dólar ("10.00"). */
  amountUsd: string;
  provider?: RampProvider;
}

export async function quoteWithdrawal(dto: WithdrawalQuoteRequest): Promise<RampQuote> {
  const { data } = await apiClient.post<RampQuote>('/ramp/withdrawals/quote', dto);
  return data;
}

/**
 * Cria o saque a partir da cotação confirmada. A mesma cotação devolve o mesmo
 * saque: repetir a chamada não cria outro.
 */
export async function createWithdrawal(quoteId: string): Promise<RampOrder> {
  const { data } = await apiClient.post<RampOrder>('/ramp/withdrawals', { quoteId });
  return data;
}

/** A autorização do saque, assinada no aparelho; o backend paga a taxa e envia. */
export async function signWithdrawal(id: string, signedXdr: string): Promise<RampOrder> {
  const { data } = await apiClient.post<RampOrder>(`/ramp/withdrawals/${id}/signature`, {
    signedXdr,
  });
  return data;
}

/**
 * Uma autorização nova para um saque que ainda espera a assinatura: a anterior
 * pode ter vencido (o parceiro pede para autorizar de novo e assinar a nova).
 */
export async function refreshWithdrawal(id: string): Promise<RampOrder> {
  const { data } = await apiClient.post<RampOrder>(`/ramp/withdrawals/${id}/refresh`);
  return data;
}

export async function getWithdrawal(id: string): Promise<RampOrder> {
  const { data } = await apiClient.get<RampOrder>(`/ramp/withdrawals/${id}`);
  return data;
}

// ─── Erros ───────────────────────────────────────────────────────────────────

/** Códigos das rotas neutras que as telas tratam pelo nome. */
export type RampErrorCode =
  | 'RAMP_ROUTE_UNAVAILABLE'
  | 'RAMP_PROVIDER_UNAVAILABLE'
  | 'RAMP_PROVIDER_REJECTED'
  | 'RAMP_AMOUNT_BELOW_MIN'
  | 'RAMP_AMOUNT_ABOVE_MAX'
  | 'RAMP_QUOTE_EXPIRED'
  | 'RAMP_QUOTE_NOT_FOUND'
  | 'RAMP_KYC_REQUIRED'
  | 'RAMP_WALLET_MISSING'
  | 'RAMP_BANK_ACCOUNT_MISSING'
  | 'PAYER_RULES_INVALID';

/**
 * Erro por campo das regras de pagamento (`fields`, ao lado do `code`): na
 * Colômbia, `payerPhone` e `payerBankCode`. Vazio quando o erro é outro.
 */
export function rampErrorFields(error: unknown): Record<string, string> {
  if (!isAxiosError<{ fields?: unknown }>(error)) return {};
  const fields = error.response?.data?.fields;
  if (!fields || typeof fields !== 'object') return {};
  return Object.fromEntries(
    Object.entries(fields as Record<string, unknown>).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}
