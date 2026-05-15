# DhandaBuzz V5 Play Store And API Setup Checklist

## Android Build
- Confirm `app.json` package is `com.dhandabuzz.app`
- Confirm app name is `DhandaBuzz`
- Run `npx eas-cli build -p android --profile preview`
- Run `npx eas-cli build -p android --profile production`

## API / Backend
- Configure Supabase project
- Run `supabase/schema.sql`
- Create `payment-proofs` bucket
- Deploy `supabase/functions/generate-content/index.ts`
- Add production AI keys to Supabase secrets

## Before Launch
- Test APK on device
- Verify login
- Verify payment proof upload
- Verify admin actions
- Verify CRM persistence

