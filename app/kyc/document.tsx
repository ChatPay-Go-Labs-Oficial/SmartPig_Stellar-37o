import { ComplianceChoice } from '@/components/kyc/ComplianceChoice';
import { BLINDPAY_COUNTRIES } from '@/lib/kyc/blindpay-countries';
import { isNationality } from '@/lib/kyc/blindpay-profile';
import { V2TextField } from '@/components/v2';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Icon } from '@/components/v2';
import { DocumentThumb } from '@/components/kyc/DocumentArt';
import { KycScreen } from '@/components/kyc/KycScreen';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { useAccent } from '@/hooks/use-accent';
import { isKycDocType, kycDocTypesFor, type KycDocType } from '@/lib/kyc/documents';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';

/** Escolha do documento (41a). O RG vem marcado, como no Figma. */
export default function KycDocumentScreen() {
  const { t, country, i18n } = useKycTranslation();
  const es=i18n.language.startsWith('es');
  const { t: tc } = useTranslation();
  const accent = useAccent();
  const stored = useKycDraftStore((s) => s.draft.docType);
  const [selected, setSelected] = useState<KycDocType>(isKycDocType(stored) ? stored : 'ID_CARD');

  const storedCountry = useKycDraftStore(s=>s.draft.idDocCountry);
  const storedNumber = useKycDraftStore(s=>s.draft.idDocNumber);
  const [idDocCountry,setIdDocCountry] = useState(storedCountry);
  const [idDocNumber,setIdDocNumber] = useState(storedNumber);
  const valid = isNationality(idDocCountry) && !!idDocNumber.trim() && idDocNumber.trim().length<=64;
  const next = () => {
    if (!valid) return;
    const { draft, update } = useKycDraftStore.getState();
    // Outro documento: o que foi enviado do anterior não vale mais.
    if (draft.docType !== selected || draft.idDocCountry !== idDocCountry) {
      update({ docType: selected, docSource: '', docFrontUrl: '', docBackUrl: '' });
    }
    update({idDocCountry,idDocNumber:idDocNumber.trim()});
    router.push('/kyc/photo-tips');
  };

  return (
    <KycScreen
      progress={{ stage: 'documents', step: 1 }}
      onBack={() => router.back()}
      title={t('document.title')}
      subtitle={t('document.subtitle')}
      footer={<Button3D label={tc('actions.continue')} onPress={next} disabled={!valid} />}
    >
      <View style={styles.options} accessibilityRole="radiogroup">
        {kycDocTypesFor(country).map((type) => {
          const active = type === selected;
          const title = t(`document.types.${type}.title` as const);
          const description = t(`document.types.${type}.description` as const);
          return (
            <Pressable
              key={type}
              onPress={() => {if(type!==selected)setIdDocNumber('');setSelected(type);}}
              style={({ pressed }) => [
                styles.option,
                active
                  ? { backgroundColor: accent.alpha(0.06), borderColor: accent.alpha(0.48) }
                  : styles.optionIdle,
                pressed && styles.pressed,
              ]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`${title}. ${description}`}
            >
              <View style={styles.thumb}>
                <DocumentThumb type={type} size="option" />
              </View>
              <View style={styles.texts}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.description}>{description}</Text>
              </View>
              <View
                style={[
                  styles.radio,
                  active ? { backgroundColor: accent.base, borderColor: accent.base } : styles.radioIdle,
                ]}
              >
                {active ? <V2Icon name="check" size={13} color={V2Colors.onPrimary} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      <ComplianceChoice label={es?'País emisor del documento':'País emissor do documento'}
        options={BLINDPAY_COUNTRIES.map(c=>[c.value,c.label+' ('+c.value+')'] as const)} value={idDocCountry}
        onChange={v=>{if(v!==idDocCountry)setIdDocNumber('');setIdDocCountry(v);}} searchable/>
      <V2TextField label={es?'Número impreso en el documento (no el CPF por defecto)':'Número impresso no documento (não o CPF por padrão)'}
        value={idDocNumber} onChangeText={setIdDocNumber} autoCapitalize="characters" autoComplete="off" maxLength={64}/>
    </KycScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 14,
    paddingRight: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  optionIdle: {
    backgroundColor: V2Colors.surface,
    borderColor: V2Colors.surfaceBorderStrong,
  },
  pressed: {
    opacity: 0.8,
  },
  thumb: {
    height: 56,
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: V2Font.bold,
    fontSize: 15.5,
    color: V2Colors.text,
  },
  description: {
    fontFamily: V2Font.medium,
    fontSize: 13,
    color: V2Colors.textSecondary,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIdle: {
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
