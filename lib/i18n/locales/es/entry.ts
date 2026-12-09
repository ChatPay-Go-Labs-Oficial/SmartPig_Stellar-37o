import type { entry as pt } from '../pt-BR/entry';
import type { Translation } from '../../types';

/** Entrada en el app: login y las pantallas de bloqueo de la apertura. */
export const entry: Translation<typeof pt> = {
  slogan: {
    start: 'Pequeños hábitos,\nun ',
    highlight: 'universo',
    end: ' de posibilidades',
  },
  tagline: 'Guarda en dólares, míralo crecer.',
  continueWith: 'Continuar con {{provider}}',
  passkey: 'Conectar con Passkey',
  connecting: 'Conectando...',
  entering: 'Entrando...',
  legal: {
    start: 'Al continuar, aceptas los ',
    terms: 'Términos de uso',
    middle: ' y la ',
    privacy: 'Política de privacidad',
    end: '.',
  },
  errors: {
    notConfigured: 'Login no disponible: falta la configuración de Privy en este build.',
    failedWith: 'Login no disponible: {{detail}}',
    failedDefault: 'no fue posible iniciar Privy.',
    unavailable: 'Login no disponible en este momento.',
    preparing: 'Preparando el login. Intenta de nuevo en unos instantes.',
    restoreFailed: 'Tu cuenta de {{provider}} se conectó, pero no fue posible restaurar la sesión.',
    notRestoredYet: '{{provider}} conectado, pero la sesión aún no se restauró. Intenta de nuevo.',
    schemeNotAllowed: '{{provider}} no disponible: configura el scheme del app en Privy.',
    oauthFailed: 'Error al autenticar con {{provider}}. Intenta de nuevo.',
    apiFailed: 'Login con {{provider}} realizado, pero no fue posible conectar con la API.',
    passkeyUnavailable: 'Login con passkey no disponible en esta versión.',
    passkeyFailed: 'Error al autenticar con passkey. Revisa la passkey e intenta de nuevo.',
    passkeyApiFailed: 'Passkey autenticada, pero no fue posible conectar con la API.',
  },
  activationPending: 'Activación pendiente',
  gate: {
    prompt: {
      message: 'Confirma que eres tú',
      subtitle: 'Accede a tu cuenta PigFi',
      description: 'Usa la biometría o el PIN de este dispositivo.',
    },
    recovery: {
      title: 'La sesión no cargó',
      failed: 'No fue posible iniciar la sesión.',
      slow: 'La sesión tardó en responder.',
      alert: 'Tus datos financieros siguen bloqueados. Intenta de nuevo o cierra sesión.',
      retry: 'Intentar de nuevo',
    },
    lock: {
      title: 'Confirma que eres tú',
      text: 'Usa la biometría del dispositivo para acceder a tu cuenta PigFi.',
      unlock: 'Desbloquear',
      checking: 'Verificando...',
    },
    signOut: 'Cerrar sesión',
    signingOut: 'Cerrando sesión...',
  },
};
