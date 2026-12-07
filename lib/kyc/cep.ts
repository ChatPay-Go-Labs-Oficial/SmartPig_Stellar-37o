import { foldForSearch } from './option-search';
import { CEP_LENGTH, onlyDigits } from './validation';

const VIACEP_TIMEOUT_MS = 8_000;

export interface CepAddress {
  street: string;
  neighborhood: string;
  city: string;
  /** UF, duas letras. */
  state: string;
}

export type CepLookup =
  | { status: 'found'; address: CepAddress }
  | { status: 'not_found' }
  | { status: 'unavailable' };

/**
 * Endereço do CEP pelo ViaCEP, direto do aparelho. Só os 8 dígitos saem do
 * aparelho: nada de nome, CPF, token ou conta.
 *
 * Nunca lança. CEP que não existe vira `not_found` (o ViaCEP responde 200 com
 * `erro: true`, ou 400 para formato inválido); falha de rede, tempo esgotado
 * ou `signal` cancelado viram `unavailable`. Nos dois casos a tela segue para o
 * endereço preenchido à mão.
 *
 * CEP geral de cidade pequena volta `found` sem rua nem bairro.
 */
export async function lookupCep(cep: string, signal?: AbortSignal): Promise<CepLookup> {
  const digits = onlyDigits(cep);
  if (digits.length !== CEP_LENGTH) return { status: 'not_found' };

  const result = await fetchViaCep(digits, signal);
  if (result.status !== 'ok') return result;
  const body = result.body;
  if (!isRecord(body) || body.erro === true || body.erro === 'true') {
    return { status: 'not_found' };
  }
  const entry = readEntry(body);
  return {
    status: 'found',
    address: {
      street: entry.street,
      neighborhood: entry.neighborhood,
      city: entry.city,
      state: entry.state,
    },
  };
}

export interface AddressForCep {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  /** UF, duas letras. */
  state: string;
}

export type CepByAddress =
  | { status: 'found'; cep: string }
  | { status: 'not_found' }
  | { status: 'unavailable' };

/** O ViaCEP só busca com 3 letras ou mais na cidade e na rua. */
const MIN_SEARCH_LENGTH = 3;

/** Abreviações do tipo da rua: a busca do ViaCEP não acha "Avenida" por "Av". */
const STREET_TYPES = new Map([
  ['r', 'Rua'],
  ['av', 'Avenida'],
  ['ave', 'Avenida'],
  ['tv', 'Travessa'],
  ['trav', 'Travessa'],
  ['al', 'Alameda'],
  ['pc', 'Praça'],
  ['pca', 'Praça'],
  ['est', 'Estrada'],
  ['estr', 'Estrada'],
  ['rod', 'Rodovia'],
  ['lg', 'Largo'],
  ['lgo', 'Largo'],
]);

/**
 * A rua como a busca do ViaCEP aceita: sem pontuação (ponto e vírgula dão
 * erro) e com o tipo por extenso ("Av. Sete" vira "Avenida Sete").
 */
export function streetForSearch(street: string): string {
  const words = street
    .replace(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  const type = words.length > 1 ? STREET_TYPES.get(foldForSearch(words[0])) : undefined;
  if (type) words[0] = type;
  return words.join(' ');
}

/**
 * CEP do endereço digitado, para quem não sabe o CEP (40p): a BlindPay exige
 * o CEP no cadastro. Saem do aparelho o estado, a cidade e a rua; nada de
 * número, nome, CPF, token ou conta.
 *
 * A mesma rua pode estar em vários bairros, e uma avenida longa tem um CEP por
 * faixa de números. Vale o CEP que serve ao número e fica no bairro digitado;
 * fora do bairro, só se a rua tiver um CEP só. Na dúvida, `not_found`: um CEP
 * de outro endereço iria para o cadastro. Nunca lança.
 */
export async function findCepByAddress(
  address: AddressForCep,
  signal?: AbortSignal,
): Promise<CepByAddress> {
  const state = address.state.trim().toUpperCase();
  const city = address.city.trim();
  const street = streetForSearch(address.street);
  if (state.length !== 2 || city.length < MIN_SEARCH_LENGTH || street.length < MIN_SEARCH_LENGTH) {
    return { status: 'not_found' };
  }

  const path = [state, city, street].map(encodeURIComponent).join('/');
  const result = await fetchViaCep(path, signal);
  if (result.status !== 'ok') return result;
  if (!Array.isArray(result.body)) return { status: 'not_found' };

  const cep = pickCep(result.body.filter(isRecord).map(readEntry), { ...address, state, street });
  return cep ? { status: 'found', cep } : { status: 'not_found' };
}

interface ViaCepEntry {
  cep: string;
  street: string;
  /** Faixa de números do CEP ("até 610 - lado par") ou o endereço dele ("400"). */
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

function pickCep(entries: ViaCepEntry[], address: AddressForCep): string | null {
  const city = foldForSearch(address.city);
  const street = foldForSearch(address.street);
  const neighborhood = foldForSearch(address.neighborhood);
  // O primeiro número do campo: "25 casa 2" é o 25; "1.200", o 1200; "S/N", nenhum.
  const digits = /\d+/.exec(address.number.replace(/\./g, ''))?.[0];
  const number = digits ? Number(digits) : null;

  const inCity = entries.filter(
    (entry) =>
      onlyDigits(entry.cep).length === CEP_LENGTH &&
      entry.state === address.state &&
      foldForSearch(entry.city) === city,
  );
  // A busca acha a rua pelo trecho: "das Flores" traz a Rua e a Travessa.
  const sameName = inCity.filter((entry) => {
    const name = foldForSearch(entry.street);
    return name === street || name.endsWith(` ${street}`);
  });
  const serving = (sameName.length > 0 ? sameName : inCity).filter((entry) =>
    servesNumber(foldForSearch(entry.complement), number),
  );
  const inNeighborhood = neighborhood
    ? serving.filter((entry) => sameNeighborhood(foldForSearch(entry.neighborhood), neighborhood))
    : [];
  const ceps = new Set(serving.map((entry) => onlyDigits(entry.cep)));
  const chosen = inNeighborhood[0] ?? (ceps.size === 1 ? serving[0] : undefined);
  return chosen ? onlyDigits(chosen.cep) : null;
}

/** "Rio Vermelho" acha "Rio Vermelho"; "Alto do Cruzeiro" acha "Alto do Cruzeiro (Ilha...)". */
function sameNeighborhood(found: string, typed: string): boolean {
  return found === typed || found.startsWith(`${typed} `) || typed.startsWith(`${found} `);
}

/**
 * Se o CEP serve ao número, pelo complemento já sem acento: vazio (a rua
 * toda), "lado par", "ate 610 lado par", "de 1181 a 1551 lado impar",
 * "de 1139 1140 ao fim" (de "1139/1140"). Um número só ("400", "2127 loja 01")
 * é o CEP de um prédio ou empresa, e outro complemento não diz a faixa: os
 * dois ficam de fora. Sem número, só a rua toda.
 */
function servesNumber(complement: string, number: number | null): boolean {
  if (complement === '') return true;
  if (number === null) return false;
  const side = /\blado (par|impar)\b/.exec(complement)?.[1];
  if (side && (number % 2 === 0) !== (side === 'par')) return false;
  const range = complement.replace(/\blado (par|impar)\b/, '').trim();
  if (range === '') return side !== undefined;

  const values = (text: string) => text.split(' ').filter(Boolean).map(Number);
  const upTo = /^ate ((?:\d+ ?)+)$/.exec(range);
  if (upTo) return number <= Math.max(...values(upTo[1]));
  const toEnd = /^de ((?:\d+ ?)+) ao fim$/.exec(range);
  if (toEnd) return number >= Math.min(...values(toEnd[1]));
  const between = /^de ((?:\d+ ?)+) a ((?:\d+ ?)+)$/.exec(range);
  if (between) {
    return (
      number >= Math.min(...values(between[1])) && number <= Math.max(...values(between[2]))
    );
  }
  return false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readEntry(body: Record<string, unknown>): ViaCepEntry {
  const text = (key: string) => {
    const value = body[key];
    return typeof value === 'string' ? value.trim() : '';
  };
  return {
    cep: text('cep'),
    street: text('logradouro'),
    complement: text('complemento'),
    neighborhood: text('bairro'),
    city: text('localidade'),
    state: text('uf'),
  };
}

type ViaCepResult = { status: 'ok'; body: unknown } | { status: 'not_found' | 'unavailable' };

/**
 * Consulta ao ViaCEP com tempo-limite. 400 (formato que ele não aceita) vira
 * `not_found`; falha de rede, tempo esgotado ou `signal` cancelado, `unavailable`.
 */
async function fetchViaCep(path: string, signal?: AbortSignal): Promise<ViaCepResult> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, VIACEP_TIMEOUT_MS);
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${path}/json/`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (response.status === 400) return { status: 'not_found' };
    if (!response.ok) return { status: 'unavailable' };
    return { status: 'ok', body: await response.json() };
  } catch {
    return { status: 'unavailable' };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
