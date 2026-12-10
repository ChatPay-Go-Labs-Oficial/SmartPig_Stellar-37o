import type {
  BlindPayReceiverRecord,
  KycStatusResponse,
} from '@/lib/api/blindpay';
import type { KycCountry } from '@/lib/kyc/country';
import { kycRejectionOf, type KycRejection } from '@/lib/kyc/rejection';
import { parseRfi, type RfiRequest } from '@/lib/kyc/rfi';

/**
 * Situação do cadastro (Figma "Sua verificação", 43 a 47): o que a tela Sua
 * verificação, a Carteira, a Home, o Perfil e o Depositar e Sacar mostram.
 * Sai do cadastro na BlindPay (receiver), da situação dele (kyc-status) e do
 * rascunho no aparelho.
 *
 * - `none`: sem cadastro e sem nada preenchido.
 * - `incomplete`: o cadastro pela metade no aparelho, ou enviado sem a conta
 *   dos saques ou sem a carteira (o envio parou no meio; o cadastro continua
 *   do que faltou).
 * - `review`, `approved`, `rejected`: em análise, aprovado e recusado; o
 *   recusado com o motivo (lib/kyc/rejection).
 * - `info`: pedido de informação; `paused` quando depósitos e saques ficam
 *   suspensos até a resposta (COMPLIANCE_REQUEST), e não com eles ativos
 *   (APPROVED_RFI). `request` é o pedido aberto, com o que responder (43g,
 *   43h e 43i).
 * - `review` com `answeredAt`: o pedido respondido, em análise de novo (43u):
 *   neste aparelho ou, pela BlindPay, em outro (o pedido marcado como
 *   respondido). Com `operational`, a BlindPay segue deixando depositar e
 *   sacar enquanto analisa (APPROVED_RFI): o aviso é de análise, mas a
 *   Carteira fica liberada.
 */
export type KycSituation =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'none' }
  | { kind: 'incomplete'; remaining: number }
  | { kind: 'review'; sentAt: string | null; answeredAt: string | null; operational: boolean }
  | { kind: 'approved'; sentAt: string | null }
  | { kind: 'rejected'; sentAt: string | null; rejection: KycRejection }
  | { kind: 'info'; paused: boolean; expiresAt: string | null; request: RfiRequest | null };

export type KycSituationKind = KycSituation['kind'];

interface SituationInput {
  /** undefined enquanto carrega; null sem cadastro na BlindPay (404). */
  receiver: BlindPayReceiverRecord | null | undefined;
  receiverError: boolean;
  /** undefined enquanto carrega; null sem cadastro (404). */
  status: KycStatusResponse | null | undefined;
  statusError: boolean;
  /** O rascunho desta conta já foi lido do aparelho. */
  draftReady: boolean;
  /** Algo preenchido no rascunho do país do cadastro. */
  draftStarted: boolean;
  /** Etapas que faltam no rascunho. */
  remaining: number;
  /**
   * O rascunho do país do cadastro, com todas as etapas: o reenvio de um item
   * só usa o resto dele (lib/kyc/resend).
   */
  draftComplete?: boolean;
  /** País do cadastro: o comprovante de endereço só existe na Colômbia. */
  country: KycCountry;
  /** Último envio feito neste aparelho (um reenvio), para a data do "Enviado". */
  lastSentAt?: string | null;
  /** Última resposta a um pedido de informação feita neste aparelho (43u). */
  answeredAt?: string | null;
}

export function kycSituationOf(input: SituationInput): KycSituation {
  const { receiver, status } = input;
  if (receiver === undefined) return { kind: input.receiverError ? 'error' : 'loading' };

  if (receiver === null || status === null) {
    if (!input.draftReady) return { kind: 'loading' };
    return input.draftStarted
      ? { kind: 'incomplete', remaining: Math.max(1, input.remaining) }
      : { kind: 'none' };
  }

  if (status === undefined) return { kind: input.statusError ? 'error' : 'loading' };

  // A data do envio: a do cadastro na BlindPay ou, depois de um reenvio feito
  // neste aparelho, a dele. O servidor regrava a data da situação a cada
  // consulta e mantém a do cadastro no reenvio: nenhuma das duas diz quando
  // foi o último envio.
  const sentAt = latest(receiver.createdAt ?? null, input.lastSentAt ?? null);
  // A resposta ao pedido de informação vale depois do último envio: um
  // cadastro refeito depois dela volta a ser só "Enviado".
  const answeredAt =
    input.answeredAt && isAfter(input.answeredAt, sentAt) ? input.answeredAt : null;

  if (status.kycStatus === 'REJECTED') {
    let rejection = kycRejectionOf(status.warnings, input.country);
    // O reenvio de um item manda o resto do cadastro guardado no aparelho.
    // Sem ele (outro aparelho, rascunho apagado), o cadastro inteiro (43f).
    if (rejection.type === 'fix') {
      if (!input.draftReady) return { kind: 'loading' };
      if (!input.draftComplete) rejection = { type: 'unknown' };
    }
    return { kind: 'rejected', sentAt, rejection };
  }

  // Cadastro de pé sem a conta dos saques ou sem a carteira: o envio parou no
  // meio. Um recusado também fica com os dois, e por isso vem antes.
  const hasAccounts =
    (receiver.bankAccounts?.length ?? 0) > 0 && (receiver.blockchainWallets?.length ?? 0) > 0;
  if (!hasAccounts) return { kind: 'incomplete', remaining: Math.max(1, input.remaining) };

  switch (status.kycStatus) {
    case 'APPROVED':
      return { kind: 'approved', sentAt };
    case 'COMPLIANCE_REQUEST':
    case 'APPROVED_RFI': {
      const parsed = parseRfi(status.rfi);
      const request = parsed?.status === 'pending' ? parsed : null;
      // Respondido em outro aparelho, ou antes de reinstalar o app: a BlindPay
      // marca o pedido como respondido, ainda sem a situação nova.
      const submitted = rfiSubmission(status.rfi);
      // Respondido neste aparelho e a BlindPay ainda sem a situação nova (o
      // pedido já fechado, ou o mesmo pedido ainda aberto): a resposta está em
      // análise (43u). Um pedido aberto depois da resposta é outro.
      const answered =
        !!submitted ||
        (!!answeredAt &&
          (!request || (!!request.createdAt && isAfter(answeredAt, request.createdAt))));
      if (answered) {
        return {
          kind: 'review',
          sentAt,
          answeredAt: answeredAt ?? submitted?.at ?? null,
          operational: status.kycStatus === 'APPROVED_RFI',
        };
      }
      return {
        kind: 'info',
        paused: status.kycStatus === 'COMPLIANCE_REQUEST',
        expiresAt: request?.expiresAt ?? rfiExpiresAt(status.rfi),
        request,
      };
    }
    default:
      return { kind: 'review', sentAt, answeredAt, operational: false };
  }
}

/** A mais recente das duas datas (ISO), ignorando as que faltam. */
function latest(a: string | null, b: string | null): string | null {
  if (!a || Number.isNaN(Date.parse(a))) return b && !Number.isNaN(Date.parse(b)) ? b : null;
  if (!b || Number.isNaN(Date.parse(b))) return a;
  return Date.parse(b) > Date.parse(a) ? b : a;
}

/** A data (ISO) é válida e vem depois da outra, quando há outra. */
function isAfter(date: string, other: string | null): boolean {
  const time = Date.parse(date);
  if (Number.isNaN(time)) return false;
  return !other || Number.isNaN(Date.parse(other)) || time > Date.parse(other);
}

/** Recusado sem reenvio (43e): fraude, sanções ou cadastro duplicado. */
export function isFinalRejection(situation: KycSituation): boolean {
  return situation.kind === 'rejected' && situation.rejection.type === 'final';
}

/**
 * Depósito e saque liberados: aprovado, ou com pedido de informação sem
 * suspensão, aberto ou já respondido. A liberação segue o que a BlindPay
 * permite, não o aviso mostrado.
 */
export function isRampCleared(situation: KycSituation): boolean {
  return (
    situation.kind === 'approved' ||
    (situation.kind === 'info' && !situation.paused) ||
    (situation.kind === 'review' && situation.operational)
  );
}

/** Prazo do pedido de informação, como a BlindPay manda (`expires_at`). */
/** O pedido marcado como respondido pela BlindPay, com a data da resposta quando vem. */
function rfiSubmission(rfi: unknown): { at: string | null } | null {
  if (!rfi || typeof rfi !== 'object') return null;
  const { status, submitted_at: at } = rfi as { status?: unknown; submitted_at?: unknown };
  if (status !== 'submitted') return null;
  return { at: typeof at === 'string' && !Number.isNaN(Date.parse(at)) ? at : null };
}

function rfiExpiresAt(rfi: unknown): string | null {
  if (!rfi || typeof rfi !== 'object') return null;
  const value = (rfi as { expires_at?: unknown }).expires_at;
  return typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** "28/11, 14:32", na hora do aparelho (43a). */
export function formatKycDateTime(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "26/12" (43g). */
export function formatKycDay(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

/** Dias até o prazo, contando hoje como zero; nunca negativo. */
export function daysUntil(iso: string, now = new Date()): number {
  const end = new Date(iso);
  const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return Math.max(0, Math.round((endDay - startDay) / DAY_MS));
}

/** Dias úteis (segunda a sexta) depois de hoje, até o prazo inclusive. */
export function businessDaysUntil(iso: string, now = new Date()): number {
  const total = daysUntil(iso, now);
  let count = 0;
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < total; i += 1) {
    day.setDate(day.getDate() + 1);
    const weekDay = day.getDay();
    if (weekDay !== 0 && weekDay !== 6) count += 1;
  }
  return count;
}
