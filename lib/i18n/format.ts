import i18next from 'i18next';
import type { CountryCode } from '@/lib/locale/countries';
import { DEFAULT_LANGUAGE, isAppLanguage, type AppLanguage } from './languages';

/**
 * Números e datas no formato do idioma e do país.
 *
 * O que muda: o separador decimal das porcentagens ("8,4%" no português e no
 * espanhol da Argentina e da Colômbia; "8.4%" no espanhol do México) e os nomes
 * dos meses. O dólar não passa por aqui: segue o Figma ("$1,234.56") em qualquer
 * idioma (lib/utils/format.ts), e a moeda local segue o costume do país
 * (lib/ramp/format.ts).
 *
 * Feito à mão, sem Intl: o resultado não depende dos dados de idioma do motor
 * de JS, que variam entre versões do Hermes.
 */
export interface FormatLocale {
  language: AppLanguage;
  /** País da conta no app; nulo antes da escolha do primeiro acesso. */
  country: CountryCode | null;
}

let formatCountry: CountryCode | null = null;

/** Chamado pela loja de país e idioma sempre que o país da conta muda. */
export function setFormatCountry(country: CountryCode | null): void {
  formatCountry = country;
}

/** Idioma em que o app está e o país da conta. */
export function currentFormatLocale(): FormatLocale {
  const language = i18next.resolvedLanguage ?? i18next.language;
  return {
    language: isAppLanguage(language) ? language : DEFAULT_LANGUAGE,
    country: formatCountry,
  };
}

/** Vírgula no português e no espanhol; ponto no espanhol do México. */
export function decimalSeparator(locale: FormatLocale): '.' | ',' {
  return locale.language === 'es' && locale.country === 'MX' ? '.' : ',';
}

/** Porcentagem a partir do número com ponto: "8.4" → "8,4%" ou "8.4%". */
export function formatPercent(value: string, locale: FormatLocale = currentFormatLocale()): string {
  return `${value.replace('.', decimalSeparator(locale))}%`;
}

const MONTHS: Record<AppLanguage, readonly string[]> = {
  'pt-BR': [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ],
  es: [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ],
};

const MONTHS_SHORT: Record<AppLanguage, readonly string[]> = {
  'pt-BR': ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'],
  es: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'],
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** "set. 2026" / "sept. 2026". */
export function formatMonthYearOf(date: Date, locale: FormatLocale = currentFormatLocale()): string {
  return `${MONTHS_SHORT[locale.language][date.getMonth()]} ${date.getFullYear()}`;
}

/** Título do mês no Histórico: "DEZEMBRO DE 2026" / "DICIEMBRE DE 2026". */
export function formatMonthTitle(date: Date, locale: FormatLocale = currentFormatLocale()): string {
  return `${MONTHS[locale.language][date.getMonth()]} de ${date.getFullYear()}`.toUpperCase();
}

/** "08 out., 10:30" / "08 oct., 10:30", na hora do aparelho. */
export function formatDayMonthTime(date: Date, locale: FormatLocale = currentFormatLocale()): string {
  const month = MONTHS_SHORT[locale.language][date.getMonth()];
  return `${pad(date.getDate())} ${month}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "09/12/2026": dia, mês e ano, igual nos dois idiomas. */
export function formatDayMonthYear(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}
