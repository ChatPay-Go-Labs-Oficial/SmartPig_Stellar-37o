import { afterAll, describe, expect, it } from '@jest/globals';
import i18next from '@/lib/i18n';
import {
  formatDayMonthTime,
  formatDayMonthYear,
  formatMonthTitle,
  formatMonthYearOf,
  formatPercent,
  setFormatCountry,
  type FormatLocale,
} from '@/lib/i18n/format';
import { formatFeeBps } from '@/lib/copy/piggy-details';
import { formatApy, formatMonthYear, formatUsdV2 } from '@/lib/utils/format';
import { formatHistoryDate, groupByMonth, type HistoryItem } from '@/lib/wallet/history';

const PT: FormatLocale = { language: 'pt-BR', country: 'BR' };
const ES_MX: FormatLocale = { language: 'es', country: 'MX' };
const ES_AR: FormatLocale = { language: 'es', country: 'AR' };
const ES_CO: FormatLocale = { language: 'es', country: 'CO' };
/** Quem mora no México e escolheu o português. */
const PT_MX: FormatLocale = { language: 'pt-BR', country: 'MX' };

/** 5 de setembro de 2026, 9h07, na hora do aparelho. */
const SEPT_5 = new Date(2026, 8, 5, 9, 7);

afterAll(() => {
  setFormatCountry(null);
  void i18next.changeLanguage('pt-BR');
});

describe('porcentagens', () => {
  it('vírgula no português e no espanhol da Argentina e da Colômbia; ponto no México', () => {
    expect(formatPercent('8.4', PT)).toBe('8,4%');
    expect(formatPercent('8.4', PT_MX)).toBe('8,4%');
    expect(formatPercent('8.4', ES_AR)).toBe('8,4%');
    expect(formatPercent('8.4', ES_CO)).toBe('8,4%');
    expect(formatPercent('8.4', ES_MX)).toBe('8.4%');
    expect(formatPercent('10', ES_MX)).toBe('10%');
  });

  it('rendimento e taxa dos porquinhos', () => {
    expect(formatApy(8.43, PT)).toBe('8,4%');
    expect(formatApy(8.43, ES_MX)).toBe('8.4%');
    expect(formatApy(null, ES_MX)).toBe('—');
    expect(formatFeeBps(250, PT)).toBe('2,5%');
    expect(formatFeeBps(250, ES_MX)).toBe('2.5%');
    expect(formatFeeBps(1000, ES_AR)).toBe('10%');
  });

  it('sem idioma informado, usa o do app e o país da conta', async () => {
    await i18next.changeLanguage('es');
    setFormatCountry('MX');
    expect(formatApy(8.43)).toBe('8.4%');
    setFormatCountry('AR');
    expect(formatApy(8.43)).toBe('8,4%');
  });

  it('o dólar segue o Figma em qualquer idioma', async () => {
    await i18next.changeLanguage('es');
    setFormatCountry('AR');
    expect(formatUsdV2(1234.567)).toBe('$1,234.56');
  });
});

describe('datas', () => {
  it('mês e ano', () => {
    expect(formatMonthYearOf(SEPT_5, PT)).toBe('set. 2026');
    expect(formatMonthYearOf(SEPT_5, ES_MX)).toBe('sept. 2026');
    expect(formatMonthYear(SEPT_5.toISOString(), ES_AR)).toBe('sept. 2026');
    expect(formatMonthYear('não é data', PT)).toBeNull();
  });

  it('título do mês no Histórico', () => {
    expect(formatMonthTitle(SEPT_5, PT)).toBe('SETEMBRO DE 2026');
    expect(formatMonthTitle(SEPT_5, ES_CO)).toBe('SEPTIEMBRE DE 2026');
  });

  it('dia, mês e hora', () => {
    expect(formatDayMonthTime(SEPT_5, PT)).toBe('05 set., 09:07');
    expect(formatDayMonthTime(SEPT_5, ES_MX)).toBe('05 sept., 09:07');
    expect(formatHistoryDate(SEPT_5.toISOString(), ES_MX)).toBe('05 sept., 09:07');
    expect(formatHistoryDate('não é data', ES_MX)).toBe('');
  });

  it('dia, mês e ano, igual nos dois idiomas', () => {
    expect(formatDayMonthYear(SEPT_5)).toBe('05/09/2026');
  });

  it('Histórico agrupado por mês no idioma, com o grupo sem data', () => {
    const items = [
      { createdAt: SEPT_5.toISOString() },
      { createdAt: new Date(2026, 8, 1).toISOString() },
      { createdAt: new Date(2026, 7, 30).toISOString() },
      { createdAt: '' },
    ] as unknown as HistoryItem[];
    expect(groupByMonth(items, ES_MX).map((g) => [g.title, g.items.length])).toEqual([
      ['SEPTIEMBRE DE 2026', 2],
      ['AGOSTO DE 2026', 1],
      ['SIN FECHA', 1],
    ]);
    expect(groupByMonth(items, PT).map((g) => g.title)).toEqual([
      'SETEMBRO DE 2026',
      'AGOSTO DE 2026',
      'SEM DATA',
    ]);
  });
});
