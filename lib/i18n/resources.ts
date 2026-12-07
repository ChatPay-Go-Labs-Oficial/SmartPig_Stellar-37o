import { common } from './locales/pt-BR/common';
import { kyc } from './locales/pt-BR/kyc';

/** Namespace de `t()` quando a tela não diz outro. */
export const defaultNS = 'common';

/**
 * Textos por idioma e namespace. Hoje só pt-BR: o espanhol e a escolha de
 * idioma entram no épico de país e idioma da Tranche 2. As chaves são tipadas
 * a partir deste objeto (i18next.d.ts): chave errada não compila.
 */
export const resources = {
  'pt-BR': { common, kyc },
} as const;
