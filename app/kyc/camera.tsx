import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutRectangle,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { Camera, CameraView } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { V2Icon, V2Spinner } from '@/components/v2';
import { CameraFrame } from '@/components/kyc/CameraFrame';
import { LINK_HIT_SLOP, kycLayout, useKycColumn } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font, V2Radius } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKycPdfPicker } from '@/hooks/use-kyc-pdf';
import {
  hasDigitalPdf,
  isKycDocType,
  isKycPhotoSide,
  type KycPhotoSide,
} from '@/lib/kyc/documents';
import { deleteLocalFile, holdKycFile } from '@/lib/kyc/files';
import { useKycResend } from '@/lib/kyc/resend';
import { documentCrop, preparePhoto } from '@/lib/kyc/photo';
import { beginNativePicker, endNativePicker } from '@/lib/security/native-picker-guard';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Proporção da moldura do documento (Figma 41c: 345 × 218). */
const CARD_RATIO = 218 / 345;
/** Moldura do rosto (Figma 41f: 250 × 320 numa tela de 393). */
const OVAL_WIDTH = 250;
const OVAL_RATIO = 320 / 250;

/**
 * Câmera do cadastro Pix: frente e verso do documento (41c, 41e) e selfie
 * (41f), pela câmera frontal, sem galeria. Na primeira vez, o pedido de acesso
 * do sistema aparece por cima desta tela (41m); negado, segue para "Acesso à
 * câmera desativado" (41n, 41o).
 *
 * A foto do documento sai recortada na moldura, com folga em volta (lib/kyc/
 * photo). Sem voltar: o X fecha a câmera e volta para a tela anterior.
 *
 * No reenvio de uma foto recusada (43q), o título diz qual foto é a nova; o
 * parâmetro `resend` segue para a conferência.
 */
export default function KycCameraScreen() {
  const { t, country } = useKycTranslation();
  const { t: tc } = useTranslation();
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const column = useKycColumn();
  const params = useLocalSearchParams<{ side?: string }>();
  const side: KycPhotoSide = isKycPhotoSide(params.side) ? params.side : 'front';
  const storedType = useKycDraftStore((s) => s.draft.docType);
  const docType = isKycDocType(storedType) ? storedType : 'ID_CARD';
  const selfie = side === 'selfie';
  // O PDF da versão digital vale pela frente e pelo verso: o link fica só na
  // câmera da frente do RG e da CNH.
  const offersPdf = side === 'front' && hasDigitalPdf(docType, country);
  const focused = useIsFocused();
  const pdf = useKycPdfPicker();
  const resend = useKycResend();
  // Booleano: o objeto do reenvio muda a cada desenho, e o pedido de acesso
  // depende dele.
  const resending = resend !== null;
  const resendParam = resending ? { resend: '1' } : {};

  const cameraRef = useRef<CameraView>(null);
  const screenSize = useRef<{ width: number; height: number } | null>(null);
  const frameRect = useRef<LayoutRectangle | null>(null);
  const mounted = useRef(true);
  const [granted, setGranted] = useState(false);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void (async () => {
        let permission = await Camera.getCameraPermissionsAsync().catch(() => null);
        if (permission && !permission.granted && permission.canAskAgain) {
          // O pedido do sistema tira o app da frente no Android: sem a trava,
          // a volta pede a digital por cima da câmera.
          beginNativePicker();
          try {
            permission = await Camera.requestCameraPermissionsAsync().catch(() => null);
          } finally {
            endNativePicker();
          }
        }
        if (!active) return;
        if (permission?.granted) setGranted(true);
        else
          router.replace({
            pathname: '/kyc/camera-denied',
            params: resending ? { side, resend: '1' } : { side },
          });
      })();
      return () => {
        active = false;
      };
    }, [side, resending]),
  );

  // A câmera só fica ligada com a tela à vista: ao voltar da conferência, o
  // botão espera a câmera ficar pronta de novo.
  useEffect(() => {
    if (!focused) setReady(false);
  }, [focused]);

  const capture = async () => {
    const camera = cameraRef.current;
    if (!camera || !ready || capturing) return;
    setCapturing(true);
    try {
      const picture = await camera.takePictureAsync({ quality: 0.9, exif: false });
      const screen = screenSize.current;
      const frame = frameRect.current;
      const crop = !selfie && screen && frame ? documentCrop(frame, screen, picture) : null;
      const photo = await preparePhoto(picture, crop);
      if (!mounted.current) {
        // A câmera fechou durante a captura: a foto não vai para a conferência.
        deleteLocalFile(photo.uri);
        return;
      }
      router.push({
        pathname: '/kyc/photo-review',
        params: { side, file: holdKycFile({ uri: photo.uri }), ...resendParam },
      });
    } catch {
      // A câmera falhou: a tela fica, e a pessoa fotografa de novo.
    } finally {
      if (mounted.current) setCapturing(false);
    }
  };

  const choosePdf = () => {
    void pdf.choose((file) =>
      router.push({
        pathname: '/kyc/pdf-review',
        params: { file: holdKycFile(file), ...resendParam },
      }),
    );
  };

  const frame = selfie
    ? (() => {
        const width = Math.round(Math.min(OVAL_WIDTH, screenWidth * (OVAL_WIDTH / 393)));
        return { width, height: Math.round(width * OVAL_RATIO) };
      })()
    : (() => {
        const width = Math.min(screenWidth - 48, 420);
        return { width, height: Math.round(width * CARD_RATIO) };
      })();

  const doc = t('status.docOf', { context: docType });
  const title = selfie
    ? t('camera.selfieTitle')
    : resending
      ? docType === 'PASSPORT'
        ? t('resend.cameraPassport')
        : side === 'back'
          ? t('resend.cameraBack', { doc })
          : t('resend.cameraFront', { doc })
      : side === 'back'
        ? t('camera.backTitle', { context: docType })
        : t('camera.frontTitle', { context: docType });
  const subtitle = selfie
    ? t('camera.selfieSubtitle')
    : side === 'back'
      ? t('camera.backSubtitle')
      : t('camera.frontSubtitle');

  return (
    <View
      style={styles.screen}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        screenSize.current = { width, height };
      }}
    >
      {focused && granted ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={selfie ? 'front' : 'back'}
          active={focused}
          onCameraReady={() => setReady(true)}
          onMountError={() => setReady(false)}
        />
      ) : null}

      {/* Os espaços seguem o Figma (41c e 41f); a moldura fica entre os textos
          e a dica, e o escurecido dela passa por baixo do resto (zIndex). */}
      <View style={StyleSheet.absoluteFill}>
        <View style={[kycLayout.column, styles.above, { paddingTop: insets.top + 4 }]}>
          <Pressable
            onPress={() => router.back()}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel={tc('actions.close')}
            hitSlop={8}
          >
            <V2Icon name="x" size={20} color={V2Colors.text} />
          </Pressable>
        </View>

        <View style={{ flex: selfie ? 30 : 94 }} />

        <View style={[kycLayout.column, styles.titles, styles.above]}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <View style={[styles.gap, { height: selfie ? 22 : 28 }]} />

        {/* Filha direta da camada que cobre a tela: a posição dela é a da
            tela, que é a da prévia da câmera. Em tela baixa, os espaços que
            crescem somem primeiro; depois a moldura (o recorte usa o tamanho
            real dela) e os espaços fixos encolhem juntos, cada um até o seu
            mínimo: o disparador não sai da tela. */}
        <CameraFrame
          shape={selfie ? 'oval' : 'card'}
          width={frame.width}
          height={frame.height}
          style={styles.frame}
          onLayout={(event) => {
            frameRect.current = event.nativeEvent.layout;
          }}
        />

        <View style={[styles.gap, { height: 22 }]} />

        <View style={[styles.tip, styles.above, { maxWidth: column.width }]}>
          <V2Icon name="sun" size={16} color={accent.light} />
          <Text style={styles.tipText}>
            {selfie ? t('camera.selfieTip') : t('camera.documentTip')}
          </Text>
        </View>

        <View style={{ flex: selfie ? 96 : 83 }} />

        {selfie ? null : (
          // O lugar do link fica reservado sem ele (verso, passaporte): a
          // moldura não muda de altura entre as câmeras do documento.
          <Pressable
            onPress={choosePdf}
            disabled={!offersPdf || capturing}
            style={[styles.pdf, styles.above, !offersPdf && styles.hidden]}
            accessibilityElementsHidden={!offersPdf}
            importantForAccessibility={offersPdf ? 'auto' : 'no-hide-descendants'}
            accessibilityRole="button"
            hitSlop={LINK_HIT_SLOP}
          >
            <Text style={[styles.pdfText, { color: accent.light }]}>{t('camera.pdf')}</Text>
          </Pressable>
        )}

        <Pressable
          onPress={capture}
          disabled={!ready || capturing}
          style={[styles.shutter, styles.above, !ready && styles.waiting]}
          accessibilityRole="button"
          accessibilityLabel={t('camera.shutter')}
          accessibilityState={{ disabled: !ready || capturing, busy: capturing }}
        >
          <View style={styles.shutterFace}>
            {capturing ? <V2Spinner size={24} color={accent.base} /> : null}
          </View>
        </Pressable>

        {/* Até a barra do sistema; em tela baixa, encolhe até 16. */}
        <View
          style={[
            styles.gap,
            {
              height: Math.max(insets.bottom, 20) + 40,
              minHeight: Math.max(insets.bottom, 20) + 16,
            },
          ]}
        />
      </View>

      {pdf.notice}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: V2Colors.background,
  },
  // Acima do escurecido da moldura.
  above: {
    zIndex: 1,
  },
  hidden: {
    opacity: 0,
  },
  close: {
    alignSelf: 'flex-end',
    width: 38,
    height: 38,
    borderRadius: V2Radius.full,
    backgroundColor: V2Colors.glass,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    gap: 12,
  },
  title: {
    fontFamily: V2Font.black,
    fontSize: 22,
    lineHeight: 22 * 1.15,
    letterSpacing: -0.44,
    color: V2Colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: V2Font.medium,
    fontSize: 14.5,
    color: V2Colors.textSecondary,
    textAlign: 'center',
  },
  frame: {
    alignSelf: 'center',
  },
  // Espaço fixo do Figma que, em tela baixa, encolhe junto com a moldura, até 10.
  gap: {
    minHeight: 10,
    flexShrink: 1,
  },
  tip: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 14,
    borderRadius: V2Radius.full,
    borderWidth: 1,
    borderColor: V2Colors.chipBorder,
    backgroundColor: 'rgba(28,22,40,0.86)',
  },
  tipText: {
    flexShrink: 1,
    fontFamily: V2Font.semiBold,
    fontSize: 13,
    color: V2Colors.text,
  },
  pdf: {
    alignSelf: 'center',
    marginBottom: 27,
  },
  pdfText: {
    fontFamily: V2Font.bold,
    fontSize: 14,
  },
  shutter: {
    alignSelf: 'center',
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 3,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterFace: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waiting: {
    opacity: 0.5,
  },
});
