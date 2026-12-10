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

The same month, the app started serving **Mexico, Argentina and Colombia**, besides Brazil, with **Spanish** as a second language: the country choice on first access, each country's sign-up and the **Sua verificação** screen, with the sign-up status, rejection with resubmission and the information request.

Later in December came **Depositar and Sacar in the 4 countries**, replacing the old Pix sheets: amount in dollars, a quote with rate and fees, and each country's method (Pix, SPEI, bank transfer in Argentina and PSE in Colombia). In Mexico, two methods, with the comparison and the extra step for the second one. History now shows each operation's method, each country of the account has its own sign-up, and the old Etherfuse screens are gone.

Also in December, the **whole app** became available in Spanish, except the Trail lessons and the flashcards: entry, Home, Wallet, piggies and risks, Profile, gifts, Your level and the error messages. Percentages and dates follow the language and the country, the risks speak of the chosen country's currency and deposit guarantee fund, and the app got its first automated tests.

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
- The backend sends each piggy's risks as codes and numbers; the wording is the app's, in its language (`lib/copy/disclosures.ts`). Exchange rate and guarantee speak of the chosen country's currency and deposit guarantee fund: reais and FGC in Brazil, pesos and IPAB in Mexico, SEDESA in Argentina and Fogafín in Colombia. The "Atualizado" badge compares the backend data, not the text: changing the language never marks a risk as new.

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

Deposits and withdrawals from Depositar and Sacar (`GET /ramp/transactions`) show each one's method: via Pix, via SPEI, by bank transfer or via PSE. The second filter is the chosen country's method and shows only that country's operations; "Tudo" (all) shows every country's. What is in progress shows in the app color: "Esperando o pagamento" (waiting for payment), "Não confirmado" (withdrawal without the signature) or "Processando". Tapping the row opens the operation's tracking, which ends only with "Fechar" (close).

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

**Android channels**, created at app start, before the permission request: `movimentacoes` (high), `conta` (high), `chama-trilha` (default) and `novidades` (low). A push without a channel falls into `movimentacoes` (`defaultChannel` in app.json). Channel names and descriptions follow the app language.

**Tap and buttons.** The tap and the notification button (category sent by the backend: "Ver carteira", "Ver no histórico", "Resgatar"...) open the internal route in `data.url`, only after the session is unlocked. With the app open, the banner shows and a transaction push refreshes balances and history. The tap on a sign-up notification opens Sua verificação; the approval one opens Depositar or Sacar when the person had tried one of them before signing up (`lib/notifications/responses.ts`). All buttons, including the sign-up ones ("Depositar", "Ver detalhes", "Responder"), follow the app language, and the device is registered with the language, again on each change: sign-up notices arrive in the chosen language.

**Sign-out.** The device leaves the account's push before the Privy logout.

## Country and language

Screens in `app/country`, over the tabs, and copy in the `locale` namespace. Visual reference: Figma, screens 48 (first access) and 49 (Preferences).

**First access.** "Onde você mora?" (where do you live) shows once per account, right after login and before Home (`components/country/CountryGate.tsx`): Brazil, Mexico, Argentina or Colombia. People living elsewhere see that PigFi is not available there yet and go back to the list. The choice is required. The next screen is the language, already on the one suggested for the country (Spanish in Mexico, Argentina and Colombia); the selector at the top of the first screen changes the language beforehand. Signing out and in again does not ask again, and another account on the same device picks its own. The notifications pre-prompt waits for this choice.

**Language.** Brazilian Portuguese and Spanish (`lib/i18n`). Until the person chooses, the device language applies: Spanish for any Spanish variant, Portuguese for everything else. The change applies at once and belongs to the device, not the account. Copy missing in Spanish shows in Portuguese, never as the key. The whole app exists in both languages, except the Trail lessons and the flashcards. The dollar shows as in Figma ("$1,234.56") in any language; percentages use a comma in Portuguese and in Argentina's and Colombia's Spanish and a dot in Mexico's Spanish ("8.4%"), and month names follow the language (`lib/i18n/format.ts`). Local currency follows the country's convention (`lib/ramp/format.ts`). Wallet errors come out in the language the app is in when the error happens.

**Preferences.** "País onde você mora" (country) and "Idioma" (language). Each country of the account has its own sign-up, and the list shows each one's status: Aprovado, Em análise, Incompleto or Ação necessária. Moving to another country warns about what stays behind: a deposit or withdrawal in progress, which continues and is tracked in History, or an approved, in-review or half-done sign-up, which stays saved. Arriving at a country with an approved sign-up shows "De volta" (back) once at the top of the Wallet (`components/country/BackNotice.tsx`). Balance and piggies are the same in every country.

Stored in `lib/stores/locale.store.ts` (AsyncStorage): the chosen language and the country of each account that signed in on the device, by user id.

## Sign-up

BlindPay sign-up for people who will deposit and withdraw. Screens live in `app/kyc`, over the tabs, and copy in the `kyc` namespace, with what each country changes in `kyc-mx`, `kyc-ar` and `kyc-co` (`useKycTranslation`, in `hooks/use-kyc-country.ts`). The sign-up is the one for the chosen country (`lib/kyc/country.ts`), one per country; Colombia uses BlindPay's enhanced sign-up (`enhanced`), with the Comprovantes (proofs) step. Visual reference: Figma › Carteira · Cadastro Pix (novo).

**Entry.** Depositar and Sacar, in the Wallet, open the `components/wallet/PixRampSheet.tsx` sheet. With the sign-up approved, it opens the country's Depositar or Sacar (section Deposit and withdraw). Otherwise it shows the country's method locked and, below it, the sign-up status with the next step: start or continue the sign-up, see Sua verificação, resubmit what was rejected or answer the information request. The account-deletion "Sacar tudo" selector follows the same rule (`hooks/use-pix-ramp-gate.ts`).

**Steps.**

1. **Seus dados (personal data):** name (and email, when the login does not provide one), tax ID (CPF in Brazil, CURP in Mexico, CUIL in Argentina, cédula number in Colombia), date of birth (18 or older only) and address. In Brazil, the address comes from the CEP through ViaCEP, with manual entry when the CEP is not found or the lookup fails, and people who do not know their CEP fill in the address without it. Outside Brazil, the address is typed, with a required postal code: 5 digits in Mexico, 4 digits or the CPA (C1043AAZ) in Argentina and 6 digits in Colombia. State and city are always picked from searchable lists, never typed, with the official lists shipped in the app (`lib/kyc/places.ts`): IBGE in Brazil, INEGI in Mexico, Georef in Argentina and DANE's DIVIPOLA in Colombia. In Mexico, the name follows the CURP: given name(s), first and second surname, with an option for people who have no second surname; the partners get both surnames together. The CURP screen checks the CURP against the name (`lib/kyc/mx-name.ts`, following RENAPO's rules) and does not move on when they do not match: it says when the second surname is missing and has a link to fix the name, which comes back to the CURP. Without this, the extra step's partner would reject the name at the SAT.
2. **Document and selfie:** in Brazil, RG, CNH or passport; in Mexico, INE, driver's license or passport; in Argentina, DNI, driver's license or passport; in Colombia, citizenship ID, foreigner ID or passport (BlindPay does not accept Colombian driver's licenses). Only the passport's photo page. The app's own camera (`expo-camera`, no microphone and no gallery), with a frame; the photo is cropped to the frame and downsized to fit the server limit. RG and CNH can also go as the PDF of the gov.br digital version, which counts as front and back (up to 3 MB). Each photo is checked by the person and, on confirming, goes through a pre-analysis on the server (`POST /ramp/upload/analyze`): good, or no answer within 20 seconds, it goes on; with a point of attention or a problem, the screen shows the warning, and the person takes another or keeps it. Then it is uploaded (`POST /ramp/upload`) and removed from the device.
3. **Comprovantes (proofs, Colombia only):** proof of address, with its type and a photo or PDF; source of funds, with a proof; and purpose of use ("Outro" asks for an explanation). The file is uploaded as soon as it is picked; above 3 MB, it leaves the device at once and the person sees a warning (`lib/kyc/proof-files.ts`).
4. **Withdrawal account** (`lib/kyc/bank-account.ts`): the Pix key in Brazil (the sign-up CPF, email, phone or random key); the 18-digit CLABE, with its check digit, in Mexico; the 22-digit CBU or CVU, or the alias, in Argentina; and, in Colombia, the bank from a searchable list, the type (savings or checking) and the number. Outside Brazil, the holder is the sign-up name, and BlindPay checks the account on submission.
5. **Review and submit:** summary with "Editar" on each block and the BlindPay terms, on its page opened inside the app; the acceptance covers a single submission.

**Submission** (`lib/kyc/submit.ts`), in steps: the BlindPay registration (created or, if rejected, redone with `resubmit`), the withdrawal account and the Stellar wallet. Each step first checks whether it is already done: stopping midway (no internet, app closed, biometrics cancelled) and retrying continues from what was missing, without duplicates. In Brazil, without a CEP, the app looks it up by address on ViaCEP before submitting; when unsure, submission stops and asks the person to check the street and neighborhood or enter the CEP. When the wallet does not yet accept the BlindPay asset, the app asks for biometrics and signs the authorization on the device. The Enviado screen shows progress and, with notifications off, the invitation to turn them on.

**Draft** (`lib/stores/kyc-draft.store.ts`). What was filled in lives in SecureStore, owned by the account: another account never reads it. There is one draft per country: starting another country's sign-up does not remove the first one's. "Continuar de onde parei" resumes at the missing screen (`hooks/use-kyc-flow.ts`). For photos and files, the draft keeps only the links returned by the server; for the last submission, a snapshot, so the resubmission review can show what changed. It is removed when that country's sign-up is approved, on sign-out and on account deletion.

## Sua verificação (sign-up status)

Sign-up status (`lib/kyc/situation.ts`, read by `hooks/use-kyc-situation.ts`): none, half done, in review, approved, rejected or with an information request. It comes from the BlindPay registration, its status and the draft on the device, for the chosen country: every read and every submission carries the country. Visual reference: Figma, screens 43 to 47.

**Where it shows.**

- The Sua verificação screen (`app/verification.tsx`), over the tabs, with the progress (Enviado, Em análise, Resultado). Opened from the Profile, the Wallet card, the Home row and the tap on a sign-up notification. Without a sign-up, or with a half-done one, it leads to the sign-up.
- Card at the top of the Wallet and row on Home, while the status lasts. Approval shows only once, in the first place the person sees it, and only to people who were waiting for approval on this device.
- Profile, and Depositar and Sacar (Sign-up section, Entry).

When approved, the button follows the action the person tried before signing up, Depositar or Sacar; without one, "Depositar agora".

**Rejection** (`lib/kyc/rejection.ts`). The reason comes only from the code of each warning BlindPay sends with the rejection (its verification provider's list), never from the message, which is in English. Three cases:

- items to fix (the document photo, the selfie, the tax ID or the proof of address): only those are resubmitted;
- final rejection (fraud, tampering, sanctions, duplicate sign-up, under 18 and others): no resubmission, with the method unavailable and support;
- unknown reason, or no code: the whole sign-up is reviewed and resubmitted.

When a photo is rejected, "Sua foto" (your photo) shows the one that was sent, through a server link valid for 1 hour (`GET /ramp/receiver/files/:item`); without the link, the illustration.

**Resubmission** (`lib/kyc/resend.ts`). Each item's screens open over Sua verificação; the X and back return to it. At the end, the review marks what changed since the last submission (`lib/kyc/sent.ts`) and asks for the terms again: BlindPay's `resubmit` sends the whole sign-up. The warning rarely says which side of the document had the problem; without it, front and back both go.

**Information request** (`lib/kyc/rfi.ts`). BlindPay's compliance asks again for one or more items, with a deadline: with deposits and withdrawals suspended until the answer, or with them active. Sua verificação lists what was requested, and "Responder" opens the answer (`app/info-request.tsx`): the request is read again on opening (`GET /ramp/receiver/rfi`), each section comes with its fields (list, text, photo or PDF) and everything goes at once (`POST /ramp/receiver/rfi`). BlindPay's copy is in English: the proof of address and the occupation have the app's copy, and the rest shows as received. Text outside the requested format is flagged in the field before submission, and the screen scrolls to the first field with a warning. Once answered, the sign-up goes back to in review, with the answer date; answered on another device, BlindPay marks the request as submitted and the app shows the same.

**Support.** Rejection and the unavailable method show "Fale com o atendimento" (talk to support), which opens the PigFi conversation on WhatsApp (`lib/support.ts`).

**Notices on the device** (`lib/stores/kyc-notice.store.ts`, AsyncStorage, per account and country; the tried action, per account): whether the approval notice is still due, the action tried before signing up and the dates of the last resubmission and the last answer (the server keeps only the first submission's date). Nothing from the sign-up itself; removed on account deletion.

## Deposit and withdraw

The app reads from the backend what each country offers the account (`GET /ramp/capabilities`): methods, limits, timing and the required sign-up. The configuration changes without a new app version. The app does not know which partner serves it: only the country, the method and the amounts (`lib/api/ramp.ts`). The old Pix routes (`/ramp/onramp`, `/ramp/offramp`) stay for the app in the stores; this one no longer calls them. Visual reference: Figma, screens 50 to 53.

**Depositar** (deposit, `components/wallet/deposit/DepositSheet.tsx`). Amount in dollars, with shortcuts and the configured range. The quote shows how much is paid in the local currency, the exchange rate and the fees, with the "Câmbio e taxas" subscreen; once expired, it asks for a new one. In Colombia, before the quote, the bank the money comes from (searchable list) and the payer's phone (`lib/ramp/pse.ts`). Once the deposit is created, each method's instructions:

- Pix: the QR code, drawn on the device from the copy-and-paste code, and the code itself;
- SPEI (Mexico): the CLABE and the exact amount;
- Argentina: the destination account and the exact amount;
- PSE (Colombia): the bank's page inside the app, with "Abrir no navegador" (open in browser).

Tracking continues with the sheet closed and is polled every 4 seconds: waiting for payment, processing, on hold, completed, failed (with the reason) or refunded. When the wallet does not yet accept the partner's digital dollar, the backend answers, before creating the order, with the authorization already sponsored (`TRUSTLINE_REQUIRED`); the app asks for biometrics, signs, submits and creates the deposit again. Creation waits up to 45 seconds, because the partner can be slow.

**Sacar** (withdraw, `components/wallet/withdraw/WithdrawSheet.tsx`). Amount in dollars, with the balance and the minimum, and "Recebe em" (paid to) with the account from the country's sign-up (`lib/ramp/payout-account.ts`). After the quote, biometrics: the backend prepares the XDR, the app signs and the backend submits (`POST /ramp/withdrawals/:id/signature`). States: processing, with the expected arrival; completed; failed (the bank rejected it, with "Conferir conta de saque", or another reason); refunded; on hold; and expired, when the withdrawal goes 24 hours without a signature. In Pro, Sacar first offers the country's method or "Transferir para outra carteira" (send to another wallet, `components/wallet/withdraw/WithdrawMethodSheet.tsx`); in Lite, it opens the country's method directly. The account-deletion "Sacar tudo" (withdraw all) uses the country's method.

**Two methods in Mexico** (`lib/ramp/routes.ts`, `hooks/use-route-choice.ts`). With both ready, the app asks for both quotes and opens on the one with the better rate: for deposits, more dollars per peso; for withdrawals, more pesos per dollar. On a tie, the faster one. The confirmation has the "Outra forma disponível" row with "Comparar", showing both side by side (`components/wallet/RouteCompare.tsx`): amount, rate, fee, limits, timing and sign-up. Timing is always shown: with none configured, "Poucos minutos", as in the summary. "Usar a outra forma" switches. The second method first needs the extra step.

## Mexico's extra step

Mexico's second method needs one more sign-up with its partner, done inside the app in `app/extra-step`, over the tabs (`lib/extra-step/flow.ts`, `hooks/use-extra-step.ts`). The sign-up documents go along behind the scenes. Steps:

1. **Tax details:** the RFC, prefilled with the first 10 characters of the CURP, and the occupation, in a searchable list. The partner sends 167 occupations in English; the translation lives in the app, by code (`lib/kyc/occupations.ts`), and a new code shows in English.
2. **Proof of address:** photo or PDF, issued in the last 90 days.
3. **Selfie:** on the partner's page, opened in an app window through the link the backend generates. The link lasts 2 minutes and is renewed automatically.

What is missing comes from the server: whoever left halfway returns to the first missing step. At the end, the status (`GET /ramp/kyc/MX?provider=etherfuse`): in review; approved, which returns to the confirmation with the new method; rejected with a fix, which asks only for the rejected item (the document leads to support); or finally rejected, and the method leaves the comparison. When the SAT rejects the name or the RFC, the screen shows the name and RFC that were sent, and the person fixes both on a single screen (`app/extra-step/fix-data.tsx`), with the name in the same three fields as the sign-up; the fixed name goes only to the extra step's partner, and the already approved sign-up of the first method stays as it is.

**Draft** (`lib/stores/extra-step.store.ts`): in SecureStore, owned by the account. Removed on approval, on a final rejection, on sign-out and on account deletion.

The old Etherfuse screens (`app/(etherfuse-onboarding)`), which used the API the partner removed, are gone. Their storage on the device is removed on app start, on sign-out and on account deletion.

The full cycle with third-party DeFindex vaults is not available in the current testnet. This restriction must remain explicit in demonstrations and documentation.

## Visual experience and feedback

- dark theme with pink, purple, orange and gold accents;
- Nunito throughout the application;
- reusable buttons, cards, inputs and badges;
- touch feedback, sounds and animations for navigation, success, errors and evolution;
- an evolving mascot associated with user progress.
