import type { RampKycSituationDetail } from '@/lib/api/ramp';

/**
 * Passo extra do México (Figma 52c a 52p): as telas e a ordem delas. O que
 * falta vem do servidor, que consulta o parceiro: quem saiu no meio volta à
 * primeira etapa que falta, e quem já enviou tudo vai para a situação.
 */
export type ExtraStepScreen = 'rfc' | 'occupation' | 'address-proof' | 'selfie' | 'status';

/** As etapas, na ordem; a situação vem depois. */
const ORDER: readonly [ExtraStepScreen, string][] = [
  ['rfc', 'tax_id'],
  ['occupation', 'occupation'],
  ['address-proof', 'address_proof'],
  ['selfie', 'selfie'],
];

/** A tela seguinte, pela situação do cadastro no parceiro; sem situação, o começo. */
export function nextExtraStepScreen(
  situation: RampKycSituationDetail | null | undefined,
): ExtraStepScreen {
  if (!situation) return 'rfc';
  if (situation.status !== 'not_started' && situation.status !== 'incomplete') return 'status';
  const missing: readonly string[] = situation.missing ?? [];
  return ORDER.find(([, item]) => missing.includes(item))?.[0] ?? 'rfc';
}

/** Já enviado: a tela é a da situação (em análise, aprovado ou recusado). */
export function isExtraStepSent(situation: RampKycSituationDetail | null | undefined): boolean {
  return nextExtraStepScreen(situation) === 'status';
}

/**
 * Andamento do indicador do cabeçalho, em nonos, como o cadastro: 3 etapas
 * de 3 passos. A selfie tem o aviso (52h) e a tela do parceiro (52i).
 */
export const EXTRA_STEP_PROGRESS = {
  rfc: 1 / 9,
  occupation: 2 / 9,
  addressProof: 4 / 9,
  selfie: 7 / 9,
} as const;

/** RFC de pessoa física: 4 letras, a data (AAMMDD) e a homoclave (3). */
export const RFC_PATTERN = /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/;
export const RFC_LENGTH = 13;

/** Só o que entra num RFC, em maiúsculas. */
export function cleanRfc(text: string): string {
  return text
    .toUpperCase()
    .replace(/[^A-ZÑ&0-9]/g, '')
    .slice(0, RFC_LENGTH);
}
