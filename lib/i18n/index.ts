// O polyfill vem antes do i18next: o plural ("Falta 1 etapa" / "Faltam 2
// etapas") usa Intl.PluralRules, que o Hermes pode não ter completo. Ele só se
// instala quando falta.
import 'intl-pluralrules';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { defaultNS, resources } from './resources';

export const DEFAULT_LANGUAGE = 'pt-BR';

/**
 * Textos do app (i18next + react-i18next). Importado uma vez no topo do
 * app/_layout.tsx. Os textos estão no próprio pacote, então a inicialização é
 * síncrona: a primeira tela já abre com o texto, sem piscar a chave.
 */
// Forma da documentação do react-i18next: configura a instância padrão.
// eslint-disable-next-line import/no-named-as-default-member
void i18next.use(initReactI18next).init({
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  resources,
  defaultNS,
  ns: Object.keys(resources[DEFAULT_LANGUAGE]),
  initAsync: false,
  // O React já escapa o texto.
  interpolation: { escapeValue: false },
});

export default i18next;
