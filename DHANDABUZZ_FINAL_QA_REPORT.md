# DhandaBuzz Final QA Report

Date: 2026-05-15

## Final Polish Applied

- Rebuilt Service Request screen into a clearer expert-request flow.
- Removed stale past default deadline.
- Added clear request/payment/admin-verification steps.
- Rebuilt Support screen into a premium ticket-first support flow.
- Removed weak placeholder-style support contact copy.
- Confirmed `tsconfig.json` excludes generated staging folders and Deno Edge Function code from Expo client compilation.

## Validation Results

| Command | Result |
|---|---|
| `npm install` | Passed |
| `npx expo-doctor` | Passed, 17/17 checks |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed |
| `npx expo export --platform web --clear` | Passed |
| `npx eas-cli build -p android --profile preview --non-interactive` | Passed |

## NPM Audit Note

`npm install` completed, but npm reports 4 moderate dependency vulnerabilities in the dependency tree. The app install/build is not blocked. Do not run `npm audit fix --force` without a separate compatibility pass because it can introduce breaking dependency changes.

## Payment Number Confirmation

- bKash Personal: `01778307704`
- Nagad Personal: `01677975845`
- Upay Personal: `01677975845`
- Rocket Personal: `016779758453`

## Final APK

- EAS preview build URL: `https://expo.dev/accounts/freakinstudio/projects/ai-business-payment/builds/89685d13-7afc-47ac-8f0b-667cc451be18`
- APK direct download: `https://expo.dev/artifacts/eas/hY8hWwCZHk5zfT3bgp2yBS.apk`

## Manual Flow Checklist

User:

- Onboarding.
- Login/signup.
- Dashboard.
- AI generation with mock fallback.
- Copy/save output.
- Create service request.
- CRM lead create/update.
- AI follow-up.
- Marketing service AI/expert path.
- Development service AI/expert path.
- Marketplace buy.
- Payment proof submit.
- Payment history.
- Support ticket.

Admin:

- Admin login.
- Payment verify/reject.
- Request status update.
- CRM lead overview/update.
- Provider status.
- AI usage.
- Listing approve/reject.
- Support ticket status update.

Backend/fallback:

- Mock fallback remains available.
- Supabase env structure documented.
- Missing AI provider keys do not crash the app.
- Edge Function setup documented.
