import { common } from './locales/pt-BR/common';
import { details } from './locales/pt-BR/details';
import { errors } from './locales/pt-BR/errors';
import { entry } from './locales/pt-BR/entry';
import { home } from './locales/pt-BR/home';
import { levels } from './locales/pt-BR/levels';
import { extraStep } from './locales/pt-BR/extra-step';
import { gifts } from './locales/pt-BR/gifts';
import { guardar } from './locales/pt-BR/guardar';
import { kyc } from './locales/pt-BR/kyc';
import { kycAR } from './locales/pt-BR/kyc-ar';
import { kycCO } from './locales/pt-BR/kyc-co';
import { kycMX } from './locales/pt-BR/kyc-mx';
import { locale } from './locales/pt-BR/locale';
import { modals } from './locales/pt-BR/modals';
import { profile } from './locales/pt-BR/profile';
import { ramp } from './locales/pt-BR/ramp';
import { risks } from './locales/pt-BR/risks';
import { wallet } from './locales/pt-BR/wallet';
import { common as commonEs } from './locales/es/common';
import { details as detailsEs } from './locales/es/details';
import { errors as errorsEs } from './locales/es/errors';
import { entry as entryEs } from './locales/es/entry';
import { home as homeEs } from './locales/es/home';
import { levels as levelsEs } from './locales/es/levels';
import { extraStep as extraStepEs } from './locales/es/extra-step';
import { gifts as giftsEs } from './locales/es/gifts';
import { guardar as guardarEs } from './locales/es/guardar';
import { kyc as kycEs } from './locales/es/kyc';
import { kycAR as kycAREs } from './locales/es/kyc-ar';
import { kycCO as kycCOEs } from './locales/es/kyc-co';
import { kycMX as kycMXEs } from './locales/es/kyc-mx';
import { locale as localeEs } from './locales/es/locale';
import { modals as modalsEs } from './locales/es/modals';
import { profile as profileEs } from './locales/es/profile';
import { ramp as rampEs } from './locales/es/ramp';
import { risks as risksEs } from './locales/es/risks';
import { wallet as walletEs } from './locales/es/wallet';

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
  'pt-BR': {
    common,
    entry,
    home,
    levels,
    kyc,
    kycMX,
    kycAR,
    kycCO,
    locale,
    ramp,
    extraStep,
    wallet,
    guardar,
    details,
    risks,
    profile,
    gifts,
    modals,
    errors,
  },
  es: {
    common: commonEs,
    entry: entryEs,
    home: homeEs,
    levels: levelsEs,
    kyc: kycEs,
    kycMX: kycMXEs,
    kycAR: kycAREs,
    kycCO: kycCOEs,
    locale: localeEs,
    ramp: rampEs,
    extraStep: extraStepEs,
    wallet: walletEs,
    guardar: guardarEs,
    details: detailsEs,
    risks: risksEs,
    profile: profileEs,
    gifts: giftsEs,
    modals: modalsEs,
    errors: errorsEs,
  },
} as const;
