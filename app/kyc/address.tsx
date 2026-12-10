import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View, type TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon, V2SelectField, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { LINK_HIT_SLOP, useKycColumn } from '@/components/kyc/KycScreenParts';
import { V2Colors, V2Font, withAlpha } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import {
  useFinishKycStage,
  useKeyboardOnArrival,
  useKycResumePoint,
} from '@/hooks/use-kyc-flow';
import { findPlaceState } from '@/lib/kyc/places';
import {
  CEP_LENGTH,
  POSTAL_CODE_MAX_LENGTH,
  formatCep,
  isValidPostalCode,
  normalizePostalCode,
  onlyDigits,
} from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

const MAX_LENGTH = {
  street: 80,
  number: 10,
  complement: 40,
  neighborhood: 60,
} as const;

const filled = (value: string) => value.trim().length > 0;

/**
 * Largura de "Complemento (opcional)" na fonte padrão, com folga. Medida no
 * app: 162. Com 155, medido fora do app, o Galaxy com a fonte 1,1 (rótulo de
 * 178 numa meia coluna de 177,7) ficava lado a lado, com o "(opcional)" na
 * linha de baixo e o campo desalinhado do Número (05/12).
 */
const COMPLEMENT_LABEL_WIDTH = 166;

/**
 * Seus dados, passo 3: o endereço. Confirmado pelo CEP, só falta o número
 * (40e); sem resultado na busca ou depois do "Editar", preenchido à mão
 * (40j), com o estado e a cidade escolhidos em listas (40m e 40n), nunca
 * digitados. À mão, o CEP é opcional: quem não o sabe chega aqui sem ele
 * (40p). Concluir volta à abertura com "Seus dados" concluída (40f).
 *
 * No México e na Argentina o endereço é sempre preenchido à mão (40q, 40t):
 * não há busca pelo código postal, e ele é obrigatório.
 */
export default function KycAddressScreen() {
  const { t, country } = useKycTranslation();
  const accent = useAccent();
  const { notice } = useLocalSearchParams<{ notice?: string }>();
  const draft = useKycDraftStore((s) => s.draft);
  const update = useKycDraftStore((s) => s.update);
  const completeStage = useKycDraftStore((s) => s.completeStage);
  const finishStage = useFinishKycStage();
  useKycResumePoint('address');

  const streetRef = useRef<TextInput>(null);
  const numberRef = useRef<TextInput>(null);
  const complementRef = useRef<TextInput>(null);
  const neighborhoodRef = useRef<TextInput>(null);

  // Número e complemento, estado e cidade: lado a lado, como no Figma, só
  // quando o rótulo do complemento cabe na meia coluna. Em tela estreita ou
  // com a fonte do sistema maior, um embaixo do outro.
  const column = useKycColumn();
  const half = (column.width - 12) / 2;
  const stacked = half < COMPLEMENT_LABEL_WIDTH * column.textScale;
  const pairStyle = stacked ? styles.stack : styles.row;
  const halfStyle = stacked ? undefined : styles.half;

  const foreign = country !== 'BR';
  const manual = foreign || draft.addressSource !== 'cep';
  // Na chegada o foco vai para o número (40e) ou para a rua (40j), se vazios.
  // Fora do Brasil o código postal é obrigatório e vem antes: começa por ele.
  const [firstField] = useState<'postalCode' | 'street' | 'number' | null>(() => {
    if (!manual) return draft.number ? null : 'number';
    if (foreign && draft.cep === '') return 'postalCode';
    return filled(draft.street) ? null : 'street';
  });
  const focusOnArrival = firstField !== null;
  useKeyboardOnArrival(focusOnArrival);
  const valid =
    filled(draft.number) &&
    (!manual ||
      ((foreign
        ? isValidPostalCode(country, draft.cep)
        : draft.cep.length === 0 || draft.cep.length === CEP_LENGTH) &&
        filled(draft.street) &&
        filled(draft.neighborhood) &&
        filled(draft.state) &&
        filled(draft.city)));

  const noticeText = !manual || foreign
    ? null
    : notice === 'not_found'
      ? t('address.notFound')
      : notice === 'unavailable'
        ? t('address.unavailable')
        : null;

  const details = [
    draft.neighborhood,
    draft.state ? t('address.cityState', { city: draft.city, state: draft.state }) : draft.city,
    formatCep(draft.cep),
  ]
    .filter(Boolean)
    .join(' · ');

  // Forma curta do estado no campo: "MG", "CDMX", "CABA".
  const stateLabel = draft.state
    ? (findPlaceState(country, draft.state)?.short ?? draft.state)
    : '';

  function changeCep(text: string) {
    const cep = foreign
      ? normalizePostalCode(country, text)
      : onlyDigits(text).slice(0, CEP_LENGTH);
    if (cep === draft.cep) return;
    // Estado e cidade ficam: estão à vista, e a pessoa os troca na lista.
    update({ cep, addressCep: cep });
  }

  // A lista de estados não tem campo em foco: o teclado fecha antes. A de
  // cidades abre com a busca em foco: o teclado aberto só troca de campo.
  function chooseState() {
    Keyboard.dismiss();
    router.push('/kyc/state');
  }

  function chooseCity() {
    if (draft.state) router.push('/kyc/city');
    else chooseState();
  }

  // O "próximo" do bairro segue para o que falta: estado, cidade ou concluir.
  function afterNeighborhood() {
    if (!draft.state) chooseState();
    else if (!draft.city) chooseCity();
    else submit();
  }

  function submit() {
    if (!valid) return;
    update({
      street: draft.street.trim(),
      number: draft.number.trim(),
      complement: draft.complement.trim(),
      neighborhood: draft.neighborhood.trim(),
    });
    completeStage('data');
    finishStage();
  }

  const numberAndComplement = (
    <View style={pairStyle}>
      <V2TextField
        ref={numberRef}
        style={halfStyle}
        label={t('address.number')}
        value={draft.number}
        onChangeText={(number) => update({ number })}
        placeholder={t('address.numberPlaceholder')}
        autoFocus={firstField === 'number'}
        // Aceita "S/N" e "120A".
        keyboardType="numbers-and-punctuation"
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={MAX_LENGTH.number}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => complementRef.current?.focus()}
      />
      <V2TextField
        ref={complementRef}
        style={halfStyle}
        label={t('address.complement')}
        optional
        value={draft.complement}
        onChangeText={(complement) => update({ complement })}
        placeholder={t('address.complementPlaceholder')}
        autoCapitalize="sentences"
        maxLength={MAX_LENGTH.complement}
        returnKeyType={manual ? 'next' : 'done'}
        submitBehavior={manual ? 'submit' : 'blurAndSubmit'}
        onSubmitEditing={() => (manual ? neighborhoodRef.current?.focus() : submit())}
      />
    </View>
  );

  return (
    <KycScreen
      progress={{ stage: 'data', step: 3 }}
      onBack={() => router.back()}
      title={manual ? t('address.manualTitle') : t('address.foundTitle')}
      subtitle={manual ? t('address.manualSubtitle') : t('address.foundSubtitle')}
      footer={
        <Button3D label={t('common:actions.continue')} onPress={submit} disabled={!valid} />
      }
    >
      {manual ? (
        <>
          {noticeText ? (
            <View style={styles.notice} accessibilityLiveRegion="polite">
              <Text style={styles.noticeText}>{noticeText}</Text>
            </View>
          ) : null}
          <V2TextField
            label={t('cep.label')}
            optional={!foreign}
            value={foreign ? draft.cep : formatCep(draft.cep)}
            onChangeText={changeCep}
            placeholder={t('cep.placeholder')}
            // O CPA argentino tem letras (C1043AAZ).
            keyboardType={country === 'AR' ? 'default' : 'number-pad'}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="postal-code"
            textContentType="postalCode"
            maxLength={foreign ? POSTAL_CODE_MAX_LENGTH[country] : 9}
            autoFocus={firstField === 'postalCode'}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => streetRef.current?.focus()}
          />
          <V2TextField
            ref={streetRef}
            label={t('address.street')}
            value={draft.street}
            onChangeText={(street) => update({ street })}
            placeholder={t('address.streetPlaceholder')}
            autoFocus={firstField === 'street'}
            autoCapitalize="words"
            autoComplete="address-line1"
            textContentType="streetAddressLine1"
            maxLength={MAX_LENGTH.street}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => numberRef.current?.focus()}
          />
          {numberAndComplement}
          <V2TextField
            ref={neighborhoodRef}
            label={t('address.neighborhood')}
            value={draft.neighborhood}
            onChangeText={(neighborhood) => update({ neighborhood })}
            placeholder={t('address.neighborhoodPlaceholder')}
            autoCapitalize="words"
            maxLength={MAX_LENGTH.neighborhood}
            returnKeyType={draft.state && draft.city ? 'done' : 'next'}
            // Indo para a lista de cidades, o teclado fica: a busca dela o usa.
            submitBehavior={draft.state && !draft.city ? 'submit' : 'blurAndSubmit'}
            onSubmitEditing={afterNeighborhood}
          />
          <View style={pairStyle}>
            <V2SelectField
              // Os nomes das províncias argentinas e dos departamentos colombianos
              // não têm sigla: meia coluna.
              style={
                stacked
                  ? undefined
                  : country === 'AR' || country === 'CO'
                    ? styles.half
                    : styles.state
              }
              label={t('address.state')}
              value={stateLabel}
              placeholder={t('address.statePlaceholder')}
              onPress={chooseState}
            />
            <V2SelectField
              style={halfStyle}
              label={t('address.city')}
              value={draft.city}
              placeholder={t('address.cityPlaceholder')}
              onPress={chooseCity}
            />
          </View>
        </>
      ) : (
        <>
          <View style={styles.found}>
            <V2Icon name="map-pin" size={20} color={accent.light} />
            <View style={styles.foundTexts}>
              <Text style={styles.foundStreet}>{draft.street}</Text>
              <Text style={styles.foundDetails}>{details}</Text>
            </View>
            <Pressable
              onPress={() => update({ addressSource: 'manual' })}
              accessibilityRole="button"
              hitSlop={LINK_HIT_SLOP}
            >
              <Text style={[styles.edit, { color: accent.light }]}>{t('address.edit')}</Text>
            </Pressable>
          </View>
          {numberAndComplement}
        </>
      )}
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  // Os pares um embaixo do outro, com o espaço entre os campos da tela.
  stack: {
    gap: 18,
  },
  half: {
    flex: 1,
  },
  // Figma 40j: a sigla cabe com folga.
  state: {
    width: 120,
  },
  notice: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: withAlpha(V2Colors.warning, 0.32),
    backgroundColor: withAlpha(V2Colors.warning, 0.12),
  },
  noticeText: {
    fontFamily: V2Font.medium,
    fontSize: 12.5,
    color: V2Colors.text,
  },
  found: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: V2Colors.surfaceBorderStrong,
    backgroundColor: V2Colors.surface,
  },
  foundTexts: {
    flex: 1,
    gap: 3,
  },
  foundStreet: {
    fontFamily: V2Font.bold,
    fontSize: 15,
    color: V2Colors.text,
  },
  foundDetails: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  edit: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
});
