import type { Override } from '../../types';
import type { kyc } from './kyc';

/**
 * O cadastro no México: só o que muda em relação ao Brasil (kyc.ts). Os textos
 * são os do Figma, coleção "Cadastro · país e idioma", modo "México ·
 * Português"; os que ele não desenha estão marcados com "Fora do Figma".
 *
 * Chave com variação por documento (`_DRIVERS`, `_PASSPORT`) vem com todas as
 * variações: a busca no namespace do país para na primeira que achar.
 */
export const kycMX = {
  stages: {
    data: { description: 'Nome, CURP e endereço' },
    documents: { description: 'INE, carteira de motorista ou passaporte' },
    pix: { title: 'Conta para saques' },
  },
  intro: {
    title: 'Cadastro para depositar e sacar',
  },
  resume: {
    title: 'Continue seu cadastro',
  },
  // 40w: o nome com os dois sobrenomes, como no CURP.
  name: {
    subtitle: 'Escreva todos, como aparecem no seu CURP.',
    firstName: 'Nome(s)',
    lastName: 'Primeiro sobrenome',
  },
  identity: {
    title: 'CURP e data de nascimento',
    cpf: 'CURP',
    cpfInvalid: 'CURP inválida. Verifique os caracteres.',
    underage: 'É necessário ter 18 anos ou mais para fazer o cadastro.',
    // Fora do Figma: a CURP não tem máscara.
    cpfPlaceholder: '18 letras e números',
  },
  cep: {
    label: 'Código postal',
    // Fora do Figma.
    placeholder: '00000',
  },
  address: {
    neighborhood: 'Colônia',
    neighborhoodPlaceholder: 'Colônia',
  },
  document: {
    types: {
      ID_CARD: { title: 'INE', description: 'Frente e verso' },
      DRIVERS: { title: 'Carteira de motorista', description: 'Frente e verso' },
    },
  },
  camera: {
    frontTitle: 'Posicione a frente da INE na moldura',
    // Fora do Figma.
    frontTitle_DRIVERS: 'Posicione a frente da carteira de motorista na moldura',
    frontTitle_PASSPORT: 'Posicione a página com a foto na moldura',
    backTitle: 'Posicione o verso da INE na moldura',
    // Fora do Figma.
    backTitle_DRIVERS: 'Posicione o verso da carteira de motorista na moldura',
  },
  review: {
    isDocument: 'O documento é uma INE',
    // Fora do Figma.
    isDocument_DRIVERS: 'O documento é uma carteira de motorista',
    isDocument_PASSPORT: 'O documento é um passaporte',
    // Fora do Figma.
    isBack: 'É o verso da INE',
    isBack_DRIVERS: 'É o verso da carteira de motorista',
    switch: 'Não é uma INE? Trocar o documento',
    // Fora do Figma.
    switch_DRIVERS: 'Não é uma carteira de motorista? Trocar o documento',
    switch_PASSPORT: 'Não é um passaporte? Trocar o documento',
  },
  pix: {
    title: 'Conta para saques',
    subtitle: 'Informe a CLABE de uma conta bancária em seu nome.',
  },
  submit: {
    resend: {
      taxId: 'Apenas a CURP foi alterada. As demais informações foram mantidas.',
    },
    identity: 'CURP {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'INE · frente, verso e selfie',
    // Fora do Figma.
    documents_DRIVERS: 'Carteira de motorista · frente, verso e selfie',
    // Fora do Figma: a biometria da autorização da carteira.
    biometric: {
      title: 'Confirme para liberar depósitos e saques',
      description: 'Autorize a ativação dos depósitos e saques na sua conta.',
    },
  },
  // Sua verificação: o que muda no país (variáveis do Figma, modo do país).
  // O reenvio do número fiscal (fora do Figma).
  resend: {
    taxId: 'Reenvio · CURP',
  },
  status: {
    docOf: 'da INE',
    docOf_DRIVERS: 'da carteira de motorista',
    docOf_PASSPORT: 'do passaporte',
    final: {
      duplicate: 'Já existe um cadastro com esta CURP.',
    },
    reasons: {
      taxId: {
        short: 'CURP não validada',
        title: 'Não conseguimos validar a CURP informada.',
      },
    },
    approved: {
      subtitle: 'Depósitos e saques estão liberados.',
    },
    rejected: {
      // Fora do Figma: o título e o botão do número fiscal (43s).
      titleTaxId: 'Verifique sua CURP',
      taxIdSent: 'CURP enviada',
      actionTaxId: 'Corrigir a CURP',
      itemTaxId: 'CURP',
      tipName: 'Nome e CURP iguais aos do documento',
    },
    info: {
      deadlinePaused:
        'Prazo para resposta: {{date}}. Até o envio, depósitos e saques ficam suspensos.',
    },
    parts: {
      payout: 'Conta para saques',
    },
    card: {
      // Fora do Figma.
      final: { title: 'Depósitos e saques indisponíveis' },
      review: {
        title: 'Seu cadastro está em análise',
      },
      approved: { title: 'Cadastro aprovado' },
      incomplete: { title: 'Conclua seu cadastro' },
      rejected: { title: 'Ação necessária no cadastro' },
      info: {
        subtitleActive: 'Prazo: {{date}}. Depósitos e saques seguem disponíveis.',
      },
    },
    home: {
      // Fora do Figma.
      final: { title: 'Depósitos e saques indisponíveis' },
      review: { title: 'Cadastro em análise' },
      approved: { title: 'Cadastro aprovado' },
      incomplete: { title: 'Cadastro incompleto' },
      rejected: { title: 'Ação necessária no cadastro' },
    },
    ramp: {
      // Fora do Figma.
      finalTitle: 'Depósitos e saques indisponíveis',
      fixTaxId:
        'Verifique a CURP para concluir a análise. As demais informações foram mantidas.',
      depositMethod: 'SPEI',
      withdrawMethod: 'SPEI',
      depositDescription: 'Depósito em pesos mexicanos pelo SPEI',
      withdrawDescription: 'Saque em pesos mexicanos pelo SPEI',
      depositReview:
        'O depósito via SPEI fica disponível após a aprovação. A análise costuma levar alguns minutos.',
      withdrawReview:
        'O saque via SPEI fica disponível após a aprovação. A análise costuma levar alguns minutos.',
      depositNone:
        'Para depositar, é necessário um cadastro com documento e selfie. Leva cerca de 5 minutos.',
      withdrawNone:
        'Para sacar, é necessário um cadastro com documento e selfie. Leva cerca de 5 minutos.',
      incomplete_one:
        'Falta {{count}} etapa para depositar e sacar. Seu progresso está salvo.',
      incomplete_other:
        'Faltam {{count}} etapas para depositar e sacar. Seu progresso está salvo.',
      infoPaused:
        'O parceiro de pagamentos solicitou informações para concluir o cadastro. Depósitos e saques voltam a funcionar após a análise.',
      infoActive:
        'Envie as informações até {{date}} para manter depósitos e saques disponíveis.',
    },
  },
} satisfies Override<typeof kyc>;
