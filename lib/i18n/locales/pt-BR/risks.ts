/**
 * Aceite de riscos (Figma "Guardar · Aceite de riscos", 13a–13h), montado em
 * lib/copy/disclosures.ts: o backend manda códigos e números, a frase é
 * daqui. O câmbio e a garantia falam da moeda do país escolhido; no Brasil, o
 * texto é o da CPO ("reais", FGC).
 */
export const risks = {
  otherRisk: 'Outro risco',
  coin: {
    USDC: 'dólar',
    EURC: 'euro',
    XLM: 'criptomoeda',
  },
  /** "Fica em dólar": a moeda depois de "em" (no espanhol, no plural). */
  coinIn: {
    USDC: 'dólar',
    EURC: 'euro',
    XLM: 'criptomoeda',
  },
  /** A moeda de cada país, no singular e no plural. */
  local: {
    BR: { one: 'real', many: 'reais' },
    MX: { one: 'peso', many: 'pesos' },
    AR: { one: 'peso', many: 'pesos' },
    CO: { one: 'peso', many: 'pesos' },
  },
  issuer: {
    proTitle: 'Ativo e emissor',
    proBody:
      '{{symbol}} é emitido pela {{issuer}}. Depeg ou restrição pelo emissor podem reduzir o valor; não há equivalência garantida a depósito bancário.',
    proBodyNoIssuer:
      '{{symbol}} é emitido por uma empresa. Depeg ou restrição pelo emissor podem reduzir o valor; não há equivalência garantida a depósito bancário.',
    coinTitle: 'O {{coin}} usado aqui',
    coinBody:
      'É um {{coin}} digital, emitido por uma empresa. Ele foi feito para valer 1 {{coin}}, mas pode, em momentos raros, valer menos. Não é igual a dinheiro no banco.',
    liteTitle: 'Quem emite a moeda',
    liteBody:
      'A moeda depende da empresa que a emite. Se ela tiver problemas ou bloquear a moeda, o valor pode cair. Não é igual a dinheiro no banco.',
  },
  volatility: {
    proTitle: 'Volatilidade',
    proBody: 'O preço do {{symbol}} sobe e desce bastante, e o valor em dólar pode cair mesmo com yield.',
    cryptoTitle: 'O preço da criptomoeda',
    cryptoBody:
      'O preço da criptomoeda sobe e desce bastante. O que você guardou pode valer menos, mesmo com o ganho do porquinho.',
    coinTitle: 'O preço da moeda',
    coinBody: 'O preço desta moeda sobe e desce. O que você guardou pode valer menos, mesmo com o ganho do porquinho.',
  },
  fx: {
    proTitle: 'Risco cambial',
    proEurc:
      'Exposição a EUR/{{pair}} e EUR/USD. A variação cambial altera o valor da posição em {{many}} e em dólar, independentemente do APY.',
    proUsdc:
      'Exposição a USD/{{pair}}: a variação do dólar altera o valor da posição em {{many}}, independentemente do APY.',
    proOther:
      'Exposição a USD/{{pair}}: o {{symbol}} é cotado em dólar, e a variação cambial altera o valor da posição em {{many}}.',
    coinTitle: 'O valor do {{coin}} em {{many}}',
    coinBody:
      'Seu dinheiro fica em {{coinIn}}. Se o {{coin}} cair em relação ao {{one}}, o que você guardou vale menos em {{many}}, mesmo que o valor em {{coinIn}} não mude.',
    eurcTail: 'O euro e o dólar também variam entre si.',
    cryptoTitle: 'O valor em {{many}}',
    cryptoBody:
      'O preço da criptomoeda é dado em dólar. Se o dólar cair em relação ao {{one}}, o que você guardou vale menos em {{many}}.',
  },
  liquidity: {
    proTitle: 'Liquidez e resgate',
    proBody:
      'O resgate depende da liquidez não emprestada do pool {{protocol}}, da posição e das condições do vault.',
    proLockup: 'Carência de {{hours}} h após o depósito, e sem saque instantâneo garantido.',
    proNoLockup: 'Sem carência fixa e sem saque instantâneo garantido.',
    liteTitle: 'Tirar o dinheiro',
    liteBody:
      'Pedir para tirar nem sempre é imediato. Depende de haver dinheiro livre no porquinho, e não prometemos prazo.',
    liteLockupOne: 'Depois de guardar, é preciso esperar {{hours}} hora para poder tirar.',
    liteLockupMany: 'Depois de guardar, é preciso esperar {{hours}} horas para poder tirar.',
  },
  yield: {
    proTitle: 'APY variável',
    proLow: 'O APY observado é muito baixo hoje, varia e não é garantido.',
    proApy: 'O APY ({{apy}} hoje) varia e não é garantido.',
    proPlain: 'O APY varia e não é garantido.',
    proTail: 'Depende de juros do pool, recompensas BLND e do reinvestimento da estratégia.',
    liteTitle: 'A taxa muda',
    liteLow: 'A taxa muda, é muito baixa hoje e não é garantida.',
    liteApy: 'A taxa de {{apy}} ao ano é a de hoje e pode mudar a qualquer momento. Ela não é garantida.',
    litePlain: 'A taxa muda a qualquer momento e não é garantida.',
  },
  contracts: {
    proTitle: 'Contratos',
    proBody:
      'Vault e estratégia são contratos DeFindex. Bugs, exploits ou falhas de implantação podem causar perda de fundos.',
    liteTitle: 'Falhas no sistema',
    liteBody:
      'O porquinho funciona por meio de programas na internet. Mesmo revisados, eles podem ter erros que causem perdas.',
  },
  oracle: {
    proTitle: 'Oráculos e preços',
    proBody:
      'Preços de oráculos ({{oracle}}) alimentam o pool {{protocol}}. Dados errados ou atrasados podem causar liquidações indevidas e dívida ruim.',
    proBodyNoName:
      'Preços de oráculos alimentam o pool {{protocol}}. Dados errados ou atrasados podem causar liquidações indevidas e dívida ruim.',
    liteTitle: 'Preços usados nos cálculos',
    liteBody:
      'Alguns cálculos dependem de preços de fontes externas. Se uma fonte errar ou falhar, o porquinho pode ser afetado.',
  },
  lending: {
    proTitle: 'Pool {{protocol}}',
    proTitleBackstop: 'Pool {{protocol}} e backstop',
    proBody:
      'As estratégias de USDC, EURC e XLM compartilham o pool {{protocol}}: diversificar moeda não diversifica protocolo.',
    proBackstop: 'O backstop pode ser acionado para cobrir dívida ruim, o que pode afetar a posição.',
    liteTitle: 'Serviço de empréstimos',
    liteBody:
      'O dinheiro é emprestado por um serviço de empréstimos. Se houver calote ou falha nele, o porquinho pode perder valor. Dólar, euro e criptomoeda usam o mesmo serviço, então ter vários porquinhos não espalha esse risco.',
  },
  roles: {
    proTitle: 'Papéis administrativos',
    proBody:
      'O manager do vault pode atualizar parâmetros; o emergency manager pode pausar e resgatar estratégias para idle. Esses poderes podem mudar o comportamento do vault.',
    proUpgrade: 'Os contratos também podem receber upgrade.',
    liteTitle: 'Quem administra',
    liteBody: 'Algumas pessoas e sistemas podem pausar ou atualizar partes do porquinho. Isso pode mudar como ele funciona.',
  },
  fees: {
    proTitle: 'Fees',
    proBody: 'Performance fee de {{fee}} sobre o yield (vaultFeeBps). Não é uma taxa anual sobre o TVL.',
    proBodyNoFee: 'Performance fee sobre o yield (vaultFeeBps). Não é uma taxa anual sobre o TVL.',
    liteTitle: 'Taxas',
    liteBody:
      'Uma parte do ganho ({{fee}}) paga a gestão do porquinho. A taxa de rendimento que você vê já é depois disso.',
    liteBodyNoFee: 'Uma parte do ganho paga a gestão do porquinho. A taxa de rendimento que você vê já é depois disso.',
  },
  conversion: {
    proTitle: 'Slippage na conversão',
    proBody: 'A conversão para {{symbol}} é executada a preço de mercado e pode sofrer slippage de até {{slippage}}.',
    proBodyNoMax: 'A conversão para {{symbol}} é executada a preço de mercado e pode sofrer slippage.',
    liteTitle: 'Troca de moedas',
    liteBody:
      'Se for preciso trocar de moeda para guardar, a troca usa a cotação do momento e pode sair um pouco pior que a mostrada.',
    liteMax: 'A diferença pode chegar a {{slippage}}.',
  },
  insurance: {
    proTitle: 'Sem seguro de depósito',
    proBody: 'Não há {{guarantor}}, seguro de depósito ou fundo garantidor. Em caso de perda, não há recuperação.',
    liteTitle: 'Sem garantia de banco',
    liteBody:
      'O dinheiro guardado aqui não tem a garantia do {{guarantor}}, como num banco. Se houver perda, não há fundo que cubra.',
  },
  /** Títulos das seções livres que o backend pode mandar. */
  sections: {
    howItEarns: { lite: 'Como ele rende', pro: 'Como rende' },
    withdrawalConditions: { lite: 'Para tirar', pro: 'Condições de resgate' },
    additionalNotes: { lite: 'Outros pontos', pro: 'Notas adicionais' },
  },
  screen: {
    pro: {
      title: 'Riscos do vault',
      intro: 'Principais riscos do vault {{symbol}} ({{strategy}}). O PigFi não recomenda vaults: a escolha é sua.',
      checkbox: 'Li e entendi os riscos deste vault.',
      footnote: 'O aceite vale só para depósitos. O resgate nunca depende dele.',
      updated: 'Os riscos deste vault foram atualizados. Leia de novo para continuar depositando.',
    },
    lite: {
      title: 'Antes de guardar',
      intro:
        'Leia com calma. Estes são os principais riscos de guardar no {{name}}. O PigFi não recomenda nenhum porquinho: a escolha é sua.',
      checkbox: 'Li e entendi os riscos deste porquinho.',
      footnote: 'Aceitar vale só para guardar. Tirar o seu dinheiro nunca depende disso.',
      updated: 'Os riscos deste porquinho foram atualizados. Leia de novo para continuar guardando.',
    },
    accept: 'Aceitar e continuar',
    /** O texto mudou enquanto a pessoa lia (409 DISCLOSURE_VERSION_STALE). */
    stale: 'O texto dos riscos mudou enquanto você lia. Leia a versão nova para continuar.',
    readToEnd: 'Leia até o fim da lista para continuar.',
    unreadable:
      'Este texto tem um item que esta versão do app não consegue mostrar. Atualize o app para ler e aceitar.',
    captionPro: 'v{{version}} · {{date}}',
    captionProNoDate: 'v{{version}}',
    captionLite: 'Texto de {{date}}',
    captionLiteNoDate: 'Versão {{version}}',
    changed: 'Mudou: {{list}}.',
    /** Liga o último item da lista do "Mudou". */
    and: 'e',
  },
} as const;
