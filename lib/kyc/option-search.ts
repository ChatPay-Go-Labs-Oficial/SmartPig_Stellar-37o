/**
 * Busca das listas de escolha do cadastro (estado e cidade; depois, país e
 * banco): não diferencia acento, maiúscula, hífen nem apóstrofo.
 */

// Maiúsculas também: não depende do toLowerCase do motor de JS para letras
// acentuadas.
const ACCENTS: Record<string, string> = {
  á: 'a', à: 'a', â: 'a', ã: 'a', ä: 'a', Á: 'a', À: 'a', Â: 'a', Ã: 'a', Ä: 'a',
  é: 'e', è: 'e', ê: 'e', ë: 'e', É: 'e', È: 'e', Ê: 'e', Ë: 'e',
  í: 'i', ì: 'i', î: 'i', ï: 'i', Í: 'i', Ì: 'i', Î: 'i', Ï: 'i',
  ó: 'o', ò: 'o', ô: 'o', õ: 'o', ö: 'o', Ó: 'o', Ò: 'o', Ô: 'o', Õ: 'o', Ö: 'o',
  ú: 'u', ù: 'u', û: 'u', ü: 'u', Ú: 'u', Ù: 'u', Û: 'u', Ü: 'u',
  ç: 'c', Ç: 'c', ñ: 'n', Ñ: 'n',
};

/**
 * Forma de comparar na busca: minúsculas, sem acento e sem apóstrofo, com
 * hífen e outros sinais virando espaço. "Olho d'Água" e "olho dagua" se
 * encontram. Sem String.normalize, que depende do motor de JS.
 */
export function foldForSearch(text: string): string {
  let folded = '';
  for (const char of text) folded += ACCENTS[char] ?? char.toLowerCase();
  return folded
    .replace(/['’‘`´]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export interface SearchableOption {
  key: string;
  label: string;
  /** O que a busca encontra, já passado por foldForSearch. */
  search: string;
}

/**
 * Opções que batem com a busca: primeiro as que começam com o texto, depois
 * as que têm uma palavra que começa com ele, por fim as que o contêm. Dentro
 * de cada grupo, a ordem da lista. "Belo" em Minas: Belo Horizonte, Belo
 * Oriente, Belo Vale, Campo Belo...
 */
export function filterOptions<T extends SearchableOption>(
  options: readonly T[],
  query: string,
): readonly T[] {
  const wanted = foldForSearch(query);
  if (!wanted) return options;
  const starts: T[] = [];
  const wordStarts: T[] = [];
  const contains: T[] = [];
  for (const option of options) {
    if (option.search.startsWith(wanted)) starts.push(option);
    else if (option.search.includes(` ${wanted}`)) wordStarts.push(option);
    else if (option.search.includes(wanted)) contains.push(option);
  }
  return [...starts, ...wordStarts, ...contains];
}
