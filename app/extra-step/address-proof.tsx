import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycFileField } from '@/components/kyc/KycFileField';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import { KycScreen } from '@/components/kyc/KycScreen';
import { ExtraStepHeader, ExtraStepSendDialog } from '@/components/extra-step/ExtraStepParts';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useExtraStepNavigation, useExtraStepSend } from '@/hooks/use-extra-step';
import {
  EXTRA_ADDRESS_PROOF_TYPES,
  isExtraAddressProofType,
  type ExtraAddressProofType,
} from '@/lib/api/ramp';
import { EXTRA_STEP_PROGRESS, nextExtraStepScreen } from '@/lib/extra-step/flow';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepDraft, useExtraStepDraftStore } from '@/lib/stores/extra-step.store';

/**
 * Etapa 2, o comprovante de endereço (52f): o tipo e a foto ou o PDF, com os
 * componentes da Colômbia. O "Continuar" envia as etapas 1 e 2 (52g) e segue
 * para a selfie. Na correção (`fix`), envia só o comprovante novo e volta para
 * a situação.
 */
export default function ExtraStepAddressProofScreen() {
  const { t } = useTranslation('extraStep');
  const { t: tc } = useTranslation();
  const contractId = useAuthStore((s) => s.contractId);
  const draft = useExtraStepDraft(contractId);
  const update = useExtraStepDraftStore((s) => s.update);
  const fixing = useLocalSearchParams<{ fix?: string }>().fix === '1';
  const { resetTo } = useExtraStepNavigation();
  const { send, sending, notice, closeNotice } = useExtraStepSend();
  const [selected, setSelected] = useState<ExtraAddressProofType>(
    isExtraAddressProofType(draft.addressProofType)
      ? draft.addressProofType
      : EXTRA_ADDRESS_PROOF_TYPES[0],
  );
  const [uploading, setUploading] = useState(false);
  useHoldBack(uploading || sending);
  // Na correção, o comprovante recusado não aparece como anexado.
  const [sentUrl] = useState(draft.addressProofUrl);
  const url = draft.addressProofUrl;
  const fresh = url !== '' && (!fixing || url !== sentUrl);

  function choose(type: ExtraAddressProofType) {
    setSelected(type);
    // Já com arquivo, o tipo novo vale para ele.
    if (fresh && contractId) update(contractId, { addressProofType: type });
  }

  async function submit() {
    if (!fresh || uploading || sending || !contractId) return;
    if (draft.addressProofType !== selected) update(contractId, { addressProofType: selected });
    const addressProof = { url, type: selected };
    const situation = await send(
      fixing
        ? { addressProof }
        : { taxId: draft.taxId, occupationCode: draft.occupationCode, addressProof },
    );
    if (!situation) return;
    if (fixing) router.back();
    else resetTo(nextExtraStepScreen(situation));
  }

  return (
    <KycScreen
      header={
        <ExtraStepHeader
          progress={{ label: t('progress.proof'), fraction: EXTRA_STEP_PROGRESS.addressProof }}
          onBack={() => {
            if (!uploading && !sending) router.back();
          }}
        />
      }
      title={t('proof.title')}
      subtitle={t('proof.subtitle')}
      footer={
        <Button3D
          label={tc('actions.continue')}
          onPress={() => void submit()}
          disabled={!fresh || uploading}
          loading={sending}
          loadingLabel={t('proof.sending')}
        />
      }
    >
      <KycRadioList
        options={EXTRA_ADDRESS_PROOF_TYPES.map((key) => ({
          key,
          label: t(`proof.types.${key}` as const),
        }))}
        selected={selected}
        onSelect={choose}
      />
      <KycFileField
        proof="address"
        fileName={fresh ? draft.addressProofName : ''}
        onUploaded={(addressProofUrl, addressProofName) => {
          if (contractId) {
            update(contractId, { addressProofUrl, addressProofName, addressProofType: selected });
          }
        }}
        onSendingChange={setUploading}
      />
      <ExtraStepSendDialog
        notice={notice}
        onClose={closeNotice}
        onFixTaxId={fixing ? undefined : () => router.dismissTo('/extra-step/rfc')}
      />
    </KycScreen>
  );
}
