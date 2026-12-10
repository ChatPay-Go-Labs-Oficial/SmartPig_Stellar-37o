import { useState } from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { FUNDS_SOURCES, isFundsSource, type FundsSource } from '@/lib/kyc/proofs';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Comprovantes, passo 2 (só na Colômbia): de onde vem o dinheiro (42n). A
 * primeira opção vem marcada, como no Figma. Outra origem pede outro
 * comprovante: o da anterior deixa de valer.
 */
export default function KycFundsScreen() {
  const { t } = useKycTranslation();
  const { t: tc } = useTranslation();
  const stored = useKycDraftStore((s) => s.draft.fundsSource);
  const [selected, setSelected] = useState<FundsSource>(
    isFundsSource(stored) ? stored : FUNDS_SOURCES[0],
  );

  function next() {
    const { draft, update } = useKycDraftStore.getState();
    if (draft.fundsSource !== selected) {
      update({ fundsSource: selected, fundsProofUrl: '', fundsProofName: '' });
    }
    router.push('/kyc/funds-proof');
  }

  return (
    <KycScreen
      progress={{ stage: 'proofs', step: 2 }}
      onBack={() => router.back()}
      title={t('proofs.fundsTitle')}
      subtitle={t('proofs.fundsSubtitle')}
      footer={<Button3D label={tc('actions.continue')} onPress={next} />}
    >
      <KycRadioList
        options={FUNDS_SOURCES.map((key) => ({
          key,
          label: t(`proofs.fundsSources.${key}` as const),
        }))}
        selected={selected}
        onSelect={setSelected}
      />
    </KycScreen>
  );
}
