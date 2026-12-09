# Seguranca e dados sensiveis

> English version: [security.md](security.md)

## Classificacao

### Publico

- enderecos publicos Stellar e IDs de contrato;
- URLs publicas de RPC, Horizon e API;
- IDs publicos de aplicativos cliente;
- passphrase e configuracao da testnet;
- hashes de transacao e dados publicos da rede.

### Sensivel

- chaves privadas, seed phrases e material de assinatura;
- tokens de acesso, refresh tokens e cookies de sessao;
- API secrets e client secrets;
- documentos KYC, dados bancarios e dados pessoais completos;
- URLs pre-assinadas ainda validas;
- credenciais de build, certificados e keystores.

## Regras obrigatorias

1. Nunca inclua dados sensiveis em README, `docs/`, exemplos, screenshots, issues ou logs.
2. Nunca use `EXPO_PUBLIC_*` para segredos. O conteudo dessas variaveis fica disponivel no bundle.
3. Nunca versione arquivos `.env`; somente `.env.example` com placeholders publicos.
4. Nunca armazene chave privada ou seed phrase em AsyncStorage, Zustand ou backend.
5. Nunca registre tokens, XDR assinado completo, documentos KYC ou URLs pre-assinadas em logs.
6. Revogue e substitua imediatamente qualquer credencial exposta no historico Git.

## Custodia e assinatura

O fluxo atual delega autenticacao e assinatura a carteira embarcada do Privy. O app registra uma funcao de assinatura e envia apenas assinaturas/transacoes necessarias. O backend pode gerar XDR sem assinatura e reconciliar o resultado, mas nao deve receber a chave privada do usuario.

Antes de solicitar assinatura, a interface deve mostrar contexto suficiente da operacao: ativo, valor, destino e finalidade. A submissao deve usar a rede configurada e validar que a assinatura corresponde ao endereco de origem.

## Bloqueio local

Sessoes restauradas automaticamente devem passar por biometria local ao abrir o app e ao retornar do segundo plano quando o aparelho possuir biometria cadastrada. Se a biometria nao estiver disponivel ou cadastrada, o app pode continuar para preservar compatibilidade com o dispositivo.

Acoes sensiveis, como saque de vault, tambem devem solicitar biometria local antes de criar intencoes ou solicitar assinatura.

Falhas ou cancelamentos de biometria mantem o app em uma tela bloqueada sem dados financeiros visiveis. A tela deve permitir tentar novamente ou sair da conta.

## KYC e ramp

- Colete somente os campos exigidos pelo provedor.
- Envie documentos diretamente pelo fluxo de URL pre-assinada.
- Nao persista imagens de documento alem do necessario para o upload.
- Nao inclua payloads pessoais em telemetria ou mensagens de erro.
- Trate contas bancarias e status KYC como dados pessoais, mesmo quando a API retornar IDs opacos.

No cadastro (BlindPay, `app/kyc`) e na resposta ao pedido de informacao (`app/info-request.tsx`):

- Fotos e PDF do documento, dos comprovantes e das respostas existem no aparelho so entre a captura ou a escolha e o envio. Cada arquivo sai logo depois do envio, e a varredura das pastas temporarias (`lib/kyc/files.ts`) roda ao abrir e ao fechar o cadastro, na saida da conta e na exclusao.
- Telas que mostram um arquivo recebem uma chave guardada pelo app, nunca o caminho do arquivo na rota: rotas tambem abrem por links de fora do app (`pigfi://`).
- O envio usa nomes fixos de arquivo: o nome do arquivo escolhido nao sai do aparelho.
- O rascunho fica so no SecureStore, com a conta como dona, e sai na aprovacao, na saida da conta e na exclusao.
- Para o ViaCEP saem so os 8 digitos do CEP ou, na busca pelo endereco, estado, cidade e rua: nada de numero, nome, CPF ou token.
- A situacao do cadastro vem do servidor. No aparelho ficam so os avisos (`kyc-notice.store.ts`: aviso de aprovado, acao tentada e datas), por conta e pais, sem dado do cadastro; saem na exclusao da conta.
- O motivo da recusa sai do codigo do aviso da BlindPay; a mensagem dela nao aparece.
- O atendimento abre o WhatsApp so com o numero do PigFi: nenhum dado da pessoa vai no link.
- Pais e idioma ficam no AsyncStorage (`locale.store.ts`), sem dado pessoal: o pais fica pelo id do usuario.
- A pre-analise manda a foto ao servidor antes do envio (`POST /ramp/upload/analyze`); a foto continua saindo do aparelho logo depois do envio.
- A foto recusada ("Sua foto") chega por um link do servidor que vale 1 hora e fica so na memoria: nunca e gravada no aparelho.
- O registro do aparelho para os avisos leva o idioma do app; nenhum dado do cadastro vai nele.

No Depositar, no Sacar e no passo extra do Mexico (`app/extra-step`):

- O app nao sabe qual parceiro atende: recebe do backend so o pais, a forma e os valores.
- O saque e a autorizacao do dolar digital pedem a biometria antes da assinatura; o backend so recebe a transacao assinada.
- O rascunho do passo extra (`extra-step.store.ts`) segue as regras do rascunho do cadastro: so no SecureStore, com a conta como dona; sai na aprovacao, na recusa sem volta, na saida da conta e na exclusao.
- A selfie e feita na pagina do parceiro, numa janela do app, pelo link que o backend gera (vale 2 minutos). A camera vale dentro dessa janela depois da permissao pedida pelo app; a imagem vai da pagina ao parceiro, e o app nao a recebe.
- A memoria das telas antigas da Etherfuse (`smartpig-etherfuse`) e apagada na abertura do app, na saida da conta e na exclusao.

## Checklist de documentacao e release

- [ ] Nenhum valor real de segredo ou credencial foi adicionado.
- [ ] Exemplos usam placeholders reconheciveis.
- [ ] Logs de desenvolvimento nao contem tokens ou dados pessoais.
- [ ] O build aponta para testnet, salvo aprovacao formal para outro ambiente.
- [ ] Limitacoes de ramp e aviso de produto nao regulado continuam visiveis.
- [ ] Novas dependencias e permissoes nativas foram revisadas.
- [ ] Fluxos de assinatura exibem e validam os dados corretos.
- [ ] Arquivos locais de ambiente permanecem ignorados pelo Git.
