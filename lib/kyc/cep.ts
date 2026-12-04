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

  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, VIACEP_TIMEOUT_MS);
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (response.status === 400) return { status: 'not_found' };
    if (!response.ok) return { status: 'unavailable' };

    const body = (await response.json()) as Record<string, unknown>;
    if (body.erro === true || body.erro === 'true') return { status: 'not_found' };

    const text = (key: string) => {
      const value = body[key];
      return typeof value === 'string' ? value.trim() : '';
    };
    return {
      status: 'found',
      address: {
        street: text('logradouro'),
        neighborhood: text('bairro'),
        city: text('localidade'),
        state: text('uf'),
      },
    };
  } catch {
    return { status: 'unavailable' };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
