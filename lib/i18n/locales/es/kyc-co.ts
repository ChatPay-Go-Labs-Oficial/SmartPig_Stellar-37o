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
};
