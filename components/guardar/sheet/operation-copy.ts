import { Platform } from 'react-native';
import type { ParseKeys } from 'i18next';
import i18next from '@/lib/i18n';
import type { OperationErrorKind } from '@/lib/guardar/operation-errors';
import type { PiggyAsset } from '@/lib/utils/piggy';

// Textos dos sheets de Guardar e Tirar, por moeda e modo. Ficam juntos aqui
// porque variam nas duas dimensões ao mesmo tempo. As frases estão em
// lib/i18n/locales/<idioma>/guardar.ts (`op`), lidas no idioma do app a cada
// chamada.
//
// Regras (auditoria de 15/10/2026, com o Matheus):
// - Cada texto descreve o que de fato acontece. A assinatura da carteira é
//   automática (Privy, sem tela): nenhuma etapa fala em "assinar com a
//   biometria". A confirmação de identidade (biometria ou bloqueio de tela)
//   acontece antes de preparar, nos dois modais.
// - Vocabulário: no Lite, "guardar" e "tirar"; no Pro, "depósito no vault" e
//   "resgate". "Depósito" e "saque" no Lite são o Pix, então não aparecem aqui.
// - Nada promete prazo: a rede leva alguns segundos e pode levar mais.
// - O resgate queima cotas com tolerância de preço (slippage): o valor que
//   chega na carteira é "cerca de", nunca exato.

type Kind = 'save' | 'withdraw';

/**
 * Texto do Guardar no idioma do app, lido na hora. A chave é conferida pelo
 * tipo; as variáveis, pelo teste dos textos (as mesmas nos dois idiomas).
 */
function g(key: ParseKeys<'guardar'>, vars?: Record<string, string>): string {
  return (i18next.t as (key: string, options: object) => string)(key, { ns: 'guardar', ...vars });
}

/** "Valor em dólar" / "Valor em USDC". */
export function amountLabel(asset: PiggyAsset | null, symbol: string, isPro: boolean): string {
  if (isPro || !asset) return g('op.amountIn', { symbol });
  return g(`op.amountCoin.${asset}`);
}

// ─── Confirmação de identidade (antes de preparar) ──────────────────────────

// O bloqueio de tela tem nome diferente em cada sistema: "PIN" no Android
// (que também aceita padrão e senha), "código" no iPhone.
const IOS = Platform.OS === 'ios';

/** Etapa na tela enquanto o aparelho pede biometria ou bloqueio de tela. */
export function authProgress(kind: Kind, amount: string, isPro: boolean): { title: string; caption: string } {
  if (isPro) {
    return kind === 'save'
      ? { title: g('op.auth.proSaveTitle'), caption: g('op.auth.proSaveCaption', { amount }) }
      : { title: g('op.auth.proWithdrawTitle'), caption: g('op.auth.proWithdrawCaption', { amount }) };
  }
  const lock = g(IOS ? 'op.lockIos' : 'op.lockAndroid');
  return {
    title: g('op.auth.liteTitle'),
    caption: g(kind === 'save' ? 'op.auth.liteSaveCaption' : 'op.auth.liteWithdrawCaption', { lock, amount }),
  };
}

/**
 * Textos do pedido do sistema. No iOS só o título aparece, então o valor vai
 * nele; subtítulo e descrição são do Android.
 */
export function authPrompt(
  kind: Kind,
  amount: string,
  symbol: string,
  isPro: boolean,
): { promptMessage: string; promptSubtitle: string; promptDescription: string } {
  const which = isPro ? (kind === 'save' ? 'proSave' : 'proWithdraw') : kind === 'save' ? 'liteSave' : 'liteWithdraw';
  return {
    promptMessage: g(`op.prompt.${which}.message`, { amount }),
    promptSubtitle: g(`op.prompt.${which}.subtitle`, { symbol }),
    promptDescription: g(`op.prompt.${which}.description`),
  };
}

/** Aparelho sem nenhum bloqueio de tela: a operação não segue. */
export function deviceLockMessage(isPro: boolean): string {
  if (IOS) return g(isPro ? 'op.deviceLock.iosPro' : 'op.deviceLock.iosLite');
  return g(isPro ? 'op.deviceLock.androidPro' : 'op.deviceLock.androidLite');
}

// ─── Etapas ──────────────────────────────────────────────────────────────────

/** Criar o pedido e assinar (automático): uma etapa só. */
export function preparingProgress(kind: Kind, isPro: boolean): { title: string; caption: string } {
  if (isPro) {
    return {
      title: g('op.preparing.proTitle'),
      caption: g(kind === 'save' ? 'op.preparing.proSave' : 'op.preparing.proWithdraw'),
    };
  }
  return {
    title: g('op.preparing.liteTitle'),
    caption: g(kind === 'save' ? 'op.preparing.liteSave' : 'op.preparing.liteWithdraw'),
  };
}

/** Enviado: esperando a rede. */
export function confirmingCaption(kind: Kind, isPro: boolean): string {
  if (isPro) return g('op.confirming.pro');
  return g(kind === 'save' ? 'op.confirming.liteSave' : 'op.confirming.liteWithdraw');
}

/** Legenda do passo de confirmação quando passa do tempo normal. */
export function slowCaption(): string {
  return g('op.slow');
}

/** Tirar com o porquinho pausado: a pausa só barra guardar (Figma 16n). */
export function withdrawPausedNotice(isPro: boolean): string {
  return g(isPro ? 'op.paused.pro' : 'op.paused.lite');
}

/** Tirar com o saldo deste porquinho fora da leitura. */
export function unknownBalanceMessage(isPro: boolean): string {
  return g(isPro ? 'op.unknownBalance.pro' : 'op.unknownBalance.lite');
}

// ─── Valor acima do saldo ────────────────────────────────────────────────────

// "Disponível": no XLM, parte do saldo fica presa na reserva da conta.
export function overBalanceMessage(kind: Kind, isPro: boolean): string {
  if (kind === 'save') return g(isPro ? 'op.overBalance.savePro' : 'op.overBalance.saveLite');
  return g(isPro ? 'op.overBalance.withdrawPro' : 'op.overBalance.withdrawLite');
}

// ─── Sucesso ─────────────────────────────────────────────────────────────────

export function successCopy(kind: Kind, amount: string, isPro: boolean): { title: string; caption: string } {
  const which = kind === 'save' ? (isPro ? 'savePro' : 'saveLite') : isPro ? 'withdrawPro' : 'withdrawLite';
  return { title: g(`op.success.${which}.title`), caption: g(`op.success.${which}.caption`, { amount }) };
}

// ─── Erros ───────────────────────────────────────────────────────────────────

// A assinatura acontece antes do envio: se ela falha, nada saiu do lugar.
function signingMessage(kind: Kind, isPro: boolean): string {
  if (isPro) return g('op.signing.pro');
  return g(kind === 'save' ? 'op.signing.liteSave' : 'op.signing.liteWithdraw');
}

export function saveErrorMessage(kind: OperationErrorKind, asset: PiggyAsset | null, isPro: boolean): string {
  switch (kind) {
    case 'insufficient':
      if (asset === 'EURC') return g(isPro ? 'op.saveErrors.insufficientEurcPro' : 'op.saveErrors.insufficientEurcLite');
      if (asset === 'XLM') return g(isPro ? 'op.saveErrors.insufficientXlmPro' : 'op.saveErrors.insufficientXlmLite');
      return g(isPro ? 'op.saveErrors.insufficientPro' : 'op.saveErrors.insufficientLite');
    case 'network':
      return g('op.network');
    case 'session':
      return g('op.session');
    case 'biometrics':
      return g('op.authFailed');
    case 'deviceLock':
      return deviceLockMessage(isPro);
    case 'paused':
      return g(isPro ? 'op.saveErrors.pausedPro' : 'op.paused.lite');
    case 'signing':
      return signingMessage('save', isPro);
    case 'risks':
      return g(isPro ? 'op.saveErrors.risksPro' : 'op.saveErrors.risksLite');
    case 'risksMissing':
      return g(isPro ? 'op.saveErrors.risksMissingPro' : 'op.saveErrors.risksMissingLite');
    default:
      return g(isPro ? 'op.saveErrors.genericPro' : 'op.saveErrors.genericLite');
  }
}

export function withdrawErrorMessage(kind: OperationErrorKind, isPro: boolean): string {
  switch (kind) {
    case 'biometrics':
      return g('op.authFailed');
    case 'deviceLock':
      return deviceLockMessage(isPro);
    case 'signing':
      return signingMessage('withdraw', isPro);
    // "Saldo insuficiente" no resgate costuma ser o vault sem dinheiro livre,
    // não a pessoa: o saldo dela é o teto do campo. O texto vale para as duas.
    case 'insufficient':
      return g(isPro ? 'op.withdrawErrors.insufficientPro' : 'op.withdrawErrors.insufficientLite');
    case 'liquidity':
      return liquidityMessage(isPro);
    case 'network':
      return g('op.network');
    case 'session':
      return g('op.session');
    default:
      return g(isPro ? 'op.withdrawErrors.genericPro' : 'op.withdrawErrors.genericLite');
  }
}

/** Sem a moeda na carteira (Figma 08m). No Lite a troca ainda não existe. */
export function noFundsMessage(asset: PiggyAsset | null, symbol: string, isPro: boolean): string {
  if (isPro) return g('op.noFunds.pro', { symbol });
  // No XLM o saldo pode existir e estar todo preso na reserva da conta.
  return g(asset === 'XLM' ? 'op.noFunds.liteCrypto' : 'op.noFunds.liteCoin');
}

/** Sem dinheiro livre no porquinho: a operação falha na hora e nada sai. */
export function liquidityMessage(isPro: boolean): string {
  return g(isPro ? 'op.liquidity.pro' : 'op.liquidity.lite');
}

/** Na revisão do Tirar (euro e cripto): o que acontece se faltar liquidez. */
export function liquidityNote(isPro: boolean): string {
  return g(isPro ? 'op.liquidityNote.pro' : 'op.liquidityNote.lite');
}

// ─── Depois do envio ─────────────────────────────────────────────────────────
// Uma transação recusada pela rede não move nada (é atômica), então "nada
// saiu" é seguro de afirmar; sem confirmação, não é.

export function failedMessage(kind: Kind, isPro: boolean): string {
  if (kind === 'save') return g(isPro ? 'op.failed.savePro' : 'op.failed.saveLite');
  return g(isPro ? 'op.failed.withdrawPro' : 'op.failed.withdrawLite');
}

export function pendingTitle(): string {
  return g('op.pendingTitle');
}

/**
 * Enviado e sem confirmação no prazo. A transação é atômica: ou o valor muda
 * de lugar inteiro, ou nada sai. O saldo (lido da rede) é onde o resultado
 * aparece; o Histórico depende do registro do backend, que pode ficar para trás.
 * "Não recebemos a confirmação", e não "foi enviada": sem resposta do envio,
 * o app não sabe se a transação saiu do aparelho.
 */
export function pendingCaption(kind: Kind, isPro: boolean): string {
  if (isPro) return g(kind === 'save' ? 'op.pending.savePro' : 'op.pending.withdrawPro');
  return g(kind === 'save' ? 'op.pending.saveLite' : 'op.pending.withdrawLite');
}

/** Linha de estado enquanto o app segue verificando, depois do prazo normal. */
export function pendingChecking(): string {
  return g('op.checking');
}

/** O acompanhamento acabou sem resposta (a legenda acima já diz o que fazer). */
export function pendingGaveUp(isPro: boolean): string {
  return g(isPro ? 'op.gaveUp.pro' : 'op.gaveUp.lite');
}
