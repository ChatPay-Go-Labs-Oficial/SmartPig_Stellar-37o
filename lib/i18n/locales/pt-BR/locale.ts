/** País e idioma: primeiro acesso (Figma 48a a 48g) e Preferências (49a a 49f). */
export const locale = {
  countries: {
    BR: {
      name: 'Brasil',
      withArticle: 'o Brasil',
      inCountry: 'no Brasil',
      backTo: 'ao Brasil',
      rails: 'Real · Pix',
    },
    AR: {
      name: 'Argentina',
      withArticle: 'a Argentina',
      inCountry: 'na Argentina',
      backTo: 'à Argentina',
      rails: 'Peso argentino · transferência',
    },
    CO: {
      name: 'Colômbia',
      withArticle: 'a Colômbia',
      inCountry: 'na Colômbia',
      backTo: 'à Colômbia',
      rails: 'Peso colombiano · PSE',
    },
    MX: {
      name: 'México',
      withArticle: 'o México',
      inCountry: 'no México',
      backTo: 'ao México',
      rails: 'Peso mexicano · SPEI',
    },
  },
  /** País ainda não liberado (48e). */
  soon: 'Em breve',
  where: {
    title: 'Onde você mora?',
    subtitle: 'Assim mostramos a moeda e as formas de depositar e sacar do seu país.',
    notListed: 'Meu país não está na lista',
    /** Leitor de tela, no seletor de idioma do topo. */
    languageButton: 'Idioma do app: {{language}}',
  },
  language: {
    title: 'Em qual idioma você quer usar o app?',
    subtitle: 'Você pode mudar quando quiser em Perfil > Preferências.',
    /** Aberta pelas Preferências (49c). */
    subtitleProfile: 'O app muda de idioma na hora.',
    suggested: 'Sugerido para o seu país',
  },
  unavailable: {
    title: 'O PigFi ainda não está disponível no seu país',
    subtitle:
      'Por enquanto, depósitos e saques funcionam no Brasil, na Argentina, na Colômbia e no México.',
    back: 'Voltar à lista',
  },
  change: {
    title: 'País onde você mora',
    subtitle: 'Define a moeda e as formas de depositar e sacar.',
    /** A situação do cadastro em cada país (53a). "Ação necessária" não está no Figma. */
    situation: {
      approved: 'Aprovado',
      review: 'Em análise',
      incomplete: 'Incompleto',
      action: 'Ação necessária',
    },
  },
  /**
   * O aviso da troca, pelo que fica no país de onde a pessoa sai: cadastro
   * aprovado ou com pedido de informação (49d), em análise (53b), incompleto
   * (53c) ou depósito e saque em andamento (53d; o do saque, fora do Figma).
   */
  switch: {
    title: 'Trocar de país?',
    message:
      'Seu cadastro vale para {{country}}. Para depositar e sacar em outro país, é preciso fazer o cadastro desse país. Seu saldo e seus porquinhos continuam iguais.',
    review:
      'Seu cadastro {{country}} continua em análise e vale de novo se você voltar. Seu saldo e seus porquinhos continuam iguais.',
    incomplete:
      'O que você já preencheu do cadastro {{country}} fica guardado neste aparelho. Seu saldo e seus porquinhos continuam iguais.',
    operation_deposit: 'Seu depósito {{country}} continua, e você acompanha pelo Histórico.',
    operation_withdraw: 'Seu saque {{country}} continua, e você acompanha pelo Histórico.',
    confirm: 'Trocar de país',
    cancel: 'Cancelar',
  },
  /** De volta a um país com o cadastro aprovado, na Carteira (53e). */
  back: 'De volta {{country}}. Seu cadastro continua aprovado.',
  preferences: {
    country: 'País',
    language: 'Idioma',
  },
} as const;
