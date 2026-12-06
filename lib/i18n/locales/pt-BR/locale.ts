/** País e idioma: primeiro acesso (Figma 48a a 48g) e Preferências (49a a 49f). */
export const locale = {
  countries: {
    BR: { name: 'Brasil', withArticle: 'o Brasil', rails: 'Real · Pix' },
    AR: { name: 'Argentina', withArticle: 'a Argentina', rails: 'Peso argentino · transferência' },
    CO: { name: 'Colômbia', withArticle: 'a Colômbia', rails: 'Peso colombiano · PSE' },
    MX: { name: 'México', withArticle: 'o México', rails: 'Peso mexicano · SPEI' },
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
  },
  /** Troca com cadastro aprovado ou em análise (49d). */
  switch: {
    title: 'Trocar de país?',
    message:
      'Seu cadastro vale para {{country}}. Para depositar e sacar em outro país, é preciso fazer o cadastro desse país. Seu saldo e seus porquinhos continuam iguais.',
    confirm: 'Trocar de país',
    cancel: 'Cancelar',
  },
  preferences: {
    country: 'País',
    language: 'Idioma',
  },
} as const;
