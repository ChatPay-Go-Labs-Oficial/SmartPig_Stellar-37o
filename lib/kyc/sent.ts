import type { KycDraft, KycStage } from '@/lib/stores/kyc-draft.store';

/**
 * O que a revisão do reenvio (Figma 43n e 43o) compara com o último envio,
 * por bloco do resumo. Só o que a pessoa preenche: o aceite, a autorização da
 * carteira e os nomes dos arquivos ficam de fora.
 */
const SENT_FIELDS = {
  data: [
    'nationality', 'nationalTaxId',
    'firstName',
    'lastName',
    'secondLastName',
    'taxId',
    'birthDate',
    'cep',
    'street',
    'number',
    'complement',
    'neighborhood',
    'city',
    'state',
  ],
  documents: ['idDocCountry','idDocNumber','docType', 'docFrontUrl', 'docBackUrl', 'selfieUrl'],
  proofs: [
    'brazilFundsSource','sourceOfWealth','occupation','estimatedAnnualRevenue','accountPurpose','accountPurposeOther','expectedMonthlyVolume',
    'addressProofType',
    'addressProofUrl',
    'fundsSource',
    'fundsProofUrl',
    'purpose',
    'purposeNote',
  ],
  pix: ['pixKeyType', 'pixKey', 'account', 'bankCode', 'accountKind'],
} as const satisfies Record<KycStage, readonly (keyof KycDraft)[]>;

type SentField = (typeof SENT_FIELDS)[KycStage][number];

const STAGE_FIELDS = Object.entries(SENT_FIELDS) as [KycStage, readonly SentField[]][];

/** O retrato do que foi enviado, guardado no rascunho (`sentDraft`). */
export function sentKycSnapshot(draft: KycDraft): string {
  const snapshot: Partial<Record<SentField, string>> = {};
  for (const [, fields] of STAGE_FIELDS) {
    for (const field of fields) snapshot[field] = String(draft[field] ?? '');
  }
  return JSON.stringify(snapshot);
}

/**
 * O texto da revisão do reenvio (43n): o item que mudou, vários ("many") ou
 * nenhum ("unchanged").
 */
export type KycChangeSummary =
  | 'front'
  | 'back'
  | 'document'
  | 'selfie'
  | 'taxId'
  | 'addressProof'
  | 'many'
  | 'unchanged';

export interface KycChanges {
  /** Blocos do resumo com algo diferente do último envio. */
  stages: ReadonlySet<KycStage>;
  /** Null sem o retrato do envio (rascunho de antes desta versão). */
  summary: KycChangeSummary | null;
  /** Fotos trocadas, com destaque no resumo (43o). */
  front: boolean;
  back: boolean;
  selfie: boolean;
}

const NO_CHANGES: KycChanges = {
  stages: new Set(),
  summary: null,
  front: false,
  back: false,
  selfie: false,
};

/** O que mudou no rascunho desde o último envio. */
export function kycChanges(draft: KycDraft): KycChanges {
  let sent: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = JSON.parse(draft.sentDraft);
    if (parsed && typeof parsed === 'object') sent = parsed as Record<string, unknown>;
  } catch {
    // Sem retrato: nada a comparar.
  }
  if (!sent) return NO_CHANGES;

  const changed = new Set<SentField>();
  const stages = new Set<KycStage>();
  for (const [stage, fields] of STAGE_FIELDS) {
    for (const field of fields) {
      const before = typeof sent[field] === 'string' ? sent[field] : '';
      if (String(draft[field] ?? '') !== before) {
        changed.add(field);
        stages.add(stage);
      }
    }
  }

  // A chave Pix do tipo CPF é o próprio CPF: muda junto com ele.
  if (changed.has('taxId') && draft.pixKeyType === 'cpf') stages.add('pix');

  const only = (...fields: SentField[]) =>
    changed.size > 0 && [...changed].every((field) => fields.includes(field));
  const summary: KycChangeSummary =
    changed.size === 0
      ? 'unchanged'
      : only('docFrontUrl')
        ? 'front'
        : only('docBackUrl')
          ? 'back'
          : only('docType', 'docFrontUrl', 'docBackUrl')
            ? 'document'
            : only('selfieUrl')
              ? 'selfie'
              : only('taxId')
                ? 'taxId'
                : only('addressProofType', 'addressProofUrl')
                  ? 'addressProof'
                  : 'many';

  return {
    stages,
    summary,
    front: changed.has('docFrontUrl') || changed.has('docType'),
    back: changed.has('docBackUrl') || changed.has('docType'),
    selfie: changed.has('selfieUrl'),
  };
}
