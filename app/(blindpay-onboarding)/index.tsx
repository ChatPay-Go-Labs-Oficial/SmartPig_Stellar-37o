import { useEffect, useRef } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import { OnboardingBackButton } from '@/components/ui/OnboardingBackButton';
import { Colors, Accent, Font, FontSize, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useBlindPayReceiver, useKycStatus } from '@/lib/queries/blindpay.queries';
import { safeReplace } from '@/lib/navigation/safe-replace';

/**
 * Entrada do Pix para quem não está liberado: decide entre o cadastro novo
 * (app/kyc), a situação da análise (pending) e o app. O preenchimento antigo
 * saiu com a parte 3 do cadastro novo; esta tela e a pending saem na 2ª PR
 * (Sua verificação).
 */
export default function BlindPayOnboardingIndex() {
  const contractId = useAuthStore((s) => s.contractId);

  const { data: receiver, isLoading: receiverLoading, error, refetch } =
    useBlindPayReceiver(contractId);
  const { data: kyc, isLoading: kycLoading } = useKycStatus(contractId);

  // Rotear antes do status do KYC chegar mandaria um recusado pra /(tabs) —
  // é justamente a decisão que depende dele.
  const isLoading = receiverLoading || kycLoading;

  const hasRouted = useRef(false);

  useEffect(() => {
    if (isLoading || hasRouted.current) return;

    // Sem cadastro na BlindPay: o cadastro Pix novo, que retoma o rascunho.
    if (receiver === null) {
      hasRouted.current = true;
      safeReplace('/kyc');
      return;
    }

    if (error || !receiver) return;

    hasRouted.current = true;

    // Recusado: o aviso com o motivo e o "Enviar novamente", que leva ao
    // cadastro novo. Conta e carteira de pé não dizem nada aqui: um cadastro
    // recusado mantém os dois.
    if (kyc?.kycStatus === 'REJECTED') {
      safeReplace('/(blindpay-onboarding)/pending');
      return;
    }

    // O envio parou depois do cadastro, sem a chave Pix ou a carteira: o
    // cadastro novo continua do passo que faltou (lib/kyc/submit).
    const hasBankAccount = (receiver.bankAccounts?.length ?? 0) > 0;
    const hasWallet = (receiver.blockchainWallets?.length ?? 0) > 0;
    if (!hasBankAccount || !hasWallet) {
      safeReplace('/kyc');
      return;
    }

    if (kyc && kyc.kycStatus !== 'APPROVED' && kyc.kycStatus !== 'APPROVED_RFI') {
      safeReplace('/(blindpay-onboarding)/pending');
      return;
    }

    safeReplace('/(tabs)');
  }, [receiver, isLoading, error, kyc]);

  if (error && !receiver) {
    return (
      <View style={styles.container}>
        <View style={styles.backBtnWrap}>
          <OnboardingBackButton />
        </View>
        <Text style={styles.errorText}>Não foi possível verificar sua conta</Text>
        <PressableScale onPress={() => refetch()}>
          <Text style={styles.retryBtn}>Tentar novamente</Text>
        </PressableScale>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator color={Accent.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing[6],
    gap: 16,
  },
  backBtnWrap: {
    position: 'absolute',
    top: 60,
    left: Spacing[6],
  },
  errorText: {
    fontSize: FontSize.body,
    fontFamily: Font.regular,
    color: Accent.destructive,
    textAlign: 'center',
  },
  retryBtn: {
    fontSize: FontSize.body,
    fontFamily: Font.bold,
    color: Accent.primary,
  },
});
