import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { FitText, V2Icon } from '@/components/v2';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import type { KycCountry } from '@/lib/kyc/country';
import { formatKycDay, type KycSituation } from '@/lib/kyc/situation';
import { kycToneOf, useKycToneColors } from './kyc-tone';
import { useKycRejectionTexts } from './KycRejectionParts';

/** Situações com texto de cartão e de linha da Home. */
export type KycNoticeSituation = Extract<
  KycSituation,
  { kind: 'review' | 'approved' | 'incomplete' | 'rejected' | 'info' }
>;

/** A situação aparece na Carteira e na Home? O aprovado só uma vez (useApprovedNotice). */
export function noticeSituation(
  situation: KycSituation,
  showApproved: boolean,
): KycNoticeSituation | null {
  switch (situation.kind) {
    case 'review':
    case 'incomplete':
    case 'rejected':
    case 'info':
      return situation;
    case 'approved':
      return showApproved ? situation : null;
    default:
      return null;
  }
}

/** Para onde vai o toque: o cadastro pela metade continua; o resto, Sua verificação. */
export function openKycSituation(situation: KycNoticeSituation) {
  router.push(situation.kind === 'incomplete' ? '/kyc' : '/verification');
}

interface KycSituationCardProps {
  situation: KycNoticeSituation;
  country: KycCountry;
}

/**
 * Cartão da situação do cadastro no topo da Carteira (Figma 43k, 43l, 45a a
 * 45e e 47c). Fica enquanto a situação durar; o aprovado aparece uma vez. Na
 * recusa com itens, o subtítulo é o título do item (45a).
 */
function KycSituationCardView({ situation, country }: KycSituationCardProps) {
  const { t } = useKycTranslation(country);
  const rejection = useKycRejectionTexts(country);
  const { tone, icon } = kycToneOf(situation);
  const colors = useKycToneColors(tone);

  let title: string;
  let subtitle: string | null;
  switch (situation.kind) {
    case 'review':
      title = t('status.card.review.title');
      subtitle = t('status.card.review.subtitle');
      break;
    case 'approved':
      title = t('status.card.approved.title');
      subtitle = t('status.card.approved.subtitle');
      break;
    case 'incomplete':
      title = t('status.card.incomplete.title');
      subtitle = t('status.card.incomplete.subtitle', { count: situation.remaining });
      break;
    case 'rejected':
      if (situation.rejection.type === 'final') {
        title = t('status.card.final.title');
        subtitle = t('status.card.final.subtitle');
      } else {
        title = t('status.card.rejected.title');
        subtitle =
          situation.rejection.type === 'fix'
            ? `${rejection.heading(situation.rejection.fixes)}.`
            : t('status.card.rejected.subtitle');
      }
      break;
    case 'info': {
      title = t('status.card.info.title');
      const date = situation.expiresAt ? formatKycDay(situation.expiresAt) : null;
      subtitle = date
        ? situation.paused
          ? t('status.card.info.subtitlePaused', { date })
          : t('status.card.info.subtitleActive', { date })
        : null;
      break;
    }
  }

  return (
    <Pressable
      onPress={() => openKycSituation(situation)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
    >
      <View style={[styles.seal, { backgroundColor: colors.seal }]}>
        <V2Icon name={icon} size={18} color={colors.icon} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <V2Icon name="chevron-right" size={16} color={V2Colors.textSecondary} />
    </Pressable>
  );
}

export const KycSituationCard = memo(KycSituationCardView);

/**
 * Linha da situação do cadastro no card da carteira da Home (Figma 43m, 45f a
 * 45k e 47d): ícone e título na cor do estado e o status ao lado. Fica
 * enquanto a situação durar; o aprovado aparece uma vez.
 */
function KycHomeStatusRowView({ situation, country }: KycSituationCardProps) {
  const { t } = useKycTranslation(country);
  const { tone, icon } = kycToneOf(situation);
  const colors = useKycToneColors(tone);

  let title: string;
  let status: string;
  switch (situation.kind) {
    case 'review':
      title = t('status.home.review.title');
      status = t('status.home.review.status');
      break;
    case 'approved':
      title = t('status.home.approved.title');
      status = t('status.home.approved.status');
      break;
    case 'incomplete':
      title = t('status.home.incomplete.title');
      status = t('status.home.incomplete.status');
      break;
    case 'rejected':
      if (situation.rejection.type === 'final') {
        title = t('status.home.final.title');
        status = t('status.home.final.status');
      } else {
        title = t('status.home.rejected.title');
        status = t('status.home.rejected.status');
      }
      break;
    case 'info':
      title = t('status.home.info.title');
      status = situation.expiresAt
        ? t('status.home.info.status', { date: formatKycDay(situation.expiresAt) })
        : '';
      break;
  }

  return (
    <Pressable
      onPress={() => openKycSituation(situation)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={status ? `${title}. ${status}` : title}
      hitSlop={{ top: 12, bottom: 12 }}
    >
      <V2Icon name={icon} size={14} color={colors.icon} />
      {/* Título e status num texto só, que diminui para caber e, se não der,
          quebra a linha: nunca cortado. O incompleto tem o título em branco
          (45k); os outros, na cor do estado (a recusa sem reenvio, em cinza: 45j). */}
      <FitText style={styles.rowText} containerStyle={styles.rowTexts}>
        <Text
          style={[styles.rowTitle, { color: situation.kind === 'incomplete' ? V2Colors.onPrimary : colors.icon }]}
        >
          {title}
        </Text>
        {status ? <Text style={styles.rowStatus}>{`  ${status}`}</Text> : null}
      </FitText>
      <V2Icon name="chevron-right" size={13} color={V2Colors.textSecondary} />
    </Pressable>
  );
}

export const KycHomeStatusRow = memo(KycHomeStatusRowView);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  seal: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 14.5,
    color: V2Colors.text,
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowTexts: {
    flex: 1,
    minWidth: 0,
  },
  rowText: {
    fontSize: 12.5,
  },
  rowTitle: {
    fontFamily: V2Font.semiBold,
  },
  rowStatus: {
    fontFamily: V2Font.medium,
    color: V2Colors.textSecondary,
  },
});
