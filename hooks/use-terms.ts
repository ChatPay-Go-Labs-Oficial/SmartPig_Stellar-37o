import { useMemo } from 'react';
import { useAppMode } from './use-app-mode';
import { useLanguage } from './use-locale';
import { phrase, term, type PhraseKey, type PhraseVars, type TermKey } from '@/lib/copy/terms';

/**
 * Resolve os termos que mudam entre Lite e Pro, no idioma do app.
 *
 * Uso:
 *   const { t, p, isPro } = useTerms();
 *   <Text>{t('wallet.address.label')}</Text>
 *   {isPro && <Text>{p('tx.hash.short', { hash })}</Text>}
 */
export function useTerms() {
  const mode = useAppMode();
  const language = useLanguage();

  return useMemo(
    () => ({
      mode,
      isPro: mode === 'pro',
      /** Termo simples. */
      t: (key: TermKey): string => term(key, mode, language),
      /** Termo com interpolação. */
      p: <K extends PhraseKey>(key: K, vars: PhraseVars[K]): string =>
        phrase(key, mode, vars, language),
    }),
    [mode, language],
  );
}
