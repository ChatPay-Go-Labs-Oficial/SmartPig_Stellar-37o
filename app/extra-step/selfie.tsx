import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Camera } from 'expo-camera';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import {
  ExtraStepBadge,
  ExtraStepHeader,
  ExtraStepNote,
  ExtraStepRows,
} from '@/components/extra-step/ExtraStepParts';
import { useExtraStepNavigation } from '@/hooks/use-extra-step';
import { readApiError } from '@/lib/api/errors';
import { getExtraStepSelfieLink } from '@/lib/api/ramp';
import { EXTRA_STEP_PROGRESS, isExtraStepSent } from '@/lib/extra-step/flow';
import { useProviderKycSituation } from '@/lib/queries/ramp.queries';
import { beginNativePicker, endNativePicker } from '@/lib/security/native-picker-guard';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepFlowStore } from '@/lib/stores/extra-step.store';

/**
 * Etapa 3, a selfie: o aviso antes (52h) e, se a tela do parceiro não abrir
 * nem com o link renovado, o "Não deu para abrir" (52k). A câmera é pedida
 * aqui, pelo app (sem ela, 52j); a selfie é feita na tela do parceiro (52i).
 * De volta dela, a situação diz se a selfie chegou.
 */
export default function ExtraStepSelfieScreen() {
  const { t } = useTranslation('extraStep');
  const contractId = useAuthStore((s) => s.contractId);
  const situation = useProviderKycSituation(contractId, 'MX', 'etherfuse');
  const { refetch } = situation;
  const failed = useExtraStepFlowStore((s) => s.selfieFailed);
  const setFailed = useExtraStepFlowStore((s) => s.setSelfieFailed);
  const { resetTo } = useExtraStepNavigation();
  const [opening, setOpening] = useState(false);
  const [checking, setChecking] = useState(false);
  const mounted = useRef(true);
  // Foi para a tela do parceiro: na volta, a situação é lida de novo.
  const away = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!away.current) return;
      away.current = false;
      setChecking(true);
      void refetch().finally(() => {
        if (mounted.current) setChecking(false);
      });
    }, [refetch]),
  );

  const sent = isExtraStepSent(situation.data);
  useEffect(() => {
    if (sent) resetTo('status');
  }, [sent, resetTo]);

  async function open() {
    if (opening) return;
    setFailed(false);
    setOpening(true);
    try {
      let permission = await Camera.getCameraPermissionsAsync().catch(() => null);
      if (permission && !permission.granted && permission.canAskAgain) {
        // O pedido do sistema tira o app da frente no Android: sem a trava,
        // a volta pede a digital.
        beginNativePicker();
        try {
          permission = await Camera.requestCameraPermissionsAsync().catch(() => null);
        } finally {
          endNativePicker();
        }
      }
      if (!mounted.current) return;
      if (!permission?.granted) {
        router.push('/extra-step/camera-denied');
        return;
      }
      let url: string;
      try {
        url = (await getExtraStepSelfieLink()).url;
      } catch (error) {
        if (!mounted.current) return;
        // Já aprovado: a situação leva à aprovação.
        if (readApiError(error).status === 409) void refetch();
        else setFailed(true);
        return;
      }
      if (!mounted.current) return;
      away.current = true;
      router.push({ pathname: '/extra-step/partner', params: { url } });
    } finally {
      if (mounted.current) setOpening(false);
    }
  }

  const header = (
    <ExtraStepHeader
      progress={{ label: t('progress.selfie'), fraction: EXTRA_STEP_PROGRESS.selfie }}
      onBack={() => {
        if (router.canGoBack()) router.back();
      }}
    />
  );

  if (failed) {
    return (
      <KycScreen
        header={header}
        badge={<ExtraStepBadge icon="refresh-cw" tone="warning" />}
        title={t('selfie.failed.title')}
        subtitle={t('selfie.failed.message')}
        footer={
          <Button3D
            label={t('selfie.failed.action')}
            onPress={() => void open()}
            loading={opening}
          />
        }
      />
    );
  }

  return (
    <KycScreen
      header={header}
      badge={<ExtraStepBadge icon="scan-face" tone="accent" />}
      title={t('selfie.title')}
      subtitle={t('selfie.subtitle')}
      footer={
        <Button3D
          label={t('selfie.action')}
          onPress={() => void open()}
          loading={opening || checking}
        />
      }
    >
      <ExtraStepRows
        rows={[
          { marker: 'sun', title: t('selfie.light') },
          { marker: 'scan-face', title: t('selfie.face') },
          { marker: 'user', title: t('selfie.accessories') },
        ]}
      />
      <ExtraStepNote icon="shield">{t('selfie.note')}</ExtraStepNote>
    </KycScreen>
  );
}
