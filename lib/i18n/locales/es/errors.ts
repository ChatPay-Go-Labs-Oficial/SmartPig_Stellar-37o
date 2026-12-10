import type { errors as pt } from '../pt-BR/errors';
import type { Translation } from '../../types';

export const errors: Translation<typeof pt> = {
  stellar: {
    invalidAmount: 'Ingresa un monto de USDC válido con hasta 7 decimales.',
    invalidAddress: 'Dirección de destino inválida.',
    sameWallet: 'La billetera de destino debe ser distinta de la de origen.',
    memoTooLong: 'El memo puede tener como máximo 28 bytes.',
    accountNotFound: 'No encontramos la cuenta de destino en la red Stellar.',
    noTrustline: 'La billetera de destino no tiene trustline para este USDC.',
    trustlineNotAuthorized: 'La trustline USDC de la billetera de destino no está autorizada.',
    trustlineLimit: 'La trustline de destino no tiene límite disponible.',
    usdcBalance: 'Saldo de USDC insuficiente.',
    badSignature: 'La firma recibida no corresponde a la billetera de origen.',
    noHash: 'La red no devolvió el hash de la transacción.',
    opNotAuthorized: 'La trustline USDC no está autorizada para esta operación.',
    badAuth: 'La firma no está autorizada para la billetera de origen.',
    badSequence: 'La cuenta se actualizó. Intenta enviar de nuevo.',
    xlmBalance: 'Saldo de XLM insuficiente para pagar la comisión o mantener la reserva de la cuenta.',
    cancelled: 'Firma cancelada.',
    network: 'Error de conexión con la red Stellar.',
    refused: 'La red Stellar rechazó la transacción ({{code}}).',
    generic: 'No pudimos procesar la transferencia.',
    assetUnavailable: 'Moneda no disponible en esta red.',
    assetNotAccepted: 'La cuenta de destino no recibe esta moneda.',
    assetLimit: 'La cuenta de destino no tiene límite para este monto.',
    sameAccount: 'La cuenta de destino es la tuya.',
    balance: 'Saldo insuficiente.',
    giftAgent: 'Dirección del agente de reclamo inválida.',
    giftId: 'Identificador del regalo inválido.',
    giftDeadline: 'El plazo del regalo es inválido o ya venció.',
    giftXlmReserve:
      'Saldo de XLM insuficiente para reservar el regalo en la red (la reserva se devuelve al reclamarlo).',
    walletNotConnected: 'Billetera no conectada. Vuelve a conectarla.',
    signerNotReady: 'La firma no está lista. Inicia sesión de nuevo.',
  },
  notAuthenticated: 'Sesión no iniciada. Inicia sesión de nuevo.',
};
