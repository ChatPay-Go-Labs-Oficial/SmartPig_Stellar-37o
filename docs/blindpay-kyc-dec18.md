# BlindPay December 18 onboarding hotfix
Production main baseline, intended for coordinated release with backend hotfix. No live API or native emulator test performed.
- Explicit nationality/ID country/printed number. Brazilian nationality collects the required financial profile and proof of address. Uses exact enum values from https://api.blindpay.com/doc (2026-12-23), no guessed customer answers.
- Old saved drafts return to missing steps; users with an already-created customer follow the prior flow.
- Proof URL stays in a separate SecureStore key, never in AsyncStorage. KYC data is only forwarded on submission.
- Run: `node --test tests/blindpay-kyc-profile.test.mjs`; `npx tsc --noEmit`.
- Release gate: confirm annual revenue bands' displayed units with BlindPay (OpenAPI enumerates the ranges, not their unit); verify real native flow on Android/iOS, first creation and rejected retry in a development instance, old app and existing approved users. Confirm nationality/foreign tax ID handling for Pix-supported non-Brazilian nationals; not a replacement for LatAm development branch.
- Deploy compatible backend before new app, do not enable new production onboarding until end-to-end validated.
- December 25 wallet declaration change is not included.
