/**
 * Detalhes do porquinho (Figma "Guardar · Detalhes", 12a–12f), montados em
 * lib/copy/piggy-details.ts. Cada porquinho tem a sua versão Lite (linguagem
 * simples) e Pro (termos técnicos); o "{{fee}}" das taxas é o vaultFeeBps.
 */
export const details = {
  sharedPool: {
    lite: 'Dólar, euro e criptomoeda usam o mesmo serviço de empréstimos. Ter porquinhos diferentes não espalha esse risco.',
    pro: 'As estratégias de USDC, EURC e XLM compartilham o pool Blend: diversificar moeda não diversifica protocolo.',
  },
  lite: {
    titles: {
      stored: 'Em que fica guardado',
      rate: 'De onde vem a taxa',
      withdraw: 'Como tirar o dinheiro',
      fees: 'Taxas',
      depends: 'De quem esse porquinho depende',
    },
    rate: 'O dinheiro guardado é emprestado, por meio de um serviço de empréstimos, a quem precisa. Os juros pagos e alguns prêmios do serviço voltam para o seu porquinho e são guardados de novo sozinhos.',
    rateTail: 'A taxa muda de dia para dia e não é garantida.',
    rateTailLow: 'A taxa muda de dia para dia, não é garantida e hoje é muito baixa.',
    withdraw:
      'Você pode pedir para tirar a qualquer momento, e o dinheiro volta para a sua carteira. Em alguns momentos pode levar mais tempo, porque depende de haver dinheiro livre no porquinho. Não há prazo fixo garantido.',
    fees: 'Uma parte do ganho ({{fee}}) paga a gestão do porquinho.',
    feesNoFee: 'Uma parte do ganho paga a gestão do porquinho.',
    risksTitle: 'Principais riscos',
    riskLending: 'O serviço de empréstimos pode ter falhas ou perdas.',
    riskWithdraw: 'Tirar pode demorar quando falta dinheiro livre.',
    riskRate: 'A taxa muda e não é garantida.',
    riskRateLow: 'A taxa muda, é muito baixa hoje e não é garantida.',
    USDC: {
      stored:
        'Seu dinheiro fica em dólar, a moeda dos Estados Unidos. É um dólar digital, emitido por uma empresa e feito para valer 1 dólar. Esse valor não é garantido como o de uma conta no banco.',
      depends:
        'Da empresa que emite o dólar usado aqui, do serviço de empréstimos e dos preços usados nos cálculos. Se um deles falhar, o seu porquinho pode ser afetado.',
      riskCoin: 'O dólar usado aqui pode, em momentos raros, valer menos de 1 dólar.',
    },
    EURC: {
      stored:
        'Seu dinheiro fica em euro, a moeda de países da Europa. É um euro digital, emitido por uma empresa e feito para valer 1 euro. Esse valor não é garantido como o de uma conta no banco.',
      depends:
        'Da empresa que emite o euro usado aqui, do serviço de empréstimos e dos preços usados nos cálculos. Se um deles falhar, o seu porquinho pode ser afetado.',
      riskCoin: 'O euro usado aqui pode, em momentos raros, valer menos de 1 euro.',
    },
    XLM: {
      stored:
        'Seu dinheiro fica em uma criptomoeda. Diferente do dólar e do euro, o preço dela sobe e desce bastante. Você pode ter menos do que guardou, mesmo somando o ganho.',
      depends:
        'Do serviço de empréstimos e dos preços usados nos cálculos. Se um deles falhar, o seu porquinho pode ser afetado.',
      riskCoin: 'O preço da criptomoeda sobe e desce bastante.',
    },
  },
  pro: {
    titles: {
      stored: 'Ativo e estratégia',
      rate: 'Origem do APY',
      withdraw: 'Resgate e liquidez',
      fees: 'Fees',
      depends: 'Dependências',
    },
    apy: 'Juros do mercado de empréstimos do Blend e recompensas BLND, convertidas e reinvestidas pela estratégia. O APY varia, não é garantido e depende da colheita e do reinvestimento da estratégia.',
    withdraw:
      'O resgate depende da liquidez não emprestada do pool Blend, da posição e das condições do vault. Sem carência fixa e sem garantia de saque instantâneo.',
    fees: 'Performance fee de {{fee}} sobre o yield (vaultFeeBps). Não é uma taxa anual sobre o TVL.',
    feesNoFee: 'Performance fee sobre o yield (vaultFeeBps). Não é uma taxa anual sobre o TVL.',
    risksTitle: 'Riscos',
    riskProtocol: 'Falha de contrato ou do protocolo, oráculos e dívida ruim no pool.',
    riskLiquidity: 'Liquidez insuficiente para o resgate.',
    riskRoles: 'Poderes do manager e do emergency manager (upgrades e pausa de estratégia).',
    USDC: {
      stored:
        'USDC (emissor: Circle) na rede Stellar. Estratégia DeFindex Blend Autocompound USDC, sobre o pool Blend.',
      depends:
        'Emissor (Circle), protocolo Blend, oráculos de preço, contratos DeFindex (vault e estratégia) e chaves de administração do vault.',
      riskCoin: 'Depeg ou restrição do USDC pelo emissor; sem equivalência garantida a depósito bancário.',
    },
    EURC: {
      stored:
        'EURC (emissor: Circle) na rede Stellar. Estratégia DeFindex Blend Autocompound EURC, sobre o pool Blend.',
      depends:
        'Emissor (Circle), protocolo Blend, oráculos de preço, contratos DeFindex (vault e estratégia) e chaves de administração do vault.',
      riskCoin: 'Depeg ou restrição do EURC pelo emissor; sem equivalência garantida a depósito bancário.',
    },
    XLM: {
      stored:
        'XLM, ativo nativo da rede Stellar, sem emissor nem trustline. Estratégia DeFindex Blend Autocompound XLM, sobre o pool Blend.',
      depends:
        'Protocolo Blend, oráculos de preço, contratos DeFindex (vault e estratégia) e chaves de administração do vault.',
      riskCoin:
        'Volatilidade: o preço do XLM sobe e desce bastante e o valor em dólar pode cair mesmo com yield.',
      riskApy: 'O APY observado do XLM é muito baixo.',
    },
  },
} as const;
