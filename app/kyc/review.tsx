import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { usePrivy } from '@privy-io/expo';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, ListCard, V2Icon } from '@/components/v2';
import { DocumentSummary } from '@/components/kyc/DocumentArt';
import { KycNotice } from '@/components/kyc/KycNotice';
import { KycScreen } from '@/components/kyc/KycScreen';
import { LINK_HIT_SLOP } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { accountType, coBankName, lastDigits } from '@/lib/kyc/bank-account';
import { documentsReady, isKycDocType } from '@/lib/kyc/documents';
import { findLoginEmail } from '@/lib/kyc/login-email';
import { formatPixKey, isPixKeyType } from '@/lib/kyc/pix-key';
import { findPlaceState } from '@/lib/kyc/places';
import { proofsReady } from '@/lib/kyc/proofs';
import {
  KycSubmitError,
  kycDataReady,
  pixKeyReady,
  submitKycDraft,
  type KycSubmitFailure,
} from '@/lib/kyc/submit';
import { cleanName, formatDateBR, formatTaxId } from '@/lib/kyc/validation';
import { blindpayKeys, useBlindPayReceiver } from '@/lib/queries/blindpay.queries';
import { authenticateWithDeviceBiometrics } from '@/lib/security/biometrics';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useKycDraftStore, type KycStage } from '@/lib/stores/kyc-draft.store';

/** O que aparece no aviso de erro (42g): a troca de conta não tem aviso. */
type ShownFailure = Exclude<KycSubmitFailure, 'account'>;

/**
 * Revisar e enviar (42b; termos não aceitos, 42f; enviando, 42c; erro, 42g).
 * O resumo vem do rascunho e cada bloco tem o seu "Editar". O envio segue em
 * passos que continuam de onde pararam (lib/kyc/submit).
 */
export default function KycReviewScreen() {
  const { t, country } = useKycTranslation();
  const accent = useAccent();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { user } = usePrivy();
  const loginEmail = findLoginEmail(user);
  const contractId = useAuthStore((s) => s.contractId);
  const walletAddress = useAuthStore((s) => s.walletAddress);
  const draft = useKycDraftStore((s) => s.draft);
  const { data: receiver, isFetching: receiverFetching } = useBlindPayReceiver(contractId);

  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<ShownFailure | null>(null);
  const mounted = useRef(true);
  // Marca de novo ao montar: a recarga do app em desenvolvimento desmonta e
  // monta os efeitos sem recriar a tela, e o fim do envio não sairia dela.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useHoldBack(sending);

  // Um "Editar" que volta sem terminar a etapa não deixa a retomada (40f)
  // presa na tela onde ele parou: a revisão mostra o que falta.
  // A situação guardada pode ser de antes de uma recusa (o "Enviar novamente"
  // logo depois do envio): o aceite dos termos depende dela, e o envio espera a
  // consulta nova.
  useFocusEffect(
    useCallback(() => {
      useKycDraftStore.getState().setResumeAt(null);
      if (contractId) {
        void queryClient.invalidateQueries({ queryKey: blindpayKeys.receiver(contractId) });
      }
    }, [queryClient, contractId]),
  );

  const dataReady = kycDataReady(draft, loginEmail);
  const docsReady = documentsReady(draft);
  // Os comprovantes, só na Colômbia.
  const withProofs = country === 'CO';
  const proofsOk = !withProofs || proofsReady(draft);
  const pixReady = pixKeyReady(draft);
  // O cadastro já chegou à BlindPay (o envio parou depois dele): o aceite
  // valeu. Recusado, o reenvio pede um aceite novo.
  const termsAccepted =
    receiver && receiver.kycStatus !== 'REJECTED'
      ? true
      : draft.tosId !== '' && draft.tosId !== draft.submittedTosId;
  const canSend =
    !receiverFetching &&
    dataReady &&
    docsReady &&
    proofsOk &&
    pixReady &&
    termsAccepted &&
    !!contractId &&
    !!walletAddress;

  function edit(stage: KycStage) {
    if (sending) return;
    if (stage === 'data') {
      router.push('/kyc/name');
    } else if (stage === 'documents') {
      router.push('/kyc/document');
    } else if (stage === 'proofs') {
      router.push('/kyc/address-proof');
    } else {
      // Vindo da chave (42a) ou da conta (42i), volta a ela; pela retomada
      // também, que abre as duas.
      const payout = country === 'BR' ? 'pix' : 'account';
      const state = navigation.getState();
      const previous = state ? state.routes[state.index - 1] : undefined;
      if (previous?.name === payout) router.back();
      else router.push(`/kyc/${payout}`);
    }
  }

  function openTerms() {
    if (!sending) router.push('/kyc/terms');
  }

  async function submit() {
    if (!canSend || sending || !contractId || !walletAddress) return;
    setFailure(null);
    setSending(true);
    try {
      await submitKycDraft({
        userId: contractId,
        walletAddress,
        loginEmail,
        confirm: async () => {
          const result = await authenticateWithDeviceBiometrics({
            promptMessage: t('submit.biometric.title'),
            promptSubtitle: t('submit.biometric.subtitle'),
            promptDescription: t('submit.biometric.description'),
          });
          return result.success;
        },
      });
    } catch (error) {
      // O cadastro pode ter chegado à BlindPay antes da falha.
      void queryClient.invalidateQueries({ queryKey: blindpayKeys.receiver(contractId) });
      if (!mounted.current) return;
      setSending(false);
      const reason = error instanceof KycSubmitError ? error.failure : 'server';
      if (reason !== 'account') setFailure(reason);
      return;
    }
    useKycDraftStore.getState().completeStage('pix');
    void queryClient.resetQueries({ queryKey: blindpayKeys.kycStatus(contractId) });
    void queryClient.invalidateQueries({ queryKey: blindpayKeys.receiver(contractId) });
    if (!mounted.current) return;
    // A revisão sai da pilha: o voltar do 42d não volta para ela.
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'sent' }] }));
  }

  const name = [cleanName(draft.firstName), cleanName(draft.lastName)].filter(Boolean).join(' ');
  const street = [draft.street.trim(), draft.number.trim(), draft.complement.trim()]
    .filter(Boolean)
    .join(', ');
  const address = [
    street,
    draft.neighborhood.trim(),
    [draft.city, findPlaceState(country, draft.state)?.short ?? draft.state]
      .filter(Boolean)
      .join(', '),
  ]
    .filter(Boolean)
    .join(' · ');
  const docType = isKycDocType(draft.docType) ? draft.docType : null;

  return (
    <KycScreen
      progress="review"
      onBack={() => {
        if (!sending) router.back();
      }}
      title={t('submit.title')}
      subtitle={t('submit.subtitle')}
      footer={
        <Button3D
          label={failure ? t('submit.retry') : t('submit.action')}
          loading={sending}
          loadingLabel={t('submit.sending')}
          disabled={!canSend}
          onPress={submit}
        />
      }
    >
      {failure ? (
        <KycNotice
          tone="error"
          icon="alert"
          title={
            failure === 'biometric' ? t('submit.error.biometricTitle') : t('submit.error.title')
          }
          message={t(`submit.error.${failure}`)}
        />
      ) : null}

      <ListCard style={styles.summary}>
        <ReviewBlock stage="data" onEdit={edit} incomplete={!dataReady}>
          <View style={styles.lines}>
            {name ? <Text style={styles.value}>{name}</Text> : null}
            {draft.taxId && draft.birthDate ? (
              <Text style={styles.line}>
                {t('submit.identity', {
                  cpf: formatTaxId(country, draft.taxId),
                  birthDate: formatDateBR(draft.birthDate),
                })}
              </Text>
            ) : null}
            {address ? <Text style={styles.line}>{address}</Text> : null}
          </View>
        </ReviewBlock>

        <ReviewBlock stage="documents" onEdit={edit} incomplete={!docsReady}>
          {docType ? (
            <View style={styles.documents}>
              <DocumentSummary type={docType} />
              {docsReady ? (
                <Text style={styles.line}>
                  {draft.docSource === 'pdf' && (docType === 'ID_CARD' || docType === 'DRIVERS')
                    ? t('submit.documentsPdf', { context: docType })
                    : t('submit.documents', { context: docType })}
                </Text>
              ) : null}
            </View>
          ) : null}
        </ReviewBlock>

        {withProofs ? (
          <ReviewBlock stage="proofs" onEdit={edit} incomplete={!proofsOk}>
            {proofsOk ? <Text style={styles.value}>{t('submit.proofs')}</Text> : null}
          </ReviewBlock>
        ) : null}

        <ReviewBlock stage="pix" onEdit={edit} incomplete={!pixReady}>
          {!pixReady ? null : country === 'CO' ? (
            // "Bancolombia · Poupança · 4321" (42b).
            <Text style={styles.value}>
              {t('submit.bankAccount', {
                bank: coBankName(draft.bankCode) ?? '',
                kind: t(`account.kinds.${draft.accountKind === 'checking' ? 'checking' : 'saving'}` as const),
                last: lastDigits(draft.account),
              })}
            </Text>
          ) : country !== 'BR' ? (
            // "CLABE · 012180001234567890", "Alias · ana.fernandez.mp" (42b).
            <Text style={styles.value}>
              {t('submit.pixKey', {
                type: t(`account.types.${accountType(country, draft.account)}` as const),
                key: draft.account,
              })}
            </Text>
          ) : isPixKeyType(draft.pixKeyType) ? (
            <Text style={styles.value}>
              {t('submit.pixKey', {
                type: t(`pix.types.${draft.pixKeyType}` as const),
                key: formatPixKey(draft.pixKeyType, draft.pixKey, draft.taxId),
              })}
            </Text>
          ) : null}
        </ReviewBlock>
      </ListCard>

      <Pressable
        onPress={openTerms}
        style={({ pressed }) => [
          styles.terms,
          termsAccepted
            ? { backgroundColor: accent.alpha(0.06), borderColor: accent.alpha(0.32) }
            : styles.termsIdle,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={
          termsAccepted
            ? `${t('submit.terms.acceptedTitle')}. ${t('submit.terms.acceptedSubtitle')}. ${t('submit.terms.view')}`
            : `${t('submit.terms.title')}. ${t('submit.terms.subtitle')}. ${t('submit.terms.action')}`
        }
      >
        <View style={[styles.mark, termsAccepted ? { backgroundColor: accent.base } : styles.markIdle]}>
          {termsAccepted ? <V2Icon name="check" size={14} color={V2Colors.onPrimary} /> : null}
        </View>
        <View style={styles.termsTexts}>
          <Text style={styles.termsTitle}>
            {termsAccepted ? t('submit.terms.acceptedTitle') : t('submit.terms.title')}
          </Text>
          <Text style={styles.termsSubtitle}>
            {termsAccepted ? t('submit.terms.acceptedSubtitle') : t('submit.terms.subtitle')}
          </Text>
        </View>
        <Text style={[styles.link, { color: accent.light }]}>
          {termsAccepted ? t('submit.terms.view') : t('submit.terms.action')}
        </Text>
      </Pressable>
    </KycScreen>
  );
}

/** Bloco do resumo: o nome da etapa, o "Editar" e o que foi preenchido nela. */
function ReviewBlock({
  stage,
  onEdit,
  incomplete,
  children,
}: {
  stage: KycStage;
  onEdit: (stage: KycStage) => void;
  incomplete: boolean;
  children: ReactNode;
}) {
  const { t } = useKycTranslation();
  const accent = useAccent();
  const title = t(`stages.${stage}.title` as const);

  return (
    <View style={styles.block}>
      <View style={styles.blockHeader}>
        <Text style={styles.blockTitle} accessibilityRole="header">
          {title}
        </Text>
        <Pressable
          onPress={() => onEdit(stage)}
          hitSlop={LINK_HIT_SLOP}
          style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t('submit.editLabel', { section: title })}
        >
          <V2Icon name="pencil" size={13} color={accent.light} />
          <Text style={[styles.link, { color: accent.light }]}>{t('submit.edit')}</Text>
        </Pressable>
      </View>
      {children}
      {incomplete ? <Text style={styles.incomplete}>{t('submit.incomplete')}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma 42b: raio de 18 e borda de 10%, como a lista da chave (42a).
  summary: {
    borderRadius: 18,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  block: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  blockTitle: {
    flex: 1,
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  link: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
  lines: {
    gap: 2,
  },
  value: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  line: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  documents: {
    gap: 8,
  },
  incomplete: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.error,
  },
  terms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  termsIdle: {
    backgroundColor: V2Colors.surface,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  mark: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markIdle: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  termsTexts: {
    flex: 1,
    gap: 3,
  },
  termsTitle: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  termsSubtitle: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  pressed: {
    opacity: 0.8,
  },
});
