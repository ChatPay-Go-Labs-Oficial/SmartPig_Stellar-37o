import { router } from 'expo-router';
import { useKycCountry } from '@/hooks/use-kyc-country';
import { isKycCountry } from '@/lib/kyc/country';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useBlindPayReceiver, useKycStatus } from '@/lib/queries/blindpay.queries';

/**
 * Porta de entrada do Pix (depósito e saque via BlindPay).
 *
 * Quem ainda não tem conta bancária + carteira cadastradas, ou não está com o
 * KYC liberado, vai para o cadastro ou para a Sua verificação em vez de abrir
 * o modal de ramp. Usado pelo seletor V1 da exclusão de conta; a Carteira tem
 * o próprio sheet (PixRampSheet).
 *
 * `enabled` controla quando as consultas rodam (ex.: só com o seletor aberto).
 */
export function usePixRampGate(enabled: boolean) {
  const contractId = useAuthStore((s) => s.contractId);
  const { data: receiver, isLoading: receiverLoading } = useBlindPayReceiver(
    enabled ? contractId : null,
  );
  const { data: kyc, isLoading: kycLoading } = useKycStatus(enabled ? contractId : null);
  // O país do cadastro, ou o da conta sem cadastro (o mesmo da situação).
  const accountCountry = useKycCountry();
  const country = isKycCountry(receiver?.country) ? receiver.country : accountCountry;

  const isLoading = receiverLoading || kycLoading;
  // `approved_rfi` também libera: nesse estado a BlindPay mantém o cliente
  // operacional, o RFI aberto só precisa ser respondido antes do prazo.
  const isKycCleared = kyc?.kycStatus === 'APPROVED' || kyc?.kycStatus === 'APPROVED_RFI';

  /**
   * Abre o ramp (`onReady`) ou leva ao cadastro. Devolve `false` sem fazer
   * nada enquanto as consultas não terminaram.
   */
  function proceed(onReady: () => void): boolean {
    // Enquanto as consultas ainda estão em andamento os dados são `undefined` —
    // sem essa trava, um toque rápido manda até usuário já cadastrado pro
    // cadastro à toa.
    if (isLoading) return false;

    // Sem cadastro na BlindPay (o backend respondeu 404): o cadastro.
    if (receiver === null) {
      router.push('/kyc');
      return true;
    }

    const hasRampAccounts =
      receiver &&
      (receiver.bankAccounts?.length ?? 0) > 0 &&
      (receiver.blockchainWallets?.length ?? 0) > 0;

    // Ter conta e wallet não basta: um KYC recusado ou em análise deixa os dois
    // registros de pé, e mandar esse usuário para o modal de ramp só produz um
    // erro cru vindo da BlindPay lá na frente. A Sua verificação mostra a
    // situação, ou leva ao cadastro quando ele parou no meio.
    // O Pix em reais é só do Brasil: aprovado em outro país também vai à Sua
    // verificação, de onde Depositar e Sacar mostram o "Em breve" até o
    // depósito e o saque do país existirem.
    if (!hasRampAccounts || !isKycCleared || country !== 'BR') {
      router.push('/verification');
      return true;
    }
    onReady();
    return true;
  }

  return { isLoading, kycStatus: kyc?.kycStatus, proceed };
}
