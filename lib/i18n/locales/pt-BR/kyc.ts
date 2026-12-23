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
    // Só no México (40w): o segundo sobrenome, como no CURP.
    secondLastName: 'Segundo sobrenome',
    noSecondLastName: 'Não tenho segundo sobrenome',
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
    // Só no México (40x): o CURP não confere com o nome.
    nameMismatchSecond: 'Não confere com o seu nome. Falta o segundo sobrenome?',
    // Fora do Figma: outra letra do nome não confere.
    nameMismatch: 'Não confere com o seu nome.',
    fixName: 'Corrigir meu nome',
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
    // Fora do Figma: o envio depois da pré-análise (41g).
    sending: 'Enviando a foto',
    // A pré-análise (41g a 41i, 43v). O parceiro não diz o motivo: no lugar
    // do motivo do Figma ("reflexo", "cantos", "pouca luz"), uma dica geral
    // por tipo de foto (decisão do Matheus, 08/12/2026).
    checking: 'Verificando a foto',
    check: {
      subtitleAttention: 'A verificação da foto identificou um ponto de atenção.',
      subtitleRisk: 'A verificação da foto identificou um problema.',
      attention: 'Qualidade da foto abaixo do ideal',
      attentionSelfie: 'Qualidade da selfie abaixo do ideal',
      risk: 'Esta foto pode ser recusada',
      // Fora do Figma.
      riskSelfie: 'Esta selfie pode ser recusada',
      tip: 'A foto pode estar com reflexo, pouca luz ou cortada. Recomendamos tirar uma nova.',
      tipSelfie:
        'A selfie pode estar escura, desfocada ou com o rosto coberto. Recomendamos tirar uma nova em um ambiente claro.',
      use: 'Usar esta foto',
      useAnyway: 'Usar esta foto mesmo assim',
    },
  },

  // O reenvio de um item recusado (43q e 43r): o cabeçalho, a câmera e a
  // conferência. O Figma desenha a frente; os outros, fora do Figma.
  resend: {
    front: 'Reenvio · frente {{doc}}',
    back: 'Reenvio · verso {{doc}}',
    passport: 'Reenvio · passaporte',
    selfie: 'Reenvio · selfie',
    taxId: 'Reenvio · CPF',
    addressProof: 'Reenvio · comprovante de endereço',
    cameraFront: 'Nova foto da frente {{doc}}',
    cameraBack: 'Nova foto do verso {{doc}}',
    cameraPassport: 'Nova foto do passaporte',
    reviewTitle: 'Confira a nova foto',
    reviewSelfie: 'Confira a nova selfie',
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
    // O reenvio depois da recusa (43n e 43o). O Figma desenha a foto da
    // frente; o que mudou nos outros casos e o selo "Alterado", fora do Figma.
    resend: {
      progress: 'Reenviar cadastro',
      title: 'Revise e reenvie',
      front: 'Apenas a foto da frente foi alterada. As demais informações foram mantidas.',
      back: 'Apenas a foto do verso foi alterada. As demais informações foram mantidas.',
      document:
        'Apenas as fotos do documento foram alteradas. As demais informações foram mantidas.',
      selfie: 'Apenas a selfie foi alterada. As demais informações foram mantidas.',
      taxId: 'Apenas o CPF foi alterado. As demais informações foram mantidas.',
      addressProof:
        'Apenas o comprovante de endereço foi alterado. As demais informações foram mantidas.',
      many: 'Os itens marcados foram alterados. As demais informações foram mantidas.',
      unchanged: 'Confira os dados e reenvie o cadastro.',
      newPhoto: 'Nova foto',
      newPhotos: 'Novas fotos',
      changed: 'Alterado',
      termsTitle: 'Aceite os termos novamente',
      termsSubtitle: 'O parceiro de pagamentos exige o aceite a cada envio',
      action: 'Reenviar cadastro',
    },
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
      declaration: 'Confirme a propriedade e as finalidades da carteira antes de enviar.',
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

  // Pedido de informação (43h): a resposta, com os campos que a BlindPay
  // pedir. O comprovante de endereço e a profissão com texto próprio; os
  // outros itens, como a BlindPay os escreve.
  rfi: {
    header: 'Pedido de informação · até {{date}}',
    // Fora do Figma: pedido sem prazo.
    headerNoDate: 'Pedido de informação',
    title: 'Informações solicitadas',
    subtitle: 'Todas as informações devem ser enviadas de uma só vez.',
    // Fora do Figma (texto do botão fora das variáveis).
    submit: 'Enviar respostas',
    // Fora do Figma.
    sending: 'Enviando respostas',
    sections: {
      addressProof: {
        title: 'Comprovante de endereço',
        summary: 'Emitido nos últimos 90 dias, em seu nome',
        description:
          'O comprovante precisa ser dos últimos 90 dias, estar no seu nome e mostrar a data de emissão.',
      },
      occupation: {
        title: 'Sua profissão',
        summary: 'Ocupação ou fonte de renda',
        description: 'Informe sua ocupação ou fonte de renda.',
      },
    },
    fields: {
      addressProofType: 'Tipo de comprovante',
      addressProofFile: 'Arquivo',
      occupation: 'Profissão',
      occupationPlaceholder: 'Ex.: professora',
    },
    // A conta de luz no texto do 43h; os outros tipos, os da Colômbia (42m).
    addressTypes: {
      UTILITY_BILL: 'Conta de luz, água ou internet',
    },
    // Fora do Figma: a lista sem escolha, outro arquivo num campo de vários,
    // a resposta fora do formato e os avisos do envio.
    choose: 'Escolher',
    addFile: 'Enviar outro arquivo',
    format: 'Confira o formato desta resposta.',
    invalid: 'Revise esta resposta.',
    errorTitle: 'Não foi possível enviar as respostas',
    errorMessage: 'Verifique sua conexão e tente novamente.',
    retry: 'Tentar novamente',
    closedTitle: 'Pedido encerrado',
    closedMessage:
      'Este pedido de informação não está mais aberto. Confira a situação do seu cadastro.',
    closedAction: 'Ver situação',
  },

  // Sua verificação (Figma 43 a 47): a tela, o cartão da Carteira, a linha da
  // Home e do Perfil e o Depositar e Sacar antes do cadastro aprovado. Os
  // marcados "Fora do Figma" não estão desenhados. Os botões do Figma ficaram
  // fora das variáveis: o texto em português do Brasil é o do Figma; o em
  // espanhol e o dos outros países são Fora do Figma.
  status: {
    header: 'Sua verificação',
    review: {
      title: 'Cadastro em análise',
      subtitle:
        'A análise costuma levar alguns minutos. Você será notificado quando for concluída.',
    },
    approved: {
      title: 'Cadastro aprovado',
      subtitle: 'Depósitos e saques via Pix estão liberados.',
      deposit: 'Depositar agora',
      withdraw: 'Sacar agora',
    },
    // O documento com o artigo, para "a frente do RG" (43c, 43r e 43t).
    docOf: 'do RG',
    docOf_DRIVERS: 'da CNH',
    docOf_PASSPORT: 'do passaporte',
    docOf_FOREIGN_ID: 'da cédula de estrangeiro',
    rejected: {
      // Sem motivo, ou com um motivo fora da lista (43f): o cadastro inteiro.
      title: 'Cadastro não aprovado',
      subtitle: 'Revise seus dados e fotos e envie novamente.',
      tipsTitle: 'Antes de reenviar, verifique',
      tipName: 'Nome e CPF iguais aos do documento',
      tipPhotos: 'Fotos com o documento inteiro, sem reflexo',
      tipDocument: 'Documento original, dentro da validade',
      action: 'Revisar e reenviar',
      // Só alguns itens (43c, 43s e 43t). O Figma desenha a frente do
      // documento, o número fiscal e dois itens; os outros, fora do Figma.
      kept: 'As demais informações do cadastro foram mantidas.',
      reasonTitle: 'Motivo da recusa',
      titleFront: 'Envie uma nova foto da frente {{doc}}',
      titleBack: 'Envie uma nova foto do verso {{doc}}',
      titleBoth: 'Envie novas fotos {{doc}}',
      titlePassport: 'Envie uma nova foto do passaporte',
      titleSelfie: 'Envie uma nova selfie',
      titleTaxId: 'Verifique seu CPF',
      titleAddressProof: 'Envie um novo comprovante de endereço',
      titleMany_one: '{{count}} item precisa ser reenviado',
      titleMany_other: '{{count}} itens precisam ser reenviados',
      taxIdSent: 'CPF enviado',
      resend: 'Reenviar',
      // Botões: "Enviar nova foto" (43c), "Corrigir o CPF" (43s) e "Reenviar
      // itens" (43t) são do Figma, fora das variáveis; os outros, Fora do
      // Figma. Em espanhol e nos outros países, todos Fora do Figma.
      actionPhoto: 'Enviar nova foto',
      actionPhotos: 'Enviar novas fotos',
      actionSelfie: 'Enviar nova selfie',
      actionTaxId: 'Corrigir o CPF',
      actionAddressProof: 'Enviar novo comprovante',
      actionMany: 'Reenviar itens',
      // O nome de cada item na lista (43t) e no Depositar e Sacar (44b).
      itemFront: 'Frente {{doc}}',
      itemBack: 'Verso {{doc}}',
      itemBoth: 'Frente e verso {{doc}}',
      itemPassport: 'Passaporte',
      itemSelfie: 'Selfie',
      itemTaxId: 'CPF',
      itemAddressProof: 'Comprovante de endereço',
    },
    // Sem reenvio (43e): cadastro duplicado, fraude ou sanções. O Figma
    // desenha o duplicado; o texto dos outros, fora do Figma.
    final: {
      title: 'Cadastro não aprovado',
      duplicate: 'Já existe um cadastro com este CPF.',
      blocked: 'O parceiro de pagamentos não aprovou este cadastro.',
      nextTitle: 'Próximos passos',
      next: 'Este cadastro não pode ser reenviado. Saldo, porquinhos e transferências entre usuários seguem disponíveis.',
      action: 'Entendi',
    },
    // O motivo de cada item: curto na lista (43t, 44b), o título e a dica no
    // cartão (43c, 43s). O Figma desenha os cantos, a selfie escura e o número
    // fiscal; os outros, fora do Figma.
    reasons: {
      corners: {
        short: 'Cantos do documento não visíveis',
        title: 'Os cantos do documento não estavam visíveis na foto.',
        tip: 'Na nova foto, mantenha o documento inteiro dentro da moldura, com margem ao redor.',
      },
      legibility: {
        short: 'Informações ilegíveis',
        title: 'As informações do documento não estavam legíveis na foto.',
        tip: 'Fotografe em um lugar iluminado, com o documento parado e em foco.',
      },
      glare: {
        short: 'Reflexo de luz no documento',
        title: 'Havia reflexo de luz sobre o documento.',
        tip: 'Na nova foto, evite luz direta sobre o documento.',
      },
      expired: {
        short: 'Documento vencido',
        title: 'O documento enviado está vencido.',
        tip: 'Fotografe um documento dentro da validade.',
      },
      sides: {
        short: 'Frente ou verso ausente',
        title: 'Faltou a foto de um dos lados do documento.',
        tip: 'Fotografe a frente e o verso do mesmo documento.',
      },
      order: {
        short: 'Frente e verso não conferem',
        title: 'A frente e o verso não eram do mesmo documento.',
        tip: 'Fotografe primeiro a frente e depois o verso do mesmo documento.',
      },
      original: {
        short: 'Foto de cópia ou de tela',
        title: 'A foto era de uma cópia, impressão ou tela.',
        tip: 'Fotografe o documento original, em mãos.',
      },
      wrongType: {
        short: 'Documento diferente do escolhido',
        title: 'O documento fotografado não era o escolhido no cadastro.',
        tip: 'Fotografe o documento escolhido. Para usar outro, troque o documento ao conferir a foto.',
      },
      otherDocument: {
        short: 'Documento não aceito',
        title: 'Este documento não pôde ser aceito.',
        tip: 'Use outro documento entre as opções do cadastro. A troca fica na conferência da nova foto.',
      },
      selfieQuality: {
        short: 'Foto com pouca iluminação',
        title: 'A selfie estava escura ou fora de foco.',
        tip: 'Faça a nova selfie em um lugar iluminado, com o rosto de frente para a câmera.',
      },
      selfieFraming: {
        short: 'Rosto fora da moldura',
        title: 'O rosto não estava inteiro dentro da moldura.',
        tip: 'Segure o celular na altura dos olhos, com o rosto inteiro na moldura.',
      },
      selfieCovered: {
        short: 'Rosto coberto',
        title: 'Parte do rosto estava coberta.',
        tip: 'Tire boné, chapéu, óculos escuros ou máscara antes da nova selfie.',
      },
      selfieFace: {
        short: 'Rosto não encontrado',
        title: 'Não foi possível encontrar um único rosto na selfie.',
        tip: 'Na nova selfie, apenas você aparece, de frente para a câmera.',
      },
      selfieMatch: {
        short: 'Rosto diferente do documento',
        title: 'O rosto da selfie não correspondeu à foto do documento.',
        tip: 'A selfie precisa ser do titular do documento, sem filtros.',
      },
      selfieLive: {
        short: 'Selfie não feita na hora',
        title: 'A selfie não foi reconhecida como feita na hora.',
        tip: 'Faça a nova selfie pela câmera, sem fotografar outra foto ou uma tela.',
      },
      taxId: {
        short: 'CPF não validado',
        title: 'Não conseguimos validar o CPF informado.',
        tip: 'Verifique se o número está correto. Se estiver, entre em contato com o atendimento.',
      },
      addressProof: {
        short: 'Comprovante não aceito',
        title: 'O comprovante de endereço não pôde ser aceito.',
        tip: 'Envie um comprovante em seu nome, dos últimos 90 dias e com o endereço completo.',
      },
    },
    // Linha de ajuda no fim da Sua verificação e do Depositar e Sacar (43c,
    // 43e, 43f, 43s, 43t, 44d). Aparece quando o número do atendimento existe
    // (lib/support).
    support: {
      question: 'Precisa de ajuda?',
      action: 'Fale com o atendimento',
    },
    info: {
      titlePaused: 'Informações adicionais necessárias',
      titleActive: 'Informações adicionais solicitadas',
      deadlinePaused:
        'Prazo para resposta: {{date}}. Até o envio, depósitos e saques via Pix ficam suspensos.',
      deadlineActive:
        'Prazo para resposta: {{date}}. Depósitos e saques seguem disponíveis até lá.',
      // O singular é a forma do plural do Figma ("27 dias restantes").
      days_one: '{{count}} dia restante',
      days_other: '{{count}} dias restantes',
      businessDays_one: '{{count}} dia útil restante',
      businessDays_other: '{{count}} dias úteis restantes',
      requested: 'Informações solicitadas',
      // Fora do Figma (textos dos botões fora das variáveis).
      answer: 'Responder',
      deposit: 'Depositar',
    },
    // O pedido respondido, em análise de novo (43u).
    answered: {
      title: 'Respostas enviadas',
      subtitle:
        'As informações estão em análise. Você será notificado quando a análise for concluída.',
    },
    error: {
      title: 'Não foi possível carregar',
      subtitle: 'Verifique sua conexão e tente novamente.',
      retry: 'Tentar novamente',
    },
    timeline: {
      sent: 'Enviado',
      review: 'Em análise',
      inProgress: 'Em andamento',
      done: 'Concluída',
      result: 'Resultado',
      notified: 'Você será notificado',
      approved: 'Aprovado',
      rejected: 'Não aprovado',
      answered: 'Respostas enviadas',
    },
    parts: {
      data: 'Seus dados',
      document: 'Documento',
      selfie: 'Selfie',
      proofs: 'Comprovantes',
      payout: 'Chave Pix',
      sent: 'Enviado',
      approved: 'Aprovado',
    },
    // Cartão no topo da Carteira (43k, 43l, 45a a 45e, 47c).
    card: {
      review: {
        title: 'Seu cadastro Pix está em análise',
        subtitle: 'A análise costuma levar alguns minutos.',
      },
      approved: {
        title: 'Cadastro Pix aprovado',
        subtitle: 'Você já pode depositar e sacar.',
      },
      incomplete: {
        title: 'Conclua seu cadastro Pix',
        subtitle_one: 'Falta {{count}} etapa. Seu progresso está salvo.',
        subtitle_other: 'Faltam {{count}} etapas. Seu progresso está salvo.',
      },
      // O subtítulo da recusa com itens é o título do item, com ponto (45a).
      rejected: {
        title: 'Ação necessária no cadastro Pix',
        subtitle: 'Revise e reenvie o cadastro.',
      },
      // Sem reenvio (45d).
      final: {
        title: 'Pix indisponível',
        subtitle: 'O cadastro não foi aprovado.',
      },
      info: {
        title: 'Informações adicionais solicitadas',
        subtitlePaused: 'Prazo para resposta: {{date}}.',
        subtitleActive: 'Prazo: {{date}}. O Pix segue disponível.',
      },
    },
    // Linha no card da carteira da Home (43m, 45f a 45k, 47d).
    home: {
      review: { title: 'Cadastro Pix em análise', status: 'Em andamento' },
      approved: { title: 'Cadastro Pix aprovado', status: 'Você já pode depositar' },
      incomplete: { title: 'Cadastro Pix incompleto', status: 'Continuar' },
      rejected: { title: 'Ação necessária no cadastro Pix', status: 'Ver detalhes' },
      // Sem reenvio (45j).
      final: { title: 'Pix indisponível', status: 'Ver detalhes' },
      info: { title: 'Informações solicitadas', status: 'Prazo: {{date}}' },
    },
    // Linha do Perfil (26d e 46a a 46f).
    profile: {
      title: 'Verificação de identidade',
      none: 'Não iniciada',
      incomplete: 'Incompleta',
      review: 'Em análise',
      approved: 'Aprovada',
      rejected: 'Ação necessária',
      // Sem reenvio (46f).
      final: 'Não aprovada',
      info: 'Informações solicitadas',
    },
    // Depositar e Sacar (44a a 44f, 45m a 45w).
    ramp: {
      depositTitle: 'Depositar fundos',
      withdrawTitle: 'Sacar',
      depositMethod: 'Pix',
      withdrawMethod: 'Pix',
      depositDescription: 'Depósito em reais pelo Pix',
      withdrawDescription: 'Saque em reais pelo Pix',
      lockedReview: 'Disponível após a aprovação do cadastro',
      lockedIncomplete: 'Disponível após a conclusão do cadastro',
      lockedPaused: 'Suspenso até o envio das informações',
      reviewTitle: 'Cadastro em análise',
      depositReview:
        'O depósito via Pix fica disponível após a aprovação. A análise costuma levar alguns minutos.',
      withdrawReview:
        'O saque via Pix fica disponível após a aprovação. A análise costuma levar alguns minutos.',
      stepSent: 'Enviado',
      stepReview: 'Em análise',
      stepApproval: 'Aprovação',
      noneTitle: 'Cadastro necessário',
      depositNone:
        'Para usar o Pix, é necessário um cadastro com documento e selfie. Leva cerca de 5 minutos.',
      withdrawNone:
        'Para sacar pelo Pix, é necessário um cadastro com documento e selfie. Leva cerca de 5 minutos.',
      incompleteTitle: 'Cadastro incompleto',
      incomplete_one: 'Falta {{count}} etapa para usar o Pix. Seu progresso está salvo.',
      incomplete_other: 'Faltam {{count}} etapas para usar o Pix. Seu progresso está salvo.',
      rejectedTitle: 'Ação necessária no cadastro',
      rejected: 'O cadastro não foi aprovado. Revise seus dados e fotos e envie novamente.',
      // Recusa com itens (44b, 45p, 45v). O Figma desenha a foto; os outros,
      // fora do Figma.
      fixPhoto:
        'Envie uma nova foto para concluir a análise. As demais informações foram mantidas.',
      fixPhotos:
        'Envie novas fotos para concluir a análise. As demais informações foram mantidas.',
      fixSelfie:
        'Envie uma nova selfie para concluir a análise. As demais informações foram mantidas.',
      fixTaxId: 'Verifique o CPF para concluir a análise. As demais informações foram mantidas.',
      fixAddressProof:
        'Envie um novo comprovante para concluir a análise. As demais informações foram mantidas.',
      fixMany:
        'Reenvie os itens abaixo para concluir a análise. As demais informações foram mantidas.',
      // Sem reenvio (44d, 45r, 45w).
      lockedFinal: 'Indisponível para esta conta',
      finalTitle: 'Pix indisponível',
      final:
        'O cadastro não foi aprovado pelo parceiro de pagamentos. Saldo, porquinhos e transferências seguem disponíveis.',
      infoTitle: 'Informações adicionais solicitadas',
      infoPaused:
        'O parceiro de pagamentos solicitou informações para concluir o cadastro. O Pix volta a funcionar após a análise.',
      infoActive: 'Envie as informações até {{date}} para manter o Pix disponível.',
      deadlineDays_one: 'Prazo: {{date}} · {{count}} dia restante',
      deadlineDays_other: 'Prazo: {{date}} · {{count}} dias restantes',
      deadlineBusinessDays_one: 'Prazo: {{date}} · {{count}} dia útil restante',
      deadlineBusinessDays_other: 'Prazo: {{date}} · {{count}} dias úteis restantes',
      viewProgress: 'Ver andamento',
      start: 'Fazer cadastro',
      resume: 'Continuar cadastro',
      details: 'Ver detalhes',
      // 44c (botão) e 45n (link): do Figma, fora das variáveis; em espanhol e
      // nos outros países, Fora do Figma.
      answer: 'Enviar informações',
    },
  },
} as const;
