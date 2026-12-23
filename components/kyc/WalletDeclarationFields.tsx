import { Text,View,StyleSheet } from 'react-native';
import { V2Colors,V2Font } from '@/constants/theme-v2';
import { ComplianceChoice } from './ComplianceChoice';
import { KycRadioList } from './KycRadioList';
import { WALLET_PURPOSES } from '@/lib/kyc/wallet-compliance';
export interface DeclarationDraft {walletOwnerAddress:string;payinPurpose:string;payoutPurpose:string}
export function WalletDeclarationFields({address,confirmedAddress,payinPurpose,payoutPurpose,onChange}:{
 address:string;confirmedAddress:string;payinPurpose:string;payoutPurpose:string;onChange:(patch:Partial<DeclarationDraft>)=>void;
}){
 return <View style={{gap:12}}>
 <Text style={styles.title}>Declaração da sua carteira para Pix</Text>
 <Text style={styles.text}>A BlindPay exige informação verdadeira sobre quem controla a carteira e as finalidades das entradas e saídas em Pix. Se você não controla esta carteira, não confirme e fale com o suporte.</Text>
 <Text style={styles.text}>{address}</Text>
 <KycRadioList label="Controle da carteira" options={[{key:'yes',label:'A carteira é minha e eu controlo as chaves (autocustódia)'},{key:'no',label:'Não posso confirmar; preciso de suporte'}]} selected={confirmedAddress===address?'yes':''}
 onSelect={key=>onChange({walletOwnerAddress:key==='yes'?address:''})}/>
 <ComplianceChoice label="Finalidade das entradas" options={WALLET_PURPOSES} value={payinPurpose} onChange={payinPurpose=>onChange({payinPurpose})}/>
 <ComplianceChoice label="Finalidade das saídas" options={WALLET_PURPOSES} value={payoutPurpose} onChange={payoutPurpose=>onChange({payoutPurpose})}/>
 </View>;
}
const styles=StyleSheet.create({title:{fontFamily:V2Font.bold,fontSize:18,color:V2Colors.text},text:{fontFamily:V2Font.medium,color:V2Colors.textSecondary,fontSize:13}});
