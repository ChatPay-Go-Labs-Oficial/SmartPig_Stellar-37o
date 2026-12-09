import type { locale as pt } from '../pt-BR/locale';
import type { Translation } from '../../types';

/**
 * País e idioma em espanhol. 48a, 48b e os nomes dos países vêm do Figma
 * (48f e 48g); o resto segue o vocabulário do modo Español do cadastro
 * ("registro", "retirar", "cerditos").
 */
export const locale: Translation<typeof pt> = {
  countries: {
    BR: {
      name: 'Brasil',
      withArticle: 'Brasil',
      inCountry: 'en Brasil',
      backTo: 'en Brasil',
      rails: 'Real · Pix',
    },
    AR: {
      name: 'Argentina',
      withArticle: 'Argentina',
      inCountry: 'en Argentina',
      backTo: 'en Argentina',
      rails: 'Peso argentino · transferencia',
    },
    CO: {
      name: 'Colombia',
      withArticle: 'Colombia',
      inCountry: 'en Colombia',
      backTo: 'en Colombia',
      rails: 'Peso colombiano · PSE',
    },
    MX: {
      name: 'México',
      withArticle: 'México',
      inCountry: 'en México',
      backTo: 'en México',
      rails: 'Peso mexicano · SPEI',
    },
  },
  soon: 'Próximamente',
  where: {
    title: '¿Dónde vives?',
    subtitle: 'Así te mostramos la moneda y las formas de depositar y retirar de tu país.',
    notListed: 'Mi país no está en la lista',
    languageButton: 'Idioma de la app: {{language}}',
  },
  language: {
    title: '¿En qué idioma quieres usar la app?',
    subtitle: 'Puedes cambiarlo cuando quieras en Perfil > Preferencias.',
    subtitleProfile: 'La app cambia de idioma al instante.',
    suggested: 'Sugerido para tu país',
  },
  unavailable: {
    title: 'PigFi aún no está disponible en tu país',
    subtitle: 'Por ahora, los depósitos y retiros funcionan en Brasil, Argentina, Colombia y México.',
    back: 'Volver a la lista',
  },
  change: {
    title: 'País donde vives',
    subtitle: 'Define la moneda y las formas de depositar y retirar.',
    situation: {
      approved: 'Aprobado',
      review: 'En revisión',
      incomplete: 'Incompleto',
      action: 'Acción necesaria',
    },
  },
  switch: {
    title: '¿Cambiar de país?',
    message:
      'Tu registro vale para {{country}}. Para depositar y retirar en otro país, necesitas hacer el registro de ese país. Tu saldo y tus cerditos siguen iguales.',
    review:
      'Tu registro {{country}} sigue en revisión y vuelve a valer si regresas. Tu saldo y tus cerditos siguen igual.',
    incomplete:
      'Lo que ya llenaste del registro {{country}} queda guardado en este dispositivo. Tu saldo y tus cerditos siguen igual.',
    operation_deposit: 'Tu depósito {{country}} continúa y lo ves en el Historial.',
    operation_withdraw: 'Tu retiro {{country}} continúa y lo ves en el Historial.',
    confirm: 'Cambiar de país',
    cancel: 'Cancelar',
  },
  back: 'De vuelta {{country}}. Tu registro sigue aprobado.',
  preferences: {
    country: 'País',
    language: 'Idioma',
  },
};
