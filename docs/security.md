# Security and Sensitive Data

> Portuguese version: [security.pt-BR.md](security.pt-BR.md)

## Classification

### Public

- public Stellar addresses and contract IDs;
- public RPC, Horizon and API URLs;
- public client application IDs;
- testnet passphrase and configuration;
- transaction hashes and public network data.

### Sensitive

- private keys, seed phrases and signing material;
- access tokens, refresh tokens and session cookies;
- API secrets and client secrets;
- KYC documents, bank details and complete personal data;
- presigned URLs that are still valid;
- build credentials, certificates and keystores.

## Mandatory rules

1. Never include sensitive data in README files, `docs/`, examples, screenshots, issues or logs.
2. Never use `EXPO_PUBLIC_*` for secrets. These variables are available in the client bundle.
3. Never commit `.env` files; commit only `.env.example` with public placeholders.
4. Never store private keys or seed phrases in AsyncStorage, Zustand or the backend.
5. Never log tokens, complete signed XDRs, KYC documents or presigned URLs.
6. Immediately revoke and replace any credential exposed in Git history.

## Custody and signing

The current flow delegates authentication and signing to the Privy embedded wallet. The app registers a signing provider and submits only the required signatures or transactions. The backend may generate unsigned XDRs and reconcile results, but it must not receive the user's private key.

Before requesting a signature, the UI must provide enough operation context: asset, amount, destination and purpose. Submission must use the configured network and verify that the signature matches the source address.

## Local lock

Automatically restored sessions must pass local biometric authentication when opening the app and when returning from the background if the device has enrolled biometrics. If biometrics are unavailable or not enrolled, the app may continue to preserve device compatibility.

Sensitive actions, such as vault withdrawals, must also request local biometrics before creating intents or requesting signatures.

Biometric failures or cancellations keep the app on a locked screen with no financial data visible. The screen must allow retrying or signing out.

## KYC and ramp

- Collect only fields required by the provider.
- Upload documents directly through the presigned URL flow.
- Do not persist document images longer than required for upload.
- Do not include personal payloads in telemetry or error messages.
- Treat bank accounts and KYC status as personal data, even when the API returns opaque IDs.

In the sign-up (BlindPay, `app/kyc`) and in the answer to an information request (`app/info-request.tsx`):

- Photos and PDFs of the document, the proofs and the answers exist on the device only between capture or picking and upload. Each file is removed right after upload, and the temporary-folder sweep (`lib/kyc/files.ts`) runs when the sign-up opens and closes, on sign-out and on account deletion.
- Screens that show a file receive a key held by the app, never the file path in the route: routes can also be opened by links from outside the app (`pigfi://`).
- Uploads use fixed file names: the name of the chosen file never leaves the device.
- The draft lives only in SecureStore, owned by the account, and is removed on approval, sign-out and account deletion.
- Only the 8 CEP digits go to ViaCEP or, in the lookup by address, state, city and street: never the number, name, CPF or tokens.
- The sign-up status comes from the server. The device keeps only the notices (`kyc-notice.store.ts`: approval notice, tried action and dates), per account and country, with no sign-up data; removed on account deletion.
- The rejection reason comes from the code of BlindPay's warning; its message is never shown.
- Support opens WhatsApp with only the PigFi number: no personal data goes in the link.
- Country and language live in AsyncStorage (`locale.store.ts`), with no personal data: the country is keyed by user id.
- The pre-analysis sends the photo to the server before the upload (`POST /ramp/upload/analyze`); the photo still leaves the device right after the upload.
- The rejected photo ("Sua foto") comes through a server link valid for 1 hour and stays only in memory: it is never written to the device.
- The device registration for notices carries the app language; no sign-up data goes with it.

In Depositar, Sacar and Mexico's extra step (`app/extra-step`):

- The app does not know which partner serves it: the backend sends only the country, the method and the amounts.
- Withdrawals and the digital-dollar authorization ask for biometrics before signing; the backend only receives the signed transaction.
- The extra-step draft (`extra-step.store.ts`) follows the sign-up draft rules: only in SecureStore, owned by the account; removed on approval, on a final rejection, on sign-out and on account deletion.
- The selfie is taken on the partner's page, in an app window, through the link the backend generates (valid for 2 minutes). The camera works inside that window after the permission the app asks for; the image goes from the page to the partner, and the app does not receive it.
- The old Etherfuse screens' storage (`smartpig-etherfuse`) is removed on app start, on sign-out and on account deletion.

## Documentation and release checklist

- [ ] No real secret or credential value was added.
- [ ] Examples use recognizable placeholders.
- [ ] Development logs contain no tokens or personal data.
- [ ] The build targets testnet unless another environment was formally approved.
- [ ] Ramp limitations and the unregulated-product warning remain visible.
- [ ] New dependencies and native permissions were reviewed.
- [ ] Signing flows display and validate the correct data.
- [ ] Local environment files remain ignored by Git.
