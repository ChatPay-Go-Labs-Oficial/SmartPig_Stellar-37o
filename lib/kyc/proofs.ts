import type { KycRoute } from '@/lib/kyc/documents';
import type { KycDraft } from '@/lib/stores/kyc-draft.store';

/**
 * Comprovantes da Colômbia (Figma 42m a 42r): o cadastro reforçado da BlindPay
 * (`enhanced`) pede o comprovante de endereço, a origem do dinheiro com um
 * comprovante dela e a finalidade do uso. Os valores são os da BlindPay; cada
 * opção do Figma tem o seu par.
 */

/** Comprovante de endereço (42m), `proof_of_address_doc_type`. */
export const ADDRESS_PROOF_TYPES = [
  'UTILITY_BILL',
  'BANK_STATEMENT',
  'RENTAL_AGREEMENT',
  'GOVERNMENT_CORRESPONDENCE',
] as const;
export type AddressProofType = (typeof ADDRESS_PROOF_TYPES)[number];

/** Origem do dinheiro (42n), `source_of_funds_doc_type`. */
export const FUNDS_SOURCES = [
  'salary',
  'business_income',
  'savings',
  'pension_retirement',
  'sale_of_assets_real_estate',
  'inheritance',
  'gifts',
  'government_benefits',
] as const;
export type FundsSource = (typeof FUNDS_SOURCES)[number];

/** Finalidade do uso (42q), `purpose_of_transactions`. "Outro" pede a explicação. */
export const PURPOSES = [
  'protect_wealth',
  'personal_or_living_expenses',
  'payments_to_friends_or_family_abroad',
  'receive_salary',
  'receive_payment_for_freelancing',
  'purchase_good_and_services',
  'other',
] as const;
export type Purpose = (typeof PURPOSES)[number];

/** Tamanho da explicação do "Outro". */
export const PURPOSE_NOTE_MAX_LENGTH = 200;

export function isAddressProofType(value: unknown): value is AddressProofType {
  return (ADDRESS_PROOF_TYPES as readonly unknown[]).includes(value);
}

export function isFundsSource(value: unknown): value is FundsSource {
  return (FUNDS_SOURCES as readonly unknown[]).includes(value);
}

export function isPurpose(value: unknown): value is Purpose {
  return (PURPOSES as readonly unknown[]).includes(value);
}

/** A finalidade escolhida, com a explicação quando for "Outro". */
export function purposeReady(draft: KycDraft): boolean {
  return isPurpose(draft.purpose) && (draft.purpose !== 'other' || draft.purposeNote.trim() !== '');
}

/** Os três comprovantes da etapa feitos (um "Editar" pode ter parado no meio). */
export function proofsReady(draft: KycDraft): boolean {
  return (
    isAddressProofType(draft.addressProofType) &&
    draft.addressProofUrl !== '' &&
    isFundsSource(draft.fundsSource) &&
    draft.fundsProofUrl !== '' &&
    purposeReady(draft)
  );
}

/**
 * Pilha da retomada dos comprovantes (40f): as telas até o primeiro item que
 * falta, na ordem em que a pessoa passou por elas.
 */
export function proofsResumeRoutes(draft: KycDraft): KycRoute[] {
  const routes: KycRoute[] = [{ name: 'address-proof' }];
  if (!isAddressProofType(draft.addressProofType) || !draft.addressProofUrl) return routes;
  routes.push({ name: 'funds' });
  if (!isFundsSource(draft.fundsSource)) return routes;
  routes.push({ name: 'funds-proof' });
  if (!draft.fundsProofUrl) return routes;
  routes.push({ name: 'purpose' });
  return routes;
}
