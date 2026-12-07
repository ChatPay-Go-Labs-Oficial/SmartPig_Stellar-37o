import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKeyboardOnArrival, useKycResumePoint } from '@/hooks/use-kyc-flow';
import { useFinishResendItem, useKycResend } from '@/lib/kyc/resend';
import {
  BIRTH_DATE_LENGTH,
  TAX_ID_LENGTH,
  checkBirthDate,
  formatDateBR,
  formatTaxId,
  isValidTaxId,
  normalizeTaxId,
  onlyDigits,
  taxIdComplete as isTaxIdComplete,
} from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Tamanho do campo com a máscara: 000.000.000-00, 00-00000000-0 e 1.020.304.050. */
const TAX_ID_MAX_LENGTH = { BR: 14, MX: 18, AR: 13, CO: 13 } as const;

/**
 * Seus dados, passo 2: CPF e data de nascimento (40c); no México a CURP, na
 * Argentina o CUIL, na Colômbia o número da cédula. A identificação é
 * conferida pelo dígito verificador assim que está completa (40h), e a idade
 * antes de seguir (40l): menor de 18 não continua. A cédula não tem dígito
 * verificador nem tamanho fixo: de 3 a 10 números.
 *
 * No reenvio do número recusado (43s), o campo abre em foco e o "Continuar"
 * segue para o próximo item, sem passar pelo endereço.
 */
export default function KycIdentityScreen() {
  const { t, country } = useKycTranslation();
  const taxIdLength = TAX_ID_LENGTH[country];
  const draft = useKycDraftStore((s) => s.draft);
  const update = useKycDraftStore((s) => s.update);
  const resend = useKycResend();
  const finishResend = useFinishResendItem();
  useKycResumePoint(resend ? null : 'identity');

  const birthDateRef = useRef<TextInput>(null);
  const [initialFocus] = useState(() =>
    resend || draft.taxId.length < taxIdLength
      ? 'taxId'
      : draft.birthDate.length < BIRTH_DATE_LENGTH
        ? 'birthDate'
        : null,
  );
  useKeyboardOnArrival(initialFocus !== null);

  const taxIdComplete = isTaxIdComplete(country, draft.taxId);
  const taxIdValid = taxIdComplete && isValidTaxId(country, draft.taxId);
  const birthDateComplete = draft.birthDate.length === BIRTH_DATE_LENGTH;
  const birthDateProblem = birthDateComplete ? checkBirthDate(draft.birthDate) : null;
  const valid = taxIdValid && birthDateComplete && birthDateProblem === null;

  function changeTaxId(text: string) {
    const taxId = normalizeTaxId(country, text);
    update({ taxId });
    // Completo e certo: o foco segue para a data.
    if (
      taxId !== draft.taxId &&
      taxId.length === taxIdLength &&
      isValidTaxId(country, taxId) &&
      draft.birthDate.length < BIRTH_DATE_LENGTH
    ) {
      birthDateRef.current?.focus();
    }
  }

  function submit() {
    if (!valid) return;
    if (resend) {
      finishResend();
      return;
    }
    if (country === 'BR') {
      router.push('/kyc/cep');
      return;
    }
    // Fora do Brasil não há busca pelo código postal: o endereço é digitado.
    if (draft.addressSource !== 'manual') update({ addressSource: 'manual' });
    router.push('/kyc/address');
  }

  return (
    <KycScreen
      progress={
        resend
          ? { label: t('resend.taxId'), fraction: resend.fraction }
          : { stage: 'data', step: 2 }
      }
      onBack={() => router.back()}
      title={t('identity.title')}
      subtitle={t('identity.subtitle')}
      footer={
        <Button3D label={t('common:actions.continue')} onPress={submit} disabled={!valid} />
      }
    >
      <V2TextField
        label={t('identity.cpf')}
        value={formatTaxId(country, draft.taxId)}
        onChangeText={changeTaxId}
        error={taxIdComplete && !taxIdValid ? t('identity.cpfInvalid') : null}
        placeholder={t('identity.cpfPlaceholder')}
        autoFocus={initialFocus === 'taxId'}
        // A CURP tem letras.
        keyboardType={country === 'MX' ? 'default' : 'number-pad'}
        autoCapitalize={country === 'MX' ? 'characters' : 'none'}
        autoCorrect={false}
        autoComplete="off"
        maxLength={TAX_ID_MAX_LENGTH[country]}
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
