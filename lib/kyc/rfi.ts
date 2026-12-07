import { isAddressProofType, isFundsSource, isPurpose } from './proofs';

/**
 * Pedido de informação da BlindPay (Figma 43g, 43h e 43i): o compliance pede
 * de novo um ou mais itens do cadastro, em seções com título, descrição e
 * campos. A resposta vai inteira de uma vez, pela `key` de cada campo.
 *
 * Os textos da BlindPay vêm em inglês. Os itens que o app conhece têm texto
 * próprio (o comprovante de endereço e a profissão, como no Figma); os outros
 * aparecem como vieram, com o título, a descrição e o rótulo da BlindPay.
 */

export type RfiFieldKind = 'select' | 'file' | 'text';
export type RfiKnownSection = 'addressProof' | 'occupation';
export type RfiKnownField = 'addressProofType' | 'addressProofFile' | 'occupation';
/** Listas de valores que o app já escreve (lib/kyc/proofs). */
export type RfiKnownOption = 'address' | 'funds' | 'purpose';

export interface RfiOption {
  value: string;
  /** O rótulo da BlindPay, para os valores que o app não conhece. */
  label: string;
  /** Só no campo que o app conhece (o tipo do comprovante). */
  known: RfiKnownOption | null;
}

export interface RfiField {
  key: string;
  label: string;
  required: boolean;
  kind: RfiFieldKind;
  /** Arquivo: vários, em lista. */
  multiple: boolean;
  /** Formato pedido para o texto; null sem formato (ou com um que não abre). */
  pattern: RegExp | null;
  options: RfiOption[];
  known: RfiKnownField | null;
}

export interface RfiSection {
  title: string;
  description: string;
  known: RfiKnownSection | null;
  fields: RfiField[];
}

export interface RfiRequest {
  status: 'pending' | 'submitted' | 'expired' | 'cancelled';
  /** Quando o pedido foi aberto: uma resposta depois disso foi a ele. */
  createdAt: string | null;
  expiresAt: string | null;
  sections: RfiSection[];
}

/** Resposta de um campo: o texto, o valor da lista ou o link do arquivo; vários arquivos em lista. */
export type RfiAnswer = string | string[];
export type RfiAnswers = Record<string, RfiAnswer>;

/** Máximo de arquivos num campo de vários (limite da BlindPay). */
export const RFI_MAX_FILES = 20;

const RFI_STATUSES = ['pending', 'submitted', 'expired', 'cancelled'] as const;
const ADDRESS_PROOF_KEY = /^proof_of_address/i;
const OCCUPATION_KEY = /occupation|profession/i;
const FILE_KEY = /(^|_)(file|files|document|documents|upload)$/i;

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function date(value: unknown): string | null {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : null;
}

function compile(regex: unknown): RegExp | null {
  if (typeof regex !== 'string' || !regex) return null;
  try {
    return new RegExp(regex);
  } catch {
    // Formato que não abre vem do compliance: quem decide é o servidor.
    return null;
  }
}

function knownOption(value: string): RfiKnownOption | null {
  if (isAddressProofType(value)) return 'address';
  if (isFundsSource(value)) return 'funds';
  if (isPurpose(value)) return 'purpose';
  return null;
}

function parseField(raw: unknown): RfiField | null {
  if (!raw || typeof raw !== 'object') return null;
  const field = raw as Record<string, unknown>;
  const key = text(field.key);
  if (!key) return null;
  const options: RfiOption[] = Array.isArray(field.items)
    ? field.items.flatMap((item): RfiOption[] => {
        if (!item || typeof item !== 'object') return [];
        const value = text((item as Record<string, unknown>).value);
        if (!value) return [];
        const label = text((item as Record<string, unknown>).label) || value;
        return [{ value, label, known: knownOption(value) }];
      })
    : [];
  const regex = typeof field.regex === 'string' ? field.regex : '';
  const multiple = field.multiple === true;
  const kind: RfiFieldKind =
    options.length > 0
      ? 'select'
      : multiple || regex.includes('https') || FILE_KEY.test(key)
        ? 'file'
        : 'text';
  const known: RfiKnownField | null = ADDRESS_PROOF_KEY.test(key)
    ? kind === 'select'
      ? 'addressProofType'
      : kind === 'file'
        ? 'addressProofFile'
        : null
    : OCCUPATION_KEY.test(key) && kind === 'text'
      ? 'occupation'
      : null;
  return {
    key,
    label: text(field.label) || key,
    // Como o servidor confere: obrigatório só com `required` ligado.
    required: field.required === true,
    kind,
    multiple: kind === 'file' && multiple,
    // O formato do arquivo é o do link, que o app monta: só o texto confere.
    pattern: kind === 'text' ? compile(regex) : null,
    // Texto do app só nas opções do campo que o app conhece (o tipo do
    // comprovante); num campo desconhecido, tudo como a BlindPay manda.
    options:
      known === 'addressProofType' ? options : options.map((option) => ({ ...option, known: null })),
    known,
  };
}

function parseSection(raw: unknown): RfiSection | null {
  if (!raw || typeof raw !== 'object') return null;
  const section = raw as Record<string, unknown>;
  const fields = Array.isArray(section.fields)
    ? section.fields.map(parseField).filter((field): field is RfiField => field !== null)
    : [];
  if (fields.length === 0) return null;
  const known: RfiKnownSection | null = fields.some((field) => ADDRESS_PROOF_KEY.test(field.key))
    ? 'addressProof'
    : fields.every((field) => field.known === 'occupation')
      ? 'occupation'
      : null;
  return {
    title: text(section.title),
    description: text(section.description),
    known,
    fields,
  };
}

/** O pedido como a BlindPay manda, lido sem confiar no formato; null sem nenhum campo. */
export function parseRfi(raw: unknown): RfiRequest | null {
  if (!raw || typeof raw !== 'object') return null;
  const rfi = raw as Record<string, unknown>;
  const sections = Array.isArray(rfi.request)
    ? rfi.request.map(parseSection).filter((section): section is RfiSection => section !== null)
    : [];
  if (sections.length === 0) return null;
  const status = (RFI_STATUSES as readonly unknown[]).includes(rfi.status)
    ? (rfi.status as RfiRequest['status'])
    : 'pending';
  return { status, createdAt: date(rfi.created_at), expiresAt: date(rfi.expires_at), sections };
}

export function rfiFields(request: RfiRequest): RfiField[] {
  return request.sections.flatMap((section) => section.fields);
}

function filled(answer: RfiAnswer | undefined): boolean {
  if (answer === undefined) return false;
  return Array.isArray(answer) ? answer.length > 0 : answer.trim() !== '';
}

/** Todos os campos obrigatórios respondidos: o "Enviar respostas" acende. */
export function rfiComplete(request: RfiRequest, answers: RfiAnswers): boolean {
  return rfiFields(request).every((field) => !field.required || filled(answers[field.key]));
}

/** Textos fora do formato pedido, pela `key`. */
export function rfiFormatErrors(request: RfiRequest, answers: RfiAnswers): string[] {
  return rfiFields(request).flatMap((field) => {
    const answer = answers[field.key];
    if (!field.pattern || typeof answer !== 'string' || !filled(answer)) return [];
    return field.pattern.test(answer.trim()) ? [] : [field.key];
  });
}

/** O corpo do envio: só os campos pedidos e respondidos, sem espaços nas pontas. */
export function rfiResponses(request: RfiRequest, answers: RfiAnswers): Record<string, RfiAnswer> {
  const body: Record<string, RfiAnswer> = {};
  for (const field of rfiFields(request)) {
    const answer = answers[field.key];
    if (!filled(answer)) continue;
    if (Array.isArray(answer)) {
      body[field.key] = field.multiple ? answer : answer[0];
    } else {
      body[field.key] = field.multiple ? [answer.trim()] : answer.trim();
    }
  }
  return body;
}
