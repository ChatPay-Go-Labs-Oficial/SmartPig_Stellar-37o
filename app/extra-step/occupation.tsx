import { useMemo, useRef } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { KycPickerScreen } from '@/components/kyc/KycPickerScreen';
import { ExtraStepHeader, ExtraStepSendDialog } from '@/components/extra-step/ExtraStepParts';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useExtraStepSend } from '@/hooks/use-extra-step';
import { EXTRA_STEP_PROGRESS } from '@/lib/extra-step/flow';
import { occupationOptions } from '@/lib/kyc/occupations';
import { useExtraStepOccupations } from '@/lib/queries/ramp.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepDraft, useExtraStepDraftStore } from '@/lib/stores/extra-step.store';

/**
 * Etapa 1, a profissão (52e): lista com busca, no molde do estado do
 * cadastro. As profissões vêm do parceiro, em inglês, e aparecem traduzidas
 * (lib/kyc/occupations). Tocar numa já escolhe; na correção (`fix`), envia
 * só a profissão e volta para a situação.
 */
export default function ExtraStepOccupationScreen() {
  const { t, i18n } = useTranslation('extraStep');
  const contractId = useAuthStore((s) => s.contractId);
  const draft = useExtraStepDraft(contractId);
  const update = useExtraStepDraftStore((s) => s.update);
  const fixing = useLocalSearchParams<{ fix?: string }>().fix === '1';
  const occupations = useExtraStepOccupations(true);
  const { send, sending, notice, closeNotice } = useExtraStepSend();
  const busy = useRef(false);
  useHoldBack(sending);

  const options = useMemo(
    () => occupationOptions(occupations.data ?? [], i18n.language),
    [occupations.data, i18n.language],
  );

  async function choose(code: string) {
    if (busy.current || !contractId) return;
    update(contractId, { occupationCode: code });
    if (!fixing) {
      router.push('/extra-step/address-proof');
      return;
    }
    busy.current = true;
    const situation = await send({ occupationCode: code });
    busy.current = false;
    if (situation) router.back();
  }

  return (
    <>
      <KycPickerScreen
        header={
          <ExtraStepHeader
            progress={{ label: t('progress.tax'), fraction: EXTRA_STEP_PROGRESS.occupation }}
            onBack={() => {
              if (!sending) router.back();
            }}
          />
        }
        title={t('occupation.title')}
        searchPlaceholder={t('occupation.search')}
        options={options}
        selectedKey={draft.occupationCode || undefined}
        onSelect={(code) => void choose(code)}
        emptyText={
          occupations.isPending
            ? ''
            : occupations.isError
              ? t('occupation.failed')
              : t('occupation.empty')
        }
        emptyAction={
          occupations.isError
            ? { label: t('occupation.retry'), onPress: () => void occupations.refetch() }
            : undefined
        }
      />
      <ExtraStepSendDialog notice={notice} onClose={closeNotice} />
    </>
  );
}
