import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button3D, V2TextField } from '@/components/v2';
import { KycScreen } from '@/components/kyc/KycScreen';
import { LINK_HIT_SLOP } from '@/components/kyc/KycScreenParts';
import { V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { useKeyboardOnArrival, useKycResumePoint } from '@/hooks/use-kyc-flow';
import { lookupCep } from '@/lib/kyc/cep';
import { CEP_LENGTH, formatCep, onlyDigits } from '@/lib/kyc/validation';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

const EMPTY_ADDRESS = { street: '', neighborhood: '', city: '', state: '' };

/**
 * Seus dados, passo 3: o CEP (40d). A busca (40i) leva ao endereço confirmado
 * (40e) ou, sem resultado, ao endereço preenchido à mão (40j). Quem não sabe o
 * CEP segue para o endereço à mão sem ele, sem sair do app (40p).
 */
export default function KycCepScreen() {
  const { t } = useTranslation(['kyc', 'common']);
  const accent = useAccent();
  const draft = useKycDraftStore((s) => s.draft);
  const update = useKycDraftStore((s) => s.update);
  useKycResumePoint('cep');

  const [searching, setSearching] = useState(false);
  const searchRef = useRef<AbortController | null>(null);
  // Saindo da tela no meio da busca, a resposta é descartada.
  useEffect(() => () => searchRef.current?.abort(), []);

  const complete = draft.cep.length === CEP_LENGTH;
  const [focusOnArrival] = useState(() => draft.cep.length < CEP_LENGTH);
  useKeyboardOnArrival(focusOnArrival);

  async function search() {
    if (!complete || searching) return;
    const cep = draft.cep;

    // O endereço deste CEP já veio da busca: segue sem buscar de novo.
    if (draft.addressCep === cep && draft.addressSource === 'cep') {
      router.push('/kyc/address');
      return;
    }

    const controller = new AbortController();
    searchRef.current = controller;
    setSearching(true);
    const result = await lookupCep(cep, controller.signal);
    if (controller.signal.aborted) return;
    searchRef.current = null;
    setSearching(false);

    if (result.status === 'found' && result.address.street) {
      update({ ...result.address, addressCep: cep, addressSource: 'cep' });
      router.push('/kyc/address');
      return;
    }

    // Daqui em diante o endereço é digitado (40j). O que a pessoa já digitou
    // fica quando é deste mesmo CEP ou foi digitado sem CEP (40p); o de outro
    // CEP sai. CEP geral de cidade (sem rua) já traz cidade e UF.
    const sameCep = draft.addressCep === cep;
    const typedWithoutCep =
      draft.addressCep === '' &&
      [draft.street, draft.neighborhood, draft.city, draft.state].some((v) => v.trim() !== '');
    if (draft.addressSource !== 'manual' || !(sameCep || typedWithoutCep)) {
      const known = result.status === 'found' ? result.address : EMPTY_ADDRESS;
      update({ ...known, addressCep: cep, addressSource: 'manual' });
    } else if (!sameCep) {
      update({ addressCep: cep });
    }
    if (result.status === 'found') {
      router.push('/kyc/address');
    } else {
      router.push({ pathname: '/kyc/address', params: { notice: result.status } });
    }
  }

  // "Não sei meu CEP": o endereço é digitado e o CEP fica vazio (opcional no
  // endereço à mão). O endereço que veio de uma busca é do CEP que sai e sai
  // junto; o digitado à mão fica.
  function skipCep() {
    if (searching) return;
    update({
      ...(draft.addressSource === 'cep' ? EMPTY_ADDRESS : {}),
      cep: '',
      addressCep: '',
      addressSource: 'manual',
    });
    router.push('/kyc/address');
  }

  return (
    <KycScreen
      progress={{ stage: 'data', step: 3 }}
      onBack={() => router.back()}
      title={t('cep.title')}
      subtitle={t('cep.subtitle')}
      footer={
        <Button3D
          label={t('cep.action')}
          onPress={() => void search()}
          loading={searching}
          loadingLabel={t('cep.action')}
          disabled={!complete}
        />
      }
    >
      <V2TextField
        label={t('cep.label')}
        value={formatCep(draft.cep)}
        // Durante a busca o CEP não muda. O campo segue editável para o
        // teclado continuar aberto até o endereço (desativar o campo fecha o
        // teclado no Android).
        onChangeText={(text) => {
          if (!searching) update({ cep: onlyDigits(text).slice(0, CEP_LENGTH) });
        }}
        placeholder={t('cep.placeholder')}
        autoFocus={focusOnArrival}
        keyboardType="number-pad"
        autoComplete="postal-code"
        textContentType="postalCode"
        maxLength={9}
        returnKeyType="search"
        submitBehavior="submit"
        onSubmitEditing={() => void search()}
      />
      <Pressable
        onPress={skipCep}
        style={styles.link}
        accessibilityRole="button"
        hitSlop={LINK_HIT_SLOP}
      >
        <Text style={[styles.linkText, { color: accent.light }]}>{t('cep.unknown')}</Text>
      </Pressable>
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-start',
  },
  linkText: {
    fontFamily: V2Font.bold,
    fontSize: 13,
  },
});
