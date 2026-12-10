import { useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { FitText, V2Icon } from '@/components/v2';
import { V2Colors, V2Font, V2Radius } from '@/constants/theme-v2';

interface BankPageModalProps {
  visible: boolean;
  /** Link de pagamento do PSE. */
  url: string;
  /** O banco escolhido, embaixo do título; vazio quando não se sabe. */
  bankName?: string;
  onClose: () => void;
}

/**
 * A página do banco dentro do app (Figma 50m2): fechar, o título com o banco,
 * "Abrir no navegador" e o aviso de que, ao terminar, é só fechar. O depósito
 * segue sendo acompanhado na janela de trás.
 */
export function BankPageModal({ visible, url, bankName, onClose }: BankPageModalProps) {
  const { t } = useTranslation('ramp');
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => setLoading(true)}
    >
      <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={t('deposit.pay.bankPage.close')}
            hitSlop={8}
          >
            <V2Icon name="x" size={18} color={V2Colors.text} />
          </Pressable>
          <View style={styles.titles}>
            <FitText style={styles.title}>{t('deposit.pay.title', { context: 'pse' })}</FitText>
            {bankName ? <Text style={styles.subtitle}>{bankName}</Text> : null}
          </View>
          <Pressable
            onPress={() => void Linking.openURL(url).catch(() => {})}
            style={({ pressed }) => [styles.browser, pressed && styles.pressed]}
            accessibilityRole="link"
          >
            <Text style={styles.browserText}>{t('deposit.pay.bankPage.openInBrowser')}</Text>
          </Pressable>
        </View>

        <View style={styles.page}>
          <WebView
            source={{ uri: url }}
            style={styles.web}
            onLoadEnd={() => setLoading(false)}
            setSupportMultipleWindows={false}
            sharedCookiesEnabled
          />
          {loading ? (
            <View style={styles.loading} pointerEvents="none">
              <Text style={styles.loadingText}>{t('deposit.pay.bankPage.loading')}</Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
          <Text style={styles.footerText}>{t('deposit.pay.bankPage.footer')}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: V2Colors.sheetBase,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: V2Colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.onPrimary,
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 12,
    color: V2Colors.textTertiary,
  },
  browser: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: V2Radius.full,
    backgroundColor: V2Colors.chip,
  },
  browserText: {
    fontFamily: V2Font.semiBold,
    fontSize: 13,
    color: V2Colors.text,
  },
  page: {
    flex: 1,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  web: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f2f2f5',
  },
  loadingText: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: '#595966',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 14,
  },
  footerText: {
    textAlign: 'center',
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 18,
    color: V2Colors.textSecondary,
  },
  pressed: {
    opacity: 0.6,
  },
});
