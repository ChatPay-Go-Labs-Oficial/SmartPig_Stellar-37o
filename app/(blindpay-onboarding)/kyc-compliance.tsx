import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Accent, Font, FontSize, Gradients, Radius, Spacing } from '@/constants/theme';
import { OnboardingStepHeader, OnboardingProgress, PressableScale } from '@/components/ui';
import { KycSelect } from '@/components/ui/KycSelect';
import { useBlindPayStore } from '@/lib/stores/blindpay.store';
import { useUploadKycFile } from '@/lib/queries/blindpay.queries';
import { pickIdDocument, type PickedIdDocument } from '@/lib/media/pick-photo';
import { safeReplace } from '@/lib/navigation/safe-replace';
import { SOURCE_OF_FUNDS, SOURCE_OF_WEALTH, ANNUAL_REVENUE, ACCOUNT_PURPOSE, MONTHLY_VOLUME, PROOF_OF_ADDRESS, missingBrazilProfile, kycProfilePayload, type BlindPayKycProfile } from '@/lib/kyc/blindpay-profile';

export default function KycComplianceScreen() {
  const insets = useSafeAreaInsets();
  const draft = useBlindPayStore(s=>s.kycDraft);
  const setDraft = useBlindPayStore(s=>s.setKycDraft);
  const setStep = useBlindPayStore(s=>s.setCurrentStep);
  const upload = useUploadKycFile();
  const [profile,setProfile] = useState<Partial<BlindPayKycProfile>>(draft);
  const [file,setFile] = useState<PickedIdDocument | null>(null);
  const [error,setError] = useState('');
  const [picking,setPicking] = useState(false);
  const change = <K extends keyof BlindPayKycProfile>(key:K,value:BlindPayKycProfile[K]) => setProfile(p=>({...p,[key]:value}));
  async function pick() {
    setPicking(true);
    try { const result=await pickIdDocument(); if (result && 'error' in result) setError(result.error); else if(result) {setFile(result);setError('');} }
    finally {setPicking(false);}
  }
  async function next() {
    if(draft.nationality!=='BR') {setStep('kyc-documents-intro');safeReplace('/(blindpay-onboarding)/kyc-documents-intro');return;}
    const validation = {...profile,nationality:'BR',proofOfAddressDocFile:file ? 'selected' : profile.proofOfAddressDocFile};
    if(missingBrazilProfile(validation)){setError('Preencha todos os campos e adicione o comprovante.');return;}
    setError('');
    try {
      let url=profile.proofOfAddressDocFile;
      if(file) {
        const result=await upload.mutateAsync({fileUri:file.uri,fileName:file.kind==='pdf'?file.fileName:'address-proof.jpg',mimeType:file.kind==='pdf'?'application/pdf':'image/jpeg'});
        url=result.url;
      }
      if(!url) {setError('Não foi possível enviar o comprovante.');return;}
      const {nationality,idDocNumber,...financial}=kycProfilePayload(profile);
      setDraft({...financial,proofOfAddressDocFile:url});
      setStep('kyc-documents-intro');
      safeReplace('/(blindpay-onboarding)/kyc-documents-intro');
    } catch {setError('Não foi possível enviar o comprovante. Confira o arquivo e tente novamente.');}
  }
  return <KeyboardAvoidingView style={{flex:1}} behavior="padding">
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <OnboardingStepHeader onBack={()=>{setStep('kyc-address');safeReplace('/(blindpay-onboarding)/kyc-address');}} />
      <OnboardingProgress step={4} total={10}/>
      <Text style={s.title}>Seu perfil financeiro</Text>
      <Text style={s.subtitle}>A BlindPay precisa dessas informações para verificar sua conta. Responda de acordo com a sua situação.</Text>
      <KycSelect label="Origem dos recursos" value={profile.sourceOfFundsDocType} options={SOURCE_OF_FUNDS} onChange={v=>change('sourceOfFundsDocType',v)} />
      <KycSelect label="Origem do patrimônio" value={profile.sourceOfWealth} options={SOURCE_OF_WEALTH} onChange={v=>change('sourceOfWealth',v)} />
      <Text style={s.label}>Profissão ou atividade</Text>
      <TextInput style={s.input} value={profile.occupation??''} onChangeText={v=>change('occupation',v)} maxLength={255} placeholder="Ex.: empregado, estudante, autônomo" placeholderTextColor={Colors.mutedForeground}/>
      <KycSelect label="Renda anual estimada (USD)" value={profile.estimatedAnnualRevenue} options={ANNUAL_REVENUE} onChange={v=>change('estimatedAnnualRevenue',v)} />
      <KycSelect label="Finalidade da conta" value={profile.accountPurpose} options={ACCOUNT_PURPOSE} onChange={v=>change('accountPurpose',v)} />
      {profile.accountPurpose==='other' && <TextInput style={s.input} value={profile.accountPurposeOther??''} onChangeText={v=>change('accountPurposeOther',v)} maxLength={512} placeholder="Descreva a finalidade" placeholderTextColor={Colors.mutedForeground}/>}
      <KycSelect label="Movimentação mensal esperada" value={profile.expectedMonthlyVolume} options={MONTHLY_VOLUME} onChange={v=>change('expectedMonthlyVolume',v)} />
      <KycSelect label="Tipo de comprovante de residência" value={profile.proofOfAddressDocType} options={PROOF_OF_ADDRESS} onChange={v=>{if(v!==profile.proofOfAddressDocType){setFile(null);setProfile(p=>({...p,proofOfAddressDocType:v,proofOfAddressDocFile:undefined}));}}} />
      <Text style={s.subtitle}>Envie um documento em seu nome com o endereço informado, em foto ou PDF (até 3 MB).</Text>
      <PressableScale style={s.input} onPress={pick} disabled={picking||upload.isPending}>
        <Text style={s.label}>{file ? (file.kind==='pdf'?file.fileName:'Foto selecionada') : profile.proofOfAddressDocFile?'Comprovante salvo (trocar)':'Adicionar comprovante'}</Text>
      </PressableScale>
      {!!error&&<Text style={s.error}>{error}</Text>}
    </ScrollView>
    <View style={[s.footer,{paddingBottom:Spacing[8]+insets.bottom}]}>
      <PressableScale onPress={next} disabled={picking||upload.isPending}>
        <LinearGradient colors={Gradients.primary} style={s.button}><Text style={s.buttonText}>{upload.isPending?'Enviando...':'Continuar'}</Text></LinearGradient>
      </PressableScale>
    </View>
  </KeyboardAvoidingView>;
}
const s=StyleSheet.create({
  container:{paddingHorizontal:Spacing[6],paddingTop:60,paddingBottom:Spacing[4],backgroundColor:Colors.background,gap:Spacing[3]},
  title:{fontSize:FontSize.heading,fontFamily:Font.black,color:Colors.foreground},
  subtitle:{fontSize:FontSize.bodySmall,fontFamily:Font.regular,color:Colors.mutedForeground},
  label:{fontSize:FontSize.bodySmall,fontFamily:Font.bold,color:Colors.mutedForeground},
  input:{backgroundColor:Colors.surface,borderWidth:1,borderColor:Colors.border,borderRadius:Radius.sm,padding:14,color:Colors.foreground},
  error:{color:Accent.destructive,fontSize:FontSize.bodySmall},
  footer:{backgroundColor:Colors.background,padding:Spacing[4]},
  button:{paddingVertical:14,borderRadius:Radius.sm,alignItems:'center'},
  buttonText:{fontSize:FontSize.body,fontFamily:Font.bold,color:'#fff'},
});
