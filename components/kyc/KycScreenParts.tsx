import { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button3D, StepHeader, V2Dialog } from '@/components/v2';
import { V2Colors, V2Font, V2Layout } from '@/constants/theme-v2';
import { useKycFlow } from '@/hooks/use-kyc-flow';
import { KYC_STAGES, type KycStage } from '@/lib/stores/kyc-draft.store';

/** O indicador anda em nonos no Figma: 3 etapas de 3 passos. */
const STEPS_PER_STAGE = 3;
const TOTAL_STEPS = KYC_STAGES.length * STEPS_PER_STAGE;

export interface KycProgress {
  stage: KycStage;
  /** Passo dentro da etapa, de 1 a 3. */
  step: number;
}

interface KycHeaderProps {
  /** Sem ele o cabeçalho mostra só o X (aberturas 40a e 40f). */
  progress?: KycProgress;
  /** Sem ele o voltar fica invisível. */
  onBack?: () => void;
  /** Pergunta antes de sair (40k). As aberturas saem direto. */
  confirmClose?: boolean;
}

/**
 * Cabeçalho de etapa das telas do cadastro Pix, fixo, fora da rolagem: o
 * voltar e o X ficam à mão com o teclado aberto, e rolar até o campo em foco
 * não leva nada para baixo da barra de status. O X pergunta antes de sair
 * (40k) e o rascunho fica salvo.
 */
export function KycHeader({ progress, onBack, confirmClose = true }: KycHeaderProps) {
  const { t } = useTranslation('kyc');
  const insets = useSafeAreaInsets();
  const { close } = useKycFlow();
  const [leaving, setLeaving] = useState(false);

  const stageIndex = progress ? KYC_STAGES.indexOf(progress.stage) : -1;
  const label = progress
    ? t('progress', {
        step: stageIndex + 1,
        total: KYC_STAGES.length,
        stage: t(`stages.${progress.stage}.title` as const),
      })
    : undefined;
  const fraction = progress ? (stageIndex * STEPS_PER_STAGE + progress.step) / TOTAL_STEPS : 0;

  return (
    <>
      <View style={[kycLayout.column, { paddingTop: insets.top + 4 }]}>
        {/* Voltar e o aviso de saída fecham o teclado: a tela de trás não
            recebe o foco de volta, e o aviso fica inteiro à vista. */}
        <StepHeader
          label={label}
          progress={fraction}
          onBack={
            onBack
              ? () => {
                  Keyboard.dismiss();
                  onBack();
                }
              : undefined
          }
          onClose={() => {
            if (!confirmClose) return close();
            Keyboard.dismiss();
            setLeaving(true);
          }}
        />
      </View>

      {confirmClose ? (
        <V2Dialog
          visible={leaving}
          onClose={() => setLeaving(false)}
          title={t('leave.title')}
          message={t('leave.message')}
        >
          <Button3D label={t('leave.stay')} onPress={() => setLeaving(false)} />
          <Button3D
            label={t('leave.exit')}
            variant="glass"
            onPress={() => {
              setLeaving(false);
              close();
            }}
          />
        </V2Dialog>
      ) : null}
    </>
  );
}

/** Título e subtítulo, no começo da rolagem. */
export function KycTitles({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.titles}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export const kycLayout = StyleSheet.create({
  /** Coluna do conteúdo, alinhada com o cabeçalho. */
  column: {
    width: '100%',
    maxWidth: V2Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: 22,
  },
  /** Tela inteira, abaixo do brilho. */
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
});

const styles = StyleSheet.create({
  titles: {
    gap: 8,
    paddingTop: 6,
  },
  title: {
    fontFamily: V2Font.black,
    fontSize: 26,
    lineHeight: 26 * 1.12,
    letterSpacing: -0.52,
    color: V2Colors.onPrimary,
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 14.5,
    lineHeight: 14.5 * 1.5,
    color: V2Colors.textSecondary,
  },
});
