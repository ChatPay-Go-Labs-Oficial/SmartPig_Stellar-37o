import { ComplianceChoice } from '@/components/kyc/ComplianceChoice';
import { BLINDPAY_COUNTRIES } from '@/lib/kyc/blindpay-countries';
import { isNationality } from '@/lib/kyc/blindpay-profile';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { LINK_HIT_SLOP } from '@/components/kyc/KycScreenParts';
import { V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKeyboardOnArrival, useKycResumePoint } from '@/hooks/use-kyc-flow';
import { checkCurpName } from '@/lib/kyc/mx-name';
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
import { draftNameParts, useKycDraftStore } from '@/lib/stores/kyc-draft.store';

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
 *
 * No México, a CURP certa também precisa conferir com o nome (40x): sem isso,
 * o parceiro recusa o nome na Receita (SAT). "Corrigir meu nome" abre o nome
 * e volta para cá.
 */
export default function KycIdentityScreen() {
  const { t, country, i18n } = useKycTranslation();
  const es = i18n.language.startsWith('es');
  const accent = useAccent();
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
  const nameCheck =
    country === 'MX' && taxIdValid ? checkCurpName(draft.taxId, draftNameParts(draft)) : 'ok';
  const birthDateComplete = draft.birthDate.length === BIRTH_DATE_LENGTH;
  const birthDateProblem = birthDateComplete ? checkBirthDate(draft.birthDate) : null;
  const valid =
    taxIdValid && nameCheck === 'ok' && birthDateComplete && birthDateProblem === null &&
    isNationality(draft.nationality) && (draft.nationality === country || !!draft.nationalTaxId.trim());

  function changeTaxId(text: string) {
    const taxId = normalizeTaxId(country, text);
    update({ taxId });
    // Completo e certo: o foco segue para a data.
    if (
      taxId !== draft.taxId &&
      taxId.length === taxIdLength &&
      isValidTaxId(country, taxId) &&
      (country !== 'MX' || checkCurpName(taxId, draftNameParts(draft)) === 'ok') &&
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
      <ComplianceChoice label={es?'Nacionalidad (no país de residencia)':'Nacionalidade (não país de residência)'}
        options={BLINDPAY_COUNTRIES.map(c=>[c.value,c.label+' ('+c.value+')'] as const)} value={draft.nationality}
        onChange={nationality=>update({nationality,nationalTaxId:''})} searchable />
      {draft.nationality && draft.nationality!==country ? <V2TextField
        label={es?'Identificador fiscal de su nacionalidad':'Identificador fiscal da nacionalidade'}
        value={draft.nationalTaxId} onChangeText={nationalTaxId=>update({nationalTaxId})}
        maxLength={64} autoComplete="off" autoCapitalize="characters" />:null}
      <V2TextField
        label={t('identity.cpf')}
        value={formatTaxId(country, draft.taxId)}
        onChangeText={changeTaxId}
        error={
          taxIdComplete && !taxIdValid
            ? t('identity.cpfInvalid')
            : nameCheck === 'missingSecondLastName'
              ? t('identity.nameMismatchSecond')
              : nameCheck === 'mismatch'
                ? t('identity.nameMismatch')
                : null
        }
        placeholder={t('identity.cpfPlaceholder')}
        autoFocus={initialFocus === 'taxId'}
        // A CURP tem letras.
        keyboardType={country === 'MX' ? 'default' : 'number-pad'}
        autoCapitalize={country === 'MX' ? 'characters' : 'none'}
        autoCorrect={false}
        autoComplete="off"
        maxLength={TAX_ID_MAX_LENGTH[country]}
      />
      {nameCheck !== 'ok' ? (
        <View style={styles.fixName}>
          <Pressable
            onPress={() => router.push({ pathname: '/kyc/name', params: { fromCurp: '1' } })}
            accessibilityRole="button"
            hitSlop={LINK_HIT_SLOP}
          >
            <Text style={[styles.fixNameText, { color: accent.light }]}>
              {t('identity.fixName')}
            </Text>
          </Pressable>
        </View>
      ) : null}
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

const styles = StyleSheet.create({
  // O link fica logo abaixo do erro do campo (40x): 6 de distância, não os 18 entre os campos.
  fixName: {
    alignItems: 'flex-start',
    marginTop: -12,
  },
  fixNameText: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
});
