import {test} from 'node:test';
import assert from 'node:assert/strict';
import { missingIdentity, missingBrazilProfile, kycProfilePayload } from '../lib/kyc/blindpay-profile.ts';
const brazil = {
  nationality:'BR', idDocNumber:'DOC-001', sourceOfFundsDocType:'salary', sourceOfWealth:'salary_or_wages',
  occupation:'Employee', estimatedAnnualRevenue:'0_99999',accountPurpose:'investment_purposes',
  expectedMonthlyVolume:'under_1k',proofOfAddressDocType:'UTILITY_BILL',proofOfAddressDocFile:'https://example.com/proof.pdf',
};
test('old draft cannot skip identity collection',()=>assert.equal(missingIdentity({taxId:'fake-cpf',idDocCountry:'BR'}),true));
test('BR requires profile and proof; foreign nationality does not inherit it',()=>{
  assert.equal(missingBrazilProfile({nationality:'BR'}),true);
  assert.equal(missingBrazilProfile({...brazil,proofOfAddressDocFile:undefined}),true);
  assert.equal(missingBrazilProfile(brazil),false);
  assert.equal(missingBrazilProfile({nationality:'US',idDocNumber:'DOC'}),false);
});
test('payload for a Brazilian individual keeps all answers; document distinct from CPF',()=>{
  const payload=kycProfilePayload({...brazil,taxId:'123',idDocNumber:' DOC-001 '});
  assert.equal(payload.idDocNumber,'DOC-001');
  assert.equal(payload.proofOfAddressDocFile,brazil.proofOfAddressDocFile);
  assert.equal(payload.taxId,undefined);
  assert.equal(payload.sourceOfFundsDocType,'salary');
});
test('foreign nationality does not send stale Brazilian personal details',()=>{
  assert.deepEqual(kycProfilePayload({...brazil,nationality:'US'}),{nationality:'US',idDocNumber:'DOC-001'});
});
test('other purpose requires real explanation',()=>{
  assert.equal(missingBrazilProfile({...brazil,accountPurpose:'other'}),true);
  assert.equal(missingBrazilProfile({...brazil,accountPurpose:'other',accountPurposeOther:'My explanation'}),false);
});
