import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycFileField } from '@/components/kyc/KycFileField';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { isFundsSource } from '@/lib/kyc/proofs';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Comprovantes, passo 2 (continuação): o comprovante da origem escolhida
 * (42o), com o que vale para ela no subtítulo. O arquivo vai para o servidor
 * assim que é escolhido.
 */
export default function KycFundsProofScreen() {
  const { t } = useKycTranslation();
  const { t: tc } = useTranslation();
  const source = useKycDraftStore((s) => s.draft.fundsSource);
  const url = useKycDraftStore((s) => s.draft.fundsProofUrl);
  const fileName = useKycDraftStore((s) => s.draft.fundsProofName);
  const update = useKycDraftStore((s) => s.update);
  const [sending, setSending] = useState(false);
  useHoldBack(sending);

  // Sem a origem (aberta por link, rascunho de outro país): volta à abertura.
  if (!isFundsSource(source)) return <Redirect href="/kyc" />;

  function next() {
    if (!url || sending) return;
    router.push('/kyc/purpose');
  }

  return (
    <KycScreen
      progress={{ stage: 'proofs', step: 2 }}
      onBack={() => {
        if (!sending) router.back();
      }}
      title={t('proofs.fundsProofTitle')}
      subtitle={t(`proofs.fundsProofHints.${source}` as const)}
      footer={
        <Button3D label={tc('actions.continue')} onPress={next} disabled={!url || sending} />
      }
    >
      <KycFileField
        proof="funds"
        fileName={url ? fileName : ''}
        onUploaded={(fundsProofUrl, fundsProofName) => update({ fundsProofUrl, fundsProofName })}
        onSendingChange={setSending}
      />
    </KycScreen>
  );
}
