# Features and Flows

> Portuguese version: [features-and-flows.pt-BR.md](features-and-flows.pt-BR.md)

## Recent evolution

The latest implementations incorporated through June 26, 2026 include:

- social login with Google, email OTP and passkey through Privy;
- local biometric lock when opening the app and returning from the background;
- learning progress per user (now on the backend);
- direct USDC transfers with account and trustline validation;
- history containing Stellar transfers and deposit/withdrawal states;
- a learning trail with lesson player, feedback, XP and sounds;
- audio migration to `expo-audio`;
- redesigned profile, history and financial modals;
- polling and cache invalidation for pending operations;
- Stellar balance normalization and invested-value display.

October 2026 added the **PigFi Experience**: user level and XP from the backend, the daily reward, the Trail V2 with backend-served lessons, and piggy unlocking through the trail in Lite mode.

November 2026 added **push notifications**: the permission pre-prompt, Preferences › Notifications, and the Android channels and notification buttons from the Figma.

December 2026 added the **new Pix sign-up**, in the V2 look, and removed the old form screens.

## Authentication and wallet

1. The user authenticates with Google, an email code or a passkey.
2. Privy restores or creates the embedded Stellar wallet.
3. The app authenticates the public address with the backend.
4. Public session and account IDs are persisted locally.
5. For already-authenticated sessions, the app requires local biometrics on launch and when returning from the background when the device has enrolled biometrics.
6. When required, the app requests and signs smart-account activation.

Legacy wallet creation and connection screens remain in the authentication group for compatibility, but the current primary flow is Privy-based.

## Vaults, deposits and withdrawals

- The **Invest** tab lists vaults returned by the backend.
- The detail screen reads vault information, APY and wallet balance.
- Deposits and withdrawals create idempotent intents on the backend.
- Withdrawals require local biometrics before creating the intent when the device has enrolled biometrics.
- Returned XDRs are signed on the client without sharing a private key.
- Intermediate operations are polled while awaiting confirmation.
- Underlying balances are converted from Stellar atomic units; withdrawal shares remain raw.

## Username and sending by @

**Username.** On Profile, the "Nome de usuário" row (Account group) opens the @ creation (`components/profile/UsernameSheet.tsx`). The @ has 3 to 20 characters, starts with a letter and only uses lowercase letters, digits, dot and underscore; an invalid format never reaches the backend. Availability is checked with a typing delay and the previous request is cancelled. The @ is permanent: once created it shows on Profile (in the row and below the name) and cannot be changed.

**Send to contacts.** Wallet's Send (Lite) and Transfer (Pro) open the send by @ (`components/wallet/SendSheet.tsx`):

1. without an own @, the app asks to create it first and returns to the send;
2. search by exact @ (`GET /usernames/{username}`), no list or autocomplete; the registered name only shows when verified, otherwise "Usuário PigFi"; never to one's own @;
3. amount and currency (dollar, euro and crypto) only among the currencies the account holds; in Lite, a currency locked by the trail shows a lock; warnings when the recipient does not accept the currency and for insufficient balance;
4. review, biometrics and send: right before signing, the destination account and the balance are read again from the network; success only shows once the transaction is accepted.

With no network response, the app checks by hash and the retry resubmits the same signed transaction, which the network never applies twice. Saved contacts stay only on the device, per account (@ and name, never the address), and are erased on sign-out and account deletion. In Pro, "Transferir para um endereço Stellar" keeps the USDC transfer flow below. Transfers grant no XP.

## USDC transfers

The transfer modal:

- validates Stellar addresses and prevents transfers to the same account;
- accepts up to seven decimal places;
- limits text memos to 28 bytes;
- checks account existence, authorized trustline and available limit;
- checks USDC balance and XLM reserve/fee requirements;
- signs with the Privy wallet and submits to Horizon;
- translates network and Stellar codes into user-friendly errors.

## History

The history screen displays Pix operations, vault deposits and withdrawals, and USDC transfers. Transient and final states must be presented consistently without treating submission as confirmation.

## PigFi Experience: level, trail and piggies

The backend is the source of truth for XP, level, lesson progress and piggy access. The app keeps no learning progress on the device.

**Lite and Pro mode.** The mode belongs to the account: `GET /users/me` at every session start reconciles the device mode with the backend one by "last change wins" (`hooks/use-experience-mode-sync.ts`). Switching in Preferences is queued to the backend. Signing out resets the mode to the default.

**User Level.** Card on Home, the Your level screen (`app/(tabs)/learn/level.tsx`) and the level on Profile. The daily reward grants XP once a day; `409 DAILY_REWARD_ALREADY_CLAIMED` refetches the profile and shows the reward as claimed, with no error. XP only comes from the daily reward, a completed lesson and a completed module: no money action grants XP.

**Trail V2.** `app/(tabs)/learn/index.tsx` shows the lesson path (`GET /learning/modules` and `GET /learning/content`), the Lite unlock milestones (`constants/learning-trail.ts`) and the Dictionary. A lesson opens at `app/learning/[moduleKey].tsx`, over the tabs, resumes from the saved point (`GET /learning/progress`) and records every answer on the backend. `409 LEARNING_CONTENT_VERSION_STALE` reloads the lesson and keeps the step.

**Level up.** When the answer that completes a lesson, or the daily reward, returns a new level, the Evolution! scene shows over the tabs (`LevelUpScene`). The level-up arrives once, in the response that caused it; nothing is stored.

**Piggy eligibility.** Each vault carries an `access` computed by the backend. In Lite, saving into a piggy may require trail lessons:

- a locked piggy stays visible on Save, Home and Wallet, with the lock and the missing lesson;
- Save shows "Pra liberar" with the lessons and a shortcut to the Trail;
- a locked piggy with a balance shows "Passos pendentes": Save disabled, Withdraw enabled;
- `409 VAULT_EDUCATION_LOCKED` on deposit or swap closes the operation and shows what is missing;
- after the unlocking lesson, "Ver o porquinho" opens the Unlocked! scene on that piggy (`PiggyUnlockScene`);
- learning never blocks seeing a balance, withdrawing from a piggy or cashing out, and unlocked by the trail does not mean available: the vault's operational pause still applies.

Without `access` (older backend), the old Pro-only piggy flag applies.

## Notifications

Push through `expo-notifications` and the Expo Push Service. The backend decides what is sent: text, Android channel, button and destination. Visual reference: Figma Components › v2 · Notificações and Prototype v2 › Perfil · Notificações (39a–39g).

**Permission.** The neutral pre-prompt ("Deseja receber as notificações do PigFi?") shows once per device when the app opens, on the Home, after the opening and with nothing else open (gift claim, withdrawal, level up, unlocked piggy, Evolução!), and only while the system has never asked. It does not show in the opening in which the account is created: only from the next one (opening the app again, or coming back after 30 minutes away). Nor in a session in which the person went through the account-deletion withdrawal. The system dialog only shows after "Ativar notificações" (iOS, and Android 13 or newer; older Android grants it by default). "Agora não" and the X do not ask again.

**Preferences › Notifications.** The "Notificações" row shows "Ligadas" or "Desligadas" (this device without permission) and opens `app/(tabs)/profile/notifications.tsx`:

- a card on top only when this device is not receiving: "Ative neste aparelho" (asks the system) or "Bloqueadas nos ajustes" ("Abrir ajustes" opens the app's notification settings directly on Android, the app settings on iOS);
- Alerts (Movimentações, Atualizações do app, Novidades) and Privacy (Mostrar valores: when off, the notification shows neither the amount nor the sender);
- the choices belong to the account and apply to every device (`GET`/`PATCH /notifications/preferences`, optimistic update rolled back on error).

**Android channels**, created at app start, before the permission request: `movimentacoes` (high), `conta` (high), `chama-trilha` (default) and `novidades` (low). A push without a channel falls into `movimentacoes` (`defaultChannel` in app.json).

**Tap and buttons.** The tap and the notification button (category sent by the backend: "Ver carteira", "Ver no histórico", "Resgatar"...) open the internal route in `data.url`, only after the session is unlocked. With the app open, the banner shows and a transaction push refreshes balances and history.

**Sign-out.** The device leaves the account's push before the Privy logout.

## Pix sign-up

BlindPay sign-up for people who will deposit and withdraw through Pix. Screens live in `app/kyc`, over the tabs, and copy in i18next (`lib/i18n`, `kyc` namespace). Visual reference: Figma › Carteira · Cadastro Pix (novo).

**Entry.** Depositar and Sacar open the sign-up for people with no BlindPay registration yet (`hooks/use-pix-ramp-gate.ts`). People already registered go through the old entry, `app/(blindpay-onboarding)`, which leads to the review status, or back to the sign-up when submission stopped before the Pix key or the wallet. The Profile's "Refazer verificação" and the rejected sign-up's "Enviar novamente" also open the sign-up.

**Steps.**

1. **Seus dados (personal data):** name (and email, when the login does not provide one), CPF and date of birth (18 or older only), CEP and address. The address comes from ViaCEP, with manual entry when the CEP is not found or the lookup fails. State and city are picked from searchable lists, never typed: IBGE states and municipalities ship with the app (`lib/kyc/br-places.ts`). People who do not know their CEP fill in the address without it.
2. **Document and selfie:** RG, CNH or passport (only the passport's photo page). The app's own camera (`expo-camera`, no microphone and no gallery), with a frame; the photo is cropped to the frame and downsized to fit the server limit. RG and CNH can also go as the PDF of the gov.br digital version, which counts as front and back (up to 3 MB). Each photo is checked before it goes; once confirmed, it is uploaded right away (`POST /ramp/upload`) and removed from the device.
3. **Pix key** for withdrawals: the sign-up CPF, email, phone or random key.
4. **Review and submit:** summary with "Editar" on each block and the BlindPay terms, on its page opened inside the app; the acceptance covers a single submission.

**Submission** (`lib/kyc/submit.ts`), in steps: the BlindPay registration (created or, if rejected, redone with `resubmit`), the Pix-key bank account and the Stellar wallet. Each step first checks whether it is already done: stopping midway (no internet, app closed, biometrics cancelled) and retrying continues from what was missing, without duplicates. Without a CEP, the app looks it up by address on ViaCEP before submitting; when unsure, submission stops and asks the person to check the street and neighborhood or enter the CEP. When the wallet does not yet accept the BlindPay asset, the app asks for biometrics and signs the authorization on the device. The Enviado screen shows progress and, with notifications off, the invitation to turn them on.

**Draft** (`lib/stores/kyc-draft.store.ts`). What was filled in lives in SecureStore, owned by the account: another account never reads it. "Continuar de onde parei" resumes at the missing screen (`hooks/use-kyc-flow.ts`). For photos and the PDF, the draft keeps only the links returned by the server. It is removed when the status comes back approved, on sign-out and on account deletion.

## Etherfuse and ramp

The app includes screens and contracts for:

- customer creation and lookup;
- KYC forms and document upload through presigned URLs;
- acceptance of terms and agreements;
- bank-account synchronization;
- quote, creation and tracking of on/off-ramp orders;
- trustline creation and off-ramp XDR signing.

The full cycle with third-party DeFindex vaults is not available in the current testnet. This restriction must remain explicit in demonstrations and documentation.

## Visual experience and feedback

- dark theme with pink, purple, orange and gold accents;
- Nunito throughout the application;
- reusable buttons, cards, inputs and badges;
- touch feedback, sounds and animations for navigation, success, errors and evolution;
- an evolving mascot associated with user progress.
