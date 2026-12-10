import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, V2Checkbox, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { kycLayout } from '@/components/kyc/KycScreenParts';
import { ExtraStepHeader, ExtraStepSendDialog } from '@/components/extra-step/ExtraStepParts';
import { useHoldBack } from '@/hooks/use-kyc-flow';
import { useExtraStepSend } from '@/hooks/use-extra-step';
import { cleanRfc, RFC_LENGTH, RFC_PATTERN } from '@/lib/extra-step/flow';
import { joinLastNames, splitLastNames } from '@/lib/kyc/mx-name';
import {
  cleanName,
  hasInvalidNameChars,
  isValidName,
  NAME_MAX_LENGTH,
  normalizeNameInput,
} from '@/lib/kyc/validation';
import { useProviderKycSituation } from '@/lib/queries/ramp.queries';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useExtraStepDraft, useExtraStepDraftStore } from '@/lib/stores/extra-step.store';

/**
 * Correção do nome e do RFC recusados pelo SAT (52n2). Abre com o que foi
 * enviado: o nome em três campos, como no cadastro do México (40w), e o RFC.
 * Envia os três juntos e volta para a situação.
 */
export default function ExtraStepFixDataScreen() {
  const { t } = useTranslation('extraStep');
  const { t: tk } = useTranslation('kyc');
  const { t: tm } = useTranslation('kycMX');
  const contractId = useAuthStore((s) => s.contractId);
  const draft = useExtraStepDraft(contractId);
  const update = useExtraStepDraftStore((s) => s.update);
  const situation = useProviderKycSituation(contractId, 'MX', 'etherfuse');
  const { send, sending, notice, closeNotice } = useExtraStepSend();
  useHoldBack(sending);

  // O que foi enviado ao parceiro. Sem ele (recusa de antes desta versão), o
  // nome fica para a pessoa preencher, e o RFC vem do rascunho.
  const [initial] = useState(() => {
    const rejection = situation.data?.rejection;
    const sent = rejection?.type === 'fix' ? rejection.fixes[0]?.sent : undefined;
    const lastNames = splitLastNames(sent?.lastName ?? '');
    return {
      firstName: sent?.firstName ?? '',
      lastName: lastNames.first,
      secondLastName: lastNames.second,
      taxId: cleanRfc(sent?.taxId ?? draft.taxId),
    };
  });
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [secondLastName, setSecondLastName] = useState(initial.secondLastName);
  const [noSecondLastName, setNoSecondLastName] = useState(false);
  const [taxId, setTaxId] = useState(initial.taxId);
  const lastNameRef = useRef<TextInput>(null);
  const secondLastNameRef = useRef<TextInput>(null);
  const taxIdRef = useRef<TextInput>(null);

  const taxIdValid = RFC_PATTERN.test(taxId);
  const valid =
    isValidName(firstName) &&
    isValidName(lastName) &&
    (noSecondLastName || isValidName(secondLastName)) &&
    taxIdValid;

  async function submit() {
    if (!valid || sending || !contractId) return;
    update(contractId, { taxId });
    const situationAfter = await send({
      firstName: cleanName(firstName),
      lastName: joinLastNames(lastName, noSecondLastName ? '' : secondLastName),
      taxId,
    });
    if (situationAfter) router.back();
  }

  const nameError = (value: string) => (hasInvalidNameChars(value) ? tk('name.nameInvalid') : null);

  return (
    <KycScreen
      header={
        <ExtraStepHeader
          progress={{ label: t('status.title'), fraction: 0 }}
          hideTrack
          onBack={() => {
            if (!sending) router.back();
          }}
        />
      }
      title={t('fixData.title')}
      subtitle={t('fixData.subtitle')}
      footer={
        <Button3D
          label={t('fixData.action')}
          onPress={() => void submit()}
          disabled={!valid}
          loading={sending}
        />
      }
    >
      <V2TextField
        label={tm('name.firstName')}
        value={firstName}
        onChangeText={(value) => setFirstName(normalizeNameInput(value))}
        error={nameError(firstName)}
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect={false}
        maxLength={NAME_MAX_LENGTH}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => lastNameRef.current?.focus()}
      />
      <V2TextField
        ref={lastNameRef}
        label={tm('name.lastName')}
        value={lastName}
        onChangeText={(value) => setLastName(normalizeNameInput(value))}
        error={nameError(lastName)}
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect={false}
        maxLength={NAME_MAX_LENGTH}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() =>
          (noSecondLastName ? taxIdRef : secondLastNameRef).current?.focus()
        }
      />
      <V2TextField
        ref={secondLastNameRef}
        label={tk('name.secondLastName')}
        value={noSecondLastName ? '' : secondLastName}
        onChangeText={(value) => setSecondLastName(normalizeNameInput(value))}
        error={noSecondLastName ? null : nameError(secondLastName)}
        editable={!noSecondLastName}
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect={false}
        maxLength={NAME_MAX_LENGTH}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => taxIdRef.current?.focus()}
      />
      <V2Checkbox
        checked={noSecondLastName}
        onChange={(checked) => {
          setNoSecondLastName(checked);
          if (checked) setSecondLastName('');
        }}
        label={tk('name.noSecondLastName')}
        style={kycLayout.checkboxRow}
        labelStyle={kycLayout.checkboxLabel}
      />
      <V2TextField
        ref={taxIdRef}
        label={t('rfc.label')}
        value={taxId}
        onChangeText={(text) => setTaxId(cleanRfc(text))}
        hint={t('rfc.hint')}
        error={taxId.length === RFC_LENGTH && !taxIdValid ? t('rfc.invalid') : null}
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
