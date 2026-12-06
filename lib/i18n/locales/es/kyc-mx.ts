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
    identity: 'CURP {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'INE · frente, reverso y selfie',
    documents_DRIVERS: 'Licencia de conducir · frente, reverso y selfie',
    biometric: {
      title: 'Confirma para habilitar depósitos y retiros',
      description: 'Autoriza la activación de los depósitos y retiros en tu cuenta.',
    },
  },
};
