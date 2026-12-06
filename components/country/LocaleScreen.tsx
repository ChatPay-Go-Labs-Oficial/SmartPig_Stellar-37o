import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { BOTTOM_BAR_FADE, BottomBar, ScreenGlow, V2Icon } from '@/components/v2';
import { KycTitles, kycLayout } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Radius } from '@/constants/theme-v2';

interface LocaleScreenProps {
  /** Sem ele o voltar não aparece (48a). */
  onBack?: () => void;
  /** Canto direito do cabeçalho (seletor de idioma, 48a). */
  headerRight?: ReactNode;
  /** Selo acima do título (48d). */
  badge?: ReactNode;
  title: string;
  subtitle?: string;
  /** Ação do rodapé fixo. Sem ela, a lista vai até o fim da tela (49b, 49c). */
  footer?: ReactNode;
  children?: ReactNode;
}

/** Altura da linha do voltar (Figma "cabeçalho"). */
const HEADER_ROW_HEIGHT = 38;

/**
 * Esqueleto das telas de país e idioma (Figma 48 e 49b a 49d): brilho,
 * cabeçalho fixo com o voltar ou o seletor de idioma, título e lista roláveis
 * e o rodapé com a ação, como nas telas do cadastro.
 */
export function LocaleScreen({
  onBack,
  headerRight,
  badge,
  title,
  subtitle,
  footer,
  children,
}: LocaleScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={kycLayout.screen}>
      <ScreenGlow />
      <View style={[kycLayout.column, styles.header, { paddingTop: insets.top + 4 }]}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel={t('actions.back')}
            hitSlop={8}
          >
            <V2Icon name="chevron-left" size={22} color={V2Colors.text} />
          </Pressable>
        ) : (
          <View />
        )}
        {headerRight}
      </View>
      <View style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            kycLayout.column,
            styles.content,
            !footer && { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
          fadingEdgeLength={footer ? { start: 0, end: BOTTOM_BAR_FADE } : undefined}
        >
          {badge}
          <KycTitles title={title} subtitle={subtitle} />
          {children}
        </ScrollView>
        {footer ? <BottomBar>{footer}</BottomBar> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: HEADER_ROW_HEIGHT,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: V2Radius.full,
    backgroundColor: V2Colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingTop: 18,
    paddingBottom: 40,
    gap: 18,
  },
});
