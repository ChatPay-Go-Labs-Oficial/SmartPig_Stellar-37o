import { currentLanguage, type AppLanguage } from '@/lib/i18n/languages';
import { terms as termsEs } from '@/lib/i18n/locales/es/terms';
import { terms as termsPt } from '@/lib/i18n/locales/pt-BR/terms';
import type { AppMode } from '@/lib/stores/app-mode.store';

/**
 * Termos que mudam entre o Lite e o Pro, no idioma do app. Os textos ficam em
 * lib/i18n/locales/<idioma>/terms.ts; aqui só a leitura.
 *
 * Lido direto do arquivo, sem o i18next: as chaves têm ponto e algumas são
 * prefixo de outras ("guardar.notice.risks" e "guardar.notice.risks.cta"), o
 * que o i18next leria como caminho. O espanhol tem todas as chaves do
 * português (tipo Translation e teste); se uma faltar, vale o português, nunca
 * a chave.
 */

type Terms = typeof termsPt;

const TERMS_BY_LANGUAGE: Record<AppLanguage, Record<keyof Terms, { lite: string; pro: string }>> = {
  'pt-BR': termsPt,
  es: termsEs,
};

/** Variáveis de cada frase. */
export interface PhraseVars {
  'tx.hash.short': { hash: string };
  'balance.pill': { amount: string };
  'gift.reserving': { amount: string };
  'deletion.blocker.vaultBalance.detail': { amount: string; vaultName: string };
  'deletion.blocker.vaultUnknown.detail': { vaultName: string };
  'deletion.blocker.walletUsdc.detail': { amount: string };
  'deletion.blocker.walletAsset.detail': { amount: string; assetCode: string };
  'deletion.blocker.giftLocked.detail': { amount: string; date: string };
  'deletion.blocker.giftRefundable.detail': { amount: string };
  'guardar.rate': { apy: string };
  'guardar.lock.until': { lesson: number };
  'guardar.lock.level': { level: number };
  'guardar.lock.pill': { lesson: number };
  'guardar.lock.levelPill': { level: number };
  'guardar.unlock.lesson': { title: string };
  'guardar.unlock.level': { level: number };
  'guardar.unlocked.message': { name: string };
  'guardar.unlocked.messageNoRisks': { name: string };
  'guardar.total.quote': { assets: string; time: string };
  'guardar.total.quoteReference': { assets: string };
  'guardar.totalSheet.noteReference': { quoteOf: string };
  'guardar.totalSheet.note': { quoteOf: string; time: string };
}

export type PhraseKey = keyof PhraseVars;

/** Variante interna de uma frase, escolhida por phrase(). */
type PhraseVariant = 'deletion.blocker.walletAsset.detailEuro';

export type TermKey = Exclude<keyof Terms, PhraseKey | PhraseVariant>;

// Toda frase declarada existe nos textos.
const _phrasesExist: Record<PhraseKey, unknown> = termsPt;
void _phrasesExist;

function pair(key: keyof Terms, language: AppLanguage) {
  return TERMS_BY_LANGUAGE[language][key] ?? termsPt[key];
}

function textOf(key: keyof Terms, mode: AppMode, language: AppLanguage): string {
  return pair(key, language)[mode] ?? termsPt[key][mode];
}

/** Troca {{nome}} pelo valor; variável que falte sai vazia. */
function fill(template: string, vars: Record<string, unknown>): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) =>
    vars[name] == null ? '' : String(vars[name]),
  );
}

/** Termo simples, fora de componentes (formatters, helpers). */
export function term(key: TermKey, mode: AppMode, language: AppLanguage = currentLanguage()): string {
  return textOf(key, mode, language);
}

/** Frase com variáveis, fora de componentes. */
export function phrase<K extends PhraseKey>(
  key: K,
  mode: AppMode,
  vars: PhraseVars[K],
  language: AppLanguage = currentLanguage(),
): string {
  const values = vars as unknown as Record<string, unknown>;
  if (key === 'tx.hash.short') {
    const hash = String(values.hash ?? '');
    const short = mode === 'lite' ? hash.slice(0, 6) : `${hash.slice(0, 8)}...${hash.slice(-6)}`;
    return fill(textOf(key, mode, language), { hash: short });
  }
  if (key === 'deletion.blocker.walletAsset.detail' && values.assetCode === 'EURC') {
    return fill(textOf('deletion.blocker.walletAsset.detailEuro', mode, language), values);
  }
  return fill(textOf(key, mode, language), values);
}
