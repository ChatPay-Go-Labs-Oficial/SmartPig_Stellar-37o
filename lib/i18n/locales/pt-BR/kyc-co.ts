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
} satisfies Override<typeof kyc>;
