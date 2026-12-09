import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Icon, V2Sheet, type V2IconName } from '@/components/v2';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import type { PayoutMethod } from '@/lib/api/ramp';

interface WithdrawMethodSheetProps {
  visible: boolean;
  onClose: () => void;
  /** A forma do país do cadastro, já aprovado. */
  method: PayoutMethod;
  onSelectRamp: () => void;
  onSelectTransfer: () => void;
}

/**
 * Como sacar, só no Pro (Figma 51o): a forma do país, com o selo de aprovado,
 * e "Transferir para outra carteira". No Lite, Sacar abre direto a forma do
 * país. Tirar do porquinho fica no porquinho.
 */
export function WithdrawMethodSheet({
  visible,
  onClose,
  method,
  onSelectRamp,
  onSelectTransfer,
}: WithdrawMethodSheetProps) {
  const { t } = useTranslation('ramp');
  const context = method === 'pix' ? undefined : method;

  return (
    <V2Sheet visible={visible} onClose={onClose} title={t('withdraw.method.title')} icon="arrow-up">
      <View style={styles.options}>
        <Option
          icon={method === 'pix' ? 'pix' : 'landmark'}
          label={t('withdraw.method.label', { context })}
          description={t('withdraw.method.description', { context })}
          approved={t('withdraw.method.approved')}
          onPress={onSelectRamp}
        />
        <View style={styles.divider} />
        <Option
          icon="arrow-up"
          label={t('withdraw.method.transfer')}
          description={t('withdraw.method.transferDescription')}
          onPress={onSelectTransfer}
        />
      </View>
    </V2Sheet>
  );
}

function Option({
  icon,
  label,
  description,
  approved,
  onPress,
}: {
  icon: V2IconName;
  label: string;
  description: string;
  /** Selo de aprovado ao lado do nome; desce de linha quando o nome não cabe. */
  approved?: string;
  onPress: () => void;
}) {
  const accent = useAccent();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={[label, approved, description].filter(Boolean).join('. ')}
    >
      <View style={[styles.seal, { backgroundColor: accent.alpha(0.14), borderColor: accent.alpha(0.32) }]}>
        <V2Icon name={icon} size={21} color={accent.light} />
      </View>
      <View style={styles.texts}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {approved ? (
            <View style={styles.badge}>
              <V2Icon name="check" size={11} color={V2Colors.success} />
              <Text style={styles.badgeText}>{approved}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.description}>{description}</Text>
      </View>
      <V2Icon name="chevron-right" size={18} color={V2Colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  options: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  pressed: {
    opacity: 0.8,
  },
  seal: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  labelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 8,
    rowGap: 4,
  },
  label: {
    flexShrink: 1,
    fontFamily: V2Font.extraBold,
    fontSize: 15,
    color: V2Colors.text,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.success, 0.32),
    backgroundColor: withAlpha(V2Colors.success, 0.14),
  },
  badgeText: {
    fontFamily: V2Font.extraBold,
    fontSize: 11,
    color: V2Colors.success,
  },
  description: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 17.5,
    color: V2Colors.textTertiary,
  },
});
