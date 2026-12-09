import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button3D, SheetLink, V2Icon, V2Sheet } from '@/components/v2';
import { kycToneOf, useKycToneColors } from '@/components/kyc/kyc-tone';
import {
  KycSupportLine,
  RampFixRows,
  useKycRejectionTexts,
} from '@/components/kyc/KycRejectionParts';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import type { KycCountry } from '@/lib/kyc/country';
import type { KycFix } from '@/lib/kyc/rejection';
import {
  businessDaysUntil,
  daysUntil,
  formatKycDay,
  type KycSituation,
} from '@/lib/kyc/situation';
import type { KycIntent } from '@/lib/stores/kyc-notice.store';

interface PixRampSheetProps {
  visible: boolean;
  action: KycIntent;
  situation: KycSituation;
  country: KycCountry;
  onClose: () => void;
  /** Liberado: o Depositar do país, ou o saque do Pix no Brasil. */
  onOpenRamp: () => void;
  /** Leva ao cadastro (sem cadastro, pela metade ou recusado). */
  onOpenForm: () => void;
  /** Leva à Sua verificação. */
  onOpenSituation: () => void;
  /** Abre a resposta ao pedido de informação (app/info-request). */
  onAnswer: () => void;
  /** Começa o reenvio dos itens recusados (lib/kyc/resend). */
  onResend: (fixes: KycFix[]) => void;
  onRetry: () => void;
}

/**
 * Depositar e Sacar com o cadastro ainda não liberado (Figma 44a, 44e, 44f,
 * 45m, 45o e 45t; recusa: 44b, 44d, 45p, 45r, 45v e 45w): o método do país,
 * travado, e embaixo a situação do cadastro com o próximo passo.
 *
 * - Recusa com itens: os itens e o reenvio (44b). Sem reenvio: o método
 *   indisponível e a ajuda (44d). Motivo desconhecido: o cadastro inteiro.
 * - Pedido de informação: "Enviar informações" abre a resposta; com depósitos
 *   e saques suspensos, em botão e com o "Ver detalhes" (44c), e com eles
 *   ativos, só o link (45n). Sem o pedido em mãos, só o "Ver detalhes".
 * - Fora do Figma: conta aprovada fora do Brasil mostra o Sacar do país como
 *   "Em breve", até o saque do país chegar; e a falha ao carregar a
 *   situação, com "Tentar novamente".
 */
export function PixRampSheet({
  visible,
  action,
  situation,
  country,
  onClose,
  onOpenRamp,
  onOpenForm,
  onOpenSituation,
  onAnswer,
  onResend,
  onRetry,
}: PixRampSheetProps) {
  const { t } = useKycTranslation(country);
  const rejection = useKycRejectionTexts(country);
  const deposit = action === 'deposit';

  const cleared =
    situation.kind === 'approved' || (situation.kind === 'info' && !situation.paused);
  // O Depositar existe nos 4 países; o Sacar, por ora, só no Brasil.
  const soon = cleared && country !== 'BR' && !deposit;
  const unlocked = cleared && (country === 'BR' || deposit);

  const locked =
    situation.kind === 'none' || situation.kind === 'incomplete'
      ? t('status.ramp.lockedIncomplete')
      : situation.kind === 'info'
        ? t('status.ramp.lockedPaused')
        : situation.kind === 'rejected' && situation.rejection.type === 'final'
          ? t('status.ramp.lockedFinal')
          : t('status.ramp.lockedReview');

  let card: ReactNode = null;
  let footer: ReactNode = null;

  switch (situation.kind) {
    case 'review':
      card = (
        <SituationCard situation={situation} title={t('status.ramp.reviewTitle')}>
          <Text style={styles.cardText}>
            {deposit ? t('status.ramp.depositReview') : t('status.ramp.withdrawReview')}
          </Text>
          <RampProgress
            sent={t('status.ramp.stepSent')}
            review={t('status.ramp.stepReview')}
            approval={t('status.ramp.stepApproval')}
          />
        </SituationCard>
      );
      footer = (
        <Button3D variant="glass" label={t('status.ramp.viewProgress')} onPress={onOpenSituation} />
      );
      break;
    case 'none':
      card = (
        <SituationCard situation={situation} title={t('status.ramp.noneTitle')}>
          <Text style={styles.cardText}>
            {deposit ? t('status.ramp.depositNone') : t('status.ramp.withdrawNone')}
          </Text>
        </SituationCard>
      );
      footer = <Button3D label={t('status.ramp.start')} onPress={onOpenForm} />;
      break;
    case 'incomplete':
      card = (
        <SituationCard situation={situation} title={t('status.ramp.incompleteTitle')}>
          <Text style={styles.cardText}>
            {t('status.ramp.incomplete', { count: situation.remaining })}
          </Text>
        </SituationCard>
      );
      footer = <Button3D label={t('status.ramp.resume')} onPress={onOpenForm} />;
      break;
    case 'rejected': {
      const { rejection: reason } = situation;
      if (reason.type === 'final') {
        card = (
          <SituationCard situation={situation} title={t('status.ramp.finalTitle')}>
            <Text style={styles.cardText}>{t('status.ramp.final')}</Text>
          </SituationCard>
        );
        footer = (
          <>
            <SheetLink accent label={t('status.ramp.details')} onPress={onOpenSituation} />
            <KycSupportLine country={country} />
          </>
        );
        break;
      }
      if (reason.type === 'fix') {
        card = (
          <SituationCard situation={situation} title={t('status.ramp.rejectedTitle')}>
            <Text style={styles.cardText}>{rejection.rampText(reason.fixes)}</Text>
            <RampFixRows fixes={reason.fixes} country={country} />
          </SituationCard>
        );
        footer = (
          <>
            <Button3D label={rejection.action(reason.fixes)} onPress={() => onResend(reason.fixes)} />
            <SheetLink accent label={t('status.ramp.details')} onPress={onOpenSituation} />
          </>
        );
        break;
      }
      card = (
        <SituationCard situation={situation} title={t('status.ramp.rejectedTitle')}>
          <Text style={styles.cardText}>{t('status.ramp.rejected')}</Text>
        </SituationCard>
      );
      footer = (
        <>
          <Button3D label={t('status.rejected.action')} onPress={onOpenForm} />
          <SheetLink accent label={t('status.ramp.details')} onPress={onOpenSituation} />
        </>
      );
      break;
    }
    case 'info': {
      const date = situation.expiresAt ? formatKycDay(situation.expiresAt) : null;
      const deadline =
        situation.expiresAt && date
          ? situation.paused
            ? t('status.ramp.deadlineDays', { date, count: daysUntil(situation.expiresAt) })
            : t('status.ramp.deadlineBusinessDays', {
                date,
                count: businessDaysUntil(situation.expiresAt),
              })
          : null;
      const text = situation.paused
        ? t('status.ramp.infoPaused')
        : date
          ? t('status.ramp.infoActive', { date })
          : null;
      card = (
        <SituationCard situation={situation} title={t('status.ramp.infoTitle')}>
          {text ? <Text style={styles.cardText}>{text}</Text> : null}
          {deadline ? (
            <View style={styles.deadline}>
              <Text style={styles.deadlineText}>{deadline}</Text>
            </View>
          ) : null}
        </SituationCard>
      );
      if (!situation.request) {
        footer = <SheetLink accent label={t('status.ramp.details')} onPress={onOpenSituation} />;
      } else if (situation.paused) {
        footer = (
          <>
            <Button3D label={t('status.ramp.answer')} onPress={onAnswer} />
            <SheetLink accent label={t('status.ramp.details')} onPress={onOpenSituation} />
          </>
        );
      } else {
        footer = <SheetLink accent label={t('status.ramp.answer')} onPress={onAnswer} />;
      }
      break;
    }
    case 'approved':
      if (soon) {
        card = <Text style={styles.soonText}>{t('status.ramp.soonMessage')}</Text>;
        footer = <Button3D label={t('status.ramp.understood')} onPress={onClose} />;
      }
      break;
    case 'error':
      card = (
        <SituationCard situation={situation} title={t('status.error.title')}>
          <Text style={styles.cardText}>{t('status.error.subtitle')}</Text>
        </SituationCard>
      );
      footer = <Button3D label={t('status.error.retry')} onPress={onRetry} />;
      break;
  }

  return (
    <V2Sheet
      visible={visible}
      onClose={onClose}
      title={deposit ? t('status.ramp.depositTitle') : t('status.ramp.withdrawTitle')}
      icon={deposit ? 'arrow-down' : 'arrow-up'}
    >
      <View style={styles.body}>
        {situation.kind === 'error' || situation.kind === 'loading' ? null : (
          <RampOption
            country={country}
            label={deposit ? t('status.ramp.depositMethod') : t('status.ramp.withdrawMethod')}
            // Sem cadastro (44e), o método descrito; senão, por que está travado.
            description={
              cleared || situation.kind === 'none'
                ? deposit
                  ? t('status.ramp.depositDescription')
                  : t('status.ramp.withdrawDescription')
                : locked
            }
            state={unlocked ? 'open' : soon ? 'soon' : 'locked'}
            soonLabel={t('status.ramp.soon')}
            onPress={onOpenRamp}
          />
        )}
        {card}
        {footer}
      </View>
    </V2Sheet>
  );
}

/** Opção do método do país (Figma "opção"): Pix no Brasil; o banco fora dele. */
function RampOption({
  country,
  label,
  description,
  state,
  soonLabel,
  onPress,
}: {
  country: KycCountry;
  label: string;
  description: string;
  state: 'open' | 'locked' | 'soon';
  soonLabel: string;
  onPress: () => void;
}) {
  const accent = useAccent();
  const open = state === 'open';

  return (
    <View style={styles.options}>
      <Pressable
        onPress={open ? onPress : undefined}
        disabled={!open}
        style={({ pressed }) => [
          styles.option,
          state === 'locked' && styles.optionLocked,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ disabled: !open }}
        accessibilityLabel={`${label}. ${description}`}
      >
        <View
          style={[
            styles.optionSeal,
            { backgroundColor: accent.alpha(0.14), borderColor: accent.alpha(0.32) },
          ]}
        >
          <V2Icon name={country === 'BR' ? 'pix' : 'landmark'} size={21} color={accent.light} />
        </View>
        <View style={styles.optionTexts}>
          <Text style={styles.optionLabel}>{label}</Text>
          <Text style={styles.optionDescription}>{description}</Text>
        </View>
        {state === 'soon' ? (
          <View style={styles.soonChip}>
            <Text style={styles.soonChipText}>{soonLabel}</Text>
          </View>
        ) : (
          <V2Icon
            name={open ? 'chevron-right' : 'lock'}
            size={16}
            color={V2Colors.textSecondary}
          />
        )}
      </Pressable>
    </View>
  );
}

/** Cartão da situação do cadastro (Figma "situação do cadastro"). */
function SituationCard({
  situation,
  title,
  children,
}: {
  situation: KycSituation;
  title: string;
  children: ReactNode;
}) {
  const { tone, icon } = kycToneOf(situation);
  const colors = useKycToneColors(tone);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardTitleRow}>
        <View style={[styles.cardSeal, { backgroundColor: colors.seal }]}>
          <V2Icon name={icon} size={16} color={colors.icon} />
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

/** Andamento em linha: Enviado, Em análise e Aprovação (Figma "andamento"). */
function RampProgress({
  sent,
  review,
  approval,
}: {
  sent: string;
  review: string;
  approval: string;
}) {
  const accent = useAccent();
  return (
    <View style={styles.progress} accessible accessibilityLabel={`${sent}, ${review}, ${approval}`}>
      <View style={styles.progressStep}>
        <View style={[styles.progressDot, styles.progressDone]}>
          <V2Icon name="check" size={10} color={V2Colors.background} />
        </View>
        <Text style={styles.progressText}>{sent}</Text>
      </View>
      <View style={[styles.progressLine, styles.progressLineDone]} />
      <View style={styles.progressStep}>
        <View
          style={[
            styles.progressDot,
            styles.progressCurrent,
            { backgroundColor: accent.alpha(0.14), borderColor: accent.base },
          ]}
        >
          <View style={[styles.progressCenter, { backgroundColor: accent.base }]} />
        </View>
        <Text style={styles.progressText}>{review}</Text>
      </View>
      <View style={[styles.progressLine, styles.progressLineIdle]} />
      <View style={styles.progressStep}>
        <View style={[styles.progressDot, styles.progressNext]} />
        <Text style={[styles.progressText, styles.progressMuted]}>{approval}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 12,
  },
  options: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  optionLocked: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.8,
  },
  optionSeal: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTexts: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  optionLabel: {
    fontFamily: V2Font.extraBold,
    fontSize: 15,
    color: V2Colors.text,
  },
  optionDescription: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 17,
    color: V2Colors.textTertiary,
  },
  soonChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    backgroundColor: V2Colors.chip,
  },
  soonChipText: {
    fontFamily: V2Font.extraBold,
    fontSize: 12,
    color: V2Colors.textSecondary,
  },
  soonText: {
    fontFamily: V2Font.medium,
    fontSize: 14,
    lineHeight: 21,
    color: V2Colors.textSecondary,
  },
  card: {
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardSeal: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  cardText: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    lineHeight: 16,
    color: V2Colors.textSecondary,
  },
  deadline: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: withAlpha(V2Colors.warning, 0.14),
  },
  deadlineText: {
    fontFamily: V2Font.bold,
    fontSize: 11.5,
    color: V2Colors.warning,
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    rowGap: 6,
    columnGap: 6,
  },
  progressStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressDone: {
    backgroundColor: V2Colors.success,
  },
  progressCurrent: {
    borderWidth: 1.5,
  },
  progressCenter: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  progressNext: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  progressLine: {
    width: 14,
    height: 1.5,
    borderRadius: 1,
  },
  progressLineDone: {
    backgroundColor: V2Colors.success,
  },
  progressLineIdle: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  progressText: {
    fontFamily: V2Font.semiBold,
    fontSize: 12,
    color: V2Colors.text,
  },
  progressMuted: {
    color: V2Colors.textTertiary,
  },
});
