# DhandaBuzz Final Handoff V3

## What Is Complete
- Expo Router mobile app is launchable in mock mode and with Supabase env vars.
- Real screenshot selection works in the payment proof flow through `expo-image-picker`.
- Payment proof submission stores `verification_pending` and never auto-verifies.
- Admin can verify and reject payments with notes.
- Admin can update request status, listing status, and support ticket status.
- Native session persistence is wired with `AsyncStorage`.
- AI generator keeps mock output and includes an Edge Function-ready path.

## Verified User Flows
- Signup/login works for a normal user.
- Dashboard loads after login.
- Service request submit works and creates a request ID.
- Payment proof upload works with a real image file.
- Payment history shows pending and verified payment states.
- Support ticket submit works.
- Admin login works with `admin@example.com` / `demo1234`.
- Admin verify/reject payment actions work.
- Admin request status update works.
- Admin listing approve/reject actions work.
- Admin support ticket status update works.
- User-facing request and payment history screens reflect admin updates.

## Payment Methods
- bKash Personal: `01778307704`
- Nagad Personal: `01677975845`
- Upay Personal: `01677975845`
- Rocket Personal: `016779758453`

## Production Ready Areas
- Bangla/Banglish-first UX
- BDT pricing
- Mock fallback
- Supabase optional backend path
- Manual admin payment verification
- Marketplace approval flow

## Still Requires External Accounts
- Supabase project, database, and storage bucket setup for production persistence.
- OpenAI API key for the server-side Edge Function.
- Expo/EAS account and Android/iOS signing setup for native store builds.

## Known Limits
- Payment verification remains manual by design.
- Mock mode is still the default fallback when env vars are absent.
- The client-side OpenAI fallback is legacy only and should not be used for production.

## Run Notes
1. `npm install`
2. `npx expo-doctor`
3. `npx tsc --noEmit`
4. `npm run lint`
5. `npx expo export --platform web --clear`

## Launch Position
- This is beta-launch ready for internal or controlled rollout.
- The app still needs live merchant and backend accounts for a full production money flow.
