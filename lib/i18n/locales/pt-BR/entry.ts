/** Entrada no app: login (Figma 02 e 03) e as telas de bloqueio da abertura. */
export const entry = {
  /** "Pequenos hábitos, um universo de possibilidades", com "universo" em roxo. */
  slogan: {
    start: 'Pequenos hábitos,\num ',
    highlight: 'universo',
    end: ' de possibilidades',
  },
  tagline: 'Guarde em dólar, veja crescer.',
  continueWith: 'Continuar com {{provider}}',
  passkey: 'Conectar com Passkey',
  connecting: 'Conectando...',
  entering: 'Entrando...',
  legal: {
    start: 'Ao continuar, você aceita os ',
    terms: 'Termos de uso',
    middle: ' e a ',
    privacy: 'Política de privacidade',
    end: '.',
  },
  errors: {
    notConfigured: 'Login indisponível: configuração Privy ausente neste build.',
    failedWith: 'Login indisponível: {{detail}}',
    failedDefault: 'não foi possível inicializar o Privy.',
    unavailable: 'Login indisponível no momento.',
    preparing: 'Preparando o login. Tente de novo em instantes.',
    restoreFailed: 'Sua conta {{provider}} foi conectada, mas não foi possível restaurar a sessão.',
    notRestoredYet: '{{provider}} conectado, mas a sessão ainda não foi restaurada. Tente novamente.',
    schemeNotAllowed: '{{provider}} indisponível: configure o scheme do app no Privy.',
    oauthFailed: 'Erro ao autenticar com {{provider}}. Tente novamente.',
    apiFailed: 'Login com {{provider}} realizado, mas não foi possível conectar com a API.',
    passkeyUnavailable: 'Login com passkey indisponível nesta versão.',
    passkeyFailed: 'Erro ao autenticar com passkey. Verifique a passkey e tente novamente.',
    passkeyApiFailed: 'Passkey autenticada, mas não foi possível conectar com a API.',
  },
  activationPending: 'Ativação pendente',
  /** Bloqueios da abertura (app/_layout.tsx). */
  gate: {
    prompt: {
      message: 'Confirme que é você',
      subtitle: 'Acesse sua conta PigFi',
      description: 'Use a biometria ou o PIN deste aparelho.',
    },
    recovery: {
      title: 'Sessão não carregou',
      failed: 'Não foi possível iniciar a sessão.',
      slow: 'A sessão demorou para responder.',
      alert: 'Seus dados financeiros continuam bloqueados. Tente novamente ou saia da conta.',
      retry: 'Tentar novamente',
    },
    lock: {
      title: 'Confirme que é você',
      text: 'Use a biometria do aparelho para acessar sua conta PigFi.',
      unlock: 'Desbloquear',
      checking: 'Verificando...',
    },
    signOut: 'Sair da conta',
    signingOut: 'Saindo...',
  },
} as const;
