import { useState } from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D } from '@/components/v2';
import { KycFileField } from '@/components/kyc/KycFileField';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useFinishResendItem, useKycResend } from '@/lib/kyc/resend';
import { ADDRESS_PROOF_TYPES, isAddressProofType, type AddressProofType } from '@/lib/kyc/proofs';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Comprovantes, passo 1 (só na Colômbia): o comprovante de endereço, com o
 * tipo e a foto ou o PDF (42m; anexado, 42r). A primeira opção vem marcada,
 * como no Figma. O arquivo vai para o servidor assim que é escolhido.
 */
export default function KycAddressProofScreen() {
  const { t,country } = useKycTranslation();
  const { t: tc } = useTranslation();
  const stored = useKycDraftStore((s) => s.draft.addressProofType);
  const url = useKycDraftStore((s) => s.draft.addressProofUrl);
  const fileName = useKycDraftStore((s) => s.draft.addressProofName);
  const update = useKycDraftStore((s) => s.update);
  const [selected, setSelected] = useState<AddressProofType|''>(
    isAddressProofType(stored) ? stored : '',
  );
  const [sending, setSending] = useState(false);
  useHoldBack(sending);
  // No reenvio do comprovante recusado, só segue com um arquivo novo, e vai
  // para o próximo item.
  const resend = useKycResend();
  const finishResend = useFinishResendItem();
  const [sentUrl] = useState(url);
  // O arquivo recusado não aparece como anexado: o campo abre vazio.
  const fresh = !!url && (!resend || url !== sentUrl);

  function choose(type: AddressProofType) {
    setSelected(type);
    // Já com arquivo, o tipo novo vale para ele: a pessoa corrigiu a escolha.
    if (type!==stored) update({ addressProofType: type,addressProofUrl:'',addressProofName:'' });
  }

  function next() {
    if (!fresh || sending || !selected) return;
    if (stored !== selected) update({ addressProofType: selected });
    if (resend) finishResend();
    else if(country==='CO') router.push('/kyc/funds');
    else router.push('/kyc/brazil-profile');
  }

  return (
    <KycScreen
      progress={
        resend
          ? { label: t('resend.addressProof'), fraction: resend.fraction }
          : { stage: 'proofs', step: 1 }
      }
      onBack={() => {
        if (!sending) router.back();
      }}
      title={t('proofs.addressTitle')}
      subtitle={t('proofs.addressSubtitle')}
      footer={
        <Button3D label={tc('actions.continue')} onPress={next} disabled={!fresh || sending || !selected} />
      }
    >
      <KycRadioList
        options={ADDRESS_PROOF_TYPES.map((key) => ({
          key,
          label: t(`proofs.addressTypes.${key}` as const),
        }))}
        selected={selected}
        onSelect={choose}
      />
      {selected ? <KycFileField
        proof="address"
        fileName={fresh ? fileName : ''}
        onUploaded={(addressProofUrl, addressProofName) =>
          update({ addressProofUrl, addressProofName, addressProofType: selected })
        }
        onSendingChange={setSending}
      />:null}
    </KycScreen>
  );
}
