import { formatCpf, isValidCpf, isValidEmail, onlyDigits } from '@/lib/kyc/validation';

/**
 * Chave Pix para os saques (42a e 42e). Funções puras.
 *
 * A BlindPay não pede formato: o campo `pix_key` vem sem regra em
 * `GET /v1/available/bank-details?rail=pix` (conferido em 06/12/2026). O app
 * manda a chave como o diretório de chaves do Banco Central (DICT) a guarda:
 * - CPF: os 11 dígitos;
 * - celular: +55, DDD e os 9 dígitos;
 * - e-mail: em minúsculas, até 77 caracteres;
 * - chave aleatória: os 36 caracteres, em minúsculas, com os hífens.
 */

/** Na ordem do Figma (42a). */
export const PIX_KEY_TYPES = ['cpf', 'email', 'phone', 'evp'] as const;
export type PixKeyType = (typeof PIX_KEY_TYPES)[number];
/** Os tipos que a pessoa digita: o CPF vem do cadastro. */
export type TypedPixKeyType = Exclude<PixKeyType, 'cpf'>;

export function isPixKeyType(value: unknown): value is PixKeyType {
  return (PIX_KEY_TYPES as readonly unknown[]).includes(value);
}

/** Celular em dígitos: DDD e os 9 do número. */
export const PHONE_LENGTH = 11;
/** Limite do e-mail como chave no DICT. */
const EMAIL_MAX_LENGTH = 77;
const EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const EVP_HEX_LENGTH = 32;

// DDDs em uso no Brasil (plano de numeração da Anatel).
const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43,
  44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77,
  79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

/**
 * Dígitos do celular. O número colado com o +55 (13 dígitos) perde o código do
 * país; um dígito a mais no fim é ignorado.
 */
export function phoneDigits(value: string): string {
  const digits = onlyDigits(value);
  const national =
    digits.length === PHONE_LENGTH + 2 && digits.startsWith('55') ? digits.slice(2) : digits;
  return national.slice(0, PHONE_LENGTH);
}

/** (00) 00000-0000, montada enquanto a pessoa digita. */
export function formatPhone(value: string): string {
  const d = phoneDigits(value);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Celular que pode ser chave: DDD que existe e número de 9 dígitos começando em 9. */
export function isValidPixPhone(value: string): boolean {
  const d = phoneDigits(value);
  return d.length === PHONE_LENGTH && DDDS.has(Number(d.slice(0, 2))) && d[2] === '9';
}

/** Chave aleatória como o DICT guarda, ou null. Aceita sem hífens e em maiúsculas. */
export function normalizeEvp(value: string): string | null {
  const compact = value.replace(/\s/g, '').toLowerCase();
  const hex = compact.replace(/-/g, '');
  const withHyphens =
    compact.includes('-') || hex.length !== EVP_HEX_LENGTH
      ? compact
      : `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  return EVP.test(withHyphens) ? withHyphens : null;
}

/** A chave aleatória já tem o tamanho de uma (para mostrar o erro antes de sair do campo). */
export function evpLooksComplete(value: string): boolean {
  return value.replace(/[\s-]/g, '').length >= EVP_HEX_LENGTH;
}

/**
 * A chave como vai para a BlindPay, ou null se não serve. `input` é o que a
 * pessoa digitou; no CPF vale o do cadastro.
 */
export function pixKeyForSubmit(type: PixKeyType, input: string, cpf: string): string | null {
  switch (type) {
    case 'cpf':
      return isValidCpf(cpf) ? onlyDigits(cpf) : null;
    case 'email': {
      const email = input.trim().toLowerCase();
      return isValidEmail(email) && email.length <= EMAIL_MAX_LENGTH ? email : null;
    }
    case 'phone':
      return isValidPixPhone(input) ? `+55${phoneDigits(input)}` : null;
    case 'evp':
      return normalizeEvp(input);
  }
}

/** A chave para mostrar (42b): com máscara no CPF e no celular. */
export function formatPixKey(type: PixKeyType, input: string, cpf: string): string {
  switch (type) {
    case 'cpf':
      return formatCpf(cpf);
    case 'email':
      return input.trim().toLowerCase();
    case 'phone':
      return formatPhone(input);
    case 'evp':
      return normalizeEvp(input) ?? input.trim();
  }
}
