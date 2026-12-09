/**
 * Depositar (e, nas próximas partes, Sacar) nos 4 países. Os textos são os do
 * Figma, grupo `depositar/` da coleção "Cadastro · país e idioma"; os que ele
 * não desenha estão marcados com "Fora do Figma".
 *
 * O que muda de país para país vai no contexto do i18next, pela forma de
 * pagamento: a chave sem sufixo é a do Pix (Brasil); `_spei` é o México,
 * `_transfers` a Argentina e `_pse` a Colômbia.
 */
export const ramp = {
  steps: {
    label: 'Passo {{step}} de {{total}} · {{name}}',
    amount: 'Valor',
    payer: 'Dados',
    confirm: 'Confirmar',
    pay: 'Pagar',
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
      sourceWarning: 'Pague de uma conta no seu nome. Se não, o dinheiro pode voltar para a conta de origem.',
      sourceWarning_spei:
        'Se o valor for outro ou a conta não estiver no seu nome, o dinheiro pode voltar para a conta de origem.',
      sourceWarning_transfers:
        'Se o valor for outro ou a conta não tiver o seu CUIT, o dinheiro pode voltar para a conta de origem.',
      sourceWarning_pse: 'Pague de uma conta no seu nome. Se não, o dinheiro pode voltar para a conta de origem.',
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
};
