import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { router } from 'expo-router';
import { usePrivy } from '@privy-io/expo';
import { useTranslation } from 'react-i18next';
import { Button3D, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { useKeyboardOnArrival, useKycResumePoint } from '@/hooks/use-kyc-flow';
import { findLoginEmail } from '@/lib/kyc/login-email';
import {
  cleanName,
  hasInvalidNameChars,
  isValidEmail,
  isValidName,
  normalizeNameInput,
} from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

const NAME_MAX_LENGTH = 60;
const EMAIL_MAX_LENGTH = 120;

/**
 * Seus dados, passo 1: nome e sobrenome (40b). O e-mail só aparece quando o
 * login não trouxe um (40g).
 */
export default function KycNameScreen() {
  const { t } = useTranslation(['kyc', 'common']);
  const { user } = usePrivy();
  const draft = useKycDraftStore((s) => s.draft);
  const update = useKycDraftStore((s) => s.update);
  useKycResumePoint('name');

  const [needsEmail] = useState(() => !findLoginEmail(user));
  // Foco no primeiro campo vazio, só na chegada.
  const [initialFocus] = useState(() =>
    !draft.firstName ? 'firstName' : !draft.lastName ? 'lastName' : needsEmail && !draft.email ? 'email' : null,
  );
  useKeyboardOnArrival(initialFocus !== null);
  // O erro do e-mail espera a pessoa sair do campo: no meio da digitação todo
  // e-mail é inválido.
  const [emailTouched, setEmailTouched] = useState(false);
  const lastNameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);

  const emailValid = isValidEmail(draft.email);
  const valid =
    isValidName(draft.firstName) && isValidName(draft.lastName) && (!needsEmail || emailValid);

  function submit() {
    if (!valid) return;
    update({
      firstName: cleanName(draft.firstName),
      lastName: cleanName(draft.lastName),
      email: needsEmail ? draft.email.trim() : '',
    });
    router.push('/kyc/identity');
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
        returnKeyType={needsEmail ? 'next' : 'done'}
        submitBehavior="submit"
        onSubmitEditing={() => (needsEmail ? emailRef.current?.focus() : submit())}
      />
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
