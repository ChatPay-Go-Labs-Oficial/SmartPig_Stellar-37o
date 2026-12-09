import type { common as pt } from '../pt-BR/common';
import type { Translation } from '../../types';

export const common: Translation<typeof pt> = {
  actions: {
    continue: 'Continuar',
    back: 'Volver',
    close: 'Cerrar',
  },
  fields: {
    optional: '(opcional)',
  },
  pushActions: {
    deposit: 'Depositar',
    details: 'Ver detalles',
    reply: 'Responder',
  },
};
