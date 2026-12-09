/** Textos compartilhados entre telas: ações, rótulos de campo e acessibilidade. */
export const common = {
  actions: {
    continue: 'Continuar',
    back: 'Voltar',
    close: 'Fechar',
  },
  fields: {
    /** Ao lado do rótulo de campo que pode ficar vazio (Figma: Complemento). */
    optional: '(opcional)',
  },
  /** Botões dos avisos do cadastro no celular (Figma 43y). */
  dates: {
    /** Título do grupo no Histórico quando o item não tem data. */
    none: 'Sem data',
  },
  /** Pedido de confirmação com a biometria ou o PIN do aparelho (lib/security/biometrics.ts). */
  biometrics: {
    cancel: 'Cancelar',
    noDeviceLock: 'Ative o bloqueio de tela do aparelho para continuar.',
    failed: 'Não foi possível confirmar sua identidade. Tente novamente.',
    unavailable: 'Biometria indisponível no momento. Tente novamente.',
  },
  pushActions: {
    deposit: 'Depositar',
    details: 'Ver detalhes',
    reply: 'Responder',
  },
} as const;
