import { hasBrazilProfile,hasIdentityDeclaration } from './blindpay-profile';
import { walletDeclaration } from './wallet-compliance';
import { isAxiosError } from 'axios';
import {
  createBankAccount,
  createBlockchainWallet,
  getWalletCompliance,
  createReceiver,
  getReceiver,
  resubmitReceiver,
  type BlindPayReceiverRecord,
  type CreateReceiverRequest,
} from '@/lib/api/blindpay';
import { submitTrustlineXdr } from '@/lib/api/trustlines';
import {
  bankAccountDetails,
  coAccountDetails,
  coAccountReady,
  isValidAccount,
  sameStoredAccount,
  sameStoredCoAccount,
} from '@/lib/kyc/bank-account';
import { findCepByAddress } from '@/lib/kyc/cep';
import { checkCurpName } from '@/lib/kyc/mx-name';
import type { KycCountry } from '@/lib/kyc/country';
import { blindPayDocType, documentsReady, isKycDocType } from '@/lib/kyc/documents';
import { isPixKeyType, pixKeyForSubmit } from '@/lib/kyc/pix-key';
import { proofsReady } from '@/lib/kyc/proofs';
import {
  brDateToIso,
  cleanName,
  formatCep,
  isValidPostalCode,
  isValidTaxId,
  normalizeTaxId,
} from '@/lib/kyc/validation';
import { signBlindPayXdr } from '@/lib/queries/blindpay-ramp.queries';
import {
  draftCountry,
  draftFullName,
  draftLastName,
  draftNameParts,
  useKycDraftStore,
  type KycDraft,
} from '@/lib/stores/kyc-draft.store';
import { kycNoticeKey, useKycNoticeStore } from '@/lib/stores/kyc-notice.store';
import { sentKycSnapshot } from '@/lib/kyc/sent';

/**
 * Envio do cadastro (42b → 42d): o que o cadastro antigo fazia em três telas,
 * em sequência, com o rascunho como fonte. O país é o do rascunho.
 *
 * 1. Cadastro na BlindPay: cria; recusado, refaz (`resubmit`, que pede um
 *    aceite novo dos termos); em qualquer outra situação, já foi. No Brasil,
 *    sem o CEP, o app o acha antes pelo endereço.
 * 2. Conta dos saques: a chave Pix no Brasil, a CLABE no México, o CBU, CVU
 *    ou alias na Argentina e a conta ACH na Colômbia; criada se ainda não
 *    estiver lá.
 * 3. Carteira: registra o endereço Stellar se ainda não estiver lá.
 * 4. Autorização para a carteira receber a moeda da BlindPay, assinada no
 *    aparelho com a biometria (a rede de teste pede; na principal, a moeda já
 *    vem aceita desde a ativação e o backend não devolve nada a assinar).
 *
 * Cada passo confere antes se já foi feito: parar no meio (sem internet,
 * biometria cancelada, app fechado) e tentar de novo continua do que faltou,
 * sem duplicar nada.
 */

/** Nome da conta na BlindPay; o do Pix é o mesmo do cadastro antigo. */
const BANK_ACCOUNT_NAME = {
  BR: 'Minha conta Pix',
  MX: 'Minha conta SPEI',
  AR: 'Minha conta para transferências',
  CO: 'Minha conta bancária',
} as const;

/**
 * Por que o envio parou: sem conexão, erro do servidor, CEP não achado pelo
 * endereço, biometria ou troca de conta.
 */
export type KycSubmitFailure = 'network' | 'server' | 'address' | 'biometric' | 'account' | 'declaration';

export class KycSubmitError extends Error {
  constructor(
    readonly failure: KycSubmitFailure,
    readonly cause?: unknown,
  ) {
    super(`kyc-submit: ${failure}`);
  }
}

/** Seus dados completos: um "Editar" na revisão pode ter parado no meio. */
export function kycDataReady(draft: KycDraft, loginEmail: string | null): boolean {
  const country = draftCountry(draft);
  return (
    cleanName(draft.firstName) !== '' &&
    cleanName(draft.lastName) !== '' &&
    // México: o segundo sobrenome ou a marca de que não há, e o CURP conferido com o nome.
    (country !== 'MX' ||
      ((draft.noSecondLastName || cleanName(draft.secondLastName) !== '') &&
        checkCurpName(normalizeTaxId(country, draft.taxId), draftNameParts(draft)) === 'ok')) &&
    (loginEmail ?? draft.email.trim()) !== '' &&
    isValidTaxId(country, draft.taxId) &&
    // No Brasil o CEP é opcional (40p); fora, obrigatório.
    (country === 'BR' || isValidPostalCode(country, draft.cep)) &&
    brDateToIso(draft.birthDate) !== null &&
    draft.street.trim() !== '' &&
    draft.number.trim() !== '' &&
    draft.city !== '' &&
    draft.state !== ''
  );
}

/**
 * Conta dos saques escolhida e válida: a chave Pix (a de CPF segue o CPF dos
 * dados) ou, fora do Brasil, a conta digitada (na Colômbia, com o banco e o
 * tipo).
 */
export function pixKeyReady(draft: KycDraft): boolean {
  const country = draftCountry(draft);
  if (country === 'CO') return coAccountReady(draft.bankCode, draft.accountKind, draft.account);
  if (country !== 'BR') return isValidAccount(country, draft.account);
  return (
    isPixKeyType(draft.pixKeyType) &&
    pixKeyForSubmit(draft.pixKeyType, draft.pixKey, draft.taxId) !== null
  );
}

/** O rascunho tem tudo o que o envio precisa (na Colômbia, também os comprovantes). */
export function kycDraftReady(draft: KycDraft, loginEmail: string | null): boolean {
  return (
    kycDataReady(draft, loginEmail) &&
    documentsReady(draft) && hasIdentityDeclaration(draft) && hasBrazilProfile(draft) &&
    (draft.nationality===draftCountry(draft)||!!draft.nationalTaxId.trim()) &&
    (draftCountry(draft) !== 'CO' || proofsReady(draft)) &&
    pixKeyReady(draft)
  );
}

/**
 * O cadastro como a BlindPay recebe, com o CEP de `postalCodeFor`. O país do
 * documento é o do cadastro. A Colômbia exige o cadastro reforçado
 * (`enhanced`), com os comprovantes e a finalidade.
 */
export function receiverRequest(
  draft: KycDraft,
  userId: string,
  loginEmail: string | null,
  postalCode: string,
): CreateReceiverRequest {
  const country = draftCountry(draft);
  const birthDate = brDateToIso(draft.birthDate);
  const line2 = [draft.complement.trim(), draft.neighborhood.trim()].filter(Boolean).join(', ');
  const enhanced = country === 'CO';
  return {
    userId,
    email: loginEmail ?? draft.email.trim(),
    firstName: cleanName(draft.firstName),
    lastName: draftLastName(draft),
    taxId: draft.nationality===country ? normalizeTaxId(country, draft.taxId):draft.nationalTaxId.trim(),
    nationality:draft.nationality, idDocNumber:draft.idDocNumber.trim(),
    country,
    type: 'individual',
    kycType: enhanced ? 'enhanced' : 'standard',
    addressLine1: `${draft.street.trim()}, ${draft.number.trim()}`,
    addressLine2: line2 || undefined,
    city: draft.city,
    stateProvinceRegion: draft.state,
    postalCode,
    dateOfBirth: birthDate ? `${birthDate}T00:00:00Z` : undefined,
    idDocCountry:draft.idDocCountry,
    // A cédula de estrangeiro vai como documento de identidade.
    idDocType: isKycDocType(draft.docType) ? blindPayDocType(draft.docType) : undefined,
    idDocFrontUrl: draft.docFrontUrl,
    idDocBackUrl: draft.docBackUrl || undefined,
    selfieFileUrl: draft.selfieUrl,
    tosId: draft.tosId,
    ...(draft.nationality==='BR'?{
      sourceOfFundsDocType:enhanced?draft.fundsSource:draft.brazilFundsSource,
      sourceOfWealth:draft.sourceOfWealth,occupation:draft.occupation.trim(),
      estimatedAnnualRevenue:draft.estimatedAnnualRevenue, accountPurpose:draft.accountPurpose,
      accountPurposeOther:draft.accountPurpose==='other'?draft.accountPurposeOther.trim():undefined,
      expectedMonthlyVolume:draft.expectedMonthlyVolume,
      proofOfAddressDocType:draft.addressProofType,proofOfAddressDocFile:draft.addressProofUrl,
    }:{}),
    ...(enhanced
      ? {
          proofOfAddressDocType: draft.addressProofType,
          proofOfAddressDocFile: draft.addressProofUrl,
          sourceOfFundsDocType: draft.fundsSource,
          sourceOfFundsDocFile: draft.fundsProofUrl,
          purposeOfTransactions: draft.purpose,
          purposeOfTransactionsExplanation:
            draft.purpose === 'other' ? draft.purposeNote.trim() : undefined,
        }
      : {}),
  };
}

/**
 * O CEP do cadastro, que a BlindPay exige (sandbox, 06/12/2026): o digitado
 * ou, para quem não sabe o CEP (40p), o achado pelo endereço. Fora do Brasil,
 * o código postal digitado (obrigatório).
 */
async function postalCodeFor(draft: KycDraft): Promise<string> {
  if (draftCountry(draft) !== 'BR') return draft.cep;
  if (draft.cep) return formatCep(draft.cep);
  const found = await findCepByAddress({
    street: draft.street,
    number: draft.number,
    neighborhood: draft.neighborhood,
    city: draft.city,
    state: draft.state,
  });
  if (found.status === 'found') return formatCep(found.cep);
  // Fora do ar, o ViaCEP: a internet funciona, o backend respondeu antes.
  throw new KycSubmitError(found.status === 'not_found' ? 'address' : 'server');
}

/** O cadastro do país; sem ele na BlindPay, o backend responde 404. */
async function findReceiver(
  userId: string,
  country: KycCountry,
): Promise<BlindPayReceiverRecord | null> {
  try {
    return await getReceiver(userId, country);
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

function asSubmitError(error: unknown): KycSubmitError {
  if (error instanceof KycSubmitError) return error;
  // Sem resposta: a requisição nem chegou (sem internet, tempo esgotado).
  return new KycSubmitError(isAxiosError(error) && !error.response ? 'network' : 'server', error);
}

interface SubmitKycOptions {
  /** Conta (contractId), dona do rascunho. */
  userId: string;
  walletAddress: string;
  /** E-mail do login; sem ele, o do rascunho (40g). */
  loginEmail: string | null;
  /** Pede a biometria antes de assinar; `false` se a pessoa não confirmou. */
  confirm: () => Promise<boolean>;
}

/** Envia o cadastro do rascunho. Lança `KycSubmitError`; o rascunho fica como estava. */
export async function submitKycDraft({
  userId,
  walletAddress,
  loginEmail,
  confirm,
}: SubmitKycOptions): Promise<void> {
  const store = useKycDraftStore.getState;
  const owner = store().owner;
  // A conta saiu no meio do envio: nada mais é gravado no rascunho.
  const ensureOwner = () => {
    if (store().owner !== owner) throw new KycSubmitError('account');
  };

  try {
    const country = draftCountry(store().draft);
    let receiver = await findReceiver(userId, country);
    ensureOwner();
    const draft = store().draft;
    const pixKey =
      country === 'BR' && isPixKeyType(draft.pixKeyType)
        ? pixKeyForSubmit(draft.pixKeyType, draft.pixKey, draft.taxId)
        : null;
    if (!pixKeyReady(draft) || (country === 'BR' && !pixKey)) {
      throw new KycSubmitError('server');
    }

    if (!receiver || receiver.kycStatus === 'REJECTED') {
      if(!kycDraftReady(draft,loginEmail)) throw new KycSubmitError('server');
      if(country==='BR'&&!walletDeclaration(walletAddress,draft.walletOwnerAddress,draft.payinPurpose,draft.payoutPurpose)) throw new KycSubmitError('declaration');
      const postalCode = await postalCodeFor(draft);
      const request = receiverRequest(draft, userId, loginEmail, postalCode);
      if (receiver) await resubmitReceiver(request);
      else await createReceiver(request);
      ensureOwner();
      store().update({
        submittedTosId: draft.tosId,
        // O que foi neste envio: o reenvio depois de uma recusa (43n) marca o que mudou.
        sentDraft: sentKycSnapshot(draft),
      });
      // O servidor mantém a data do primeiro envio: a do reenvio fica no aparelho.
      useKycNoticeStore
        .getState()
        .markSent(kycNoticeKey(userId, country), new Date().toISOString());
      // Com as contas e as carteiras de agora (o resubmit recria as de antes).
      receiver = await findReceiver(userId, country);
      ensureOwner();
      if (!receiver) throw new KycSubmitError('server');
    }

    const accounts = receiver.bankAccounts ?? [];
    if (country === 'BR') {
      if (pixKey && !accounts.some((account) => account.pixKey === pixKey)) {
        await createBankAccount({ userId, country, name: BANK_ACCOUNT_NAME.BR, pixKey });
        ensureOwner();
      }
    } else if (country === 'CO') {
      if (
        !accounts.some((account) =>
          sameStoredCoAccount(draft.bankCode, draft.account, account.details),
        )
      ) {
        // O titular é a pessoa do cadastro, com a cédula de Seus dados.
        await createBankAccount({
          userId,
          country,
          name: BANK_ACCOUNT_NAME.CO,
          ...coAccountDetails({
            firstName: cleanName(draft.firstName),
            lastName: draftLastName(draft),
            cedula: normalizeTaxId(country, draft.taxId),
            foreignId: draft.docType === 'FOREIGN_ID',
            email: loginEmail ?? draft.email.trim(),
            bankCode: draft.bankCode,
            account: draft.account,
            kind: draft.accountKind === 'checking' ? 'checking' : 'saving',
          }),
        });
        ensureOwner();
      }
    } else if (
      !accounts.some((account) => sameStoredAccount(country, draft.account, account.details))
    ) {
      // A conta precisa estar no nome da pessoa: o titular é o nome do cadastro.
      const holder = draftFullName(draft);
      await createBankAccount({
        userId,
        country,
        name: BANK_ACCOUNT_NAME[country],
        ...bankAccountDetails(country, draft.account, holder),
      });
      ensureOwner();
    }

    // A carteira já registrada, sem a autorização do dólar guardada aqui
    // (outro aparelho, app reinstalado, resposta perdida): o backend devolve a
    // mesma carteira, sem registrar outra, e a autorização só se ela faltar na
    // rede. Só com ela confirmada o envio conta como feito.
    const registered = (receiver.blockchainWallets ?? []).some(
      (wallet) => wallet.address === walletAddress,
    );
    const declaration = country==='BR'
      ? walletDeclaration(walletAddress,draft.walletOwnerAddress,draft.payinPurpose,draft.payoutPurpose):null;
    let needsDeclaration=false;
    if(country==='BR'){
      const compliance=await getWalletCompliance(walletAddress);
      ensureOwner();
      needsDeclaration=!(compliance.complete===true&&compliance.registered===true);
      if(needsDeclaration&&compliance.ownerType&&compliance.ownerType!=='self_custody') throw new KycSubmitError('declaration');
      if(needsDeclaration&&!declaration) throw new KycSubmitError('declaration');
    }
    if (!registered || !store().draft.trustlineXdr || needsDeclaration) {
      const wallet = await createBlockchainWallet({
        userId,
        country,
        stellarAddress: walletAddress,
        ...(needsDeclaration&&declaration?declaration:{}),
      });
      ensureOwner();
      if (wallet.trustlineXdr) store().update({ trustlineXdr: wallet.trustlineXdr });
    }
  } catch (error) {
    throw asSubmitError(error);
  }

  const xdr = store().draft.trustlineXdr;
  if (!xdr) return;
  if (!(await confirm())) throw new KycSubmitError('biometric');
  try {
    const signed = await signBlindPayXdr(xdr);
    await submitTrustlineXdr(signed, walletAddress);
  } catch (error) {
    throw asSubmitError(error);
  }
  ensureOwner();
  store().update({ trustlineXdr: '' });
}
