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

No mesmo mes, o app passou a atender **Mexico, Argentina e Colombia**, alem do Brasil, com o **espanhol** como segundo idioma: a escolha do pais no primeiro acesso, o cadastro de cada pais e a tela **Sua verificacao**, com a situacao do cadastro, a recusa com reenvio e o pedido de informacao.

Ainda em dezembro, entraram o **Depositar e o Sacar nos 4 paises**, no lugar das janelas antigas do Pix: valor em dolar, cotacao com cambio e taxas e a forma de cada pais (Pix, SPEI, transferencia na Argentina e PSE na Colombia). No Mexico, duas formas, com a comparacao e o passo extra da segunda. O Historico passou a mostrar a forma de cada operacao, cada pais da conta passou a ter o proprio cadastro, e sairam as telas antigas da Etherfuse.

Tambem em dezembro, o **app inteiro** passou a existir em espanhol, menos as licoes da Trilha e os flashcards: entrada, Home, Carteira, porquinhos e riscos, Perfil, presentes, Seu nivel e as mensagens de erro. Porcentagens e datas seguem o idioma e o pais, os riscos falam da moeda e do fundo garantidor do pais escolhido, e o app ganhou os primeiros testes automaticos.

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
- O backend manda os riscos de cada porquinho em codigos e numeros; o texto e do app, no idioma dele (`lib/copy/disclosures.ts`). O cambio e a garantia falam da moeda e do fundo garantidor do pais escolhido: reais e FGC no Brasil, pesos e IPAB no Mexico, SEDESA na Argentina e Fogafin na Colombia. O selo "Atualizado" compara os dados do backend, nao o texto: trocar o idioma nao marca risco nenhum como novo.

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

Depositos e saques do Depositar e do Sacar (`GET /ramp/transactions`) aparecem com a forma de cada um: via Pix, via SPEI, por transferencia ou via PSE. O segundo filtro e a forma do pais escolhido e mostra so as operacoes dele; "Tudo" mostra as de todos os paises. O que esta em andamento aparece na cor do app: "Esperando o pagamento", "Nao confirmado" (saque sem a assinatura) ou "Processando". Tocar na linha abre o acompanhamento da operacao, que termina so com "Fechar".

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

**Canais do Android**, criados na abertura do app, antes do pedido de permissao: `movimentacoes` (alta), `conta` (alta), `chama-trilha` (padrao) e `novidades` (baixa). Push sem canal cai em `movimentacoes` (`defaultChannel` no app.json). Os nomes e as descricoes dos canais seguem o idioma do app.

**Toque e botoes.** O toque e o botao da notificacao (categoria mandada pelo backend: "Ver carteira", "Ver no historico", "Resgatar"...) abrem a rota interna de `data.url`, so depois da sessao desbloqueada. Com o app aberto, o banner aparece e o push de transacao atualiza saldo e historico. O toque numa notificacao do cadastro abre a Sua verificacao; a de aprovado abre o Depositar ou o Sacar quando a pessoa tinha tentado um deles antes do cadastro (`lib/notifications/responses.ts`). Todos os botoes, os do cadastro ("Depositar", "Ver detalhes", "Responder") inclusive, seguem o idioma do app, e o aparelho e registrado com o idioma, de novo a cada troca: os avisos do cadastro chegam no idioma escolhido.

**Saida da conta.** O aparelho sai do push da conta antes do logout do Privy.

## Pais e idioma

Telas em `app/country`, por cima das abas, e textos no namespace `locale`. Referencia visual: Figma, telas 48 (primeiro acesso) e 49 (Preferencias).

**Primeiro acesso.** "Onde voce mora?" aparece uma vez por conta, logo depois do login e antes da Home (`components/country/CountryGate.tsx`): Brasil, Mexico, Argentina ou Colombia. Quem mora em outro pais ve que o PigFi ainda nao esta disponivel la e volta a lista. A escolha e obrigatoria. A tela seguinte e a do idioma, ja no sugerido para o pais (espanhol no Mexico, na Argentina e na Colombia); o seletor do topo da primeira tela troca o idioma antes. Sair e entrar de novo nao pergunta outra vez, e outra conta no mesmo aparelho escolhe o dela. A pre-tela das notificacoes espera essa escolha.

**Idioma.** Portugues do Brasil e espanhol (`lib/i18n`). Ate a pessoa escolher, vale o do aparelho: espanhol para qualquer variante de espanhol, portugues para o resto. A troca vale na hora e e do aparelho, nao da conta. Texto que falte no espanhol aparece em portugues, nunca a chave. O app inteiro existe nos dois idiomas, menos as licoes da Trilha e os flashcards. O dolar aparece como no Figma ("$1,234.56") em qualquer idioma; as porcentagens usam virgula no portugues e no espanhol da Argentina e da Colombia e ponto no espanhol do Mexico ("8.4%"), e os meses saem no idioma (`lib/i18n/format.ts`). A moeda local segue o costume do pais (`lib/ramp/format.ts`). Os erros da carteira saem no idioma em que o app esta na hora do erro.

**Preferencias.** "Pais onde voce mora" e "Idioma". Cada pais da conta tem o proprio cadastro, e a lista mostra a situacao de cada um: Aprovado, Em analise, Incompleto ou Acao necessaria. Ir para outro pais avisa o que fica no de antes: um deposito ou saque em andamento, que continua e se acompanha pelo Historico, ou um cadastro aprovado, em analise ou pela metade, que continua guardado. Chegar a um pais com o cadastro aprovado mostra, uma vez, "De volta" no topo da Carteira (`components/country/BackNotice.tsx`). O saldo e os porquinhos sao os mesmos em todos os paises.

Guardado em `lib/stores/locale.store.ts` (AsyncStorage): o idioma escolhido e o pais de cada conta que entrou no aparelho, pelo id do usuario.

## Cadastro

Cadastro na BlindPay de quem vai depositar e sacar. As telas ficam em `app/kyc`, por cima das abas, e os textos no namespace `kyc`, com o que cada pais troca em `kyc-mx`, `kyc-ar` e `kyc-co` (`useKycTranslation`, em `hooks/use-kyc-country.ts`). O cadastro e o do pais escolhido (`lib/kyc/country.ts`), um por pais; a Colombia usa o cadastro reforcado da BlindPay (`enhanced`), com a etapa Comprovantes. Referencia visual: Figma, secao "Carteira - Cadastro Pix (novo)".

**Entrada.** Depositar e Sacar, na Carteira, abrem o sheet `components/wallet/PixRampSheet.tsx`. Com o cadastro aprovado, ele abre o Depositar ou o Sacar do pais (secao Depositar e sacar). Sem isso, mostra o metodo do pais travado e, embaixo, a situacao do cadastro com o proximo passo: fazer ou continuar o cadastro, ver a Sua verificacao, reenviar o que foi recusado ou responder ao pedido de informacao. O seletor do "Sacar tudo" da exclusao de conta segue a mesma regra (`hooks/use-pix-ramp-gate.ts`).

**Etapas.**

1. **Seus dados:** nome (e o e-mail, quando o login nao traz), numero fiscal (CPF no Brasil, CURP no Mexico, CUIL na Argentina, numero da cedula na Colombia), data de nascimento (so maiores de 18) e endereco. No Brasil, o endereco vem do CEP pelo ViaCEP, com preenchimento a mao quando o CEP nao e achado ou a consulta falha, e quem nao sabe o CEP preenche o endereco sem ele. Fora do Brasil, o endereco e digitado, com o codigo postal obrigatorio: 5 digitos no Mexico, 4 digitos ou o CPA (C1043AAZ) na Argentina e 6 digitos na Colombia. Estado e cidade sao sempre escolhidos em listas com busca, nunca digitados, com as listas oficiais no app (`lib/kyc/places.ts`): IBGE no Brasil, INEGI no Mexico, Georef na Argentina e DIVIPOLA do DANE na Colombia. No Mexico, o nome vem como no CURP: nome(s), primeiro e segundo sobrenome, com a opcao de quem nao tem o segundo; aos parceiros, os dois sobrenomes vao juntos. A tela do CURP confere o CURP com o nome (`lib/kyc/mx-name.ts`, pelas regras do RENAPO) e nao segue se nao baterem: avisa quando falta o segundo sobrenome e tem o link para corrigir o nome, que volta ao CURP. Sem isso, o parceiro do passo extra recusaria o nome no SAT.
2. **Documento e selfie:** no Brasil, RG, CNH ou passaporte; no Mexico, INE, carteira de motorista ou passaporte; na Argentina, DNI, carteira de motorista ou passaporte; na Colombia, cedula de cidadania, cedula de estrangeiro ou passaporte (a BlindPay nao aceita a carteira de motorista de la). Do passaporte, so a pagina com a foto. Camera do proprio app (`expo-camera`, sem microfone e sem galeria), com moldura; a foto sai recortada na moldura e reduzida ate caber no limite do servidor. RG e CNH tambem podem ir pelo PDF da versao digital do gov.br, que vale como frente e verso (ate 3 MB). Cada foto e conferida pela pessoa e, ao confirmar, passa por uma pre-analise no servidor (`POST /ramp/upload/analyze`): boa, ou sem resposta em 20 segundos, segue; com um ponto de atencao ou um problema, a tela mostra o aviso, e a pessoa tira outra ou usa a mesma. Depois vai ao servidor (`POST /ramp/upload`) e sai do aparelho.
3. **Comprovantes** (so na Colombia): o comprovante de endereco, com o tipo e a foto ou o PDF; de onde vem o dinheiro, com um comprovante; e a finalidade do uso ("Outro" pede a explicacao). O arquivo vai ao servidor assim que e escolhido; acima de 3 MB, sai do aparelho na hora e a pessoa recebe o aviso (`lib/kyc/proof-files.ts`).
4. **Conta dos saques** (`lib/kyc/bank-account.ts`): a chave Pix no Brasil (o CPF do cadastro, e-mail, celular ou chave aleatoria); a CLABE de 18 digitos, com o digito verificador, no Mexico; o CBU ou o CVU de 22 digitos, ou o alias, na Argentina; e, na Colombia, o banco numa lista com busca, o tipo (poupanca ou corrente) e o numero. Fora do Brasil, o titular e o nome do cadastro, e a BlindPay confere a conta no envio.
5. **Revisar e enviar:** resumo com "Editar" em cada bloco e os termos da BlindPay, na pagina dela aberta dentro do app; o aceite vale para um envio so.

**Envio** (`lib/kyc/submit.ts`), em passos: o cadastro na BlindPay (criado ou, se recusado, refeito por `resubmit`), a conta dos saques e a carteira Stellar. Cada passo confere antes se ja foi feito: parar no meio (sem internet, app fechado, biometria cancelada) e tentar de novo continua do que faltou, sem duplicar. No Brasil, sem o CEP, o app procura o CEP pelo endereco no ViaCEP antes do envio; sem certeza, o envio para e pede para conferir a rua e o bairro ou informar o CEP. Quando a carteira ainda nao aceita a moeda da BlindPay, o app pede a biometria e assina a autorizacao no aparelho. A tela Enviado mostra o andamento e, com as notificacoes desligadas, o convite para ativa-las.

**Rascunho** (`lib/stores/kyc-draft.store.ts`). O que foi preenchido fica no SecureStore, com a conta como dona: outra conta nunca o le. Ha um rascunho por pais: comecar o cadastro de outro pais nao apaga o do primeiro. "Continuar de onde parei" retoma na tela que falta (`hooks/use-kyc-flow.ts`). Das fotos e dos arquivos, o rascunho guarda so os links devolvidos pelo servidor; do ultimo envio, um retrato, para a revisao do reenvio mostrar o que mudou. Ele sai quando o cadastro do pais e aprovado, na saida da conta e na exclusao de conta.

## Sua verificacao

Situacao do cadastro (`lib/kyc/situation.ts`, lida por `hooks/use-kyc-situation.ts`): sem cadastro, pela metade, em analise, aprovado, recusado ou com pedido de informacao. Sai do cadastro na BlindPay, da situacao dele e do rascunho no aparelho, no pais escolhido: toda leitura e todo envio levam o pais. Referencia visual: Figma, telas 43 a 47.

**Onde aparece.**

- Tela Sua verificacao (`app/verification.tsx`), por cima das abas, com o andamento (Enviado, Em analise, Resultado). Abre pelo Perfil, pelo cartao da Carteira, pela linha da Home e pelo toque na notificacao do cadastro. Sem cadastro, ou com ele pela metade, leva ao cadastro.
- Cartao no topo da Carteira e linha na Home, enquanto a situacao durar. O aprovado aparece uma vez so, no primeiro lugar em que a pessoa o ve, e so para quem esperava a aprovacao neste aparelho.
- Perfil, e Depositar e Sacar (secao Cadastro, Entrada).

No aprovado, o botao segue a acao que a pessoa tentou antes do cadastro, Depositar ou Sacar; sem ela, "Depositar agora".

**Recusa** (`lib/kyc/rejection.ts`). O motivo sai so do codigo de cada aviso que a BlindPay manda com a recusa (a lista do fornecedor de verificacao dela), nunca da mensagem, que vem em ingles. Tres casos:

- itens a corrigir (a foto do documento, a selfie, o numero fiscal ou o comprovante de endereco): o reenvio e so deles;
- recusa definitiva (fraude, adulteracao, sancoes, cadastro duplicado, menor de 18 anos e outras): sem reenvio, com o metodo indisponivel e o atendimento;
- motivo desconhecido, ou sem codigo: o cadastro inteiro e revisto e reenviado.

Na recusa de uma foto, "Sua foto" mostra a que foi enviada, por um link do servidor que vale 1 hora (`GET /ramp/receiver/files/:item`); sem o link, a ilustracao.

**Reenvio** (`lib/kyc/resend.ts`). As telas de cada item abrem por cima da Sua verificacao; o X e o voltar voltam a ela. No fim, a revisao marca o que mudou desde o ultimo envio (`lib/kyc/sent.ts`) e pede o aceite dos termos de novo: o `resubmit` da BlindPay manda o cadastro inteiro. O aviso quase nunca diz o lado do documento com problema; sem isso, vao a frente e o verso.

**Pedido de informacao** (`lib/kyc/rfi.ts`). O compliance da BlindPay pede de novo um ou mais itens, com prazo: com depositos e saques suspensos ate a resposta, ou com eles ativos. A Sua verificacao lista o que foi pedido, e "Responder" abre a resposta (`app/info-request.tsx`): o pedido e lido de novo ao abrir (`GET /ramp/receiver/rfi`), cada secao vem com os campos dela (lista, texto, foto ou PDF) e tudo vai de uma vez (`POST /ramp/receiver/rfi`). Os textos da BlindPay vem em ingles: o comprovante de endereco e a profissao tem o texto do app, e o resto aparece como veio. Texto fora do formato pedido e acusado no campo antes do envio, e a tela rola ate o primeiro campo com aviso. Respondido, o cadastro volta a em analise, com a data da resposta; respondido em outro aparelho, a BlindPay marca o pedido como respondido e o app mostra igual.

**Atendimento.** A recusa e o metodo indisponivel trazem "Fale com o atendimento", que abre a conversa com o PigFi no WhatsApp (`lib/support.ts`).

**Avisos no aparelho** (`lib/stores/kyc-notice.store.ts`, AsyncStorage, por conta e pais; a acao tentada, por conta): se o aviso de aprovado ainda vai aparecer, a acao tentada antes do cadastro e as datas do ultimo reenvio e da ultima resposta (o servidor guarda so a do primeiro envio). Nada do cadastro em si; sai na exclusao da conta.

## Depositar e sacar

O app le do backend o que existe em cada pais para a conta (`GET /ramp/capabilities`): as formas, os limites, o prazo e o cadastro exigido. A configuracao muda sem versao nova do app. O app nao sabe qual parceiro atende: so o pais, a forma e os valores (`lib/api/ramp.ts`). As rotas antigas do Pix (`/ramp/onramp`, `/ramp/offramp`) ficam para o app que esta nas lojas; este nao as chama mais. Referencia visual: Figma, telas 50 a 53.

**Depositar** (`components/wallet/deposit/DepositSheet.tsx`). Valor em dolar, com atalhos e a faixa da configuracao. A cotacao mostra quanto se paga na moeda do pais, o cambio e as taxas, com a subtela "Cambio e taxas"; vencida, pede outra. Na Colombia, antes da cotacao, o banco de onde sai o dinheiro (lista com busca) e o celular de quem paga (`lib/ramp/pse.ts`). Criado o deposito, as instrucoes de cada forma:

- Pix: o QR, desenhado no aparelho a partir do copia e cola, e o copia e cola;
- SPEI (Mexico): a CLABE e o valor exato;
- Argentina: a conta de destino e o valor exato;
- PSE (Colombia): a pagina do banco dentro do app, com "Abrir no navegador".

O acompanhamento segue com a janela fechada e e consultado de novo a cada 4 segundos: esperando o pagamento, processando, retido, concluido, falhou (com o motivo) ou estornado. Quando a carteira ainda nao aceita o dolar digital do parceiro, o backend responde, antes de criar o pedido, com a autorizacao ja patrocinada (`TRUSTLINE_REQUIRED`); o app pede a biometria, assina, envia e cria o deposito de novo. A criacao espera ate 45 segundos, porque o parceiro pode demorar.

**Sacar** (`components/wallet/withdraw/WithdrawSheet.tsx`). Valor em dolar, com o saldo e o minimo, e "Recebe em" com a conta do cadastro do pais (`lib/ramp/payout-account.ts`). Depois da cotacao, a biometria: o backend prepara o XDR, o app assina e o backend envia (`POST /ramp/withdrawals/:id/signature`). Estados: processando, com a previsao de chegada; concluido; falhou (o banco recusou, com "Conferir conta de saque", ou outro motivo); estornado; retido; e expirado, quando o saque fica 24 horas sem assinatura. No Pro, Sacar abre antes a escolha entre a forma do pais e "Transferir para outra carteira" (`components/wallet/withdraw/WithdrawMethodSheet.tsx`); no Lite, abre direto a forma do pais. O "Sacar tudo" da exclusao de conta usa a forma do pais.

**Duas formas no Mexico** (`lib/ramp/routes.ts`, `hooks/use-route-choice.ts`). Com as duas prontas, o app pede as duas cotacoes e abre na que rende mais pela taxa: no deposito, mais dolares por peso; no saque, mais pesos por dolar. No empate, a mais rapida. A confirmacao traz a linha "Outra forma disponivel" com "Comparar", com as duas lado a lado (`components/wallet/RouteCompare.tsx`): valor, cambio, taxa, limites, prazo e cadastro. O prazo aparece sempre: sem ele na configuracao, "Poucos minutos", como no resumo. "Usar a outra forma" troca. A segunda forma pede antes o passo extra.

## Passo extra do Mexico

A segunda forma do Mexico pede um cadastro a mais no parceiro dela, feito dentro do app, em `app/extra-step`, por cima das abas (`lib/extra-step/flow.ts`, `hooks/use-extra-step.ts`). Os documentos do cadastro vao junto, por tras. Etapas:

1. **Dados fiscais:** o RFC, que ja vem com os 10 primeiros caracteres do CURP, e a profissao, numa lista com busca. O parceiro manda 167 profissoes em ingles; a traducao fica no app, pelo codigo (`lib/kyc/occupations.ts`), e um codigo novo aparece em ingles.
2. **Comprovante de endereco:** foto ou PDF, emitido nos ultimos 90 dias.
3. **Selfie:** na pagina do parceiro, aberta numa janela do app pelo link que o backend gera. O link vale 2 minutos e e renovado sozinho.

O que falta vem do servidor: quem saiu no meio volta a primeira etapa que falta. No fim, a situacao (`GET /ramp/kyc/MX?provider=etherfuse`): em analise; aprovado, que volta a confirmacao ja com a forma nova; recusado com correcao, que pede so o item recusado (o documento leva ao atendimento); ou recusado sem volta, e a forma sai da comparacao. Na recusa do nome ou do RFC pelo SAT, a tela mostra o nome e o RFC enviados, e a pessoa corrige os dois numa tela so (`app/extra-step/fix-data.tsx`), com o nome nos mesmos tres campos do cadastro; o nome corrigido vai so para o parceiro do passo extra, e o cadastro ja aprovado da primeira forma fica como esta.

**Rascunho** (`lib/stores/extra-step.store.ts`): no SecureStore, com a conta como dona. Sai na aprovacao, na recusa sem volta, na saida da conta e na exclusao.

Sairam as telas antigas da Etherfuse (`app/(etherfuse-onboarding)`), que usavam a API que o parceiro removeu. A memoria delas no aparelho e apagada na abertura do app, na saida da conta e na exclusao.

Na testnet atual, o ciclo completo com vaults de terceiros no DeFindex nao esta disponivel. Essa restricao deve permanecer explicita em demonstracoes e documentacao.

## Experiencia visual e feedback

- tema escuro com acentos rosa, roxo, laranja e dourado;
- fonte Nunito em toda a aplicacao;
- componentes reutilizaveis para botoes, cards, inputs e badges;
- feedback de toque, sons e animacoes para navegacao, sucesso, erro e evolucao;
- mascote evolutivo associado ao progresso do usuario.
