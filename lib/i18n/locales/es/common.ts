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
  dates: {
    none: 'Sin fecha',
  },
  biometrics: {
    cancel: 'Cancelar',
    noDeviceLock: 'Activa el bloqueo de pantalla del dispositivo para continuar.',
    failed: 'No fue posible confirmar tu identidad. Intenta de nuevo.',
    unavailable: 'Biometría no disponible en este momento. Intenta de nuevo.',
  },
  pushActions: {
    deposit: 'Depositar',
    details: 'Ver detalles',
    reply: 'Responder',
  },
};
