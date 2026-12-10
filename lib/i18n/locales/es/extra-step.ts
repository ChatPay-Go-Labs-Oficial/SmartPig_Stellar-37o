import type { Translation } from '../../types';
import type { extraStep as base } from '../pt-BR/extra-step';

/** Paso extra de la segunda forma de México, en español (textos del Figma, grupo `mexico/`). */
export const extraStep: Translation<typeof base> = {
  progress: {
    tax: 'Paso 1 de 3 · Datos fiscales',
    proof: 'Paso 2 de 3 · Comprobante',
    selfie: 'Paso 3 de 3 · Selfie',
  },

  intro: {
    title: 'Un paso más para usar esta forma',
    subtitle: 'Son 3 pasos. Toma unos 5 minutos.',
    tax: { title: 'Datos fiscales', detail: 'RFC y ocupación' },
    proof: { title: 'Comprobante de domicilio', detail: 'Recibo de luz, estado de cuenta u otro' },
    selfie: { title: 'Selfie', detail: 'En la pantalla del socio, con sus términos' },
    note: 'Los documentos de tu registro ya van incluidos. No necesitas enviarlos de nuevo.',
    action: 'Comenzar',
  },

  rfc: {
    title: 'Tu RFC',
    subtitle: 'Tu registro fiscal del SAT. Debe coincidir con tu nombre.',
    label: 'RFC',
    hint: 'Los primeros 10 vienen de tu CURP. Completa con los últimos 3, la homoclave.',
    hintEmpty: 'Son 13 caracteres: 4 letras, 6 números y la homoclave.',
    invalid: 'Revisa el RFC: son 4 letras, 6 números y la homoclave.',
    fix: 'Corregir el RFC',
  },

  fixData: {
    title: 'Corrige tus datos',
    subtitle: 'Como aparecen en tu CURP y en el SAT.',
    action: 'Enviar de nuevo',
  },

  occupation: {
    title: 'Tu ocupación',
    search: 'Buscar ocupación',
    empty: 'No se encontró ninguna ocupación.',
    failed: 'No se pudo cargar la lista. Intenta de nuevo en un momento.',
    retry: 'Intentar de nuevo',
  },

  proof: {
    title: 'Comprobante de domicilio',
    subtitle: 'A tu nombre, emitido en los últimos 90 días y con la dirección completa.',
    types: {
      UTILITY_BILL: 'Recibo de luz, agua, gas o internet',
      BANK_STATEMENT: 'Estado de cuenta bancario o de tarjeta',
      TAX_BILL: 'Boleta de impuesto, como el predial',
      EMPLOYMENT_CERTIFICATE: 'Constancia laboral',
      PROPERTY_DEED: 'Escritura del inmueble',
      INVOICE: 'Factura a tu nombre',
    },
    sending: 'Enviando tus datos',
    failed: 'No se pudieron enviar tus datos. Intenta de nuevo en un momento.',
  },

  selfie: {
    title: 'Ahora, la selfie',
    subtitle: 'Se hace en una pantalla de nuestro socio. Ahí también aceptas sus términos.',
    light: 'Lugar bien iluminado',
    face: 'Rostro completo en pantalla',
    accessories: 'Sin lentes oscuros, gorra ni cubrebocas',
    note: 'La selfie va directo al socio. PigFi no recibe la imagen.',
    action: 'Abrir la pantalla del socio',
    window: {
      title: 'Selfie y términos',
      footer: 'Al terminar, cierra esta ventana para volver a PigFi.',
    },
    denied: {
      title: 'Acceso a la cámara desactivado',
      message:
        'La selfie debe tomarse en el momento, con la cámara. Activa el acceso a la cámara para PigFi en los Ajustes del celular.',
      action: 'Abrir Ajustes',
    },
    failed: {
      title: 'No se pudo abrir la pantalla del socio',
      message: 'No se perdió nada. Intenta de nuevo en un momento.',
      action: 'Intentar de nuevo',
    },
  },

  status: {
    title: 'Paso extra',
    review: {
      title: 'Paso extra en revisión',
      subtitle:
        'Te avisamos cuando esté listo. Mientras tanto, la forma que ya usas sigue funcionando.',
      action: 'Seguir con la forma actual',
    },
    timeline: {
      sent: 'Enviado',
      review: 'En revisión',
      inProgress: 'En curso',
      done: 'Completado',
      result: 'Resultado',
      notified: 'Te avisaremos',
      rejected: 'No aprobado',
    },
    items: {
      tax: 'Datos fiscales',
      proof: 'Comprobante de domicilio',
      selfie: 'Selfie',
      sent: 'Enviado',
    },
    approved: 'Paso extra aprobado. Estos son los valores de la nueva forma.',
    reasonTitle: 'Motivo del rechazo',
    support: 'Habla con soporte',
    kept: 'El resto de la información del registro se conservó.',
    fix: {
      taxId: {
        title: 'Revisa tu nombre y tu RFC',
        nameSent: 'Nombre enviado',
        sent: 'RFC enviado',
        reason: 'Tu nombre o tu RFC no coinciden con el SAT.',
        hint: 'Revisa que tu nombre esté completo, con los dos apellidos, y los 3 últimos caracteres del RFC.',
        action: 'Corregir los datos',
      },
      occupation: {
        title: 'Verifica tu ocupación',
        reason: 'El socio pidió confirmar tu ocupación.',
        hint: 'Elige la que más se parezca a lo que haces.',
        action: 'Elegir la ocupación',
      },
      addressProof: {
        title: 'Envía otro comprobante',
        reason: 'El comprobante de domicilio no fue aceptado.',
        hint: 'Debe estar a tu nombre, emitido en los últimos 90 días y mostrar la dirección completa.',
        action: 'Enviar otro comprobante',
      },
      selfie: {
        title: 'Toma la selfie de nuevo',
        reason: 'La selfie no fue aceptada.',
        hint: 'En un lugar bien iluminado, con el rostro completo en pantalla.',
        action: 'Tomar la selfie de nuevo',
      },
      document: {
        title: 'Verifica tu documento',
        reason: 'El socio no aceptó la foto del documento.',
        hint: 'Habla con soporte para enviar el documento de nuevo.',
      },
      redo: {
        title: 'Rehaz el paso extra',
        reason: 'El socio pidió los datos de nuevo.',
        hint: 'Revisa cada paso antes de enviar.',
        action: 'Rehacer el paso extra',
      },
    },
    final: {
      title: 'Segunda forma no habilitada',
      subtitle: 'El socio no aprobó el paso extra.',
      nextTitle: 'Próximos pasos',
      next: 'La otra forma sale de la comparación. Depósitos y retiros siguen por la forma que ya usas.',
      action: 'Entendido',
    },
    failed: 'No se pudo ver la situación del paso extra. Intenta de nuevo en un momento.',
    retry: 'Intentar de nuevo',
  },

  leave: {
    title: '¿Salir del paso extra?',
    message: 'Tu progreso se guardará. Podrás continuar donde lo dejaste.',
    stay: 'Continuar',
    exit: 'Salir',
  },
};
