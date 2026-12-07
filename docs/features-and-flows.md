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

The same month, the app started serving **Mexico, Argentina and Colombia**, besides Brazil, with **Spanish** as a second language: the country choice on first access, each country's sign-up and the **Sua verificação** screen, with the sign-up status, rejection with resubmission and the information request. Deposits and withdrawals outside Brazil are not in the app yet.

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

**Tap and buttons.** The tap and the notification button (category sent by the backend: "Ver carteira", "Ver no histórico", "Resgatar"...) open the internal route in `data.url`, only after the session is unlocked. With the app open, the banner shows and a transaction push refreshes balances and history. The tap on a sign-up notification opens Sua verificação; the approval one opens Depositar or Sacar when the person had tried one of them before signing up (`lib/notifications/responses.ts`).

**Sign-out.** The device leaves the account's push before the Privy logout.

## Country and language

Screens in `app/country`, over the tabs, and copy in the `locale` namespace. Visual reference: Figma, screens 48 (first access) and 49 (Preferences).

**First access.** "Onde você mora?" (where do you live) shows once per account, right after login and before Home (`components/country/CountryGate.tsx`): Brazil, Mexico, Argentina or Colombia. People living elsewhere see that PigFi is not available there yet and go back to the list. The choice is required. The next screen is the language, already on the one suggested for the country (Spanish in Mexico, Argentina and Colombia); the selector at the top of the first screen changes the language beforehand. Signing out and in again does not ask again, and another account on the same device picks its own. The notifications pre-prompt waits for this choice.

**Language.** Brazilian Portuguese and Spanish (`lib/i18n`). Until the person chooses, the device language applies: Spanish for any Spanish variant, Portuguese for everything else. The change applies at once and belongs to the device, not the account. Copy missing in Spanish shows in Portuguese, never as the key.

**Preferences.** "País onde você mora" (country) and "Idioma" (language). With an approved or in-review sign-up, moving to another country asks for confirmation: the new country needs its own sign-up, and balance and piggies stay the same.

Stored in `lib/stores/locale.store.ts` (AsyncStorage): the chosen language and the country of each account that signed in on the device, by user id.

## Sign-up

BlindPay sign-up for people who will deposit and withdraw. Screens live in `app/kyc`, over the tabs, and copy in the `kyc` namespace, with what each country changes in `kyc-mx`, `kyc-ar` and `kyc-co` (`useKycTranslation`, in `hooks/use-kyc-country.ts`). The sign-up is the one for the account's country (`lib/kyc/country.ts`); Colombia uses BlindPay's enhanced sign-up (`enhanced`), with the Comprovantes (proofs) step. Visual reference: Figma › Carteira · Cadastro Pix (novo).

**Entry.** Depositar and Sacar, in the Wallet, open the `components/wallet/PixRampSheet.tsx` sheet. With the sign-up cleared in Brazil, it opens the Pix deposit or withdrawal. Otherwise it shows the country's method locked and, below it, the sign-up status with the next step: start or continue the sign-up, see Sua verificação, resubmit what was rejected or answer the information request. Outside Brazil, an approved account sees the country's method as "Em breve" (coming soon) until that country's deposit and withdrawal arrive. The old account-deletion selector follows the same rule (`hooks/use-pix-ramp-gate.ts`).

**Steps.**

1. **Seus dados (personal data):** name (and email, when the login does not provide one), tax ID (CPF in Brazil, CURP in Mexico, CUIL in Argentina, cédula number in Colombia), date of birth (18 or older only) and address. In Brazil, the address comes from the CEP through ViaCEP, with manual entry when the CEP is not found or the lookup fails, and people who do not know their CEP fill in the address without it. Outside Brazil, the address is typed, with a required postal code: 5 digits in Mexico, 4 digits or the CPA (C1043AAZ) in Argentina and 6 digits in Colombia. State and city are always picked from searchable lists, never typed, with the official lists shipped in the app (`lib/kyc/places.ts`): IBGE in Brazil, INEGI in Mexico, Georef in Argentina and DANE's DIVIPOLA in Colombia.
2. **Document and selfie:** in Brazil, RG, CNH or passport; in Mexico, INE, driver's license or passport; in Argentina, DNI, driver's license or passport; in Colombia, citizenship ID, foreigner ID or passport (BlindPay does not accept Colombian driver's licenses). Only the passport's photo page. The app's own camera (`expo-camera`, no microphone and no gallery), with a frame; the photo is cropped to the frame and downsized to fit the server limit. RG and CNH can also go as the PDF of the gov.br digital version, which counts as front and back (up to 3 MB). Each photo is checked before it goes; once confirmed, it is uploaded right away (`POST /ramp/upload`) and removed from the device.
3. **Comprovantes (proofs, Colombia only):** proof of address, with its type and a photo or PDF; source of funds, with a proof; and purpose of use ("Outro" asks for an explanation). The file is uploaded as soon as it is picked; above 3 MB, it leaves the device at once and the person sees a warning (`lib/kyc/proof-files.ts`).
4. **Withdrawal account** (`lib/kyc/bank-account.ts`): the Pix key in Brazil (the sign-up CPF, email, phone or random key); the 18-digit CLABE, with its check digit, in Mexico; the 22-digit CBU or CVU, or the alias, in Argentina; and, in Colombia, the bank from a searchable list, the type (savings or checking) and the number. Outside Brazil, the holder is the sign-up name, and BlindPay checks the account on submission.
5. **Review and submit:** summary with "Editar" on each block and the BlindPay terms, on its page opened inside the app; the acceptance covers a single submission.

**Submission** (`lib/kyc/submit.ts`), in steps: the BlindPay registration (created or, if rejected, redone with `resubmit`), the withdrawal account and the Stellar wallet. Each step first checks whether it is already done: stopping midway (no internet, app closed, biometrics cancelled) and retrying continues from what was missing, without duplicates. In Brazil, without a CEP, the app looks it up by address on ViaCEP before submitting; when unsure, submission stops and asks the person to check the street and neighborhood or enter the CEP. When the wallet does not yet accept the BlindPay asset, the app asks for biometrics and signs the authorization on the device. The Enviado screen shows progress and, with notifications off, the invitation to turn them on.

**Draft** (`lib/stores/kyc-draft.store.ts`). What was filled in lives in SecureStore, owned by the account: another account never reads it. The draft belongs to one country: opening the sign-up in another country removes the previous one. "Continuar de onde parei" resumes at the missing screen (`hooks/use-kyc-flow.ts`). For photos and files, the draft keeps only the links returned by the server; for the last submission, a snapshot, so the resubmission review can show what changed. It is removed when the status comes back approved, on sign-out and on account deletion.

## Sua verificação (sign-up status)

Sign-up status (`lib/kyc/situation.ts`, read by `hooks/use-kyc-situation.ts`): none, half done, in review, approved, rejected or with an information request. It comes from the BlindPay registration, its status and the draft on the device, for the country of the existing registration or, without one, the account's. Visual reference: Figma, screens 43 to 47.

**Where it shows.**

- The Sua verificação screen (`app/verification.tsx`), over the tabs, with the progress (Enviado, Em análise, Resultado). Opened from the Profile, the Wallet card, the Home row and the tap on a sign-up notification. Without a sign-up, or with a half-done one, it leads to the sign-up.
- Card at the top of the Wallet and row on Home, while the status lasts. Approval shows only once, in the first place the person sees it, and only to people who were waiting for approval on this device.
- Profile, and Depositar and Sacar (Sign-up section, Entry).

When approved, the button follows the action the person tried before signing up, Depositar or Sacar; without one, "Depositar agora".

**Rejection** (`lib/kyc/rejection.ts`). The reason comes only from the code of each warning BlindPay sends with the rejection (its verification provider's list), never from the message, which is in English. Three cases:

- items to fix (the document photo, the selfie, the tax ID or the proof of address): only those are resubmitted;
- final rejection (fraud, tampering, sanctions, duplicate sign-up, under 18 and others): no resubmission, with the method unavailable and support;
- unknown reason, or no code: the whole sign-up is reviewed and resubmitted.

**Resubmission** (`lib/kyc/resend.ts`). Each item's screens open over Sua verificação; the X and back return to it. At the end, the review marks what changed since the last submission (`lib/kyc/sent.ts`) and asks for the terms again: BlindPay's `resubmit` sends the whole sign-up. The warning rarely says which side of the document had the problem; without it, front and back both go.

**Information request** (`lib/kyc/rfi.ts`). BlindPay's compliance asks again for one or more items, with a deadline: with deposits and withdrawals suspended until the answer, or with them active. Sua verificação lists what was requested, and "Responder" opens the answer (`app/info-request.tsx`): the request is read again on opening (`GET /ramp/receiver/rfi`), each section comes with its fields (list, text, photo or PDF) and everything goes at once (`POST /ramp/receiver/rfi`). BlindPay's copy is in English: the proof of address and the occupation have the app's copy, and the rest shows as received. Text outside the requested format is flagged in the field before submission, and the screen scrolls to the first field with a warning. Once answered, the sign-up goes back to in review, with the answer date; answered on another device, BlindPay marks the request as submitted and the app shows the same.

**Support.** Rejection and the unavailable method show "Fale com o atendimento" (talk to support), which opens the PigFi conversation on WhatsApp (`lib/support.ts`).

**Notices on the device** (`lib/stores/kyc-notice.store.ts`, AsyncStorage, per account): whether the approval notice is still due, the action tried before signing up and the dates of the last resubmission and the last answer (the server keeps only the first submission's date). Nothing from the sign-up itself; removed on account deletion.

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
