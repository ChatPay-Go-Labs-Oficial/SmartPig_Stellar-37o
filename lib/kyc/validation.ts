import type { KycCountry } from '@/lib/kyc/country';

/**
 * Máscaras e validações dos campos do cadastro. Funções puras: o rascunho
 * guarda só os dígitos (ou as letras e os dígitos, na CURP e no código postal
 * da Argentina), e a máscara é aplicada na hora de mostrar.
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

// ─── México ──────────────────────────────────────────────────────────────────

export const CURP_LENGTH = 18;
/**
 * Formato da CURP (RENAPO): quatro letras do nome, a data de nascimento
 * (AAMMDD), o sexo (H, M ou X), o estado de nascimento (NE para quem nasceu
 * fora), três consoantes internas, um caractere que diferencia e o dígito
 * verificador.
 */
const CURP_FORMAT =
  /^[A-Z][AEIOUX][A-Z]{2}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[HMX](AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/;
const CURP_ALPHABET = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

/** Só letras e dígitos, em maiúsculas: a CURP como o rascunho guarda. */
export function normalizeCurp(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CURP_LENGTH);
}

/** Formato e dígito verificador da CURP. */
export function isValidCurp(value: string): boolean {
  const curp = normalizeCurp(value);
  if (!CURP_FORMAT.test(curp)) return false;
  let sum = 0;
  for (let i = 0; i < CURP_LENGTH - 1; i++) sum += CURP_ALPHABET.indexOf(curp[i]) * (18 - i);
  return (10 - (sum % 10)) % 10 === Number(curp[CURP_LENGTH - 1]);
}

// ─── Argentina ───────────────────────────────────────────────────────────────

export const CUIL_LENGTH = 11;
const CUIL_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
/** Prefixos de pessoa física (20, 23, 24 e 27); os de empresa (30, 33, 34) não. */
const CUIL_PERSON_PREFIX = /^(20|23|24|27)/;

/** 00-00000000-0, montada enquanto a pessoa digita. */
export function formatCuil(value: string): string {
  const d = onlyDigits(value).slice(0, CUIL_LENGTH);
  if (d.length <= 2) return d;
  if (d.length <= 10) return `${d.slice(0, 2)}-${d.slice(2)}`;
  return `${d.slice(0, 2)}-${d.slice(2, 10)}-${d.slice(10)}`;
}

/** Prefixo de pessoa física e dígito verificador (módulo 11) do CUIL. */
export function isValidCuil(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== CUIL_LENGTH || !CUIL_PERSON_PREFIX.test(d)) return false;
  const sum = CUIL_WEIGHTS.reduce((total, weight, i) => total + weight * Number(d[i]), 0);
  const rest = 11 - (sum % 11);
  const check = rest === 11 ? 0 : rest === 10 ? 9 : rest;
  return check === Number(d[10]);
}

// ─── Colômbia ────────────────────────────────────────────────────────────────

/**
 * Número da cédula: só dígitos, sem dígito verificador. De 3 a 10, a regra da
 * BlindPay para a cédula de cidadania (a de estrangeiro tem de 6 a 10).
 */
export const CEDULA_MIN_LENGTH = 3;
export const CEDULA_MAX_LENGTH = 10;

/** 1.020.304.050: pontos a cada três dígitos, da direita. */
export function formatCedula(value: string): string {
  const d = onlyDigits(value).slice(0, CEDULA_MAX_LENGTH);
  return d.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function isValidCedula(value: string): boolean {
  return new RegExp(`^\\d{${CEDULA_MIN_LENGTH},${CEDULA_MAX_LENGTH}}$`).test(value);
}

// ─── Identificação por país ──────────────────────────────────────────────────

/**
 * Tamanho da identificação: CPF, CURP ou CUIL. Na Colômbia, o máximo da
 * cédula, que tem tamanho variável.
 */
export const TAX_ID_LENGTH: Record<KycCountry, number> = {
  BR: CPF_LENGTH,
  MX: CURP_LENGTH,
  AR: CUIL_LENGTH,
  CO: CEDULA_MAX_LENGTH,
};

/**
 * A identificação já tem o tamanho para ser conferida (e mostrar o erro, 40h).
 * A cédula, de tamanho variável, a partir do mínimo.
 */
export function taxIdComplete(country: KycCountry, value: string): boolean {
  return country === 'CO'
    ? value.length >= CEDULA_MIN_LENGTH
    : value.length === TAX_ID_LENGTH[country];
}

/** O que o rascunho guarda do que foi digitado na identificação. */
export function normalizeTaxId(country: KycCountry, value: string): string {
  return country === 'MX'
    ? normalizeCurp(value)
    : onlyDigits(value).slice(0, TAX_ID_LENGTH[country]);
}

/** A identificação com a máscara do país (a CURP não tem). */
export function formatTaxId(country: KycCountry, value: string): string {
  switch (country) {
    case 'BR':
      return formatCpf(value);
    case 'MX':
      return normalizeCurp(value);
    case 'AR':
      return formatCuil(value);
    case 'CO':
      return formatCedula(value);
  }
}

export function isValidTaxId(country: KycCountry, value: string): boolean {
  switch (country) {
    case 'BR':
      return isValidCpf(value);
    case 'MX':
      return isValidCurp(value);
    case 'AR':
      return isValidCuil(value);
    case 'CO':
      return isValidCedula(value);
  }
}

// ─── Código postal (México, Argentina e Colômbia) ────────────────────────────

/**
 * México: 5 dígitos. Argentina: o código antigo de 4 dígitos ou o CPA de 8
 * caracteres (C1043AAZ). Colômbia: 6 dígitos.
 */
export const POSTAL_CODE_MAX_LENGTH: Record<Exclude<KycCountry, 'BR'>, number> = {
  MX: 5,
  AR: 8,
  CO: 6,
};
const AR_CPA = /^[A-Z]\d{4}[A-Z]{3}$/;

/**
 * O código postal como o rascunho guarda: dígitos no México e na Colômbia;
 * letras maiúsculas e dígitos na Argentina.
 */
export function normalizePostalCode(country: Exclude<KycCountry, 'BR'>, value: string): string {
  const clean =
    country === 'AR' ? value.toUpperCase().replace(/[^A-Z0-9]/g, '') : onlyDigits(value);
  return clean.slice(0, POSTAL_CODE_MAX_LENGTH[country]);
}

export function isValidPostalCode(country: Exclude<KycCountry, 'BR'>, value: string): boolean {
  switch (country) {
    case 'MX':
      return /^\d{5}$/.test(value);
    case 'AR':
      return /^\d{4}$/.test(value) || AR_CPA.test(value);
    case 'CO':
      return /^\d{6}$/.test(value);
  }
}

// Letras (com acento), espaço, apóstrofo, ponto e hífen: "Ana Maria",
// "D'Ávila", "Jr.", "Souza-Lima".
const LETTERS = 'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF\\u0100-\\u017F';
const NAME_CHARS = new RegExp(`^[${LETTERS}' .-]+$`);
const HAS_LETTER = new RegExp(`[${LETTERS}]`);

/** Tamanho máximo de cada campo do nome. */
export const NAME_MAX_LENGTH = 60;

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
