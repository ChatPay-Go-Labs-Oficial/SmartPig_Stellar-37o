import type { Override } from '../../types';
import type { kyc } from './kyc';

/**
 * O cadastro na Colômbia: só o que muda em relação ao Brasil (kyc.ts). Os
 * textos são os do Figma, coleção "Cadastro · país e idioma", modo "Colômbia ·
 * Português"; os que ele não desenha estão marcados com "Fora do Figma".
 *
 * Chave com variação por documento (`_PASSPORT`) vem com todas as variações: a
 * busca no namespace do país para na primeira que achar. A cédula de
 * estrangeiro (`FOREIGN_ID`) usa os textos da cédula.
 */
export const kycCO = {
  stages: {
    data: { description: 'Nome, número da cédula e endereço' },
    documents: { description: 'Cédula ou passaporte' },
    pix: { title: 'Conta para saques' },
  },
  intro: {
    title: 'Cadastro para depositar e sacar',
    subtitle: 'São 4 etapas. Leva cerca de 10 minutos.',
  },
  resume: {
    title: 'Continue seu cadastro',
  },
  identity: {
    title: 'Número da cédula e data de nascimento',
    cpf: 'Número da cédula',
    cpfInvalid: 'Número da cédula inválido. Verifique os números.',
    underage: 'É necessário ter 18 anos ou mais para fazer o cadastro.',
    // Fora do Figma: a cédula tem de 3 a 10 números.
    cpfPlaceholder: 'Só os números',
  },
  cep: {
    label: 'Código postal',
    // O código postal de exemplo do Figma.
    placeholder: '110231',
  },
  address: {
    state: 'Departamento',
    statePlaceholder: 'Departamento',
  },
  // Fora do Figma: a lista dos departamentos, como a das províncias (40u).
  statePicker: {
    title: 'Seu departamento',
    search: 'Buscar departamento',
    empty: 'Nenhum departamento com esse nome.',
  },
  document: {
    types: {
      ID_CARD: { title: 'Cédula de cidadania', description: 'Frente e verso' },
      FOREIGN_ID: { title: 'Cédula de estrangeiro', description: 'Frente e verso' },
    },
  },
  camera: {
    frontTitle: 'Posicione a frente da cédula na moldura',
    // Fora do Figma.
    frontTitle_PASSPORT: 'Posicione a página com a foto na moldura',
    backTitle: 'Posicione o verso da cédula na moldura',
  },
  review: {
    isDocument: 'O documento é uma cédula',
    // Fora do Figma.
    isDocument_PASSPORT: 'O documento é um passaporte',
    // Fora do Figma.
    isBack: 'É o verso da cédula',
    switch: 'Não é uma cédula? Trocar o documento',
    // Fora do Figma.
    switch_PASSPORT: 'Não é um passaporte? Trocar o documento',
  },
  pix: {
    title: 'Conta para saques',
    subtitle: 'Informe uma conta bancária em seu nome.',
  },
  submit: {
    resend: {
      taxId: 'Apenas o número da cédula foi alterado. As demais informações foram mantidas.',
    },
    identity: 'Número da cédula {{cpf}} · {{birthDate}}',
    documents_ID_CARD: 'Cédula · frente, verso e selfie',
    documents_FOREIGN_ID: 'Cédula · frente, verso e selfie',
    // Fora do Figma: a biometria da autorização da carteira.
    biometric: {
      title: 'Confirme para liberar depósitos e saques',
      description: 'Autorize a ativação dos depósitos e saques na sua conta.',
    },
  },
  sent: {
    subtitle: 'A análise pode levar até 1 dia útil. Você será notificado quando for concluída.',
  },
  // Sua verificação: o que muda no país (variáveis do Figma, modo do país).
  // O reenvio do número fiscal (fora do Figma).
  resend: {
    taxId: 'Reenvio · número da cédula',
  },
  status: {
    docOf: 'da cédula',
    docOf_FOREIGN_ID: 'da cédula de estrangeiro',
    docOf_PASSPORT: 'do passaporte',
    final: {
      duplicate: 'Já existe um cadastro com este número da cédula.',
    },
    reasons: {
      taxId: {
        short: 'Número da cédula não validado',
        title: 'Não conseguimos validar o número da cédula informado.',
      },
    },
    review: {
      subtitle: 'A análise pode levar até 1 dia útil. Você será notificado quando for concluída.',
    },
    approved: {
      subtitle: 'Depósitos e saques estão liberados.',
    },
    rejected: {
      // Fora do Figma: o título e o botão do número fiscal (43s).
      titleTaxId: 'Verifique seu número da cédula',
      taxIdSent: 'Número da cédula enviado',
      actionTaxId: 'Corrigir o número da cédula',
      itemTaxId: 'Número da cédula',
      tipName: 'Nome e número da cédula iguais aos do documento',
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
        subtitle: 'A análise pode levar até 1 dia útil.',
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
        'Verifique o número da cédula para concluir a análise. As demais informações foram mantidas.',
      depositMethod: 'PSE',
      withdrawMethod: 'Transferência bancária',
      depositDescription: 'Depósito em pesos colombianos pelo PSE',
      withdrawDescription: 'Saque em pesos colombianos por transferência bancária',
      depositReview:
        'O depósito via PSE fica disponível após a aprovação. A análise pode levar até 1 dia útil.',
      withdrawReview:
        'O saque por transferência bancária fica disponível após a aprovação. A análise pode levar até 1 dia útil.',
      depositNone:
        'Para depositar, é necessário um cadastro com documento e selfie. Leva cerca de 10 minutos.',
      withdrawNone:
        'Para sacar, é necessário um cadastro com documento e selfie. Leva cerca de 10 minutos.',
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
