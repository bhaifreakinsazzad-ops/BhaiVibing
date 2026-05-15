# DhandaBuzz V5 Final Handoff

## What Changed
- Added a premium AI Launch Studio.
- Merged the AI provider/model/tool catalog into DhandaBuzz.
- Added a free-first provider strategy with mock fallback.
- Added the Customer Follow-up Center CRM.
- Added Digital Marketing and Development department service catalogs.
- Wired AI Generate and Expert Request paths for every department service.
- Kept Bangla/Banglish UX, BDT pricing, mock mode, and manual payment verification.

## Working Areas
- Landing, login, signup, dashboard
- AI Launch Studio
- CRM / Customer Follow-up Center
- Departments
- Marketplace
- Service requests
- Payment proof upload
- Admin room
- Support

## Validation And APK
- `npm install` passed
- `npx expo-doctor` passed
- `npx tsc --noEmit` passed
- `npm run lint` passed
- `npx expo export --platform web --clear` passed
- Preview APK build passed
- Build page: https://expo.dev/accounts/freakinstudio/projects/ai-business-payment/builds/04d4b046-fd00-4993-8c5b-2da58c13dcf0
- APK direct download: https://expo.dev/artifacts/eas/AAJ5SFujixW4RrWE3RukJ.apk

## Production Notes
- No secret key is exposed in the client.
- AI production path should use Supabase Edge Function.
- Payment proof is always `verification_pending` until admin review.
- Supabase remains optional.
- Verified payment numbers remain: bKash `01778307704`, Nagad `01677975845`, Upay `01677975845`, Rocket `016779758453`.

## External Accounts Still Needed
- Supabase project
- Supabase Storage `payment-proofs` bucket
- Supabase Edge Function deployment
- OpenAI API key for server-side AI
- Optional Gemini / Groq / OpenRouter / Hugging Face / Cloudflare keys
- Expo EAS account for APK/AAB builds

## Run
```bash
npm install
npx expo-doctor
npx tsc --noEmit
npm run lint
npx expo start
```
