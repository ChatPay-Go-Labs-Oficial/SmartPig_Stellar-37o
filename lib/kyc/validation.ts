/**
 * Máscaras e validações dos campos do cadastro Pix (Brasil). Funções puras: o
 * rascunho guarda só os dígitos, e a máscara é aplicada na hora de mostrar.
 */

export const CPF_LENGTH = 11;
/** Data de nascimento em dígitos: DDMMAAAA. */
export const BIRTH_DATE_LENGTH = 8;
export const CEP_LENGTH = 8;
export const MIN_AGE = 18;
/** Acima disso a data é tratada como erro de digitação. */
const MAX_AGE = 120;

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** 000.000.000-00, montada enquanto a pessoa digita. */
export function formatCpf(value: string): string {
  const d = onlyDigits(value).slice(0, CPF_LENGTH);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

/**
 * Dígitos verificadores do CPF (módulo 11). Recusa os onze dígitos iguais,
 * que passam na conta mas não existem.
 */
export function isValidCpf(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== CPF_LENGTH || /^(\d)\1{10}$/.test(d)) return false;

  const checkDigit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(d[i]) * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return checkDigit(9) === Number(d[9]) && checkDigit(10) === Number(d[10]);
}

/** DD/MM/AAAA, montada enquanto a pessoa digita. */
export function formatDateBR(value: string): string {
  const d = onlyDigits(value).slice(0, BIRTH_DATE_LENGTH);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** DDMMAAAA → AAAA-MM-DD, ou null se a data não existe (31/02, mês 13). */
export function brDateToIso(value: string): string | null {
  const d = onlyDigits(value);
  if (d.length !== BIRTH_DATE_LENGTH) return null;
  const day = Number(d.slice(0, 2));
  const month = Number(d.slice(2, 4));
  const year = Number(d.slice(4));
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`;
}

/**
 * Idade completa em `today` (data do aparelho). Quem nasceu em 29/02 completa
 * o ano em 01/03 nos anos que não são bissextos.
 */
export function ageOn(iso: string, today: Date): number {
  const [year, month, day] = iso.split('-').map(Number);
  const currentMonth = today.getMonth() + 1;
  const beforeBirthday =
    currentMonth < month || (currentMonth === month && today.getDate() < day);
  return today.getFullYear() - year - (beforeBirthday ? 1 : 0);
}

export type BirthDateProblem = 'invalid' | 'underage';

/** O que impede a data de nascimento (com os 8 dígitos), ou null. */
export function checkBirthDate(
  value: string,
  today: Date = new Date(),
): BirthDateProblem | null {
  const iso = brDateToIso(value);
  if (!iso) return 'invalid';
  const age = ageOn(iso, today);
  if (age < 0 || age > MAX_AGE) return 'invalid';
  if (age < MIN_AGE) return 'underage';
  return null;
}

/** 00000-000, montada enquanto a pessoa digita. */
export function formatCep(value: string): string {
  const d = onlyDigits(value).slice(0, CEP_LENGTH);
  return d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`;
}

// Letras (com acento), espaço, apóstrofo, ponto e hífen: "Ana Maria",
// "D'Ávila", "Jr.", "Souza-Lima".
const LETTERS = 'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF\\u0100-\\u017F';
const NAME_CHARS = new RegExp(`^[${LETTERS}' .-]+$`);
const HAS_LETTER = new RegExp(`[${LETTERS}]`);

/** Apóstrofo tipográfico (teclado do iPhone) vira o simples: "D’Ávila" → "D'Ávila". */
export function normalizeNameInput(value: string): string {
  return value.replace(/[‘’ʼ]/g, "'");
}

/** Nome como vai para o cadastro: sem espaço sobrando. */
export function cleanName(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/** Há caractere que não cabe num nome (número, símbolo)? Vazio não conta. */
export function hasInvalidNameChars(value: string): boolean {
  const name = value.trim();
  return name.length > 0 && !NAME_CHARS.test(name);
}

export function isValidName(value: string): boolean {
  const name = value.trim();
  return name.length >= 2 && NAME_CHARS.test(name) && HAS_LETTER.test(name);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}
