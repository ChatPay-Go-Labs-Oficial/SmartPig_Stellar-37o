import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BOTTOM_BAR_FADE, BottomBar, ScreenGlow } from '@/components/v2';
import { KycHeader, KycTitles, kycLayout, type KycProgress } from './KycScreenParts';

export type { KycProgress } from './KycScreenParts';

interface KycScreenProps {
  /** Sem ele o cabeçalho mostra só o X (aberturas 40a e 40f). */
  progress?: KycProgress;
  /** Sem ele o voltar fica invisível. */
  onBack?: () => void;
  /** Pergunta antes de sair (40k). As aberturas saem direto. */
  confirmClose?: boolean;
  /** Selo acima do título (40a). */
  badge?: ReactNode;
  title: string;
  subtitle?: string;
  /** Ações do rodapé fixo. */
  footer: ReactNode;
  children?: ReactNode;
}

/**
 * Esqueleto das telas do cadastro Pix (Figma 40a a 40l e 40o): cabeçalho de
 * etapa fixo, título e conteúdo roláveis e o rodapé com a ação, que sobe com o
 * teclado. As listas de escolha (40m e 40n) usam o KycPickerScreen.
 */
export function KycScreen({
  progress,
  onBack,
  confirmClose,
  badge,
  title,
  subtitle,
  footer,
  children,
}: KycScreenProps) {
  return (
    <View style={kycLayout.screen}>
      <ScreenGlow />
      <KycHeader progress={progress} onBack={onBack} confirmClose={confirmClose} />
      {/* O rodapé reserva o espaço do teclado: a rolagem encolhe acima dele. */}
      <View style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[kycLayout.column, styles.content]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          // Android: ao rolar até o campo em foco, para acima do degradê do
          // rodapé, não embaixo dele.
          fadingEdgeLength={{ start: 0, end: BOTTOM_BAR_FADE }}
        >
          {badge}
          <KycTitles title={title} subtitle={subtitle} />
          {children}
        </ScrollView>
        <BottomBar>{footer}</BottomBar>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    // A distância do cabeçalho ao título é a mesma de quando ele rolava junto.
    paddingTop: 18,
    paddingBottom: 40,
    gap: 18,
  },
});
