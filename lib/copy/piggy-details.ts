import type { ParseKeys } from 'i18next';
import i18next from '@/lib/i18n';
import { formatPercent, type FormatLocale } from '@/lib/i18n/format';
import type { AppMode } from '@/lib/stores/app-mode.store';
import type { PiggyAsset } from '@/lib/utils/piggy';

// Textos da tela "Detalhes do porquinho" (Figma "Guardar · Detalhes", 12a–12f).
// Ficam fora de terms.ts por serem blocos longos por moeda: cada porquinho
// tem a sua versão Lite (linguagem simples) e Pro (termos técnicos). As frases
// estão em lib/i18n/locales/<idioma>/details.ts, lidas no idioma do app.
// O Figma marca os textos como provisórios; o "X%" das taxas é o vaultFeeBps.

export type DetailsIcon = 'coins' | 'trending' | 'arrow-up' | 'info' | 'shield';

export interface DetailsSection {
  icon: DetailsIcon;
  title: string;
  body: string;
}

export interface PiggyDetailsCopy {
  sections: DetailsSection[];
  risksTitle: string;
  risks: string[];
}

/** Texto dos detalhes no idioma do app, lido na hora. */
function d(key: ParseKeys<'details'>, vars?: Record<string, string>): string {
  return (i18next.t as (key: string, options: object) => string)(key, { ns: 'details', ...vars });
}

function liteRate(low: boolean): string {
  return `${d('lite.rate')} ${d(low ? 'lite.rateTailLow' : 'lite.rateTail')}`;
}

function feesLite(fee: string | null): string {
  return fee ? d('lite.fees', { fee }) : d('lite.feesNoFee');
}

function feesPro(fee: string | null): string {
  return fee ? d('pro.fees', { fee }) : d('pro.feesNoFee');
}

function liteCopy(asset: PiggyAsset, fee: string | null): PiggyDetailsCopy {
  const crypto = asset === 'XLM';
  return {
    sections: [
      { icon: 'coins', title: d('lite.titles.stored'), body: d(`lite.${asset}.stored`) },
      { icon: 'trending', title: d('lite.titles.rate'), body: liteRate(crypto) },
      { icon: 'arrow-up', title: d('lite.titles.withdraw'), body: d('lite.withdraw') },
      { icon: 'info', title: d('lite.titles.fees'), body: feesLite(fee) },
      { icon: 'shield', title: d('lite.titles.depends'), body: d(`lite.${asset}.depends`) },
    ],
    risksTitle: d('lite.risksTitle'),
    risks: [
      d(`lite.${asset}.riskCoin`),
      d('lite.riskLending'),
      d('lite.riskWithdraw'),
      d(crypto ? 'lite.riskRateLow' : 'lite.riskRate'),
      d('sharedPool.lite'),
    ],
  };
}

function proCopy(asset: PiggyAsset, fee: string | null): PiggyDetailsCopy {
  return {
    sections: [
      { icon: 'coins', title: d('pro.titles.stored'), body: d(`pro.${asset}.stored`) },
      { icon: 'trending', title: d('pro.titles.rate'), body: d('pro.apy') },
      { icon: 'arrow-up', title: d('pro.titles.withdraw'), body: d('pro.withdraw') },
      { icon: 'info', title: d('pro.titles.fees'), body: feesPro(fee) },
      { icon: 'shield', title: d('pro.titles.depends'), body: d(`pro.${asset}.depends`) },
    ],
    risksTitle: d('pro.risksTitle'),
    risks: [
      d(`pro.${asset}.riskCoin`),
      ...(asset === 'XLM' ? [d('pro.XLM.riskApy')] : []),
      d('pro.riskProtocol'),
      d('pro.riskLiquidity'),
      d('pro.riskRoles'),
      d('sharedPool.pro'),
    ],
  };
}

/**
 * Textos do porquinho. Vault de ativo fora dos três conhecidos (descoberto e
 * ainda não curado) fica só com o que vale para qualquer porquinho.
 */
export function piggyDetailsCopy(
  asset: PiggyAsset | null,
  mode: AppMode,
  fee: string | null,
): PiggyDetailsCopy {
  if (asset) return mode === 'pro' ? proCopy(asset, fee) : liteCopy(asset, fee);
  return mode === 'pro'
    ? {
        sections: [
          { icon: 'trending', title: d('pro.titles.rate'), body: d('pro.apy') },
          { icon: 'arrow-up', title: d('pro.titles.withdraw'), body: d('pro.withdraw') },
          { icon: 'info', title: d('pro.titles.fees'), body: feesPro(fee) },
        ],
        risksTitle: d('pro.risksTitle'),
        risks: [d('pro.riskProtocol'), d('pro.riskLiquidity'), d('pro.riskRoles')],
      }
    : {
        sections: [
          { icon: 'trending', title: d('lite.titles.rate'), body: liteRate(false) },
          { icon: 'arrow-up', title: d('lite.titles.withdraw'), body: d('lite.withdraw') },
          { icon: 'info', title: d('lite.titles.fees'), body: feesLite(fee) },
        ],
        risksTitle: d('lite.risksTitle'),
        risks: [d('lite.riskLending'), d('lite.riskWithdraw'), d('lite.riskRate')],
      };
}

/** 1000 bps → "10%"; 250 → "2,5%" ("2.5%" no espanhol do México). */
export function formatFeeBps(bps: number | null | undefined, locale?: FormatLocale): string | null {
  if (bps == null || !Number.isFinite(bps) || bps < 0) return null;
  const pct = bps / 100;
  const text = Number.isInteger(pct) ? String(pct) : pct.toFixed(2).replace(/0+$/, '');
  return formatPercent(text, locale);
}
