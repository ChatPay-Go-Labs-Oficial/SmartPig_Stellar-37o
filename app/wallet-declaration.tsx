import { useEffect,useState } from 'react';
import { router } from 'expo-router';
import { ScrollView,StyleSheet,Text,View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button3D } from '@/components/v2';
import { WalletDeclarationFields,type DeclarationDraft } from '@/components/kyc/WalletDeclarationFields';
import { V2Colors,V2Font } from '@/constants/theme-v2';
import { useAuthStore } from '@/lib/stores/auth.store';
import { createBlockchainWallet,getWalletCompliance,type WalletCompliance } from '@/lib/api/blindpay';
import { walletDeclaration } from '@/lib/kyc/wallet-compliance';
import { signBlindPayXdr } from '@/lib/queries/blindpay-ramp.queries';
import { submitTrustlineXdr } from '@/lib/api/trustlines';
import { authenticateWithDeviceBiometrics } from '@/lib/security/biometrics';

export default function WalletDeclarationScreen(){
 const owner=useAuthStore(s=>s.contractId);
 const address=useAuthStore(s=>s.walletAddress);
 // Bound to current session. No persistence of another user's declaration.
 return <Declaration key={owner+'|'+address} owner={owner} address={address}/>;
}
function Declaration({owner,address}:{owner:string|null,address:string|null}){
 const insets=useSafeAreaInsets();
 const [status,setStatus]=useState<WalletCompliance|null>(null);
 const [draft,setDraft]=useState<DeclarationDraft>({walletOwnerAddress:'',payinPurpose:'',payoutPurpose:''});
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [attempt,setAttempt]=useState(0);
 const sameOwner=()=>useAuthStore.getState().contractId===owner&&useAuthStore.getState().walletAddress===address;
 useEffect(()=>{
   let active=true;
   setError('');setStatus(null);
   if(!address||!owner){setError('Sessão não disponível. Entre novamente.');return;}
   if(address&&owner)getWalletCompliance(address).then(result=>{if(active)setStatus(result);}).catch(()=>{if(active)setError('Não foi possível consultar a carteira. Tente novamente.');});
   return()=>{active=false};
 },[address,owner,attempt]);
 const declaration=walletDeclaration(address??'',draft.walletOwnerAddress,draft.payinPurpose,draft.payoutPurpose);
 const complete=status?.complete===true&&status.registered===true;
 const blocked=!!status?.ownerType&&status.ownerType!=='self_custody';
 async function save(){
   if(!owner||!address||!sameOwner()||!status||blocked||busy||!declaration||complete)return;
   setBusy(true);setError('');
   try {
     const result=await createBlockchainWallet({userId:owner,country:'BR',stellarAddress:address,...declaration});
     if(!sameOwner())return;
     if(result.trustlineXdr){
       const confirm=await authenticateWithDeviceBiometrics({
         promptMessage:'Autorizar carteira',promptSubtitle:'Autorize a sua carteira Stellar',promptDescription:'Confirme a autorização para receber pagamentos.'});
       if(!confirm.success||!sameOwner()){setError('Confirme a autorização para continuar.');return;}
       const signed=await signBlindPayXdr(result.trustlineXdr);
       if(!sameOwner())return;
       await submitTrustlineXdr(signed,address);
     }
     if(!sameOwner())return;
     const updated=await getWalletCompliance(address);
     if(!sameOwner())return;
     if(updated.complete!==true||updated.registered!==true){setError('A BlindPay ainda não confirmou a declaração. Tente novamente.');return;}
     setStatus(updated);
   }catch{if(sameOwner())setError('Não foi possível registrar a declaração. Tente novamente ou fale com o suporte.');}
   finally{setBusy(false);}
 }
 return <View style={[s.screen,{paddingTop:insets.top+12,paddingBottom:insets.bottom+12}]}>
  <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
   {complete?<Text style={s.title}>Declaração confirmada. Volte e tente novamente o Pix.</Text>:
    blocked?<Text style={s.title}>A carteira tem outra classificação de propriedade. Fale com o suporte antes de alterar a declaração.</Text>:
    status&&address?<WalletDeclarationFields address={address} confirmedAddress={draft.walletOwnerAddress} payinPurpose={draft.payinPurpose} payoutPurpose={draft.payoutPurpose} onChange={patch=>setDraft(d=>({...d,...patch}))}/>:<Text style={s.title}>Consultando declaração da carteira...</Text>}
   {!!error&&<Text style={s.error}>{error}</Text>}
  </ScrollView>
  <View style={s.footer}>
   {!status&&error?<Button3D label="Tentar novamente" onPress={()=>setAttempt(v=>v+1)}/>:null}
   {!!status&&!blocked&&!complete&&<Button3D label="Salvar declaração" disabled={!declaration||busy} loading={busy} onPress={save}/>}
   <Button3D label="Voltar" variant="glass" disabled={busy} onPress={()=>router.back()}/>
  </View>
 </View>
}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:V2Colors.background},body:{gap:14,padding:24},title:{fontSize:18,fontFamily:V2Font.bold,color:V2Colors.text},error:{color:V2Colors.error,fontFamily:V2Font.medium,fontSize:14},footer:{paddingHorizontal:24,gap:8}});
