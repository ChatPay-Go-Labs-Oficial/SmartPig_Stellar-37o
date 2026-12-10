# Application Architecture

> Portuguese version: [architecture.pt-BR.md](architecture.pt-BR.md)

This document describes the architecture implemented in the mobile application. The backend has its own lifecycle and documentation.

## Principles

1. The interface presents financial concepts without exposing blockchain complexity to the user.
2. Authentication, signing, local persistence and remote data remain in separate layers.
3. The backend orchestrates business resources; Stellar operations that require custody remain user-signed.
4. Remote data uses TanStack Query. Persistent local state uses Zustand.
5. `constants/theme.ts` is the source of truth for shared visual tokens.

## Layers

| Layer | Main directories | Responsibility |
| --- | --- | --- |
| Routes | `app/` | Screens, layouts and flow composition |
| Components | `components/ui`, `components/layout`, `components/v2` | Reusable UI and screen structure; `components/v2` is the V2 design system |
| Queries | `lib/queries` | Cache, polling, invalidation and mutations |
| API | `lib/api` | HTTP contracts and Axios client |
| Stellar | `lib/stellar` | Configuration, signing, transfers and swaps |
| Local state | `lib/stores` | Session, mode, preferences, ramp state and pending scenes |
| Content | `constants`, `lib/copy` | Theme, flashcards, trail milestones, Lite/Pro terms, piggy risks and details, and the account-deletion blockers; what lives in `lib/copy` comes out in the app language |
| Copy | `lib/i18n` | i18next: copy by language and namespace, in Brazilian Portuguese and Spanish (Portuguese covers whatever Spanish lacks), with keys typed from Portuguese. It covers the whole app except the Trail lessons and the flashcards. Percentages and dates follow the language and the country (`lib/i18n/format.ts`); Lite/Pro terms live in one file per language (`locales/<language>/terms.ts`), read by `lib/copy/terms.ts` |
| Sign-up | `lib/kyc` | Sign-up in the 4 countries: validation, Mexico's name checked against the CURP, postal code (CEP), states and cities from official lists, document and proof files, withdrawal account and submission; sign-up status, rejection, resubmission and information request |
| Country | `lib/locale` | Served countries, suggested language for each and flags |
| Deposit and withdraw | `lib/ramp`, `lib/extra-step` | Each country's methods and the choice between them, amounts in the country's format, the account that receives withdrawals, Colombia's PSE and the screens of Mexico's extra step |

## Providers and initialization

`app/_layout.tsx` initializes:

- polyfills before SDKs that depend on web or crypto APIs;
- app copy (`lib/i18n`, imported at the top), ready before the first screen, with `intl-pluralrules` for plurals on Hermes;
- global audio mode with `expo-audio`;
- Nunito fonts;
- `PrivyProvider` for authentication and the embedded wallet;
- `QueryClientProvider` for remote state;
- `AppGate`, which waits for Privy and Zustand hydration before redirecting;
- removal of the old sign-up draft and of the old Etherfuse screens' storage, which lived in AsyncStorage (`dropLegacyStorage`);
- `CountryGate`, which opens "Onde você mora?" once per account, right after login and with the session ready;
- `NotificationsGate` (push): device registration after sign-in, with the app language (again on each change), notification taps and buttons (navigates only once the `AppGate` stops covering the app: `router.navigate` with the anchor inside the tabs, `router.dismissTo` over them, so a tab never opens twice) and the permission pre-prompt, shown when the app opens, on the Home, after the opening and with no window holding it: every window that can be open on the Home (gift claim and the deposit after it, the account-deletion withdrawal, which holds it for the rest of that session, level up, unlocked piggy, the Home's Evolução! and the wait for its decision) holds it with `useHoldNotificationsPrompt` while open. It skips the opening in which the account was created (sign-up: `isNewUser` from the backend login) and waits for the next one: a new app start, or coming back after 30 minutes away. In return, the windows that open on their own (the Home's Evolução!, level up) wait until the pre-prompt has finished closing, system dialog included (`promptOnScreen`): on iOS a Modal opened while another is still closing does not show. The system dialog runs inside the native-picker guard, so coming back from it does not ask for biometrics again (Android). Handler, Android channels and notification buttons (categories) are configured at module load (`lib/notifications/setup.ts`, ids in `lib/notifications/config.ts`); channel names and buttons follow the app language and are registered again by `NotificationsGate` on each change (`registerNotificationTexts`). Not mounted on web.

The Privy token provider is registered in `lib/api/token.ts` and used by the HTTP client. The hash-signing provider is registered in `lib/stellar/signer.ts` for Stellar operations.

## Routes

| Group | Routes | Purpose |
| --- | --- | --- |
| Authentication | `app/(auth)` and `app/oauth/callback.tsx` | Social, email and passkey login plus wallet-flow compatibility |
| Main | `app/(tabs)` | Home, Save, Wallet, Trail (with Your level) and Profile |
| Lesson | `app/learning/[moduleKey].tsx` | Trail V2 lesson, over the tabs |
| Vault | `app/vault/[id]` | Details, deposits and withdrawals |
| Sign-up | `app/kyc` | BlindPay sign-up, over the tabs: personal data, document and selfie, proofs (Colombia only), withdrawal account, review and submit; also the resubmission screens |
| Sua verificação | `app/verification.tsx`, `app/info-request.tsx` | Sign-up status and the answer to an information request, over the tabs |
| Country and language | `app/country` | First-access choice and changes from Preferences, over the tabs |
| Extra step | `app/extra-step` | Extra sign-up for Mexico's second method, over the tabs: tax details, proof of address, selfie on the partner's page, status and fixing a rejected name and RFC |
| Content | `app/education.tsx`, `app/pigs.tsx` | Education and mascot evolution |

## State and persistence

| Store | Persistence | Content |
| --- | --- | --- |
| `auth.store.ts` | AsyncStorage | Public session IDs, wallet, activation and last displayed level |
| `app-mode.store.ts` | AsyncStorage | Lite/Pro mode and last change date, reconciled with the backend |
| `contacts.store.ts` | AsyncStorage | Saved contacts for sending by @ (only @ and name), per account; erased on sign-out |
| `level-up.store.ts`, `piggy-unlock.store.ts` | Memory | Level-up and unlocked-piggy scene requested and not yet shown |
| `settings.store.ts` | AsyncStorage | Preferences such as muted audio |
| `notifications.store.ts` | AsyncStorage (only whether the pre-prompt was answered) | Push permission, pending route from a tapped notification, windows holding the pre-prompt (`holds`), whether it is on screen, closing or with the system dialog open (`promptOnScreen`) and whether the account was created during this opening (`newAccount`, not persisted); the last device registration lives in SecureStore and is removed on sign-out and account deletion |
| `kyc-draft.store.ts` | SecureStore, owned by the account (no Zustand persist; writes wait for typing to stop) | Sign-up draft, one per country: data, chosen document, links of uploaded photos and proofs, withdrawal account, terms acceptance and a snapshot of the last submission; removed on approval, sign-out and account deletion |
| `kyc-notice.store.ts` | AsyncStorage, per account and country (the tried action, per account) | Sign-up notices: whether the approval notice is still due, the action tried before signing up and the dates of the last resubmission and the last answer to an information request; removed on account deletion |
| `locale.store.ts` | AsyncStorage | Chosen language (per device; without a choice, it follows the device) and the country of each account that signed in on the device, by user id |
| `extra-step.store.ts` | SecureStore, owned by the account | Draft of Mexico's extra step (RFC, occupation and the proof's link) and the way back to Depositar or Sacar; removed on approval, on a final rejection, on sign-out and on account deletion |
| `pix.store.ts`, `ui.store.ts` | Interface state | Temporary presentation and flow data |

XP, level and lesson progress are not stored on the device: they come from the backend (`lib/api/experience.ts`, `lib/api/learning.ts`). The v1 trail local progress was removed; its old key is erased on sign-out and on account deletion.

AsyncStorage is not a secure vault. Tokens, documents, private keys and secrets must not be added to these stores.

## Remote data

The standard flow is:

```text
Screen -> hook in lib/queries -> function in lib/api -> backend
```

Queries define cache keys by domain. Vault deposits and withdrawals in intermediate states are polled every five seconds until `CONFIRMED` or `FAILED`; Depositar and Sacar ones (`lib/queries/ramp.queries.ts`), every four seconds until a final state. What each country offers (`GET /ramp/capabilities`) is cached for one minute: the configuration changes without a new app version. Mutations invalidate related lists after success.

API errors are read by `code` in `lib/api/errors.ts` (`readApiError`, `hasApiErrorCode`, `apiErrorDetails`). PigFi Experience queries are per account (`contractId`) and live in `lib/queries/experience.queries.ts` and `learning.queries.ts`; `refreshVaultAccess` refetches vault access after a lesson or a 409.

## Stellar operations

- **Activation:** the backend prepares the operation; the app signs and submits the response.
- **Vault deposit/withdrawal:** the backend generates an unsigned XDR; the user signs through the wallet flow; the backend submits or reconciles it.
- **Send by @ (USDC, EURC and XLM):** the backend only resolves the @ to the address; the app checks destination and balance on the network, signs with Privy (`buildSignedPayment`) and submits to Horizon (`submitSignedPayment`), checking by hash before reporting a network error.
- **Sign-up (BlindPay):** the backend registers the wallet and, when it does not yet accept the BlindPay asset, returns the trustline XDR; the app asks for biometrics, signs and the backend submits.
- **Withdrawal (Depositar and Sacar):** after biometrics, the backend prepares the XDR, the app signs with Privy and the backend submits (`POST /ramp/withdrawals/:id/signature`).
- **Deposit through Mexico's second method:** if the wallet does not yet accept the partner's digital dollar, the backend returns, before creating the order, the authorization XDR already sponsored (`TRUSTLINE_REQUIRED`); the app asks for biometrics, signs, submits (`submitSignedTrustline`, in `lib/api/trustlines.ts`) and creates the deposit again.
- **USDC transfer:** the app validates the account, trustline, balance and memo, builds the transaction, requests a Privy signature and submits it to Horizon.
- **Stellar history:** USDC payments are read from Horizon and combined with backend operations in the UI.
- **Swap:** `lib/stellar/swap.ts` provides path discovery and XLM/USDC swaps for flows that require the asset.

Contract values with seven atomic decimal places are normalized in `lib/api/vaults.ts` before reaching the UI. `dfTokens` remains raw because it represents shares used for withdrawals.

## Responsibility boundaries

The app must not:

- store private keys or server credentials;
- implement business rules that must be authoritative on the backend;
- assume an asynchronous mutation is confirmed before receiving remote status;
- duplicate HTTP contracts directly inside screens.

The backend must not receive private keys. It may prepare unsigned XDRs, validate rules, persist intents and reconcile transactions.
