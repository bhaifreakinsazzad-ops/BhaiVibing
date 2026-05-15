# DhandaBuzz Final Play Store Checklist

## Do Not Publish Yet

Only publish after:

- Client approves final APK on real Android devices.
- Supabase production project is configured.
- AI provider secrets are configured server-side.
- Payment proof upload is tested against live Supabase.
- Admin verification is tested with real account data.

## App Identity

- App name: DhandaBuzz
- Android package: `com.dhandabuzz.app`
- Version: `1.0.0`
- Build profile for Play Store: `production`
- Output type: AAB

## Required Store Assets

- App icon
- Feature graphic
- Screenshots
- Short description
- Full description
- Privacy policy URL
- Support email
- Data safety answers
- Content rating questionnaire

## Build Command

```bash
npx eas-cli build -p android --profile production
```

## Upload Steps

1. Download the `.aab` from EAS.
2. Open Google Play Console.
3. Create app if not created.
4. Upload AAB to internal testing first.
5. Test install from Play internal testing.
6. Fix any policy/device issues.
7. Move to closed/open testing only after approval.

## Policy Notes

- Do not claim automatic payment confirmation.
- Clearly state manual payment verification.
- Do not expose AI provider API keys.
- Keep privacy policy updated for uploaded screenshots and CRM lead data.
