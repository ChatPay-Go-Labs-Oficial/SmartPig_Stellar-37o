import { common } from './locales/pt-BR/common';
import { kyc } from './locales/pt-BR/kyc';
import { locale } from './locales/pt-BR/locale';
import { common as commonEs } from './locales/es/common';
import { locale as localeEs } from './locales/es/locale';

/** Namespace de `t()` quando a tela não diz outro. */
export const defaultNS = 'common';

/**
 * Textos por idioma e namespace. As chaves são tipadas a partir do pt-BR
 * (i18next.d.ts): chave errada não compila. Namespace que o espanhol ainda
 * não tem (kyc) cai no português, nunca na chave.
 */
export const resources = {
  'pt-BR': { common, kyc, locale },
  es: { common: commonEs, locale: localeEs },
} as const;
