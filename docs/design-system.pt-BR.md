# Design System PigFi

> English version: [design-system.md](design-system.md)

A fonte de verdade e `constants/theme.ts`. Componentes compartilhados ficam em `components/ui` e `components/layout`.

## Fundamentos

- Interface somente escura com `Colors.background`, `card`, `surface`, `surface2`, `muted` e `border`.
- Papeis de destaque: `primary`, `secondary`, `accent`, `gold`, `neonOrange`, `success` e `destructive`.
- Gradientes compartilhados: `Gradients.primary`, `hot`, `gold` e `card`.
- Escala de raios: `12`, `14`, `16` e pill (`9999`).
- Espacamento baseado em 4 px; o conteudo de tela usa 24 px por padrao no `ScreenContainer`.
- Nunito e carregada por `@expo-google-fonts/nunito` nos pesos de 400 a 900.

Importe tokens em vez de duplicar valores:

```tsx
import { Accent, Colors, Font, FontSize, Gradients, Radius, Spacing } from '@/constants/theme';
```

## Tipografia

| Token | Tamanho | Uso comum |
| --- | ---: | --- |
| `FontSize.display` | 35 | Titulo principal da pagina |
| `FontSize.displaySm` | 28 | Titulo compacto |
| `FontSize.heading` | 24 | Titulo de secao |
| `FontSize.subheading` | 18 | Titulo de card |
| `FontSize.body` | 16 | Conteudo principal |
| `FontSize.bodySmall` | 14 | Conteudo de apoio |
| `FontSize.label` | 12 | Labels e metadados |

Use `Font.regular`, `semiBold`, `bold`, `extraBold` e `black`. Nao referencie arquivos locais de fonte diretamente.

## Componentes publicos

| Componente | Contrato |
| --- | --- |
| `Button` | Variantes `primary`, `gold`, `ghost`, `secondary`, `destructive`; tamanhos `sm`, `md`, `lg` |
| `Card` | Variantes `default`, `flat`, `elevated` |
| `Input` | Apresentacao padrao e `glass` |
| `Badge` | `destaque`, `conquista`, `sucesso`, `erro`, `info`, `muted` |
| `GradientText` | Fallback semantico de destaque; atualmente usa cor solida por estabilidade |
| `PressableScale` | Animacao de toque e som global opcional |
| `ScreenContainer` | Safe area com modos rolavel e fixo |

Use o componente exportado antes de criar uma alternativa local na tela. Adicione variantes somente quando representarem um papel semantico repetido.

## Design system V2

As telas novas usam `components/v2` (exportado por `components/v2/index.ts`), com o Figma V2 como fonte de verdade.

| Componente | Contrato |
| --- | --- |
| `Button3D` | Tecla 3D sem animacao de afundar; tamanhos inclusive `card` (texto 16) para botoes dentro de cards e cenas; o texto encolhe ate 80% quando nao cabe; abaixo disso ainda corta, numa linha so (para nunca cortar, o `FitText`) |
| `V2Sheet` | Folha inferior padrao das telas V2 |
| `StepHeader` | Cabecalho de etapa: voltar, fechar, nome da etapa e barra de progresso; o nome usa o `FitText` |
| `V2TextField`, `V2SelectField` | Campo de texto com rotulo, apoio e erro, e campo de escolha que abre uma lista. Com `FieldRevealContext`, a tela rola o campo em foco para cima do rodape. O valor escolhido usa o `FitText` |
| `FitText` | Texto que nunca e cortado nem ganha reticencias: numa linha, diminui ate 80% para caber; se nem assim couber, volta ao tamanho cheio e quebra a linha. Para texto que muda de tamanho com o idioma ou com a fonte do aparelho |
| `BottomBar` | Rodape com o botao principal e o degrade sobre o fim da rolagem (`BOTTOM_BAR_FADE`) |
| `V2Dialog` | Dialogo V2 com titulo, texto e botoes; toque fora e voltar do Android fecham |
| `V2Switch` | Linha liga/desliga no padrao das listas do Perfil (selo com icone opcional, rotulo, apoio de uma linha e a chave a direita), dentro de um `ListCard`; a linha inteira e o toque. Figma `v2/Interruptor` e `v2/Chave`. Nao e o Switch nativo, para ter o mesmo desenho no iOS e no Android |
| `V2Icon` | Icones do V2 (Lucide no Figma) |
| `ScreenGlow`, `CardGlow`, `CircleGlow` | Brilhos de fundo de tela, de card e redondo |
| `components/v2/experience` | Nivel de Usuario: `LevelCard`, `LevelAvatar`, `LevelDots`, `XpBar`, `XpGainPill`, `DailyRewardCard`, `TierJourney`, `TierLevelsSheet`, `XpWaysCard` e a cena `LevelUpScene` |
| `components/v2/trail` | Trilha V2: `TrailPath`, `TrailNode`, `TrailLevelCard`, `TrailModuleCard`, `DictionaryShortcut`, `DictionarySheet` |
| `components/v2/lesson` | Licao: moldura, passos, perguntas, conclusoes e os visuais de cada tela |
| `components/profile/UsernameSheet`, `components/wallet/SendSheet` | Criacao do @ e envio por @, sobre o `V2Sheet`, reaproveitando as pecas dos sheets de Guardar (campo de valor, avisos e resumo) |
| `components/guardar` | Porquinhos: `PiggyCard` (inclusive bloqueado e com passos pendentes), `PiggySections` ("Pra liberar") e a cena `PiggyUnlockScene` |
| `components/kyc` | Cadastro: `KycScreen` (moldura das telas, com cabecalho de etapa, rolagem ate o campo em foco e rodape que acompanha o teclado pelo `hooks/use-keyboard-height.tsx`), `KycStages`, `KycPickerScreen` (lista com busca), `CameraFrame`, `DocumentArt`, `KycChecklist`, `KycNotice`, `KycFileField` (foto ou PDF, enviado ao escolher) e `KycRadioList` (escolha de uma opcao); na Sua verificacao, `KycSituationCard` (cartao da Carteira e linha da Home), `KycTimeline` (andamento), `KycRejectionParts` e `KycRfiParts` |
| `components/country` | Pais e idioma: `LocaleScreen` (moldura das telas), `ChoiceOption`, `CountryFlag` (bandeiras do Figma em SVG), `LanguageChip` e `BackNotice` ("De volta", no topo da Carteira) |
| `components/wallet/PixRampSheet` | Entrada do Depositar e do Sacar: com o cadastro aprovado, abre o do pais; sem ele, o metodo do pais travado com a situacao do cadastro e o proximo passo |
| `components/wallet/deposit` | Depositar: `DepositSheet` (valor, cotacao, instrucoes de cada forma e acompanhamento), `DepositParts` (pecas das telas e o selo da situacao pela regra das cores) e `BankPageModal` (a pagina do banco do PSE dentro do app) |
| `components/wallet/withdraw` | Sacar: `WithdrawSheet` e `WithdrawMethodSheet` (no Pro, a forma do pais ou outra carteira) |
| `components/wallet/RouteCompare` | As duas formas do Mexico lado a lado |
| `components/extra-step` | Passo extra do Mexico: `ExtraStepParts`, no molde das pecas do cadastro (cabecalho de etapa, selo, linhas numeradas e nota) |

Cenas de celebracao (`LevelUpScene`, `PiggyUnlockScene`) ficam montadas no layout das abas e sao pedidas por uma store em memoria; usam `Confetti` e ocupam a tela inteira (`Dimensions.get('screen')`) para o Modal nao saltar no Android.

Todo texto do app vai pelo i18next (`useTranslation`, `lib/i18n/locales`), com chaves tipadas, em portugues do Brasil e em espanhol; fora de componente, `i18next.t` com o namespace, lido na hora do uso. Texto que muda entre Lite e Pro sai de `lib/copy/terms.ts`, que le o arquivo do idioma; o Lite nao usa termo cripto. No cadastro, o que muda por pais fica em `kyc-mx`, `kyc-ar` e `kyc-co`, lidos junto do `kyc` por `useKycTranslation`. Depositar e Sacar ficam em `ramp`, e o passo extra do Mexico em `extra-step`. O dolar segue o Figma ("$1,234.56") em qualquer idioma; porcentagens e datas seguem o idioma e o pais (`lib/i18n/format.ts`), e o zero dos campos de valor, o separador do idioma ("0,00" ou "0.00"). O "Fechar" e o "Voltar" das janelas (`V2Sheet`), para o leitor de tela, seguem o idioma. Texto nunca e cortado: o que pode nao caber usa o `FitText`.

## Interacao e feedback

- `PressableScale` fornece animacao de toque e som.
- Navegacao e resultados importantes podem adicionar feedback haptico.
- `useSound` centraliza sons e respeita a preferencia persistida de silencio.
- Reanimated e usado em animacoes mais ricas do mascote, celebracoes e licoes.
- O feedback nao pode depender apenas de som, cor ou animacao; mantenha texto ou estado visivel.

## Regras de layout

- Use `ScreenContainer` nas telas padrao.
- Respeite safe areas e reserve espaco para a barra inferior flutuante.
- Use tokens de espacamento em componentes reutilizaveis; artes isoladas podem usar valores explicitos.
- Diferencie valores financeiros e status de operacao do conteudo decorativo.
- Use linguagem simples e evite jargao blockchain no texto principal da interface.

## Acessibilidade e manutencao

- Forneca labels para acoes apenas com icone.
- Preserve contraste legivel nas superficies escuras.
- Use estados desabilitado e carregando em acoes assincronas.
- Nao indique sucesso antes da confirmacao remota da operacao.
- Atualize `constants/theme.ts`, este documento e as duas versoes de idioma quando o contrato publico de tokens/componentes mudar.
