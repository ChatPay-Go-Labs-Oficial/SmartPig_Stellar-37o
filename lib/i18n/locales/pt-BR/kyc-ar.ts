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
} satisfies Override<typeof kyc>;
