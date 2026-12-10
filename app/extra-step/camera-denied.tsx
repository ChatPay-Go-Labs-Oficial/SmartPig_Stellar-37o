import { useEffect, useRef } from 'react';
import { AppState, Linking } from 'react-native';
import { router } from 'expo-router';
import { Camera } from 'expo-camera';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { ExtraStepBadge, ExtraStepHeader } from '@/components/extra-step/ExtraStepParts';
import { EXTRA_STEP_PROGRESS } from '@/lib/extra-step/flow';
import { beginNativePicker, endNativePicker } from '@/lib/security/native-picker-guard';

/**
 * Acesso à câmera desativado (52j), como o da selfie do cadastro (41o).
 * "Abrir Ajustes" leva aos ajustes do PigFi no celular; de volta com o acesso
 * liberado, volta para o aviso da selfie (52h).
 */
export default function ExtraStepCameraDeniedScreen() {
  const { t } = useTranslation('extraStep');
  const inSettings = useRef(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || !inSettings.current) return;
      // A trava sai quando o app volta para a frente: no Android, a volta dos
      // Ajustes chega depois do openSettings terminar.
      inSettings.current = false;
      endNativePicker();
      void Camera.getCameraPermissionsAsync()
        .then((permission) => {
          if (permission.granted && router.canGoBack()) router.back();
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
  }, []);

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

  return (
    <KycScreen
      header={
        <ExtraStepHeader
          progress={{ label: t('progress.selfie'), fraction: EXTRA_STEP_PROGRESS.selfie }}
          onBack={() => router.back()}
        />
      }
      badge={<ExtraStepBadge icon="camera" tone="error" />}
      title={t('selfie.denied.title')}
      subtitle={t('selfie.denied.message')}
      footer={<Button3D label={t('selfie.denied.action')} onPress={openSettings} />}
    />
  );
}
