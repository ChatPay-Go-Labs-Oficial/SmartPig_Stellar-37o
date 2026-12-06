import { isAxiosError } from 'axios';
import {
  createBankAccount,
  createBlockchainWallet,
  createReceiver,
  getReceiver,
  resubmitReceiver,
  type BlindPayReceiverRecord,
  type CreateReceiverRequest,
} from '@/lib/api/blindpay';
import { submitTrustlineXdr } from '@/lib/api/etherfuse-ramp';
import { findCepByAddress } from '@/lib/kyc/cep';
import { documentsReady, isKycDocType } from '@/lib/kyc/documents';
import { isPixKeyType, pixKeyForSubmit } from '@/lib/kyc/pix-key';
import { brDateToIso, cleanName, formatCep, isValidCpf, onlyDigits } from '@/lib/kyc/validation';
import { signBlindPayXdr } from '@/lib/queries/blindpay-ramp.queries';
import { useKycDraftStore, type KycDraft } from '@/lib/stores/kyc-draft.store';

/**
 * Envio do cadastro Pix (42b → 42d): o que o cadastro antigo fazia em três
 * telas, em sequência, com o rascunho como fonte.
 *
 * 1. Cadastro na BlindPay: cria; recusado, refaz (`resubmit`, que pede um
 *    aceite novo dos termos); em qualquer outra situação, já foi. Sem o CEP,
 *    o app o acha antes pelo endereço.
 * 2. Chave Pix: cria a conta se a chave ainda não estiver lá.
 * 3. Carteira: registra o endereço Stellar se ainda não estiver lá.
 * 4. Autorização para a carteira receber a moeda da BlindPay, assinada no
 *    aparelho com a biometria (a rede de teste pede; na principal, a moeda já
 *    vem aceita desde a ativação e o backend não devolve nada a assinar).
 *
 * Cada passo confere antes se já foi feito: parar no meio (sem internet,
 * biometria cancelada, app fechado) e tentar de novo continua do que faltou,
 * sem duplicar nada.
 */

/** Nome da conta Pix na BlindPay, o mesmo do cadastro antigo. */
const BANK_ACCOUNT_NAME = 'Minha conta Pix';

/**
 * Por que o envio parou: sem conexão, erro do servidor, CEP não achado pelo
 * endereço, biometria ou troca de conta.
 */
export type KycSubmitFailure = 'network' | 'server' | 'address' | 'biometric' | 'account';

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
  return (
    cleanName(draft.firstName) !== '' &&
    cleanName(draft.lastName) !== '' &&
    (loginEmail ?? draft.email.trim()) !== '' &&
    isValidCpf(draft.cpf) &&
    brDateToIso(draft.birthDate) !== null &&
    draft.street.trim() !== '' &&
    draft.number.trim() !== '' &&
    draft.city !== '' &&
    draft.state !== ''
  );
}

/** Chave Pix escolhida e válida (a de CPF segue o CPF dos dados). */
export function pixKeyReady(draft: KycDraft): boolean {
  return (
    isPixKeyType(draft.pixKeyType) &&
    pixKeyForSubmit(draft.pixKeyType, draft.pixKey, draft.cpf) !== null
  );
}

/** O rascunho tem tudo o que o envio precisa. */
export function kycDraftReady(draft: KycDraft, loginEmail: string | null): boolean {
  return kycDataReady(draft, loginEmail) && documentsReady(draft) && pixKeyReady(draft);
}

/** O cadastro como a BlindPay recebe, com o CEP de `postalCodeFor`. */
export function receiverRequest(
  draft: KycDraft,
  userId: string,
  loginEmail: string | null,
  postalCode: string,
): CreateReceiverRequest {
  const birthDate = brDateToIso(draft.birthDate);
  const line2 = [draft.complement.trim(), draft.neighborhood.trim()].filter(Boolean).join(', ');
  return {
    userId,
    email: loginEmail ?? draft.email.trim(),
    firstName: cleanName(draft.firstName),
    lastName: cleanName(draft.lastName),
    taxId: onlyDigits(draft.cpf),
    country: 'BR',
    type: 'individual',
    kycType: 'standard',
    addressLine1: `${draft.street.trim()}, ${draft.number.trim()}`,
    addressLine2: line2 || undefined,
    city: draft.city,
    stateProvinceRegion: draft.state,
    postalCode,
    dateOfBirth: birthDate ? `${birthDate}T00:00:00Z` : undefined,
    idDocCountry: 'BR',
    idDocType: isKycDocType(draft.docType) ? draft.docType : undefined,
    idDocFrontUrl: draft.docFrontUrl,
    idDocBackUrl: draft.docBackUrl || undefined,
    selfieFileUrl: draft.selfieUrl,
    tosId: draft.tosId,
  };
}

/**
 * O CEP do cadastro, que a BlindPay exige (sandbox, 06/12/2026): o digitado
 * ou, para quem não sabe o CEP (40p), o achado pelo endereço.
 */
async function postalCodeFor(draft: KycDraft): Promise<string> {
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

/** Sem cadastro na BlindPay, o backend responde 404. */
async function findReceiver(userId: string): Promise<BlindPayReceiverRecord | null> {
  try {
    return await getReceiver(userId);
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
    let receiver = await findReceiver(userId);
    ensureOwner();
    const draft = store().draft;
    const pixKey = isPixKeyType(draft.pixKeyType)
      ? pixKeyForSubmit(draft.pixKeyType, draft.pixKey, draft.cpf)
      : null;
    if (!pixKey) throw new KycSubmitError('server');

    if (!receiver || receiver.kycStatus === 'REJECTED') {
      const postalCode = await postalCodeFor(draft);
      const request = receiverRequest(draft, userId, loginEmail, postalCode);
      if (receiver) await resubmitReceiver(request);
      else await createReceiver(request);
      ensureOwner();
      store().update({ submittedTosId: draft.tosId });
      // Com as contas e as carteiras de agora (o resubmit recria as de antes).
      receiver = await findReceiver(userId);
      ensureOwner();
      if (!receiver) throw new KycSubmitError('server');
    }

    if (!(receiver.bankAccounts ?? []).some((account) => account.pixKey === pixKey)) {
      await createBankAccount({ userId, name: BANK_ACCOUNT_NAME, pixKey });
      ensureOwner();
    }

    if (!(receiver.blockchainWallets ?? []).some((wallet) => wallet.address === walletAddress)) {
      const wallet = await createBlockchainWallet({ userId, stellarAddress: walletAddress });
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
