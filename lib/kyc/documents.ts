import type { KycCountry } from '@/lib/kyc/country';
import type { KycDraft } from '@/lib/stores/kyc-draft.store';

/**
 * Documento e selfie do cadastro Pix (Figma 41a a 41p). Os tipos são os da
 * BlindPay (`id_doc_type`).
 */
export const KYC_DOC_TYPES = ['ID_CARD', 'DRIVERS', 'PASSPORT'] as const;
export type KycDocType = (typeof KYC_DOC_TYPES)[number];

export function isKycDocType(value: unknown): value is KycDocType {
  return (KYC_DOC_TYPES as readonly unknown[]).includes(value);
}

/**
 * RG e CNH pedem os dois lados (BlindPay, recusa nº 9: "os dois lados do
 * documento são obrigatórios"). Do passaporte vai só a página com a foto.
 */
export function hasBackSide(type: KycDocType): boolean {
  return type !== 'PASSPORT';
}

/**
 * RG e CNH têm a versão digital em PDF, baixada do aplicativo gov.br. No
 * México e na Argentina, só a foto.
 */
export function hasDigitalPdf(type: KycDocType, country: KycCountry): boolean {
  return country === 'BR' && type !== 'PASSPORT';
}

/** O que cada câmera fotografa. */
export const KYC_PHOTO_SIDES = ['front', 'back', 'selfie'] as const;
export type KycPhotoSide = (typeof KYC_PHOTO_SIDES)[number];

export function isKycPhotoSide(value: unknown): value is KycPhotoSide {
  return (KYC_PHOTO_SIDES as readonly unknown[]).includes(value);
}

/** Tela da pilha do cadastro (app/kyc), para a retomada. */
export interface KycRoute {
  name: string;
  params?: Record<string, string>;
}

function camera(side: KycPhotoSide): KycRoute {
  return { name: 'camera', params: { side } };
}

/** Documento, lados e selfie enviados (a etapa pode ter ficado pela metade num "Editar"). */
export function documentsReady(draft: KycDraft): boolean {
  if (!isKycDocType(draft.docType) || !draft.docFrontUrl || !draft.selfieUrl) return false;
  return !hasBackSide(draft.docType) || draft.docBackUrl !== '';
}

/**
 * Pilha da retomada de "Documento e selfie" (40f): as telas até o primeiro item
 * que falta, na ordem em que a pessoa passou por elas, para o voltar seguir
 * funcionando. Foto não confirmada não fica salva: a retomada abre a câmera.
 */
export function documentsResumeRoutes(draft: KycDraft): KycRoute[] {
  const chosen: KycRoute[] = [{ name: 'document' }];
  if (!isKycDocType(draft.docType)) return chosen;

  const tips = [...chosen, { name: 'photo-tips' }];
  if (!draft.docFrontUrl) return tips;

  const front = [...tips, camera('front')];
  const needsBackPhoto = hasBackSide(draft.docType) && draft.docSource !== 'pdf';
  if (needsBackPhoto && !draft.docBackUrl) return [...front, camera('back')];

  const documents = needsBackPhoto ? [...front, camera('back')] : front;
  return [...documents, camera('selfie')];
}
