import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { usePrivy } from '@privy-io/expo';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Checkbox, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { kycLayout } from '@/components/kyc/KycScreenParts';
import { useKeyboardOnArrival, useKycResumePoint } from '@/hooks/use-kyc-flow';
import { findLoginEmail } from '@/lib/kyc/login-email';
import {
  cleanName,
  hasInvalidNameChars,
  isValidEmail,
  isValidName,
  NAME_MAX_LENGTH,
  normalizeNameInput,
} from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

const EMAIL_MAX_LENGTH = 120;

/**
 * Seus dados, passo 1: nome e sobrenome (40b). O e-mail só aparece quando o
 * login não trouxe um (40g). No México, os dois sobrenomes, como no CURP
 * (40w), com a marca de quem não tem o segundo.
 */
export default function KycNameScreen() {
  const { t, country } = useKycTranslation();
  const mexico = country === 'MX';
  const { user } = usePrivy();
  const draft = useKycDraftStore((s) => s.draft);
  const update = useKycDraftStore((s) => s.update);
  // Aberta pelo "Corrigir meu nome" do CURP (40x): o "Continuar" volta para ele.
  const fromCurp = useLocalSearchParams<{ fromCurp?: string }>().fromCurp === '1';
  useKycResumePoint(fromCurp ? null : 'name');

  const [needsEmail] = useState(() => !findLoginEmail(user));
  // Foco no primeiro campo vazio, só na chegada.
  const [initialFocus] = useState(() =>
    !draft.firstName
      ? 'firstName'
      : !draft.lastName
        ? 'lastName'
        : mexico && !draft.secondLastName && !draft.noSecondLastName
          ? 'secondLastName'
          : needsEmail && !draft.email
            ? 'email'
            : null,
  );
  useKeyboardOnArrival(initialFocus !== null);
  // O erro do e-mail espera a pessoa sair do campo: no meio da digitação todo
  // e-mail é inválido.
  const [emailTouched, setEmailTouched] = useState(false);
  const lastNameRef = useRef<TextInput>(null);
  const secondLastNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);

  const emailValid = isValidEmail(draft.email);
  const secondValid = !mexico || draft.noSecondLastName || isValidName(draft.secondLastName);
  const valid =
    isValidName(draft.firstName) &&
    isValidName(draft.lastName) &&
    secondValid &&
    (!needsEmail || emailValid);

  function submit() {
    if (!valid) return;
    update({
      firstName: cleanName(draft.firstName),
      lastName: cleanName(draft.lastName),
      secondLastName: mexico && !draft.noSecondLastName ? cleanName(draft.secondLastName) : '',
      email: needsEmail ? draft.email.trim() : '',
    });
    if (fromCurp) router.back();
    else router.push('/kyc/identity');
  }

  function afterLastName() {
    if (mexico && !draft.noSecondLastName) secondLastNameRef.current?.focus();
    else if (needsEmail) emailRef.current?.focus();
    else submit();
  }

  return (
    <KycScreen
      progress={{ stage: 'data', step: 1 }}
      onBack={() => router.back()}
      title={t('name.title')}
      subtitle={t('name.subtitle')}
      footer={
        <Button3D label={t('common:actions.continue')} onPress={submit} disabled={!valid} />
      }
    >
      <V2TextField
        label={t('name.firstName')}
        value={draft.firstName}
        onChangeText={(value) => update({ firstName: normalizeNameInput(value) })}
        error={hasInvalidNameChars(draft.firstName) ? t('name.nameInvalid') : null}
        autoFocus={initialFocus === 'firstName'}
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        autoCorrect={false}
        maxLength={NAME_MAX_LENGTH}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => lastNameRef.current?.focus()}
      />
      <V2TextField
        ref={lastNameRef}
        label={t('name.lastName')}
        value={draft.lastName}
        onChangeText={(value) => update({ lastName: normalizeNameInput(value) })}
        error={hasInvalidNameChars(draft.lastName) ? t('name.nameInvalid') : null}
        autoFocus={initialFocus === 'lastName'}
        autoCapitalize="words"
        autoComplete="family-name"
        textContentType="familyName"
        autoCorrect={false}
        maxLength={NAME_MAX_LENGTH}
        returnKeyType={(mexico && !draft.noSecondLastName) || needsEmail ? 'next' : 'done'}
        submitBehavior="submit"
        onSubmitEditing={afterLastName}
      />
      {mexico ? (
        <>
          <V2TextField
            ref={secondLastNameRef}
            label={t('name.secondLastName')}
            value={draft.noSecondLastName ? '' : draft.secondLastName}
            onChangeText={(value) => update({ secondLastName: normalizeNameInput(value) })}
            error={
              !draft.noSecondLastName && hasInvalidNameChars(draft.secondLastName)
                ? t('name.nameInvalid')
                : null
            }
            editable={!draft.noSecondLastName}
            autoFocus={initialFocus === 'secondLastName'}
            autoCapitalize="words"
            autoComplete="off"
            autoCorrect={false}
            maxLength={NAME_MAX_LENGTH}
            returnKeyType={needsEmail ? 'next' : 'done'}
            submitBehavior="submit"
            onSubmitEditing={() => (needsEmail ? emailRef.current?.focus() : submit())}
          />
          <V2Checkbox
            checked={draft.noSecondLastName}
            onChange={(checked) =>
              update(checked ? { noSecondLastName: true, secondLastName: '' } : { noSecondLastName: false })
            }
            label={t('name.noSecondLastName')}
            style={kycLayout.checkboxRow}
            labelStyle={kycLayout.checkboxLabel}
          />
        </>
      ) : null}
      {needsEmail ? (
        <V2TextField
          ref={emailRef}
          label={t('name.email')}
          value={draft.email}
          onChangeText={(email) => update({ email })}
          onBlur={() => setEmailTouched(true)}
          error={
            emailTouched && draft.email.trim() && !emailValid ? t('name.emailInvalid') : null
          }
          hint={t('name.emailHint')}
          placeholder={t('name.emailPlaceholder')}
          autoFocus={initialFocus === 'email'}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          autoCorrect={false}
          maxLength={EMAIL_MAX_LENGTH}
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={submit}
        />
      ) : null}
    </KycScreen>
  );
}
