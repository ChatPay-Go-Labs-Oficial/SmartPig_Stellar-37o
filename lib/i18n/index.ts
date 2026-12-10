// O polyfill vem antes do i18next: o plural ("Falta 1 etapa" / "Faltam 2
// etapas") usa Intl.PluralRules, que o Hermes pode não ter completo. Ele só se
// instala quando falta.
import 'intl-pluralrules';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { APP_LANGUAGES, DEFAULT_LANGUAGE, deviceLanguage } from './languages';
import { defaultNS, resources } from './resources';

export { DEFAULT_LANGUAGE } from './languages';

/**
 * Textos do app (i18next + react-i18next). Importado uma vez no topo do
 * app/_layout.tsx. Os textos estão no próprio pacote, então a inicialização é
 * síncrona: a primeira tela já abre com o texto, sem piscar a chave.
 *
 * Começa no idioma do aparelho; o escolhido pela pessoa (lib/stores/locale.store)
 * entra assim que é lido do disco. Texto que falte no espanhol aparece em
 * português; texto que não exista em nenhum dos dois sai vazio, nunca como a
 * chave interna ("status.algo").
 */
// Forma da documentação do react-i18next: configura a instância padrão.
// eslint-disable-next-line import/no-named-as-default-member
void i18next.use(initReactI18next).init({
  lng: deviceLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: APP_LANGUAGES,
  resources,
  defaultNS,
  ns: Object.keys(resources[DEFAULT_LANGUAGE]),
  initAsync: false,
  // Texto vazio também cai no português.
  returnEmptyString: false,
  // O React já escapa o texto.
  interpolation: { escapeValue: false },
  // Chave que não existe em nenhum idioma (uma situação nova vinda do backend,
  // por exemplo): nunca mostra a chave.
  parseMissingKeyHandler: (key, defaultValue) => {
    if (__DEV__) console.warn(`[i18n] texto faltando: ${key}`);
    return defaultValue ?? '';
  },
});

export default i18next;
