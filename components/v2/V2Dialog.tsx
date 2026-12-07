import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { V2Colors, V2Font } from '@/constants/theme-v2';

interface V2DialogProps {
  visible: boolean;
  /** Toque fora e voltar do Android. */
  onClose: () => void;
  title: string;
  message?: string;
  /** As ações, de cima para baixo (Button3D). */
  children: ReactNode;
}

/**
 * Pergunta no meio da tela (Figma 40k, "Sair do cadastro?"): cartão centrado
 * sobre a camada escura, com título, texto e as ações empilhadas.
 *
 * Sem o desfoque de 1,5 px da camada do Figma: pediria o expo-blur, biblioteca
 * nativa nova (build novo) por um efeito quase imperceptível.
 */
export function V2Dialog({ visible, onClose, title, message, children }: V2DialogProps) {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('actions.close')}
        />
        <LinearGradient
          colors={[V2Colors.sheetTop, V2Colors.sheetBase]}
          style={styles.card}
          accessibilityViewIsModal
        >
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {children}
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: V2Colors.overlayStrong,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    gap: 14,
    paddingTop: 24,
    paddingBottom: 22,
    paddingHorizontal: 22,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    overflow: 'hidden',
  },
  title: {
    fontFamily: V2Font.black,
    fontSize: 21,
    letterSpacing: -0.42,
    color: V2Colors.onPrimary,
  },
  message: {
    fontFamily: V2Font.medium,
    fontSize: 14.5,
    lineHeight: 14.5 * 1.5,
    color: V2Colors.textSecondary,
  },
});
