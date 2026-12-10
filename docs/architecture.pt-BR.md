# Arquitetura da aplicacao

> English version: [architecture.md](architecture.md)

Este documento descreve a arquitetura observada no codigo da aplicacao mobile. O backend possui ciclo de vida e documentacao proprios.

## Principios

1. A interface apresenta conceitos financeiros sem expor complexidade blockchain ao usuario.
2. Autenticacao, assinatura, persistencia local e dados remotos permanecem em camadas separadas.
3. O backend orquestra recursos de negocio; operacoes Stellar que exigem custodia continuam assinadas pelo usuario.
4. Dados obtidos remotamente usam TanStack Query. Estado local persistente usa Zustand.
5. `constants/theme.ts` e a fonte de verdade para tokens visuais compartilhados.

## Camadas

| Camada | Diretorios principais | Responsabilidade |
| --- | --- | --- |
| Rotas | `app/` | Telas, layouts e composicao de fluxos |
| Componentes | `components/ui`, `components/layout`, `components/v2` | UI reutilizavel e estrutura de tela; `components/v2` e o design system V2 |
| Consultas | `lib/queries` | Cache, polling, invalidacao e mutacoes |
| API | `lib/api` | Contratos HTTP e cliente Axios |
| Stellar | `lib/stellar` | Configuracao, assinatura, transferencias e swap |
| Estado local | `lib/stores` | Sessao, modo, preferencias, estado de ramp e cenas pendentes |
| Conteudo | `constants`, `lib/copy` | Tema, flashcards, marcos da trilha, termos de Lite e Pro, riscos e detalhes dos porquinhos e bloqueios da exclusao de conta; o que esta em `lib/copy` sai no idioma do app |
| Textos | `lib/i18n` | i18next: textos por idioma e namespace, em portugues do Brasil e espanhol (o portugues cobre o que faltar no espanhol), com chaves tipadas a partir do portugues. Cobre o app inteiro, menos as licoes da Trilha e os flashcards. Porcentagens e datas no formato do idioma e do pais (`lib/i18n/format.ts`); os termos de Lite e Pro ficam num arquivo por idioma (`locales/<idioma>/terms.ts`), lido por `lib/copy/terms.ts` |
| Cadastro | `lib/kyc` | Cadastro nos 4 paises: validacoes, o nome do Mexico conferido com o CURP, CEP, estados e cidades das listas oficiais, arquivos do documento e dos comprovantes, conta dos saques e envio; a situacao do cadastro, a recusa, o reenvio e o pedido de informacao |
| Pais | `lib/locale` | Paises atendidos, idioma sugerido para cada um e bandeiras |
| Depositar e sacar | `lib/ramp`, `lib/extra-step` | Formas de cada pais e a escolha entre elas, valores no formato do pais, conta que recebe o saque, PSE da Colombia e as telas do passo extra do Mexico |

## Provedores e inicializacao

`app/_layout.tsx` inicializa:

- polyfills antes dos SDKs que dependem de APIs web/crypto;
- textos do app (`lib/i18n`, importado no topo), prontos antes da primeira tela, com `intl-pluralrules` para o plural no Hermes;
- modo global de audio com `expo-audio`;
- fontes Nunito;
- `PrivyProvider` para autenticacao e carteira embarcada;
- `QueryClientProvider` para estado remoto;
- `AppGate`, que aguarda a hidratacao do Privy e do Zustand antes de redirecionar;
- a remocao do rascunho do cadastro antigo e da memoria das telas antigas da Etherfuse, que ficavam no AsyncStorage (`dropLegacyStorage`);
- `CountryGate`, que abre "Onde voce mora?" uma vez por conta, logo depois do login e com a sessao pronta;
- `NotificationsGate` (push): registro do aparelho depois do login, com o idioma do app (de novo a cada troca), toque e botao das notificacoes (so navega quando o `AppGate` deixa de cobrir o app: `router.navigate` com o anchor dentro das abas e `router.dismissTo` por cima delas, para a aba nunca abrir duas vezes) e a pre-tela de permissao, que aparece ao abrir o app, na Home, depois da abertura e sem nenhuma janela segurando: toda janela que pode estar aberta na Home (resgate de presente e o deposito depois dele, saque da exclusao de conta, que a segura pelo resto daquela sessao, subida de nivel, porquinho liberado, Evolucao! da Home e a espera pela decisao dela) a segura com `useHoldNotificationsPrompt` enquanto esta aberta. Na abertura em que a conta foi criada (cadastro: `isNewUser` no login do backend) ela nao aparece e fica para a proxima: o app aberto de novo, ou a volta depois de 30 minutos fora. Em troca, as janelas que abrem sozinhas (Evolucao! da Home, subida de nivel) esperam a pre-tela terminar de sair, dialogo do sistema incluido (`promptOnScreen`): no iOS um Modal aberto enquanto outro ainda sai nao aparece. O dialogo do sistema roda dentro da trava dos pickers nativos, e a volta dele nao pede a biometria de novo (Android). Handler, canais do Android e botoes das notificacoes (categorias) sao configurados no carregamento do modulo (`lib/notifications/setup.ts`, ids em `lib/notifications/config.ts`); os nomes dos canais e os botoes seguem o idioma do app e sao registrados de novo pelo `NotificationsGate` a cada troca (`registerNotificationTexts`). Nao monta na web.

O token Privy e registrado em `lib/api/token.ts` e anexado pelo cliente HTTP. A funcao de assinatura de hash e registrada em `lib/stellar/signer.ts` para operacoes Stellar.

## Rotas

| Grupo | Rotas | Finalidade |
| --- | --- | --- |
| Autenticacao | `app/(auth)` e `app/oauth/callback.tsx` | Login social, e-mail, passkey e compatibilidade com fluxos de carteira |
| Principal | `app/(tabs)` | Home, Guardar, Carteira, Trilha (com Seu nivel) e Perfil |
| Licao | `app/learning/[moduleKey].tsx` | Licao da Trilha V2, por cima das abas |
| Vault | `app/vault/[id]` | Detalhe, deposito e saque |
| Cadastro | `app/kyc` | Cadastro na BlindPay, por cima das abas: Seus dados, documento e selfie, comprovantes (so na Colombia), conta dos saques, revisar e enviar; tambem as telas do reenvio |
| Sua verificacao | `app/verification.tsx`, `app/info-request.tsx` | Situacao do cadastro e resposta ao pedido de informacao, por cima das abas |
| Pais e idioma | `app/country` | Escolha do primeiro acesso e trocas pelas Preferencias, por cima das abas |
| Passo extra | `app/extra-step` | Cadastro a mais da segunda forma do Mexico, por cima das abas: dados fiscais, comprovante, selfie na pagina do parceiro, situacao e a correcao do nome e do RFC recusados |
| Conteudo | `app/education.tsx`, `app/pigs.tsx` | Educacao e evolucao do mascote |

## Estado e persistencia

| Store | Persistencia | Conteudo |
| --- | --- | --- |
| `auth.store.ts` | AsyncStorage | IDs publicos da sessao, carteira, ativacao e nivel visual visto |
| `app-mode.store.ts` | AsyncStorage | Modo Lite/Pro e data da ultima troca, conciliados com o backend |
| `contacts.store.ts` | AsyncStorage | Contatos salvos do envio por @ (so @ e nome), por conta; apagados ao sair |
| `level-up.store.ts`, `piggy-unlock.store.ts` | Memoria | Cena de subida de nivel e de porquinho liberado pedida e ainda nao vista |
| `settings.store.ts` | AsyncStorage | Preferencias como audio silenciado |
| `notifications.store.ts` | AsyncStorage (so se a pre-tela ja teve resposta) | Permissao de push, rota pendente de uma notificacao tocada, janelas que seguram a pre-tela (`holds`), se ela esta na tela, saindo ou com o dialogo do sistema aberto (`promptOnScreen`) e se a conta foi criada nesta abertura (`newAccount`, nao persistido); o ultimo registro do aparelho fica no SecureStore e e apagado na saida e na exclusao da conta |
| `kyc-draft.store.ts` | SecureStore, com a conta como dona (sem o persist do Zustand; a gravacao espera a digitacao parar) | Rascunho do cadastro, um por pais: dados, documento escolhido, links das fotos e dos comprovantes ja enviados, conta dos saques, aceite dos termos e o retrato do ultimo envio; sai na aprovacao, na saida da conta e na exclusao |
| `kyc-notice.store.ts` | AsyncStorage, por conta e pais (a acao tentada, por conta) | Avisos do cadastro: se o aviso de aprovado ainda vai aparecer, a acao tentada antes do cadastro e as datas do ultimo reenvio e da ultima resposta ao pedido de informacao; sai na exclusao da conta |
| `locale.store.ts` | AsyncStorage | Idioma escolhido (vale para o aparelho; sem escolha, segue o do aparelho) e pais de cada conta que entrou no aparelho, pelo id do usuario |
| `extra-step.store.ts` | SecureStore, com a conta como dona | Rascunho do passo extra do Mexico (RFC, profissao e o link do comprovante) e o caminho de volta ao Depositar ou ao Sacar; sai na aprovacao, na recusa sem volta, na saida da conta e na exclusao |
| `pix.store.ts`, `ui.store.ts` | Estado de interface | Dados temporarios de apresentacao e fluxo |

XP, nivel e progresso das licoes nao ficam no aparelho: vem do backend (`lib/api/experience.ts`, `lib/api/learning.ts`). O progresso local da trilha v1 foi removido; a chave antiga e apagada ao sair e na exclusao de conta.

AsyncStorage nao e um cofre. Tokens, documentos, chaves privadas e segredos nao devem ser adicionados a essas stores.

## Dados remotos

O fluxo padrao e:

```text
Tela -> hook em lib/queries -> funcao em lib/api -> backend
```

As queries definem chaves de cache por dominio. Depositos e saques de vault em estados intermediarios sao consultados novamente a cada cinco segundos ate `CONFIRMED` ou `FAILED`; os do Depositar e do Sacar (`lib/queries/ramp.queries.ts`), a cada quatro segundos ate um estado final. O que existe em cada pais (`GET /ramp/capabilities`) vale por um minuto: a configuracao muda sem versao nova do app. Mutacoes invalidam as listas relacionadas apos sucesso.

Erros da API sao lidos pelo `code` em `lib/api/errors.ts` (`readApiError`, `hasApiErrorCode`, `apiErrorDetails`). As consultas do PigFi Experience sao por conta (`contractId`) e ficam em `lib/queries/experience.queries.ts` e `learning.queries.ts`; `refreshVaultAccess` rele o acesso dos vaults depois de uma licao ou de um 409.

## Operacoes Stellar

- **Ativacao:** o backend prepara a operacao; o app assina e envia a resposta.
- **Deposito/saque de vault:** o backend gera XDR sem assinatura; o usuario assina pelo fluxo de carteira; o backend submete ou reconcilia.
- **Envio por @ (USDC, EURC e XLM):** o backend so resolve o @ para o endereco; o app confere destino e saldo na rede, assina com o Privy (`buildSignedPayment`) e envia ao Horizon (`submitSignedPayment`), conferindo pelo hash antes de dar erro de rede.
- **Cadastro (BlindPay):** o backend registra a carteira e, quando ela ainda nao aceita a moeda da BlindPay, devolve o XDR da trustline; o app pede a biometria, assina e o backend submete.
- **Saque (Depositar e sacar):** depois da biometria, o backend prepara o XDR, o app assina com o Privy e o backend envia (`POST /ramp/withdrawals/:id/signature`).
- **Deposito da segunda forma do Mexico:** se a carteira ainda nao aceita o dolar digital do parceiro, o backend devolve, antes de criar o pedido, o XDR da autorizacao ja patrocinado (`TRUSTLINE_REQUIRED`); o app pede a biometria, assina, envia (`submitSignedTrustline`, em `lib/api/trustlines.ts`) e cria o deposito de novo.
- **Transferencia USDC:** o app valida conta, trustline, saldo e memo, monta a transacao, solicita assinatura Privy e envia ao Horizon.
- **Historico Stellar:** pagamentos USDC sao consultados no Horizon e combinados com operacoes do backend na interface.
- **Swap:** `lib/stellar/swap.ts` oferece descoberta de caminho e troca XLM/USDC para fluxos que necessitem do ativo.

Valores de contrato com sete casas atomicas sao normalizados em `lib/api/vaults.ts` antes de chegar a interface. `dfTokens` permanece no formato bruto porque representa shares usadas no saque.

## Limites de responsabilidade

O app nao deve:

- armazenar chaves privadas ou credenciais de servidor;
- implementar regras de negocio que precisam ser autoritativas no backend;
- assumir que uma mutacao assincrona foi confirmada antes do status remoto;
- duplicar contratos HTTP diretamente dentro de telas.

O backend nao deve receber chaves privadas. Ele pode preparar XDRs sem assinatura, validar regras, persistir intencoes e reconciliar transacoes.
