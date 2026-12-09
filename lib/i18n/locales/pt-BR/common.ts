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
  pushActions: {
    deposit: 'Depositar',
    details: 'Ver detalhes',
    reply: 'Responder',
  },
} as const;
