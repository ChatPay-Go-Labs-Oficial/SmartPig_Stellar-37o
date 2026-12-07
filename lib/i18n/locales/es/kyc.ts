import type { kyc as pt } from '../pt-BR/kyc';
import type { Translation } from '../../types';

/**
 * Cadastro em espanhol, para quem mora no Brasil: textos do modo "Brasil ·
 * Español" da coleção "Cadastro · país e idioma" do Figma. Os que o Figma não
 * desenha (marcados "Fora do Figma" no português) seguem o vocabulário dele:
 * "registro", "retiros", "socio de pagos".
 */
export const kyc: Translation<typeof pt> = {
  progress: 'Paso {{step}} de {{total}} · {{stage}}',
  stages: {
    data: { title: 'Tus datos', description: 'Nombre, CPF y dirección' },
    documents: { title: 'Documento y selfie', description: 'RG, CNH o pasaporte' },
    proofs: { title: 'Comprobantes', description: 'Domicilio y origen de los fondos' },
    pix: { title: 'Clave Pix', description: 'Cuenta que recibirá tus retiros' },
  },
  stageStatus: {
    done: 'Completado',
    pending: 'Pendiente',
  },
  privacy:
    'Tus datos se comparten solo con nuestro socio de pagos, para verificar tu identidad.',

  intro: {
    title: 'Registro para usar Pix',
    subtitle: 'Son 3 pasos. Toma unos 5 minutos.',
    action: 'Comenzar',
  },
  resume: {
    title: 'Continúa tu registro Pix',
    subtitle_one: 'Tu progreso quedó guardado. Falta {{count}} paso.',
    subtitle_other: 'Tu progreso quedó guardado. Faltan {{count}} pasos.',
    subtitleReview: 'Tus datos quedaron guardados. Revisa y envía de nuevo.',
    action: 'Continuar donde lo dejé',
  },

  name: {
    title: 'Tu nombre completo',
    subtitle: 'Escríbelo como aparece en tu documento.',
    firstName: 'Nombre',
    lastName: 'Apellido',
    email: 'Correo electrónico',
    emailPlaceholder: 'correo@ejemplo.com',
    emailHint: 'Se usa para comunicaciones sobre tu registro Pix.',
    nameInvalid: 'Usa solo letras.',
    emailInvalid: 'Correo no válido. Revisa la dirección.',
  },

  identity: {
    title: 'CPF y fecha de nacimiento',
    subtitle: 'Se usan para confirmar tu identidad.',
    cpf: 'CPF',
    cpfInvalid: 'CPF no válido. Revisa los números.',
    birthDate: 'Fecha de nacimiento',
    underage: 'Necesitas tener 18 años o más para hacer el registro Pix.',
    cpfPlaceholder: '000.000.000-00',
    birthDatePlaceholder: 'DD/MM/AAAA',
    birthDateInvalid: 'Fecha no válida. Revisa el día, el mes y el año.',
  },

  cep: {
    title: 'Tu dirección',
    subtitle: 'Escribe tu CEP para completar la dirección.',
    label: 'CEP',
    unknown: 'No sé mi CEP',
    action: 'Buscar dirección',
    placeholder: '00000-000',
  },

  address: {
    foundTitle: 'Revisa tu dirección',
    foundSubtitle: 'Escribe el número.',
    edit: 'Editar',
    cityState: '{{city}}, {{state}}',
    manualTitle: 'Tu dirección',
    manualSubtitle: 'Completa la dirección abajo.',
    notFound: 'CEP no encontrado. Revisa los números o completa la dirección manualmente.',
    street: 'Calle',
    streetPlaceholder: 'Nombre de la calle',
    number: 'Número',
    numberPlaceholder: 'N.º',
    complement: 'Complemento',
    complementPlaceholder: 'Depto., piso',
    neighborhood: 'Barrio',
    neighborhoodPlaceholder: 'Barrio',
    state: 'Estado',
    statePlaceholder: 'Estado',
    city: 'Ciudad',
    cityPlaceholder: 'Ciudad',
    unavailable: 'No fue posible buscar el CEP ahora. Completa la dirección manualmente.',
  },

  statePicker: {
    title: 'Tu estado',
    search: 'Buscar estado',
    empty: 'Ningún estado con ese nombre.',
  },

  cityPicker: {
    title: 'Tu ciudad',
    subtitle: 'Ciudades de {{state}}.',
    subtitle_male: 'Ciudades de {{state}}.',
    subtitle_female: 'Ciudades de {{state}}.',
    search: 'Buscar ciudad',
    empty: 'Ninguna ciudad con ese nombre.',
  },

  leave: {
    title: '¿Salir del registro?',
    message: 'Tu progreso se guardará. Podrás continuar donde lo dejaste.',
    stay: 'Continuar registro',
    exit: 'Salir',
  },

  document: {
    title: 'Elige el documento',
    subtitle: 'Selecciona el documento que vas a fotografiar.',
    types: {
      ID_CARD: { title: 'RG o nueva identidad', description: 'Frente y reverso' },
      DRIVERS: { title: 'CNH', description: 'Física o digital (gov.br)' },
      PASSPORT: { title: 'Pasaporte', description: 'Página con la foto' },
      FOREIGN_ID: { title: 'Cédula de extranjería', description: 'Frente y reverso' },
    },
  },

  photoTips: {
    title: 'Indicaciones para la foto',
    subtitle: 'Sigue estas indicaciones para evitar que rechacen el documento.',
    whole: 'Documento completo, con espacio alrededor',
    glare: 'Sin reflejos de luz',
    original: 'Documento original, sin copias ni fotos de pantalla',
    right: 'Correcto',
    wrong: 'Incorrecto',
    action: 'Abrir la cámara',
  },

  camera: {
    frontTitle: 'Coloca el frente del RG en el marco',
    frontTitle_DRIVERS: 'Coloca el frente de la CNH en el marco',
    frontTitle_PASSPORT: 'Coloca la página con la foto en el marco',
    frontSubtitle: 'Deja un margen alrededor del documento',
    backTitle: 'Coloca el reverso del RG en el marco',
    backTitle_DRIVERS: 'Coloca el reverso de la CNH en el marco',
    backSubtitle: 'Mantén el documento completo dentro del marco',
    selfieTitle: 'Coloca tu rostro dentro del marco',
    selfieSubtitle: 'Sin gorra, sombrero ni lentes oscuros',
    documentTip: 'Lugar iluminado, sin reflejos',
    selfieTip: 'Lugar iluminado, rostro de frente',
    pdf: 'Enviar la versión digital (PDF)',
    shutter: 'Tomar la foto',
  },

  review: {
    frontTitle: 'Revisa la foto del frente',
    frontTitle_PASSPORT: 'Revisa la foto del pasaporte',
    backTitle: 'Revisa la foto del reverso',
    selfieTitle: 'Revisa tu selfie',
    subtitle: 'Confirma cada punto antes de continuar.',
    yourPhoto: 'Tu foto',
    example: 'Cómo debe ser',
    isDocument: 'El documento es un RG',
    isDocument_DRIVERS: 'El documento es una CNH',
    isDocument_PASSPORT: 'El documento es un pasaporte',
    isBack: 'Es el reverso del RG',
    isBack_DRIVERS: 'Es el reverso de la CNH',
    corners: 'Las cuatro esquinas se ven',
    legible: 'La información se lee bien',
    selfieFace: 'El rostro está completo y centrado',
    selfieNoHat: 'Sin gorra, sombrero ni lentes oscuros',
    selfieSharp: 'La foto está nítida y bien iluminada',
    switch: '¿No es un RG? Cambiar el documento',
    switch_DRIVERS: '¿No es una CNH? Cambiar el documento',
    switch_PASSPORT: '¿No es un pasaporte? Cambiar el documento',
    confirm: 'Confirmar',
    retake: 'Tomar otra foto',
    sending: 'Enviando la foto',
  },

  switchDocument: {
    title: '¿Qué documento fotografiaste?',
    message: 'La foto se conservará. Selecciona el documento correcto.',
  },

  pdf: {
    title: 'Revisa el archivo',
    subtitle: 'El PDF de la CNH digital ya incluye frente y reverso.',
    subtitle_ID_CARD: 'El PDF del RG digital ya incluye frente y reverso.',
    source: 'De la aplicación gov.br',
    isDocument: 'Es tu CNH',
    isDocument_ID_CARD: 'Es tu RG',
    downloaded: 'Es el archivo descargado de gov.br, no una captura de pantalla',
    choose: 'Elegir otro archivo',
    sending: 'Enviando el archivo',
    tooLargeTitle: 'Archivo muy grande',
    tooLargeMessage: 'El PDF debe tener hasta 3 MB.',
  },

  cameraDenied: {
    title: 'Acceso a la cámara desactivado',
    document:
      'Para fotografiar el documento, activa el acceso a la cámara para PigFi en los Ajustes del celular.',
    selfie:
      'La selfie debe tomarse en el momento, con la cámara. Activa el acceso a la cámara para PigFi en los Ajustes del celular.',
    action: 'Abrir Ajustes',
  },

  uploadError: {
    title: 'No fue posible enviar la foto',
    title_pdf: 'No fue posible enviar el archivo',
    message: 'Revisa tu conexión e inténtalo de nuevo.',
    retry: 'Intentar de nuevo',
  },

  pix: {
    title: 'Clave Pix para retiros',
    subtitle: 'Escribe una clave Pix de una cuenta bancaria a tu nombre.',
    types: {
      cpf: 'CPF',
      email: 'Correo electrónico',
      phone: 'Celular',
      evp: 'Clave aleatoria',
    },
    cpfKey: '{{cpf}} · tu CPF',
    hint: 'La clave debe estar vinculada a una cuenta a tu nombre.',
    emailPlaceholder: 'correo@ejemplo.com',
    phonePlaceholder: '(00) 00000-0000',
    evpPlaceholder: 'Pega la clave aquí',
    emailInvalid: 'Correo no válido. Revisa la dirección.',
    phoneInvalid: 'Celular no válido. Revisa el código de área y el número.',
    evpInvalid: 'Clave aleatoria no válida. Revisa la clave copiada.',
  },

  account: {
    label_MX: 'CLABE',
    label_AR: 'CBU, CVU o alias',
    hint_MX: 'Son 18 dígitos. La encuentras en la app de tu banco.',
    hint_AR: 'CBU y CVU tienen 22 dígitos. El alias tiene de 6 a 20 caracteres.',
    invalid_MX: 'CLABE no válida. Revisa los 18 dígitos.',
    invalid_AR: 'No encontramos ese CBU, CVU o alias.',
    holder: 'Titular: {{name}}',
    holderHint: 'La cuenta debe estar a tu nombre.',
    placeholder_MX: '000 000 00000000000 0',
    placeholder_AR: 'Número o alias',
    bankType: '{{bank}} · {{type}}',
    types: {
      CLABE: 'CLABE',
      CBU: 'CBU',
      CVU: 'CVU',
      ALIAS: 'Alias',
    },
    bank: 'Banco',
    kind: 'Tipo de cuenta',
    kinds: {
      saving: 'Ahorros',
      checking: 'Corriente',
    },
    number: 'Número de cuenta',
    invalid_CO: 'Número de cuenta no válido. Revisa los números.',
    bankPlaceholder: 'Selecciona el banco',
    numberPlaceholder: 'Solo los números',
  },

  bankPicker: {
    title: 'Selecciona tu banco',
    subtitle: 'La cuenta debe estar a tu nombre.',
    search: 'Buscar banco',
    empty: 'Ningún banco con ese nombre.',
  },

  proofs: {
    addressTitle: 'Comprobante de domicilio',
    addressSubtitle: 'A tu nombre, emitido en los últimos 90 días y con la dirección completa.',
    addressTypes: {
      UTILITY_BILL: 'Recibo de luz, agua, gas o internet',
      BANK_STATEMENT: 'Extracto bancario o de tarjeta',
      RENTAL_AGREEMENT: 'Contrato de arriendo vigente',
      GOVERNMENT_CORRESPONDENCE: 'Carta o cobro del gobierno',
    },
    upload: 'Enviar foto o PDF',
    attached: 'Archivo adjunto',
    replace: 'Cambiar archivo',
    fundsTitle: '¿De dónde viene el dinero que vas a usar en PigFi?',
    fundsSubtitle: 'Elige el origen principal.',
    fundsSources: {
      salary: 'Salario',
      business_income: 'Ingresos de negocio propio',
      savings: 'Ahorros',
      pension_retirement: 'Jubilación o pensión',
      sale_of_assets_real_estate: 'Venta de bienes o inmuebles',
      inheritance: 'Herencia',
      gifts: 'Regalo o donación',
      government_benefits: 'Subsidio del gobierno',
    },
    fundsProofTitle: 'Envía un comprobante del origen',
    fundsProofHints: {
      salary: 'Para salario: desprendible de nómina o extracto bancario a tu nombre.',
      business_income:
        'Para ingresos de negocio propio: extracto bancario o declaración de renta a tu nombre.',
      savings: 'Para ahorros: extracto bancario a tu nombre.',
      pension_retirement:
        'Para jubilación o pensión: comprobante de pago o extracto bancario a tu nombre.',
      sale_of_assets_real_estate: 'Para venta de bienes o inmuebles: contrato o escritura de la venta.',
      inheritance: 'Para herencia: documento de la sucesión.',
      gifts: 'Para regalo o donación: documento de la donación o extracto con el valor recibido.',
      government_benefits:
        'Para subsidio del gobierno: comprobante del subsidio o extracto bancario a tu nombre.',
    },
    purposeTitle: '¿Para qué vas a usar PigFi?',
    purposeSubtitle: 'Elige el uso principal.',
    purposes: {
      protect_wealth: 'Guardar y proteger mi dinero',
      personal_or_living_expenses: 'Gastos personales',
      payments_to_friends_or_family_abroad: 'Enviar dinero a familia o amigos',
      receive_salary: 'Recibir mi salario',
      receive_payment_for_freelancing: 'Recibir pagos por trabajos independientes',
      purchase_good_and_services: 'Comprar productos y servicios',
      other: 'Otro',
    },
    purposeNote: '¿Cuál es el uso?',
    purposeNotePlaceholder: 'Cuéntalo en pocas palabras',
    sending: 'Enviando el archivo',
    tooLargeTitle: 'Archivo muy grande',
    tooLargeMessage: 'El archivo debe tener hasta 3 MB.',
    unsupportedTitle: 'Archivo no aceptado',
    unsupportedMessage: 'Envía una foto o un PDF.',
  },

  submit: {
    progress: 'Revisar y enviar',
    title: 'Revisa tus datos',
    subtitle: 'Revisa la información antes de enviar.',
    edit: 'Editar',
    editLabel: 'Editar: {{section}}',
    incomplete: 'Paso incompleto. Toca Editar para completarlo.',
    identity: 'CPF {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'RG · frente, reverso y selfie',
    documents_DRIVERS: 'CNH · frente, reverso y selfie',
    documents_PASSPORT: 'Pasaporte · página con la foto y selfie',
    documentsPdf_ID_CARD: 'RG digital (PDF) y selfie',
    documentsPdf_DRIVERS: 'CNH digital (PDF) y selfie',
    documents_FOREIGN_ID: 'Cédula de extranjería · frente, reverso y selfie',
    proofs: 'Comprobante de domicilio y origen de los fondos',
    bankAccount: '{{bank}} · {{kind}} · {{last}}',
    pixKey: '{{type}} · {{key}}',
    terms: {
      title: 'Acepta los términos',
      subtitle: 'Abre la página del socio de pagos',
      action: 'Leer y aceptar',
      acceptedTitle: 'Términos aceptados',
      acceptedSubtitle: 'De nuestro socio de pagos',
      view: 'Ver',
    },
    action: 'Enviar registro',
    retry: 'Intentar de nuevo',
    sending: 'Enviando registro',
    error: {
      title: 'No fue posible enviar',
      network: 'Tus datos se conservaron. Revisa tu conexión e inténtalo de nuevo.',
      server: 'Tus datos se conservaron. Inténtalo de nuevo en unos minutos.',
      address:
        'No encontramos el CEP de tu dirección. Revisa la calle y el barrio o escribe el CEP en Tus datos.',
      biometricTitle: 'Envío no completado',
      biometric: 'Tus datos se conservaron. Confirma con la biometría para terminar el envío.',
    },
    biometric: {
      title: 'Confirma para habilitar Pix',
      subtitle: 'Activación de tu cuenta PigFi',
      description: 'Autoriza la activación para recibir por Pix en tu cuenta.',
    },
  },

  terms: {
    loading: 'Preparando los términos...',
    error: 'No fue posible abrir los términos.',
    retry: 'Intentar de nuevo',
  },

  sent: {
    title: 'Registro enviado',
    subtitle: 'La revisión suele tardar unos minutos. Te avisaremos cuando termine.',
    sentTitle: 'Enviado',
    sentAt: 'Hoy, {{time}}',
    reviewTitle: 'En revisión',
    reviewStatus: 'En curso',
    resultTitle: 'Resultado',
    resultStatus: 'Te avisaremos',
    notifications: 'Activa las notificaciones para recibir el resultado',
    enableNotifications: 'Activar notificaciones',
    notNow: 'Ahora no',
    done: 'Volver a la app',
  },
};
