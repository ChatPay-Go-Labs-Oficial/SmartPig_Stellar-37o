# BlindPay — Dezembro de 2026

Muda somente os fluxos BlindPay da nova experiência de KYC. O número impresso no documento não é o CPF por inferência; nacionalidade, país do documento e país da rota são dados distintos. Perfil financeiro e comprovante de endereço são solicitados quando a nacionalidade é brasileira. Mantemos os dados adicionais da Colômbia e não mudamos a etapa Etherfuse. A declaração Pix confirma propriedade e finalidade de entrada e saída para a carteira Privy atual, sem respostas pré-selecionadas. Uma declaração completa já registrada deve ser preservada.

Contrato backend: GET /ramp/receiver/wallet-compliance?country=BR&stellarAddress=... e POST /ramp/receiver/wallets com ownerType, payinPurpose, payoutPurpose. Os dois fluxos de Pix verificam compliance antes de abrir o modal; não alterar dados se a consulta falhar ou caso a propriedade tenha outra classificação. O erro BLINDPAY_WALLET_DECLARATION_REQUIRED também é tratado.

## Bloqueios para promoção
- Validar em conjunto com o backend da mesma mudança e com o provedor a unidade das faixas de receita anual (a tela usa USD provisoriamente), equivalência do tax ID por nacionalidade, casos não residentes e MX CURP/RFC.
- Homologar em sandbox/staging com dados sintéticos: cadastro BR, AR/CO/MX, resubmissão de rejeitado, cadastro aprovado existente (declaração completa e ausente), duas entradas de Pix para depósito e saque, retomada de rascunho e trustline.
- Testar em Android/iOS reais com SecureStore, upload, biometria, acessibilidade e autenticação em troca de conta. Não promover até concluir. Não há chamadas ao provedor ou alteração de ambientes nesta branch.

Referências: https://blindpay.com/docs/kb/brazil-wallet-travel-rule e https://api.blindpay.com/doc.
