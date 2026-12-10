import type { Override } from '../../types';
import type { kyc } from './kyc';

/**
 * O cadastro na Argentina: só o que muda em relação ao Brasil (kyc.ts). Os
 * textos são os do Figma, coleção "Cadastro · país e idioma", modo "Argentina ·
 * Português"; os que ele não desenha estão marcados com "Fora do Figma".
 *
 * Chave com variação por documento (`_DRIVERS`, `_PASSPORT`) vem com todas as
 * variações: a busca no namespace do país para na primeira que achar.
 */
export const kycAR = {
  stages: {
    data: { description: 'Nome, CUIL e endereço' },
    documents: { description: 'DNI, carteira de motorista ou passaporte' },
    pix: { title: 'Conta para saques' },
  },
  intro: {
    title: 'Cadastro para depositar e sacar',
  },
  resume: {
    title: 'Continue seu cadastro',
  },
  identity: {
    title: 'CUIL e data de nascimento',
    cpf: 'CUIL',
    cpfInvalid: 'CUIL inválido. Verifique os números.',
    underage: 'É necessário ter 18 anos ou mais para fazer o cadastro.',
    // Fora do Figma.
    cpfPlaceholder: '00-00000000-0',
  },
  cep: {
    label: 'Código postal',
    // Fora do Figma: o código postal de exemplo do Figma.
    placeholder: 'C1043AAZ',
  },
  address: {
    state: 'Província',
    statePlaceholder: 'Província',
  },
  // 40u (Fora do Figma: a busca sem resultado).
  statePicker: {
    title: 'Sua província',
    search: 'Buscar província',
    empty: 'Nenhuma província com esse nome.',
  },
  document: {
    types: {
      ID_CARD: { title: 'DNI', description: 'Frente e verso' },
      DRIVERS: { title: 'Carteira de motorista', description: 'Frente e verso' },
    },
  },
  camera: {
    frontTitle: 'Posicione a frente do DNI na moldura',
    // Fora do Figma.
    frontTitle_DRIVERS: 'Posicione a frente da carteira de motorista na moldura',
    frontTitle_PASSPORT: 'Posicione a página com a foto na moldura',
    backTitle: 'Posicione o verso do DNI na moldura',
    // Fora do Figma.
    backTitle_DRIVERS: 'Posicione o verso da carteira de motorista na moldura',
  },
  review: {
    isDocument: 'O documento é um DNI',
    // Fora do Figma.
    isDocument_DRIVERS: 'O documento é uma carteira de motorista',
    isDocument_PASSPORT: 'O documento é um passaporte',
    // Fora do Figma.
    isBack: 'É o verso do DNI',
    isBack_DRIVERS: 'É o verso da carteira de motorista',
    switch: 'Não é um DNI? Trocar o documento',
    // Fora do Figma.
    switch_DRIVERS: 'Não é uma carteira de motorista? Trocar o documento',
    switch_PASSPORT: 'Não é um passaporte? Trocar o documento',
  },
  pix: {
    title: 'Conta para saques',
    subtitle: 'Informe o CBU, CVU ou alias de uma conta em seu nome.',
  },
  submit: {
    resend: {
      taxId: 'Apenas o CUIL foi alterado. As demais informações foram mantidas.',
    },
    identity: 'CUIL {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'DNI · frente, verso e selfie',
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
    taxId: 'Reenvio · CUIL',
  },
  status: {
    docOf: 'do DNI',
    docOf_DRIVERS: 'da carteira de motorista',
    docOf_PASSPORT: 'do passaporte',
    final: {
      duplicate: 'Já existe um cadastro com este CUIL.',
    },
    reasons: {
      taxId: {
        short: 'CUIL não validado',
        title: 'Não conseguimos validar o CUIL informado.',
      },
    },
    approved: {
      subtitle: 'Depósitos e saques estão liberados.',
    },
    rejected: {
      // Fora do Figma: o título e o botão do número fiscal (43s).
      titleTaxId: 'Verifique seu CUIL',
      taxIdSent: 'CUIL enviado',
      actionTaxId: 'Corrigir o CUIL',
      itemTaxId: 'CUIL',
      tipName: 'Nome e CUIL iguais aos do documento',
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
        'Verifique o CUIL para concluir a análise. As demais informações foram mantidas.',
      depositMethod: 'Transferência',
      withdrawMethod: 'Transferência',
      depositDescription: 'Depósito em pesos argentinos por transferência',
      withdrawDescription: 'Saque em pesos argentinos por transferência',
      depositReview:
        'O depósito por transferência fica disponível após a aprovação. A análise costuma levar alguns minutos.',
      withdrawReview:
        'O saque por transferência fica disponível após a aprovação. A análise costuma levar alguns minutos.',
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
