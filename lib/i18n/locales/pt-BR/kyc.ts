/**
 * Cadastro Pix (Figma "Carteira · Cadastro Pix (novo)", telas 40a a 40p).
 *
 * Os textos são os do Figma. Os que ele não desenha estão marcados com
 * "Fora do Figma".
 */
export const kyc = {
  /** Indicador do cabeçalho: "Etapa 1 de 3 · Seus dados". */
  progress: 'Etapa {{step}} de {{total}} · {{stage}}',
  stages: {
    data: { title: 'Seus dados', description: 'Nome, CPF e endereço' },
    documents: { title: 'Documento e selfie', description: 'RG, CNH ou passaporte' },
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
} as const;
