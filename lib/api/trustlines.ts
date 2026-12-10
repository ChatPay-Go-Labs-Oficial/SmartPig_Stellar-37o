import { apiClient } from './client';

export interface TrustlineSubmitResult {
  required: false;
  assetSymbol: string;
  txHash?: string;
}

export async function submitSignedTrustline(params: {
  walletAccountId: string;
  assetSymbol: string;
  signedXdr: string;
}): Promise<TrustlineSubmitResult> {
  const { walletAccountId, ...body } = params;
  const { data } = await apiClient.post<TrustlineSubmitResult>(
    `/wallets/${walletAccountId}/trustlines/submit`,
    body,
  );
  return data;
}

export interface TrustlineSubmitResponse {
  hash: string;
}

/**
 * Envia a autorização do dólar digital assinada no aparelho. Usada pelo
 * cadastro e pelo Sacar; o backend patrocina a taxa e devolve o hash.
 */
export async function submitTrustlineXdr(
  signedXdr: string,
  stellarAddress: string,
): Promise<TrustlineSubmitResponse> {
  const { data } = await apiClient.post('/wallets/trustline/submit', { signedXdr, stellarAddress });
  return data;
}
