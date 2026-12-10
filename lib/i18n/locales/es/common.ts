import type { common as pt } from '../pt-BR/common';
import type { Translation } from '../../types';

export const common: Translation<typeof pt> = {
  actions: {
    continue: 'Continuar',
    back: 'Volver',
    close: 'Cerrar',
  },
  pigFallbackName: 'Cerdito del PigFi',
  update: {
    title: 'Actualiza el PigFi',
    text: 'Hay una nueva versión obligatoria. Actualiza para seguir usando la app.',
    now: 'Actualizar ahora',
    banner: 'Nueva versión del PigFi disponible',
    short: 'Actualizar',
    dismiss: 'Cerrar el aviso de actualización',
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
    wallet: 'Ver billetera',
    history: 'Ver en el historial',
    whatHappened: 'Ver qué pasó',
    claim: 'Reclamar',
    gifts: 'Ver regalos',
    sendAgain: 'Enviar de nuevo',
    trail: 'Abrir la Ruta',
    colors: 'Ver colores',
  },
};
