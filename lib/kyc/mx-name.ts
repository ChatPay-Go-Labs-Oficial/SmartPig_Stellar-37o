import { cleanName } from './validation';

/**
 * Nome no México: nome(s), primeiro e segundo sobrenome, como no CURP (40w).
 * Para os parceiros, os dois sobrenomes vão juntos, no campo do sobrenome.
 */

/** Os sobrenomes como vão para o parceiro: os dois juntos. */
export function joinLastNames(first: string, second: string): string {
  return [cleanName(first), cleanName(second)].filter(Boolean).join(' ');
}

/**
 * Os sobrenomes enviados, de volta em dois campos (52n2). O segundo é a
 * última palavra, com as preposições que vêm antes dela ("López de la Cruz":
 * "de la Cruz"); juntos, ficam iguais ao enviado.
 */
export function splitLastNames(lastName: string): { first: string; second: string } {
  const parts = cleanName(lastName).split(' ').filter(Boolean);
  let start = parts.length - 1;
  while (start > 1 && PARTICLES.has(words(parts[start - 1])[0] ?? '')) start--;
  if (start < 1) return { first: parts[0] ?? '', second: '' };
  return { first: parts.slice(0, start).join(' '), second: parts.slice(start).join(' ') };
}

// ─── Nome e CURP ─────────────────────────────────────────────────────────────

/** Preposições e artigos que o CURP pula nos nomes compostos ("de la Cruz"). */
const PARTICLES = new Set([
  'DA', 'DAS', 'DE', 'DEL', 'DER', 'DI', 'DIE', 'DD', 'EL', 'LA', 'LAS', 'LE', 'LES', 'LOS',
  'MAC', 'MC', 'VAN', 'VON', 'Y',
]);
/** Primeiro nome que o CURP pula quando há outro: "María José" usa o José. */
const COMMON_FIRST_NAMES = new Set(['MARIA', 'MA', 'JOSE', 'J']);
const VOWELS = 'AEIOU';

/** Maiúsculas, sem acento, com o Ñ; o resto vira espaço. */
function words(value: string): string[] {
  return value
    .normalize('NFC')
    .toUpperCase()
    .split('Ñ')
    .map((part) => part.normalize('NFD').replace(/[̀-ͯ]/g, ''))
    .join('Ñ')
    .replace(/[^A-ZÑ]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/** A palavra que o CURP usa de um sobrenome: a primeira que não é preposição. */
function surnameWord(value: string): string {
  const all = words(value);
  return all.find((w) => !PARTICLES.has(w)) ?? all[0] ?? '';
}

/** A palavra que o CURP usa do nome: a primeira, ou a segunda depois de María ou José. */
function nameWord(value: string): string {
  const all = words(value).filter((w) => !PARTICLES.has(w));
  return all.length > 1 && COMMON_FIRST_NAMES.has(all[0]) ? all[1] : (all[0] ?? '');
}

/** O CURP troca o Ñ e o que falta por X. */
const orX = (letter: string | undefined) => (!letter || letter === 'Ñ' ? 'X' : letter);
const initial = (word: string) => orX(word[0]);
const innerVowel = (word: string) => orX([...word.slice(1)].find((c) => VOWELS.includes(c)));
const innerConsonant = (word: string) =>
  orX([...word.slice(1)].find((c) => !VOWELS.includes(c)));

/**
 * O CURP confere com o nome (40x)? Compara as letras que vêm do nome: as 4
 * primeiras e as consoantes das posições 14 a 16. O X do CURP aceita qualquer
 * letra (é o que o CURP usa no Ñ e nas palavras trocadas), menos na posição
 * do segundo sobrenome, onde quer dizer que não há segundo sobrenome.
 *
 * - `ok`: confere (ou o CURP ainda não está completo);
 * - `missingSecondLastName`: o CURP tem segundo sobrenome, e o nome não;
 * - `mismatch`: outra letra não confere.
 */
export function checkCurpName(
  curp: string,
  name: { firstName: string; lastName: string; secondLastName: string },
): 'ok' | 'missingSecondLastName' | 'mismatch' {
  if (curp.length < 16) return 'ok';
  const first = surnameWord(name.lastName);
  const second = surnameWord(name.secondLastName);
  const given = nameWord(name.firstName);

  const expectedSecond = second ? initial(second) : 'X';
  if (curp[2] !== expectedSecond) {
    return !second && curp[2] !== 'X' ? 'missingSecondLastName' : 'mismatch';
  }
  const expected: [number, string][] = [
    [0, initial(first)],
    [1, innerVowel(first)],
    [3, initial(given)],
    [13, innerConsonant(first)],
    [14, second ? innerConsonant(second) : 'X'],
    [15, innerConsonant(given)],
  ];
  return expected.every(([i, letter]) => curp[i] === letter || curp[i] === 'X') ? 'ok' : 'mismatch';
}
