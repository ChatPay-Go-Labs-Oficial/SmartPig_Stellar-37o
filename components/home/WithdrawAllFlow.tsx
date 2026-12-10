import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { RampMethodSelector, TransferModal, WithdrawModal } from '@/components/ui';
import { WithdrawSheet } from '@/components/wallet/withdraw/WithdrawSheet';
import { useHoldNotificationsPrompt } from '@/hooks/use-hold-notifications-prompt';
import { useKycSituation } from '@/hooks/use-kyc-situation';
import { useRampCapabilities } from '@/lib/queries/ramp.queries';

interface WithdrawAllFlowProps {
  /** Parâmetro `sacar` da rota da Home. */
  trigger: string | undefined;
  vaultId: string;
  assetSymbol: string;
  dfTokens: string;
  underlyingBalance: string;
  walletUsdc: number;
}

/**
 * Seletor de saque que a Exclusão de conta abre pela Home
 * (`/(tabs)?sacar=1`, DeleteAccountSheet): quem ainda tem dinheiro precisa
 * tirar antes de excluir. A Home V2 não tem mais os botões de saque (moram na
 * Carteira e na Guardar); este fluxo fica só para essa entrada.
 *
 * O ref garante que fechar o seletor não o reabra enquanto o parâmetro
 * seguir na rota.
 */
export function WithdrawAllFlow({
  trigger,
  vaultId,
  assetSymbol,
  dfTokens,
  underlyingBalance,
  walletUsdc,
}: WithdrawAllFlowProps) {
  const [methodOpen, setMethodOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [offrampOpen, setOfframpOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const handled = useRef(false);
  // O saque para a conta do cadastro: a forma do país, como na Carteira.
  const kyc = useKycSituation(trigger === '1');
  const capabilitiesQuery = useRampCapabilities(offrampOpen);
  const capabilities = capabilitiesQuery.data
    ? (capabilitiesQuery.data.find((c) => c.country === kyc.country) ?? null)
    : capabilitiesQuery.isError
      ? null
      : undefined;
  // A pré-tela de notificações não sobe por cima do saque, nem depois dele:
  // quem chega pela Exclusão de conta não recebe o pedido nesta sessão.
  useHoldNotificationsPrompt(
    trigger === '1' || methodOpen || vaultOpen || offrampOpen || transferOpen,
  );

  useEffect(() => {
    if (trigger !== '1' || handled.current) return;
    handled.current = true;
    setMethodOpen(true);
  }, [trigger]);

  return (
    <>
      <RampMethodSelector
        visible={methodOpen}
        type="withdraw"
        onSelectStellar={() => {
          setMethodOpen(false);
          setVaultOpen(true);
        }}
        onSelectRamp={() => {
          setMethodOpen(false);
          setOfframpOpen(true);
        }}
        onSelectTransfer={() => {
          setMethodOpen(false);
          setTransferOpen(true);
        }}
        onClose={() => setMethodOpen(false)}
      />
      <WithdrawModal
        visible={vaultOpen}
        vaultId={vaultId}
        dfTokens={dfTokens}
        underlyingBalance={underlyingBalance}
        assetSymbol={assetSymbol}
        onClose={() => setVaultOpen(false)}
      />
      <WithdrawSheet
        visible={offrampOpen}
        onClose={() => setOfframpOpen(false)}
        country={kyc.country}
        capabilities={capabilities}
        balance={walletUsdc}
        onNeedsKyc={() => {
          setOfframpOpen(false);
          router.push('/verification');
        }}
        onAddAccount={() => {
          setOfframpOpen(false);
          router.push('/kyc');
        }}
        onCheckAccount={() => {
          setOfframpOpen(false);
          router.push('/verification');
        }}
      />
      <TransferModal visible={transferOpen} onClose={() => setTransferOpen(false)} />
    </>
  );
}
