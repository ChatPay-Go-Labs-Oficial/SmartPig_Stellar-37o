/**
 * Perfil: a tela, Gerenciar conta, Preferências, Notificações, o cabeçalho com
 * o nível, o modo Pro, o nome de usuário, a exclusão de conta e os avisos no
 * celular (canais do Android e botões).
 */
export const profile = {
  screen: {
    /** Nome no cabeçalho quando a conta ainda não tem nome. */
    fallbackName: 'Seu porquinho',
    statSaved: 'Guardado',
    statWallet: 'Na carteira',
    groupAccount: 'Conta',
    groupApp: 'App',
    username: 'Nome de usuário',
    usernameCreate: 'Criar',
    preferences: 'Preferências',
    manageAccount: 'Gerenciar conta',
    signOut: 'Sair',
    signOutTitle: 'Sair da conta',
    signOutText: 'Tem certeza que deseja sair? Você precisará reconectar sua carteira.',
    signingOut: 'Saindo...',
    cancel: 'Cancelar',
  },
  header: {
    xpMax: '{{tier}} · Nível máximo atingido',
    xpNext: '{{tier}} · {{xp}} XP para o Nível {{level}}',
    levelA11y: 'Nível {{level}}. Ver seu nível',
    openLevelA11y: 'Ver seu nível',
    levelPill: 'Nível {{level}}',
    levelPillEmpty: 'Nível —',
    verifiedA11y: 'Identidade verificada',
    since: '{{pig}} · desde {{since}}',
  },
  account: {
    title: 'Gerenciar conta',
    deleteTitle: 'Excluir conta',
    deleteText:
      'Antes de excluir, saque todo o saldo da carteira e dos porquinhos. Essa ação não pode ser desfeita.',
    deleteHint:
      'Sair da conta encerra a sessão neste aparelho e você entra de novo quando quiser. Excluir apaga seus dados e não tem volta.',
    deleteButton: 'Excluir conta',
  },
  preferences: {
    title: 'Preferências',
    mode: 'Modo do app',
    modePro: 'Você está no modo Pro: endereços, transações e termos técnicos ficam à vista.',
    modeLite:
      'Modo simples, do jeito que a maioria usa. Ative o Pro quando quiser ver os detalhes técnicos.',
    notifications: 'Notificações',
    notificationsOn: 'Ligadas',
    notificationsOff: 'Desligadas',
  },
  notifications: {
    title: 'Notificações',
    enableTitle: 'Ative neste aparelho',
    enableText: 'Para os avisos chegarem a este aparelho.',
    enable: 'Ativar notificações',
    blockedTitle: 'Bloqueadas nos ajustes',
    blockedText: 'Libere o PigFi nos ajustes do aparelho para receber os avisos.',
    openSettings: 'Abrir ajustes',
    alerts: 'Avisos',
    transactions: 'Movimentações',
    transactionsText: 'Pix, envios e presentes',
    updates: 'Atualizações do app',
    updatesText: 'Versões novas do PigFi',
    marketing: 'Novidades',
    marketingText: 'Lançamentos e dicas',
    privacy: 'Privacidade',
    showDetails: 'Mostrar valores',
    showDetailsText: 'E quem enviou o dinheiro',
    privacyNote:
      'Desligado, o aviso não mostra o valor nem quem enviou. Fica mais discreto na tela bloqueada.',
    saveError: 'Não foi possível salvar a mudança. Tente de novo.',
    loadError: 'Não foi possível carregar suas notificações.',
    retry: 'Tentar novamente',
  },
  permission: {
    title: 'Deseja receber as notificações do PigFi?',
    text: 'Dá para mudar quando quiser, em Preferências.',
    enable: 'Ativar notificações',
    notNow: 'Agora não',
  },
  pro: {
    title: 'Ativar o modo Pro?',
    intro: 'O modo Pro mostra a engrenagem por trás do PigFi. Você passa a ver:',
    items: {
      address: 'O endereço completo da sua conta na rede',
      receipt: 'O comprovante de cada transação',
      transfer: 'Envio direto para outra conta, sem passar pelo Pix',
      precision: 'Números com precisão completa, e termos como APY e cotas',
      assets: 'Todas as moedas e a troca de moedas, sem esperar a liberação',
    },
    footnote:
      'Nada muda no seu dinheiro nem na sua conta, só no que aparece e no que fica disponível. Você pode voltar para o modo simples quando quiser, aqui no Perfil.',
    confirm: 'Ativar modo Pro',
    notNow: 'Agora não',
  },
  username: {
    title: 'Nome de usuário',
    intro: 'Com um nome de usuário, seus amigos do PigFi encontram você para enviar dinheiro.',
    label: 'Escolha seu nome de usuário',
    placeholder: 'seu.nome',
    rule: 'De 3 a 20 caracteres: letras minúsculas, números, ponto ou sublinhado. Comece com uma letra.',
    permanent: 'Depois de criado, o nome de usuário não pode ser trocado.',
    createError: 'Não foi possível criar agora. Tente de novo.',
    create: 'Criar nome de usuário',
    clear: 'Limpar',
    noSpaces: 'Sem espaços nem letras maiúsculas.',
    letterFirst: 'Comece com uma letra.',
    allowed: 'Use só letras minúsculas, números, ponto ou sublinhado.',
    tooLong: 'Use no máximo 20 caracteres.',
    checking: 'Verificando se está disponível...',
    available: '@{{name}} está disponível',
    taken: 'Já está em uso.',
    checkError: 'Não foi possível verificar. Confira sua conexão e tente de novo.',
    created: 'Nome de usuário criado',
    createdText: 'Agora seus amigos do PigFi encontram você por @{{name}}.',
    existingText: 'Seus amigos do PigFi encontram você por este nome. Ele não pode ser trocado.',
  },
  deletion: {
    title: 'Excluir minha conta',
    step: 'Passo {{n}} de 3 · {{label}}',
    steps: {
      check: 'Verificação',
      consent: 'O que acontece',
      confirm: 'Confirmar',
    },
    consents: {
      dataRetention: {
        title: 'Seus registros de operações continuam guardados por cinco anos',
        detail:
          'Valores, datas e comprovantes ficam sem nenhum vínculo com você. A lei obriga a guardar por esse prazo, e nosso parceiro de pagamentos mantém os registros da verificação de identidade pelo mesmo motivo.',
      },
      onchainHistoryPublic: {
        title: 'Seu histórico na rede é público e permanente',
        detail:
          'Suas transações continuam visíveis na rede, que é pública e não depende do PigFi. A carteira é arquivada pelo provedor e desvinculada de você.',
      },
      irreversible: {
        title: 'A exclusão é imediata e não pode ser desfeita',
        detail:
          'Assim que você confirmar, a conta é encerrada na rede e seus dados são apagados. Não existe forma de voltar atrás nem de recuperar o que foi apagado.',
      },
    },
    startError: 'Não foi possível iniciar a exclusão agora. Tente de novo em alguns instantes.',
    promptTitle: 'Confirmar exclusão da conta',
    promptSubtitle: 'Esta ação não pode ser desfeita',
    promptCancelled: 'Confirmação cancelada.',
    finishError: 'Não foi possível concluir a exclusão. Nada foi apagado — tente de novo.',
    checking: 'Verificando sua conta...',
    checkError: 'Não conseguimos verificar sua conta',
    checkErrorText: 'Tente de novo em alguns instantes.',
    blockersIntro:
      'Resolva os pontos abaixo primeiro. Eles existem para o seu dinheiro não se perder.',
    ready: 'Sua conta pode ser excluída',
    readyText: 'Não encontramos dinheiro parado nem operação em andamento.',
    continue: 'Continuar',
    checkAgain: 'Verificar de novo',
    preparing: 'Preparando...',
    running: 'Encerrando sua conta...',
    runningText: 'Removendo seus dados.',
    done: 'Conta excluída',
    doneText: 'Até uma próxima.',
    erased:
      'Serão apagados seu nome, e-mail, CPF, documentos, chave Pix e os dados da sua verificação de identidade.',
    residuals: 'Valores residuais',
    residualsLimit: 'Valores abaixo de ${{amount}} serão perdidos ao excluir a conta.',
    residualSwept: '${{amount}} na sua conta',
    residualLostLite: '${{amount}} guardados nos porquinhos',
    residualLostPro: '${{amount}} guardados nos vaults',
    hideDetail: 'Esconder detalhe',
    showDetail: 'Ver detalhe',
    /** Palavra que a pessoa digita para confirmar. */
    confirmWord: 'EXCLUIR',
    confirmInstruction: 'Digite {{word}} para confirmar. Depois disso não há volta.',
    confirmButton: 'Excluir minha conta',
    back: 'Voltar',
    cta: {
      withdrawVaultLite: 'Resgatar deste porquinho',
      withdrawVaultPro: 'Sacar do vault',
      withdrawWalletLite: 'Tirar da conta',
      withdrawWalletPro: 'Sacar da carteira',
      gifts: 'Ver meus presentes',
      ramp: 'Abrir',
    },
  },
  /** Canais do Android: aparecem nos ajustes de notificação do aparelho. */
  channels: {
    movimentacoes: {
      name: 'Movimentações',
      description: 'Depósitos, saques, envios, recebimentos e presentes',
    },
    conta: {
      name: 'Conta e segurança',
      description: 'Verificação de identidade e mudanças na conta',
    },
    'chama-trilha': {
      name: 'Chama e Trilha',
      description: 'Lembretes da Chama, lições e níveis',
    },
    novidades: {
      name: 'Novidades',
      description: 'Lançamentos e dicas do PigFi',
    },
  },
} as const;
