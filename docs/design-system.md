# PigFi Design System

> Portuguese version: [design-system.pt-BR.md](design-system.pt-BR.md)

The source of truth is `constants/theme.ts`. Shared components live in `components/ui` and `components/layout`.

## Foundations

- Dark-only interface with `Colors.background`, `card`, `surface`, `surface2`, `muted` and `border`.
- Accent roles: `primary`, `secondary`, `accent`, `gold`, `neonOrange`, `success` and `destructive`.
- Shared gradients: `Gradients.primary`, `hot`, `gold` and `card`.
- Radius scale: `12`, `14`, `16` and pill (`9999`).
- Spacing follows a 4 px base scale; screen content defaults to 24 px in `ScreenContainer`.
- Nunito is loaded from `@expo-google-fonts/nunito` in weights 400 through 900.

Always import tokens instead of duplicating values:

```tsx
import { Accent, Colors, Font, FontSize, Gradients, Radius, Spacing } from '@/constants/theme';
```

## Typography

| Token | Size | Typical use |
| --- | ---: | --- |
| `FontSize.display` | 35 | Primary page title |
| `FontSize.displaySm` | 28 | Compact page title |
| `FontSize.heading` | 24 | Section heading |
| `FontSize.subheading` | 18 | Card heading |
| `FontSize.body` | 16 | Primary content |
| `FontSize.bodySmall` | 14 | Supporting content |
| `FontSize.label` | 12 | Labels and metadata |

Use `Font.regular`, `semiBold`, `bold`, `extraBold` and `black`. Do not reference local font files directly.

## Public components

| Component | Contract |
| --- | --- |
| `Button` | Variants `primary`, `gold`, `ghost`, `secondary`, `destructive`; sizes `sm`, `md`, `lg` |
| `Card` | Variants `default`, `flat`, `elevated` |
| `Input` | Default and `glass` presentation |
| `Badge` | `destaque`, `conquista`, `sucesso`, `erro`, `info`, `muted` |
| `GradientText` | Semantic accent fallback; currently renders solid color for runtime stability |
| `PressableScale` | Scale feedback and optional global click sound |
| `ScreenContainer` | Safe-area wrapper with scrollable/non-scrollable modes |

Use the exported component before creating a screen-local alternative. Add a new variant only when it represents a repeated semantic role.

## Design system V2

New screens use `components/v2` (exported from `components/v2/index.ts`), with the V2 Figma file as the source of truth.

| Component | Contract |
| --- | --- |
| `Button3D` | 3D key with no press-down animation; sizes include `card` (16 text) for buttons inside cards and scenes; the label shrinks down to 80% when it does not fit; below that it is still cut, on a single line (to never cut, `FitText`) |
| `V2Sheet` | Default bottom sheet for V2 screens |
| `StepHeader` | Step header: back, close, step name and progress bar; the name uses `FitText` |
| `V2TextField`, `V2SelectField` | Text field with label, helper and error, and a select field that opens a list. With `FieldRevealContext`, the screen scrolls the focused field above the footer. The chosen value uses `FitText` |
| `FitText` | Text that is never cut or ellipsized: on one line, it shrinks down to 80% to fit; if it still does not fit, it goes back to full size and wraps. For text whose length changes with the language or the device font size |
| `BottomBar` | Footer with the main button and the fade over the end of the scroll (`BOTTOM_BAR_FADE`) |
| `V2Dialog` | V2 dialog with title, text and buttons; tapping outside and Android back close it |
| `V2Switch` | On/off row in the Profile list pattern (optional icon seal, label, one-line caption, key on the right), used inside a `ListCard`; the whole row is the touch target. Figma `v2/Interruptor` and `v2/Chave`. Not the native Switch, so it looks the same on iOS and Android |
| `V2Icon` | V2 icons (Lucide in Figma) |
| `ScreenGlow`, `CardGlow`, `CircleGlow` | Screen, card and round background glows |
| `components/v2/experience` | User Level: `LevelCard`, `LevelAvatar`, `LevelDots`, `XpBar`, `XpGainPill`, `DailyRewardCard`, `TierJourney`, `TierLevelsSheet`, `XpWaysCard` and the `LevelUpScene` scene |
| `components/v2/trail` | Trail V2: `TrailPath`, `TrailNode`, `TrailLevelCard`, `TrailModuleCard`, `DictionaryShortcut`, `DictionarySheet` |
| `components/v2/lesson` | Lesson: frame, steps, questions, completions and each screen's visuals |
| `components/profile/UsernameSheet`, `components/wallet/SendSheet` | @ creation and sending by @, on `V2Sheet`, reusing the Save sheet parts (amount field, notices and summary) |
| `components/guardar` | Piggies: `PiggyCard` (including locked and pending steps), `PiggySections` ("Pra liberar") and the `PiggyUnlockScene` scene |
| `components/kyc` | Sign-up: `KycScreen` (screen frame with step header, scrolling to the focused field and a footer that follows the keyboard through `hooks/use-keyboard-height.tsx`), `KycStages`, `KycPickerScreen` (searchable list), `CameraFrame`, `DocumentArt`, `KycChecklist`, `KycNotice`, `KycFileField` (photo or PDF, uploaded when picked) and `KycRadioList` (single choice); in Sua verificação, `KycSituationCard` (Wallet card and Home row), `KycTimeline` (progress), `KycRejectionParts` and `KycRfiParts` |
| `components/country` | Country and language: `LocaleScreen` (screen frame), `ChoiceOption`, `CountryFlag` (Figma flags as SVG), `LanguageChip` and `BackNotice` ("De volta", at the top of the Wallet) |
| `components/wallet/PixRampSheet` | Entry to Depositar and Sacar: with the sign-up approved, it opens the country's; without it, the country's method locked with the sign-up status and the next step |
| `components/wallet/deposit` | Depositar: `DepositSheet` (amount, quote, each method's instructions and tracking), `DepositParts` (screen parts and the status badge following the color rule) and `BankPageModal` (the PSE bank page inside the app) |
| `components/wallet/withdraw` | Sacar: `WithdrawSheet` and `WithdrawMethodSheet` (in Pro, the country's method or another wallet) |
| `components/wallet/RouteCompare` | Mexico's two methods side by side |
| `components/extra-step` | Mexico's extra step: `ExtraStepParts`, shaped like the sign-up parts (step header, badge, numbered rows and note) |

Celebration scenes (`LevelUpScene`, `PiggyUnlockScene`) are mounted in the tabs layout and requested through an in-memory store; they use `Confetti` and take the full screen (`Dimensions.get('screen')`) so the Modal does not jump on Android.

All app copy goes through i18next (`useTranslation`, `lib/i18n/locales`), with typed keys, in Brazilian Portuguese and Spanish; outside components, `i18next.t` with the namespace, read at the moment of use. Copy that differs between Lite and Pro comes from `lib/copy/terms.ts`, which reads the language's file; Lite uses no crypto terms. In the sign-up, what changes per country lives in `kyc-mx`, `kyc-ar` and `kyc-co`, read together with `kyc` by `useKycTranslation`. Depositar and Sacar live in `ramp`, and Mexico's extra step in `extra-step`. The dollar follows Figma ("$1,234.56") in any language; percentages and dates follow the language and the country (`lib/i18n/format.ts`), and the zero in amount fields follows the language's decimal separator ("0,00" or "0.00"). The sheets' "Close" and "Back" (`V2Sheet`) follow the language for screen readers. Text is never cut: whatever may not fit uses `FitText`.

## Interaction and feedback

- `PressableScale` provides press animation and sound.
- Navigation and important outcomes may add haptic feedback.
- `useSound` centralizes sound playback and respects the persisted mute setting.
- Reanimated is used for richer mascot, celebration and lesson animations.
- Feedback must not rely on sound, color or animation alone; keep a visible text/state change.

## Layout rules

- Use `ScreenContainer` for standard screens.
- Respect safe areas and leave space for the floating bottom tab bar.
- Use spacing tokens for reusable components; isolated artwork may use explicit values.
- Keep financial values and operation status visually distinct from decorative content.
- Use plain user language and avoid exposing blockchain jargon in primary UI copy.

## Accessibility and maintenance

- Provide labels for icon-only actions.
- Preserve readable contrast on dark surfaces.
- Use disabled/loading states for asynchronous actions.
- Do not indicate operation success before remote confirmation.
- Update `constants/theme.ts`, this document and both language versions together when the public token/component contract changes.
