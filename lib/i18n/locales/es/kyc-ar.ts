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
    identity: 'CUIL {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'DNI · frente, reverso y selfie',
    documents_DRIVERS: 'Licencia de conducir · frente, reverso y selfie',
    biometric: {
      title: 'Confirma para habilitar depósitos y retiros',
      description: 'Autoriza la activación de los depósitos y retiros en tu cuenta.',
    },
  },
};
