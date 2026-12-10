import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { V2Colors, V2Font, V2Radius, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useLessonLockCopy } from '@/hooks/use-lesson-lock-copy';
import { useTerms } from '@/hooks/use-terms';
import { Button3D, ListCard, V2Icon, type V2IconName } from '@/components/v2';
import type { TermKey } from '@/lib/copy/terms';
import { formatPositiveApy } from '@/lib/utils/format';
import type { Piggy } from '@/lib/utils/piggy';
import type { LessonLock } from '@/lib/utils/vault-access';

/** Margem das seções abaixo do carrossel (Figma: 18; o título entra mais 4). */
export const SECTION_GUTTER = 18;

// Lista das seções da Guardar: raio 20 e divisor 6% (Figma), um pouco mais
// justos que o padrão do ListCard.
const LIST_RADIUS = 20;
const LIST_DIVIDER = 'rgba(255,255,255,0.06)';

interface PiggyNoticeProps {
  piggy: Piggy;
}

/**
 * Aviso do porquinho selecionado (Figma 10g, 10h e 11c): depósitos pausados,
 * aceite de riscos pendente ou, com saldo num porquinho bloqueado pela
 * trilha, que tirar continua livre. Sem aviso, não renderiza nada.
 */
export const PiggyNotice = memo(function PiggyNotice({ piggy }: PiggyNoticeProps) {
  const { t } = useTerms();

  // Bloqueado sem saldo (10b), o cartão já diz o que falta.
  if (piggy.lessonLock) {
    return piggy.hasBalance ? <Notice icon="alert" text={t('guardar.notice.lessons')} /> : null;
  }
  if (piggy.depositsPaused) {
    return <Notice icon="alert" text={t('guardar.notice.paused')} />;
  }
  if (piggy.risksPending) {
    // "Ler os riscos" abre o aceite (Figma 10g → 13a).
    return (
      <Notice icon="shield" text={t('guardar.notice.risks')}>
        <Button3D
          label={t('guardar.notice.risks.cta')}
          variant="glass"
          onPress={() => router.push({ pathname: '/vault/[id]/risks', params: { id: piggy.vault.id } })}
        />
      </Notice>
    );
  }
  return null;
});

function Notice({ icon, text, children }: { icon: V2IconName; text: string; children?: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.notice} accessibilityRole="alert">
        <View style={styles.noticeRow}>
          <V2Icon name={icon} size={18} color={V2Colors.warning} />
          <Text style={styles.noticeText}>{text}</Text>
        </View>
        {children}
      </View>
    </View>
  );
}

interface PiggyHowItWorksProps {
  piggy: Piggy;
}

/** "Como ele funciona" do porquinho selecionado (Figma 10a / 10d). */
export const PiggyHowItWorks = memo(function PiggyHowItWorks({ piggy }: PiggyHowItWorksProps) {
  const { t, p } = useTerms();
  const { asset, vault } = piggy;
  const apy = formatPositiveApy(vault.apy);

  return (
    <View style={styles.section}>
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {t('guardar.how.title')}
        </Text>
      </View>
      <ListCard style={styles.list} dividerColor={LIST_DIVIDER}>
        {apy && (
          <HowRow
            icon="trending"
            title={p('guardar.rate', { apy })}
            caption={t('guardar.how.rate.caption')}
          />
        )}
        <HowRow
          icon="arrow-up"
          title={t('guardar.how.withdraw.title')}
          caption={t('guardar.how.withdraw.caption')}
        />
        {asset && (
          <HowRow
            icon="shield"
            title={t(`guardar.how.${asset}.title` as TermKey)}
            caption={t(`guardar.how.${asset}.caption` as TermKey)}
          />
        )}
        <DetailsLink vaultId={vault.id} />
      </ListCard>
    </View>
  );
});

/**
 * "Pra liberar" do porquinho bloqueado pela trilha (Figma 10b, 11a e 11c): as
 * lições da regra, feitas ou não, e o atalho para a Trilha. As que faltam
 * vêm do `access` do vault; os títulos, de GET /learning/modules.
 */
export const PiggyUnlockSteps = memo(function PiggyUnlockSteps({ lock }: { lock: LessonLock }) {
  const { t } = useTerms();
  const { t: tg } = useTranslation('guardar');
  const lockCopy = useLessonLockCopy();
  const steps = lockCopy.steps(lock);
  const done = steps.filter((step) => step.done).length;

  return (
    <View style={styles.section}>
      {steps.length > 0 && (
        <>
          <View style={[styles.sectionTitleRow, styles.sectionTitleSplit]}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              {t('guardar.unlock.title')}
            </Text>
            <Text style={styles.sectionCount} accessibilityLabel={tg('steps.count', { done, total: steps.length })}>
              {done}/{steps.length}
            </Text>
          </View>
          <ListCard style={styles.list} dividerColor={LIST_DIVIDER}>
            {steps.map((step) => (
              <View
                key={step.key}
                style={styles.stepRow}
                accessible
                accessibilityLabel={tg(step.done ? 'steps.done' : 'steps.missing', { label: step.label })}
              >
                {step.done ? (
                  <View style={[styles.stepMark, styles.stepMarkDone]}>
                    <V2Icon name="check" size={12} color={V2Colors.background} />
                  </View>
                ) : (
                  <View style={[styles.stepMark, styles.stepMarkPending]} />
                )}
                <Text style={[styles.stepText, !step.done && styles.stepTextPending]}>{step.label}</Text>
              </View>
            ))}
          </ListCard>
        </>
      )}
      <View style={styles.unlockCta}>
        <Button3D
          label={t('guardar.unlock.cta')}
          icon="graduation"
          onPress={() => router.navigate('/(tabs)/learn')}
        />
      </View>
    </View>
  );
});

/**
 * "Ver detalhes do porquinho" fora da lista (Figma 10b e 11c): no porquinho
 * bloqueado, o "Como ele funciona" dá lugar ao "Pra liberar".
 */
export const PiggyDetailsLink = memo(function PiggyDetailsLink({ vaultId }: { vaultId: string }) {
  return (
    <View style={styles.detailsAlone}>
      <DetailsLink vaultId={vaultId} />
    </View>
  );
});

/** Última linha da lista: abre a tela Detalhes (Figma 12a–12f). */
function DetailsLink({ vaultId }: { vaultId: string }) {
  const accent = useAccent();
  const { t } = useTerms();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/vault/[id]', params: { id: vaultId } })}
      style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
      accessibilityRole="link"
    >
      <Text style={[styles.linkText, { color: accent.base }]}>{t('guardar.details.link')}</Text>
      <V2Icon name="chevron-right" size={15} color={accent.base} />
    </Pressable>
  );
}

function HowRow({ icon, title, caption }: { icon: V2IconName; title: string; caption: string }) {
  const accent = useAccent();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${title}. ${caption}`}>
      <View style={[styles.rowBadge, { backgroundColor: accent.alpha(0.16) }]}>
        <V2Icon name={icon} size={18} color={accent.light} />
      </View>
      <View style={styles.rowTexts}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowCaption}>{caption}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingTop: 24,
    paddingHorizontal: SECTION_GUTTER,
  },
  sectionTitleRow: {
    paddingHorizontal: 4,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontFamily: V2Font.black,
    fontSize: 17,
    letterSpacing: -0.34,
    color: V2Colors.onPrimary,
  },
  sectionTitleSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionCount: {
    fontFamily: V2Font.extraBold,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  // Figma "requisito": marca de 22 e o título da lição.
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  stepMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepMarkDone: {
    backgroundColor: V2Colors.success,
  },
  stepMarkPending: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  stepText: {
    flex: 1,
    fontFamily: V2Font.semiBold,
    fontSize: 14,
    color: V2Colors.onPrimary,
  },
  stepTextPending: {
    color: V2Colors.textSecondary,
  },
  unlockCta: {
    paddingTop: 14,
  },
  // Figma "ver detalhes": texto 14 abaixo do "Pra liberar"; o link já tem 13
  // de respiro em cima.
  detailsAlone: {
    paddingTop: 1,
  },
  list: {
    borderRadius: LIST_RADIUS,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTexts: {
    flex: 1,
    gap: 1,
  },
  rowTitle: {
    fontFamily: V2Font.extraBold,
    fontSize: 14,
    color: V2Colors.onPrimary,
  },
  rowCaption: {
    fontFamily: V2Font.medium,
    fontSize: 12,
    color: V2Colors.textTertiary,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 13,
  },
  linkPressed: {
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  linkText: {
    fontFamily: V2Font.extraBold,
    fontSize: 13,
  },
  notice: {
    gap: 12,
    padding: 16,
    borderRadius: V2Radius.key,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.warning, 0.3),
    backgroundColor: withAlpha(V2Colors.warning, 0.1),
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  noticeText: {
    flex: 1,
    fontFamily: V2Font.medium,
    fontSize: 13,
    lineHeight: 13 * 1.45,
    color: V2Colors.textSecondary,
  },
});
