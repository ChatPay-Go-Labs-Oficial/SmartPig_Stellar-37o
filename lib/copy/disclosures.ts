import type { ParseKeys } from 'i18next';
import type { DisclosureSections, RiskCode, RiskEntry, RiskParams, VaultDisclosure } from '@/lib/api/vaults';
import i18next from '@/lib/i18n';
import { currentFormatLocale } from '@/lib/i18n/format';
import type { CountryCode } from '@/lib/locale/countries';
import type { PiggyAsset } from '@/lib/utils/piggy';
import { formatFeeBps } from './piggy-details';

// Textos do aceite de riscos (Figma "Guardar · Aceite de riscos", 13a–13h).
//
// O backend manda só códigos e números (RiskEntry); a frase é daqui, porque
// muda com o modo Lite/Pro. O Figma agrupa códigos parecidos num cartão só
// ("Serviço de empréstimos" cobre protocolo e backstop), então o código vira
// um tema, e cada tema presente vira um cartão, na ordem do Figma.
//
// O Figma não tem a tela de cripto: os textos do XLM seguem os de Detalhes
// (12c e 12f), no mesmo tom dos cartões de euro e dólar.
//
// As frases estão em lib/i18n/locales/<idioma>/risks.ts, lidas no idioma do
// app. O câmbio e a garantia falam da moeda e do fundo garantidor do país
// escolhido; no Brasil, o texto é o da CPO (reais e FGC).

export type RiskTopic =
  | 'issuer'
  | 'volatility'
  | 'fx'
  | 'liquidity'
  | 'yield'
  | 'contracts'
  | 'oracle'
  | 'lending'
  | 'roles'
  | 'fees'
  | 'conversion'
  | 'insurance';

/** Ordem dos cartões: a do Figma (13a e 13d), com os temas sem cartão no fim. */
const TOPIC_ORDER: readonly RiskTopic[] = [
  'issuer',
  'volatility',
  'fx',
  'liquidity',
  'yield',
  'contracts',
  'oracle',
  'lending',
  'roles',
  'fees',
  'conversion',
  'insurance',
];

/** Subconjunto de V2IconName usado pelos cartões (selo âmbar do Figma). */
export type DisclosureIcon = 'coins' | 'info' | 'arrow-up' | 'trending' | 'lock' | 'shield' | 'settings' | 'alert';

// Record exaustivo: um código novo no tipo quebra a compilação até ganhar tema.
const TOPIC_OF: Record<RiskCode, RiskTopic> = {
  ISSUER_CREDIT: 'issuer',
  DEPEG: 'issuer',
  PRICE_VOLATILITY: 'volatility',
  FX_EXPOSURE: 'fx',
  LIQUIDITY_WITHDRAWAL: 'liquidity',
  YIELD_NOT_GUARANTEED: 'yield',
  SMART_CONTRACT: 'contracts',
  ORACLE_DEPENDENCY: 'oracle',
  STRATEGY_PROTOCOL: 'lending',
  BACKSTOP_DEPENDENCY: 'lending',
  ROLE_TRUST: 'roles',
  // "Atualizar partes do porquinho" já está no cartão de quem administra.
  UPGRADEABILITY: 'roles',
  FEES: 'fees',
  SLIPPAGE_CONVERSION: 'conversion',
  NO_DEPOSIT_INSURANCE: 'insurance',
};

export function isKnownRiskCode(code: string): code is RiskCode {
  return Object.prototype.hasOwnProperty.call(TOPIC_OF, code);
}

/**
 * Temas de um conjunto de códigos. "Sem garantia de banco" já está no texto
 * da moeda ("Não é igual a dinheiro no banco"): com o cartão da moeda, ele
 * não ganha cartão próprio.
 */
export function topicsOf(codes: readonly string[]): Set<RiskTopic> {
  const topics = new Set<RiskTopic>();
  for (const code of codes) if (isKnownRiskCode(code)) topics.add(TOPIC_OF[code]);
  if (topics.has('issuer')) topics.delete('insurance');
  return topics;
}

export interface RiskCopyContext {
  asset: PiggyAsset | null;
  /** Símbolo do vault ("EURC"). */
  symbol: string;
  isPro: boolean;
  /** APY de hoje já formatado ("3,4%"), ou null. */
  apy: string | null;
  /** Cripto com taxa muito baixa ou sem taxa: o texto diz isso. */
  lowRate: boolean;
}

export interface RiskCard {
  key: string;
  /** null para itens fora dos temas (código desconhecido ou seção livre). */
  topic: RiskTopic | null;
  icon: DisclosureIcon;
  title: string;
  body: string;
  /**
   * Os dados do backend por trás do cartão (códigos, números, textos), sem o
   * texto montado: muda quando o risco muda, não quando muda o modo ou o APY.
   * É o que marca o cartão como "Atualizado" numa versão nova (Figma 13e).
   */
  fingerprint: string;
}

export interface RiskCardsResult {
  cards: RiskCard[];
  /** Códigos que a tela mostrou (vão no registro do aceite). */
  shownCodes: string[];
  /** Códigos desconhecidos e sem texto reserva: não dá para aceitar. */
  unreadable: string[];
}

/** Monta os cartões de um texto de riscos, na ordem do Figma. */
export function buildRiskCards(disclosure: VaultDisclosure, ctx: RiskCopyContext): RiskCardsResult {
  const byTopic = new Map<RiskTopic, { codes: Set<RiskCode>; params: RiskParams }>();
  const extra: RiskCard[] = [];
  const shownCodes: string[] = [];
  const unreadable: string[] = [];
  const risks: RiskEntry[] = Array.isArray(disclosure.risks) ? disclosure.risks : [];

  for (const risk of risks) {
    if (!risk || typeof risk.code !== 'string') continue;
    if (isKnownRiskCode(risk.code)) {
      const topic = TOPIC_OF[risk.code];
      const group = byTopic.get(topic) ?? { codes: new Set<RiskCode>(), params: {} };
      group.codes.add(risk.code);
      if (isRecord(risk.params)) Object.assign(group.params, risk.params);
      byTopic.set(topic, group);
      shownCodes.push(risk.code);
      continue;
    }
    const fallback = risk.fallbackText?.[ctx.isPro ? 'pro' : 'lite'];
    if (typeof fallback === 'string' && fallback.trim()) {
      extra.push({
        key: `extra:${risk.code}`,
        topic: null,
        icon: 'alert',
        title: r('otherRisk'),
        body: fallback.trim(),
        fingerprint: stableJson(risk.fallbackText),
      });
      shownCodes.push(risk.code);
    } else {
      unreadable.push(risk.code);
    }
  }

  const topics = topicsOf([...byTopic.values()].flatMap((group) => [...group.codes]));
  const cards: RiskCard[] = [];
  for (const topic of TOPIC_ORDER) {
    const group = byTopic.get(topic);
    // Fora de `topics`: seguro de depósito, coberto pelo cartão da moeda.
    if (!group || !topics.has(topic)) continue;
    cards.push({
      key: topic,
      topic,
      ...topicCopy(topic, group.codes, group.params, ctx),
      fingerprint: stableJson({ codes: [...group.codes].sort(), params: group.params }),
    });
  }

  return { cards: [...cards, ...extra, ...sectionCards(disclosure.sections, ctx.isPro)], shownCodes, unreadable };
}

/**
 * Cartões que mudaram desde o último aceite: novos, ou com outros dados por
 * trás. Sem as impressões (registro antigo), compara só os temas.
 */
export function updatedCardKeys(
  cards: readonly RiskCard[],
  previous: { codes: readonly string[]; fingerprints?: Record<string, string> },
): Set<string> {
  if (previous.fingerprints) {
    const before = previous.fingerprints;
    return new Set(cards.filter((card) => before[card.key] !== card.fingerprint).map((card) => card.key));
  }
  const topics = topicsOf(previous.codes);
  return new Set(cards.filter((card) => card.topic && !topics.has(card.topic)).map((card) => card.key));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** JSON com as chaves em ordem: a mesma informação dá sempre o mesmo texto. */
function stableJson(value: unknown): string {
  return JSON.stringify(value ?? null, (_, v) =>
    isRecord(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v,
  );
}

/** Nomes vindos do backend: os parâmetros não são validados lá. */
function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

// ─── Textos por tema ─────────────────────────────────────────────────────────

/** Texto dos riscos no idioma do app, lido na hora. */
function r(key: ParseKeys<'risks'>, vars?: Record<string, string>): string {
  return (i18next.t as (key: string, options: object) => string)(key, { ns: 'risks', ...vars });
}

/** Código da moeda local (câmbio do Pro) e fundo garantidor de cada país. */
const COUNTRY_MONEY: Record<CountryCode, { pair: string; guarantor: string }> = {
  BR: { pair: 'BRL', guarantor: 'FGC' },
  MX: { pair: 'MXN', guarantor: 'IPAB' },
  AR: { pair: 'ARS', guarantor: 'SEDESA' },
  CO: { pair: 'COP', guarantor: 'Fogafín' },
};

/** A moeda do país escolhido; sem país, a do Brasil. */
function localMoney() {
  const country: CountryCode = currentFormatLocale().country ?? 'BR';
  return {
    ...COUNTRY_MONEY[country],
    one: r(`local.${country}.one`),
    many: r(`local.${country}.many`),
  };
}

/** Parte do Figma: o pool é o Blend, salvo se o backend disser outro. */
function protocolOf(params: RiskParams): string {
  return text(params.protocolName) || 'Blend';
}

function topicCopy(
  topic: RiskTopic,
  codes: Set<RiskCode>,
  params: RiskParams,
  ctx: RiskCopyContext,
): { icon: DisclosureIcon; title: string; body: string } {
  const { asset, isPro } = ctx;
  const symbol = text(params.assetCode) || ctx.symbol;

  switch (topic) {
    case 'issuer': {
      if (isPro) {
        const issuer = text(params.issuerName) || (asset === 'USDC' || asset === 'EURC' ? 'Circle' : null);
        return {
          icon: 'coins',
          title: r('issuer.proTitle'),
          body: issuer ? r('issuer.proBody', { symbol, issuer }) : r('issuer.proBodyNoIssuer', { symbol }),
        };
      }
      if (asset === 'USDC' || asset === 'EURC') {
        const coin = r(`coin.${asset}`);
        return { icon: 'coins', title: r('issuer.coinTitle', { coin }), body: r('issuer.coinBody', { coin }) };
      }
      return { icon: 'coins', title: r('issuer.liteTitle'), body: r('issuer.liteBody') };
    }

    case 'volatility':
      if (isPro) return { icon: 'trending', title: r('volatility.proTitle'), body: r('volatility.proBody', { symbol }) };
      return asset === 'XLM'
        ? { icon: 'trending', title: r('volatility.cryptoTitle'), body: r('volatility.cryptoBody') }
        : { icon: 'trending', title: r('volatility.coinTitle'), body: r('volatility.coinBody') };

    case 'fx': {
      const money = localMoney();
      if (isPro) {
        const vars = { pair: money.pair, many: money.many, symbol };
        const body =
          asset === 'EURC'
            ? r('fx.proEurc', vars)
            : asset === 'USDC'
              ? r('fx.proUsdc', vars)
              : r('fx.proOther', vars);
        return { icon: 'info', title: r('fx.proTitle'), body };
      }
      if (asset === 'USDC' || asset === 'EURC') {
        const vars = { coin: r(`coin.${asset}`), coinIn: r(`coinIn.${asset}`), one: money.one, many: money.many };
        const body = r('fx.coinBody', vars);
        return {
          icon: 'info',
          title: r('fx.coinTitle', vars),
          body: asset === 'EURC' ? `${body} ${r('fx.eurcTail')}` : body,
        };
      }
      return {
        icon: 'info',
        title: r('fx.cryptoTitle', { many: money.many }),
        body: r('fx.cryptoBody', { one: money.one, many: money.many }),
      };
    }

    case 'liquidity': {
      const hours = positiveNumber(params.lockupHours);
      if (isPro) {
        return {
          icon: 'arrow-up',
          title: r('liquidity.proTitle'),
          body: `${r('liquidity.proBody', { protocol: protocolOf(params) })} ${
            hours ? r('liquidity.proLockup', { hours: String(hours) }) : r('liquidity.proNoLockup')
          }`,
        };
      }
      const lockup = hours
        ? r(hours === 1 ? 'liquidity.liteLockupOne' : 'liquidity.liteLockupMany', { hours: String(hours) })
        : null;
      return {
        icon: 'arrow-up',
        title: r('liquidity.liteTitle'),
        body: lockup ? `${r('liquidity.liteBody')} ${lockup}` : r('liquidity.liteBody'),
      };
    }

    case 'yield':
      if (isPro) {
        const lead = ctx.lowRate
          ? r('yield.proLow')
          : ctx.apy
            ? r('yield.proApy', { apy: ctx.apy })
            : r('yield.proPlain');
        return { icon: 'trending', title: r('yield.proTitle'), body: `${lead} ${r('yield.proTail')}` };
      }
      return {
        icon: 'trending',
        title: r('yield.liteTitle'),
        body: ctx.lowRate
          ? r('yield.liteLow')
          : ctx.apy
            ? r('yield.liteApy', { apy: ctx.apy })
            : r('yield.litePlain'),
      };

    case 'contracts':
      return isPro
        ? { icon: 'lock', title: r('contracts.proTitle'), body: r('contracts.proBody') }
        : { icon: 'lock', title: r('contracts.liteTitle'), body: r('contracts.liteBody') };

    case 'oracle': {
      if (!isPro) return { icon: 'info', title: r('oracle.liteTitle'), body: r('oracle.liteBody') };
      const oracle = text(params.oracleName);
      const protocol = protocolOf(params);
      return {
        icon: 'info',
        title: r('oracle.proTitle'),
        body: oracle ? r('oracle.proBody', { oracle, protocol }) : r('oracle.proBodyNoName', { protocol }),
      };
    }

    case 'lending': {
      if (isPro) {
        const protocol = protocolOf(params);
        const backstop = codes.has('BACKSTOP_DEPENDENCY');
        const body = r('lending.proBody', { protocol });
        return {
          icon: 'shield',
          title: r(backstop ? 'lending.proTitleBackstop' : 'lending.proTitle', { protocol }),
          body: backstop ? `${body} ${r('lending.proBackstop')}` : body,
        };
      }
      return { icon: 'shield', title: r('lending.liteTitle'), body: r('lending.liteBody') };
    }

    case 'roles':
      if (isPro) {
        const body = r('roles.proBody');
        return {
          icon: 'settings',
          title: r('roles.proTitle'),
          body: codes.has('UPGRADEABILITY') ? `${body} ${r('roles.proUpgrade')}` : body,
        };
      }
      return { icon: 'settings', title: r('roles.liteTitle'), body: r('roles.liteBody') };

    case 'fees': {
      const fee = formatFeeBps(positiveNumber(params.vaultFeeBps) ?? positiveNumber(params.feeBps));
      return isPro
        ? {
            icon: 'info',
            title: r('fees.proTitle'),
            body: fee ? r('fees.proBody', { fee }) : r('fees.proBodyNoFee'),
          }
        : {
            icon: 'info',
            title: r('fees.liteTitle'),
            body: fee ? r('fees.liteBody', { fee }) : r('fees.liteBodyNoFee'),
          };
    }

    case 'conversion': {
      const slippage = formatFeeBps(positiveNumber(params.slippageBps));
      if (isPro) {
        return {
          icon: 'arrow-up',
          title: r('conversion.proTitle'),
          body: slippage
            ? r('conversion.proBody', { symbol, slippage })
            : r('conversion.proBodyNoMax', { symbol }),
        };
      }
      const body = r('conversion.liteBody');
      return {
        icon: 'arrow-up',
        title: r('conversion.liteTitle'),
        body: slippage ? `${body} ${r('conversion.liteMax', { slippage })}` : body,
      };
    }

    case 'insurance': {
      const { guarantor } = localMoney();
      return isPro
        ? { icon: 'shield', title: r('insurance.proTitle'), body: r('insurance.proBody', { guarantor }) }
        : { icon: 'shield', title: r('insurance.liteTitle'), body: r('insurance.liteBody', { guarantor }) };
    }
  }
}

function positiveNumber(raw: unknown): number | undefined {
  if (typeof raw !== 'string' && typeof raw !== 'number') return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

// ─── Seções livres do texto ──────────────────────────────────────────────────

const SECTIONS: readonly { key: keyof DisclosureSections; icon: DisclosureIcon }[] = [
  { key: 'howItEarns', icon: 'trending' },
  { key: 'withdrawalConditions', icon: 'arrow-up' },
  { key: 'additionalNotes', icon: 'info' },
];

/** O backend não valida o formato das seções: só entra texto de verdade. */
function sectionCards(sections: DisclosureSections | null | undefined, isPro: boolean): RiskCard[] {
  if (!sections || typeof sections !== 'object') return [];
  const cards: RiskCard[] = [];
  for (const section of SECTIONS) {
    const entry: unknown = sections[section.key];
    const content = isRecord(entry) ? entry[isPro ? 'pro' : 'lite'] : undefined;
    if (typeof content !== 'string' || !content.trim()) continue;
    cards.push({
      key: `section:${section.key}`,
      topic: null,
      icon: section.icon,
      title: r(`sections.${section.key}.${isPro ? 'pro' : 'lite'}`),
      body: content.trim(),
      fingerprint: stableJson(sections[section.key]),
    });
  }
  return cards;
}

// ─── Textos da tela ──────────────────────────────────────────────────────────

/** Estratégia dos três porquinhos (a mesma de Detalhes). */
const STRATEGY = 'DeFindex Blend Autocompound';

export function disclosureScreenCopy(isPro: boolean, piggyName: string, symbol: string) {
  const which = isPro ? 'pro' : 'lite';
  return {
    title: r(`screen.${which}.title`),
    intro: r(`screen.${which}.intro`, { symbol, strategy: STRATEGY, name: piggyName }),
    checkbox: r(`screen.${which}.checkbox`),
    footnote: r(`screen.${which}.footnote`),
    updated: r(`screen.${which}.updated`),
  };
}

export function disclosureAccept(): string {
  return r('screen.accept');
}

/** O texto mudou enquanto a pessoa lia (409 DISCLOSURE_VERSION_STALE). */
export function disclosureStale(): string {
  return r('screen.stale');
}

/** Pede a rolagem antes do aceite (anotação do Figma 13a). */
export function disclosureReadToEnd(): string {
  return r('screen.readToEnd');
}

export function disclosureUnreadable(): string {
  return r('screen.unreadable');
}

/** "Texto de 15/09/2026" (Lite) ou "v1 · 15/09/2026" (Pro). */
export function disclosureCaption(isPro: boolean, version: number, publishedAt: string): string {
  const date = formatDisclosureDate(publishedAt);
  const v = String(version);
  if (isPro) return date ? r('screen.captionPro', { version: v, date }) : r('screen.captionProNoDate', { version: v });
  return date ? r('screen.captionLite', { date }) : r('screen.captionLiteNoDate', { version: v });
}

/**
 * dd/mm/aaaa no horário de Brasília. Montado à mão: o Intl do Hermes varia
 * entre versões (mesmo motivo de lib/wallet/history.ts). Brasília não tem
 * horário de verão desde 2019, então o fuso é fixo em −3 h.
 */
export function formatDisclosureDate(iso: string): string | null {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  const local = new Date(ms - 3 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(local.getUTCDate())}/${pad(local.getUTCMonth() + 1)}/${local.getUTCFullYear()}`;
}

function isLower(char: string): boolean {
  return char !== '' && char === char.toLowerCase() && char !== char.toUpperCase();
}

/** "Mudou: preços usados nos cálculos e quem administra." */
export function changedLine(titles: readonly string[]): string | null {
  if (titles.length === 0) return null;
  // Minúscula só na palavra comum: "APY variável" continua com a sigla.
  const lower = titles.map((title) => (isLower(title.charAt(1)) ? title.charAt(0).toLowerCase() + title.slice(1) : title));
  const list =
    lower.length === 1 ? lower[0] : `${lower.slice(0, -1).join(', ')} ${r('screen.and')} ${lower[lower.length - 1]}`;
  return r('screen.changed', { list });
}
