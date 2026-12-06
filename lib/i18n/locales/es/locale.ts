import type { locale as pt } from '../pt-BR/locale';
import type { Translation } from '../../types';

/**
 * País e idioma em espanhol. 48a, 48b e os nomes dos países vêm do Figma
 * (48f e 48g); o resto segue o vocabulário do modo Español do cadastro
 * ("registro", "retirar", "cerditos").
 */
export const locale: Translation<typeof pt> = {
  countries: {
    BR: { name: 'Brasil', withArticle: 'Brasil', rails: 'Real · Pix' },
    AR: { name: 'Argentina', withArticle: 'Argentina', rails: 'Peso argentino · transferencia' },
    CO: { name: 'Colombia', withArticle: 'Colombia', rails: 'Peso colombiano · PSE' },
    MX: { name: 'México', withArticle: 'México', rails: 'Peso mexicano · SPEI' },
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
  },
  switch: {
    title: '¿Cambiar de país?',
    message:
      'Tu registro vale para {{country}}. Para depositar y retirar en otro país, necesitas hacer el registro de ese país. Tu saldo y tus cerditos siguen iguales.',
    confirm: 'Cambiar de país',
    cancel: 'Cancelar',
  },
  preferences: {
    country: 'País',
    language: 'Idioma',
  },
};
