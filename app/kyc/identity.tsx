import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKeyboardOnArrival, useKycResumePoint } from '@/hooks/use-kyc-flow';
import {
  BIRTH_DATE_LENGTH,
  CPF_LENGTH,
  checkBirthDate,
  formatCpf,
  formatDateBR,
  isValidCpf,
  onlyDigits,
} from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/**
 * Seus dados, passo 2: CPF e data de nascimento (40c). O CPF é conferido pelos
 * dígitos verificadores assim que tem os 11 números (40h), e a idade antes de
 * seguir (40l): menor de 18 não continua.
 */
export default function KycIdentityScreen() {
  const { t } = useTranslation(['kyc', 'common']);
  const draft = useKycDraftStore((s) => s.draft);
  const update = useKycDraftStore((s) => s.update);
  useKycResumePoint('identity');

  const birthDateRef = useRef<TextInput>(null);
  const [initialFocus] = useState(() =>
    draft.cpf.length < CPF_LENGTH
      ? 'cpf'
      : draft.birthDate.length < BIRTH_DATE_LENGTH
        ? 'birthDate'
        : null,
  );
  useKeyboardOnArrival(initialFocus !== null);

  const cpfComplete = draft.cpf.length === CPF_LENGTH;
  const cpfValid = cpfComplete && isValidCpf(draft.cpf);
  const birthDateComplete = draft.birthDate.length === BIRTH_DATE_LENGTH;
  const birthDateProblem = birthDateComplete ? checkBirthDate(draft.birthDate) : null;
  const valid = cpfValid && birthDateComplete && birthDateProblem === null;

  function changeCpf(text: string) {
    const cpf = onlyDigits(text).slice(0, CPF_LENGTH);
    update({ cpf });
    // CPF completo e certo: o foco segue para a data.
    if (
      cpf !== draft.cpf &&
      cpf.length === CPF_LENGTH &&
      isValidCpf(cpf) &&
      draft.birthDate.length < BIRTH_DATE_LENGTH
    ) {
      birthDateRef.current?.focus();
    }
  }

  function submit() {
    if (!valid) return;
    router.push('/kyc/cep');
  }

  return (
    <KycScreen
      progress={{ stage: 'data', step: 2 }}
      onBack={() => router.back()}
      title={t('identity.title')}
      subtitle={t('identity.subtitle')}
      footer={
        <Button3D label={t('common:actions.continue')} onPress={submit} disabled={!valid} />
      }
    >
      <V2TextField
        label={t('identity.cpf')}
        value={formatCpf(draft.cpf)}
        onChangeText={changeCpf}
        error={cpfComplete && !cpfValid ? t('identity.cpfInvalid') : null}
        placeholder={t('identity.cpfPlaceholder')}
        autoFocus={initialFocus === 'cpf'}
        keyboardType="number-pad"
        autoComplete="off"
        maxLength={14}
      />
      <V2TextField
        ref={birthDateRef}
        label={t('identity.birthDate')}
        value={formatDateBR(draft.birthDate)}
        onChangeText={(text) =>
          update({ birthDate: onlyDigits(text).slice(0, BIRTH_DATE_LENGTH) })
        }
        error={
          birthDateProblem === 'underage'
            ? t('identity.underage')
            : birthDateProblem === 'invalid'
              ? t('identity.birthDateInvalid')
              : null
        }
        placeholder={t('identity.birthDatePlaceholder')}
        autoFocus={initialFocus === 'birthDate'}
        keyboardType="number-pad"
        // O preenchimento automático do Android traz a data em outro formato.
        autoComplete="off"
        maxLength={10}
        returnKeyType="done"
        submitBehavior="submit"
        onSubmitEditing={submit}
      />
    </KycScreen>
  );
}
