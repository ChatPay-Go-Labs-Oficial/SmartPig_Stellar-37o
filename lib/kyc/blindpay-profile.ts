// Accepted API values checked against https://api.blindpay.com/doc, 2026-12-23.
export const SOURCE_OF_FUNDS = [
  ['salary','Salário'], ['business_income','Renda de negócio'], ['investment_proceeds','Rendimentos de investimentos'],
  ['sale_of_assets_real_estate','Venda de bens ou imóveis'], ['savings','Poupança'], ['pension_retirement','Aposentadoria'],
  ['government_benefits','Benefícios do governo'], ['inheritance','Herança'], ['gifts','Doações'],
  ['investment_loans','Empréstimos para investimento'], ['someone_else_funds','Recursos de terceiros'],
  ['esops','Opções de ações'], ['gambling_proceeds','Ganhos com jogos'],
] as const;
export const SOURCE_OF_WEALTH = [
  ['salary_or_wages','Salários'], ['business_dividends_or_profits','Lucros ou dividendos'], ['investments','Investimentos'],
  ['asset_sales','Venda de bens'], ['savings','Poupança'], ['inheritance','Herança'], ['affiliate_or_royalty_income','Royalties ou afiliados'],
  ['income_tax_return','Declaração de imposto de renda'], ['pro_labore','Pró-labore'], ['decore','DECORE'],
  ['employment_or_service_contract','Contrato de trabalho ou serviço'], ['deed','Escritura'], ['gambling','Jogos'],
] as const;
export const ANNUAL_REVENUE = [
  ['0_99999','Até 99.999'], ['100000_999999','100.000 a 999.999'], ['1000000_9999999','1.000.000 a 9.999.999'],
  ['10000000_49999999','10.000.000 a 49.999.999'], ['50000000_249999999','50.000.000 a 249.999.999'], ['250000000_plus','250.000.000 ou mais'],
] as const;
export const MONTHLY_VOLUME = [
  ['under_1k','Menos de US$ 1.000'], ['1k_5k','US$ 1.000 a 4.999,99'], ['5k_10k','US$ 5.000 a 9.999,99'],
  ['10k_50k','US$ 10.000 a 49.999,99'], ['50k_100k','US$ 50.000 a 99.999,99'], ['over_100k','US$ 100.000 ou mais'],
] as const;
export const ACCOUNT_PURPOSE = [
  ['investment_purposes','Investimentos'], ['personal_or_living_expenses','Despesas pessoais'],
  ['protect_wealth','Preservar patrimônio'], ['purchase_goods_and_services','Comprar bens e serviços'],
  ['payments_to_friends_or_family_abroad','Enviar recursos a amigos ou família no exterior'],
  ['receive_payments_for_goods_and_services','Receber por bens ou serviços'], ['charitable_donations','Doações'],
  ['ecommerce_retail_payments','Pagamentos de varejo'], ['business_expenses','Despesas empresariais'],
  ['tax_optimization','Organização tributária'], ['payroll','Folha de pagamento'], ['treasury_management','Tesouraria'],
  ['third_party_money_transmission','Transferências de terceiros'], ['other','Outra finalidade'],
] as const;
export const PROOF_OF_ADDRESS = [
  ['UTILITY_BILL','Conta de consumo'], ['BANK_STATEMENT','Extrato bancário'], ['RENTAL_AGREEMENT','Contrato de aluguel'],
  ['TAX_DOCUMENT','Documento fiscal'], ['GOVERNMENT_CORRESPONDENCE','Correspondência oficial'],
] as const;

import type { KycDraft } from '@/lib/stores/kyc-draft.store';
import { BLINDPAY_COUNTRIES } from './blindpay-countries';

export function isNationality(value: unknown): value is string {
  return BLINDPAY_COUNTRIES.some(c=> c.value===value);
}
export function isOption(options: readonly (readonly [string,string])[], value: unknown): value is string {
  return options.some(([key])=>key===value);
}
export const requiresBrazilProfile = (draft: KycDraft) => draft.nationality === 'BR';
export const hasIdentityDeclaration = (draft: KycDraft) =>
  isNationality(draft.nationality) && isNationality(draft.idDocCountry) &&
  typeof draft.idDocNumber==='string' && draft.idDocNumber.trim().length>0 && draft.idDocNumber.trim().length<=64;
export function hasBrazilProfile(draft: KycDraft): boolean {
  if (!requiresBrazilProfile(draft)) return true;
  return isOption(SOURCE_OF_FUNDS,draft.country==='CO'?draft.fundsSource:draft.brazilFundsSource) &&
    isOption(SOURCE_OF_WEALTH,draft.sourceOfWealth) &&
    typeof draft.occupation==='string' && draft.occupation.trim().length>0 &&
    isOption(ANNUAL_REVENUE,draft.estimatedAnnualRevenue) &&
    isOption(ACCOUNT_PURPOSE,draft.accountPurpose) &&
    (draft.accountPurpose!=='other'||typeof draft.accountPurposeOther==='string'&&draft.accountPurposeOther.trim().length>0) &&
    isOption(MONTHLY_VOLUME,draft.expectedMonthlyVolume) &&
    isOption(PROOF_OF_ADDRESS,draft.addressProofType) && !!draft.addressProofUrl;
}
