/**
 * Passo extra da segunda forma do México (Figma 52c a 52p). Os textos são os
 * do Figma, grupo `mexico/` da coleção "Cadastro · país e idioma", e os do
 * cadastro que as telas repetem (`cadastro/`); os que ele não desenha estão
 * marcados com "Fora do Figma".
 */
export const extraStep = {
  progress: {
    tax: 'Etapa 1 de 3 · Dados fiscais',
    proof: 'Etapa 2 de 3 · Comprovante',
    selfie: 'Etapa 3 de 3 · Selfie',
  },

  // 52c
  intro: {
    title: 'Mais um passo para usar esta forma',
    subtitle: 'São 3 etapas. Leva cerca de 5 minutos.',
    tax: { title: 'Dados fiscais', detail: 'RFC e profissão' },
    proof: { title: 'Comprovante de endereço', detail: 'Conta de luz, extrato ou outro' },
    selfie: { title: 'Selfie', detail: 'Na tela do parceiro, com os termos dele' },
    note: 'Os documentos do seu cadastro já vão junto. Não precisa enviar de novo.',
    action: 'Começar',
  },

  // 52d
  rfc: {
    title: 'Seu RFC',
    subtitle: 'O registro fiscal do SAT. Ele precisa conferir com o seu nome.',
    label: 'RFC',
    hint: 'Os 10 primeiros vêm do seu CURP. Complete com os 3 últimos, a homoclave.',
    // Fora do Figma: sem o CURP do cadastro, o RFC vem vazio.
    hintEmpty: 'São 13 caracteres: 4 letras, 6 números e a homoclave.',
    // Fora do Figma: RFC fora do formato.
    invalid: 'Confira o RFC: são 4 letras, 6 números e a homoclave.',
    // O botão do aviso do RFC fora do formato, no envio.
    fix: 'Corrigir o RFC',
  },

  // 52n2: a correção do nome e do RFC recusados pelo SAT.
  fixData: {
    title: 'Corrija seus dados',
    subtitle: 'Como aparecem no seu CURP e no SAT.',
    action: 'Enviar de novo',
  },

  // 52e
  occupation: {
    title: 'Sua profissão',
    search: 'Buscar profissão',
    // Fora do Figma: busca sem resultado e lista que não carregou.
    empty: 'Nenhuma profissão encontrada.',
    failed: 'Não deu para carregar a lista. Tente de novo em instantes.',
    retry: 'Tentar de novo',
  },

  // 52f e 52g
  proof: {
    title: 'Comprovante de endereço',
    subtitle: 'Em seu nome, emitido nos últimos 90 dias e com o endereço completo.',
    types: {
      UTILITY_BILL: 'Conta de luz, água, gás ou internet',
      BANK_STATEMENT: 'Extrato bancário ou de cartão',
      TAX_BILL: 'Cobrança de imposto, como o predial',
      EMPLOYMENT_CERTIFICATE: 'Comprovante de emprego',
      PROPERTY_DEED: 'Escritura do imóvel',
      INVOICE: 'Fatura em seu nome',
    },
    sending: 'Enviando seus dados',
    // Fora do Figma: o envio não passou.
    failed: 'Não deu para enviar seus dados. Tente de novo em instantes.',
  },

  // 52h a 52k
  selfie: {
    title: 'Agora, a selfie',
    subtitle:
      'É feita numa tela do nosso parceiro, em espanhol. Lá você também aceita os termos dele.',
    light: 'Lugar bem iluminado',
    face: 'Rosto inteiro na tela',
    accessories: 'Sem óculos escuros, boné ou máscara',
    note: 'A selfie vai direto para o parceiro. O PigFi não recebe a imagem.',
    action: 'Abrir a tela do parceiro',
    window: {
      title: 'Selfie e termos',
      footer: 'Ao terminar, feche esta janela para voltar ao PigFi.',
    },
    denied: {
      title: 'Acesso à câmera desativado',
      message:
        'A selfie precisa ser feita na hora, pela câmera. Ative o acesso à câmera para o PigFi nos Ajustes do celular.',
      action: 'Abrir Ajustes',
    },
    failed: {
      title: 'Não deu para abrir a tela do parceiro',
      message: 'Nada se perdeu. Tente de novo em instantes.',
      action: 'Tentar de novo',
    },
  },

  // 52l a 52o
  status: {
    title: 'Passo extra',
    review: {
      title: 'Passo extra em análise',
      subtitle:
        'Avisamos quando ficar pronto. Enquanto isso, a forma que você já usa continua funcionando.',
      action: 'Continuar com a forma atual',
    },
    timeline: {
      sent: 'Enviado',
      review: 'Em análise',
      inProgress: 'Em andamento',
      done: 'Concluída',
      result: 'Resultado',
      notified: 'Você será notificado',
      rejected: 'Não aprovado',
    },
    items: {
      tax: 'Dados fiscais',
      proof: 'Comprovante de endereço',
      selfie: 'Selfie',
      sent: 'Enviado',
    },
    approved: 'Passo extra aprovado. Estes são os valores da nova forma.',
    reasonTitle: 'Motivo da recusa',
    // Fora do Figma: a recusa do documento, que vai pelo atendimento.
    support: 'Fale com o atendimento',
    kept: 'As demais informações do cadastro foram mantidas.',
    fix: {
      // 52n: o nome ou o RFC não conferem com o SAT.
      taxId: {
        title: 'Confira seu nome e seu RFC',
        nameSent: 'Nome enviado',
        sent: 'RFC enviado',
        reason: 'O nome ou o RFC não conferem com o SAT.',
        hint: 'Confira se o nome está completo, com os dois sobrenomes, e os 3 últimos caracteres do RFC.',
        action: 'Corrigir os dados',
      },
      // Fora do Figma: o 52n só desenha o nome e o RFC; os outros itens seguem o molde dele.
      occupation: {
        title: 'Verifique sua profissão',
        reason: 'O parceiro pediu para confirmar a sua profissão.',
        hint: 'Escolha a que mais se aproxima do que você faz.',
        action: 'Escolher a profissão',
      },
      addressProof: {
        title: 'Envie outro comprovante',
        reason: 'O comprovante de endereço não foi aceito.',
        hint: 'Ele precisa estar em seu nome, ter sido emitido nos últimos 90 dias e mostrar o endereço completo.',
        action: 'Enviar outro comprovante',
      },
      selfie: {
        title: 'Faça a selfie de novo',
        reason: 'A selfie não foi aceita.',
        hint: 'Num lugar bem iluminado, com o rosto inteiro na tela.',
        action: 'Fazer a selfie de novo',
      },
      // Sem reenvio pelo app por enquanto: o atendimento ajuda (backlog).
      document: {
        title: 'Verifique seu documento',
        reason: 'O parceiro não aceitou a foto do documento.',
        hint: 'Fale com o atendimento para enviar o documento de novo.',
      },
      redo: {
        title: 'Refaça o passo extra',
        reason: 'O parceiro pediu os dados de novo.',
        hint: 'Confira cada etapa antes de enviar.',
        action: 'Refazer o passo extra',
      },
    },
    final: {
      title: 'Segunda forma não liberada',
      subtitle: 'O parceiro não aprovou o passo extra.',
      nextTitle: 'Próximos passos',
      next: 'A outra forma sai da comparação. Depósitos e saques seguem pela forma que você já usa.',
      action: 'Entendi',
    },
    // Fora do Figma: a situação não chegou.
    failed: 'Não deu para ver a situação do passo extra. Tente de novo em instantes.',
    retry: 'Tentar de novo',
  },

  // 52p
  leave: {
    title: 'Sair do passo extra?',
    message: 'Seu progresso será salvo. Você poderá continuar de onde parou.',
    stay: 'Continuar',
    exit: 'Sair',
  },
};
