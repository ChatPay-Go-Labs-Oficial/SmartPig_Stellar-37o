import type { Translation } from '../../types';
import type { kycMX as base } from '../pt-BR/kyc-mx';

/** El registro en México, en español: lo que cambia respecto al de Brasil. */
export const kycMX: Translation<typeof base> = {
  stages: {
    data: { description: 'Nombre, CURP y dirección' },
    documents: { description: 'INE, licencia de conducir o pasaporte' },
    pix: { title: 'Cuenta para retiros' },
  },
  intro: {
    title: 'Registro para depositar y retirar',
  },
  resume: {
    title: 'Continúa tu registro',
  },
  name: {
    subtitle: 'Escríbelos todos, como aparecen en tu CURP.',
    firstName: 'Nombre(s)',
    lastName: 'Primer apellido',
  },
  identity: {
    title: 'CURP y fecha de nacimiento',
    cpf: 'CURP',
    cpfInvalid: 'CURP no válida. Revisa los caracteres.',
    underage: 'Necesitas tener 18 años o más para hacer el registro.',
    cpfPlaceholder: '18 letras y números',
  },
  cep: {
    label: 'Código postal',
    placeholder: '00000',
  },
  address: {
    neighborhood: 'Colonia',
    neighborhoodPlaceholder: 'Colonia',
  },
  document: {
    types: {
      ID_CARD: { title: 'INE', description: 'Frente y reverso' },
      DRIVERS: { title: 'Licencia de conducir', description: 'Frente y reverso' },
    },
  },
  camera: {
    frontTitle: 'Coloca el frente de la INE en el marco',
    frontTitle_DRIVERS: 'Coloca el frente de la licencia de conducir en el marco',
    frontTitle_PASSPORT: 'Coloca la página con la foto en el marco',
    backTitle: 'Coloca el reverso de la INE en el marco',
    backTitle_DRIVERS: 'Coloca el reverso de la licencia de conducir en el marco',
  },
  review: {
    isDocument: 'El documento es una INE',
    isDocument_DRIVERS: 'El documento es una licencia de conducir',
    isDocument_PASSPORT: 'El documento es un pasaporte',
    isBack: 'Es el reverso de la INE',
    isBack_DRIVERS: 'Es el reverso de la licencia de conducir',
    switch: '¿No es una INE? Cambiar el documento',
    switch_DRIVERS: '¿No es una licencia de conducir? Cambiar el documento',
    switch_PASSPORT: '¿No es un pasaporte? Cambiar el documento',
  },
  pix: {
    title: 'Cuenta para retiros',
    subtitle: 'Escribe la CLABE de una cuenta bancaria a tu nombre.',
  },
  submit: {
    resend: {
      taxId: 'Solo se cambió la CURP. El resto de la información se conservó.',
    },
    identity: 'CURP {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'INE · frente, reverso y selfie',
    documents_DRIVERS: 'Licencia de conducir · frente, reverso y selfie',
    biometric: {
      title: 'Confirma para habilitar depósitos y retiros',
      description: 'Autoriza la activación de los depósitos y retiros en tu cuenta.',
    },
  },
  // Sua verificação: o que muda no país (variáveis do Figma, modo do país).
  resend: {
    taxId: 'Reenvío · CURP',
  },
  status: {
    docOf: 'de la INE',
    docOf_DRIVERS: 'de la licencia de conducir',
    docOf_PASSPORT: 'del pasaporte',
    final: {
      duplicate: 'Ya existe un registro con esta CURP.',
    },
    reasons: {
      taxId: {
        short: 'CURP no validada',
        title: 'No pudimos validar la CURP indicada.',
      },
    },
    approved: {
      subtitle: 'Los depósitos y retiros están habilitados.',
    },
    rejected: {
      titleTaxId: 'Revisa tu CURP',
      taxIdSent: 'CURP enviada',
      actionTaxId: 'Corregir la CURP',
      itemTaxId: 'CURP',
      tipName: 'Nombre y CURP iguales a los del documento',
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
        'Revisa la CURP para completar la revisión. El resto de la información se conservó.',
      depositMethod: 'SPEI',
      withdrawMethod: 'SPEI',
      depositDescription: 'Depósito en pesos mexicanos por SPEI',
      withdrawDescription: 'Retiro en pesos mexicanos por SPEI',
      depositReview:
        'El depósito por SPEI estará disponible después de la aprobación. La revisión suele tardar unos minutos.',
      withdrawReview:
        'El retiro por SPEI estará disponible después de la aprobación. La revisión suele tardar unos minutos.',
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
