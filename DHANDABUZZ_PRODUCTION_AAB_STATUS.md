# DhandaBuzz Production AAB Status

## Current State

- Production EAS build profile is configured in [eas.json](</C:/Users/sazza/Music/ChatGPT Codex/DBuzz BD/eas.json>).
- Android package remains `com.dhandabuzz.app`.
- App name remains `DhandaBuzz`.
- Supabase client now requires real `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- Live AI routing is handled server-side in [generate-content/index.ts](</C:/Users/sazza/Music/ChatGPT Codex/DBuzz BD/supabase/functions/generate-content/index.ts>).

## Validation

- `npm install`
- `npx expo-doctor`
- `npx tsc --noEmit`
- `npm run lint`
- `npx expo export --platform web --clear`

## Production AAB Build

- EAS production build page:
  https://expo.dev/accounts/freakinstudio/projects/ai-business-payment/builds/d9dbc13e-1fa3-4dd4-9017-6f05e7695564

Status at packaging time:
- `IN_QUEUE`

## Not Published

- No Play Store submission was started.
- No publish step was executed.
