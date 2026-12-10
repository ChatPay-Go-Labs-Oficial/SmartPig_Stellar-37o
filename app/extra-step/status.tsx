import { useCallback, useEffect, type ReactNode } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { KycSupportLine } from '@/components/kyc/KycRejectionParts';
import { KycTimeline, KycTimelineStep } from '@/components/kyc/KycTimeline';
import {
  ExtraStepBadge,
  ExtraStepLoading,
  ExtraStepSentItems,
  ExtraStepStatusHeader,
} from '@/components/extra-step/ExtraStepParts';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useExtraStepNavigation } from '@/hooks/use-extra-step';
import type { RampKycFix } from '@/lib/api/ramp';
import { nextExtraStepScreen } from '@/lib/extra-step/flow';
import { formatKycDateTime } from '@/lib/kyc/situation';
import { useProviderKycSituation } from '@/lib/queries/ramp.queries';
import { hasSupport, openSupport } from '@/lib/support';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepDraft, useExtraStepDraftStore } from '@/lib/stores/extra-step.store';

/** Os itens que a pessoa corrige pelo app; o documento vai pelo atendimento. */
type FixItem = 'taxId' | 'occupation' | 'addressProof' | 'selfie' | 'document';
const FIX_ITEMS: readonly FixItem[] = ['taxId', 'occupation', 'addressProof', 'selfie', 'document'];

function fixItemOf(fix: RampKycFix | undefined): FixItem | null {
  const item = fix?.item as FixItem | undefined;
  return item && FIX_ITEMS.includes(item) ? item : null;
}

/**
 * A situação do passo extra, consultada no parceiro: em análise (52l, lida de
 * novo a cada 10 segundos), recusado com correção (52n: só o item recusado),
 * recusado sem volta (52o: a forma sai da comparação) e aprovado (volta
 * sozinho à confirmação com a forma nova, 52m). O voltar e as ações fecham o
 * passo extra e voltam ao Depositar ou ao Sacar.
 */
export default function ExtraStepStatusScreen() {
  const { t } = useTranslation('extraStep');
  const contractId = useAuthStore((s) => s.contractId);
  const draft = useExtraStepDraft(contractId);
  const situation = useProviderKycSituation(contractId, 'MX', 'etherfuse', true);
  const { exit, resetTo } = useExtraStepNavigation();
  const data = situation.data;
  const status = data?.status;
  const rejection = data?.rejection ?? null;
  const final = status === 'rejected' && rejection?.type === 'final';

  // O voltar do Android também fecha o passo extra inteiro.
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        exit();
        return true;
      });
      return () => subscription.remove();
    }, [exit]),
  );

  useEffect(() => {
    if (status === 'approved') {
      useExtraStepDraftStore.getState().clear();
      exit(true);
    } else if (status === 'not_started' || status === 'incomplete') {
      // Ainda falta uma etapa (a selfie, por exemplo): volta para ela.
      resetTo(nextExtraStepScreen(data));
    }
  }, [status, data, exit, resetTo]);

  // Recusa sem volta: o rascunho não serve mais.
  useEffect(() => {
    if (final) useExtraStepDraftStore.getState().clear();
  }, [final]);

  const header = <ExtraStepStatusHeader onBack={() => exit()} />;

  if (situation.isPending || status === 'approved' || status === 'not_started' || status === 'incomplete') {
    return <ExtraStepLoading />;
  }

  if (!data) {
    return (
      <KycScreen
        header={header}
        badge={<ExtraStepBadge icon="cloud-off" tone="warning" />}
        title={t('status.failed')}
        footer={
          <Button3D
            label={t('status.retry')}
            onPress={() => void situation.refetch()}
            loading={situation.isFetching}
          />
        }
      />
    );
  }

  const sentAt = data.submittedAt ? formatKycDateTime(data.submittedAt) : undefined;

  // 52o: recusa sem volta.
  if (final) {
    return (
      <KycScreen
        header={header}
        badge={<ExtraStepBadge icon="x" tone="error" />}
        title={t('status.final.title')}
        subtitle={t('status.final.subtitle')}
        footer={
          <>
            <Button3D label={t('status.final.action')} onPress={() => exit()} />
            <KycSupportLine country="MX" />
          </>
        }
      >
        <Card>
          <Text style={styles.cardTitle}>{t('status.final.nextTitle')}</Text>
          <Text style={styles.cardText}>{t('status.final.next')}</Text>
        </Card>
        <KycTimeline compact>
          <KycTimelineStep compact state="done" title={t('status.timeline.sent')} status={sentAt} />
          <KycTimelineStep
            compact
            state="done"
            title={t('status.timeline.review')}
            status={t('status.timeline.done')}
          />
          <KycTimelineStep compact state="failed" title={t('status.timeline.rejected')} last />
        </KycTimeline>
      </KycScreen>
    );
  }

  // 52n: recusa com correção, um item por vez (o primeiro da lista).
  if (status === 'rejected') {
    const item = rejection?.type === 'fix' ? fixItemOf(rejection.fixes[0]) : null;
    const sent = rejection?.type === 'fix' ? rejection.fixes[0]?.sent : undefined;
    return (
      <FixScreen
        item={item}
        header={header}
        taxId={sent?.taxId ?? draft.taxId}
        name={sent ? `${sent.firstName} ${sent.lastName}`.trim() : ''}
        onRedo={() => resetTo('rfc')}
      />
    );
  }

  // 52l: em análise.
  return (
    <KycScreen
      header={header}
      badge={<ExtraStepBadge icon="clock" tone="accent" />}
      title={t('status.review.title')}
      subtitle={t('status.review.subtitle')}
      footer={<Button3D label={t('status.review.action')} onPress={() => exit()} />}
    >
      <KycTimeline compact>
        <KycTimelineStep compact state="done" title={t('status.timeline.sent')} status={sentAt} />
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
      <ExtraStepSentItems />
    </KycScreen>
  );
}

/**
 * 52n: o item recusado, o motivo e a ação que leva só a ele. Sem item
 * conhecido (o parceiro pediu tudo de novo), refaz o passo extra. O
 * documento, que o app ainda não reenvia ao parceiro, vai pelo atendimento.
 */
function FixScreen({
  item,
  header,
  taxId,
  name,
  onRedo,
}: {
  item: FixItem | null;
  header: ReactNode;
  taxId: string;
  /** O nome enviado ao parceiro, na recusa do nome ou do RFC (52n). */
  name: string;
  onRedo: () => void;
}) {
  const { t } = useTranslation('extraStep');
  const texts =
    item === null
      ? {
          title: t('status.fix.redo.title'),
          reason: t('status.fix.redo.reason'),
          hint: t('status.fix.redo.hint'),
        }
      : {
          title: t(`status.fix.${item}.title` as const),
          reason: t(`status.fix.${item}.reason` as const),
          hint: t(`status.fix.${item}.hint` as const),
        };

  let action: { label: string; onPress: () => void } | null;
  switch (item) {
    case null:
      action = { label: t('status.fix.redo.action'), onPress: onRedo };
      break;
    case 'taxId':
      // O nome e o RFC juntos (52n2).
      action = {
        label: t('status.fix.taxId.action'),
        onPress: () => router.push('/extra-step/fix-data'),
      };
      break;
    case 'occupation':
    case 'addressProof':
      action = {
        label: t(`status.fix.${item}.action` as const),
        onPress: () =>
          router.push({
            pathname: item === 'occupation' ? '/extra-step/occupation' : '/extra-step/address-proof',
            params: { fix: '1' },
          }),
      };
      break;
    case 'selfie':
      action = { label: t('status.fix.selfie.action'), onPress: () => router.push('/extra-step/selfie') };
      break;
    case 'document':
      action = null;
      break;
  }

  return (
    <KycScreen
      header={header}
      badge={<ExtraStepBadge icon="alert" tone="error" />}
      title={texts.title}
      // Refazer pede tudo de novo: nada foi mantido.
      subtitle={item === null ? undefined : t('status.kept')}
      footer={
        <>
          {action ? (
            <Button3D label={action.label} onPress={action.onPress} />
          ) : hasSupport() ? (
            <Button3D label={t('status.support')} onPress={openSupport} />
          ) : null}
          {action ? <KycSupportLine country="MX" /> : null}
        </>
      }
    >
      {item === 'taxId' && name ? (
        <Card>
          <Text style={styles.cardLabel}>{t('status.fix.taxId.nameSent')}</Text>
          <Text style={styles.sentValue}>{name}</Text>
        </Card>
      ) : null}
      {item === 'taxId' && taxId ? (
        <Card>
          <Text style={styles.cardLabel}>{t('status.fix.taxId.sent')}</Text>
          <Text style={styles.sentValue}>{taxId}</Text>
        </Card>
      ) : null}
      <View style={styles.reason}>
        <Text style={styles.cardLabel}>{t('status.reasonTitle')}</Text>
        <Text style={styles.reasonTitle}>{texts.reason}</Text>
        <Text style={styles.reasonHint}>{texts.hint}</Text>
      </View>
    </KycScreen>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  cardTitle: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  cardText: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    lineHeight: 13 * 1.45,
    color: V2Colors.textSecondary,
  },
  cardLabel: {
    fontFamily: V2Font.bold,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  sentValue: {
    fontFamily: V2Font.bold,
    fontSize: 17,
    color: V2Colors.text,
  },
  // 52n: fundo de erro a 10%, borda a 32%, raio 16 (como o 43c).
  reason: {
    gap: 4,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.error, 0.32),
    backgroundColor: withAlpha(V2Colors.error, 0.1),
  },
  reasonTitle: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  reasonHint: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
});
