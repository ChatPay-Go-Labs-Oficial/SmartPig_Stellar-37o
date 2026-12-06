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
} satisfies Override<typeof kyc>;
