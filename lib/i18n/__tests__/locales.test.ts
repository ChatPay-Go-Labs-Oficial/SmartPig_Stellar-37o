import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import i18next from '@/lib/i18n';
import { resources } from '@/lib/i18n/resources';

/**
 * Textos do app nos dois idiomas: o espanhol tem tudo o que o português tem, e
 * o que faltar nunca aparece como a chave interna nem quebra a tela.
 */

type Tree = { readonly [key: string]: string | Tree };
type Namespace = keyof (typeof resources)['pt-BR'];

const NAMESPACES = Object.keys(resources['pt-BR']) as Namespace[];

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
  it.each(NAMESPACES)('%s: o espanhol tem as mesmas chaves do português', (ns) => {
    const pt = leaves(resources['pt-BR'][ns] as Tree);
    const es = leaves(resources.es[ns] as Tree);
    expect([...es.keys()].sort()).toEqual([...pt.keys()].sort());
  });

  it.each(NAMESPACES)('%s: nenhum texto em espanhol vazio', (ns) => {
    const empty = [...leaves(resources.es[ns] as Tree)].filter(([, text]) => !text.trim());
    expect(empty).toEqual([]);
  });

  it.each(NAMESPACES)('%s: as mesmas variáveis nos dois idiomas', (ns) => {
    const pt = leaves(resources['pt-BR'][ns] as Tree);
    const es = leaves(resources.es[ns] as Tree);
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
