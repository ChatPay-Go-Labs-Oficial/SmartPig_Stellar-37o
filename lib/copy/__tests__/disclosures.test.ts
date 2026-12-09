import { afterEach, describe, expect, it } from '@jest/globals';
import i18next from '@/lib/i18n';
import { setFormatCountry } from '@/lib/i18n/format';
import type { VaultDisclosure } from '@/lib/api/vaults';
import type { CountryCode } from '@/lib/locale/countries';
import { buildRiskCards, changedLine, type RiskCopyContext } from '../disclosures';
import { piggyDetailsCopy } from '../piggy-details';

const DISCLOSURE = {
  version: 1,
  publishedAt: '2026-09-15T12:00:00Z',
  risks: [{ code: 'FX_EXPOSURE' }, { code: 'NO_DEPOSIT_INSURANCE' }, { code: 'LIQUIDITY_WITHDRAWAL', params: { lockupHours: 1 } }],
} as unknown as VaultDisclosure;

/** Os textos dos cartões do câmbio, do seguro e do resgate, em ordem. */
async function cards(language: 'pt-BR' | 'es', country: CountryCode | null, ctx: Partial<RiskCopyContext> = {}) {
  await i18next.changeLanguage(language);
  setFormatCountry(country);
  const built = buildRiskCards(DISCLOSURE, { asset: 'USDC', symbol: 'USDC', isPro: false, apy: null, lowRate: false, ...ctx });
  return built.cards.map((card) => `${card.title} | ${card.body}`);
}

afterEach(async () => {
  setFormatCountry(null);
  await i18next.changeLanguage('pt-BR');
});

describe('riscos no idioma e no país', () => {
  it('no Brasil, o texto da CPO: reais e FGC', async () => {
    const [fx, , insurance] = await cards('pt-BR', 'BR');
    expect(fx).toContain('O valor do dólar em reais');
    expect(fx).toContain('em relação ao real');
    expect(insurance).toContain('garantia do FGC');
  });

  it('no México, pesos e IPAB', async () => {
    const [fx, , insurance] = await cards('es', 'MX');
    expect(fx).toBe(
      'El valor del dólar en pesos | Tu dinero queda en dólares. Si el dólar cae frente al peso, lo que guardaste vale menos en pesos, aunque el valor en dólares no cambie.',
    );
    expect(insurance).toContain('garantía del IPAB');
  });

  it('o fundo garantidor de cada país, e o par do câmbio no Pro', async () => {
    expect((await cards('es', 'AR'))[2]).toContain('SEDESA');
    expect((await cards('es', 'CO'))[2]).toContain('Fogafín');
    const [fx] = await cards('es', 'CO', { isPro: true });
    expect(fx).toContain('USD/COP');
  });

  it('sem país, a moeda do Brasil', async () => {
    const [fx] = await cards('es', null);
    expect(fx).toContain('reales');
  });

  it('uma hora de carência no singular', async () => {
    expect((await cards('es', 'MX'))[1]).toContain('esperar 1 hora para poder sacar');
    expect((await cards('pt-BR', 'BR'))[1]).toContain('esperar 1 hora para poder tirar');
  });

  it('a linha do que mudou liga o último item no idioma', async () => {
    await i18next.changeLanguage('es');
    expect(changedLine(['Oráculos', 'Comisiones', 'APY'])).toBe('Cambió: oráculos, comisiones y APY.');
  });
});

describe('detalhes no idioma', () => {
  it('o porquinho de dólar em espanhol', async () => {
    await i18next.changeLanguage('es');
    const copy = piggyDetailsCopy('USDC', 'lite', '10%');
    expect(copy.sections[0].title).toBe('En qué queda guardado');
    expect(copy.sections[3].body).toBe('Una parte de la ganancia (10%) paga la gestión del cerdito.');
  });
});
