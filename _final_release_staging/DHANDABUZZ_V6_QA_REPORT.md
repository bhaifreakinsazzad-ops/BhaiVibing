# DhandaBuzz V6 QA Report

Date: 2026-05-15  
Scope: V6 interactive UI/UX rebuild, validation, Android preview APK build.

## Validation Commands

| Check | Result | Notes |
|---|---:|---|
| `npm install` | Passed | Install completed. Existing audit reports 4 moderate vulnerabilities from dependency tree; no install failure. |
| `npx expo-doctor` | Passed | 17/17 checks passed. |
| `npx tsc --noEmit` | Passed | 0 TypeScript errors after excluding old production staging Edge Function folder from Expo client compilation. |
| `npm run lint` | Passed | Expo lint completed with no reported errors. |
| `npx expo export --platform web --clear` | Passed | Web static export completed successfully into `dist`. |

## Bugs / Issues Fixed During QA

### Old staging folder compiled by TypeScript

Issue:

- `npx tsc --noEmit` initially picked up `_production_prep_staging/supabase/functions/generate-content/index.ts`.
- That file is Deno Edge Function code and imports remote modules, so it should not be compiled by the Expo app TypeScript build.

Fix:

- Added `_production_prep_staging` to `tsconfig.json` `exclude`.

Result:

- TypeScript passed with 0 errors.

### Missing payment method UI component

Issue:

- The V6 payment page needed a dedicated interactive payment method card.

Fix:

- Added `PaymentMethodCard` to `app/components/ui/core.tsx`.
- Added wrapper export file `app/components/ui/PaymentMethodCard.tsx`.

Result:

- TypeScript and web export both passed.

## Payment Number Audit

Audit command searched active source/docs for the wrong Rocket number and correct payment numbers.

Result:

- No active project matches for the previously reported incorrect Rocket number.

Correct payment numbers preserved:

- bKash Personal: `01778307704`
- Nagad Personal: `01677975845`
- Upay Personal: `01677975845`
- Rocket Personal: `016779758453`

## Manual QA Coverage

Interactive flows prepared for client review:

- Animated onboarding.
- Dashboard command center.
- AI Tools Hub and AI Launch Studio wizard.
- CRM lead list, add lead bottom sheet, pipeline update, AI follow-up.
- Digital Marketing Growth Lab service cards.
- Development & Software Lab service cards.
- Marketplace storefront and Buy Now flow.
- Payment method selection, copy number, screenshot preview, proof submit.
- Payment status remains `verification_pending` after proof submit.
- Admin control room shell, payment/request/listing/support/CRM actions preserved.

## Android Preview APK Build

Build command:

```bash
npx eas-cli build -p android --profile preview --non-interactive
```

Build result:

- Status: Finished.
- Build ID: `6ae90b3b-3077-4a93-9b76-889aa410fc19`
- EAS build URL: `https://expo.dev/accounts/freakinstudio/projects/ai-business-payment/builds/6ae90b3b-3077-4a93-9b76-889aa410fc19`
- APK direct link: `https://expo.dev/artifacts/eas/ecGEuhzh2pQdWZXdkjVLBT.apk`

## Remaining QA Notes

- Full device tap-through should be done on the generated preview APK by the client.
- Supabase live mode still requires real production Supabase project URL, anon key, Edge Function secrets, and storage bucket setup.
- AI provider live mode still requires server-side provider keys.
- Play Store publishing was not performed.
