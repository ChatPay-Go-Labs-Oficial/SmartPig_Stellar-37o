import type { RampFiatCurrency } from '@/lib/api/ramp';

/**
 * Valores do Depositar e do Sacar como no Figma (coleção "Cadastro · país e
 * idioma"). A moeda local segue o costume do país, nos dois idiomas:
 * "R$ 111,45", "MXN 378", "ARS 29.435", "COP 83.230". O dólar segue o padrão
 * das telas V2 ("$1,234.56"). Feito à mão, sem Intl: o resultado não depende
 * dos dados de idioma do motor de JS.
 */

interface FiatStyle {
  prefix: string;
  thousands: string;
  decimal: string;
  /** Casas do câmbio ("$1 = MXN 18.62", "$1 = ARS 1.450"). */
  rateDecimals: number;
}

const FIAT: Record<RampFiatCurrency, FiatStyle> = {
  BRL: { prefix: 'R$', thousands: '.', decimal: ',', rateDecimals: 2 },
  MXN: { prefix: 'MXN', thousands: ',', decimal: '.', rateDecimals: 2 },
  ARS: { prefix: 'ARS', thousands: '.', decimal: ',', rateDecimals: 0 },
  COP: { prefix: 'COP', thousands: '.', decimal: ',', rateDecimals: 0 },
};

function group(integer: string, separator: string): string {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

/** "1234.5" → ["1234", "50"]: parte inteira e duas casas, sem passar por número. */
function splitAmount(value: string): [string, string] {
  const clean = value.trim().replace(/^-/, '');
  const [integer = '0', fraction = ''] = clean.split('.');
  return [integer.replace(/^0+(?=\d)/, '') || '0', (fraction + '00').slice(0, 2)];
}

/**
 * Valor na moeda local. Sem centavos quando a moeda só aceita unidades
 * inteiras e o valor não tem centavos; com centavos, eles aparecem (o valor
 * exato da transferência não pode ser arredondado na tela).
 */
export function formatFiat(currency: RampFiatCurrency, value: string, wholeUnitOnly: boolean): string {
  const style = FIAT[currency];
  const [integer, cents] = splitAmount(value);
  const amount =
    wholeUnitOnly && cents === '00'
      ? group(integer, style.thousands)
      : `${group(integer, style.thousands)}${style.decimal}${cents}`;
  return `${style.prefix} ${amount}`;
}

/**
 * O número para colar no app do banco, sem moeda nem milhar: "378",
 * "29435,50", "111,45".
 */
export function formatFiatPlain(currency: RampFiatCurrency, value: string, wholeUnitOnly: boolean): string {
  const [integer, cents] = splitAmount(value);
  return wholeUnitOnly && cents === '00' ? integer : `${integer}${FIAT[currency].decimal}${cents}`;
}

/** Câmbio: "$1 = R$ 5,49", "$1 = MXN 18.62", "$1 = COP 4.100". */
export function formatRate(currency: RampFiatCurrency, rate: string): string {
  const style = FIAT[currency];
  const n = Number(rate);
  const fixed = Number.isFinite(n) ? n.toFixed(style.rateDecimals) : '0';
  const [integer, fraction] = fixed.split('.');
  const body = fraction ? `${group(integer, style.thousands)}${style.decimal}${fraction}` : group(integer, style.thousands);
  return `$1 = ${style.prefix} ${body}`;
}

/** Dólar sem centavos quando o valor é inteiro: "$10", "$10,000", "$10.50". */
export function formatUsdShort(value: string | number): string {
  const [integer, cents] = splitAmount(String(value));
  const grouped = group(integer, ',');
  return cents === '00' ? `$${grouped}` : `$${grouped}.${cents}`;
}

/** Hora local de um instante: "14:32". */
export function formatClock(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Prazo até o dinheiro chegar, para o texto: até meia hora (ou sem prazo na
 * configuração), "Poucos minutos"; depois, em minutos, horas ou dias.
 */
export type ArrivalKind =
  | { kind: 'soon' }
  | { kind: 'minutes'; count: number }
  | { kind: 'hours'; count: number }
  | { kind: 'days'; count: number };

export function arrivalOf(minutes: number | null | undefined): ArrivalKind {
  if (minutes == null || minutes <= 30) return { kind: 'soon' };
  if (minutes < 60) return { kind: 'minutes', count: minutes };
  if (minutes < 24 * 60) return { kind: 'hours', count: Math.ceil(minutes / 60) };
  return { kind: 'days', count: Math.ceil(minutes / (24 * 60)) };
}
