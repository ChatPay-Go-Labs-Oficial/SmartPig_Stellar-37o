import type { Translation } from '../../types';
import type { kycAR as base } from '../pt-BR/kyc-ar';

/** El registro en Argentina, en español: lo que cambia respecto al de Brasil. */
export const kycAR: Translation<typeof base> = {
  stages: {
    data: { description: 'Nombre, CUIL y dirección' },
    documents: { description: 'DNI, licencia de conducir o pasaporte' },
    pix: { title: 'Cuenta para retiros' },
  },
  intro: {
    title: 'Registro para depositar y retirar',
  },
  resume: {
    title: 'Continúa tu registro',
  },
  identity: {
    title: 'CUIL y fecha de nacimiento',
    cpf: 'CUIL',
    cpfInvalid: 'CUIL no válido. Revisa los números.',
    underage: 'Necesitas tener 18 años o más para hacer el registro.',
    cpfPlaceholder: '00-00000000-0',
  },
  cep: {
    label: 'Código postal',
    placeholder: 'C1043AAZ',
  },
  address: {
    state: 'Provincia',
    statePlaceholder: 'Provincia',
  },
  statePicker: {
    title: 'Tu provincia',
    search: 'Buscar provincia',
    empty: 'Ninguna provincia con ese nombre.',
  },
  document: {
    types: {
      ID_CARD: { title: 'DNI', description: 'Frente y reverso' },
      DRIVERS: { title: 'Licencia de conducir', description: 'Frente y reverso' },
    },
  },
  camera: {
    frontTitle: 'Coloca el frente del DNI en el marco',
    frontTitle_DRIVERS: 'Coloca el frente de la licencia de conducir en el marco',
    frontTitle_PASSPORT: 'Coloca la página con la foto en el marco',
    backTitle: 'Coloca el reverso del DNI en el marco',
    backTitle_DRIVERS: 'Coloca el reverso de la licencia de conducir en el marco',
  },
  review: {
    isDocument: 'El documento es un DNI',
    isDocument_DRIVERS: 'El documento es una licencia de conducir',
    isDocument_PASSPORT: 'El documento es un pasaporte',
    isBack: 'Es el reverso del DNI',
    isBack_DRIVERS: 'Es el reverso de la licencia de conducir',
    switch: '¿No es un DNI? Cambiar el documento',
    switch_DRIVERS: '¿No es una licencia de conducir? Cambiar el documento',
    switch_PASSPORT: '¿No es un pasaporte? Cambiar el documento',
  },
  pix: {
    title: 'Cuenta para retiros',
    subtitle: 'Escribe el CBU, CVU o alias de una cuenta a tu nombre.',
  },
  submit: {
    resend: {
      taxId: 'Solo se cambió el CUIL. El resto de la información se conservó.',
    },
    identity: 'CUIL {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'DNI · frente, reverso y selfie',
    documents_DRIVERS: 'Licencia de conducir · frente, reverso y selfie',
    biometric: {
      title: 'Confirma para habilitar depósitos y retiros',
      description: 'Autoriza la activación de los depósitos y retiros en tu cuenta.',
    },
  },
  // Sua verificação: o que muda no país (variáveis do Figma, modo do país).
  resend: {
    taxId: 'Reenvío · CUIL',
  },
  status: {
    docOf: 'del DNI',
    docOf_DRIVERS: 'de la licencia de conducir',
    docOf_PASSPORT: 'del pasaporte',
    final: {
      duplicate: 'Ya existe un registro con este CUIL.',
    },
    reasons: {
      taxId: {
        short: 'CUIL no validado',
        title: 'No pudimos validar el CUIL indicado.',
      },
    },
    approved: {
      subtitle: 'Los depósitos y retiros están habilitados.',
    },
    rejected: {
      titleTaxId: 'Revisa tu CUIL',
      taxIdSent: 'CUIL enviado',
      actionTaxId: 'Corregir el CUIL',
      itemTaxId: 'CUIL',
      tipName: 'Nombre y CUIL iguales a los del documento',
    },
    info: {
      deadlinePaused:
        'Plazo para responder: {{date}}. Hasta el envío, los depósitos y retiros quedan suspendidos.',
    },
    parts: {
      payout: 'Cuenta para retiros',
    },
    card: {
      final: { title: 'Depósitos y retiros no disponibles' },
      review: {
        title: 'Tu registro está en revisión',
      },
      approved: { title: 'Registro aprobado' },
      incomplete: { title: 'Completa tu registro' },
      rejected: { title: 'Acción necesaria en el registro' },
      info: {
        subtitleActive: 'Plazo: {{date}}. Los depósitos y retiros siguen disponibles.',
      },
    },
    home: {
      final: { title: 'Depósitos y retiros no disponibles' },
      review: { title: 'Registro en revisión' },
      approved: { title: 'Registro aprobado' },
      incomplete: { title: 'Registro incompleto' },
      rejected: { title: 'Acción necesaria en el registro' },
    },
    ramp: {
      finalTitle: 'Depósitos y retiros no disponibles',
      fixTaxId:
        'Revisa el CUIL para completar la revisión. El resto de la información se conservó.',
      depositMethod: 'Transferencia',
      withdrawMethod: 'Transferencia',
      depositDescription: 'Depósito en pesos argentinos por transferencia',
      withdrawDescription: 'Retiro en pesos argentinos por transferencia',
      depositReview:
        'El depósito por transferencia estará disponible después de la aprobación. La revisión suele tardar unos minutos.',
      withdrawReview:
        'El retiro por transferencia estará disponible después de la aprobación. La revisión suele tardar unos minutos.',
      depositNone:
        'Para depositar, necesitas un registro con documento y selfie. Toma unos 5 minutos.',
      withdrawNone:
        'Para retirar, necesitas un registro con documento y selfie. Toma unos 5 minutos.',
      incomplete_one:
        'Falta {{count}} paso para depositar y retirar. Tu progreso está guardado.',
      incomplete_other:
        'Faltan {{count}} pasos para depositar y retirar. Tu progreso está guardado.',
      infoPaused:
        'El socio de pagos solicitó información para completar el registro. Los depósitos y retiros vuelven a funcionar después de la revisión.',
      infoActive:
        'Envía la información antes del {{date}} para mantener los depósitos y retiros disponibles.',
    },
  },
};
