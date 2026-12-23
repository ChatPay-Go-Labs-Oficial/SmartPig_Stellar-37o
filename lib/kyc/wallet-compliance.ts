// BlockchainWallet enum: https://blindpay.com/docs/kb/brazil-psav-rules#purposes
export const WALLET_PURPOSES = [
 ['purchase_or_sale_of_goods','Compra ou venda de bens'],
 ['import_of_goods','Importação de bens'], ['export_of_goods','Exportação de bens'],
 ['business_services','Serviços empresariais'], ['computer_and_information_services','Serviços de informática e informação'],
 ['software_licensing','Licenciamento de software'], ['financial_services','Serviços financeiros'],
 ['business_consulting','Consultoria empresarial'], ['advertising_and_marketing','Publicidade e marketing'],
 ['commercial_commissions','Comissões comerciais'], ['other_technical_or_professional_services','Outros serviços técnicos/profissionais'],
 ['other_services','Outros serviços'], ['international_travel','Viagens internacionais'],
 ['transfer_between_own_accounts','Transferência entre contas próprias'], ['salary_or_payroll','Salário ou folha de pagamento'],
 ['family_maintenance','Manutenção familiar'], ['donation_or_transfer_without_consideration','Doação ou transferência sem contraprestação'],
 ['reimbursement_within_same_economic_group','Reembolso dentro do mesmo grupo econômico'],
 ['other_current_transfers','Outras transferências correntes'], ['investment_in_virtual_assets','Investimento em ativos virtuais'],
 ['gaming_and_betting','Jogos e apostas'], ['other','Outra finalidade'],
] as const;
export function isWalletPurpose(value: unknown): value is string {
 return WALLET_PURPOSES.some(([key])=>key===value);
}
export function walletDeclaration(address: string, confirmedAddress: string, payinPurpose: string, payoutPurpose: string) {
 if(!address||address!==confirmedAddress||!isWalletPurpose(payinPurpose)||!isWalletPurpose(payoutPurpose)) return null;
 return {ownerType:'self_custody' as const,payinPurpose,payoutPurpose};
}
