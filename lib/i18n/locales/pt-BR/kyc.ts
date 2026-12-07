/**
 * Cadastro Pix (Figma "Carteira · Cadastro Pix (novo)", telas 40a a 40p, 41a
 * a 41p e 42a a 42h).
 *
 * Os textos são os do Figma. Os que ele não desenha estão marcados com
 * "Fora do Figma". Na etapa 2, o Figma desenha o RG: a variação de cada
 * documento vai no contexto do i18next (`_DRIVERS`, `_PASSPORT`, `_ID_CARD`).
 */
export const kyc = {
  /** Indicador do cabeçalho: "Etapa 1 de 3 · Seus dados". */
  progress: 'Etapa {{step}} de {{total}} · {{stage}}',
  stages: {
    data: { title: 'Seus dados', description: 'Nome, CPF e endereço' },
    documents: { title: 'Documento e selfie', description: 'RG, CNH ou passaporte' },
    // Só na Colômbia (40a e 40f), entre o documento e a conta.
    proofs: { title: 'Comprovantes', description: 'Endereço e origem dos recursos' },
    pix: { title: 'Chave Pix', description: 'Conta que receberá os seus saques' },
  },
  stageStatus: {
    done: 'Concluída',
    pending: 'Pendente',
  },
  privacy:
    'Seus dados são compartilhados apenas com o nosso parceiro de pagamentos, para verificação de identidade.',

  // 40a: abertura.
  intro: {
    title: 'Cadastro para usar o Pix',
    subtitle: 'São 3 etapas. Leva cerca de 5 minutos.',
    action: 'Começar',
  },
  // 40f: abertura com o cadastro pela metade. O singular é a forma do plural
  // do Figma ("Faltam 2 etapas") para quando falta uma.
  resume: {
    title: 'Continue seu cadastro Pix',
    subtitle_one: 'Seu progresso ficou salvo. Falta {{count}} etapa.',
    subtitle_other: 'Seu progresso ficou salvo. Faltam {{count}} etapas.',
    // Fora do Figma: as três etapas feitas, de volta depois de uma recusa
    // ("Enviar novamente").
    subtitleReview: 'Seus dados ficaram salvos. Revise e envie de novo.',
    action: 'Continuar de onde parei',
  },

  // 40b e 40g.
  name: {
    title: 'Seu nome completo',
    subtitle: 'Informe como consta no seu documento.',
    firstName: 'Nome',
    lastName: 'Sobrenome',
    email: 'E-mail',
    emailPlaceholder: 'email@exemplo.com',
    emailHint: 'Usado para comunicações sobre o seu cadastro.',
    // Fora do Figma.
    nameInvalid: 'Use apenas letras.',
    emailInvalid: 'E-mail inválido. Verifique o endereço.',
  },

  // 40c, 40h e 40l.
  identity: {
    title: 'CPF e data de nascimento',
    subtitle: 'Usados para confirmar sua identidade.',
    cpf: 'CPF',
    cpfInvalid: 'CPF inválido. Verifique os números.',
    birthDate: 'Data de nascimento',
    underage: 'É necessário ter 18 anos ou mais para fazer o cadastro Pix.',
    // Fora do Figma: formatos de exemplo e a data que não existe.
    cpfPlaceholder: '000.000.000-00',
    birthDatePlaceholder: 'DD/MM/AAAA',
    birthDateInvalid: 'Data inválida. Verifique o dia, o mês e o ano.',
  },

  // 40d e 40i.
  cep: {
    title: 'Seu endereço',
    subtitle: 'Informe o CEP para preencher o endereço.',
    label: 'CEP',
    unknown: 'Não sei meu CEP',
    action: 'Buscar endereço',
    // Fora do Figma: formato de exemplo.
    placeholder: '00000-000',
  },

  // 40e (preenchido pelo CEP), 40j (à mão), 40o (à mão, preenchido) e 40p (à
  // mão, sem CEP).
  address: {
    foundTitle: 'Confira seu endereço',
    foundSubtitle: 'Informe o número.',
    edit: 'Editar',
    cityState: '{{city}}, {{state}}',
    manualTitle: 'Seu endereço',
    manualSubtitle: 'Preencha o endereço abaixo.',
    notFound: 'CEP não encontrado. Verifique os números ou preencha o endereço manualmente.',
    street: 'Rua',
    streetPlaceholder: 'Nome da rua',
    number: 'Número',
    numberPlaceholder: 'Nº',
    complement: 'Complemento',
    complementPlaceholder: 'Apto, bloco',
    neighborhood: 'Bairro',
    neighborhoodPlaceholder: 'Bairro',
    state: 'Estado',
    statePlaceholder: 'Estado',
    city: 'Cidade',
    cityPlaceholder: 'Cidade',
    // Fora do Figma: a consulta do CEP falhou (sem internet, serviço fora).
    unavailable: 'Não foi possível buscar o CEP agora. Preencha o endereço manualmente.',
  },

  // 40m: escolher o estado.
  statePicker: {
    title: 'Seu estado',
    search: 'Buscar estado',
    // Fora do Figma: a busca sem resultado.
    empty: 'Nenhum estado com esse nome.',
  },

  // 40n: escolher a cidade, na lista do estado escolhido.
  cityPicker: {
    title: 'Sua cidade',
    // Com o artigo do estado (br-places.ts): "de Minas Gerais", "do Acre",
    // "da Bahia".
    subtitle: 'Cidades de {{state}}.',
    subtitle_male: 'Cidades do {{state}}.',
    subtitle_female: 'Cidades da {{state}}.',
    // Fora do Figma: a busca vazia (o 40n mostra uma busca já digitada) e a
    // busca sem resultado.
    search: 'Buscar cidade',
    empty: 'Nenhuma cidade com esse nome.',
  },

  // 40k.
  leave: {
    title: 'Sair do cadastro?',
    message: 'Seu progresso será salvo. Você poderá continuar de onde parou.',
    stay: 'Continuar cadastro',
    exit: 'Sair',
  },

  // 41a: escolher o documento. Os nomes também servem às opções do 41j.
  document: {
    title: 'Escolha o documento',
    subtitle: 'Selecione o documento que você vai fotografar.',
    types: {
      ID_CARD: { title: 'RG ou nova identidade', description: 'Frente e verso' },
      DRIVERS: { title: 'CNH', description: 'Física ou digital (gov.br)' },
      PASSPORT: { title: 'Passaporte', description: 'Página com a foto' },
      // Só na Colômbia, no lugar da CNH.
      FOREIGN_ID: { title: 'Cédula de estrangeiro', description: 'Frente e verso' },
    },
  },

  // 41b.
  photoTips: {
    title: 'Orientações para a foto',
    subtitle: 'Siga estas orientações para evitar a recusa do documento.',
    whole: 'Documento inteiro, com espaço em volta',
    glare: 'Sem reflexo de luz',
    original: 'Documento original, sem cópias ou fotos de tela',
    right: 'Correto',
    wrong: 'Incorreto',
    action: 'Abrir a câmera',
  },

  // 41c (frente), 41e (verso), 41f (selfie) e 41m (pedido de acesso, por cima
  // da câmera).
  camera: {
    frontTitle: 'Posicione a frente do RG na moldura',
    // Fora do Figma.
    frontTitle_DRIVERS: 'Posicione a frente da CNH na moldura',
    // Fora do Figma.
    frontTitle_PASSPORT: 'Posicione a página com a foto na moldura',
    frontSubtitle: 'Mantenha uma margem ao redor do documento',
    backTitle: 'Posicione o verso do RG na moldura',
    // Fora do Figma.
    backTitle_DRIVERS: 'Posicione o verso da CNH na moldura',
    backSubtitle: 'Mantenha o documento inteiro dentro da moldura',
    selfieTitle: 'Posicione o rosto dentro da moldura',
    selfieSubtitle: 'Sem boné, chapéu ou óculos escuros',
    documentTip: 'Ambiente iluminado, sem reflexo',
    selfieTip: 'Ambiente iluminado, rosto de frente',
    pdf: 'Enviar a versão digital (PDF)',
    // Fora do Figma: o botão de fotografar, para o leitor de tela.
    shutter: 'Tirar a foto',
  },

  // 41d (frente), 41p (verso) e 41l (selfie).
  review: {
    frontTitle: 'Confira a foto da frente',
    // Fora do Figma.
    frontTitle_PASSPORT: 'Confira a foto do passaporte',
    backTitle: 'Confira a foto do verso',
    selfieTitle: 'Confira sua selfie',
    subtitle: 'Confirme cada item antes de continuar.',
    yourPhoto: 'Sua foto',
    example: 'Como deve ser',
    isDocument: 'O documento é um RG',
    // Fora do Figma.
    isDocument_DRIVERS: 'O documento é uma CNH',
    // Fora do Figma.
    isDocument_PASSPORT: 'O documento é um passaporte',
    isBack: 'É o verso do RG',
    // Fora do Figma.
    isBack_DRIVERS: 'É o verso da CNH',
    corners: 'Os quatro cantos estão visíveis',
    legible: 'As informações estão legíveis',
    selfieFace: 'O rosto está inteiro e centralizado',
    selfieNoHat: 'Sem boné, chapéu ou óculos escuros',
    selfieSharp: 'A foto está nítida e bem iluminada',
    switch: 'Não é um RG? Trocar o documento',
    // Fora do Figma.
    switch_DRIVERS: 'Não é uma CNH? Trocar o documento',
    // Fora do Figma.
    switch_PASSPORT: 'Não é um passaporte? Trocar o documento',
    confirm: 'Confirmar',
    retake: 'Tirar nova foto',
    // Fora do Figma: o envio sem a pré-análise (a 41g é só com ela).
    sending: 'Enviando a foto',
  },

  // 41j.
  switchDocument: {
    title: 'Qual documento você fotografou?',
    message: 'A foto será mantida. Selecione o documento correto.',
  },

  // 41k. O Figma desenha a CNH; o texto do RG está fora dele.
  pdf: {
    title: 'Confira o arquivo',
    subtitle: 'O PDF da CNH digital já contém frente e verso.',
    // Fora do Figma.
    subtitle_ID_CARD: 'O PDF do RG digital já contém frente e verso.',
    source: 'Do aplicativo gov.br',
    isDocument: 'É a sua CNH',
    // Fora do Figma.
    isDocument_ID_CARD: 'É o seu RG',
    downloaded: 'É o arquivo baixado do gov.br, não uma captura de tela',
    choose: 'Escolher outro arquivo',
    // Fora do Figma: o envio e o arquivo acima do limite do servidor.
    sending: 'Enviando o arquivo',
    tooLargeTitle: 'Arquivo muito grande',
    tooLargeMessage: 'O PDF precisa ter até 3 MB.',
  },

  // 41n (documento) e 41o (selfie).
  cameraDenied: {
    title: 'Acesso à câmera desativado',
    document:
      'Para fotografar o documento, ative o acesso à câmera para o PigFi nos Ajustes do celular.',
    selfie:
      'A selfie precisa ser feita na hora, pela câmera. Ative o acesso à câmera para o PigFi nos Ajustes do celular.',
    action: 'Abrir Ajustes',
  },

  // Fora do Figma: erro no envio da foto ou do PDF. "Tentar novamente" como na
  // 42g.
  uploadError: {
    title: 'Não foi possível enviar a foto',
    title_pdf: 'Não foi possível enviar o arquivo',
    message: 'Verifique sua conexão e tente novamente.',
    retry: 'Tentar novamente',
  },

  // 42a e 42e: a chave dos saques.
  pix: {
    title: 'Chave Pix para saques',
    subtitle: 'Informe uma chave Pix de conta bancária em seu nome.',
    types: {
      cpf: 'CPF',
      email: 'E-mail',
      phone: 'Celular',
      evp: 'Chave aleatória',
    },
    cpfKey: '{{cpf}} · seu CPF',
    hint: 'A chave deve estar vinculada a uma conta em seu nome.',
    // Fora do Figma: formatos de exemplo e os erros.
    emailPlaceholder: 'email@exemplo.com',
    phonePlaceholder: '(00) 00000-0000',
    evpPlaceholder: 'Cole a chave aqui',
    emailInvalid: 'E-mail inválido. Verifique o endereço.',
    phoneInvalid: 'Celular inválido. Verifique o DDD e o número.',
    evpInvalid: 'Chave aleatória inválida. Verifique a chave copiada.',
  },

  // 42i e 42k: a conta dos saques no México e na Argentina, no lugar da chave
  // Pix. O contexto é o país. Título e subtítulo são os da chave (pix.title e
  // pix.subtitle), com o texto de cada país (kyc-mx.ts, kyc-ar.ts).
  account: {
    label_MX: 'CLABE',
    label_AR: 'CBU, CVU ou alias',
    hint_MX: 'São 18 números. Você encontra no app do seu banco.',
    hint_AR: 'CBU e CVU têm 22 números. O alias tem de 6 a 20 caracteres.',
    invalid_MX: 'CLABE inválida. Verifique os 18 números.',
    invalid_AR: 'Não encontramos esse CBU, CVU ou alias.',
    holder: 'Titular: {{name}}',
    holderHint: 'A conta precisa estar em seu nome.',
    // Fora do Figma: formatos de exemplo.
    placeholder_MX: '000 000 00000000000 0',
    placeholder_AR: 'Número ou alias',
    // Banco e tipo, embaixo do campo: "Mercado Pago · CVU".
    bankType: '{{bank}} · {{type}}',
    types: {
      CLABE: 'CLABE',
      CBU: 'CBU',
      CVU: 'CVU',
      ALIAS: 'Alias',
    },
    // Colômbia (42i): banco, tipo e número.
    bank: 'Banco',
    kind: 'Tipo de conta',
    kinds: {
      saving: 'Poupança',
      checking: 'Corrente',
    },
    number: 'Número da conta',
    invalid_CO: 'Número de conta inválido. Verifique os números.',
    // Fora do Figma: o banco ainda não escolhido e o formato do número.
    bankPlaceholder: 'Selecione o banco',
    numberPlaceholder: 'Só os números',
  },

  // 42p: o banco da conta na Colômbia.
  bankPicker: {
    title: 'Selecione seu banco',
    subtitle: 'A conta precisa estar em seu nome.',
    search: 'Buscar banco',
    // Fora do Figma: a busca sem resultado.
    empty: 'Nenhum banco com esse nome.',
  },

  // 42m a 42r: os comprovantes, só na Colômbia (cadastro reforçado).
  proofs: {
    addressTitle: 'Comprovante de endereço',
    addressSubtitle: 'Em seu nome, emitido nos últimos 90 dias e com o endereço completo.',
    addressTypes: {
      UTILITY_BILL: 'Conta de luz, água, gás ou internet',
      BANK_STATEMENT: 'Extrato bancário ou de cartão',
      RENTAL_AGREEMENT: 'Contrato de aluguel vigente',
      GOVERNMENT_CORRESPONDENCE: 'Carta ou cobrança do governo',
    },
    upload: 'Enviar foto ou PDF',
    attached: 'Arquivo anexado',
    replace: 'Trocar arquivo',
    fundsTitle: 'De onde vem o dinheiro que você vai usar no PigFi?',
    fundsSubtitle: 'Escolha a principal origem.',
    fundsSources: {
      salary: 'Salário',
      business_income: 'Renda de negócio próprio',
      savings: 'Poupança',
      pension_retirement: 'Aposentadoria ou pensão',
      sale_of_assets_real_estate: 'Venda de bens ou imóvel',
      inheritance: 'Herança',
      gifts: 'Presente ou doação',
      government_benefits: 'Benefício do governo',
    },
    fundsProofTitle: 'Envie um comprovante da origem',
    // O Figma desenha o salário; as outras origens, fora do Figma.
    fundsProofHints: {
      salary: 'Para salário: recibo de pagamento ou extrato bancário em seu nome.',
      business_income:
        'Para renda de negócio próprio: extrato bancário ou declaração de renda em seu nome.',
      savings: 'Para poupança: extrato bancário em seu nome.',
      pension_retirement:
        'Para aposentadoria ou pensão: comprovante do pagamento ou extrato bancário em seu nome.',
      sale_of_assets_real_estate: 'Para venda de bens ou imóvel: contrato ou escritura da venda.',
      inheritance: 'Para herança: documento da partilha ou do inventário.',
      gifts: 'Para presente ou doação: documento da doação ou extrato com o valor recebido.',
      government_benefits:
        'Para benefício do governo: comprovante do benefício ou extrato bancário em seu nome.',
    },
    purposeTitle: 'Para que você vai usar o PigFi?',
    purposeSubtitle: 'Escolha o principal uso.',
    purposes: {
      protect_wealth: 'Guardar e proteger meu dinheiro',
      personal_or_living_expenses: 'Despesas pessoais',
      payments_to_friends_or_family_abroad: 'Enviar dinheiro para família ou amigos',
      receive_salary: 'Receber salário',
      receive_payment_for_freelancing: 'Receber por trabalhos autônomos',
      purchase_good_and_services: 'Comprar produtos e serviços',
      other: 'Outro',
    },
    // Fora do Figma: a explicação do "Outro", o envio do arquivo e os avisos.
    purposeNote: 'Qual é o uso?',
    purposeNotePlaceholder: 'Conte em poucas palavras',
    sending: 'Enviando o arquivo',
    tooLargeTitle: 'Arquivo muito grande',
    tooLargeMessage: 'O arquivo precisa ter até 3 MB.',
    unsupportedTitle: 'Arquivo não aceito',
    unsupportedMessage: 'Envie uma foto ou um PDF.',
  },

  // 42b, 42c, 42f e 42g: revisar e enviar.
  submit: {
    progress: 'Revisar e enviar',
    title: 'Revise seus dados',
    subtitle: 'Verifique as informações antes de enviar.',
    edit: 'Editar',
    // Fora do Figma: o leitor de tela diz qual bloco, e o bloco que um "Editar"
    // deixou pela metade.
    editLabel: 'Editar: {{section}}',
    incomplete: 'Etapa incompleta. Toque em Editar para concluir.',
    identity: 'CPF {{cpf}} · {{birthDate}}',
    // O Figma desenha o RG pela câmera; os outros, fora do Figma.
    documents_ID_CARD: 'RG · frente, verso e selfie',
    documents_DRIVERS: 'CNH · frente, verso e selfie',
    documents_PASSPORT: 'Passaporte · página com a foto e selfie',
    documentsPdf_ID_CARD: 'RG digital (PDF) e selfie',
    documentsPdf_DRIVERS: 'CNH digital (PDF) e selfie',
    // Só na Colômbia.
    documents_FOREIGN_ID: 'Cédula de estrangeiro · frente, verso e selfie',
    proofs: 'Comprovante de endereço e origem dos recursos',
    // "Bancolombia · Poupança · 4321" (42b).
    bankAccount: '{{bank}} · {{kind}} · {{last}}',
    pixKey: '{{type}} · {{key}}',
    terms: {
      title: 'Aceite os termos',
      subtitle: 'Abre a página do parceiro de pagamentos',
      action: 'Ler e aceitar',
      acceptedTitle: 'Termos aceitos',
      acceptedSubtitle: 'Do nosso parceiro de pagamentos',
      view: 'Ver',
    },
    action: 'Enviar cadastro',
    // Depois de um erro no envio (42g).
    retry: 'Tentar novamente',
    sending: 'Enviando cadastro',
    error: {
      title: 'Não foi possível enviar',
      network: 'Seus dados foram mantidos. Verifique sua conexão e tente novamente.',
      // Fora do Figma: erro do servidor e a biometria cancelada.
      server: 'Seus dados foram mantidos. Tente novamente em alguns minutos.',
      // Quem não sabe o CEP (40p): o app não achou o CEP pela rua e o bairro.
      address: 'Não achamos o CEP do seu endereço. Confira a rua e o bairro ou informe o CEP em Seus dados.',
      biometricTitle: 'Envio não concluído',
      biometric: 'Seus dados foram mantidos. Confirme com a biometria para terminar o envio.',
    },
    // Os textos da biometria do cadastro antigo, para a carteira receber pelo Pix.
    biometric: {
      title: 'Confirme para liberar o Pix',
      subtitle: 'Ativação da sua conta PigFi',
      description: 'Autorize a ativação do recebimento via Pix na sua conta.',
    },
  },

  // Fora do Figma: a página dos termos da BlindPay, aberta pela revisão.
  terms: {
    loading: 'Preparando os termos...',
    error: 'Não foi possível abrir os termos.',
    retry: 'Tentar de novo',
  },

  // 42d e 42h.
  sent: {
    title: 'Cadastro enviado',
    subtitle:
      'A análise costuma levar alguns minutos. Você será notificado quando for concluída.',
    sentTitle: 'Enviado',
    sentAt: 'Hoje, {{time}}',
    reviewTitle: 'Em análise',
    reviewStatus: 'Em andamento',
    resultTitle: 'Resultado',
    resultStatus: 'Você será notificado',
    notifications: 'Ative as notificações para receber o resultado',
    enableNotifications: 'Ativar notificações',
    notNow: 'Agora não',
    done: 'Voltar ao app',
  },
} as const;
