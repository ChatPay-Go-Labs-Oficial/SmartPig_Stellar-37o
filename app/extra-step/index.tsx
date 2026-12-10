import { useEffect } from 'react';
import { router } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import {
  ExtraStepBadge,
  ExtraStepHeader,
  ExtraStepLoading,
  ExtraStepNote,
  ExtraStepRows,
} from '@/components/extra-step/ExtraStepParts';
import { isExtraStepSent, nextExtraStepScreen } from '@/lib/extra-step/flow';
import { useProviderKycSituation } from '@/lib/queries/ramp.queries';
import { useAuthStore } from '@/lib/stores/auth.store';

/**
 * Abertura do passo extra (52c): as 3 etapas e o tempo. Os documentos do
 * cadastro do México vão junto, por trás. Quem saiu no meio segue da primeira
 * etapa que falta; quem já enviou vai direto para a situação.
 */
export default function ExtraStepIntroScreen() {
  const { t } = useTranslation('extraStep');
  const contractId = useAuthStore((s) => s.contractId);
  const situation = useProviderKycSituation(contractId, 'MX', 'etherfuse');
  const sent = isExtraStepSent(situation.data);
  // Embaixo de outra etapa, quem leva à situação é a etapa da frente.
  const focused = useIsFocused();

  useEffect(() => {
    if (sent && focused) router.replace('/extra-step/status');
  }, [sent, focused]);

  if (situation.isPending || sent) return <ExtraStepLoading />;

  // Sem a situação (falha na consulta), o começo: o envio confere de novo.
  const next = nextExtraStepScreen(situation.data);

  return (
    <KycScreen
      header={<ExtraStepHeader confirmClose={false} />}
      badge={<ExtraStepBadge icon="landmark" tone="accent" />}
      title={t('intro.title')}
      subtitle={t('intro.subtitle')}
      footer={
        <Button3D label={t('intro.action')} onPress={() => router.push(`/extra-step/${next}`)} />
      }
    >
      <ExtraStepRows
        rows={[
          { marker: 1, title: t('intro.tax.title'), detail: t('intro.tax.detail') },
          { marker: 2, title: t('intro.proof.title'), detail: t('intro.proof.detail') },
          { marker: 3, title: t('intro.selfie.title'), detail: t('intro.selfie.detail') },
        ]}
      />
      <ExtraStepNote icon="file-text">{t('intro.note')}</ExtraStepNote>
    </KycScreen>
  );
}
