import { common } from './locales/pt-BR/common';
import { extraStep } from './locales/pt-BR/extra-step';
import { kyc } from './locales/pt-BR/kyc';
import { kycAR } from './locales/pt-BR/kyc-ar';
import { kycCO } from './locales/pt-BR/kyc-co';
import { kycMX } from './locales/pt-BR/kyc-mx';
import { locale } from './locales/pt-BR/locale';
import { ramp } from './locales/pt-BR/ramp';
import { common as commonEs } from './locales/es/common';
import { extraStep as extraStepEs } from './locales/es/extra-step';
import { kyc as kycEs } from './locales/es/kyc';
import { kycAR as kycAREs } from './locales/es/kyc-ar';
import { kycCO as kycCOEs } from './locales/es/kyc-co';
import { kycMX as kycMXEs } from './locales/es/kyc-mx';
import { locale as localeEs } from './locales/es/locale';
import { ramp as rampEs } from './locales/es/ramp';

/** Namespace de `t()` quando a tela não diz outro. */
export const defaultNS = 'common';

/**
 * Textos por idioma e namespace. As chaves são tipadas a partir do pt-BR
 * (i18next.d.ts): chave errada não compila. O espanhol tem todas as chaves
 * de cada namespace dele (Translation); namespace que ele ainda não tenha cai
 * no português, nunca na chave.
 *
 * `kycMX`, `kycAR` e `kycCO` têm só o que o cadastro do México, o da Argentina
 * e o da Colômbia trocam no `kyc`; as telas leem os dois juntos por
 * useKycTranslation.
 */
export const resources = {
  'pt-BR': { common, kyc, kycMX, kycAR, kycCO, locale, ramp, extraStep },
  es: {
    common: commonEs,
    kyc: kycEs,
    kycMX: kycMXEs,
    kycAR: kycAREs,
    kycCO: kycCOEs,
    locale: localeEs,
    ramp: rampEs,
    extraStep: extraStepEs,
  },
} as const;
