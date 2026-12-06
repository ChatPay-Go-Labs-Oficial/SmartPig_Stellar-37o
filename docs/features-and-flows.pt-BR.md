# Funcionalidades e fluxos

> English version: [features-and-flows.md](features-and-flows.md)

## Evolucao recente

As implementacoes mais recentes incorporadas ate 26 de junho de 2026 incluem:

- login social com Google, e-mail OTP e passkey via Privy;
- bloqueio local por biometria ao abrir o app e ao retornar do segundo plano;
- progresso educacional por usuario (hoje no backend);
- transferencia direta de USDC com validacao de conta e trustline;
- historico com transferencias Stellar e estados de deposito/saque;
- trilha com player de licoes, feedback, XP e sons;
- migracao de audio para `expo-audio`;
- redesign de perfil, historico e modais financeiros;
- polling e invalidacao de cache para operacoes pendentes;
- normalizacao de saldos Stellar e exibicao de valores investidos.

Em outubro de 2026 entrou o **PigFi Experience**: nivel de usuario e XP vindos do backend, recompensa do dia, a Trilha V2 com licoes servidas pelo backend e a liberacao dos porquinhos pela trilha no modo Lite.

Em novembro de 2026 entraram as **notificacoes push**: a pre-tela de permissao, Preferencias > Notificacoes, e os canais do Android e os botoes das notificacoes do Figma.

Em dezembro de 2026 entrou o **cadastro Pix novo**, no visual V2, e sairam as telas antigas de preenchimento.

## Autenticacao e carteira

1. O usuario autentica com Google, codigo enviado por e-mail ou passkey.
2. O Privy restaura ou cria a carteira Stellar embarcada.
3. O app autentica o endereco publico no backend.
4. IDs publicos da sessao e da conta sao persistidos localmente.
5. Em sessoes ja autenticadas, o app exige biometria local ao abrir e ao retornar do segundo plano quando o aparelho possui biometria cadastrada.
6. Quando necessario, o app solicita e assina a ativacao da smart account.

As telas antigas de criacao/conexao de carteira continuam no grupo de autenticacao para compatibilidade, mas o fluxo principal atual e orientado pelo Privy.

## Vaults, deposito e saque

- A aba **Investir** lista vaults retornados pelo backend.
- O detalhe consulta informacoes, APY e saldo da carteira.
- Depositos e saques criam intencoes idempotentes no backend.
- Saques exigem biometria local antes de criar a intencao quando o aparelho possui biometria cadastrada.
- XDRs retornados sao assinados no cliente sem compartilhar chave privada.
- Operacoes intermediarias recebem polling enquanto aguardam confirmacao.
- Saldos subjacentes sao convertidos de unidades atomicas Stellar; shares de saque permanecem brutas.

## Nome de usuario e envio por @

**Nome de usuario.** No Perfil, a linha "Nome de usuario" (grupo Conta) abre a criacao do @ (`components/profile/UsernameSheet.tsx`). O @ tem de 3 a 20 caracteres, comeca com letra e so usa minusculas, numeros, ponto e sublinhado; formato invalido nunca vai ao backend. A disponibilidade e consultada com espera de digitacao e a consulta anterior cancelada. O @ e permanente: depois de criado aparece no Perfil (na linha e embaixo do nome) e nao pode ser trocado.

**Enviar para contatos.** O Enviar (Lite) e o Transferir (Pro) da Carteira abrem o envio por @ (`components/wallet/SendSheet.tsx`):

1. sem @ proprio, o app pede a criacao antes e volta ao envio;
2. busca pelo @ exato (`GET /usernames/{username}`), sem lista nem autocompletar; o nome do cadastro so aparece quando verificado, senao "Usuario PigFi"; nunca para o proprio @;
3. valor e moeda (dolar, euro e cripto) so entre as moedas que a conta tem com saldo; no Lite, a moeda bloqueada pela trilha aparece com cadeado; aviso quando quem recebe nao aceita a moeda e de saldo insuficiente;
4. revisao, biometria e envio: logo antes de assinar, a conta de destino e o saldo sao lidos de novo na rede; o sucesso so aparece com a transacao aceita.

Sem resposta da rede, o app confere pelo hash e o tentar de novo reenvia a mesma transacao assinada, que a rede nunca aplica duas vezes. Contatos salvos ficam so no aparelho, por conta (@ e nome, nunca o endereco), e sao apagados ao sair e na exclusao de conta. No Pro, "Transferir para um endereco Stellar" segue no fluxo de transferencia USDC abaixo. Transferencia nao da XP.

## Transferencias USDC

O modal de transferencia:

- valida endereco Stellar e impede transferencia para a propria conta;
- aceita ate sete casas decimais;
- limita memo textual a 28 bytes;
- verifica existencia da conta, trustline autorizada e limite disponivel;
- verifica saldo USDC e reserva/taxa XLM;
- assina com a carteira Privy e submete ao Horizon;
- traduz erros de rede e codigos Stellar em mensagens amigaveis.

## Historico

A tela de historico apresenta operacoes Pix, depositos e saques de vaults e transferencias USDC. Estados transitorios e finais devem ser exibidos de forma consistente, sem tratar uma submissao como confirmacao.

## PigFi Experience: nivel, trilha e porquinhos

O backend e a fonte de verdade de XP, nivel, progresso das licoes e acesso aos porquinhos. O app nao guarda progresso educacional no aparelho.

**Modo Lite e Pro.** O modo e da conta: `GET /users/me` em todo inicio de sessao concilia o modo do aparelho com o do backend por "quem mudou por ultimo" (`hooks/use-experience-mode-sync.ts`). A troca nas Preferencias vai ao backend em fila. Sair da conta devolve o modo ao padrao.

**Nivel de Usuario.** Card na Home, tela Seu nivel (`app/(tabs)/learn/level.tsx`) e nivel no Perfil. A recompensa do dia da XP uma vez por dia; `409 DAILY_REWARD_ALREADY_CLAIMED` recarrega o perfil e mostra a recompensa como recebida, sem erro. XP so vem da recompensa do dia, da licao concluida e do modulo concluido: nenhuma acao com dinheiro da XP.

**Trilha V2.** `app/(tabs)/learn/index.tsx` mostra o caminho das licoes (`GET /learning/modules` e `GET /learning/content`), os marcos de liberacao no Lite (`constants/learning-trail.ts`) e o Dicionario. A licao abre em `app/learning/[moduleKey].tsx`, por cima das abas, retoma do ponto salvo (`GET /learning/progress`) e grava cada resposta no backend. `409 LEARNING_CONTENT_VERSION_STALE` recarrega a licao e mantem o passo.

**Subida de nivel.** Quando a resposta que conclui a licao, ou a recompensa do dia, traz um nivel novo, a cena Evolucao! aparece por cima das abas (`LevelUpScene`). A subida chega uma vez, na resposta que a causou; nada fica guardado.

**Elegibilidade dos porquinhos.** Cada vault traz um `access` calculado pelo backend. No Lite, guardar num porquinho pode exigir licoes da trilha:

- o porquinho bloqueado continua visivel na Guardar, na Home e na Carteira, com o cadeado e a licao que falta;
- a Guardar mostra "Pra liberar" com as licoes e o atalho para a Trilha;
- porquinho bloqueado com saldo fica com "Passos pendentes": Guardar desligado, Tirar ativo;
- `409 VAULT_EDUCATION_LOCKED` no deposito ou na troca fecha a operacao e mostra o que falta;
- ao concluir a licao que libera, "Ver o porquinho" abre a cena Liberado! no porquinho (`PiggyUnlockScene`);
- aprender nunca bloqueia ver saldo, tirar do porquinho ou sacar, e liberado pela trilha nao quer dizer disponivel: a pausa operacional do vault continua valendo.

Sem o `access` (backend antigo), vale a flag antiga de porquinhos so no Pro.

## Notificacoes

Push pelo `expo-notifications` e pelo Expo Push Service. O backend decide o que vai: texto, canal do Android, botao e destino. Referencia visual: Figma Componentes, secao "v2 - Notificacoes", e Prototipo v2, secao "Perfil - Notificacoes" (39a a 39g).

**Permissao.** A pre-tela neutra ("Deseja receber as notificacoes do PigFi?") aparece uma vez por aparelho ao abrir o app, na Home, depois da abertura e sem nada mais aberto (resgate de presente, saque, subida de nivel, porquinho liberado, Evolucao!), e so enquanto o sistema nunca perguntou. Na abertura em que a conta e criada ela nao aparece: so a partir da proxima (o app aberto de novo, ou a volta depois de 30 minutos fora). Nem na sessao em que a pessoa passou pelo saque da exclusao de conta. O dialogo do sistema so sai depois de "Ativar notificacoes" (iOS, e Android 13 ou mais novo; Android anterior ja vem com a permissao). "Agora nao" e o X nao perguntam de novo.

**Preferencias > Notificacoes.** A linha "Notificacoes" mostra "Ligadas" ou "Desligadas" (este aparelho sem permissao) e abre `app/(tabs)/profile/notifications.tsx`:

- um cartao no topo so quando este aparelho nao recebe: "Ative neste aparelho" (pede ao sistema) ou "Bloqueadas nos ajustes" ("Abrir ajustes" abre direto a tela de notificacoes do app no Android e os ajustes do app no iOS);
- Avisos (Movimentacoes, Atualizacoes do app, Novidades) e Privacidade (Mostrar valores: desligado, o aviso nao mostra o valor nem quem enviou);
- as escolhas sao da conta e valem em todos os aparelhos (`GET`/`PATCH /notifications/preferences`, atualizacao otimista que volta se der erro).

**Canais do Android**, criados na abertura do app, antes do pedido de permissao: `movimentacoes` (alta), `conta` (alta), `chama-trilha` (padrao) e `novidades` (baixa). Push sem canal cai em `movimentacoes` (`defaultChannel` no app.json).

**Toque e botoes.** O toque e o botao da notificacao (categoria mandada pelo backend: "Ver carteira", "Ver no historico", "Resgatar"...) abrem a rota interna de `data.url`, so depois da sessao desbloqueada. Com o app aberto, o banner aparece e o push de transacao atualiza saldo e historico.

**Saida da conta.** O aparelho sai do push da conta antes do logout do Privy.

## Cadastro Pix

Cadastro na BlindPay de quem vai depositar e sacar por Pix. As telas ficam em `app/kyc`, por cima das abas, e os textos no i18next (`lib/i18n`, namespace `kyc`). Referencia visual: Figma, secao "Carteira - Cadastro Pix (novo)".

**Entrada.** Depositar e Sacar abrem o cadastro para quem ainda nao tem cadastro na BlindPay (`hooks/use-pix-ramp-gate.ts`). Quem ja tem passa pela entrada antiga, `app/(blindpay-onboarding)`, que leva a situacao da analise ou de volta ao cadastro quando o envio parou antes da chave Pix ou da carteira. O "Refazer verificacao" do Perfil e o "Enviar novamente" do cadastro recusado tambem abrem o cadastro.

**Etapas.**

1. **Seus dados:** nome (e o e-mail, quando o login nao traz), CPF e data de nascimento (so maiores de 18), CEP e endereco. O endereco vem do ViaCEP, com preenchimento a mao quando o CEP nao e achado ou a consulta falha. Estado e cidade sao escolhidos em listas com busca, nunca digitados: as UFs e os municipios do IBGE ficam no app (`lib/kyc/br-places.ts`). Quem nao sabe o CEP preenche o endereco sem ele.
2. **Documento e selfie:** RG, CNH ou passaporte (do passaporte, so a pagina com a foto). Camera do proprio app (`expo-camera`, sem microfone e sem galeria), com moldura; a foto sai recortada na moldura e reduzida ate caber no limite do servidor. RG e CNH tambem podem ir pelo PDF da versao digital do gov.br, que vale como frente e verso (ate 3 MB). Cada foto e conferida antes de ir; confirmada, vai na hora ao servidor (`POST /ramp/upload`) e sai do aparelho.
3. **Chave Pix** dos saques: o CPF do cadastro, e-mail, celular ou chave aleatoria.
4. **Revisar e enviar:** resumo com "Editar" em cada bloco e os termos da BlindPay, na pagina dela aberta dentro do app; o aceite vale para um envio so.

**Envio** (`lib/kyc/submit.ts`), em passos: o cadastro na BlindPay (criado ou, se recusado, refeito por `resubmit`), a conta da chave Pix e a carteira Stellar. Cada passo confere antes se ja foi feito: parar no meio (sem internet, app fechado, biometria cancelada) e tentar de novo continua do que faltou, sem duplicar. Sem o CEP, o app procura o CEP pelo endereco no ViaCEP antes do envio; sem certeza, o envio para e pede para conferir a rua e o bairro ou informar o CEP. Quando a carteira ainda nao aceita a moeda da BlindPay, o app pede a biometria e assina a autorizacao no aparelho. A tela Enviado mostra o andamento e, com as notificacoes desligadas, o convite para ativa-las.

**Rascunho** (`lib/stores/kyc-draft.store.ts`). O que foi preenchido fica no SecureStore, com a conta como dona: outra conta nunca o le. "Continuar de onde parei" retoma na tela que falta (`hooks/use-kyc-flow.ts`). Das fotos e do PDF, o rascunho guarda so os links devolvidos pelo servidor. Ele sai quando a situacao chega aprovada, na saida da conta e na exclusao de conta.

## Etherfuse e ramp

O app possui telas e contratos para:

- criacao e consulta de cliente;
- formulario KYC e envio de documentos por URL pre-assinada;
- aceite de termos e acordos;
- sincronizacao de contas bancarias;
- cotacao, criacao e acompanhamento de ordens de on/off ramp;
- criacao de trustline e assinatura de XDR de off-ramp.

Na testnet atual, o ciclo completo com vaults de terceiros no DeFindex nao esta disponivel. Essa restricao deve permanecer explicita em demonstracoes e documentacao.

## Experiencia visual e feedback

- tema escuro com acentos rosa, roxo, laranja e dourado;
- fonte Nunito em toda a aplicacao;
- componentes reutilizaveis para botoes, cards, inputs e badges;
- feedback de toque, sons e animacoes para navegacao, sucesso, erro e evolucao;
- mascote evolutivo associado ao progresso do usuario.
