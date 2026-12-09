import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { V2Icon } from '@/components/v2';
import { V2Colors, V2Font, V2Radius } from '@/constants/theme-v2';
import { useAccent, type Accent } from '@/hooks/use-accent';

/**
 * Cor da etiqueta: `neutral` para "Em breve" (48e); as outras, a situação do
 * cadastro no país (53a): verde aprovado, cor do app em andamento, vermelho
 * quando falta a pessoa agir.
 */
export type ChoiceBadgeTone = 'neutral' | 'success' | 'accent' | 'error';

function badgeColors(tone: ChoiceBadgeTone, accent: Accent): { bg: string; fg: string } {
  switch (tone) {
    case 'success':
      return { bg: 'rgba(61,224,138,0.14)', fg: V2Colors.success };
    case 'accent':
      return { bg: accent.alpha(0.14), fg: accent.light };
    case 'error':
      return { bg: 'rgba(255,90,127,0.14)', fg: V2Colors.error };
    default:
      return { bg: 'rgba(255,255,255,0.08)', fg: V2Colors.textSecondary };
  }
}

interface ChoiceOptionProps {
  title: string;
  subtitle?: string;
  /** Subtítulo na cor de destaque ("Sugerido para o seu país", 48b). */
  subtitleHighlight?: boolean;
  /** À esquerda do texto (bandeira, 48a). */
  leading?: ReactNode;
  /** Etiqueta ao lado do título ("Em breve", 48e). */
  badge?: string;
  badgeTone?: ChoiceBadgeTone;
  selected: boolean;
  /** Apagada e sem toque (país não liberado, 48e). */
  disabled?: boolean;
  onPress: () => void;
}

/**
 * Opção de escolha única com o círculo de seleção à direita (Figma "país" e
 * "idioma", 48a e 48b; mesmo desenho das opções do cadastro).
 */
function ChoiceOptionView({
  title,
  subtitle,
  subtitleHighlight,
  leading,
  badge,
  badgeTone = 'neutral',
  selected,
  disabled,
  onPress,
}: ChoiceOptionProps) {
  const accent = useAccent();
  const badgeColor = badgeColors(badgeTone, accent);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.option,
        selected
          ? { backgroundColor: accent.alpha(0.06), borderColor: accent.alpha(0.48) }
          : styles.optionIdle,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={[title, badge, subtitle].filter(Boolean).join('. ')}
    >
      {leading}
      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: badgeColor.bg }]}>
              <Text
                style={[
                  badgeTone === 'neutral' ? styles.badgeLabel : styles.badgeSituation,
                  { color: badgeColor.fg },
                ]}
              >
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        {subtitle ? (
          <Text style={[styles.subtitle, subtitleHighlight && { color: accent.light }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View
        style={[
          styles.radio,
          selected ? { backgroundColor: accent.base, borderColor: accent.base } : styles.radioIdle,
        ]}
      >
        {selected ? <V2Icon name="check" size={13} color={V2Colors.onPrimary} /> : null}
      </View>
    </Pressable>
  );
}

export const ChoiceOption = memo(ChoiceOptionView);

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 14,
    paddingRight: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  optionIdle: {
    backgroundColor: V2Colors.surface,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.8,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 15.5,
    color: V2Colors.text,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: V2Radius.full,
  },
  badgeLabel: {
    fontFamily: V2Font.bold,
    fontSize: 11,
  },
  // 53a: semibold 11, altura de linha 14.
  badgeSituation: {
    fontFamily: V2Font.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIdle: {
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
