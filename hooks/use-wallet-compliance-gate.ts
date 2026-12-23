import { useRef } from 'react';
import { router } from 'expo-router';
import { Alert } from 'react-native';
import { useAuthStore } from '@/lib/stores/auth.store';
import { getWalletCompliance } from '@/lib/api/blindpay';
import type { KycCountry } from '@/lib/kyc/country';

/** Read-only check for the exact active wallet at each BR ramp entry. No guessed declarations. */
export function useWalletComplianceGate(){
 const running=useRef(false);
 return async (country:KycCountry,onReady:()=>void)=>{
   if(country!=='BR'){onReady();return;}
   const {contractId,walletAddress}=useAuthStore.getState();
   if(!contractId||!walletAddress||running.current)return;
   running.current=true;
   try {
     const status=await getWalletCompliance(walletAddress);
     const now=useAuthStore.getState();
     if(now.contractId!==contractId||now.walletAddress!==walletAddress)return;
     if(status.complete===true&&status.registered===true)onReady();
     else router.push('/wallet-declaration');
   } catch {
     Alert.alert('Verificação da carteira','Não foi possível verificar a declaração da carteira. Tente novamente antes de usar Pix.');
   } finally {running.current=false;}
 }
}
