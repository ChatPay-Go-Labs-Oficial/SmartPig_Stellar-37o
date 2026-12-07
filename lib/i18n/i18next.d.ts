import 'i18next';
import type { defaultNS, resources } from './resources';

// Chaves tipadas: `t('intro.title')` só compila se a chave existir no pt-BR.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: (typeof resources)['pt-BR'];
  }
}
