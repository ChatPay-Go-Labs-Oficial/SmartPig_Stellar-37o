import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import i18next from '@/lib/i18n';
import { terms as termsEs } from '@/lib/i18n/locales/es/terms';
import { terms as termsPt } from '@/lib/i18n/locales/pt-BR/terms';
import { resources } from '@/lib/i18n/resources';
import { phrase, term } from '@/lib/copy/terms';
import { JOURNEY } from '@/constants/experience-tiers';
import { PIG_LEVELS } from '@/constants/pig-levels';

/**
 * Textos do app nos dois idiomas: o espanhol tem tudo o que o português tem, e
 * o que faltar nunca aparece como a chave interna nem quebra a tela.
 */

type Tree = { readonly [key: string]: string | Tree };
type Namespace = keyof (typeof resources)['pt-BR'];

/** Cada conjunto de textos: os namespaces do i18next e os termos do Lite e do Pro. */
const SETS: [string, Tree, Tree][] = [
  ...(Object.keys(resources['pt-BR']) as Namespace[]).map(
    (ns): [string, Tree, Tree] => [ns, resources['pt-BR'][ns] as Tree, resources.es[ns] as Tree],
  ),
  ['terms', termsPt as Tree, termsEs as Tree],
];

/** Todos os textos de um namespace, pela chave completa ("deposit.title"). */
function leaves(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else for (const [k, v] of leaves(value, path)) out.set(k, v);
  }
  return out;
}

/** Variáveis do texto ("{{amount}}"), sem espaços nem formato. */
function variables(text: string): string[] {
  const found = text.match(/\{\{[^}]+\}\}/g) ?? [];
  return [...new Set(found.map((v) => v.replace(/[{}\s]/g, '').split(',')[0]))].sort();
}

// Chave que falte vira aviso no console em desenvolvimento; aqui é esperado.
let warn: ReturnType<typeof jest.spyOn>;
beforeAll(() => {
  warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterAll(() => {
  warn.mockRestore();
  void i18next.changeLanguage('pt-BR');
});

describe('textos em português e espanhol', () => {
  it.each(SETS)('%s: o espanhol tem as mesmas chaves do português', (_, ptTree, esTree) => {
    const pt = leaves(ptTree);
    const es = leaves(esTree);
    expect([...es.keys()].sort()).toEqual([...pt.keys()].sort());
  });

  it.each(SETS)('%s: nenhum texto em espanhol vazio onde o português tem texto', (_, ptTree, esTree) => {
    const pt = leaves(ptTree);
    const empty = [...leaves(esTree)].filter(([key, text]) => !text.trim() && pt.get(key)?.trim());
    expect(empty).toEqual([]);
  });

  it.each(SETS)('%s: as mesmas variáveis nos dois idiomas', (_, ptTree, esTree) => {
    const pt = leaves(ptTree);
    const es = leaves(esTree);
    const diff = [...pt]
      .filter(([key, text]) => es.has(key) && variables(text).join() !== variables(es.get(key)!).join())
      .map(([key]) => key);
    expect(diff).toEqual([]);
  });
});

describe('texto que falta', () => {
  const t = i18next.t as unknown as (key: string, options?: Record<string, unknown>) => string;

  it('falta no espanhol: aparece o português', async () => {
    i18next.addResource('pt-BR', 'common', 'probe.onlyPortuguese', 'Só em português');
    await i18next.changeLanguage('es');
    expect(t('probe.onlyPortuguese')).toBe('Só em português');
  });

  it('falta nos dois: sai vazio, nunca a chave', async () => {
    await i18next.changeLanguage('es');
    expect(t('probe.nowhere')).toBe('');
    expect(t('history.unknownStatus', { ns: 'ramp' })).toBe('');
    expect(t('ramp:history.unknownStatus')).toBe('');
  });

  it('com texto padrão: usa o padrão', async () => {
    await i18next.changeLanguage('es');
    expect(t('probe.nowhere', { defaultValue: 'Padrão' })).toBe('Padrão');
  });
});

describe('termos do Lite e do Pro', () => {
  it('no idioma pedido', () => {
    expect(term('home.piggies.title', 'lite', 'pt-BR')).toBe('Meus porquinhos');
    expect(term('home.piggies.title', 'lite', 'es')).toBe('Mis cerditos');
    expect(term('home.piggies.title', 'pro', 'es')).toBe('Mis vaults');
  });

  it('frases com variável', () => {
    expect(phrase('guardar.rate', 'lite', { apy: '8,4%' }, 'es')).toBe('8,4% al año');
    expect(phrase('guardar.lock.pill', 'pro', { lesson: 3 }, 'pt-BR')).toBe('Lição 3');
    expect(phrase('balance.pill', 'pro', { amount: '10.00' }, 'es')).toBe('$10.00 USDC');
  });

  it('comprovante curto no Lite e no Pro', () => {
    const hash = 'abcdef1234567890uvwxyz';
    expect(phrase('tx.hash.short', 'lite', { hash }, 'es')).toBe('Comprobante abcdef');
    expect(phrase('tx.hash.short', 'pro', { hash }, 'pt-BR')).toBe('Tx: abcdef12...uvwxyz');
  });

  it('euro com o símbolo no Lite', () => {
    const vars = { amount: '5.00', assetCode: 'EURC' };
    expect(phrase('deletion.blocker.walletAsset.detail', 'lite', vars, 'es')).toBe('€5.00 en tu cuenta');
    expect(phrase('deletion.blocker.walletAsset.detail', 'lite', { ...vars, assetCode: 'XLM' }, 'pt-BR')).toBe(
      '5.00 de XLM na sua conta',
    );
  });

  it('sem idioma informado, usa o do app', async () => {
    await i18next.changeLanguage('es');
    expect(term('carteira.segment.piggies', 'lite')).toBe('Cerditos');
    await i18next.changeLanguage('pt-BR');
    expect(term('carteira.segment.piggies', 'lite')).toBe('Porquinhos');
  });
});

describe('nomes de nível', () => {
  it('o porquinho e a etapa seguem o idioma do app', async () => {
    await i18next.changeLanguage('es');
    expect(PIG_LEVELS[0].label).toBe('Cerdito Bebé');
    expect(JOURNEY[0].label).toBe('Principiante');
    await i18next.changeLanguage('pt-BR');
    expect(PIG_LEVELS[0].label).toBe('Porquinho Bebê');
    expect(JOURNEY[0].label).toBe('Iniciante');
  });
});
