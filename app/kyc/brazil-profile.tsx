import { router } from 'expo-router';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { useFinishKycStage } from '@/hooks/use-kyc-flow';
import { KycScreen } from '@/components/kyc/KycScreen';
import { ComplianceChoice } from '@/components/kyc/ComplianceChoice';
import { Button3D,V2TextField } from '@/components/v2';
import { useKycDraftStore } from '@/lib/stores/kyc-draft.store';
import { SOURCE_OF_FUNDS,SOURCE_OF_WEALTH,ANNUAL_REVENUE,ACCOUNT_PURPOSE,MONTHLY_VOLUME,hasBrazilProfile } from '@/lib/kyc/blindpay-profile';
export default function BrazilProfileScreen(){
 const {country,i18n}=useKycTranslation();
 const es=i18n.language.startsWith('es');
 const draft=useKycDraftStore(s=>s.draft);
 const update=useKycDraftStore(s=>s.update);
 const finish=useFinishKycStage();
 function next(){
  if(!hasBrazilProfile(draft))return;
  useKycDraftStore.getState().completeStage('proofs');
  finish();
 }
 return <KycScreen title={es?'Perfil financiero':'Perfil financeiro'}
  progress={{stage:'proofs',step:3}} onBack={()=>router.back()} subtitle={es?'La información se enviará a BlindPay.':'As informações serão enviadas à BlindPay.'}
  footer={<Button3D label={es?'Continuar':'Continuar'} onPress={next} disabled={!hasBrazilProfile(draft)}/>}>
  {country!=='CO'&&<ComplianceChoice label={es?'Origen de fondos':'Origem dos recursos'} options={SOURCE_OF_FUNDS} value={draft.brazilFundsSource} onChange={brazilFundsSource=>update({brazilFundsSource})}/>}
  <ComplianceChoice label={es?'Origen del patrimonio':'Origem do patrimônio'} options={SOURCE_OF_WEALTH} value={draft.sourceOfWealth} onChange={sourceOfWealth=>update({sourceOfWealth})}/>
  <V2TextField label={es?'Ocupación / profesión':'Ocupação / profissão'} value={draft.occupation} onChangeText={occupation=>update({occupation})} maxLength={100}/>
  <ComplianceChoice label={es?'Ingresos anuales estimados (USD)':'Renda anual estimada (USD)'} options={ANNUAL_REVENUE} value={draft.estimatedAnnualRevenue} onChange={estimatedAnnualRevenue=>update({estimatedAnnualRevenue})}/>
  <ComplianceChoice label={es?'Finalidad de la cuenta':'Finalidade da conta'} options={ACCOUNT_PURPOSE} value={draft.accountPurpose} onChange={accountPurpose=>update({accountPurpose,accountPurposeOther:''})}/>
  {draft.accountPurpose==='other'&&<V2TextField label={es?'Explique la finalidad':'Explique a finalidade'} value={draft.accountPurposeOther} onChangeText={accountPurposeOther=>update({accountPurposeOther})} maxLength={200}/>}
  <ComplianceChoice label={es?'Volumen mensual previsto':'Volume mensal previsto'} options={MONTHLY_VOLUME} value={draft.expectedMonthlyVolume} onChange={expectedMonthlyVolume=>update({expectedMonthlyVolume})}/>
 </KycScreen>;
}
