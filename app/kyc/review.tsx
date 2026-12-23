import { hasBrazilProfile, hasIdentityDeclaration, isNationality } from '@/lib/kyc/blindpay-profile';
import { WalletDeclarationFields } from '@/components/kyc/WalletDeclarationFields';
import { getWalletCompliance } from '@/lib/api/blindpay';
import { walletDeclaration } from '@/lib/kyc/wallet-compliance';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { CommonActions } from '@react-navigation/native';
import { useQuery,useQueryClient } from '@tanstack/react-query';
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
import { kycChanges } from '@/lib/kyc/sent';
import {
  KycSubmitError,
  kycDataReady,
  pixKeyReady,
  submitKycDraft,
  type KycSubmitFailure,
} from '@/lib/kyc/submit';
import { formatDateBR, formatTaxId } from '@/lib/kyc/validation';
import { blindpayKeys, useBlindPayReceiver } from '@/lib/queries/blindpay.queries';
import { authenticateWithDeviceBiometrics } from '@/lib/security/biometrics';
import { useAuthStore } from '@/lib/stores/auth.store';
import {
  draftCountry,
  draftFullName,
  useKycDraftStore,
  type KycStage,
} from '@/lib/stores/kyc-draft.store';

/** O que aparece no aviso de erro (42g): a troca de conta não tem aviso. */
type ShownFailure = Exclude<KycSubmitFailure, 'account'>;

/** Andamento do cabeçalho no reenvio (Figma 43n: 235 de 249). */
const RESEND_FRACTION = 235 / 249;

/**
 * Revisar e enviar (42b; termos não aceitos, 42f; enviando, 42c; erro, 42g).
 * O resumo vem do rascunho e cada bloco tem o seu "Editar". O envio segue em
 * passos que continuam de onde pararam (lib/kyc/submit).
 *
 * Depois de uma recusa, é o reenvio (43n e 43o): o que mudou desde o último
 * envio ganha selo, a foto nova ganha borda e os termos pedem aceite de novo.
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
  // O cadastro do país deste rascunho (o da conta: ver app/kyc/_layout).
  const { data: receiver, isFetching: receiverFetching } = useBlindPayReceiver(
    contractId,
    draftCountry(draft),
  );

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

  const needsNewKyc=!receiver||receiver.kycStatus==='REJECTED';
  const walletStatus=useQuery({queryKey:['wallet-compliance',contractId,walletAddress,'BR'],
    queryFn:()=>getWalletCompliance(walletAddress!),enabled:country==='BR'&&!!contractId&&!!walletAddress&&!needsNewKyc,staleTime:0});
  const declared=!needsNewKyc&&walletStatus.data?.complete===true&&walletStatus.data?.registered===true;
  const canDeclare=needsNewKyc||!walletStatus.data?.ownerType||walletStatus.data.ownerType==='self_custody';
  const dataReady = kycDataReady(draft, loginEmail) && (!needsNewKyc||isNationality(draft.nationality)&&(draft.nationality===country||!!draft.nationalTaxId.trim()));
  const docsReady = documentsReady(draft)&&(!needsNewKyc||hasIdentityDeclaration(draft));
  // Os comprovantes, só na Colômbia.
  const withProofs = country === 'CO'||draft.nationality==='BR';
  const proofsOk = (!needsNewKyc||hasBrazilProfile(draft))&&(country!=='CO'||proofsReady(draft));
  const pixReady = pixKeyReady(draft);
  // O cadastro já chegou à BlindPay (o envio parou depois dele): o aceite
  // valeu. Recusado, o reenvio pede um aceite novo.
  const termsAccepted =
    receiver && receiver.kycStatus !== 'REJECTED'
      ? true
      : draft.tosId !== '' && draft.tosId !== draft.submittedTosId;
  // O reenvio: o que mudou desde o último envio (lib/kyc/sent).
  const resending = receiver?.kycStatus === 'REJECTED';
  const changes = resending ? kycChanges(draft) : null;
  const changedPhotos = changes
    ? [changes.front, changes.back, changes.selfie].filter(Boolean).length
    : 0;
  const badge = (stage: KycStage) =>
    !changes?.stages.has(stage)
      ? undefined
      : stage !== 'documents'
        ? t('submit.resend.changed')
        : changedPhotos > 1
          ? t('submit.resend.newPhotos')
          : t('submit.resend.newPhoto');
  const subtitle = !resending
    ? t('submit.subtitle')
    : !changes?.summary
      ? t('submit.resend.unchanged')
      : t(`submit.resend.${changes.summary}` as const);
  const canSend =
    !receiverFetching &&
    dataReady &&
    docsReady &&
    proofsOk &&
    pixReady &&
    termsAccepted &&
    !!contractId &&
    !!walletAddress && (country!=='BR'||declared||(canDeclare&&!!walletDeclaration(walletAddress??'',draft.walletOwnerAddress,draft.payinPurpose,draft.payoutPurpose)));

  function edit(stage: KycStage) {
    if (sending) return;
    if (stage === 'data') {
      router.push(!draft.nationality?'/kyc/identity':'/kyc/name');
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

  const name = draftFullName(draft);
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
  // No reenvio, o aceite vale de novo a cada envio (43n e 43o).
  const termsTitle = termsAccepted
    ? t('submit.terms.acceptedTitle')
    : resending
      ? t('submit.resend.termsTitle')
      : t('submit.terms.title');
  const termsSubtitle = resending
    ? t('submit.resend.termsSubtitle')
    : termsAccepted
      ? t('submit.terms.acceptedSubtitle')
      : t('submit.terms.subtitle');

  return (
    <KycScreen
      progress={
        resending ? { label: t('submit.resend.progress'), fraction: RESEND_FRACTION } : 'review'
      }
      onBack={() => {
        if (!sending) router.back();
      }}
      title={resending ? t('submit.resend.title') : t('submit.title')}
      subtitle={subtitle}
      footer={
        <Button3D
          label={
            failure
              ? t('submit.retry')
              : resending
                ? t('submit.resend.action')
                : t('submit.action')
          }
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

      {country==='BR'&&!declared&&!canDeclare ? <KycNotice tone="error" icon="alert" title="Declaração da carteira" message="A carteira tem outra classificação. Fale com o suporte."/>:null}
      {country==='BR'&&walletAddress&&!declared&&canDeclare ? <WalletDeclarationFields
        address={walletAddress} confirmedAddress={draft.walletOwnerAddress}
        payinPurpose={draft.payinPurpose} payoutPurpose={draft.payoutPurpose}
        onChange={delta=>useKycDraftStore.getState().update(delta)} />:null}
      <ListCard style={styles.summary}>
        <ReviewBlock stage="data" onEdit={edit} incomplete={!dataReady} badge={badge('data')}>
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

        <ReviewBlock
          stage="documents"
          onEdit={edit}
          incomplete={!docsReady}
          badge={badge('documents')}
        >
          {docType ? (
            <View style={styles.documents}>
              <DocumentSummary
                type={docType}
                changed={changes ?? undefined}
                highlight={accent.base}
              />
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
          <ReviewBlock
            stage="proofs"
            onEdit={edit}
            incomplete={!proofsOk}
            badge={badge('proofs')}
          >
            {proofsOk ? <Text style={styles.value}>{t('submit.proofs')}</Text> : null}
          </ReviewBlock>
        ) : null}

        <ReviewBlock stage="pix" onEdit={edit} incomplete={!pixReady} badge={badge('pix')}>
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
        accessibilityLabel={`${termsTitle}. ${termsSubtitle}. ${
          termsAccepted ? t('submit.terms.view') : t('submit.terms.action')
        }`}
      >
        <View style={[styles.mark, termsAccepted ? { backgroundColor: accent.base } : styles.markIdle]}>
          {termsAccepted ? <V2Icon name="check" size={14} color={V2Colors.onPrimary} /> : null}
        </View>
        <View style={styles.termsTexts}>
          <Text style={styles.termsTitle}>{termsTitle}</Text>
          <Text style={styles.termsSubtitle}>{termsSubtitle}</Text>
        </View>
        <Text style={[styles.link, { color: accent.light }]}>
          {termsAccepted ? t('submit.terms.view') : t('submit.terms.action')}
        </Text>
      </Pressable>
    </KycScreen>
  );
}

/**
 * Bloco do resumo: o nome da etapa, o "Editar" e o que foi preenchido nela.
 * No reenvio, o selo do que mudou ("Nova foto", 43n).
 */
function ReviewBlock({
  stage,
  onEdit,
  incomplete,
  badge,
  children,
}: {
  stage: KycStage;
  onEdit: (stage: KycStage) => void;
  incomplete: boolean;
  badge?: string;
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
        {badge ? (
          <View style={[styles.badge, { backgroundColor: accent.alpha(0.14) }]}>
            <Text style={[styles.badgeText, { color: accent.light }]}>{badge}</Text>
          </View>
        ) : null}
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
  // Figma 43n: 11 bold, pílula com 3/8 de respiro.
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: V2Font.bold,
    fontSize: 11,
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
