# DhandaBuzz Android Build Guide

## Current Build Configuration
- App name: `DhandaBuzz`
- Android package: `com.dhandabuzz.app`
- Expo app entry: `expo-router/entry`
- EAS profiles:
  - `development`
  - `preview`
  - `production`

## What Was Prepared
- `app.json` now sets the Android package name.
- `eas.json` is present with preview and production build profiles.
- Existing app icons and splash assets are already configured in `app.json`.

## `eas build:configure`
- I attempted to run `eas build:configure`.
- It stopped because the shell is not logged in to an Expo account.
- No publish action was taken.

## Exact Commands
### APK for internal testing
```bash
npx eas-cli build -p android --profile preview
```

### AAB for production release
```bash
npx eas-cli build -p android --profile production
```

## If You Need a Local Dev Build
```bash
npx expo start --android
```

## Before Production Build
1. Log in to Expo with `npx eas-cli login`.
2. Make sure the Android package name stays `com.dhandabuzz.app`.
3. Confirm the icon and splash image files exist in `assets/images/`.
4. Decide whether you want an APK preview build or an AAB production build.

## Credential Notes
- Do not run production submissions until the Expo account and signing credentials are ready.
- The app is configured to build, but store submission is intentionally not enabled here.

## Recommended Next Step
- Run the preview build first, then the production AAB once signing is ready.
