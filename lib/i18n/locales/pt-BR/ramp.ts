/**
 * Depositar e Sacar nos 4 países. Os textos são os do Figma, grupos
 * `depositar/` e `sacar/` da coleção "Cadastro · país e idioma"; os que ele
 * não desenha estão marcados com "Fora do Figma".
 *
 * O que muda de país para país vai no contexto do i18next, pela forma de
 * pagamento: a chave sem sufixo é a do Pix (Brasil); `_spei` é o México e
 * `_transfers` a Argentina; a Colômbia é `_pse` no depósito e `_ach_cop` no
 * saque.
 */
export const ramp = {
  steps: {
    label: 'Passo {{step}} de {{total}} · {{name}}',
    amount: 'Valor',
    payer: 'Dados',
    confirm: 'Confirmar',
    pay: 'Pagar',
    authorize: 'Autorizar',
  },

  deposit: {
    title: 'Depositar com Pix',
    title_spei: 'Depositar com SPEI',
    title_transfers: 'Depositar por transferência',
    title_pse: 'Depositar com PSE',
    // 50n: aberto pelo Histórico.
    titleOf: 'Depósito de {{amount}}',
    intro: 'Pelo Pix, você tem acesso ao dólar digital.',
    intro_spei: 'Pelo SPEI, você tem acesso ao dólar digital.',
    intro_transfers: 'Com uma transferência, você tem acesso ao dólar digital.',
    intro_pse: 'Pelo PSE, você tem acesso ao dólar digital.',

    // 50b a 50d.
    amountLabel: 'Valor em dólar',
    range: 'De {{min}} a {{max}} por depósito',
    belowMin: 'O mínimo é {{amount}}.',
    // Fora do Figma: o mesmo aviso, acima do limite.
    aboveMax: 'O máximo é {{amount}}.',
    continue: 'Continuar',
    quoting: 'Consultando…',
    // Fora do Figma: a carteira ainda não recebe o dólar digital do parceiro.
    authPrompt: 'Confirme para receber o depósito',
    authDescription: 'Autorize sua carteira a receber o dólar digital.',
    // Fora do Figma: a cotação falhou no passo do valor ou dos dados (o 50t
    // é o da confirmação).
    quoteFailed: 'Não deu para preparar o depósito agora. Tente de novo em instantes.',

    // 50e e 50e2: só na Colômbia.
    payer: {
      intro: 'Para pagar com PSE, informe o banco de onde sai o dinheiro e um celular.',
      bank: 'Banco',
      bankPlaceholder: 'Selecione seu banco',
      phone: 'Celular',
      phonePlaceholder: '+57 300 123 4567',
      note: 'A conta precisa estar em seu nome.',
      // Fora do Figma: o que o backend recusa.
      phoneInvalid: 'Confira o celular: são 10 números depois do +57.',
      bankInvalid: 'Escolha o banco de onde sai o dinheiro.',
      pickerTitle: 'Selecione seu banco',
      search: 'Buscar banco',
      // Fora do Figma: a busca sem resultado.
      empty: 'Nenhum banco com esse nome.',
    },

    // 50f, 50h e 50t.
    confirm: {
      intro: 'Confira antes de gerar o código Pix.',
      intro_spei: 'Confira antes de ver os dados para transferir.',
      intro_transfers: 'Confira antes de ver os dados para transferir.',
      intro_pse: 'Confira antes de ir para o pagamento com PSE.',
      summary: 'Resumo',
      youPay: 'Você paga',
      youGet: 'Você recebe',
      arrives: 'Chega em',
      fees: 'Câmbio e taxas',
      // 50f2 e 51c2: o México com duas formas.
      otherRoute: 'Outra forma disponível',
      compare: 'Comparar',
      validUntil: 'Cotação válida até {{time}}',
      cta: 'Gerar código Pix',
      cta_spei: 'Ver dados para transferir',
      cta_transfers: 'Ver dados para transferir',
      cta_pse: 'Continuar para o PSE',
      back: 'Voltar',
      expired: 'A cotação venceu. Atualize para ver os valores de agora.',
      refresh: 'Atualizar cotação',
      failed: 'Não deu para gerar o código agora. Tente de novo em instantes.',
      failed_spei: 'Não deu para preparar o depósito agora. Tente de novo em instantes.',
      failed_transfers: 'Não deu para preparar o depósito agora. Tente de novo em instantes.',
      failed_pse: 'Não deu para preparar o depósito agora. Tente de novo em instantes.',
    },

    // 50g.
    fees: {
      title: 'Câmbio e taxas',
      rate: 'Câmbio',
      providerFee: 'Taxa do parceiro',
      pigfiFee: 'Taxa do PigFi',
      inRate: 'Já no câmbio',
      limit: 'Limite por depósito',
      limitValue: '{{min}} a {{max}}',
      time: 'Prazo',
      commercial: 'Câmbio comercial agora: {{rate}}.',
      back: 'Voltar',
    },

    // "Chega em" e "Prazo". Fora do Figma, além de "Poucos minutos": o prazo
    // maior que a configuração pode trazer.
    arrival: {
      soon: 'Poucos minutos',
      minutes_one: 'Até {{count}} minuto',
      minutes_other: 'Até {{count}} minutos',
      hours_one: 'Até {{count}} hora',
      hours_other: 'Até {{count}} horas',
      days_one: 'Até {{count}} dia útil',
      days_other: 'Até {{count}} dias úteis',
    },

    // 50i.
    preparing: 'Preparando seu código Pix…',
    preparing_spei: 'Preparando os dados para transferir…',
    preparing_transfers: 'Preparando os dados para transferir…',
    preparing_pse: 'Preparando o pagamento com PSE…',

    // 50j a 50n2.
    pay: {
      instruction: 'Copie o código e pague no app do seu banco.',
      instruction_spei: 'Transfira o valor exato para a CLABE abaixo, de uma conta no seu nome.',
      instruction_transfers: 'Transfira o valor exato para a conta abaixo, de uma conta no seu CUIT.',
      instruction_pse: 'O pagamento é feito na página do seu banco. Ao terminar, volte para o PigFi.',
      title: 'Pague com Pix',
      title_spei: 'Dados para a transferência',
      title_transfers: 'Dados para a transferência',
      title_pse: 'Pagamento com PSE',
      destination: 'Código Pix',
      destination_spei: 'CLABE',
      destination_transfers: 'CBU',
      destination_pse: 'Banco',
      amount: 'Valor',
      amount_spei: 'Valor exato',
      amount_transfers: 'Valor exato',
      amount_pse: 'Valor',
      // 50k2: a segunda forma do México.
      reference: 'Referência',
      bank: 'Banco',
      recipient: 'Favorecido',
      sourceWarning: 'Pague de uma conta no seu nome. Se não, o dinheiro pode voltar para a conta de origem.',
      sourceWarning_spei:
        'Se o valor for outro ou a conta não estiver no seu nome, o dinheiro pode voltar para a conta de origem.',
      sourceWarning_transfers:
        'Se o valor for outro ou a conta não tiver o seu CUIT, o dinheiro pode voltar para a conta de origem.',
      sourceWarning_pse: 'Pague de uma conta no seu nome. Se não, o dinheiro pode voltar para a conta de origem.',
      sourceAccount:
        'Transfira da sua conta final {{ending}}, com o valor exato e a referência. Se algo for diferente, o dinheiro volta.',
      deadline: 'Pague até as {{time}}.',
      qrAlternative: 'Ou use o Pix copia e cola:',
      // Fora do Figma: para o leitor de tela.
      qrLabel: 'QR Code do Pix',
      copyPix: 'Copiar código Pix',
      copied: 'Copiado!',
      // Fora do Figma: o botão de copiar de cada linha, para o leitor de tela.
      copyField: 'Copiar {{field}}',
      waiting: 'Esperando o pagamento. Pode fechar: o depósito fica no Histórico.',
      waitingShort: 'Esperando o pagamento',
      goToBank: 'Ir para o banco',
      bankPage: {
        openInBrowser: 'Abrir no navegador',
        footer: 'Ao terminar o pagamento, feche esta janela para voltar ao PigFi.',
        loading: 'Página do seu banco',
        // Fora do Figma: para o leitor de tela.
        close: 'Fechar a página do banco',
      },
    },

    // 50o a 50t3.
    status: {
      processing: {
        title: 'Recebemos seu pagamento',
        caption: 'Convertendo em dólar digital. Leva poucos minutos.',
      },
      completed: {
        title: 'Depósito concluído',
        caption: '{{amount}} já está na sua carteira.',
      },
      onHold: {
        title: 'Depósito em análise',
        caption: 'O parceiro de pagamentos está conferindo. Não precisa fazer nada: avisamos quando terminar.',
      },
      notReceived: {
        title: 'O pagamento não chegou',
        caption: 'O código Pix venceu antes do pagamento. Nada foi cobrado.',
        caption_spei: 'O prazo para pagar terminou antes do pagamento. Nada foi cobrado.',
        caption_transfers: 'O prazo para pagar terminou antes do pagamento. Nada foi cobrado.',
        caption_pse: 'O prazo para pagar terminou antes do pagamento. Nada foi cobrado.',
        cta: 'Fazer outro depósito',
      },
      failed: {
        title: 'Não deu para concluir o depósito',
        caption: 'Fale com o atendimento para resolver.',
      },
      refunded: {
        title: 'O valor voltou para sua conta',
        caption: 'O pagamento foi devolvido para a conta de onde saiu.',
      },
      unavailable: {
        title: 'Depósito indisponível agora',
        caption: 'O depósito com Pix está fora do ar por enquanto. Tente mais tarde.',
        caption_spei: 'O depósito com SPEI está fora do ar por enquanto. Tente mais tarde.',
        caption_transfers: 'O depósito por transferência está fora do ar por enquanto. Tente mais tarde.',
        caption_pse: 'O depósito com PSE está fora do ar por enquanto. Tente mais tarde.',
      },
      rejected: {
        title: 'O depósito não foi aceito',
        caption: 'Fale com o atendimento para entender o motivo.',
      },
      support: 'Falar com o atendimento',
      close: 'Fechar',
    },
  },

  withdraw: {
    title: 'Sacar com Pix',
    title_spei: 'Sacar com SPEI',
    title_transfers: 'Sacar por transferência',
    title_ach_cop: 'Sacar por transferência',

    // 51a e 51b.
    available: 'Saldo disponível: {{balance}} · mínimo {{min}}',
    receivesIn: 'Recebe em',
    aboveBalance: 'O valor é maior que o seu saldo.',
    // Fora do Figma: a cotação falhou no passo do valor.
    quoteFailed: 'Não deu para preparar o saque agora. Tente de novo em instantes.',
    // A conta do cadastro, como no Figma ("CPF · 123.456.789-09").
    account: {
      pix: '{{type}} · {{key}}',
      pixTypes: {
        cpf: 'CPF',
        email: 'E-mail',
        phone: 'Celular',
        evp: 'Chave aleatória',
      },
      clabe: 'CLABE · {{clabe}}',
      transfers: '{{type}} · {{account}}',
      transfersTypes: {
        CBU: 'CBU',
        CVU: 'CVU',
        ALIAS: 'Alias',
      },
      achCop: '{{bank}} · {{kind}} · {{last}}',
      kinds: {
        saving: 'Poupança',
        checking: 'Corrente',
      },
      // Fora do Figma: cadastro antigo, sem os dados da conta guardados.
      unknown: 'Chave Pix do cadastro',
      unknown_spei: 'CLABE do cadastro',
      unknown_transfers: 'Conta do cadastro',
      unknown_ach_cop: 'Conta do cadastro',
    },

    // 51c, 51d e 51m.
    confirm: {
      intro: 'Confira antes de sacar.',
      youSend: 'Você envia',
      youGet: 'Você recebe',
      cta: 'Confirmar saque',
      // Fora do Figma: o aviso da 50t, no saque.
      failed: 'Não deu para preparar o saque agora. Tente de novo em instantes.',
    },
    limit: 'Limite por saque',

    // 51e e 51f.
    preparing: 'Preparando seu saque…',
    authorizing: 'Confirme com sua biometria…',
    authorizingCaption: 'Use a biometria ou o bloqueio de tela para autorizar.',
    // Fora do Figma: o pedido do sistema.
    authPrompt: 'Confirme o saque',
    authDescription: 'Autorize o saque de {{amount}}.',

    // 51g a 51n.
    status: {
      processing: {
        title: 'Enviando seu saque',
        soon: 'Chega na sua conta em poucos minutos.',
        // Fora do Figma, além de minutos e 1 dia útil: o prazo que a
        // configuração pode trazer.
        minutes_one: 'Chega na sua conta em até {{count}} minuto.',
        minutes_other: 'Chega na sua conta em até {{count}} minutos.',
        hours_one: 'Chega na sua conta em até {{count}} hora.',
        hours_other: 'Chega na sua conta em até {{count}} horas.',
        days_one: 'Chega na sua conta em até {{count}} dia útil.',
        days_other: 'Chega na sua conta em até {{count}} dias úteis.',
      },
      completed: {
        title: 'Saque concluído',
        caption: '{{amount}} foram enviados para a sua conta.',
      },
      onHold: {
        title: 'Saque em análise',
        caption: 'O parceiro de pagamentos está conferindo. Não precisa fazer nada: avisamos quando terminar.',
      },
      bankRejected: {
        title: 'O banco recusou o saque',
        caption: 'Confira os dados da sua conta de saque e tente de novo.',
        cta: 'Conferir conta de saque',
      },
      failed: {
        title: 'Não deu para concluir o saque',
        caption: 'Fale com o atendimento para resolver.',
      },
      refunded: {
        title: 'O valor voltou para a sua carteira',
        caption: 'O saque não foi concluído. Os {{amount}} estão de volta na sua carteira.',
      },
      expired: {
        title: 'Saque cancelado',
        caption: 'O saque não foi confirmado em 24 horas. Nada saiu da sua carteira.',
        cta: 'Fazer outro saque',
      },
      // Fora do Figma: o saque aberto pelo Histórico (25k) que parou antes da
      // assinatura e ainda não venceu.
      unconfirmed: {
        title: 'Saque não confirmado',
        caption: 'Se não for confirmado em 24 horas, ele é cancelado. Nada saiu da sua carteira.',
      },
      noAccount: {
        title: 'Falta a conta para receber',
        caption: 'Para sacar, cadastre a chave Pix que vai receber o dinheiro.',
        caption_spei: 'Para sacar, cadastre a CLABE que vai receber o dinheiro.',
        caption_transfers: 'Para sacar, cadastre o CBU, CVU ou alias que vai receber o dinheiro.',
        caption_ach_cop: 'Para sacar, cadastre a conta bancária que vai receber o dinheiro.',
        cta: 'Cadastrar conta',
      },
      // Fora do Figma: os avisos 50t2 e 50t3 do Depositar, no saque.
      unavailable: {
        title: 'Saque indisponível agora',
        caption: 'O saque com Pix está fora do ar por enquanto. Tente mais tarde.',
        caption_spei: 'O saque com SPEI está fora do ar por enquanto. Tente mais tarde.',
        caption_transfers: 'O saque por transferência está fora do ar por enquanto. Tente mais tarde.',
        caption_ach_cop: 'O saque por transferência está fora do ar por enquanto. Tente mais tarde.',
      },
      rejected: {
        title: 'O saque não foi aceito',
        caption: 'Fale com o atendimento para entender o motivo.',
      },
    },

    // 51o: como sacar, só no Pro.
    method: {
      title: 'Sacar',
      label: 'Pix (BRL)',
      label_spei: 'SPEI (MXN)',
      label_transfers: 'Transferência (ARS)',
      label_ach_cop: 'Transferência (COP)',
      description: 'Receba na sua conta pelo Pix',
      description_spei: 'Receba na sua conta pelo SPEI',
      description_transfers: 'Receba na sua conta por transferência',
      description_ach_cop: 'Receba na sua conta por transferência',
      approved: 'Aprovado',
      transfer: 'Transferir para outra carteira',
      transferDescription: 'Envie USDC para outro endereço da rede',
    },
  },

  // Histórico (25j): a forma de cada depósito e saque e o filtro do país. O
  // resto da tela segue em português até o app inteiro em espanhol.
  // 52a, 52a2 e 52b: as duas formas do México lado a lado.
  compare: {
    title: 'Formas de depositar',
    title_withdraw: 'Formas de sacar',
    intro: 'As duas usam o SPEI. O que muda é o parceiro que faz a conversão.',
    inUse: 'Em uso',
    other: 'Outra',
    partner: 'Parceiro',
    limits: 'Limites',
    kyc: 'Cadastro',
    kycDone: 'Feito',
    kycPending: 'Pede mais um passo',
    afterExtraStep: 'Aparecem depois do passo extra',
    best: 'Usamos a que rende mais pelo mesmo valor.',
    useOther: 'Usar a outra forma',
    extraStepNote:
      'O passo extra pede RFC, profissão, comprovante de endereço e selfie. Leva cerca de 5 minutos.',
    extraStep: 'Fazer o passo extra',
  },

  history: {
    deposit: 'Depósito via Pix',
    deposit_spei: 'Depósito via SPEI',
    deposit_transfers: 'Depósito por transferência',
    deposit_pse: 'Depósito via PSE',
    withdraw: 'Saque via Pix',
    withdraw_spei: 'Saque via SPEI',
    withdraw_transfers: 'Saque por transferência',
    withdraw_ach_cop: 'Saque por transferência',
    // Fora do Figma: o modo Pro, como o "On-ramp via Pix" de antes.
    depositPro: 'On-ramp via Pix',
    depositPro_spei: 'On-ramp via SPEI',
    depositPro_transfers: 'On-ramp por transferência',
    depositPro_pse: 'On-ramp via PSE',
    withdrawPro: 'Off-ramp via Pix',
    withdrawPro_spei: 'Off-ramp via SPEI',
    withdrawPro_transfers: 'Off-ramp por transferência',
    withdrawPro_ach_cop: 'Off-ramp por transferência',
    // O filtro, pela forma de depósito do país.
    filter: 'Pix',
    filter_spei: 'SPEI',
    filter_transfers: 'Depósitos e saques',
    filter_pse: 'Depósitos e saques',
    // Fora do Figma, menos o do Pix (o de antes).
    empty: 'Você ainda não depositou nem sacou via Pix.',
    empty_spei: 'Você ainda não depositou nem sacou via SPEI.',
    empty_transfers: 'Você ainda não depositou nem sacou.',
    empty_pse: 'Você ainda não depositou nem sacou.',
    processing: 'Processando',
    // Fora do Figma: as outras situações da linha.
    waiting: 'Esperando o pagamento',
    unconfirmed: 'Não confirmado',
    failed: 'Falhou',
    refunded: 'Devolvido',
    // Fora do Figma: a operação aberta pelo Histórico enquanto os detalhes chegam.
    loading: 'Carregando…',
    loadError: {
      title: 'Não foi possível carregar',
      caption: 'Tente de novo em instantes.',
    },
  },
};
