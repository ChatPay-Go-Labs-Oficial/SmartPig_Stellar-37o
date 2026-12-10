import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { V2Colors, V2Font, V2Radius } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { FitText } from './FitText';
import { V2Icon } from './V2Icon';

interface StepHeaderProps {
  /**
   * Texto acima da barra ("Etapa 1 de 3 · Seus dados"). Sem ele o progresso
   * fica invisível, ocupando o mesmo lugar (Figma 40a e 40f).
   */
  label?: string;
  /** Avanço da barra, de 0 a 1. */
  progress?: number;
  /** Sem a barra: só o rótulo (Sua verificação, 43a). */
  hideTrack?: boolean;
  /** Sem ele o voltar fica invisível. */
  onBack?: () => void;
  /** Sem ele não há X: só o voltar (Sua verificação, 43a). */
  onClose?: () => void;
}

/**
 * Cabeçalho de fluxo em etapas (Figma "cabeçalho", cadastro Pix): voltar,
 * progresso e fechar.
 */
export function StepHeader({ label, progress = 0, hideTrack, onBack, onClose }: StepHeaderProps) {
  const { t } = useTranslation();
  const accent = useAccent();
  const fill = Math.min(1, Math.max(0, progress));

  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        disabled={!onBack}
        style={[styles.button, !onBack && styles.hidden]}
        accessibilityRole="button"
        accessibilityLabel={t('actions.back')}
        accessibilityElementsHidden={!onBack}
        importantForAccessibility={onBack ? 'auto' : 'no-hide-descendants'}
        hitSlop={8}
      >
        <V2Icon name="chevron-left" size={22} color={V2Colors.text} />
      </Pressable>

      <View
        style={[styles.progress, !label && styles.hidden]}
        accessibilityElementsHidden={!label}
        importantForAccessibility={label ? 'auto' : 'no-hide-descendants'}
      >
        {/* Em tela estreita ou com a fonte do sistema maior, diminui e, se não
            der, quebra a linha: nunca cortado ("Etapa 2 de 3 · Documento e
            selfie" pede 201 na fonte padrão). */}
        <FitText style={styles.label}>{label}</FitText>
        {hideTrack ? null : (
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${fill * 100}%`, backgroundColor: accent.base }]} />
          </View>
        )}
      </View>

      {onClose ? (
        <Pressable
          onPress={onClose}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel={t('actions.close')}
          hitSlop={8}
        >
          <V2Icon name="x" size={20} color={V2Colors.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  button: {
    width: 38,
    height: 38,
    borderRadius: V2Radius.full,
    backgroundColor: V2Colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
  progress: {
    flex: 1,
    gap: 6,
  },
  label: {
    fontFamily: V2Font.semiBold,
    fontSize: 12.5,
    color: V2Colors.textSecondary,
  },
  track: {
    height: 4,
    borderRadius: V2Radius.full,
    backgroundColor: V2Colors.surfaceBorderStrong,
    overflow: 'hidden',
  },
  fill: {
    height: 4,
    borderRadius: V2Radius.full,
  },
});
