import type { Translation } from '../../types';
import type { kycCO as base } from '../pt-BR/kyc-co';

/** El registro en Colombia, en español: lo que cambia respecto al de Brasil. */
export const kycCO: Translation<typeof base> = {
  stages: {
    data: { description: 'Nombre, número de cédula y dirección' },
    documents: { description: 'Cédula o pasaporte' },
    pix: { title: 'Cuenta para retiros' },
  },
  intro: {
    title: 'Registro para depositar y retirar',
    subtitle: 'Son 4 pasos. Toma unos 10 minutos.',
  },
  resume: {
    title: 'Continúa tu registro',
  },
  identity: {
    title: 'Número de cédula y fecha de nacimiento',
    cpf: 'Número de cédula',
    cpfInvalid: 'Número de cédula no válido. Revisa los números.',
    underage: 'Necesitas tener 18 años o más para hacer el registro.',
    cpfPlaceholder: 'Solo los números',
  },
  cep: {
    label: 'Código postal',
    placeholder: '110231',
  },
  address: {
    state: 'Departamento',
    statePlaceholder: 'Departamento',
  },
  statePicker: {
    title: 'Tu departamento',
    search: 'Buscar departamento',
    empty: 'Ningún departamento con ese nombre.',
  },
  document: {
    types: {
      ID_CARD: { title: 'Cédula de ciudadanía', description: 'Frente y reverso' },
      FOREIGN_ID: { title: 'Cédula de extranjería', description: 'Frente y reverso' },
    },
  },
  camera: {
    frontTitle: 'Coloca el frente de la cédula en el marco',
    frontTitle_PASSPORT: 'Coloca la página con la foto en el marco',
    backTitle: 'Coloca el reverso de la cédula en el marco',
  },
  review: {
    isDocument: 'El documento es una cédula',
    isDocument_PASSPORT: 'El documento es un pasaporte',
    isBack: 'Es el reverso de la cédula',
    switch: '¿No es una cédula? Cambiar el documento',
    switch_PASSPORT: '¿No es un pasaporte? Cambiar el documento',
  },
  pix: {
    title: 'Cuenta para retiros',
    subtitle: 'Indica una cuenta bancaria a tu nombre.',
  },
  submit: {
    resend: {
      taxId: 'Solo se cambió el número de cédula. El resto de la información se conservó.',
    },
    identity: 'Número de cédula {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'Cédula · frente, reverso y selfie',
    documents_FOREIGN_ID: 'Cédula · frente, reverso y selfie',
    biometric: {
      title: 'Confirma para habilitar depósitos y retiros',
      description: 'Autoriza la activación de los depósitos y retiros en tu cuenta.',
    },
  },
  sent: {
    subtitle: 'La revisión puede tardar hasta 1 día hábil. Te avisaremos cuando termine.',
  },
  // Sua verificação: o que muda no país (variáveis do Figma, modo do país).
  resend: {
    taxId: 'Reenvío · número de cédula',
  },
  status: {
    docOf: 'de la cédula',
    docOf_FOREIGN_ID: 'de la cédula de extranjería',
    docOf_PASSPORT: 'del pasaporte',
    final: {
      duplicate: 'Ya existe un registro con este número de cédula.',
    },
    reasons: {
      taxId: {
        short: 'Número de cédula no validado',
        title: 'No pudimos validar el número de cédula indicado.',
      },
    },
    review: {
      subtitle: 'La revisión puede tardar hasta 1 día hábil. Te avisaremos cuando termine.',
    },
    approved: {
      subtitle: 'Los depósitos y retiros están habilitados.',
    },
    rejected: {
      titleTaxId: 'Revisa tu número de cédula',
      taxIdSent: 'Número de cédula enviado',
      actionTaxId: 'Corregir el número de cédula',
      itemTaxId: 'Número de cédula',
      tipName: 'Nombre y número de cédula iguales a los del documento',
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
        subtitle: 'La revisión puede tardar hasta 1 día hábil.',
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
        'Revisa el número de cédula para completar la revisión. El resto de la información se conservó.',
      depositMethod: 'PSE',
      withdrawMethod: 'Transferencia bancaria',
      depositDescription: 'Depósito en pesos colombianos por PSE',
      withdrawDescription: 'Retiro en pesos colombianos por transferencia bancaria',
      depositReview:
        'El depósito por PSE estará disponible después de la aprobación. La revisión puede tardar hasta 1 día hábil.',
      withdrawReview:
        'El retiro por transferencia bancaria estará disponible después de la aprobación. La revisión puede tardar hasta 1 día hábil.',
      depositNone:
        'Para depositar, necesitas un registro con documento y selfie. Toma unos 10 minutos.',
      withdrawNone:
        'Para retirar, necesitas un registro con documento y selfie. Toma unos 10 minutos.',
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
