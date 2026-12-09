/**
 * Mensagens dos erros montados fora das telas (lib/stellar e consultas). O
 * texto sai no idioma do momento em que o erro acontece.
 */
export const errors = {
  stellar: {
    invalidAmount: 'Informe um valor USDC válido com até 7 casas decimais.',
    invalidAddress: 'Endereço de destino inválido.',
    sameWallet: 'A carteira de destino deve ser diferente da carteira de origem.',
    memoTooLong: 'O memo deve ter no máximo 28 bytes.',
    accountNotFound: 'Conta de destino não encontrada na rede Stellar.',
    noTrustline: 'A carteira de destino não possui trustline para este USDC.',
    trustlineNotAuthorized: 'A trustline USDC da carteira de destino não está autorizada.',
    trustlineLimit: 'A trustline de destino não possui limite disponível.',
    usdcBalance: 'Saldo USDC insuficiente.',
    badSignature: 'A assinatura retornada não corresponde à carteira de origem.',
    noHash: 'Horizon não retornou o hash da transação.',
    opNotAuthorized: 'A trustline USDC não está autorizada para esta operação.',
    badAuth: 'A assinatura não está autorizada para a carteira de origem.',
    badSequence: 'A conta foi atualizada. Tente enviar novamente.',
    xlmBalance: 'Saldo XLM insuficiente para pagar a taxa ou manter a reserva da conta.',
    cancelled: 'Assinatura cancelada.',
    network: 'Erro de conexão com a rede Stellar.',
    refused: 'A rede Stellar recusou a transação ({{code}}).',
    generic: 'Não foi possível processar a transferência.',
    assetUnavailable: 'Moeda indisponível nesta rede.',
    assetNotAccepted: 'A conta de destino não recebe esta moeda.',
    assetLimit: 'A conta de destino não tem limite para este valor.',
    sameAccount: 'A conta de destino é a sua.',
    balance: 'Saldo insuficiente.',
    giftAgent: 'Endereço do agente de resgate inválido.',
    giftId: 'Identificador do presente inválido.',
    giftDeadline: 'O prazo do presente é inválido ou já expirou.',
    giftXlmReserve:
      'Saldo XLM insuficiente para reservar o presente na rede (a reserva é devolvida no resgate).',
    walletNotConnected: 'Carteira não conectada. Reconecte.',
    signerNotReady: 'Privy signer não inicializado. Faça login novamente.',
  },
  notAuthenticated: 'Usuário não autenticado. Faça login novamente.',
} as const;
