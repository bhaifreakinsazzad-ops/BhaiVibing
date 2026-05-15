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
- Build page: https://expo.dev/accounts/freakinstudio/projects/ai-business-payment/builds/f040b0cd-b7ef-49c8-8927-2af0a7adef09
- APK direct download: https://expo.dev/artifacts/eas/vEHe6fsXt6SHU3wqBnTZrT.apk

## Production Notes
- No secret key is exposed in the client.
- AI production path should use Supabase Edge Function.
- Payment proof is always `verification_pending` until admin review.
- Supabase remains optional.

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
