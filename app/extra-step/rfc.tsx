import { useEffect, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { ExtraStepHeader, ExtraStepSendDialog } from '@/components/extra-step/ExtraStepParts';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useExtraStepSend } from '@/hooks/use-extra-step';
import { cleanRfc, EXTRA_STEP_PROGRESS, RFC_LENGTH, RFC_PATTERN } from '@/lib/extra-step/flow';
import { useBlindPayReceiver } from '@/lib/queries/blindpay.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepDraft, useExtraStepDraftStore } from '@/lib/stores/extra-step.store';

/** Os 10 primeiros caracteres do RFC são os do CURP: as letras e a data de nascimento. */
const FROM_CURP = 10;

/**
 * Etapa 1, o RFC (52d). Vem com os 10 primeiros caracteres do CURP do
 * cadastro; a pessoa completa com a homoclave. Na correção (52n, `fix`), envia
 * só o RFC e volta para a situação.
 */
export default function ExtraStepRfcScreen() {
  const { t } = useTranslation('extraStep');
  const { t: tc } = useTranslation();
  const contractId = useAuthStore((s) => s.contractId);
  const draft = useExtraStepDraft(contractId);
  const update = useExtraStepDraftStore((s) => s.update);
  const fixing = useLocalSearchParams<{ fix?: string }>().fix === '1';
  const receiver = useBlindPayReceiver(contractId, 'MX');
  const curp = receiver.data?.taxId ?? '';
  const [value, setValue] = useState(draft.taxId);
  const { send, sending, notice, closeNotice } = useExtraStepSend();
  useHoldBack(sending);

  // Sem RFC no rascunho, o começo dele vem do CURP, quando o cadastro chega.
  const prefilled = useRef(draft.taxId !== '');
  const [fromCurp, setFromCurp] = useState(false);
  useEffect(() => {
    if (prefilled.current || !curp) return;
    prefilled.current = true;
    setFromCurp(true);
    setValue((current) => current || cleanRfc(curp).slice(0, FROM_CURP));
  }, [curp]);

  const valid = RFC_PATTERN.test(value);
  const complete = value.length === RFC_LENGTH;

  async function submit() {
    if (!valid || sending || !contractId) return;
    update(contractId, { taxId: value });
    if (!fixing) {
      router.push('/extra-step/occupation');
      return;
    }
    if (await send({ taxId: value })) router.back();
  }

  return (
    <KycScreen
      header={
        <ExtraStepHeader
          progress={{ label: t('progress.tax'), fraction: EXTRA_STEP_PROGRESS.rfc }}
          onBack={() => {
            if (!sending) router.back();
          }}
        />
      }
      title={t('rfc.title')}
      subtitle={t('rfc.subtitle')}
      footer={
        <Button3D
          label={tc('actions.continue')}
          onPress={() => void submit()}
          disabled={!valid}
          loading={sending}
        />
      }
    >
      <V2TextField
        label={t('rfc.label')}
        value={value}
        onChangeText={(text) => setValue(cleanRfc(text))}
        // Sem o CURP, o texto não fala dos 10 primeiros.
        hint={fromCurp ? t('rfc.hint') : t('rfc.hintEmpty')}
        error={complete && !valid ? t('rfc.invalid') : null}
        autoFocus
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        importantForAutofill="no"
        maxLength={RFC_LENGTH}
        returnKeyType="done"
        submitBehavior="submit"
        onSubmitEditing={() => void submit()}
      />
      <ExtraStepSendDialog notice={notice} onClose={closeNotice} />
    </KycScreen>
  );
}
