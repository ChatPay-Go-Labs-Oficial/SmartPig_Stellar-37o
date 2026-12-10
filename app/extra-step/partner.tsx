import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { FitText, V2Icon, V2Spinner } from '@/components/v2';
import { V2Colors, V2Font, V2Layout, V2Radius } from '@/constants/theme-v2';
import { getExtraStepSelfieLink } from '@/lib/api/ramp';
import { useExtraStepFlowStore } from '@/lib/stores/extra-step.store';

/** O endereço da página do PigFi que abre a tela do parceiro (uso único, 2 minutos). */
const LAUNCH_PATH = '/ramp/etherfuse/launch/';
/** Quantas vezes o link vencido é renovado antes do "Não deu para abrir" (52k). */
const MAX_RENEWALS = 2;
/** Fundo claro da janela do parceiro (52i). */
const WINDOW_BACKGROUND = '#f4f4f6';

/**
 * A tela do parceiro (52i): a selfie e os termos dele, numa janela dentro do
 * app, com o X e a etapa. A câmera já foi liberada para o app (52h); a página
 * recebe o acesso sem perguntar de novo. O link vale 2 minutos e uma abertura:
 * vencido, é renovado sozinho; se ainda assim não abrir, a janela fecha e o
 * aviso da selfie mostra o 52k. A imagem vai direto para o parceiro.
 */
export default function ExtraStepPartnerScreen() {
  const { t } = useTranslation('extraStep');
  const { t: tc } = useTranslation();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ url?: string }>();
  const [uri, setUri] = useState(params.url ?? '');
  const setFailed = useExtraStepFlowStore((s) => s.setSelfieFailed);
  const renewing = useRef(false);
  const renewals = useRef(0);
  const closed = useRef(false);

  const fail = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    setFailed(true);
    router.back();
  }, [setFailed]);

  const renew = useCallback(async () => {
    if (renewing.current || closed.current) return;
    if (renewals.current >= MAX_RENEWALS) return fail();
    renewing.current = true;
    renewals.current += 1;
    try {
      const link = await getExtraStepSelfieLink();
      if (!closed.current) setUri(link.url);
    } catch {
      fail();
    } finally {
      renewing.current = false;
    }
  }, [fail]);

  // Aberta sem link (não deveria): pede um.
  useEffect(() => {
    if (!params.url) void renew();
    // Só na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      closed.current = true;
    },
    [],
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.column, { paddingTop: insets.top + 4 }]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel={tc('actions.close')}
            hitSlop={8}
          >
            <V2Icon name="x" size={20} color={V2Colors.text} />
          </Pressable>
          <View style={styles.titles}>
            <FitText style={styles.title}>{t('selfie.window.title')}</FitText>
            <FitText style={styles.subtitle}>{t('progress.selfie')}</FitText>
          </View>
        </View>
      </View>

      <View style={styles.window}>
        {uri ? (
          <WebView
            source={{ uri }}
            style={styles.web}
            containerStyle={styles.web}
            originWhitelist={['https://*', 'http://*']}
            javaScriptEnabled
            domStorageEnabled
            // A câmera já foi liberada para o app, na 52h.
            mediaCapturePermissionGrantType="grant"
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            // Links que abririam outra janela seguem nesta.
            setSupportMultipleWindows={false}
            startInLoadingState
            renderLoading={() => <WindowLoading />}
            onHttpError={({ nativeEvent }) => {
              // A página do PigFi devolve 404 com o link vencido ou já usado.
              if (nativeEvent.statusCode === 404 && nativeEvent.url.includes(LAUNCH_PATH)) {
                void renew();
              }
            }}
            onError={fail}
          />
        ) : (
          <WindowLoading />
        )}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={styles.footerText}>{t('selfie.window.footer')}</Text>
      </View>
    </View>
  );
}

function WindowLoading() {
  return (
    <View style={styles.loading}>
      <V2Spinner size={26} color={V2Colors.textTertiary} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
  column: {
    width: '100%',
    maxWidth: V2Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  close: {
    width: 38,
    height: 38,
    borderRadius: V2Radius.full,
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
    color: V2Colors.text,
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 12,
    color: V2Colors.textSecondary,
  },
  // 52i: a janela clara, com os cantos de cima arredondados.
  window: {
    flex: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
    backgroundColor: WINDOW_BACKGROUND,
  },
  web: {
    flex: 1,
    backgroundColor: WINDOW_BACKGROUND,
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: WINDOW_BACKGROUND,
  },
  footer: {
    paddingTop: 14,
    paddingHorizontal: 22,
    borderTopWidth: 1,
    borderTopColor: V2Colors.divider,
    backgroundColor: V2Colors.background,
  },
  footerText: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    lineHeight: 12.5 * 1.45,
    color: V2Colors.textSecondary,
    textAlign: 'center',
  },
});
