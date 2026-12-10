/**
 * Guardar e Tirar: a aba, os detalhes do porquinho, a tela dos riscos e as
 * janelas de guardar e tirar. Os termos ditos em várias telas, que mudam entre
 * o Lite e o Pro, ficam nos termos (terms.ts); os textos das operações, por
 * moeda e modo, ficam em `op` (components/guardar/sheet/operation-copy.ts).
 */
export const guardar = {
  retry: 'Tentar novamente',
  retryAgain: 'Tentar de novo',
  empty: 'Nenhum porquinho disponível agora.',
  estimate: 'estimativa',
  /** Liga o último item de uma lista ("euro e criptomoeda"). */
  and: 'e',
  carousel: {
    a11y: 'Porquinhos',
    position: '{{index}} de {{total}}',
  },
  card: {
    save: 'Guardar',
    withdraw: 'Tirar',
    show: 'Mostrar este porquinho',
    saveHint: 'Guardar no {{name}}',
    withdrawHint: 'Tirar do {{name}}',
  },
  steps: {
    count: '{{done}} de {{total}}',
    done: '{{label}}, feita',
    missing: '{{label}}, falta',
  },
  totalSheet: {
    noValue: 'sem valor',
    close: 'Fechar',
  },
  /** Ficha técnica do Pro, nos detalhes. */
  details: {
    title: 'Dados técnicos',
    network: 'Rede',
    asset: 'Ativo',
    strategy: 'Estratégia',
    strategyContract: 'Contrato da estratégia',
    pool: 'Pool Blend',
    vaultContract: 'Contrato do vault',
    copied: 'Copiado',
    copyA11y: '{{label}}: copiar',
  },
  risksScreen: {
    loadError: 'Não foi possível carregar os riscos agora.',
    missingPro:
      'Este vault ainda não tem divulgação de riscos publicada. Depósitos ficam indisponíveis até lá.',
    missingLite: 'Os riscos deste porquinho ainda não foram publicados. Guardar fica indisponível até lá.',
    acceptedPro: 'Você já aceitou estes riscos.',
    acceptedLite: 'Você já aceitou os riscos deste porquinho.',
    continue: 'Continuar',
    checkHint: 'Marque a caixa para aceitar.',
    unavailablePro: 'A divulgação de riscos deste vault não está disponível agora. Tente mais tarde.',
    unavailableLite: 'Os riscos deste porquinho não estão disponíveis agora. Tente mais tarde.',
    ackFailed: 'Não foi possível registrar o aceite. Tente novamente.',
    updated: 'Atualizado',
    updatedA11y: 'Atualizado. {{title}}. {{body}}',
    cardA11y: '{{title}}. {{body}}',
  },
  sheet: {
    all: 'Tudo',
    available: 'Saldo disponível: {{amount}}',
    savedHere: 'Guardado neste porquinho: {{amount}}',
    vaultBalance: 'Saldo no vault: {{amount}}',
    backToWallet: 'O valor volta para a sua carteira.',
    lowApyPro: 'APY muito baixo hoje.',
    lowApyLite: 'A taxa é muito baixa hoje.',
    pillLowPro: 'APY muito baixo',
    pillLowLite: 'taxa muito baixa hoje',
    saveTitlePro: 'Depósito no vault {{symbol}}',
    saveTitleLite: 'Guardar no porquinho',
    withdrawTitlePro: 'Resgate do vault {{symbol}}',
    withdrawTitleLite: 'Tirar do porquinho',
    withdrawing: 'Tirando...',
    ok: 'Entendi',
    continue: 'Continuar',
    back: 'Voltar',
    swap: 'Fazer swap',
    confirm: 'Confirmar',
    confirmSavePro: 'Confirmar depósito',
    confirmWithdrawPro: 'Confirmar resgate',
    reservePro: 'Reserva mínima da conta ({{reserve}}) descontada do máximo.',
    reserveLite:
      'Deixamos {{reserve}} na carteira: é o mínimo que a rede exige para manter a sua conta. Você pode guardar até {{spendable}} de {{balance}}.',
    receivePro: 'Você recebe (estimado)',
    receiveLite: 'Você recebe cerca de',
    approvePro: 'Aprovar resgate',
    approveLite: 'Aprovar e tirar',
    stepAmount: 'Valor',
    stepReview: 'Revisar e aprovar',
    step: 'Passo {{step}} de {{total}} · {{label}}',
    yieldStart: 'Cerca de',
    yieldEnd: 'por ano',
  },
  /** Guardar e Tirar, por moeda e modo. */
  op: {
    amountIn: 'Valor em {{symbol}}',
    amountCoin: {
      USDC: 'Valor em dólar',
      EURC: 'Valor em euro',
      XLM: 'Valor em criptomoeda',
    },
    /** O bloqueio de tela: "código" no iPhone, "PIN" no Android. */
    lockIos: 'o código',
    lockAndroid: 'o PIN',
    auth: {
      proSaveTitle: 'Confirme o depósito...',
      proSaveCaption: 'Biometria ou bloqueio de tela para depositar {{amount}}',
      proWithdrawTitle: 'Confirme o resgate...',
      proWithdrawCaption: 'Biometria ou bloqueio de tela para resgatar {{amount}}',
      liteTitle: 'Confirme que é você...',
      liteSaveCaption: 'Use a biometria ou {{lock}} do aparelho para guardar {{amount}}',
      liteWithdrawCaption: 'Use a biometria ou {{lock}} do aparelho para tirar {{amount}}',
    },
    prompt: {
      proSave: {
        message: 'Confirme o depósito de {{amount}}',
        subtitle: 'Depósito no vault {{symbol}}',
        description: 'O valor sai da sua carteira para o vault.',
      },
      proWithdraw: {
        message: 'Confirme o resgate de {{amount}}',
        subtitle: 'Resgate do vault {{symbol}}',
        description: 'O valor volta para a sua carteira.',
      },
      liteSave: {
        message: 'Confirme para guardar {{amount}}',
        subtitle: 'Guardar no porquinho',
        description: 'O valor sai da sua carteira para o porquinho.',
      },
      liteWithdraw: {
        message: 'Confirme para tirar {{amount}}',
        subtitle: 'Tirar do porquinho',
        description: 'O valor volta para a sua carteira.',
      },
    },
    deviceLock: {
      iosPro: 'Ative o código do iPhone em Ajustes para autorizar a operação.',
      iosLite: 'Para continuar, ative o código do iPhone em Ajustes.',
      androidPro: 'Ative um bloqueio de tela no aparelho (PIN, padrão ou senha) para autorizar a operação.',
      androidLite: 'Para continuar, ative um bloqueio de tela no celular (PIN, padrão ou senha).',
    },
    preparing: {
      proTitle: 'Gerando transação...',
      proSave: 'Preparando depósito no vault',
      proWithdraw: 'Preparando resgate do vault',
      liteTitle: 'Preparando...',
      liteSave: 'Preparando para guardar no porquinho',
      liteWithdraw: 'Preparando para tirar do porquinho',
    },
    confirming: {
      pro: 'Aguardando inclusão no ledger',
      liteSave: 'Levando o valor para o porquinho',
      liteWithdraw: 'Enviando para a sua carteira',
    },
    slow: 'Está levando mais tempo que o normal. Seu dinheiro está seguro.',
    paused: {
      pro: 'Depósitos pausados neste vault. Resgates seguem disponíveis.',
      lite: 'Guardar mais neste porquinho está pausado por enquanto. Tirar continua disponível.',
    },
    unknownBalance: {
      pro: 'Não foi possível ler o saldo deste vault agora. Tente novamente.',
      lite: 'Não conseguimos ler o saldo deste porquinho agora. Isso costuma voltar em instantes.',
    },
    overBalance: {
      savePro: 'Valor acima do saldo disponível.',
      saveLite: 'Esse valor é maior que o seu saldo disponível.',
      withdrawPro: 'Valor acima do saldo no vault.',
      withdrawLite: 'Esse valor é maior que o guardado neste porquinho.',
    },
    success: {
      savePro: { title: 'Depósito confirmado', caption: 'Você depositou {{amount}} no vault.' },
      saveLite: { title: 'Valor guardado', caption: 'Você guardou {{amount}} no seu porquinho.' },
      withdrawPro: {
        title: 'Resgate confirmado',
        caption: 'Você resgatou cerca de {{amount}}. O valor está na sua carteira.',
      },
      withdrawLite: { title: 'Valor de volta na carteira', caption: 'Você tirou cerca de {{amount}} do porquinho.' },
    },
    signing: {
      pro: 'A assinatura da carteira falhou ou não respondeu a tempo. Nada foi enviado à rede. Tente novamente.',
      liteSave:
        'Não conseguimos concluir agora. Nada saiu da sua carteira. Verifique sua internet e tente de novo.',
      liteWithdraw:
        'Não conseguimos concluir agora. Nada saiu do porquinho. Verifique sua internet e tente de novo.',
    },
    network: 'Erro de conexão. Verifique sua internet e tente novamente.',
    session: 'Sessão expirada. Saia e entre novamente no app.',
    authFailed: 'Não foi possível confirmar sua identidade. Tente novamente.',
    saveErrors: {
      insufficientEurcPro: 'Saldo de EURC insuficiente na carteira.',
      insufficientEurcLite: 'Saldo insuficiente de euro na carteira.',
      insufficientXlmPro: 'Saldo de XLM insuficiente na carteira.',
      insufficientXlmLite: 'Saldo insuficiente de criptomoeda na carteira.',
      insufficientPro: 'Saldo de USDC insuficiente na carteira. Use "Depositar" para adicionar fundos.',
      insufficientLite: 'Saldo insuficiente na carteira. Deposite pelo botão "Depositar" antes de guardar.',
      pausedPro: 'Novos depósitos neste vault estão pausados.',
      risksPro: 'Antes do primeiro depósito, leia e aceite os riscos deste vault.',
      risksLite: 'Antes de guardar pela primeira vez, leia e aceite os riscos deste porquinho.',
      risksMissingPro: 'Depósitos indisponíveis: este vault ainda não tem divulgação de riscos publicada.',
      risksMissingLite: 'Guardar neste porquinho não está disponível agora. Tente mais tarde.',
      genericPro: 'Não foi possível processar o depósito. Tente novamente em instantes.',
      genericLite: 'Não foi possível guardar agora. Tente novamente em instantes.',
    },
    withdrawErrors: {
      insufficientPro:
        'O vault não conseguiu executar este resgate agora (saldo ou liquidez). Tente um valor menor ou mais tarde. Nada saiu do vault.',
      insufficientLite:
        'O porquinho não conseguiu liberar esse valor agora. Tente um valor menor ou volte mais tarde. Nada foi tirado.',
      genericPro: 'Não foi possível processar o resgate. Tente novamente em instantes.',
      genericLite: 'Não foi possível tirar agora. Tente novamente em instantes.',
    },
    noFunds: {
      pro: 'Sem saldo de {{symbol}} disponível na carteira. Use o swap para obter {{symbol}}.',
      liteCrypto: 'Você não tem criptomoeda disponível na carteira. A troca de moedas chega em breve.',
      liteCoin: 'Você não tem euro na carteira. A troca de moedas chega em breve.',
    },
    liquidity: {
      pro: 'Liquidez insuficiente no vault para este resgate agora. Tente um valor menor ou mais tarde. Nada saiu do vault.',
      lite: 'O porquinho não tem dinheiro livre suficiente para esse valor agora. Tente um valor menor ou volte mais tarde. Nada foi tirado.',
    },
    liquidityNote: {
      pro: 'Sem liquidez suficiente no vault, o resgate não é executado e nada sai do vault.',
      lite: 'Se o porquinho não tiver dinheiro livre suficiente agora, a operação não acontece e nada é tirado.',
    },
    failed: {
      savePro: 'A transação não foi concluída e nada saiu da sua carteira. Tente novamente.',
      saveLite: 'Não deu certo e nada saiu da sua carteira. Tente novamente.',
      withdrawPro: 'O resgate não foi concluído e nada saiu do vault. Tente novamente.',
      withdrawLite: 'Não deu certo e nada saiu do porquinho. Tente novamente.',
    },
    pendingTitle: 'Ainda confirmando',
    pending: {
      savePro:
        'Sem confirmação da rede ainda. A transação é atômica: ou o depósito entra no vault, ou nada sai da carteira. Pode fechar; confira o saldo antes de reenviar.',
      withdrawPro:
        'Sem confirmação da rede ainda. A transação é atômica: ou o resgate chega na carteira, ou nada sai do vault. Pode fechar; confira o saldo antes de reenviar.',
      saveLite:
        'Ainda não recebemos a confirmação da rede. Seu dinheiro não se perde: ou ele entra no porquinho, ou continua na sua carteira. Pode fechar; confira o saldo antes de tentar de novo.',
      withdrawLite:
        'Ainda não recebemos a confirmação da rede. Seu dinheiro não se perde: ou ele chega na sua carteira, ou continua no porquinho. Pode fechar; confira o saldo antes de tentar de novo.',
    },
    checking: 'Verificando a confirmação...',
    gaveUp: {
      pro: 'Sem resposta da rede até agora. Confira o saldo do vault e da carteira em alguns minutos.',
      lite: 'Não recebemos resposta até agora. Confira o saldo daqui a alguns minutos.',
    },
  },
} as const;
