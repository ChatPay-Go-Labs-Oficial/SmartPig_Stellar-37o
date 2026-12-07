import { Fragment, useCallback, useEffect, type ReactNode } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  FixList,
  KycSupportLine,
  RejectedPhotos,
  RejectionReasonCard,
  TaxIdSentCard,
  useKycRejectionTexts,
} from '@/components/kyc/KycRejectionParts';
import { KycTitles, kycLayout } from '@/components/kyc/KycScreenParts';
import { RfiRequestList } from '@/components/kyc/KycRfiParts';
import { KycTimeline, KycTimelineStep } from '@/components/kyc/KycTimeline';
import { kycToneOf, useKycToneColors } from '@/components/kyc/kyc-tone';
import {
  BOTTOM_BAR_FADE,
  BottomBar,
  Button3D,
  FitText,
  ScreenGlow,
  StepHeader,
  V2Icon,
  V2Spinner,
  type V2IconName,
} from '@/components/v2';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { KeyboardHeightProvider } from '@/hooks/use-keyboard-height';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useKycSituation } from '@/hooks/use-kyc-situation';
import type { KycCountry } from '@/lib/kyc/country';
import { startResend } from '@/lib/kyc/resend';
import {
  businessDaysUntil,
  daysUntil,
  formatKycDateTime,
  formatKycDay,
  type KycSituation,
} from '@/lib/kyc/situation';
import { useKycNoticeStore } from '@/lib/stores/kyc-notice.store';

/** Fecha a tela: de volta para onde a pessoa estava, ou às abas. */
function close() {
  if (router.canGoBack()) router.back();
  else router.dismissTo('/(tabs)');
}

/**
 * Sua verificação (Figma 43a, 43b, 47g, 43g, 43i e 43j; recusa: 43c, 43e,
 * 43f, 43s e 43t; pedido de informação respondido: 43u): a situação do
 * cadastro, aberta pelo Perfil, pela Carteira, pela Home e pelo toque na
 * notificação do cadastro. Sem cadastro, ou com ele pela metade, leva ao
 * cadastro.
 *
 * No pedido de informação, a lista do que foi pedido e o "Responder", que
 * abre a resposta (app/info-request); com depósitos e saques ativos, também
 * o "Depositar".
 *
 * Na recusa, o motivo sai do aviso da BlindPay (lib/kyc/rejection): os itens
 * a reenviar (lib/kyc/resend), o cadastro sem reenvio, ou o cadastro inteiro
 * quando o motivo não é conhecido.
 */
export default function VerificationScreen() {
  return (
    <KeyboardHeightProvider>
      <VerificationContent />
    </KeyboardHeightProvider>
  );
}

function VerificationContent() {
  const insets = useSafeAreaInsets();
  const { situation, country, accountId, retry } = useKycSituation();
  const { t } = useKycTranslation(country);
  const intent = useKycNoticeStore((s) => (accountId ? s.intent[accountId] : undefined));
  const rejection = useKycRejectionTexts(country);

  // Sem cadastro, ou pela metade: o cadastro, no lugar desta tela.
  const toForm = situation.kind === 'none' || situation.kind === 'incomplete';
  useEffect(() => {
    if (toForm) router.replace('/kyc');
  }, [toForm]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        close();
        return true;
      });
      return () => subscription.remove();
    }, []),
  );

  function openRamp() {
    const action = intent ?? 'deposit';
    if (accountId) useKycNoticeStore.getState().clearIntent(accountId);
    router.dismissTo({ pathname: '/(tabs)/wallet', params: { pix: action } });
  }

  let footer: ReactNode = null;
  if (situation.kind === 'approved') {
    footer = (
      <Button3D
        label={intent === 'withdraw' ? t('status.approved.withdraw') : t('status.approved.deposit')}
        onPress={openRamp}
      />
    );
  } else if (situation.kind === 'rejected') {
    const { rejection: reason } = situation;
    footer = (
      <>
        {reason.type === 'final' ? (
          <Button3D label={t('status.final.action')} onPress={close} />
        ) : reason.type === 'fix' ? (
          <Button3D label={rejection.action(reason.fixes)} onPress={() => startResend(reason.fixes)} />
        ) : (
          <Button3D label={t('status.rejected.action')} onPress={() => router.replace('/kyc')} />
        )}
        <KycSupportLine country={country} />
      </>
    );
  } else if (situation.kind === 'info' && situation.request) {
    footer = (
      <>
        <Button3D label={t('status.info.answer')} onPress={() => router.push('/info-request')} />
        {situation.paused ? null : (
          <Button3D
            label={t('status.info.deposit')}
            variant="glass"
            onPress={() =>
              router.dismissTo({ pathname: '/(tabs)/wallet', params: { pix: 'deposit' } })
            }
          />
        )}
      </>
    );
  } else if (situation.kind === 'error') {
    footer = <Button3D label={t('status.error.retry')} onPress={retry} />;
  }

  return (
    <View style={kycLayout.screen}>
      <ScreenGlow />
      <View style={[kycLayout.column, { paddingTop: insets.top + 4 }]}>
        {/* 43a: só o voltar, sem o X. */}
        <StepHeader label={t('status.header')} hideTrack onBack={close} />
      </View>

      <View style={styles.flex}>
        {situation.kind === 'loading' || toForm ? (
          <View style={styles.loading}>
            <V2Spinner size={28} />
          </View>
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[kycLayout.column, styles.content]}
            showsVerticalScrollIndicator={false}
            fadingEdgeLength={{ start: 0, end: BOTTOM_BAR_FADE }}
          >
            <StatusBody situation={situation} country={country} />
          </ScrollView>
        )}
        {footer ? <BottomBar>{footer}</BottomBar> : <View style={{ height: insets.bottom }} />}
      </View>
    </View>
  );
}

function StatusBody({ situation, country }: { situation: KycSituation; country: KycCountry }) {
  const { t } = useKycTranslation(country);
  const rejection = useKycRejectionTexts(country);
  // A recusa sem reenvio é neutra fora daqui (45d); aqui, o X de erro (43e).
  const finalRejection = situation.kind === 'rejected' && situation.rejection.type === 'final';
  const { tone, icon } = finalRejection
    ? ({ tone: 'error', icon: 'x' } as const)
    : kycToneOf(situation);
  const colors = useKycToneColors(tone);

  let title = '';
  let subtitle = '';
  let body: ReactNode = null;

  switch (situation.kind) {
    case 'review': {
      // Pedido de informação respondido neste aparelho (43u).
      const answered = situation.answeredAt;
      title = answered ? t('status.answered.title') : t('status.review.title');
      subtitle = answered ? t('status.answered.subtitle') : t('status.review.subtitle');
      const sentAt = answered ?? situation.sentAt;
      body = (
        <>
          <KycTimeline compact>
            <KycTimelineStep
              compact
              state="done"
              title={answered ? t('status.timeline.answered') : t('status.timeline.sent')}
              status={sentAt ? formatKycDateTime(sentAt) : undefined}
            />
            <KycTimelineStep
              compact
              state="current"
              title={t('status.timeline.review')}
              status={t('status.timeline.inProgress')}
            />
            <KycTimelineStep
              compact
              state="next"
              title={t('status.timeline.result')}
              status={t('status.timeline.notified')}
              last
            />
          </KycTimeline>
          <KycParts country={country} approved={false} />
        </>
      );
      break;
    }
    case 'approved':
      title = t('status.approved.title');
      subtitle = t('status.approved.subtitle');
      body = (
        <>
          <KycTimeline compact>
            <KycTimelineStep
              compact
              state="done"
              title={t('status.timeline.sent')}
              status={situation.sentAt ? formatKycDateTime(situation.sentAt) : undefined}
            />
            <KycTimelineStep
              compact
              state="done"
              title={t('status.timeline.review')}
              status={t('status.timeline.done')}
            />
            {/* O servidor não guarda a hora da aprovação: só o título. */}
            <KycTimelineStep compact state="done" title={t('status.timeline.approved')} last />
          </KycTimeline>
          <KycParts country={country} approved />
        </>
      );
      break;
    case 'rejected':
      if (situation.rejection.type === 'final') {
        title = t('status.final.title');
        subtitle =
          situation.rejection.reason === 'duplicate'
            ? t('status.final.duplicate')
            : t('status.final.blocked');
        body = (
          <>
            <View style={styles.next}>
              <Text style={styles.nextTitle}>{t('status.final.nextTitle')}</Text>
              <Text style={styles.nextText}>{t('status.final.next')}</Text>
            </View>
            <KycTimeline compact>
              <KycTimelineStep
                compact
                state="done"
                title={t('status.timeline.sent')}
                status={situation.sentAt ? formatKycDateTime(situation.sentAt) : undefined}
              />
              <KycTimelineStep
                compact
                state="done"
                title={t('status.timeline.review')}
                status={t('status.timeline.done')}
              />
              {/* O servidor não guarda a hora da recusa: só o título. */}
              <KycTimelineStep compact state="failed" title={t('status.timeline.rejected')} last />
            </KycTimeline>
          </>
        );
        break;
      }
      if (situation.rejection.type === 'fix') {
        const { fixes } = situation.rejection;
        const [only] = fixes;
        title = rejection.heading(fixes);
        subtitle = t('status.rejected.kept');
        body =
          fixes.length > 1 ? (
            <FixList fixes={fixes} country={country} />
          ) : (
            <>
              {only.item === 'document' ? <RejectedPhotos fix={only} country={country} /> : null}
              {only.item === 'taxId' ? <TaxIdSentCard country={country} /> : null}
              <RejectionReasonCard fix={only} country={country} />
            </>
          );
        break;
      }
      title = t('status.rejected.title');
      subtitle = t('status.rejected.subtitle');
      body = (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('status.rejected.tipsTitle')}</Text>
          {[t('status.rejected.tipName'), t('status.rejected.tipPhotos'), t('status.rejected.tipDocument')].map(
            (tip) => (
              <View key={tip} style={styles.tip}>
                <View style={styles.tipMark}>
                  <V2Icon name="check" size={12} color={V2Colors.textSecondary} />
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ),
          )}
        </View>
      );
      break;
    case 'info': {
      title = situation.paused ? t('status.info.titlePaused') : t('status.info.titleActive');
      const date = situation.expiresAt ? formatKycDay(situation.expiresAt) : null;
      subtitle = date
        ? situation.paused
          ? t('status.info.deadlinePaused', { date })
          : t('status.info.deadlineActive', { date })
        : '';
      const remaining = situation.expiresAt
        ? situation.paused
          ? t('status.info.days', { count: daysUntil(situation.expiresAt) })
          : t('status.info.businessDays', { count: businessDaysUntil(situation.expiresAt) })
        : null;
      body = (
        <>
          {remaining ? (
            <View
              style={[
                styles.pill,
                styles.deadline,
                { backgroundColor: withAlpha(V2Colors.warning, 0.14) },
              ]}
            >
              <Text style={[styles.pillText, { color: V2Colors.warning }]}>{remaining}</Text>
            </View>
          ) : null}
          {/* 43g: cada item com o resumo; 43i: só os títulos. */}
          {situation.request ? (
            <RfiRequestList
              request={situation.request}
              detailed={situation.paused}
              country={country}
            />
          ) : null}
        </>
      );
      break;
    }
    case 'error':
      title = t('status.error.title');
      subtitle = t('status.error.subtitle');
      break;
  }

  return (
    <>
      <View
        style={[styles.badge, { backgroundColor: colors.seal, borderColor: colors.sealBorder }]}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <V2Icon name={icon} size={35} color={colors.icon} />
      </View>
      <KycTitles title={title} subtitle={subtitle || undefined} />
      {body}
    </>
  );
}

/** Partes do cadastro, todas enviadas ou aprovadas (43a e 43b). */
function KycParts({ country, approved }: { country: KycCountry; approved: boolean }) {
  const { t } = useKycTranslation(country);
  const parts: { icon: V2IconName; label: string }[] = [
    { icon: 'user', label: t('status.parts.data') },
    { icon: 'id-card', label: t('status.parts.document') },
    { icon: 'scan-face', label: t('status.parts.selfie') },
    ...(country === 'CO'
      ? [{ icon: 'file-text' as V2IconName, label: t('status.parts.proofs') }]
      : []),
    // Fora do Brasil não há Pix: o banco, como na abertura do cadastro.
    { icon: country === 'BR' ? 'pix' : 'landmark', label: t('status.parts.payout') },
  ];

  return (
    <View style={styles.parts}>
      {parts.map((part, index) => (
        <Fragment key={part.label}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.part}>
            <View style={styles.partIcon}>
              <V2Icon name={part.icon} size={18} color={V2Colors.textSecondary} />
            </View>
            <FitText style={styles.partLabel} containerStyle={styles.partLabelBox}>
              {part.label}
            </FitText>
            <View
              style={[
                styles.pill,
                { backgroundColor: approved ? withAlpha(V2Colors.success, 0.14) : 'rgba(255,255,255,0.08)' },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: approved ? V2Colors.success : V2Colors.textSecondary },
                ]}
              >
                {approved ? t('status.parts.approved') : t('status.parts.sent')}
              </Text>
            </View>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingTop: 18,
    paddingBottom: 40,
    gap: 18,
  },
  badge: {
    width: 76,
    height: 76,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  cardTitle: {
    fontFamily: V2Font.bold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  // 43e: "Próximos passos".
  next: {
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  nextTitle: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  nextText: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    lineHeight: 18,
    color: V2Colors.textSecondary,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tipMark: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  tipText: {
    flex: 1,
    fontFamily: V2Font.semiBold,
    fontSize: 14,
    color: V2Colors.text,
  },
  parts: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: V2Colors.divider,
  },
  part: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  partIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: V2Colors.chip,
  },
  partLabelBox: {
    flex: 1,
    minWidth: 0,
  },
  partLabel: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
  },
  deadline: {
    alignSelf: 'flex-start',
  },
  pillText: {
    fontFamily: V2Font.bold,
    fontSize: 11,
  },
});
