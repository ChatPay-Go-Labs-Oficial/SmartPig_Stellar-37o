import { useState } from 'react';
import { Keyboard, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, StepHeader, V2Dialog } from '@/components/v2';
import { V2Colors, V2Font, V2Layout } from '@/constants/theme-v2';
import { useKycFlow } from '@/hooks/use-kyc-flow';
import { kycStagesFor, useKycDraftStore, type KycStage } from '@/lib/stores/kyc-draft.store';

/** Respiro dos lados da coluna do conteúdo. */
const COLUMN_PADDING = 22;
/** Teto da fonte do sistema no app (babel.config.js). */
const FONT_SCALE_CAP = 1.3;

/** O indicador anda em nonos no Figma: 3 etapas de 3 passos (4 na Colômbia). */
const STEPS_PER_STAGE = 3;

/**
 * Etapa e passo do indicador, ou "review": a revisão e os termos, com o
 * indicador quase cheio (42b: 235 de 249). No reenvio de um item recusado
 * (43n, 43r), o rótulo e o andamento dele.
 */
export type KycProgress =
  | { stage: KycStage; /** Passo dentro da etapa, de 1 a 3. */ step: number }
  | 'review'
  | { label: string; /** De 0 a 1. */ fraction: number };

interface KycHeaderProps {
  /** Sem ele o cabeçalho mostra só o X (aberturas 40a e 40f). */
  progress?: KycProgress;
  /** Sem ele o voltar fica invisível. */
  onBack?: () => void;
  /** Pergunta antes de sair (40k). As aberturas saem direto. */
  confirmClose?: boolean;
  /** Só o espaço do cabeçalho, sem nada à vista (42d: o cadastro já foi enviado). */
  hidden?: boolean;
}

/** Altura da linha do voltar e do X (StepHeader). */
const HEADER_ROW_HEIGHT = 38;

/**
 * Cabeçalho de etapa das telas do cadastro Pix, fixo, fora da rolagem: o
 * voltar e o X ficam à mão com o teclado aberto, e rolar até o campo em foco
 * não leva nada para baixo da barra de status. O X pergunta antes de sair
 * (40k) e o rascunho fica salvo.
 */
export function KycHeader({ progress, onBack, confirmClose = true, hidden }: KycHeaderProps) {
  const { t, country } = useKycTranslation();
  const nationality=useKycDraftStore(s=>s.draft.nationality);
  const insets = useSafeAreaInsets();
  const { close } = useKycFlow();
  const [leaving, setLeaving] = useState(false);

  if (hidden) return <View style={{ height: insets.top + 4 + HEADER_ROW_HEIGHT }} />;

  const stages = kycStagesFor(country,nationality);
  const totalSteps = stages.length * STEPS_PER_STAGE;
  let label: string | undefined;
  let fraction = 0;
  if (progress === 'review') {
    label = t('submit.progress');
    fraction = (totalSteps - 0.5) / totalSteps;
  } else if (progress && 'label' in progress) {
    label = progress.label;
    fraction = progress.fraction;
  } else if (progress) {
    const stageIndex = stages.indexOf(progress.stage);
    label = t('progress', {
      step: stageIndex + 1,
      total: stages.length,
      stage: t(`stages.${progress.stage}.title` as const),
    });
    fraction = (stageIndex * STEPS_PER_STAGE + Math.min(progress.step, STEPS_PER_STAGE)) / totalSteps;
  }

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

/**
 * Área de toque dos links de texto (13 a 14 de fonte): passa de 44 de altura,
 * o mínimo do iPhone, e de 48, o do Android, sem mudar o espaço na tela.
 */
export const LINK_HIT_SLOP = { top: 15, bottom: 15, left: 12, right: 12 } as const;

/**
 * Largura do conteúdo da coluna e a escala de fonte que vale no app: com elas
 * as telas decidem quando o que fica lado a lado no Figma passa a ficar
 * empilhado (tela estreita ou fonte do sistema maior).
 */
export function useKycColumn() {
  const { width, fontScale } = useWindowDimensions();
  return {
    width: Math.min(width, V2Layout.maxWidth) - COLUMN_PADDING * 2,
    textScale: Math.min(fontScale, FONT_SCALE_CAP),
  };
}

export const kycLayout = StyleSheet.create({
  /** Coluna do conteúdo, alinhada com o cabeçalho. */
  column: {
    width: '100%',
    maxWidth: V2Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: COLUMN_PADDING,
  },
  /** Tela inteira, abaixo do brilho. */
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
  /** Caixa de marcar solta entre os campos ("Não tenho segundo sobrenome", 40w). */
  checkboxRow: {
    gap: 10,
  },
  checkboxLabel: {
    fontFamily: V2Font.medium,
    fontSize: 14.5,
    lineHeight: 14.5 * 1.5,
    color: V2Colors.textSecondary,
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
