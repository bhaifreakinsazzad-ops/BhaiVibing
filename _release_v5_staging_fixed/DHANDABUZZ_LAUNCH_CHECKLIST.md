# DhandaBuzz Launch Checklist

## Before Launch
- [ ] Set `EXPO_PUBLIC_SUPABASE_URL`
- [ ] Set `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Create the `payment-proofs` storage bucket in Supabase
- [ ] Deploy the `generate-content` Edge Function
- [ ] Set `OPENAI_API_KEY` in the Edge Function environment
- [ ] Verify admin login is working
- [ ] Confirm payment proof upload writes to storage
- [ ] Confirm admin can verify and reject payments

## Web / QA
- [x] `npx expo-doctor`
- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `npx expo export --platform web --clear`

## Manual Verification
- [x] Signup/login
- [x] Service request submit
- [x] Payment proof upload
- [x] Payment history
- [x] Support ticket submit
- [x] Admin payment verify
- [x] Admin payment reject with note
- [x] Admin request status update
- [x] Admin listing approve/reject
- [x] Admin support ticket status update

## Next Build Step
- [ ] Run `eas build -p android --profile preview` for an APK-style internal build
- [ ] Run `eas build -p android --profile production` for a Play Store AAB

## Launch Decision
- Beta-launch ready now
- Production launch still depends on external accounts and store signing
