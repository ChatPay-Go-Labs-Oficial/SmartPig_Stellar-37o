import { useEffect, useRef } from 'react';
import { AppState, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera } from 'expo-camera';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { LINK_HIT_SLOP } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKycPdfPicker } from '@/hooks/use-kyc-pdf';
import { hasDigitalPdf, isKycDocType, isKycPhotoSide, type KycPhotoSide } from '@/lib/kyc/documents';
import { holdKycFile } from '@/lib/kyc/files';
import { beginNativePicker, endNativePicker } from '@/lib/security/native-picker-guard';
import { useKycResend } from '@/lib/kyc/resend';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Indicador do cabeçalho: 4/9 antes da frente, 4,5/9 no verso e 5/9
 * na selfie. O Figma repete o 4/9 na 41o; a barra voltaria depois dos
 * documentos enviados.
 */
const STEP: Record<KycPhotoSide, number> = { front: 1, back: 1.5, selfie: 2 };

/**
 * Acesso à câmera desativado: documento (41n) e selfie (41o). "Abrir Ajustes"
 * leva aos ajustes do PigFi no celular; de volta com o acesso liberado, a
 * câmera abre direto. Do RG e da CNH, o PDF da versão digital é a outra saída.
 */
export default function KycCameraDeniedScreen() {
  const { t, country } = useKycTranslation();
  const accent = useAccent();
  const params = useLocalSearchParams<{ side?: string }>();
  const side: KycPhotoSide = isKycPhotoSide(params.side) ? params.side : 'front';
  const storedType = useKycDraftStore((s) => s.draft.docType);
  const docType = isKycDocType(storedType) ? storedType : 'ID_CARD';
  const offersPdf = side !== 'selfie' && hasDigitalPdf(docType, country);
  const pdf = useKycPdfPicker();
  const inSettings = useRef(false);
  // No reenvio, a câmera e o PDF seguem nele.
  const resend = useKycResend();
  const resending = resend !== null;
  const doc = t('status.docOf', { context: docType });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || !inSettings.current) return;
      // A trava sai quando o app volta para a frente: no Android, a volta dos
      // Ajustes chega depois do openSettings terminar.
      inSettings.current = false;
      endNativePicker();
      void Camera.getCameraPermissionsAsync()
        .then((permission) => {
          if (permission.granted) {
            router.replace({
              pathname: '/kyc/camera',
              params: resending ? { side, resend: '1' } : { side },
            });
          }
        })
        .catch(() => {});
    });
    return () => {
      subscription.remove();
      if (inSettings.current) {
        inSettings.current = false;
        endNativePicker();
      }
    };
  }, [side, resending]);

  const openSettings = () => {
    if (inSettings.current) return;
    // Os Ajustes tiram o app da frente: sem a trava, a volta pede a digital.
    inSettings.current = true;
    beginNativePicker();
    Linking.openSettings().catch(() => {
      inSettings.current = false;
      endNativePicker();
    });
  };

  const choosePdf = () => {
    void pdf.choose((file) =>
      router.push({
        pathname: '/kyc/pdf-review',
        params: resending ? { file: holdKycFile(file), resend: '1' } : { file: holdKycFile(file) },
      }),
    );
  };

  return (
    <KycScreen
      progress={
        resend
          ? {
              label:
                side === 'selfie'
                  ? t('resend.selfie')
                  : docType === 'PASSPORT'
                    ? t('resend.passport')
                    : side === 'back'
                      ? t('resend.back', { doc })
                      : t('resend.front', { doc }),
              fraction: resend.fraction,
            }
          : { stage: 'documents', step: STEP[side] }
      }
      onBack={() => router.back()}
      badge={
        <View
          style={styles.badge}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          <V2Icon name="camera" size={35} color={V2Colors.error} />
        </View>
      }
      title={t('cameraDenied.title')}
      subtitle={side === 'selfie' ? t('cameraDenied.selfie') : t('cameraDenied.document')}
      footer={
        <>
          <Button3D label={t('cameraDenied.action')} onPress={openSettings} />
          {offersPdf ? (
            <Pressable
              onPress={choosePdf}
              style={styles.pdf}
              accessibilityRole="button"
              // 12 abaixo do botão: em cima, menos que isso.
              hitSlop={{ ...LINK_HIT_SLOP, top: 10 }}
            >
              <Text style={[styles.pdfText, { color: accent.light }]}>{t('camera.pdf')}</Text>
            </Pressable>
          ) : null}
        </>
      }
    >
      {pdf.notice}
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  // Figma 41n: 76 × 76, raio 23, a cor de erro a 14% no fundo e a 32% na borda.
  badge: {
    width: 76,
    height: 76,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(V2Colors.error, 0.14),
    borderColor: withAlpha(V2Colors.error, 0.32),
  },
  pdf: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  pdfText: {
    fontFamily: V2Font.bold,
    fontSize: 14,
  },
});
