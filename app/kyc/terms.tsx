import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, ScreenGlow, V2Spinner } from '@/components/v2';
import { KycHeader, kycLayout } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { initiateTos } from '@/lib/api/blindpay';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * A BlindPay volta para este endereço com o `tos_id` do aceite. Ele não
 * precisa abrir: a navegação para lá é barrada dentro da própria página.
 */
const REDIRECT_URL = 'https://pigfi.app/onboarding/termos-concluidos';

/** O `tos_id` da volta da BlindPay; nas outras páginas, null. */
function extractTosId(url: string): string | null {
  if (!url.startsWith(REDIRECT_URL)) return null;
  const match = /[?&]tos_id=([^&#]+)/.exec(url);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Termos do parceiro de pagamentos (Fora do Figma): a página da BlindPay,
 * aberta pela revisão (42f). O aceite vale para um envio só e fica no
 * rascunho; a tela volta sozinha para a revisão, já com os termos aceitos (42b).
 */
export default function KycTermsScreen() {
  const { t } = useKycTranslation();
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const contractId = useAuthStore((s) => s.contractId);
  const [tosUrl, setTosUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const captured = useRef(false);

  useEffect(() => {
    if (!contractId) {
      setFailed(true);
      return;
    }
    let active = true;
    initiateTos(contractId, REDIRECT_URL)
      .then((result) => {
        if (active) setTosUrl(result.tosUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [contractId, attempt]);

  /** Guarda o aceite e volta para a revisão. True quando a página não deve seguir. */
  const capture = useCallback((url: string) => {
    if (captured.current) return true;
    const tosId = extractTosId(url);
    if (!tosId) return false;
    captured.current = true;
    useKycDraftStore.getState().update({ tosId });
    router.back();
    return true;
  }, []);

  function retry() {
    setFailed(false);
    setTosUrl(null);
    setAttempt((current) => current + 1);
  }

  const loading = (
    <View style={styles.center}>
      <V2Spinner size={28} color={accent.light} />
      <Text style={styles.message}>{t('terms.loading')}</Text>
    </View>
  );

  return (
    <View style={[kycLayout.screen, { paddingBottom: insets.bottom }]}>
      <ScreenGlow />
      <KycHeader progress="review" onBack={() => router.back()} />
      {failed ? (
        <View style={styles.center}>
          <Text style={styles.message}>{t('terms.error')}</Text>
          <Button3D label={t('terms.retry')} variant="glass" size="compact" onPress={retry} />
        </View>
      ) : tosUrl ? (
        <WebView
          source={{ uri: tosUrl }}
          style={styles.page}
          containerStyle={styles.pageContainer}
          // A volta da BlindPay chega por um dos dois, conforme o aparelho:
          // pelo pedido de abrir a página ou pela troca de endereço.
          onShouldStartLoadWithRequest={(request) => !capture(request.url)}
          onNavigationStateChange={(state) => {
            capture(state.url);
          }}
          onError={() => {
            if (!captured.current) setFailed(true);
          }}
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          startInLoadingState
          renderLoading={() => <View style={styles.overlay}>{loading}</View>}
        />
      ) : (
        loading
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    marginTop: 12,
  },
  page: {
    backgroundColor: V2Colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 32,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: V2Colors.background,
  },
  message: {
    fontFamily: V2Font.medium,
    fontSize: 14.5,
    lineHeight: 14.5 * 1.5,
    color: V2Colors.textSecondary,
    textAlign: 'center',
  },
});
