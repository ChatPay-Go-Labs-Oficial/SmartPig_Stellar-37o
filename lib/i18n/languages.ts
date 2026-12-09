import i18next from 'i18next';

/** Idiomas do app. O português é o padrão e o que cobre texto que falte no outro. */
export const APP_LANGUAGES = ['pt-BR', 'es'] as const;

export type AppLanguage = (typeof APP_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLanguage = 'pt-BR';

/** Nome de cada idioma no próprio idioma, em qualquer tela (Figma 48b). */
export const LANGUAGE_NAMES: Record<AppLanguage, string> = {
  'pt-BR': 'Português',
  es: 'Español',
};

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && (APP_LANGUAGES as readonly string[]).includes(value);
}

/** Idioma em que o app está agora, fora de componentes (nos componentes, useLanguage). */
export function currentLanguage(): AppLanguage {
  const language = i18next.resolvedLanguage ?? i18next.language;
  return isAppLanguage(language) ? language : DEFAULT_LANGUAGE;
}

/**
 * Idioma do aparelho, até a pessoa escolher (48a): espanhol para qualquer
 * variante de espanhol, português para o resto. Lido pelo Intl, sem módulo
 * nativo a mais.
 */
export function deviceLanguage(): AppLanguage {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    return locale.toLowerCase().startsWith('es') ? 'es' : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}
