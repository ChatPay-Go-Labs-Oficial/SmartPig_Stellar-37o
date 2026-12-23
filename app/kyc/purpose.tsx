import { useState } from 'react';
import { Keyboard } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, V2TextField } from '@/components/v2';
import { KycRadioList } from '@/components/kyc/KycRadioList';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useFinishKycStage } from '@/hooks/use-kyc-flow';
import {
  isPurpose,
  PURPOSE_NOTE_MAX_LENGTH,
  PURPOSES,
  proofsReady,
  type Purpose,
} from '@/lib/kyc/proofs';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Comprovantes, passo 3 (só na Colômbia): para que a pessoa vai usar o PigFi
 * (42q). A primeira opção vem marcada, como no Figma; "Outro" abre o campo da
 * explicação, que a BlindPay exige. Fim da etapa.
 */
export default function KycPurposeScreen() {
  const { t } = useKycTranslation();
  const { t: tc } = useTranslation();
  const stored = useKycDraftStore((s) => s.draft.purpose);
  const note = useKycDraftStore((s) => s.draft.purposeNote);
  const update = useKycDraftStore((s) => s.update);
  const completeStage = useKycDraftStore((s) => s.completeStage);
  const finishStage = useFinishKycStage();
  const [selected, setSelected] = useState<Purpose>(isPurpose(stored) ? stored : PURPOSES[0]);

  const valid = selected !== 'other' || note.trim() !== '';

  function choose(purpose: Purpose) {
    setSelected(purpose);
    if (purpose !== 'other') Keyboard.dismiss();
  }

  function next() {
    if (!valid) return;
    update({
      purpose: selected,
      purposeNote: selected === 'other' ? note.trim() : '',
    });
    // Um "Editar" pode ter deixado outro comprovante pela metade: a abertura
    // (ou a revisão) mostra o que falta.
    if (useKycDraftStore.getState().draft.nationality==='BR') {router.push('/kyc/brazil-profile');return;}
    if (proofsReady(useKycDraftStore.getState().draft)) completeStage('proofs');
    finishStage();
  }

  return (
    <KycScreen
      progress={{ stage: 'proofs', step: 3 }}
      onBack={() => router.back()}
      title={t('proofs.purposeTitle')}
      subtitle={t('proofs.purposeSubtitle')}
      footer={<Button3D label={tc('actions.continue')} onPress={next} disabled={!valid} />}
    >
      <KycRadioList
        options={PURPOSES.map((key) => ({ key, label: t(`proofs.purposes.${key}` as const) }))}
        selected={selected}
        onSelect={choose}
        renderOpen={(key) =>
          key === 'other' ? (
            <V2TextField
              label={t('proofs.purposeNote')}
              value={note}
              onChangeText={(purposeNote) => update({ purposeNote })}
              placeholder={t('proofs.purposeNotePlaceholder')}
              autoFocus={note === ''}
              autoCapitalize="sentences"
              maxLength={PURPOSE_NOTE_MAX_LENGTH}
              returnKeyType="done"
              submitBehavior="blurAndSubmit"
              onSubmitEditing={next}
            />
          ) : null
        }
      />
    </KycScreen>
  );
}
