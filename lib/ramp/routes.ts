import type {
  RampKycSituationDetail,
  RampProvider,
  RampQuote,
  RampRouteCapability,
} from '@/lib/api/ramp';

/**
 * As formas de depositar ou sacar de um país, para a escolha entre elas
 * (México: Figma 50f2, 51c2, 52a, 52a2 e 52b). O cadastro do app é o do
 * parceiro principal; uma forma que pede o cadastro de outro parceiro só
 * funciona depois do passo extra.
 */
export const MAIN_KYC_PROVIDER: RampProvider = 'blindpay';

export interface RouteChoice {
  /** As formas que já funcionam, a do cadastro do app primeiro. */
  ready: RampRouteCapability[];
  /** A forma que pede o passo extra, enquanto o cadastro do parceiro não sai. */
  extra: RampRouteCapability | null;
}

/** O parceiro cujo cadastro uma das formas pede, se houver. */
export function extraKycProvider(routes: readonly RampRouteCapability[]): RampProvider | null {
  return routes.find((r) => r.kyc.provider !== MAIN_KYC_PROVIDER)?.kyc.provider ?? null;
}

/**
 * Separa as formas liberadas: prontas e a que pede o passo extra. Com o
 * cadastro do parceiro aprovado, ela fica pronta; recusado sem volta, ou sem
 * resposta do parceiro (`null`), ela sai da escolha. `null` quando não sobra
 * nenhuma forma.
 */
export function routeChoiceOf(
  routes: readonly RampRouteCapability[],
  partner: RampKycSituationDetail | null,
): RouteChoice | null {
  const ready: RampRouteCapability[] = [];
  let extra: RampRouteCapability | null = null;
  for (const route of routes) {
    if (!route.available) continue;
    if (route.kyc.provider === MAIN_KYC_PROVIDER) {
      ready.push(route);
    } else if (partner?.status === 'approved') {
      ready.push(route);
    } else if (partner && partner.rejection?.type !== 'final') {
      extra ??= route;
    }
  }
  ready.sort((a, b) => Number(b.kyc.provider === MAIN_KYC_PROVIDER) - Number(a.kyc.provider === MAIN_KYC_PROVIDER));
  return ready.length > 0 || extra ? { ready, extra } : null;
}

/** A faixa do valor entre as formas prontas: o menor mínimo e o maior máximo (0: sem máximo). */
export function rangeOf(routes: readonly RampRouteCapability[]): { min: number; max: number } {
  if (routes.length === 0) return { min: 0, max: 0 };
  const mins = routes.map((r) => Number(r.minUsd));
  const maxes = routes.map((r) => Number(r.maxUsd));
  return { min: Math.min(...mins), max: maxes.some((m) => m === 0) ? 0 : Math.max(...maxes) };
}

/** As formas prontas que aceitam o valor. */
export function routesFor(routes: readonly RampRouteCapability[], amountUsd: number): RampRouteCapability[] {
  return routes.filter((r) => {
    const max = Number(r.maxUsd);
    return amountUsd >= Number(r.minUsd) && (max === 0 || amountUsd <= max);
  });
}

/**
 * A cotação que rende mais pelo mesmo valor: no depósito, mais dólares por
 * unidade da moeda local; no saque, mais moeda local por dólar. Pela razão, e
 * não pelo total: o depósito é pedido em dólar, e as duas formas entregam o
 * mesmo total (o que muda é quanto se paga). No empate, a mais rápida; sem
 * prazo na configuração, ela perde para a que tem; e, por fim, a ordem das
 * formas.
 */
export function bestQuote(
  quotes: readonly RampQuote[],
  routes: readonly RampRouteCapability[],
): RampQuote | null {
  const order = (q: RampQuote) => routes.findIndex((r) => r.provider === q.provider);
  const arrival = (q: RampQuote) =>
    routes.find((r) => r.provider === q.provider)?.estimatedArrivalMinutes ?? Number.POSITIVE_INFINITY;
  const ratio = (part: string | null, whole: string | null) => {
    const den = Number(whole);
    return den > 0 ? Number(part) / den : 0;
  };
  const gain = (q: RampQuote) =>
    q.direction === 'deposit' ? ratio(q.usdAmount, q.fiatAmount) : ratio(q.fiatAmount, q.usdAmount);
  return (
    [...quotes].sort((a, b) => gain(b) - gain(a) || arrival(a) - arrival(b) || order(a) - order(b))[0] ?? null
  );
}

/** O nome do parceiro, só na comparação das formas (52a), como no Figma. */
export function providerName(provider: RampProvider): string {
  switch (provider) {
    case 'blindpay':
      return 'BlindPay';
    case 'etherfuse':
      return 'Etherfuse';
  }
}

/** As cotações de uma rodada, por forma, e os erros das que não deram. */
export type RouteQuotes = Partial<Record<RampProvider, RampQuote>>;

export interface QuoteRound {
  quotes: RouteQuotes;
  errors: Partial<Record<RampProvider, unknown>>;
}

/** Cota todas as formas ao mesmo tempo; uma que falha não derruba as outras. */
export async function quoteEach(
  routes: readonly RampRouteCapability[],
  request: (provider: RampProvider) => Promise<RampQuote>,
): Promise<QuoteRound> {
  const results = await Promise.allSettled(routes.map((r) => request(r.provider)));
  const round: QuoteRound = { quotes: {}, errors: {} };
  results.forEach((result, i) => {
    const provider = routes[i].provider;
    if (result.status === 'fulfilled') round.quotes[provider] = result.value;
    else round.errors[provider] = result.reason;
  });
  return round;
}

/**
 * A cotação da rodada: a da forma mantida (ao atualizar a cotação) ou a que
 * rende mais. Sem ela, o erro a mostrar: o da forma mantida ou, se nenhuma
 * deu, o da primeira (a do cadastro do app).
 */
export function pickQuote(
  round: QuoteRound,
  routes: readonly RampRouteCapability[],
  keep: RampProvider | null,
): { quote: RampQuote } | { error: unknown } {
  if (keep) {
    const kept = round.quotes[keep];
    return kept ? { quote: kept } : { error: round.errors[keep] };
  }
  const quotes = Object.values(round.quotes).filter((q): q is RampQuote => q !== undefined);
  const best = bestQuote(quotes, routes);
  if (best) return { quote: best };
  const first = routes.find((r) => r.provider in round.errors);
  return { error: first ? round.errors[first.provider] : undefined };
}
