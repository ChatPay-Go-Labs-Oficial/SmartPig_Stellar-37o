/**
 * Pagamento com PSE (Colômbia): o banco de onde sai o dinheiro e o celular de
 * quem paga, pedidos antes da cotação.
 */

/**
 * Código do banco no PSE a partir do código da lista do cadastro (CO_BANKS).
 *
 * A BlindPay não tem lista de bancos do PSE: o código vai como texto livre.
 * O exemplo dela e o sandbox usam 1007 para o Bancolombia, que na lista do
 * cadastro (ACH) é 007. Os de três dígitos ou menos ganham "1" na frente (2 →
 * 1002, 66 → 1066); os de quatro ficam como estão. Decisão de 08/12/2026,
 * registrada na spec da Tranche 2, para conferir no primeiro depósito real.
 */
export function psePayerBankCode(cadastroCode: string): string {
  const digits = cadastroCode.replace(/\D/g, '');
  return digits.length >= 4 ? digits : `1${digits.padStart(3, '0')}`;
}

/** Celular na Colômbia: 10 dígitos depois do +57. */
export const CO_PHONE_DIGITS = 10;

/**
 * Só os dígitos do celular, sem o +57: o que se digita ou o Android preenche
 * ("+57 300 123 4567", "3001234567").
 */
export function coPhoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length > CO_PHONE_DIGITS && digits.startsWith('57')) digits = digits.slice(2);
  return digits.slice(0, CO_PHONE_DIGITS);
}

/** "3001234567" → "300 123 4567", aos poucos enquanto se digita. */
export function formatCoPhone(digits: string): string {
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)].filter(Boolean);
  return parts.join(' ');
}

/** O formato que o backend pede: "+573001234567". */
export function coPhoneE164(digits: string): string {
  return `+57${digits}`;
}
