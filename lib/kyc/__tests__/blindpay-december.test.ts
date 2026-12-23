import { describe,expect,it,jest,beforeEach } from '@jest/globals';
jest.mock('@/lib/api/blindpay',()=>({
  createBankAccount:jest.fn(),createBlockchainWallet:jest.fn(),createReceiver:jest.fn(),
  getReceiver:jest.fn(),resubmitReceiver:jest.fn(),getWalletCompliance:jest.fn(),
}));
jest.mock('@/lib/api/trustlines',()=>({submitTrustlineXdr:jest.fn()}));
jest.mock('@/lib/queries/blindpay-ramp.queries',()=>({signBlindPayXdr:jest.fn()}));
jest.mock('@/lib/kyc/cep',()=>({findCepByAddress:jest.fn()}));
jest.mock('@/lib/stores/kyc-notice.store',()=>({
  kycNoticeKey:()=>'',useKycNoticeStore:{getState:()=>({markSent:jest.fn()})},
}));
import { receiverRequest,submitKycDraft } from '../submit';
import { hasIdentityDeclaration,hasBrazilProfile } from '../blindpay-profile';
import { walletDeclaration } from '../wallet-compliance';
import { EMPTY_KYC_DRAFT,useKycDraftStore,type KycDraft } from '@/lib/stores/kyc-draft.store';
import {getReceiver,createReceiver,getWalletCompliance,createBlockchainWallet,resubmitReceiver} from '@/lib/api/blindpay';

const profile={
 nationality:'BR',idDocCountry:'BR',idDocNumber:'DOC987',
 brazilFundsSource:'salary',sourceOfWealth:'salary_or_wages',occupation:'Engenheiro',
 estimatedAnnualRevenue:'0_99999',accountPurpose:'investment_purposes',
 expectedMonthlyVolume:'under_1k',addressProofType:'UTILITY_BILL' as const,addressProofUrl:'https://files.example/proof',
};
const brasil:KycDraft={...EMPTY_KYC_DRAFT,...profile,country:'BR',firstName:'Teste',lastName:'Pessoa',taxId:'52998224725',email:'test@example.invalid',birthDate:'01011990',cep:'20040001',street:'Rua',number:'1',city:'Rio',state:'RJ',docType:'ID_CARD',docFrontUrl:'https://files.example/front',docBackUrl:'https://files.example/back',selfieUrl:'https://files.example/selfie',pixKeyType:'cpf'};
describe('December BlindPay enrollment and declarations',()=>{
 beforeEach(()=>{jest.resetAllMocks();});
 it('old draft does not derive doc ID or nationality from rail or CPF',()=>{
   expect(hasIdentityDeclaration({...EMPTY_KYC_DRAFT,country:'BR',taxId:'52998224725'})).toBe(false);
 });
 it('BR individual includes new profile and separates tax ID and printed ID',()=>{
   expect(hasBrazilProfile(brasil)).toBe(true);
   const request=receiverRequest(brasil,'owner',null,'20040001');
   expect(request).toMatchObject({country:'BR',nationality:'BR',idDocNumber:'DOC987',idDocCountry:'BR',taxId:'52998224725',sourceOfFundsDocType:'salary',sourceOfWealth:'salary_or_wages',accountPurpose:'investment_purposes',proofOfAddressDocFile:profile.addressProofUrl});
   expect(request.purposeOfTransactions).toBeUndefined();
 });
 it('BR nationality triggers fields across rail while preserving CO enhanced',()=>{
   const draft:KycDraft={...brasil,country:'CO',nationalTaxId:'52998224725',fundsSource:'salary',fundsProofUrl:'https://files.example/funds',purpose:'protect_wealth'};
   const request=receiverRequest(draft,'owner',null,'110111');
   expect(request).toMatchObject({country:'CO',nationality:'BR',idDocCountry:'BR',kycType:'enhanced',taxId:'52998224725',accountPurpose:'investment_purposes',purposeOfTransactions:'protect_wealth',sourceOfFundsDocFile:draft.fundsProofUrl});
 });
 it('MX/AR/CO nationals do not inherit Brazilian financial answers (CO enhanced stays)',()=>{
   for(const country of ['MX','AR','CO'] as const){
     const draft:KycDraft={...brasil,country,nationality:country,idDocCountry:country,docType:'PASSPORT',fundsSource:'salary',fundsProofUrl:'https://files.example/funds',purpose:'protect_wealth'};
     const request=receiverRequest(draft,'owner',null,'1234');
     expect(request.nationality).toBe(country);
     expect(request.idDocNumber).toBe('DOC987');
     expect(request.accountPurpose).toBeUndefined();
     expect(request.occupation).toBeUndefined();
     expect(request.kycType).toBe(country==='CO'?'enhanced':'standard');
   }
 });
 it('rejects missing conditional BR answers even if proof exists',()=>{
   expect(hasBrazilProfile({...brasil,occupation:''})).toBe(false);
   expect(hasBrazilProfile({...brasil,accountPurpose:'other',accountPurposeOther:''})).toBe(false);
 });
 it('wallet declaration requires explicit ownership, both exact enum purposes and same wallet',()=>{
   const valid='transfer_between_own_accounts';
   expect(walletDeclaration('G1','',valid,valid)).toBeNull();
   expect(walletDeclaration('G1','G2',valid,valid)).toBeNull();
   expect(walletDeclaration('G1','G1',valid,'invalid')).toBeNull();
   expect(walletDeclaration('G1','G1',valid,'investment_in_virtual_assets')).toEqual({ownerType:'self_custody',payinPurpose:valid,payoutPurpose:'investment_in_virtual_assets'});
 });
 it('submission rejects missing declaration before creating even a new customer',async()=>{
   const missing={...brasil};
   useKycDraftStore.setState({owner:'owner',draft:missing});
   (getReceiver as jest.Mock).mockRejectedValueOnce({isAxiosError:true,response:{status:404}} as never);
   await expect(submitKycDraft({userId:'owner',walletAddress:'G1',loginEmail:null,confirm:async()=>true})).rejects.toMatchObject({failure:'declaration'});
   expect(createReceiver).not.toHaveBeenCalled();
 });
 it('approved existing receiver gets no KYC resubmit; incomplete declaration is refused without confirmation',async()=>{
   useKycDraftStore.setState({owner:'owner',draft:brasil});
   (getReceiver as jest.Mock).mockResolvedValueOnce({kycStatus:'APPROVED',bankAccounts:[{pixKey:brasil.taxId}],blockchainWallets:[{address:'G1'}]} as never);
   (getWalletCompliance as jest.Mock).mockResolvedValueOnce({complete:false,registered:true} as never);
   await expect(submitKycDraft({userId:'owner',walletAddress:'G1',loginEmail:null,confirm:async()=>true})).rejects.toMatchObject({failure:'declaration'});
   expect(createReceiver).not.toHaveBeenCalled();
   expect(resubmitReceiver).not.toHaveBeenCalled();
   expect(createBlockchainWallet).not.toHaveBeenCalled();
 });
});
